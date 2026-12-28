import React, { useMemo, useState } from "react";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";

const shiftOrder = { A: 0, B: 1, C: 2 };
const meterField = {
  A: "consumption_shift_a_kwh",
  B: "consumption_shift_b_kwh",
  C: "consumption_shift_c_kwh"
};

const number = value => {
  if (value === null || value === undefined || value === "") return null;
  const normalized = String(value).trim().replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
};
const fmt = value => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value ?? 0);
const dateOnly = value => new Date(value + "T12:00:00");
const iso = date => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
};
const mondayOf = date => {
  const d = new Date(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return iso(d);
};

export default function EnergyReports({ reports = [], lang = "pt-BR" }) {
  const es = lang === "es-419";
  const en = lang === "en-US";
  const words = en ? {
    title: "Energy reports and statistics", subtitle: "Energy data from saved operational reports",
    shift: "Shift", day: "Daily", week: "Weekly", month: "Monthly", date: "Reference date",
    all: "All shifts", consumption: "Energy consumption", power: "Plant power", rpm: "Milling RPM",
    generators: "Generators running", records: "Operational records", average: "Average plant power",
    averageRpm: "Average milling RPM", maxRpm: "Peak milling RPM", total: "Total consumption",
    noData: "No saved reports in this period.", jpg: "Export JPG", pdf: "Export PDF",
    note: "Consumption is calculated from consecutive meter readings. A marked meter reset starts a new cycle; only the manual unregistered-consumption adjustment is added.",
    report: "ADECOAGRO · ENERGY REPORT", period: "Period", detail: "Consumption by shift",
    footer: "Values are based on saved operational reports."
  } : es ? {
    title: "Reportes y estadísticas energéticas", subtitle: "Datos energéticos de los informes operacionales guardados",
    shift: "Turno", day: "Diario", week: "Semanal", month: "Mensual", date: "Fecha de referencia",
    all: "Todos los turnos", consumption: "Consumo de energía", power: "Potencia de planta", rpm: "RPM de molienda",
    generators: "Generadores en operación", records: "Registros operacionales", average: "Potencia media de planta",
    averageRpm: "RPM promedio de molienda", maxRpm: "RPM máximo de molienda", total: "Consumo total",
    noData: "No hay informes guardados en este período.", jpg: "Exportar JPG", pdf: "Exportar PDF",
    note: "El consumo se calcula entre lecturas consecutivas del medidor. Un reinicio marcado inicia un nuevo ciclo; solo se suma el ajuste manual de consumo aún no registrado.",
    report: "ADECOAGRO · INFORME ENERGÉTICO", period: "Período", detail: "Consumo por turno",
    footer: "Valores basados en informes operacionales guardados."
  } : {
    title: "Relatórios e estatísticas energéticas", subtitle: "Dados energéticos dos relatórios operacionais salvos",
    shift: "Turno", day: "Diário", week: "Semanal", month: "Mensal", date: "Data de referência",
    all: "Todos os turnos", consumption: "Consumo de energia", power: "Potência da planta", rpm: "RPM da moagem",
    generators: "Geradores em operação", records: "Registros operacionais", average: "Potência média da planta",
    averageRpm: "RPM médio da moagem", maxRpm: "RPM máximo da moagem", total: "Consumo total",
    noData: "Não há relatórios salvos neste período.", jpg: "Exportar JPG", pdf: "Exportar PDF",
    note: "O consumo é calculado entre leituras consecutivas do medidor. Um reset marcado inicia um novo ciclo; somente o ajuste manual de consumo ainda não contabilizado é somado.",
    report: "ADECOAGRO · RELATÓRIO ENERGÉTICO", period: "Período", detail: "Consumo por turno",
    footer: "Valores baseados nos relatórios operacionais salvos."
  };

  const [period, setPeriod] = useState("day");
  const [referenceDate, setReferenceDate] = useState(() => iso(new Date()));
  const [shift, setShift] = useState("all");
  const [exporting, setExporting] = useState(false);

  // Calcula os deltas na sequência cronológica completa antes de filtrar o período.
  // Assim, o primeiro turno de uma semana/mês também considera a leitura anterior.
  const calculated = useMemo(() => {
    const unique = new Map();
    [...reports].sort((a, b) =>
      String(a.report_date).localeCompare(String(b.report_date)) ||
      (shiftOrder[a.work_shift] ?? 9) - (shiftOrder[b.work_shift] ?? 9)
    ).forEach(row => {
      if (!row.report_date || !meterField[row.work_shift]) return;
      const key = row.report_date + "-" + row.work_shift;
      const old = unique.get(key);
      if (!old || (row.updated_at || row.created_at || "") > (old.updated_at || old.created_at || "")) {
        unique.set(key, row);
      }
    });

    const readings = [...unique.values()].sort((a, b) =>
      String(a.report_date).localeCompare(String(b.report_date)) ||
      shiftOrder[a.work_shift] - shiftOrder[b.work_shift]
    );

    let previous = null;
    return readings.map(row => {
      const reading = number(row[meterField[row.work_shift]]);
      let consumption = null;

      if (reading !== null) {
        if (row.meter_reset_detected) {
          // O reset explícito prevalece mesmo quando a nova leitura é maior.
          consumption = Math.max(0, number(row.meter_reset_estimated_kwh) ?? 0);
        } else if (previous !== null) {
          // Uma queda não pode gerar consumo negativo: passa a ser a nova base.
          consumption = reading >= previous ? reading - previous : 0;
        } else {
          // Primeira leitura conhecida é apenas a referência inicial.
          consumption = 0;
        }
        previous = reading;
      }

      return { ...row, meterReading: reading, energyConsumption: consumption };
    });
  }, [reports]);

  const bounds = useMemo(() => {
    const d = dateOnly(referenceDate);
    if (period === "day") return { start: referenceDate, end: referenceDate, label: referenceDate };
    if (period === "week") {
      const start = mondayOf(d);
      const endDate = dateOnly(start);
      endDate.setDate(endDate.getDate() + 6);
      return { start, end: iso(endDate), label: start + " — " + iso(endDate) };
    }
    const start = referenceDate.slice(0, 7) + "-01";
    const endDate = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return { start, end: iso(endDate), label: referenceDate.slice(0, 7) };
  }, [period, referenceDate]);

  const rows = calculated.filter(row =>
    row.report_date >= bounds.start &&
    row.report_date <= bounds.end &&
    (shift === "all" || row.work_shift === shift)
  );
  const totalConsumption = rows.reduce((sum, row) => sum + (row.energyConsumption ?? 0), 0);
  const powerValues = rows.map(row => number(row.power_mw)).filter(value => value !== null);
  const rpmValues = rows.map(row => number(row.milling_rpm)).filter(value => value !== null);
  const generatorValues = rows.map(row => number(row.generators_running ?? row.generators_online))
    .filter(value => value !== null);
  const averagePower = powerValues.length ? powerValues.reduce((a, b) => a + b, 0) / powerValues.length : 0;
  const peakRpm = rpmValues.length ? Math.max(...rpmValues) : 0;
  const averageRpm = rpmValues.length ? rpmValues.reduce((a, b) => a + b, 0) / rpmValues.length : 0;
  const averageGenerators = generatorValues.length
    ? generatorValues.reduce((a, b) => a + b, 0) / generatorValues.length
    : 0;
  const grouped = ["A", "B", "C"].map(key => ({
    shift: key,
    consumption: rows.filter(row => row.work_shift === key)
      .reduce((sum, row) => sum + (row.energyConsumption ?? 0), 0)
  }));

  async function exportReport(type) {
    const node = document.getElementById("energy-report-capture");
    if (!node || exporting) return;
    setExporting(true);
    try {
      const dataUrl = await toJpeg(node, {
        quality: 0.96,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        cacheBust: true
      });
      const filename = "adecoagro-energia-" + period + "-" + referenceDate;
      if (type === "jpg") {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = filename + ".jpg";
        document.body.appendChild(link);
        link.click();
        link.remove();
      } else {
        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 8;
        const printableWidth = pageWidth - margin * 2;
        const printableHeight = pageHeight - margin * 2;
        const sourceWidth = node.scrollWidth || node.offsetWidth;
        const sourceHeight = node.scrollHeight || node.offsetHeight;
        const imageHeight = printableWidth * (sourceHeight / sourceWidth);
        const pages = Math.max(1, Math.ceil(imageHeight / printableHeight));

        // Mantém a proporção da imagem e divide relatórios longos em várias páginas.
        for (let page = 0; page < pages; page++) {
          if (page > 0) pdf.addPage();
          pdf.addImage(
            dataUrl,
            "JPEG",
            margin,
            margin - page * printableHeight,
            printableWidth,
            imageHeight,
            undefined,
            "FAST"
          );
        }
        pdf.save(filename + ".pdf");
      }
    } catch (error) {
      window.alert((es ? "No se pudo exportar: " : en ? "Export failed: " : "Falha ao exportar: ") + error.message);
    } finally {
      setExporting(false);
    }
  }

  const card = {
    background: "#f4f8f5",
    border: "1px solid #d7e2da",
    borderRadius: 10,
    padding: 13,
    minWidth: 0
  };
  const metric = {
    display: "block",
    fontSize: 21,
    color: "#164c35",
    marginTop: 5,
    overflowWrap: "anywhere"
  };

  return <section className="panel energy-reports">
    <h2>{words.title}</h2>
    <p>{words.subtitle}</p>
    <div className="history-filters">
      <label>{words.date}<input type="date" value={referenceDate} onChange={e => setReferenceDate(e.target.value)} /></label>
      <label>{words.period}<select value={period} onChange={e => setPeriod(e.target.value)}>
        <option value="day">{words.day}</option>
        <option value="week">{words.week}</option>
        <option value="month">{words.month}</option>
      </select></label>
      <label>{words.shift}<select value={shift} onChange={e => setShift(e.target.value)}>
        <option value="all">{words.all}</option>
        <option value="A">A</option>
        <option value="B">B</option>
        <option value="C">C</option>
      </select></label>
    </div>

    <div id="energy-report-capture" style={{
      background: "#fff",
      color: "#183329",
      border: "1px solid #d6e1d8",
      borderRadius: 12,
      padding: 18,
      marginTop: 14,
      boxSizing: "border-box",
      width: "100%"
    }}>
      <div style={{ borderBottom: "3px solid #174b35", paddingBottom: 12, marginBottom: 14 }}>
        <div style={{ color: "#174b35", fontWeight: 800, letterSpacing: 1 }}>ADECOAGRO</div>
        <h2 style={{ margin: "4px 0", color: "#174b35" }}>{words.report}</h2>
        <div>{words.period}: {bounds.label} · {words.shift}: {shift === "all" ? words.all : shift}</div>
      </div>

      {rows.length ? <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: 9 }}>
          <div style={card}><small>{words.total}</small><strong style={metric}>{fmt(totalConsumption)} kWh</strong></div>
          <div style={card}><small>{words.average}</small><strong style={metric}>{averagePower.toFixed(2)} MW</strong></div>
          <div style={card}><small>{words.averageRpm}</small><strong style={metric}>{fmt(averageRpm)} RPM</strong></div>
          <div style={card}><small>{words.maxRpm}</small><strong style={metric}>{fmt(peakRpm)} RPM</strong></div>
          <div style={card}><small>{words.generators}</small><strong style={metric}>{averageGenerators.toFixed(1)} / 3</strong></div>
        </div>

        <h3 style={{ margin: "18px 0 8px" }}>{words.detail}</h3>
        {grouped.filter(item => shift === "all" || item.shift === shift).map(item => (
          <div key={item.shift} style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 12,
            padding: "8px 0",
            borderBottom: "1px solid #e1e9e3"
          }}>
            <b>{words.shift} {item.shift}</b><strong>{fmt(item.consumption)} kWh</strong>
          </div>
        ))}

        <h3 style={{ margin: "18px 0 8px" }}>{words.records} ({rows.length})</h3>
        {rows.map((row, index) => (
          <div key={row.id || row.report_date + row.work_shift + index} style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: 6,
            padding: "7px 0",
            borderBottom: "1px solid #edf1ee",
            fontSize: 12
          }}>
            <span>{row.report_date} · {row.work_shift}</span>
            <span>{row.energyConsumption === null ? "—" : fmt(row.energyConsumption) + " kWh"}</span>
            <span>{number(row.power_mw)?.toFixed(2) ?? "0.00"} MW · {fmt(row.milling_rpm)} RPM</span>
          </div>
        ))}
      </> : <p>{words.noData}</p>}

      <p style={{ marginTop: 16, fontSize: 11, color: "#607268" }}>
        {words.note}<br />{words.footer}
      </p>
    </div>

    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
      <button type="button" onClick={() => exportReport("jpg")} disabled={!rows.length || exporting}>
        {exporting ? "..." : words.jpg}
      </button>
      <button type="button" className="secondary" onClick={() => exportReport("pdf")} disabled={!rows.length || exporting}>
        {exporting ? "..." : words.pdf}
      </button>
    </div>
    <p style={{ fontSize: 12, color: "#68786e" }}>{words.note}</p>
  </section>;
}
