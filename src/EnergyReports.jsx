import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";

const SHIFT_ORDER = { A: 0, B: 1, C: 2 };
const SHIFT_FIELD = {
  A: "consumption_shift_a_kwh",
  B: "consumption_shift_b_kwh",
  C: "consumption_shift_c_kwh"
};
const validNumber = value => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};
const fmt = value => value === null || value === undefined
  ? "—"
  : Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const dateOnly = value => String(value || "").slice(0, 10);
const localToday = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
};
const addDays = (value, amount) => {
  const date = new Date(value + "T12:00:00");
  date.setDate(date.getDate() + amount);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
};
const monthEnd = value => {
  const [year, month] = value.split("-").map(Number);
  return [year, String(month).padStart(2, "0"), String(new Date(year, month, 0).getDate()).padStart(2, "0")].join("-");
};

const SHIFT_HOURS = { A: 8 + 20 / 60, B: 8, C: 7 + 40 / 60 };
const MAIN_MINERS_MAX = 1280;
const CONTAINER_KW_PER_UNIT = 4;
const MIN_CALIBRATION_SAMPLES = 2;

function buildEnergyRows(source) {
  const unique = new Map();
  for (const report of source || []) {
    const shift = String(report.work_shift || "").toUpperCase();
    const date = dateOnly(report.report_date);
    if (!date || !Object.prototype.hasOwnProperty.call(SHIFT_ORDER, shift)) continue;
    const key = date + "|" + shift;
    const previous = unique.get(key);
    const currentTime = new Date(report.updated_at || report.created_at || 0).getTime();
    const previousTime = previous ? new Date(previous.updated_at || previous.created_at || 0).getTime() : -1;
    if (!previous || currentTime >= previousTime) unique.set(key, report);
  }

  const ordered = [...unique.values()].sort((a, b) =>
    dateOnly(a.report_date).localeCompare(dateOnly(b.report_date)) ||
    SHIFT_ORDER[String(a.work_shift).toUpperCase()] - SHIFT_ORDER[String(b.work_shift).toUpperCase()]
  );
  const byKey = new Map(ordered.map(report => [
    dateOnly(report.report_date) + "|" + String(report.work_shift).toUpperCase(),
    report
  ]));
  function getReadingFor(date, shift) {
    const field = SHIFT_FIELD[shift];
    const alias = "shift_" + shift.toLowerCase() + "_consumption_kwh";
    const shiftReport = byKey.get(date + "|" + shift);
    const direct = validNumber(shiftReport?.[field] ?? shiftReport?.[alias]);
    if (direct !== null || shift === "C") return direct;
    const closingReport = byKey.get(date + "|C");
    return validNumber(closingReport?.[field] ?? closingReport?.[alias]);
  }

  const raw = ordered.map(report => {
    const shift = String(report.work_shift).toUpperCase();
    const date = dateOnly(report.report_date);
    const reading = getReadingFor(date, shift);
    const priorDate = shift === "A" ? addDays(date, -1) : date;
    const priorShift = shift === "A" ? "C" : shift === "B" ? "A" : "B";
    const priorReading = getReadingFor(priorDate, priorShift);
    const explicitReset = Boolean(report.meter_reset_detected);
    const delta = reading !== null && priorReading !== null && reading >= priorReading && !explicitReset
      ? reading - priorReading : null;
    const mainOnline = validNumber(report.miners_online);
    const containerOnline = validNumber(report.container_miners_online);
    const hours = SHIFT_HOURS[shift];
    return {
      report, id: report.id || date + "-" + shift, report_date: date, work_shift: shift,
      reading, priorReading, adjacent: priorReading !== null, delta, explicitReset,
      reset: explicitReset || (reading !== null && priorReading !== null && reading < priorReading),
      mainOnline, containerOnline, hours,
      power: validNumber(report.power_mw),
      monthly: validNumber(report.month_consumption_kwh ?? report.monthly_kwh),
      generators: validNumber(report.generators_online ?? report.generators_running)
    };
  });

  // Calibrate only from real, adjacent B/C shift meter deltas. Never feed estimates
  // back into the model. Remove the independently known container load first.
  const samples = raw.filter(row => {
    const sourceFlag = String(row.report.energy_consumption_source || row.report.consumption_source || "").toLowerCase();
    return (row.work_shift === "B" || row.work_shift === "C") &&
      row.delta !== null && row.adjacent &&
      sourceFlag !== "estimated" &&
      row.report.energy_consumption_is_estimated !== true &&
      row.mainOnline !== null && row.mainOnline > 0 &&
      row.containerOnline !== null;
  }).map(row => {
    const containerKwh = row.containerOnline * CONTAINER_KW_PER_UNIT * row.hours;
    const mainKwh = row.delta - containerKwh;
    return mainKwh > 0 ? mainKwh / (row.mainOnline * row.hours) : null;
  }).filter(value => value !== null && Number.isFinite(value) && value > 0 && value < 100);

  samples.sort((a, b) => a - b);
  const calibratedKwPerMainMiner = samples.length >= MIN_CALIBRATION_SAMPLES
    ? (samples.length % 2
      ? samples[(samples.length - 1) / 2]
      : (samples[samples.length / 2 - 1] + samples[samples.length / 2]) / 2)
    : null;

  return raw.map(row => {
    const sourceFlag = String(row.report.energy_consumption_source || row.report.consumption_source || "").toLowerCase();
    const isStopped = row.mainOnline === 0 && row.containerOnline === 0 && row.power === 0;
    const realValid = row.delta !== null && !row.reset && sourceFlag !== "estimated" &&
      row.report.energy_consumption_is_estimated !== true;
    let consumed = null;
    let estimatedMain = null;
    let estimatedContainer = null;
    let origin = "unknown";
    let baseline = false;

    if (realValid) {
      consumed = row.delta;
      origin = "real";
    } else if (isStopped) {
      consumed = 0;
      estimatedMain = 0;
      estimatedContainer = 0;
      origin = "estimated";
    } else if (row.reset && validNumber(row.report.meter_reset_estimated_kwh) !== null &&
      validNumber(row.report.meter_reset_estimated_kwh) > 0) {
      consumed = validNumber(row.report.meter_reset_estimated_kwh);
      origin = "estimated";
      if (row.containerOnline !== null && row.containerOnline >= 0 && row.containerOnline <= 300) {
        const containerEstimate = row.containerOnline * CONTAINER_KW_PER_UNIT * row.hours;
        if (containerEstimate <= consumed) {
          estimatedContainer = containerEstimate;
          estimatedMain = consumed - containerEstimate;
        }
      }
    } else if (
      row.mainOnline !== null && row.containerOnline !== null &&
      row.mainOnline >= 0 && row.mainOnline <= MAIN_MINERS_MAX &&
      row.containerOnline >= 0 && row.containerOnline <= 300
    ) {
      estimatedContainer = row.containerOnline * CONTAINER_KW_PER_UNIT * row.hours;
      if (row.mainOnline === 0) {
        estimatedMain = 0;
        consumed = estimatedContainer;
        origin = "estimated";
      } else if (calibratedKwPerMainMiner !== null) {
        estimatedMain = calibratedKwPerMainMiner * row.mainOnline * row.hours;
        consumed = estimatedMain + estimatedContainer;
        origin = "estimated";
      } else {
        estimatedMain = null;
        consumed = null;
        origin = "unknown";
      }
    } else if (row.reading !== null) {
      baseline = true;
    }

    const estimatedFlag = origin === "estimated";
    return {
      id: row.id,
      report_date: row.report_date,
      work_shift: row.work_shift,
      reading: row.reading,
      consumed,
      reset: row.reset,
      baseline,
      power: row.power,
      monthly: row.monthly,
      generators: row.generators,
      containerOnline: row.containerOnline,
      mainOnline: row.mainOnline,
      origin,
      estimatedMain,
      estimatedContainer,
      estimated: estimatedFlag,
      calibrationSamples: samples.length,
      calibratedKwPerMainMiner
    };
  });
}

export default function EnergyReports({ supabase, lang = "pt-BR" }) {
  const today = localToday();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("turno");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [shift, setShift] = useState("A");
  const captureRef = useRef(null);
  const es = lang === "es-419";
  const en = lang === "en-US";

  const words = es ? {
    title: "Reportes de energía", subtitle: "Panel independiente de consumo y generación",
    period: "Nivel del reporte", shift: "Turno", from: "Desde", to: "Hasta",
    shiftLevel: "Por turno", day: "Diario", week: "Semanal", month: "Mensual",
    loading: "Cargando registros energéticos...", empty: "No hay informes operacionales en el período seleccionado.",
    total: "Consumo calculado (kWh)", avg: "Potencia media (MW)", peak: "Potencia máxima (MW)",
    count: "Turnos registrados", monthly: "Último acumulado mensual (kWh)", realTotal: "Consumo real (kWh)", estimatedTotal: "Consumo estimado (kWh)", mainPart: "Mineradoras principales (kWh)", containerPart: "Containers (kWh)", calibration: "Muestras de calibración",
    date: "Fecha", power: "Potencia (MW)", consumption: "Consumo del turno (kWh)",
    reading: "Lectura del medidor (kWh)", generators: "Generadores", source: "Origen",
    real: "Lectura real", estimated: "Estimado", unknown: "No informado",
    reset: "Reinicio detectado; diferencia excluida", baseline: "Lectura de referencia",
    noDelta: "Sin lectura anterior válida", pdf: "Exportar PDF", jpg: "Exportar JPG",
    refresh: "Actualizar", note: "El consumo real usa diferencias consecutivas. Si falta una lectura, solo se estima con calibración histórica real; sin muestras suficientes, se informa como no disponible.",
    unavailable: "Datos insuficientes para calcular el consumo.", container: "Mineradoras container"
  } : en ? {
    title: "Energy reports", subtitle: "Independent consumption and generation dashboard",
    period: "Report level", shift: "Shift", from: "From", to: "To",
    shiftLevel: "By shift", day: "Daily", week: "Weekly", month: "Monthly",
    loading: "Loading energy records...", empty: "No operational reports in the selected period.",
    total: "Calculated consumption (kWh)", avg: "Average power (MW)", peak: "Peak power (MW)",
    count: "Recorded shifts", monthly: "Latest monthly meter total (kWh)", realTotal: "Real consumption (kWh)", estimatedTotal: "Estimated consumption (kWh)", mainPart: "Main miners (kWh)", containerPart: "Containers (kWh)", calibration: "Calibration samples",
    date: "Date", power: "Power (MW)", consumption: "Shift consumption (kWh)",
    reading: "Meter reading (kWh)", generators: "Generators", source: "Source",
    real: "Real meter reading", estimated: "Estimated", unknown: "Not provided",
    reset: "Meter reset; delta excluded", baseline: "Baseline reading",
    noDelta: "No previous valid reading", pdf: "Export PDF", jpg: "Export JPG",
    refresh: "Refresh", note: "Real consumption uses consecutive meter readings. Missing shifts are estimated only when enough real historical calibration samples exist; otherwise the value remains unavailable.",
    unavailable: "Insufficient data to calculate consumption.", container: "Container miners"
  } : {
    title: "Relatório de energia", subtitle: "Painel independente de consumo e geração",
    period: "Nível do relatório", shift: "Turno", from: "De", to: "Até",
    shiftLevel: "Por turno", day: "Diário", week: "Semanal", month: "Mensal",
    loading: "Carregando registros de energia...", empty: "Não há relatórios operacionais no período selecionado.",
    total: "Consumo calculado (kWh)", avg: "Potência média (MW)", peak: "Potência máxima (MW)",
    count: "Turnos registrados", monthly: "Último acumulado mensal (kWh)",
    date: "Data", power: "Potência (MW)", consumption: "Consumo do turno (kWh)",
    reading: "Leitura do medidor (kWh)", generators: "Geradores", source: "Origem",
    real: "Leitura real", estimated: "Estimado", unknown: "Não informado",
    reset: "Reinício detectado; diferença excluída", baseline: "Leitura de referência",
    noDelta: "Sem leitura anterior válida", pdf: "Exportar PDF", jpg: "Exportar JPG",
    refresh: "Atualizar", realTotal: "Consumo real (kWh)", estimatedTotal: "Consumo estimado (kWh)", mainPart: "Mineradoras principais (kWh)", containerPart: "Containers (kWh)", calibration: "Amostras de calibração", note: "O consumo real usa diferenças consecutivas. Quando falta leitura, só há estimativa com calibração histórica real; sem amostras suficientes, o valor fica indisponível.",
    unavailable: "Dados insuficientes para calcular o consumo.", container: "Mineradoras container"
  };

  const load = useCallback(async () => {
    if (!supabase) {
      setError("Conexão com o banco de dados indisponível.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      // Fetch newest records first, then sort locally. Paginate to avoid silently
      // truncating the report history at the first 2,000 rows.
      const pageSize = 1000;
      let all = [];
      let from = 0;
      while (true) {
        const { data, error: queryError } = await supabase
          .from("daily_reports")
          .select("*")
          .order("report_date", { ascending: true })
          .order("work_shift", { ascending: true })
          .range(from, from + pageSize - 1);
        if (queryError) throw queryError;
        const page = data || [];
        all = all.concat(page);
        if (page.length < pageSize) break;
        from += pageSize;
      }
      setRecords(all);
    } catch (e) {
      setError(e?.message || "No fue posible cargar los registros.");
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => { load(); }, [load]);

  const allRows = useMemo(() => buildEnergyRows(records), [records]);
  const rows = useMemo(() => allRows.filter(row =>
    row.report_date >= startDate &&
    row.report_date <= endDate &&
    (period !== "turno" || row.work_shift === shift)
  ), [allRows, startDate, endDate, period, shift]);

  const stats = useMemo(() => {
    const realRows = rows.filter(row => row.origin === "real" && row.consumed !== null);
    const estimatedRows = rows.filter(row => row.origin === "estimated" && row.consumed !== null);
    const knownRows = realRows.concat(estimatedRows);
    const powers = rows.map(row => row.power).filter(value => value !== null);
    const monthly = rows.map(row => row.monthly).filter(value => value !== null);
    return {
      consumed: knownRows.length ? knownRows.reduce((sum, row) => sum + row.consumed, 0) : null,
      realTotal: realRows.reduce((sum, row) => sum + row.consumed, 0),
      estimatedTotal: estimatedRows.reduce((sum, row) => sum + row.consumed, 0),
      avg: powers.length ? powers.reduce((a, b) => a + b, 0) / powers.length : null,
      peak: powers.length ? Math.max(...powers) : null,
      count: rows.length,
      monthly: monthly.length ? monthly[monthly.length - 1] : null,
      calibration: allRows.reduce((max, row) => Math.max(max, row.calibrationSamples || 0), 0)
    };
  }, [rows, allRows]);

  function changeStartDate(value) {
    setStartDate(value);
    if (period === "turno" || period === "diario") setEndDate(value);
    else if (period === "semanal") setEndDate(addDays(value, 6));
    else if (period === "mensal") setEndDate(monthEnd(value));
  }
  function periodChange(value) {
    setPeriod(value);
    if (value === "turno" || value === "diario") setEndDate(startDate);
    if (value === "semanal") setEndDate(addDays(startDate, 6));
    if (value === "mensal") setEndDate(monthEnd(startDate));
  }

  async function exportJpg() {
    if (!captureRef.current || !rows.length) return;
    try {
      const data = await toJpeg(captureRef.current, {
        quality: 0.96, pixelRatio: 2, backgroundColor: "#ffffff",
        cacheBust: true
      });
      const link = document.createElement("a");
      link.download = "relatorio-energia-" + startDate + "-" + endDate + ".jpg";
      link.href = data;
      link.click();
    } catch (e) {
      setError(e?.message || "Falha ao exportar JPG.");
    }
  }

  async function exportPdf() {
    if (!rows.length) return;

    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 12;
    const green = [18, 76, 51];
    const gold = [207, 160, 49];
    const ink = [38, 54, 45];
    const pale = [246, 249, 246];
    const reportPeriod = startDate + " - " + endDate + " · " +
      (period === "turno" ? "Turno " + shift : period === "diario" ? words.day : period === "semanal" ? words.week : words.month);

    // Usa o logotipo institucional já presente no projeto; mantém o cabeçalho mesmo
    // se o navegador não conseguir carregar a imagem por algum motivo.
    const logo = await new Promise(resolve => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = "/adeco-energia.jpg.jpg";
    });

    function drawMasthead() {
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, 34, "F");
      pdf.setDrawColor(...gold);
      pdf.setLineWidth(1.1);
      pdf.line(margin, 34, pageWidth - margin, 34);

      if (logo) {
        try { pdf.addImage(logo, "JPEG", margin, 6, 28, 23, undefined, "FAST"); } catch (_) {}
      }
      pdf.setTextColor(...green);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(15);
      pdf.text("ADECOAGRO", 44, 14);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.text("Energia em crescimento", 44, 20);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(9);
      pdf.text("MINING CLOUD", 44, 27);

      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(17);
      pdf.text(words.title, pageWidth - margin, 14, { align: "right" });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(91, 108, 98);
      pdf.text(words.subtitle, pageWidth - margin, 21, { align: "right" });
      pdf.text(reportPeriod, pageWidth - margin, 27, { align: "right" });
    }

    function drawMetricCard(x, y, width, label, value) {
      pdf.setFillColor(...pale);
      pdf.setDrawColor(204, 218, 208);
      pdf.setLineWidth(0.35);
      pdf.roundedRect(x, y, width, 17, 2, 2, "FD");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.setTextColor(...green);
      pdf.text(pdf.splitTextToSize(String(label), width - 5).slice(0, 2), x + 2.5, y + 5);
      pdf.setFontSize(10);
      pdf.setTextColor(...ink);
      pdf.text(pdf.splitTextToSize(String(value), width - 5).slice(0, 1), x + 2.5, y + 13);
    }

    const headers = [
      words.date, words.shift, words.power, words.consumption,
      words.mainPart, words.containerPart, words.reading,
      words.generators, words.source
    ];
    const availableWidth = pageWidth - margin * 2;
    const baseWidths = [27, 13, 20, 32, 39, 39, 34, 22, 39];
    const baseTotal = baseWidths.reduce((sum, width) => sum + width, 0);
    const widths = baseWidths.map(width => width * availableWidth / baseTotal);
    const headerHeight = 11;
    const lineHeight = 4.1;
    const cellPadding = 2;

    function drawTableHeader(y) {
      let x = margin;
      const mainX = margin + widths.slice(0, 4).reduce((sum, width) => sum + width, 0);
      const containerX = mainX + widths[4];
      const groupHeight = 8;

      pdf.setFillColor(...green);
      pdf.roundedRect(mainX, y, widths[4], groupHeight, 1.2, 1.2, "F");
      pdf.roundedRect(containerX, y, widths[5], groupHeight, 1.2, 1.2, "F");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      pdf.setTextColor(255, 255, 255);
      pdf.text(words.mainPart, mainX + widths[4] / 2, y + 5.2, { align: "center", maxWidth: widths[4] - 3 });
      pdf.text(words.container, containerX + widths[5] / 2, y + 5.2, { align: "center", maxWidth: widths[5] - 3 });

      y += groupHeight + 1;
      pdf.setDrawColor(205, 218, 209);
      pdf.setLineWidth(0.25);
      headers.forEach((header, index) => {
        const width = widths[index];
        pdf.setFillColor(...green);
        pdf.rect(x, y, width, headerHeight, "FD");
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(7);
        pdf.setTextColor(255, 255, 255);
        const lines = pdf.splitTextToSize(String(header), width - cellPadding * 2);
        pdf.text(lines.slice(0, 2), x + cellPadding, y + 4.2, { lineHeightFactor: 1.1 });
        x += width;
      });
      pdf.setTextColor(...ink);
      return y + headerHeight;
    }

    function rowValues(row) {
      const consumptionLabel = row.reset
        ? (row.consumed !== null ? fmt(row.consumed) + " · " + words.reset : words.reset)
        : row.consumed !== null ? fmt(row.consumed)
        : row.baseline ? words.baseline : words.noDelta;
      const originLabel = row.origin === "real" ? words.real
        : row.origin === "estimated" ? words.estimated : words.unknown;
      return [
        row.report_date, row.work_shift, fmt(row.power), consumptionLabel,
        fmt(row.estimatedMain), fmt(row.estimatedContainer), fmt(row.reading),
        fmt(row.generators), originLabel
      ];
    }

    function rowHeightFor(row) {
      const lines = rowValues(row).map((value, index) =>
        pdf.splitTextToSize(String(value), widths[index] - cellPadding * 2).length
      );
      return Math.max(9, Math.max(1, ...lines) * lineHeight + cellPadding * 2);
    }

    function drawRow(row, y) {
      const wrapped = rowValues(row).map((value, index) =>
        pdf.splitTextToSize(String(value), widths[index] - cellPadding * 2)
      );
      const height = rowHeightFor(row);
      let x = margin;
      pdf.setDrawColor(210, 222, 214);
      pdf.setLineWidth(0.22);
      wrapped.forEach((lines, index) => {
        const width = widths[index];
        if (index === 4) pdf.setFillColor(242, 248, 243);
        else if (index === 5) pdf.setFillColor(250, 247, 237);
        else if (row.work_shift === "A" || row.work_shift === "C") pdf.setFillColor(249, 251, 249);
        else pdf.setFillColor(255, 255, 255);
        pdf.rect(x, y, width, height, "FD");
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(7.1);
        pdf.setTextColor(...ink);
        pdf.text(lines, x + cellPadding, y + cellPadding + 2.4, { lineHeightFactor: 1.12 });
        x += width;
      });
      return y + height;
    }

    function drawFooter() {
      pdf.setDrawColor(...gold);
      pdf.setLineWidth(0.5);
      pdf.line(margin, pageHeight - 8, pageWidth - margin, pageHeight - 8);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(93, 108, 99);
      pdf.text("ADECOAGRO MINING CLOUD · Energia em crescimento", margin, pageHeight - 4);
      pdf.text(String(pdf.internal.getCurrentPageInfo().pageNumber), pageWidth - margin, pageHeight - 4, { align: "right" });
    }

    function drawPageIntro() {
      drawMasthead();
      const gap = 4;
      const cardWidth = (availableWidth - gap * 3) / 4;
      const cards = [
        [words.total, stats.consumed === null ? words.unavailable : fmt(stats.consumed) + " kWh"],
        [words.realTotal, fmt(stats.realTotal) + " kWh"],
        [words.estimatedTotal, fmt(stats.estimatedTotal) + " kWh"],
        [words.monthly, stats.monthly === null ? "—" : fmt(stats.monthly) + " kWh"],
        [words.avg, stats.avg === null ? "—" : fmt(stats.avg) + " MW"],
        [words.peak, stats.peak === null ? "—" : fmt(stats.peak) + " MW"],
        [words.count, String(stats.count)],
        [words.calibration, String(stats.calibration)]
      ];
      cards.forEach((card, index) => {
        const row = Math.floor(index / 4);
        const column = index % 4;
        drawMetricCard(margin + column * (cardWidth + gap), 39 + row * 20, cardWidth, card[0], card[1]);
      });
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(7);
      pdf.setTextColor(91, 108, 98);
      const noteLines = pdf.splitTextToSize(words.note, availableWidth);
      pdf.text(noteLines.slice(0, 2), margin, 81);
      return 85;
    }

    let y = drawPageIntro();
    y = drawTableHeader(y);
    rows.forEach(row => {
      const needed = rowHeightFor(row);
      if (y + needed > pageHeight - 12) {
        drawFooter();
        pdf.addPage();
        drawMasthead();
        y = 39;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(9);
        pdf.setTextColor(...green);
        pdf.text(words.title + " · " + reportPeriod, margin, y);
        y = drawTableHeader(y + 4);
      }
      y = drawRow(row, y);
    });
    drawFooter();

    pdf.save("relatorio-energia-" + startDate + "-" + endDate + ".pdf");
  }

  return <section className="panel" style={{ maxWidth: 1400 }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <div><h2 style={{ marginBottom: 4 }}>{words.title}</h2><p style={{ marginTop: 0, color: "#63756a" }}>{words.subtitle}</p></div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="secondary" onClick={load} disabled={loading}>{words.refresh}</button>
        <button type="button" onClick={exportPdf} disabled={loading || !rows.length}>{words.pdf}</button>
        <button type="button" onClick={exportJpg} disabled={loading || !rows.length}>{words.jpg}</button>
      </div>
    </div>
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end", margin: "18px 0" }}>
      <label style={{ minWidth: 150, flex: "1 1 150px" }}>{words.period}
        <select value={period} onChange={e => periodChange(e.target.value)}>
          <option value="turno">{words.shiftLevel}</option><option value="diario">{words.day}</option><option value="semanal">{words.week}</option><option value="mensal">{words.month}</option>
        </select>
      </label>
      {period === "turno" && <label style={{ minWidth: 100 }}>{words.shift}<select value={shift} onChange={e => setShift(e.target.value)}><option value="A">A</option><option value="B">B</option><option value="C">C</option></select></label>}
      <label style={{ minWidth: 140 }}>{words.from}<input type="date" value={startDate} onChange={e => changeStartDate(e.target.value)} /></label>
      <label style={{ minWidth: 140 }}>{words.to}<input type="date" min={startDate} value={endDate} onChange={e => setEndDate(e.target.value)} /></label>
    </div>
    {error && <p role="alert" style={{ color: "#a73535" }}>{error}</p>}
    {loading ? <p>{words.loading}</p> : <>
      <div ref={captureRef} style={{ background: "#fff", padding: 12, borderRadius: 12 }}>
        <h3 style={{ marginTop: 0, color: "#164d35" }}>{words.title} · {startDate} — {endDate}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
          {[
            [words.total, stats.consumed === null ? words.unavailable : fmt(stats.consumed) + " kWh"],
            [words.realTotal, fmt(stats.realTotal) + " kWh"],
            [words.estimatedTotal, fmt(stats.estimatedTotal) + " kWh"],
            [words.calibration, String(stats.calibration)],
            [words.avg, stats.avg === null ? "—" : fmt(stats.avg) + " MW"],
            [words.peak, stats.peak === null ? "—" : fmt(stats.peak) + " MW"],
            [words.count, String(stats.count)],
            [words.monthly, stats.monthly === null ? "—" : fmt(stats.monthly) + " kWh"]
          ].map(([label, value]) => <div key={label} style={{ border: "1px solid #cbd8ce", borderRadius: 10, padding: 12, background: "#f8fbf8" }}><small style={{ color: "#26704b", fontWeight: 700 }}>{label}</small><strong style={{ display: "block", marginTop: 6, fontSize: 18 }}>{value}</strong></div>)}
        </div>
        <p style={{ color: "#607268", fontSize: 12 }}>{words.note} {words.calibration}: {stats.calibration}.</p>
        {!rows.length ? <p>{words.empty}</p> : <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 980, fontSize: 13 }}>
            <thead><tr>{[words.date, words.shift, words.power, words.consumption, words.mainPart, words.containerPart, words.reading, words.generators, words.source].map(item => <th key={item} style={{ textAlign: "left", padding: 9, background: "#164d35", color: "white" }}>{item}</th>)}</tr></thead>
            <tbody>{rows.map(row => {
              const consumptionLabel = row.reset ? (row.consumed !== null ? fmt(row.consumed) + " · " + words.reset : words.reset) : row.consumed !== null ? fmt(row.consumed) : row.baseline ? words.baseline : words.noDelta;
              const originLabel = row.origin === "real" ? words.real : row.origin === "estimated" ? words.estimated : words.unknown;
              return <tr key={row.id} style={{ borderBottom: "1px solid #dce7df" }}>
                <td style={{ padding: 9 }}>{row.report_date}</td><td style={{ padding: 9 }}>{row.work_shift}</td>
                <td style={{ padding: 9 }}>{row.power === null ? "—" : fmt(row.power)}</td>
                <td style={{ padding: 9 }}>{consumptionLabel}</td><td style={{ padding: 9 }}>{fmt(row.estimatedMain)}</td><td style={{ padding: 9 }}>{fmt(row.estimatedContainer)}</td><td style={{ padding: 9 }}>{fmt(row.reading)}</td>
                <td style={{ padding: 9 }}>{fmt(row.generators)}</td><td style={{ padding: 9 }}>{originLabel}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>}
      </div>
    </>}
  </section>;
}
