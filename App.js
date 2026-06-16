import { useState } from "react";
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine
} from "recharts";

// ── Brand tokens ─────────────────────────────────────────────────────
const T = {
  yellow:      "#FFD100",
  yellowDark:  "#C9A600",
  yellowLight: "#FFF7CC",
  gray:        "#58595B",
  grayDark:    "#3A3A3C",
  grayMid:     "#D0D0D0",
  grayLight:   "#F5F5F5",
  grayText:    "#7A7A7A",
  white:       "#FFFFFF",
  black:       "#1E1E1E",
  green:       "#2D7D46",
  greenLight:  "#E8F5EE",
  red:         "#C0392B",
  redLight:    "#FDECEA",
  orange:      "#D4680A",
  orangeLight: "#FEF3E2",
  bg:          "#F2F2F2",
};

// ── Curva S data ──────────────────────────────────────────────────────
const curvaSData = [
  { sem: "S18", prog: 12, real: 11 }, { sem: "S19", prog: 22, real: 20 },
  { sem: "S20", prog: 34, real: 32 }, { sem: "S21", prog: 45, real: 43 },
  { sem: "S22", prog: 55, real: 51 }, { sem: "S23", prog: 65, real: 60 },
  { sem: "S24", prog: 74, real: null },{ sem: "S25", prog: 82, real: null },
  { sem: "S26", prog: 90, real: null },{ sem: "S27", prog: 96, real: null },
  { sem: "S28", prog: 100,real: null },
];

const hhData = [
  { dia: "L", hh: 192, rend: 2.3 }, { dia: "M", hh: 184, rend: 2.1 },
  { dia: "X", hh: 208, rend: 2.6 }, { dia: "J", hh: 176, rend: 1.9 },
  { dia: "V", hh: 200, rend: 2.4 }, { dia: "S", hh: 96,  rend: 2.2 },
];

const cumplimientoData = [
  { sem: "S20", pct: 74 }, { sem: "S21", pct: 81 },
  { sem: "S22", pct: 78 }, { sem: "S23", pct: 87 },
];

const obras = [
  { id: 1, nombre: "QUORA", ciudad: "Bogotá", tipo: "Residencial",
    avanceReal: 60, avanceProg: 65, personal: 24, novedades: 3, compromisos: 87,
    estado: "Rezago", rezago: -5, semana: "S23" },
  { id: 2, nombre: "Parque Industrial Soacha", ciudad: "Soacha", tipo: "Industrial",
    avanceReal: 44, avanceProg: 42, personal: 18, novedades: 1, compromisos: 93,
    estado: "Adelanto", rezago: +2, semana: "S23" },
  { id: 3, nombre: "Centro Comercial Usaquén", ciudad: "Bogotá", tipo: "Comercial",
    avanceReal: 78, avanceProg: 78, personal: 31, novedades: 0, compromisos: 91,
    estado: "Al día", rezago: 0, semana: "S23" },
];

const actividades = [
  { nombre: "Fundida placa entrepiso", unidad: "m²", prog: 240, real: 148, hoy: 18 },
  { nombre: "Mampostería bloque 4",    unidad: "m²", prog: 180, real: 112, hoy: 12 },
  { nombre: "Tubería hidráulica",      unidad: "ml", prog: 320, real: 205, hoy: 24 },
  { nombre: "Instalación eléctrica",   unidad: "ml", prog: 480, real: 190, hoy: 30 },
  { nombre: "Estructura metálica",     unidad: "kg", prog: 12000,real: 9400,hoy: 320 },
];

const novedades = [
  { id: "N-031", titulo: "Fisura en viga secundaria eje B-4", cat: "Calidad",
    resp: "Res. Gómez", fecha: "09/06/26 07:42", estado: "Abierta", obra: "QUORA" },
  { id: "N-030", titulo: "Acumulación agua zona cimentación", cat: "Seguridad",
    resp: "SISO Torres", fecha: "08/06/26 16:10", estado: "En gestión", obra: "QUORA" },
  { id: "N-028", titulo: "Faltante varilla 1/2\" en bodega", cat: "Recursos",
    resp: "Almacén", fecha: "07/06/26 09:55", estado: "Cerrada", obra: "Parque Industrial Soacha" },
];

// ── Shared UI ─────────────────────────────────────────────────────────
const Badge = ({ label, color, bg }) => (
  <span style={{ background: bg, color, fontSize: 11, fontWeight: 700,
    borderRadius: 20, padding: "3px 10px", display: "inline-block", whiteSpace: "nowrap" }}>
    {label}
  </span>
);

const KpiCard = ({ valor, label, sub, color = T.black, icon }) => (
  <div style={{ background: T.white, borderRadius: 12, padding: "18px 20px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.07)", flex: 1, minWidth: 140 }}>
    <div style={{ fontSize: 12, fontWeight: 700, color: T.grayText,
      textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 }}>
      {icon && <span style={{ marginRight: 6 }}>{icon}</span>}{label}
    </div>
    <div style={{ fontSize: 32, fontWeight: 900, color, lineHeight: 1 }}>{valor}</div>
    {sub && <div style={{ fontSize: 12, color: T.grayText, marginTop: 6 }}>{sub}</div>}
  </div>
);

const SectionTitle = ({ children, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
    marginBottom: 14 }}>
    <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: T.black }}>{children}</h2>
    {action && (
      <button style={{ background: "none", border: `1.5px solid ${T.grayMid}`, borderRadius: 8,
        padding: "6px 14px", fontSize: 12, fontWeight: 700, color: T.gray, cursor: "pointer" }}>
        {action}
      </button>
    )}
  </div>
);

const ProgressBar = ({ value, max = 100, prog, thin = false }) => {
  const pct = Math.min((value / max) * 100, 100);
  const progPct = prog ? Math.min((prog / max) * 100, 100) : null;
  const color = pct >= (progPct || 0) ? T.green : pct >= (progPct || 0) - 8 ? T.orange : T.red;
  return (
    <div style={{ position: "relative", background: T.grayLight,
      borderRadius: 6, height: thin ? 6 : 10, overflow: "visible" }}>
      {progPct && (
        <div style={{ position: "absolute", left: `${progPct}%`, top: -3,
          width: 2, height: thin ? 12 : 16, background: T.gray,
          borderRadius: 2, zIndex: 2 }} title={`Programado: ${progPct.toFixed(0)}%`} />
      )}
      <div style={{ width: `${pct}%`, background: color,
        height: "100%", borderRadius: 6, transition: "width 0.4s" }} />
    </div>
  );
};

// Custom tooltip for Curva S
const CurvaSTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: T.white, border: `1px solid ${T.grayMid}`,
      borderRadius: 8, padding: "10px 14px", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}>
      <div style={{ fontWeight: 800, marginBottom: 6, color: T.black }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, marginBottom: 2 }}>
          {p.name}: <b>{p.value != null ? p.value + "%" : "—"}</b>
        </div>
      ))}
      {payload[0]?.value != null && payload[1]?.value != null && (
        <div style={{ borderTop: `1px solid ${T.grayMid}`, marginTop: 6, paddingTop: 6,
          color: payload[1].value >= payload[0].value ? T.green : T.red, fontWeight: 700 }}>
          {payload[1].value >= payload[0].value ? "▲" : "▼"}{" "}
          {Math.abs(payload[1].value - payload[0].value)}% vs programado
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════
// VIEWS
// ════════════════════════════════════════════════════════════════════

// ── 1. RESUMEN GENERAL ───────────────────────────────────────────────
const ViewResumen = ({ setView, setObraActiva }) => (
  <div>
    {/* KPIs globales */}
    <div style={{ display: "flex", gap: 14, marginBottom: 24, flexWrap: "wrap" }}>
      <KpiCard valor="3" label="Obras activas" sub="Bogotá y Soacha" icon="🏗" />
      <KpiCard valor="73" label="Operarios hoy" sub="En las 3 obras" color={T.black} icon="👷" />
      <KpiCard valor="4" label="Novedades abiertas" sub="2 críticas" color={T.red} icon="⚠" />
      <KpiCard valor="87%" label="Compromisos" sub="Semana 23" color={T.green} icon="✓" />
    </div>

    {/* Tabla de obras */}
    <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)", marginBottom: 24 }}>
      <SectionTitle action="+ Nueva obra">Obras en ejecución</SectionTitle>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `2px solid ${T.grayLight}` }}>
              {["Obra", "Ciudad", "Tipo", "Avance real", "vs Programado", "Personal", "Compromisos", "Estado", ""].map(h => (
                <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontSize: 11,
                  fontWeight: 700, color: T.grayText, textTransform: "uppercase",
                  letterSpacing: 0.5, whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {obras.map((o, i) => {
              const estadoProps = {
                "Rezago":   { bg: T.redLight,    color: T.red },
                "Adelanto": { bg: T.greenLight,  color: T.green },
                "Al día":   { bg: T.yellowLight, color: T.yellowDark },
              }[o.estado];
              return (
                <tr key={o.id} style={{ borderBottom: `1px solid ${T.grayLight}`,
                  transition: "background 0.15s" }}
                  onMouseEnter={e => e.currentTarget.style.background = T.grayLight}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "12px 12px", fontWeight: 700, color: T.black }}>
                    {o.nombre}
                  </td>
                  <td style={{ padding: "12px 12px", color: T.grayText }}>{o.ciudad}</td>
                  <td style={{ padding: "12px 12px" }}>
                    <Badge label={o.tipo} bg={T.grayLight} color={T.gray} />
                  </td>
                  <td style={{ padding: "12px 12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 140 }}>
                      <div style={{ flex: 1 }}>
                        <ProgressBar value={o.avanceReal} prog={o.avanceProg} thin />
                      </div>
                      <span style={{ fontWeight: 800, fontSize: 14, color: T.black,
                        minWidth: 36 }}>{o.avanceReal}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 12px" }}>
                    <span style={{ fontWeight: 700, color: o.rezago < 0 ? T.red : o.rezago > 0 ? T.green : T.gray }}>
                      {o.rezago > 0 ? "▲" : o.rezago < 0 ? "▼" : "●"} {Math.abs(o.rezago)}%
                    </span>
                  </td>
                  <td style={{ padding: "12px 12px", fontWeight: 700 }}>{o.personal}</td>
                  <td style={{ padding: "12px 12px" }}>
                    <span style={{ fontWeight: 700,
                      color: o.compromisos >= 85 ? T.green : T.orange }}>
                      {o.compromisos}%
                    </span>
                  </td>
                  <td style={{ padding: "12px 12px" }}>
                    <Badge label={o.estado} bg={estadoProps.bg} color={estadoProps.color} />
                  </td>
                  <td style={{ padding: "12px 12px" }}>
                    <button onClick={() => { setObraActiva(o); setView("obra"); }}
                      style={{ background: T.yellow, border: "none", borderRadius: 8,
                        padding: "6px 14px", fontSize: 12, fontWeight: 700,
                        cursor: "pointer", color: T.black }}>
                      Ver →
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>

    {/* Novedades recientes */}
    <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
      <SectionTitle action="Ver todas">Novedades recientes</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {novedades.map((n, i) => {
          const catColors = {
            Calidad: { bg: T.orangeLight, color: T.orange },
            Seguridad: { bg: T.redLight, color: T.red },
            Recursos: { bg: "#EDE7F6", color: "#5E35B1" },
          }[n.cat] || {};
          const estColors = {
            "Abierta": { bg: T.redLight, color: T.red },
            "En gestión": { bg: T.orangeLight, color: T.orange },
            "Cerrada": { bg: T.greenLight, color: T.green },
          }[n.estado] || {};
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14,
              padding: "12px 14px", background: T.grayLight, borderRadius: 10 }}>
              <Badge label={n.cat} bg={catColors.bg} color={catColors.color} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: T.black }}>{n.titulo}</div>
                <div style={{ fontSize: 11, color: T.grayText, marginTop: 2 }}>
                  {n.obra} · {n.fecha} · {n.resp}
                </div>
              </div>
              <Badge label={n.estado} bg={estColors.bg} color={estColors.color} />
            </div>
          );
        })}
      </div>
    </div>
  </div>
);

// ── 2. DETALLE DE OBRA ───────────────────────────────────────────────
const ViewObra = ({ obra }) => {
  const [tabActivo, setTabActivo] = useState("curva");
  if (!obra) return (
    <div style={{ textAlign: "center", padding: 60, color: T.grayText, fontSize: 15 }}>
      Selecciona una obra desde el Resumen General
    </div>
  );

  return (
    <div>
      {/* Header obra */}
      <div style={{ background: T.gray, borderRadius: 14, padding: "20px 24px",
        marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 11, color: T.yellow, fontWeight: 700,
            letterSpacing: 1, marginBottom: 4 }}>
            {obra.tipo.toUpperCase()} · {obra.ciudad.toUpperCase()}
          </div>
          <h2 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 900, color: T.white }}>
            {obra.nombre}
          </h2>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[
              { label: "Avance real", val: obra.avanceReal + "%", color: T.yellow },
              { label: "Programado", val: obra.avanceProg + "%", color: "#aaa" },
              { label: "Personal hoy", val: obra.personal, color: T.white },
              { label: "Compromisos", val: obra.compromisos + "%", color: obra.compromisos >= 85 ? "#7FD99A" : T.orange },
            ].map((s, i) => (
              <div key={i}>
                <div style={{ fontSize: 10, color: "#aaa", fontWeight: 700 }}>{s.label}</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.val}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 11, color: "#aaa", marginBottom: 4 }}>Semana {obra.semana}</div>
          <div style={{ fontSize: 28, fontWeight: 900,
            color: obra.rezago < 0 ? T.red : T.green }}>
            {obra.rezago > 0 ? "▲" : "▼"} {Math.abs(obra.rezago)}%
          </div>
          <div style={{ fontSize: 11, color: "#aaa" }}>vs programado</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20,
        background: T.white, borderRadius: 10, padding: 4,
        boxShadow: "0 2px 8px rgba(0,0,0,0.07)", width: "fit-content" }}>
        {[
          { id: "curva", label: "Curva S" },
          { id: "actividades", label: "Actividades" },
          { id: "hh", label: "Hora-Hombre" },
          { id: "compromisos", label: "Compromisos" },
        ].map(t => (
          <button key={t.id} onClick={() => setTabActivo(t.id)} style={{
            padding: "8px 20px", border: "none", borderRadius: 8, cursor: "pointer",
            fontWeight: 700, fontSize: 13,
            background: tabActivo === t.id ? T.yellow : "transparent",
            color: tabActivo === t.id ? T.black : T.grayText,
            boxShadow: tabActivo === t.id ? `0 2px 8px ${T.yellow}66` : "none",
          }}>{t.label}</button>
        ))}
      </div>

      {/* Tab: Curva S */}
      {tabActivo === "curva" && (
        <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
          <SectionTitle>Curva S — Avance programado vs. ejecutado</SectionTitle>
          <div style={{ display: "flex", gap: 20, marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <div style={{ width: 24, height: 3, background: T.grayMid, borderRadius: 2 }} />
              <span style={{ color: T.grayText }}>Programado</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <div style={{ width: 24, height: 3, background: T.yellow, borderRadius: 2 }} />
              <span style={{ color: T.grayText }}>Ejecutado</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
              <div style={{ width: 2, height: 14, background: T.gray }} />
              <span style={{ color: T.grayText }}>Hoy (S23)</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={curvaSData} margin={{ top: 10, right: 20, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="gradProg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.grayMid} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={T.grayMid} stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradReal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={T.yellow} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={T.yellow} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={T.grayLight} />
              <XAxis dataKey="sem" tick={{ fontSize: 11, fill: T.grayText }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: T.grayText }}
                tickFormatter={v => v + "%"} />
              <Tooltip content={<CurvaSTooltip />} />
              <ReferenceLine x="S23" stroke={T.gray} strokeDasharray="4 2"
                label={{ value: "Hoy", position: "top", fontSize: 11, fill: T.gray }} />
              <Area type="monotone" dataKey="prog" name="Programado"
                stroke={T.grayMid} strokeWidth={2} fill="url(#gradProg)"
                dot={false} connectNulls />
              <Area type="monotone" dataKey="real" name="Ejecutado"
                stroke={T.yellow} strokeWidth={3} fill="url(#gradReal)"
                dot={{ r: 4, fill: T.yellow, strokeWidth: 0 }} connectNulls />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Tab: Actividades */}
      {tabActivo === "actividades" && (
        <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
          <SectionTitle action="Exportar Excel">Actividades en ejecución</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {actividades.map((a, i) => {
              const pct = Math.round((a.real / a.prog) * 100);
              const color = pct >= 70 ? T.green : pct >= 55 ? T.orange : T.red;
              return (
                <div key={i} style={{ padding: "14px 16px", background: T.grayLight,
                  borderRadius: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between",
                    alignItems: "flex-start", marginBottom: 10 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: T.black }}>
                        {a.nombre}
                      </div>
                      <div style={{ fontSize: 12, color: T.grayText, marginTop: 2 }}>
                        {a.real.toLocaleString()} / {a.prog.toLocaleString()} {a.unidad} acumulados
                        &nbsp;·&nbsp;
                        <span style={{ color: T.green, fontWeight: 700 }}>
                          +{a.hoy} {a.unidad} hoy
                        </span>
                      </div>
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 900, color }}>{pct}%</div>
                  </div>
                  <ProgressBar value={a.real} max={a.prog} thin={false} />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab: Hora-Hombre */}
      {tabActivo === "hh" && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 2, minWidth: 320, background: T.white, borderRadius: 14,
            padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <SectionTitle>HH trabajadas · Semana 23</SectionTitle>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={hhData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.grayLight} vertical={false} />
                <XAxis dataKey="dia" tick={{ fontSize: 12, fill: T.grayText }} />
                <YAxis tick={{ fontSize: 11, fill: T.grayText }} />
                <Tooltip formatter={(v, n) => [v, n === "hh" ? "Horas-Hombre" : "Rendimiento"]} />
                <Bar dataKey="hh" name="hh" fill={T.yellow} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ flex: 1, minWidth: 240, display: "flex",
            flexDirection: "column", gap: 14 }}>
            {[
              { label: "HH esta semana", val: "1.056", sub: "+8% vs semana anterior" },
              { label: "Rendimiento prom.", val: "2.25 m²/HH", sub: "Actividad: Mampostería" },
              { label: "Ausentismo", val: "3.2%", sub: "2 operarios sin presentarse" },
            ].map((k, i) => (
              <div key={i} style={{ background: T.white, borderRadius: 12,
                padding: "16px 18px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: T.grayText,
                  textTransform: "uppercase", letterSpacing: 0.8 }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 900, color: T.black,
                  marginTop: 4 }}>{k.val}</div>
                <div style={{ fontSize: 11, color: T.grayText, marginTop: 4 }}>{k.sub}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Compromisos */}
      {tabActivo === "compromisos" && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 2, minWidth: 320, background: T.white, borderRadius: 14,
            padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <SectionTitle>Tendencia de cumplimiento</SectionTitle>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={cumplimientoData} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.grayLight} />
                <XAxis dataKey="sem" tick={{ fontSize: 12, fill: T.grayText }} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: T.grayText }}
                  tickFormatter={v => v + "%"} />
                <Tooltip formatter={v => [v + "%", "Cumplimiento"]} />
                <ReferenceLine y={80} stroke={T.grayMid} strokeDasharray="4 2"
                  label={{ value: "Meta 80%", position: "right", fontSize: 10, fill: T.grayText }} />
                <Line type="monotone" dataKey="pct" stroke={T.yellow} strokeWidth={3}
                  dot={{ r: 5, fill: T.yellow, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div style={{ flex: 1, minWidth: 240, background: T.white, borderRadius: 14,
            padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.grayText,
              marginBottom: 14 }}>HOY · 9 JUN 2026</div>
            {[
              { texto: "Fundir placa sección D", resp: "Res. Gómez", estado: "Pendiente" },
              { texto: "Memorias cálculo hidráulico", resp: "Ing. Vargas", estado: "Cumplido" },
              { texto: "Inspección andamios", resp: "SISO Torres", estado: "Cumplido" },
              { texto: "Solicitar acero 3/8\"", resp: "Almacén", estado: "Incumplido" },
            ].map((c, i) => {
              const est = {
                Cumplido:  { icon: "✓", color: T.green,  bg: T.greenLight },
                Incumplido:{ icon: "✗", color: T.red,    bg: T.redLight },
                Pendiente: { icon: "◷", color: T.orange, bg: T.orangeLight },
              }[c.estado];
              return (
                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start",
                  padding: "8px 0", borderBottom: i < 3 ? `1px solid ${T.grayLight}` : "none" }}>
                  <div style={{ width: 24, height: 24, borderRadius: 12, background: est.bg,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12, color: est.color, fontWeight: 800, flexShrink: 0 }}>
                    {est.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: T.black }}>{c.texto}</div>
                    <div style={{ fontSize: 11, color: T.grayText }}>{c.resp}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

// ── 3. REPORTES ──────────────────────────────────────────────────────
const ViewReportes = () => (
  <div>
    <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)", marginBottom: 20 }}>
      <SectionTitle>Generar reporte</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 14 }}>
        {[
          { icon: "📄", titulo: "Informe diario", desc: "Avance, personal y novedades del día", tipo: "PDF" },
          { icon: "📊", titulo: "Informe semanal", desc: "Curva S + compromisos + rendimientos", tipo: "PDF + Excel" },
          { icon: "📈", titulo: "Curva S", desc: "Programado vs. ejecutado acumulado", tipo: "PDF" },
          { icon: "⚠", titulo: "Novedades", desc: "Registro con fotos y firmas digitales", tipo: "PDF" },
          { icon: "✓", titulo: "Compromisos", desc: "Cumplimiento por responsable y período", tipo: "Excel" },
          { icon: "👷", titulo: "Hora-Hombre", desc: "Rendimientos y ausentismo semanal", tipo: "Excel" },
        ].map((r, i) => (
          <div key={i} style={{ border: `1.5px solid ${T.grayMid}`, borderRadius: 12,
            padding: "16px 18px", cursor: "pointer", transition: "all 0.15s" }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = T.yellow;
              e.currentTarget.style.background = T.yellowLight;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = T.grayMid;
              e.currentTarget.style.background = T.white;
            }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{r.icon}</div>
            <div style={{ fontWeight: 800, fontSize: 14, color: T.black }}>{r.titulo}</div>
            <div style={{ fontSize: 12, color: T.grayText, margin: "6px 0 10px",
              lineHeight: 1.4 }}>{r.desc}</div>
            <Badge label={r.tipo} bg={T.yellowLight} color={T.yellowDark} />
          </div>
        ))}
      </div>
    </div>

    {/* Reportes recientes */}
    <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
      boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
      <SectionTitle>Reportes recientes</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {[
          { nombre: "Informe diario · QUORA", fecha: "09/06/26 17:30", tipo: "PDF", tamano: "1.2 MB" },
          { nombre: "Informe semanal S22 · Todas las obras", fecha: "07/06/26 18:00", tipo: "PDF + Excel", tamano: "3.8 MB" },
          { nombre: "Reporte novedades junio · Soacha",      fecha: "06/06/26 09:15", tipo: "PDF", tamano: "2.1 MB" },
          { nombre: "Hora-Hombre S22 · QUORA",fecha: "07/06/26 18:00", tipo: "Excel", tamano: "0.4 MB" },
        ].map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 14,
            padding: "12px 14px", background: T.grayLight, borderRadius: 10 }}>
            <span style={{ fontSize: 22 }}>📎</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: T.black }}>{r.nombre}</div>
              <div style={{ fontSize: 11, color: T.grayText, marginTop: 2 }}>
                {r.fecha} · {r.tamano}
              </div>
            </div>
            <Badge label={r.tipo} bg={T.yellowLight} color={T.yellowDark} />
            <button style={{ background: T.yellow, border: "none", borderRadius: 8,
              padding: "6px 14px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              ⬇ Descargar
            </button>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ════════════════════════════════════════════════════════════════════

// ════════════════════════════════════════════════════════════════════
// LEAN CONSTRUCCIÓN — datos y vistas
// ════════════════════════════════════════════════════════════════════

// ── Datos Lookahead (4 semanas) ──────────────────────────────────────
const lookaheadData = [
  { id: 1, actividad: "Fundida placa entrepiso nivel 3", responsable: "Cuadrilla Estructura",
    zona: "Bloque A", semana: "S24", estado: "Listo", restriccion: null,
    duracion: 3, unidad: "m²", cantidad: 48 },
  { id: 2, actividad: "Mampostería bloque 4 — piso 2", responsable: "Cuadrilla Mampostería",
    zona: "Bloque B", semana: "S24", estado: "Restricción", restriccion: "Falta bloque #4 en bodega",
    duracion: 5, unidad: "m²", cantidad: 60 },
  { id: 3, actividad: "Instalación tubería hidráulica nivel 3", responsable: "Subcontratista Hidro",
    zona: "Bloque A", semana: "S24", estado: "Listo", restriccion: null,
    duracion: 4, unidad: "ml", cantidad: 80 },
  { id: 4, actividad: "Vaciado columnas eje 5–8", responsable: "Cuadrilla Estructura",
    zona: "Bloque C", semana: "S25", estado: "Restricción", restriccion: "Pendiente aprobación mezcla diseño",
    duracion: 2, unidad: "und", cantidad: 12 },
  { id: 5, actividad: "Instalación eléctrica conduit nivel 2", responsable: "Subcontratista Eléctrico",
    zona: "Bloque B", semana: "S25", estado: "Listo", restriccion: null,
    duracion: 5, unidad: "ml", cantidad: 120 },
  { id: 6, actividad: "Pañete interior apartamentos 301–308", responsable: "Cuadrilla Acabados",
    zona: "Bloque A", semana: "S26", estado: "Sin iniciar", restriccion: null,
    duracion: 8, unidad: "m²", cantidad: 200 },
  { id: 7, actividad: "Cubierta metálica zona social", responsable: "Subcontratista Metálicas",
    zona: "Zona común", semana: "S26", estado: "Restricción", restriccion: "Diseño estructural pendiente firma",
    duracion: 6, unidad: "m²", cantidad: 85 },
  { id: 8, actividad: "Enchape baños nivel 3", responsable: "Cuadrilla Acabados",
    zona: "Bloque A", semana: "S27", estado: "Sin iniciar", restriccion: null,
    duracion: 5, unidad: "m²", cantidad: 96 },
];

// ── Datos Plan Semanal (PPC) ─────────────────────────────────────────
const planSemanalData = [
  { id: 1, actividad: "Fundir placa sección D (24 m²)", responsable: "Res. Gómez",
    comprometido: true, cumplido: true, causaNC: null },
  { id: 2, actividad: "Mampostería eje B — 12 m²", responsable: "M. Rodríguez",
    comprometido: true, cumplido: true, causaNC: null },
  { id: 3, actividad: "Instalación tubería piso 2 — 30 ml", responsable: "Sub. Hidro",
    comprometido: true, cumplido: false, causaNC: "Mano de obra" },
  { id: 4, actividad: "Vaciado columnas eje 3 — 8 und", responsable: "Res. Gómez",
    comprometido: true, cumplido: false, causaNC: "Material" },
  { id: 5, actividad: "Conduit eléctrico nivel 1 — 60 ml", responsable: "Sub. Eléctrico",
    comprometido: true, cumplido: true, causaNC: null },
  { id: 6, actividad: "Impermeabilización cubierta bloque A", responsable: "Sub. Impermeab.",
    comprometido: true, cumplido: true, causaNC: null },
  { id: 7, actividad: "Instalación ventanas apartamentos 201–206", responsable: "Sub. Ventanas",
    comprometido: true, cumplido: false, causaNC: "Equipo" },
  { id: 8, actividad: "Pañete fachada zona norte — 40 m²", responsable: "Cuadrilla Acabados",
    comprometido: true, cumplido: true, causaNC: null },
];

// ── Histórico PPC ────────────────────────────────────────────────────
const ppcHistorico = [
  { sem: "S18", ppc: 62 }, { sem: "S19", ppc: 68 },
  { sem: "S20", ppc: 71 }, { sem: "S21", ppc: 75 },
  { sem: "S22", ppc: 72 }, { sem: "S23", ppc: 75 },
];

const causasNC = [
  { causa: "Material",      cantidad: 4, color: "#E67E22" },
  { causa: "Mano de obra",  cantidad: 3, color: "#C0392B" },
  { causa: "Equipo",        cantidad: 2, color: "#8E44AD" },
  { causa: "Diseño",        cantidad: 2, color: "#2980B9" },
  { causa: "Subcontratista",cantidad: 1, color: "#27AE60" },
  { causa: "Clima",         cantidad: 1, color: "#7F8C8D" },
];

// ════════════════════════════════════════════════════════════════════
// VIEW LEAN
// ════════════════════════════════════════════════════════════════════
const ViewLean = () => {
  const [tabLean, setTabLean] = useState("lookahead");

  const cumplidas = planSemanalData.filter(p => p.cumplido).length;
  const total = planSemanalData.length;
  const ppc = Math.round((cumplidas / total) * 100);

  return (
    <div>
      {/* KPIs Lean */}
      <div style={{ display: "flex", gap: 14, marginBottom: 20, flexWrap: "wrap" }}>
        <KpiCard valor={ppc + "%"} label="PPC esta semana"
          sub={`${cumplidas} de ${total} compromisos`}
          color={ppc >= 80 ? T.green : ppc >= 65 ? T.orange : T.red} icon="📊" />
        <KpiCard valor={lookaheadData.filter(l => l.restriccion).length}
          label="Restricciones activas" sub="Requieren gestión inmediata"
          color={T.red} icon="🚧" />
        <KpiCard valor={lookaheadData.filter(l => l.estado === "Listo").length}
          label="Actividades listas" sub="Sin restricciones próx. 4 sem."
          color={T.green} icon="✓" />
        <KpiCard valor="S24–S27" label="Lookahead activo"
          sub="4 semanas planificadas" icon="📅" />
      </div>

      {/* Tabs Lean */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20,
        background: T.white, borderRadius: 10, padding: 4,
        boxShadow: "0 2px 8px rgba(0,0,0,0.07)", width: "fit-content" }}>
        {[
          { id: "lookahead", label: "📅 Lookahead 4 semanas" },
          { id: "plan",      label: "✓ Plan semanal · PPC" },
          { id: "causas",    label: "📉 Causas de no cumplimiento" },
        ].map(t => (
          <button key={t.id} onClick={() => setTabLean(t.id)} style={{
            padding: "8px 18px", border: "none", borderRadius: 8, cursor: "pointer",
            fontWeight: 700, fontSize: 13,
            background: tabLean === t.id ? T.yellow : "transparent",
            color: tabLean === t.id ? T.black : T.grayText,
            boxShadow: tabLean === t.id ? `0 2px 8px ${T.yellow}66` : "none",
          }}>{t.label}</button>
        ))}
      </div>

      {/* TAB: LOOKAHEAD */}
      {tabLean === "lookahead" && (
        <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
          <SectionTitle action="+ Agregar actividad">
            Lookahead — Semanas 24 a 27
          </SectionTitle>
          <div style={{ marginBottom: 14, fontSize: 12, color: T.grayText }}>
            La línea vertical muestra restricciones que deben levantarse antes de ejecutar.
            Solo pasan al plan semanal las actividades en estado <b style={{color:T.green}}>Listo</b>.
          </div>

          {["S24","S25","S26","S27"].map(sem => {
            const acts = lookaheadData.filter(l => l.semana === sem);
            return (
              <div key={sem} style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: T.gray,
                  textTransform: "uppercase", letterSpacing: 1,
                  padding: "6px 12px", background: T.grayLight,
                  borderRadius: 8, marginBottom: 8, display: "inline-block" }}>
                  {sem} — {acts.length} actividades
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {acts.map((a, i) => {
                    const estColor = {
                      "Listo":       { bg: T.greenLight,  color: T.green,  icon: "✓" },
                      "Restricción": { bg: T.redLight,    color: T.red,    icon: "🚧" },
                      "Sin iniciar": { bg: T.grayLight,   color: T.grayText,icon: "◷" },
                    }[a.estado];
                    return (
                      <div key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start",
                        padding: "12px 16px", background: T.grayLight, borderRadius: 10,
                        borderLeft: `4px solid ${estColor.color}` }}>
                        <div style={{ width: 28, height: 28, borderRadius: 14,
                          background: estColor.bg, display: "flex", alignItems: "center",
                          justifyContent: "center", fontSize: 14, flexShrink: 0,
                          color: estColor.color, fontWeight: 800 }}>
                          {estColor.icon}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 13, color: T.black }}>
                            {a.actividad}
                          </div>
                          <div style={{ display: "flex", gap: 16, marginTop: 4,
                            flexWrap: "wrap" }}>
                            <span style={{ fontSize: 11, color: T.grayText }}>
                              👷 {a.responsable}
                            </span>
                            <span style={{ fontSize: 11, color: T.grayText }}>
                              📍 {a.zona}
                            </span>
                            <span style={{ fontSize: 11, color: T.grayText }}>
                              📐 {a.cantidad} {a.unidad} · {a.duracion} días
                            </span>
                          </div>
                          {a.restriccion && (
                            <div style={{ marginTop: 6, display: "flex", gap: 6,
                              alignItems: "center", background: T.redLight,
                              borderRadius: 6, padding: "5px 10px", width: "fit-content" }}>
                              <span style={{ fontSize: 12 }}>⛔</span>
                              <span style={{ fontSize: 11, color: T.red, fontWeight: 700 }}>
                                Restricción: {a.restriccion}
                              </span>
                            </div>
                          )}
                        </div>
                        <div style={{ background: estColor.bg, borderRadius: 8,
                          padding: "4px 10px", fontSize: 11, fontWeight: 800,
                          color: estColor.color, whiteSpace: "nowrap" }}>
                          {a.estado}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: PLAN SEMANAL + PPC */}
      {tabLean === "plan" && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          {/* Tabla compromisos */}
          <div style={{ flex: 2, minWidth: 340, background: T.white, borderRadius: 14,
            padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <SectionTitle>Plan semanal · S23</SectionTitle>
            <div style={{ display: "flex", alignItems: "center", gap: 16,
              marginBottom: 16, padding: "12px 16px",
              background: ppc >= 80 ? T.greenLight : T.orangeLight,
              borderRadius: 10 }}>
              <div style={{ fontSize: 38, fontWeight: 900,
                color: ppc >= 80 ? T.green : T.orange }}>{ppc}%</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 15,
                  color: ppc >= 80 ? T.green : T.orange }}>
                  PPC — Porcentaje Plan Completado
                </div>
                <div style={{ fontSize: 12, color: T.grayText, marginTop: 2 }}>
                  {cumplidas} cumplidos · {total - cumplidas} no cumplidos · Meta: 80%
                </div>
              </div>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: `2px solid ${T.grayLight}` }}>
                    {["Actividad comprometida", "Responsable", "¿Cumplió?", "Causa NC"].map(h => (
                      <th key={h} style={{ padding: "8px 10px", textAlign: "left",
                        fontSize: 11, fontWeight: 700, color: T.grayText,
                        textTransform: "uppercase", letterSpacing: 0.5 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {planSemanalData.map((p, i) => (
                    <tr key={i} style={{ borderBottom: `1px solid ${T.grayLight}`,
                      background: i % 2 === 0 ? T.white : T.grayLight }}>
                      <td style={{ padding: "10px 10px", fontWeight: 600,
                        color: T.black, fontSize: 12 }}>{p.actividad}</td>
                      <td style={{ padding: "10px 10px", color: T.grayText,
                        fontSize: 12, whiteSpace: "nowrap" }}>{p.responsable}</td>
                      <td style={{ padding: "10px 10px" }}>
                        <span style={{
                          background: p.cumplido ? T.greenLight : T.redLight,
                          color: p.cumplido ? T.green : T.red,
                          fontWeight: 800, fontSize: 13, padding: "2px 10px",
                          borderRadius: 20 }}>
                          {p.cumplido ? "✓ Sí" : "✗ No"}
                        </span>
                      </td>
                      <td style={{ padding: "10px 10px", fontSize: 12,
                        color: p.causaNC ? T.orange : T.grayText }}>
                        {p.causaNC || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Histórico PPC */}
          <div style={{ flex: 1, minWidth: 260, background: T.white, borderRadius: 14,
            padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <SectionTitle>Tendencia PPC</SectionTitle>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={ppcHistorico} margin={{ top: 5, right: 10, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.grayLight} />
                <XAxis dataKey="sem" tick={{ fontSize: 11, fill: T.grayText }} />
                <YAxis domain={[50, 100]} tick={{ fontSize: 11, fill: T.grayText }}
                  tickFormatter={v => v + "%"} />
                <Tooltip formatter={v => [v + "%", "PPC"]} />
                <ReferenceLine y={80} stroke={T.yellow} strokeDasharray="4 2"
                  label={{ value: "Meta 80%", position: "right",
                    fontSize: 10, fill: T.gray }} />
                <Line type="monotone" dataKey="ppc" stroke={T.gray} strokeWidth={3}
                  dot={{ r: 5, fill: T.yellow, stroke: T.gray, strokeWidth: 2 }} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ marginTop: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: T.grayText,
                textTransform: "uppercase", marginBottom: 8 }}>Tendencia</div>
              {ppcHistorico.slice(-2).map((p, i, arr) => i === 1 && (
                <div key={i} style={{ fontSize: 13, fontWeight: 700,
                  color: p.ppc >= arr[0].ppc ? T.green : T.red }}>
                  {p.ppc >= arr[0].ppc ? "▲" : "▼"} {Math.abs(p.ppc - arr[0].ppc)} pts
                  vs semana anterior
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB: CAUSAS DE NO CUMPLIMIENTO */}
      {tabLean === "causas" && (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <div style={{ flex: 2, minWidth: 320, background: T.white, borderRadius: 14,
            padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <SectionTitle>Causas de No Cumplimiento — Acumulado</SectionTitle>
            <div style={{ fontSize: 12, color: T.grayText, marginBottom: 16 }}>
              Identifica los cuellos de botella sistémicos para atacarlos en la reunión semanal.
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={causasNC} layout="vertical"
                margin={{ top: 0, right: 20, bottom: 0, left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.grayLight} horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: T.grayText }} />
                <YAxis type="category" dataKey="causa"
                  tick={{ fontSize: 12, fill: T.gray, fontWeight: 700 }} />
                <Tooltip formatter={v => [v, "Incumplimientos"]} />
                <Bar dataKey="cantidad" radius={[0, 6, 6, 0]}>
                  {causasNC.map((c, i) => (
                    <rect key={i} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={{ flex: 1, minWidth: 240, display: "flex",
            flexDirection: "column", gap: 10 }}>
            <div style={{ background: T.white, borderRadius: 14, padding: "18px 20px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: T.black,
                marginBottom: 12 }}>Ranking de causas</div>
              {causasNC.sort((a,b) => b.cantidad - a.cantidad).map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center",
                  gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 4,
                    background: c.color, flexShrink: 0 }} />
                  <div style={{ flex: 1, fontSize: 12, fontWeight: 600,
                    color: T.black }}>{c.causa}</div>
                  <div style={{ fontWeight: 900, fontSize: 16,
                    color: c.color }}>{c.cantidad}</div>
                  <div style={{ width: 50, background: T.grayLight,
                    borderRadius: 4, height: 6 }}>
                    <div style={{ width: `${(c.cantidad/4)*100}%`,
                      background: c.color, height: "100%", borderRadius: 4 }} />
                  </div>
                </div>
              ))}
            </div>
            <div style={{ background: T.yellowLight, borderRadius: 14,
              padding: "16px 18px", border: `1.5px solid ${T.yellow}` }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: T.black,
                marginBottom: 6 }}>💡 Acción recomendada</div>
              <div style={{ fontSize: 12, color: T.black, lineHeight: 1.5 }}>
                La causa principal es <b>Material</b>. Revisar proceso de solicitud
                de compras y lead times con proveedores antes de la reunión S24.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ════════════════════════════════════════════════════════════════════
// VIEW IA — Análisis Inteligente con Claude
// ════════════════════════════════════════════════════════════════════
const ViewIA = () => {
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [obraSeleccionada, setObraSeleccionada] = useState("QUORA");
  const [periodo, setPeriodo] = useState("semanal");

  const datosObra = {
    nombre: obraSeleccionada,
    avanceReal: 60, avanceProg: 65, rezago: -5, ppc: 75, semana: "S23", personal: 24,
    cuadrillas: [
      { nombre: "Cuadrilla Estructura",  rendimiento: "2.1 m²/HH", tendencia: "bajó 12% en 5 días" },
      { nombre: "Cuadrilla Mampostería", rendimiento: "1.8 m²/HH", tendencia: "estable" },
      { nombre: "Cuadrilla Hidráulica",  rendimiento: "4.1 ml/HH",  tendencia: "subió 8%" },
    ],
    restricciones: [
      "Falta bloque #4 en bodega (S24)",
      "Aprobación mezcla diseño pendiente (S25)",
      "Diseño estructural cubierta sin firma (S26)",
    ],
    causasNC: [
      { causa: "Material", cantidad: 4 },
      { causa: "Mano de obra", cantidad: 3 },
      { causa: "Equipo", cantidad: 2 },
    ],
  };

  const analizar = async () => {
    setLoading(true);
    setResultado(null);
    const prompt = `Eres experto en construcción y Lean Construction. Analiza estos datos de la obra "${datosObra.nombre}" semana ${datosObra.semana} y responde SOLO con JSON puro sin markdown:

Avance real: ${datosObra.avanceReal}% (prog: ${datosObra.avanceProg}%, rezago: ${datosObra.rezago}%)
PPC: ${datosObra.ppc}% (meta 80%)
Personal: ${datosObra.personal} operarios
Rendimientos: ${datosObra.cuadrillas.map(c => c.nombre + ": " + c.rendimiento + " (" + c.tendencia + ")").join(", ")}
Restricciones activas: ${datosObra.restricciones.join("; ")}
Causas NC principales: ${datosObra.causasNC.map(c => c.causa + ":" + c.cantidad).join(", ")}

Formato exacto:
{"alertas":[{"nivel":"critica","mensaje":"..."},{"nivel":"advertencia","mensaje":"..."}],"proyecciones":[{"indicador":"...","proyeccion":"...","impacto":"..."}],"recomendaciones":[{"prioridad":"alta","accion":"...","responsable":"...","plazo":"..."},{"prioridad":"media","accion":"...","responsable":"...","plazo":"..."},{"prioridad":"baja","accion":"...","responsable":"...","plazo":"..."}],"resumenEjecutivo":"..."}`;

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await res.json();
      const text = data.content?.map(i => i.text || "").join("") || "";
      setResultado(JSON.parse(text.replace(/```json|```/g, "").trim()));
    } catch (e) {
      setResultado({ error: "Error al conectar con la IA. Intenta de nuevo." });
    }
    setLoading(false);
  };

  const nivelCfg = { critica: { bg: T.redLight, color: T.red, icon: "🔴" }, advertencia: { bg: T.orangeLight, color: T.orange, icon: "🟡" } };
  const prioCfg  = { alta: { bg: T.redLight, color: T.red }, media: { bg: T.orangeLight, color: T.orange }, baja: { bg: T.greenLight, color: T.green } };

  return (
    <div>
      {/* Config */}
      <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)", marginBottom: 20 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: 16, fontWeight: 800, color: T.black }}>🤖 Análisis Inteligente · IA</h2>
        <div style={{ fontSize: 12, color: T.grayText, marginBottom: 16 }}>Claude analiza los datos de la obra y genera alertas, proyecciones y recomendaciones accionables.</div>

        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: T.gray, marginBottom: 6, textTransform: "uppercase" }}>Obra</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {["QUORA", "Parque Industrial Soacha", "Centro Comercial Usaquén"].map(o => (
                <div key={o} onClick={() => setObraSeleccionada(o)} style={{
                  padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700,
                  background: obraSeleccionada === o ? T.yellow : T.grayLight,
                  color: obraSeleccionada === o ? T.black : T.grayText,
                }}>{o}</div>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: T.gray, marginBottom: 6, textTransform: "uppercase" }}>Período</div>
            <div style={{ display: "flex", gap: 8 }}>
              {["diario", "semanal"].map(p => (
                <div key={p} onClick={() => setPeriodo(p)} style={{
                  padding: "7px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, textTransform: "capitalize",
                  background: periodo === p ? T.yellow : T.grayLight,
                  color: periodo === p ? T.black : T.grayText,
                }}>{p}</div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ background: T.grayLight, borderRadius: 10, padding: "12px 16px", marginBottom: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: T.grayText, textTransform: "uppercase", marginBottom: 8 }}>Datos que la IA analizará</div>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {[
              { label: "Avance real", val: datosObra.avanceReal + "% / " + datosObra.avanceProg + "% prog" },
              { label: "PPC", val: datosObra.ppc + "%" },
              { label: "Restricciones", val: datosObra.restricciones.length + " activas" },
              { label: "Causa NC #1", val: datosObra.causasNC[0].causa },
              { label: "Personal", val: datosObra.personal + " operarios" },
            ].map((d, i) => (
              <div key={i}>
                <div style={{ fontSize: 10, color: T.grayText, fontWeight: 700 }}>{d.label}</div>
                <div style={{ fontSize: 13, fontWeight: 800, color: T.black, marginTop: 2 }}>{d.val}</div>
              </div>
            ))}
          </div>
        </div>

        <button onClick={analizar} disabled={loading} style={{
          background: loading ? T.grayMid : T.yellow, border: "none", borderRadius: 10,
          padding: "12px 28px", fontSize: 15, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer",
          color: T.black, boxShadow: loading ? "none" : "0 4px 14px " + T.yellow + "88",
        }}>
          {loading ? "⟳ Analizando datos..." : "🤖 Analizar con IA"}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div style={{ background: T.white, borderRadius: 14, padding: "48px 24px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🤖</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: T.black, marginBottom: 8 }}>Claude está analizando {obraSeleccionada}...</div>
          <div style={{ fontSize: 13, color: T.grayText }}>Revisando rendimientos, restricciones, PPC y Curva S</div>
        </div>
      )}

      {/* Error */}
      {resultado?.error && (
        <div style={{ background: T.redLight, borderRadius: 14, padding: "20px 24px", color: T.red, fontWeight: 700 }}>
          ⚠ {resultado.error}
        </div>
      )}

      {/* Results */}
      {resultado && !resultado.error && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: T.gray, borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <div style={{ fontSize: 11, color: T.yellow, fontWeight: 800, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>Resumen Ejecutivo · IA</div>
            <div style={{ fontSize: 14, color: T.white, lineHeight: 1.7 }}>{resultado.resumenEjecutivo}</div>
          </div>

          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 300, background: T.white, borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, color: T.black }}>🚨 Alertas ({resultado.alertas?.length || 0})</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {resultado.alertas?.map((a, i) => {
                  const cfg = nivelCfg[a.nivel] || nivelCfg.advertencia;
                  return (
                    <div key={i} style={{ background: cfg.bg, borderRadius: 10, padding: "12px 14px", borderLeft: "4px solid " + cfg.color }}>
                      <div style={{ fontSize: 11, fontWeight: 800, color: cfg.color, textTransform: "uppercase", marginBottom: 4 }}>{cfg.icon} {a.nivel}</div>
                      <div style={{ fontSize: 13, color: T.black, lineHeight: 1.5 }}>{a.mensaje}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ flex: 1, minWidth: 300, background: T.white, borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
              <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, color: T.black }}>📈 Proyecciones</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {resultado.proyecciones?.map((p, i) => (
                  <div key={i} style={{ background: T.grayLight, borderRadius: 10, padding: "12px 14px" }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: T.grayText, textTransform: "uppercase", marginBottom: 4 }}>{p.indicador}</div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: T.black, marginBottom: 4 }}>{p.proyeccion}</div>
                    <div style={{ fontSize: 12, color: T.grayText }}>{p.impacto}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={{ background: T.white, borderRadius: 14, padding: "20px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
            <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, color: T.black }}>💡 Recomendaciones de acción</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
              {resultado.recomendaciones?.map((r, i) => {
                const cfg = prioCfg[r.prioridad] || prioCfg.media;
                return (
                  <div key={i} style={{ border: "1.5px solid " + cfg.color + "44", borderRadius: 12, padding: "14px 16px", background: cfg.bg + "33" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, color: cfg.color, textTransform: "uppercase", background: cfg.bg, padding: "3px 8px", borderRadius: 20 }}>{r.prioridad}</span>
                      <span style={{ fontSize: 11, color: T.grayText }}>⏱ {r.plazo}</span>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: T.black, marginBottom: 6, lineHeight: 1.4 }}>{r.accion}</div>
                    <div style={{ fontSize: 11, color: T.grayText }}>👤 {r.responsable}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ textAlign: "right", fontSize: 11, color: T.grayText }}>
            Análisis generado por Claude · {new Date().toLocaleString("es-CO")}
          </div>
        </div>
      )}

      {!loading && !resultado && (
        <div style={{ background: T.white, borderRadius: 14, padding: "48px 24px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.07)" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🤖</div>
          <div style={{ fontSize: 18, fontWeight: 800, color: T.black, marginBottom: 8 }}>IA lista para analizar</div>
          <div style={{ fontSize: 13, color: T.grayText, maxWidth: 400, margin: "0 auto", lineHeight: 1.6 }}>
            Selecciona una obra y período, luego presiona <b>Analizar con IA</b> para recibir alertas, proyecciones y recomendaciones basadas en los datos reales.
          </div>
        </div>
      )}
    </div>
  );
};

// MAIN LAYOUT
// ════════════════════════════════════════════════════════════════════
export default function ObrasPanel() {
  const [view, setView] = useState("resumen");
  const [obraActiva, setObraActiva] = useState(null);

  const navItems = [
    { id: "resumen",  icon: "⊞",  label: "Resumen general" },
    { id: "obra",     icon: "🏗",  label: "Detalle de obra" },
    { id: "lean",     icon: "🔄",  label: "Lean Construcción" },
    { id: "ia",       icon: "🤖",  label: "IA · Análisis" },
    { id: "reportes", icon: "📄",  label: "Reportes" },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg,
      fontFamily: "'Calibri', 'Segoe UI', Arial, sans-serif" }}>

      {/* Sidebar */}
      <div style={{ width: 220, background: T.grayDark, display: "flex",
        flexDirection: "column", flexShrink: 0 }}>
        {/* Logo */}
        <div style={{ padding: "22px 20px 18px", borderBottom: `2px solid ${T.yellow}` }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: T.yellow,
            letterSpacing: 2, marginBottom: 4 }}>AMARILO</div>
          <div style={{ fontSize: 18, fontWeight: 900, color: T.white }}>
            Panel de Obras
          </div>
          <div style={{ fontSize: 11, color: "#aaa", marginTop: 4 }}>
            Director · v1.0
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: "14px 10px", flex: 1 }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => setView(n.id)} style={{
              display: "flex", alignItems: "center", gap: 10, width: "100%",
              padding: "10px 14px", border: "none", borderRadius: 8, cursor: "pointer",
              marginBottom: 4, textAlign: "left",
              background: view === n.id ? T.yellow : "transparent",
              color: view === n.id ? T.black : "#ccc",
              fontWeight: view === n.id ? 800 : 500, fontSize: 13,
            }}>
              <span style={{ fontSize: 16 }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>

        {/* Obra activa pill */}
        {obraActiva && (
          <div style={{ margin: "0 10px 16px", background: "#2C2C2E",
            borderRadius: 10, padding: "12px 14px" }}>
            <div style={{ fontSize: 10, color: T.yellow, fontWeight: 700,
              marginBottom: 4 }}>OBRA ACTIVA</div>
            <div style={{ fontSize: 12, color: T.white, fontWeight: 700,
              lineHeight: 1.3 }}>{obraActiva.nombre}</div>
          </div>
        )}

        {/* User */}
        <div style={{ padding: "14px 18px", borderTop: `1px solid #444`,
          display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 16, background: T.yellow,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 14, fontWeight: 900, color: T.black }}>D</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: T.white }}>Ger. Construcciones</div>
            <div style={{ fontSize: 10, color: "#aaa" }}>Gerente de Construcciones</div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Topbar */}
        <div style={{ background: T.white, padding: "14px 28px",
          borderBottom: `1px solid ${T.grayMid}`,
          display: "flex", alignItems: "center", justifyContent: "space-between",
          boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 900, color: T.black }}>
              {{ resumen: "Resumen general", obra: obraActiva?.nombre || "Detalle de obra",
                 lean: "Lean Construcción", ia: "IA · Análisis Inteligente", reportes: "Reportes" }[view]}
            </h1>
            <div style={{ fontSize: 12, color: T.grayText, marginTop: 2 }}>
              Lunes, 9 de junio de 2026 · Semana 23
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ background: T.grayLight, borderRadius: 8, padding: "8px 14px",
              fontSize: 12, color: T.grayText }}>🔴 4 novedades abiertas</div>
            <button style={{ background: T.yellow, border: "none", borderRadius: 8,
              padding: "8px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>
              📄 Reporte del día
            </button>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          {view === "resumen"  && <ViewResumen setView={setView} setObraActiva={setObraActiva} />}
          {view === "obra"     && <ViewObra obra={obraActiva} />}
          {view === "lean"     && <ViewLean />}
          {view === "ia"       && <ViewIA />}
          {view === "reportes" && <ViewReportes />}
        </div>
      </div>
    </div>
  );
}
