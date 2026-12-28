import React, { useEffect, useMemo, useRef, useState } from "react";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";

const number = value => {
  if (value === null || value === undefined || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};
const fmt = value => value === null || value === undefined ? "—" : Number(value).toLocaleString("pt-BR", { maximumFractionDigits: 2 });
const shiftOrder = { A: 0, B: 1, C: 2 };

function buildEnergyRows(source) {
  const unique = new Map();
  for (const report of source || []) {
    const shift = String(report.work_shift || "").toUpperCase();
    if (!report.report_date || !shiftOrder.hasOwnProperty(shift)) continue;
    const key = report.report_date + "|" + shift;
    const current = unique.get(key);
    if (!current || new Date(report.updated_at || report.created_at || 0) >= new Date(current.updated_at || current.created_at || 0)) unique.set(key, report);
  }
  const ordered = [...unique.values()].sort((a, b) => a.report_date.localeCompare(b.report_date) || shiftOrder[a.work_shift] - shiftOrder[b.work_shift]);
  let previous = null;
  return ordered.map(report => {
    const field = { A: "consumption_shift_a_kwh", B: "consumption_shift_b_kwh", C: "consumption_shift_c_kwh" }[report.work_shift];
    const reading = number(report[field] ?? report["shift_" + report.work_shift.toLowerCase() + "_consumption_kwh"]);
    let consumed = null;
    let reset = false;
    if (reading !== null && previous !== null) {
      if (reading >= previous) consumed = reading - previous;
      else reset = true;
    }
    if (reading !== null) previous = reading;
    return {
      id: report.id,
      report_date: report.report_date,
      work_shift: report.work_shift,
      reading,
      consumed,
      reset,
      power: number(report.power_mw),
      monthly: number(report.monthly_kwh ?? report.month_consumption_kwh),
      generators: number(report.generators_online ?? report.generators_running),
      rpm: number(report.rpm_moagem ?? report.moenda_rpm ?? report.grinding_rpm),
      origin: report.energy_consumption_source || report.consumption_source || ""
    };
  });
}

export default function EnergyReports({ supabase, lang = "pt-BR" }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("turno");
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(() => new Date().toISOString().slice(0, 10));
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
    count: "Turnos registrados", monthly: "Último acumulado mensual (kWh)",
    date: "Fecha", power: "Potencia (MW)", consumption: "Consumo del turno (kWh)",
    reading: "Lectura del medidor (kWh)", generators: "Generadores", rpm: "RPM de la moenda",
    source: "Origen", real: "Lectura de medidor", estimated: "Estimado", unknown: "No informado",
    reset: "Reinicio detectado: delta no sumado", noDelta: "Sin lectura anterior para calcular delta",
    pdf: "Exportar PDF", jpg: "Exportar JPG", refresh: "Actualizar", noRpm: "RPM aún no registrado",
    note: "El consumo se calcula por diferencia entre lecturas consecutivas válidas. Después de un reinicio, el primer valor se usa como nueva referencia y no se suma como consumo.",
    unavailable: "No hay datos suficientes para calcular consumo."
  } : en ? {
    title: "Energy reports", subtitle: "Independent consumption and generation dashboard",
    period: "Report level", shift: "Shift", from: "From", to: "To",
    shiftLevel: "By shift", day: "Daily", week: "Weekly", month: "Monthly",
    loading: "Loading energy records...", empty: "No operational reports in the selected period.",
    total: "Calculated consumption (kWh)", avg: "Average power (MW)", peak: "Peak power (MW)",
    count: "Recorded shifts", monthly: "Latest monthly meter total (kWh)",
    date: "Date", power: "Power (MW)", consumption: "Shift consumption (kWh)",
    reading: "Meter reading (kWh)", generators: "Generators", rpm: "Mill RPM",
    source: "Source", real: "Meter reading", estimated: "Estimated", unknown: "Not provided",
    reset: "Meter reset detected: delta excluded", noDelta: "No previous reading to calculate delta",
    pdf: "Export PDF", jpg: "Export JPG", refresh: "Refresh", noRpm: "RPM not recorded yet",
    note: "Consumption is calculated from differences between consecutive valid readings. After a reset, the first value becomes the new baseline and is not counted as consumption.",
    unavailable: "Insufficient data to calculate consumption."
  } : {
    title: "Relatório de energia", subtitle: "Painel independente de consumo e geração",
    period: "Nível do relatório", shift: "Turno", from: "De", to: "Até",
    shiftLevel: "Por turno", day: "Diário", week: "Semanal", month: "Mensal",
    loading: "Carregando registros de energia...", empty: "Não há relatórios operacionais no período selecionado.",
    total: "Consumo calculado (kWh)", avg: "Potência média (MW)", peak: "Potência máxima (MW)",
    count: "Turnos registrados", monthly: "Último acumulado mensal (kWh)",
    date: "Data", power: "Potência (MW)", consumption: "Consumo do turno (kWh)",
    reading: "Leitura do medidor (kWh)", generators: "Geradores", rpm: "RPM da moenda",
    source: "Origem", real: "Leitura do medidor", estimated: "Estimado", unknown: "Não informado",
    reset: "Reinício detectado: diferença não somada", noDelta: "Sem leitura anterior para calcular diferença",
    pdf: "Exportar PDF", jpg: "Exportar JPG", refresh: "Atualizar", noRpm: "RPM ainda não registrado",
    note: "O consumo é calculado pela diferença entre leituras consecutivas válidas. Após uma reinicialização, o primeiro valor passa a ser a nova referência e não é somado como consumo.",
    unavailable: "Dados insuficientes para calcular o consumo."
  };

  async function load() {
    setLoading(true);
    setError("");
    const { data, error: queryError } = await supabase
      .from("daily_reports")
      .select("*")
      .order("report_date", { ascending: true })
      .limit(2000);
    if (queryError) setError(queryError.message);
    else setRecords(data || []);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const rows = useMemo(() => buildEnergyRows(records).filter(row =>
    row.report_date >= startDate && row.report_date <= endDate &&
    (period !== "turno" || row.work_shift === shift)
  ), [records, startDate, endDate, period, shift]);

  const stats = useMemo(() => {
    const consumed = rows.reduce((sum, row) => sum + (row.consumed ?? 0), 0);
    const powers = rows.map(row => row.power).filter(value => value !== null);
    const monthly = rows.map(row => row.monthly).filter(value => value !== null);
    return {
      consumed: rows.some(row => row.consumed !== null) ? consumed : null,
      avg: powers.length ? powers.reduce((a, b) => a + b, 0) / powers.length : null,
      peak: powers.length ? Math.max(...powers) : null,
      count: rows.length,
      monthly: monthly.length ? monthly[monthly.length - 1] : null
    };
  }, [rows]);

  function periodChange(value) {
    setPeriod(value);
    if (value === "diario") setEndDate(startDate);
    if (value === "semanal") {
      const date = new Date(startDate + "T12:00:00");
      date.setDate(date.getDate() + 6);
      setEndDate(date.toISOString().slice(0, 10));
    }
    if (value === "mensal") setEndDate(startDate.slice(0, 7) + "-" + new Date(Number(startDate.slice(0, 4)), Number(startDate.slice(5, 7)), 0).getDate().toString().padStart(2, "0"));
  }

  async function exportJpg() {
    if (!captureRef.current) return;
    try {
      const data = await toJpeg(captureRef.current, { quality: 0.96, pixelRatio: 2, backgroundColor: "#ffffff" });
      const link = document.createElement("a");
      link.download = "relatorio-energia-" + startDate + "-" + endDate + ".jpg";
      link.href = data;
      link.click();
    } catch (e) { setError(e.message || "JPG export failed"); }
  }
  function exportPdf() {
    const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    pdf.setFontSize(18);
    pdf.text(words.title, 14, 16);
    pdf.setFontSize(9);
    pdf.text(startDate + " a " + endDate + " · " + (period === "turno" ? "Turno " + shift : period), 14, 23);
    pdf.setFontSize(10);
    pdf.text(words.total + ": " + fmt(stats.consumed), 14, 34);
    pdf.text(words.avg + ": " + fmt(stats.avg), 90, 34);
    pdf.text(words.peak + ": " + fmt(stats.peak), 165, 34);
    pdf.text(words.count + ": " + stats.count, 240, 34);
    let y = 45;
    pdf.setFontSize(8);
    pdf.text([words.date, words.shift, words.power, words.consumption, words.reading, words.generators, words.rpm].join(" | "), 14, y);
    y += 6;
    rows.forEach(row => {
      if (y > 190) { pdf.addPage(); y = 18; }
      const line = [row.report_date, row.work_shift, fmt(row.power), fmt(row.consumed), fmt(row.reading), fmt(row.generators), fmt(row.rpm)].join(" | ");
      pdf.text(line.slice(0, 180), 14, y);
      y += 6;
    });
    pdf.save("relatorio-energia-" + startDate + "-" + endDate + ".pdf");
  }

  return <section className="panel" style={{ maxWidth: 1400 }}>
    <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <div><h2 style={{ marginBottom: 4 }}>{words.title}</h2><p style={{ marginTop: 0, color: "#63756a" }}>{words.subtitle}</p></div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="secondary" onClick={load} disabled={loading}>{words.refresh}</button>
        <button type="button" onClick={exportPdf} disabled={!rows.length}>{words.pdf}</button>
        <button type="button" onClick={exportJpg} disabled={!rows.length}>{words.jpg}</button>
      </div>
    </div>
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end", margin: "18px 0" }}>
      <label style={{ minWidth: 150, flex: "1 1 150px" }}>{words.period}
        <select value={period} onChange={e => periodChange(e.target.value)}>
          <option value="turno">{words.shiftLevel}</option><option value="diario">{words.day}</option><option value="semanal">{words.week}</option><option value="mensal">{words.month}</option>
        </select>
      </label>
      {period === "turno" && <label style={{ minWidth: 100 }}>{words.shift}<select value={shift} onChange={e => setShift(e.target.value)}><option value="A">A</option><option value="B">B</option><option value="C">C</option></select></label>}
      <label style={{ minWidth: 140 }}>{words.from}<input type="date" value={startDate} onChange={e => { setStartDate(e.target.value); if (period === "diario") setEndDate(e.target.value); }} /></label>
      <label style={{ minWidth: 140 }}>{words.to}<input type="date" value={endDate} min={startDate} onChange={e => setEndDate(e.target.value)} /></label>
    </div>
    {error && <p role="alert" style={{ color: "#a73535" }}>{error}</p>}
    {loading ? <p>{words.loading}</p> : <>
      <div ref={captureRef} style={{ background: "#fff", padding: 12, borderRadius: 12 }}>
        <h3 style={{ marginTop: 0, color: "#164d35" }}>{words.title} · {startDate} — {endDate}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10 }}>
          {[[words.total, stats.consumed === null ? words.unavailable : fmt(stats.consumed) + " kWh"], [words.avg, fmt(stats.avg) + " MW"], [words.peak, fmt(stats.peak) + " MW"], [words.count, String(stats.count)], [words.monthly, fmt(stats.monthly) + " kWh"]].map(([label, value]) => <div key={label} style={{ border: "1px solid #cbd8ce", borderRadius: 10, padding: 12, background: "#f8fbf8" }}><small style={{ color: "#26704b", fontWeight: 700 }}>{label}</small><strong style={{ display: "block", marginTop: 6, fontSize: 18 }}>{value}</strong></div>)}
        </div>
        <p style={{ color: "#607268", fontSize: 12 }}>{words.note}</p>
        {!rows.length ? <p>{words.empty}</p> : <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760, fontSize: 13 }}>
            <thead><tr>{[words.date, words.shift, words.power, words.consumption, words.reading, words.generators, words.rpm, words.source].map(item => <th key={item} style={{ textAlign: "left", padding: 9, background: "#164d35", color: "white" }}>{item}</th>)}</tr></thead>
            <tbody>{rows.map(row => <tr key={row.id} style={{ borderBottom: "1px solid #dce7df" }}>
              <td style={{ padding: 9 }}>{row.report_date}</td><td style={{ padding: 9 }}>{row.work_shift}</td><td style={{ padding: 9 }}>{fmt(row.power)}</td>
              <td style={{ padding: 9 }}>{row.reset ? words.reset : row.consumed === null ? words.noDelta : fmt(row.consumed)}</td>
              <td style={{ padding: 9 }}>{fmt(row.reading)}</td><td style={{ padding: 9 }}>{fmt(row.generators)}</td>
              <td style={{ padding: 9 }}>{row.rpm === null ? words.noRpm : fmt(row.rpm)}</td>
              <td style={{ padding: 9 }}>{row.origin === "estimated" ? words.estimated : row.reading === null ? words.unknown : words.real}</td>
            </tr>)}</tbody>
          </table>
        </div>}
      </div>
    </>}
  </section>;
}
