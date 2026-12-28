import React, { useMemo, useRef, useState } from "react";
import { toJpeg } from "html-to-image";
import jsPDF from "jspdf";

const shifts = ["A", "B", "C"];
const number = value => value === null || value === undefined || value === "" ? null : Number(value);
const fmt = value => new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 }).format(value || 0);
const dateText = value => value ? new Date(value + "T12:00:00").toLocaleDateString("pt-BR") : "—";

function getEnergyEvents(reports) {
  const readings = new Map();
  (reports || []).forEach(report => {
    shifts.forEach(shift => {
      const value = number(report[`consumption_shift_${shift.toLowerCase()}_kwh`]);
      if (value === null) return;
      const key = `${report.report_date}|${shift}`;
      const previous = readings.get(key);
      if (!previous || report.work_shift === shift) readings.set(key, {
        date: report.report_date, shift, value,
        reset: Boolean(report.meter_reset_detected),
        power: number(report.power_mw), rpm: number(report.rpm_moagem),
        generators: number(report.generators_running)
      });
    });
  });
  const order = { A: 0, B: 1, C: 2 };
  const list = [...readings.values()].sort((a,b) => a.date.localeCompare(b.date) || order[a.shift]-order[b.shift]);
  let previous = null;
  return list.map(item => {
    let consumption = 0;
    if (previous !== null) {
      if (item.value >= previous) consumption = item.value - previous;
      else if (item.reset) consumption = item.value;
    }
    previous = item.value;
    return { ...item, consumption };
  });
}

export default function EnergyReports({ reports = [], lang = "pt-BR" }) {
  const [period, setPeriod] = useState("month");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [shift, setShift] = useState("");
  const [message, setMessage] = useState("");
  const captureRef = useRef(null);
  const pt = lang === "pt-BR";
  const en = lang === "en-US";
  const t = (pt ? {
    title:"Relatório de Energia", subtitle:"Estatísticas de moagem e geração de energia",
    period:"Período", shift:"Turno", all:"Todos", day:"Diário", week:"Semanal", month:"Mensal", custom:"Personalizado",
    from:"Data inicial", to:"Data final", query:"Consultar", total:"Consumo total", avg:"Potência média",
    generators:"Média de geradores", rpm:"RPM médio da moagem", chart:"Consumo por turno", evolution:"Evolução diária",
    details:"Detalhamento por turno", date:"Data", consumption:"Consumo (kWh)", power:"Potência (MW)", active:"Geradores", export:"Exportar",
    noData:"Não há leituras de energia no período selecionado.", note:"Os valores são calculados a partir das leituras de energia registradas nos relatórios operacionais."
  } : en ? {
    title:"Energy Report", subtitle:"Milling and power generation statistics", period:"Period", shift:"Shift", all:"All", day:"Daily", week:"Weekly", month:"Monthly", custom:"Custom",
    from:"Start date", to:"End date", query:"Apply", total:"Total consumption", avg:"Average power", generators:"Average generators", rpm:"Average milling RPM", chart:"Consumption by shift", evolution:"Daily trend", details:"Shift details", date:"Date", consumption:"Consumption (kWh)", power:"Power (MW)", active:"Generators", export:"Export", noData:"No energy readings for this period.", note:"Values are calculated from energy readings saved in operational reports."
  } : {
    title:"Informe de Energía", subtitle:"Estadísticas de molienda y generación de energía", period:"Período", shift:"Turno", all:"Todos", day:"Diario", week:"Semanal", month:"Mensual", custom:"Personalizado",
    from:"Fecha inicial", to:"Fecha final", query:"Consultar", total:"Consumo total", avg:"Potencia media", generators:"Promedio de generadores", rpm:"RPM promedio de molienda", chart:"Consumo por turno", evolution:"Evolución diaria", details:"Detalle por turno", date:"Fecha", consumption:"Consumo (kWh)", power:"Potencia (MW)", active:"Generadores", export:"Exportar", noData:"No hay lecturas de energía en el período seleccionado.", note:"Los valores se calculan a partir de las lecturas de energía registradas en los informes operacionales."
  });
  const allEvents = useMemo(() => getEnergyEvents(reports), [reports]);
  const bounds = useMemo(() => {
    const now = new Date();
    const end = now.toISOString().slice(0,10);
    let start = end;
    if (period === "week") { const d = new Date(now); d.setDate(d.getDate()-6); start = d.toISOString().slice(0,10); }
    if (period === "month") start = `${end.slice(0,7)}-01`;
    if (period === "custom") { start = from || "0000-01-01"; return {start, end:to || "9999-12-31"}; }
    return {start, end};
  }, [period, from, to]);
  const filtered = useMemo(() => allEvents.filter(x => x.date >= bounds.start && x.date <= bounds.end && (!shift || x.shift === shift)), [allEvents,bounds,shift]);
  const total = filtered.reduce((sum,x)=>sum+x.consumption,0);
  const mean = key => { const values=filtered.map(x=>x[key]).filter(x=>x!==null); return values.length ? values.reduce((a,b)=>a+b,0)/values.length : 0; };
  const byShift = shifts.map(s=>({shift:s,value:filtered.filter(x=>x.shift===s).reduce((a,b)=>a+b.consumption,0)}));
  const byDate = [...new Set(filtered.map(x=>x.date))].sort().map(date=>({date,value:filtered.filter(x=>x.date===date).reduce((a,b)=>a+b.consumption,0)}));
  const maxShift = Math.max(1,...byShift.map(x=>x.value));
  const maxDate = Math.max(1,...byDate.map(x=>x.value));
  async function exportImage() {
    if (!captureRef.current) return;
    try { const data = await toJpeg(captureRef.current,{quality:0.96,pixelRatio:2,backgroundColor:"#f4f7f4"}); const a=document.createElement("a"); a.href=data; a.download="relatorio-energia.jpg"; a.click(); setMessage("JPG exportado."); } catch(e) { setMessage("Não foi possível exportar o JPG: "+e.message); }
  }
  async function exportPdf() {
    if (!captureRef.current) return;
    try { const data=await toJpeg(captureRef.current,{quality:0.96,pixelRatio:2,backgroundColor:"#f4f7f4"}); const pdf=new jsPDF("landscape","mm","a4"); const props=pdf.getImageProperties(data); const w=287; const h= Math.min(200, w*props.height/props.width); pdf.addImage(data,"JPEG",5,5,w,h); pdf.save("relatorio-energia.pdf"); setMessage("PDF exportado."); } catch(e) { setMessage("Não foi possível exportar o PDF: "+e.message); }
  }
  const card={background:"#fff",border:"1px solid #dce5dd",borderRadius:12,padding:14,minWidth:0};
  const button={border:0,borderRadius:8,padding:"10px 14px",background:"#174b35",color:"#fff",fontWeight:700};
  return <section className="panel energy-module">
    <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap",alignItems:"center"}}>
      <div><h2 style={{marginBottom:4}}>{t.title}</h2><p style={{marginTop:0,color:"#607268"}}>{t.subtitle}</p></div>
      <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" style={button} onClick={exportPdf}>PDF</button><button type="button" style={button} onClick={exportImage}>JPG</button></div>
    </div>
    <div style={{...card,display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10,marginBottom:14}}>
      <label>{t.period}<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="day">{t.day}</option><option value="week">{t.week}</option><option value="month">{t.month}</option><option value="custom">{t.custom}</option></select></label>
      {period==="custom" && <><label>{t.from}<input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>{t.to}<input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></>}
      <label>{t.shift}<select value={shift} onChange={e=>setShift(e.target.value)}><option value="">{t.all}</option>{shifts.map(s=><option key={s} value={s}>Turno {s}</option>)}</select></label>
      <div style={{display:"flex",alignItems:"end"}}><button type="button" style={button} onClick={()=>setMessage("")}>{t.query}</button></div>
    </div>
    <div ref={captureRef} style={{background:"#f4f7f4",padding:12,borderRadius:12,color:"#19372a"}}>
      <header style={{background:"#174b35",color:"#fff",padding:16,borderRadius:10,marginBottom:12}}><strong style={{letterSpacing:1}}>ADECOAGRO · MINING CLOUD</strong><div style={{fontSize:20,fontWeight:800,marginTop:5}}>{t.title}</div><small>{dateText(bounds.start)} — {dateText(bounds.end)}</small></header>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:10,marginBottom:12}}>
        {[[t.total,fmt(total)+" kWh"],[t.avg,mean("power").toFixed(2)+" MW"],[t.generators,mean("generators").toFixed(1)+"/3"],[t.rpm,fmt(mean("rpm"))+" RPM"]].map(([label,value])=><div key={label} style={card}><small style={{color:"#65766c"}}>{label}</small><div style={{fontSize:22,fontWeight:800,marginTop:7}}>{value}</div></div>)}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))",gap:12}}>
        <div style={card}><b>{t.chart}</b>{byShift.map(x=><div key={x.shift} style={{display:"grid",gridTemplateColumns:"48px 1fr 72px",gap:8,alignItems:"center",marginTop:13}}><b>A/B/C".replace("A/B/C",x.shift)</b><div style={{height:12,background:"#e4ebe5",borderRadius:9,overflow:"hidden"}}><div style={{height:"100%",width:(x.value/maxShift*100)+"%",background:"#24734d",borderRadius:9}}/></div><small>{fmt(x.value)}</small></div>)}</div>
        <div style={card}><b>{t.evolution}</b>{byDate.length?byDate.slice(-10).map(x=><div key={x.date} style={{display:"grid",gridTemplateColumns:"75px 1fr 68px",gap:7,alignItems:"center",marginTop:9}}><small>{dateText(x.date)}</small><div style={{height:10,background:"#e4ebe5",borderRadius:8,overflow:"hidden"}}><div style={{height:"100%",width:(x.value/maxDate*100)+"%",background:"#b78a35"}}/></div><small>{fmt(x.value)}</small></div>):<p>{t.noData}</p>}</div>
      </div>
      <div style={{...card,marginTop:12,overflowX:"auto"}}><b>{t.details}</b><table style={{width:"100%",borderCollapse:"collapse",marginTop:10,fontSize:13}}><thead><tr>{[t.date,t.shift,t.consumption,t.power,t.rpm,t.active].map(x=><th key={x} style={{textAlign:"left",padding:8,borderBottom:"1px solid #dce5dd"}}>{x}</th>)}</tr></thead><tbody>{filtered.map((x,i)=><tr key={x.date+x.shift+i}>{[dateText(x.date),"Turno "+x.shift,fmt(x.consumption),x.power===null?"—":x.power+" MW",x.rpm===null?"—":fmt(x.rpm),x.generators===null?"—":x.generators+"/3"].map((v,j)=><td key={j} style={{padding:8,borderBottom:"1px solid #edf1ed"}}>{v}</td>)}</tr>)}</tbody></table>{!filtered.length&&<p>{t.noData}</p>}</div>
      <p style={{fontSize:11,color:"#65766c",margin:"12px 2px 2px"}}>{t.note}</p>
    </div>
    {message&&<p role="status">{message}</p>}
  </section>;
}
