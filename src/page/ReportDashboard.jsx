import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { useOutletContext } from "react-router-dom";
import { BarChart3, ShoppingCart, Package, Trophy, Users, Search, ClipboardList, TrendingUp } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const API_BASE = "http://localhost:8080/api";

// ─── jsPDF loader ────────────────────────────────────────────────────────────
function loadScript(src, id) {
  return new Promise((resolve) => {
    if (document.getElementById(id)) { resolve(); return; }
    const s = document.createElement("script");
    s.id = id; s.src = src; s.onload = resolve;
    document.head.appendChild(s);
  });
}
async function ensurePDF() {
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "jspdf-cdn");
  await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js", "jspdf-autotable-cdn");
}

// ─── Theme Context ────────────────────────────────────────────────────────────
const ThemeCtx = createContext({ dark: true });
const useTheme = () => useContext(ThemeCtx);

// ─── Palettes ─────────────────────────────────────────────────────────────────
const DARK = {
  bg: "#0d1117", surface: "#161b22", card: "#1c2230", border: "#2d3748",
  accent: "#3b82f6", accentSoft: "#1d3a6e",
  green: "#22c55e", greenSoft: "#14532d",
  yellow: "#f59e0b", yellowSoft: "#451a03",
  red: "#ef4444", redSoft: "#450a0a",
  purple: "#a855f7", purpleSoft: "#3b0764",
  text: "#e2e8f0", muted: "#64748b", dimmed: "#94a3b8",
  inputBg: "#161b22", rowHover: "#1e2a3a", theadBg: "#161b22",
};
const LIGHT = {
  bg: "#f1f5f9", surface: "#ffffff", card: "#ffffff", border: "#e2e8f0",
  accent: "#2563eb", accentSoft: "#dbeafe",
  green: "#16a34a", greenSoft: "#dcfce7",
  yellow: "#d97706", yellowSoft: "#fef3c7",
  red: "#dc2626", redSoft: "#fee2e2",
  purple: "#7c3aed", purpleSoft: "#ede9fe",
  text: "#0f172a", muted: "#64748b", dimmed: "#475569",
  inputBg: "#f8fafc", rowHover: "#f0f4f8", theadBg: "#f8fafc",
};

const REPORT_COPY = {
  en: {
    incomeReport: "Income Report", incomeSubtitle: "Revenue, transactions & performance", period: "Period", generated: "Generated", quickRange: "Quick range", actions: "Actions",
    today: "Today", week: "Week", month: "Month", year: "Year", custom: "Custom", apply: "Apply", print: "Print", savePdf: "Save PDF", saving: "Saving…",
    totalRevenue: "Total Revenue", transactions: "Transactions", itemsSold: "Items Sold", paid: "Paid", unpaid: "Unpaid", transactionList: "Transaction List",
    invoice: "Invoice", date: "Date", customer: "Customer", staff: "Staff", items: "Items", amount: "Amount", payment: "Payment", status: "Status", pending: "Pending", walkIn: "Walk-in", noSales: "No sales in selected period", reportsAnalytics: "Reports & Analytics", reportSubtitle: "Business performance, inventory, customer, and staff insights.", records: "records"
  },
  km: {
    incomeReport: "របាយការណ៍ចំណូល", incomeSubtitle: "ចំណូល ប្រតិបត្តិការលក់ និងប្រសិទ្ធភាព", period: "រយៈពេល", generated: "បានបង្កើត", quickRange: "ជ្រើសរើសរយៈពេល", actions: "សកម្មភាព",
    today: "ថ្ងៃនេះ", week: "សប្ដាហ៍", month: "ខែនេះ", year: "ឆ្នាំនេះ", custom: "កំណត់ផ្ទាល់", apply: "អនុវត្ត", print: "បោះពុម្ព", savePdf: "រក្សាទុក PDF", saving: "កំពុងរក្សាទុក…",
    totalRevenue: "ចំណូលសរុប", transactions: "ប្រតិបត្តិការ", itemsSold: "ទំនិញបានលក់", paid: "បានបង់", unpaid: "មិនទាន់បង់", transactionList: "បញ្ជីប្រតិបត្តិការ",
    invoice: "វិក្កយបត្រ", date: "កាលបរិច្ឆេទ", customer: "អតិថិជន", staff: "បុគ្គលិក", items: "មុខទំនិញ", amount: "ចំនួនទឹកប្រាក់", payment: "ការទូទាត់", status: "ស្ថានភាព", pending: "កំពុងរង់ចាំ", walkIn: "អតិថិជនដើរចូល", noSales: "មិនមានការលក់ក្នុងរយៈពេលដែលបានជ្រើសរើស", reportsAnalytics: "របាយការណ៍ និងការវិភាគ", reportSubtitle: "តាមដានប្រសិទ្ធភាពអាជីវកម្ម ស្តុក អតិថិជន និងបុគ្គលិក។", records: "កំណត់ត្រា"
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (n) => typeof n === "number" ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "0.00";
const fmtInt = (n) => typeof n === "number" ? n.toLocaleString() : "0";
const todayStr = () => new Date().toISOString().slice(0, 10);
const monthStart = () => new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
const weekStart = () => { const d = new Date(); d.setDate(d.getDate() - 6); return d.toISOString().slice(0, 10); };
const yearStart = () => `${new Date().getFullYear()}-01-01`;
const nowStr = () => new Date().toLocaleString();
const inRange = (dateStr, start, end) => { if (!dateStr) return false; const d = dateStr.slice(0, 10); return d >= start && d <= end; };

async function apiFetch(path) {
  try {
    const r = await fetch(`${API_BASE}${path}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } catch (e) { console.error("API", path, e); return null; }
}

// ─── PDF Builder ──────────────────────────────────────────────────────────────
async function buildPDF({ title, subtitle, kpis, columns, rows, filename }) {
  await ensurePDF();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  doc.setFillColor(13, 17, 23); doc.rect(0, 0, W, 30, "F");
  doc.setTextColor(255, 255, 255); doc.setFontSize(16); doc.setFont("helvetica", "bold");
  doc.text(title, 14, 13);
  doc.setFontSize(9); doc.setFont("helvetica", "normal"); doc.setTextColor(100, 116, 139);
  doc.text(subtitle, 14, 22);
  doc.text(`Generated: ${nowStr()}`, W - 14, 22, { align: "right" });
  let y = 38;
  if (kpis?.length) {
    const boxW = (W - 28 - (kpis.length - 1) * 5) / kpis.length;
    kpis.forEach((k, i) => {
      const x = 14 + i * (boxW + 5);
      doc.setFillColor(28, 34, 48); doc.roundedRect(x, y, boxW, 22, 2, 2, "F");
      doc.setTextColor(100, 116, 139); doc.setFontSize(7); doc.setFont("helvetica", "bold");
      doc.text(k.label.toUpperCase(), x + 4, y + 8);
      doc.setTextColor(226, 232, 240); doc.setFontSize(11); doc.setFont("helvetica", "bold");
      doc.text(String(k.value), x + 4, y + 17);
    });
    y += 30;
  }
  doc.autoTable({
    startY: y, head: [columns], body: rows,
    styles: { fontSize: 8, cellPadding: 3.5, textColor: [30, 30, 30] },
    headStyles: { fillColor: [28, 34, 48], textColor: [148, 163, 184], fontStyle: "bold", fontSize: 7 },
    alternateRowStyles: { fillColor: [246, 248, 250] },
    margin: { left: 14, right: 14 },
    didDrawPage: () => {
      const pg = doc.internal.getCurrentPageInfo().pageNumber;
      const tot = doc.internal.getNumberOfPages();
      const H = doc.internal.pageSize.getHeight();
      doc.setFontSize(8); doc.setTextColor(150);
      doc.text(`Page ${pg} of ${tot}`, W - 14, H - 8, { align: "right" });
      doc.text("VSTech POS System — Confidential", 14, H - 8);
    },
  });
  doc.save(filename);
}

function triggerPrint(title, period) {
  const root = document.getElementById("report-page-root") || document.querySelector("main");
  if (!root) return;

  const clone = root.cloneNode(true);
  clone.querySelectorAll(".no-print, .rpt-print-hide, nav, button, input, select, textarea, .rpt-print-banner").forEach((el) => el.remove());

  const printWindow = window.open('', '_blank', 'width=1200,height=900');
  if (!printWindow) return;

  printWindow.document.write(`<!DOCTYPE html>
  <html>
    <head>
      <meta charset="UTF-8" />
      <title>${title}</title>
      <style>
        @page { size: A4 landscape; margin: 12mm; }
        body {
          margin: 0;
          font-family: 'Segoe UI', Arial, sans-serif;
          background: #fff;
          color: #111827;
        }
        .report-print-sheet {
          width: 100%;
          background: #fff;
          color: #111827;
        }
        .report-print-sheet h1 {
          font-size: 28px;
          margin: 0 0 8px;
          color: #111827;
        }
        .report-print-sheet .meta {
          display: flex;
          justify-content: space-between;
          font-size: 12px;
          color: #475569;
          padding-bottom: 12px;
          border-bottom: 1px solid #e2e8f0;
          margin-bottom: 18px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
        }
        th, td {
          border: 1px solid #e2e8f0;
          padding: 8px 10px;
          text-align: left;
        }
        th {
          background: #f8fafc;
          color: #334155;
          font-weight: 700;
        }
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(120px, 1fr));
          gap: 12px;
          margin-bottom: 18px;
        }
        .kpi-box {
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 12px;
          background: #f8fafc;
        }
        .kpi-box .label {
          display: block;
          font-size: 10px;
          text-transform: uppercase;
          color: #64748b;
          letter-spacing: .08em;
          margin-bottom: 5px;
        }
        .kpi-box .value {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
        }
        .card {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          margin-bottom: 18px;
        }
        .card-title {
          font-size: 14px;
          font-weight: 700;
          margin-bottom: 12px;
          color: #0f172a;
        }
      </style>
    </head>
    <body>
      <div class="report-print-sheet">
        <h1>${title}</h1>
        <div class="meta">
          <span>Period: ${period}</span>
          <span>Generated: ${nowStr()}</span>
        </div>
        ${clone.innerHTML}
      </div>
    </body>
  </html>`);
  printWindow.document.close();
  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
    printWindow.onafterprint = () => printWindow.close();
  }, 300);
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, []);
  return <div className="rpt-toast">{msg}</div>;
}
function useToast() {
  const [toast, setToast] = useState(null);
  const show = (msg) => setToast({ msg, id: Date.now() });
  const el = toast ? <Toast key={toast.id} msg={toast.msg} onDone={() => setToast(null)} /> : null;
  return { show, el };
}

// ─── Style helpers ────────────────────────────────────────────────────────────
const lbl = (C) => ({ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: ".5px" });
const inputSt = (C) => ({ background: C.inputBg, border: `1px solid ${C.border}`, color: C.text, borderRadius: 8, padding: "8px 12px", fontFamily: "inherit", fontSize: 13, outline: "none" });

function btnSt(C, active, variant = "ghost") {
  const base = { display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 8, border: "none", fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all .15s", whiteSpace: "nowrap" };
  if (variant === "primary") return { ...base, background: active ? C.accent : C.surface, color: active ? "#fff" : C.dimmed, border: `1px solid ${active ? C.accent : C.border}` };
  if (variant === "warn") return { ...base, background: "#d97706", color: "#fff" };
  if (variant === "success") return { ...base, background: "#16a34a", color: "#fff" };
  return { ...base, background: C.surface, color: C.dimmed, border: `1px solid ${C.border}` };
}

// ─── Shared UI Components ─────────────────────────────────────────────────────
function MiniBar({ data, labelKey, valueKey, color }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  const col = color || C.accent;
  if (!data?.length) return <div style={{ textAlign: "center", padding: 32, color: C.muted, fontSize: 13 }}>No chart data</div>;
  const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120, padding: "0 4px" }}>
      {data.slice(0, 12).map((d, i) => (
        <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, gap: 4 }}>
          <div style={{ fontSize: 10, color: C.dimmed, fontFamily: "monospace" }}>{fmtInt(d[valueKey])}</div>
          <div style={{ width: "100%", background: col, borderRadius: "4px 4px 0 0", minHeight: 4, height: `${(d[valueKey] / max) * 80}px`, transition: "height .3s" }} />
          <div style={{ fontSize: 10, color: C.muted, textAlign: "center" }}>{d[labelKey]}</div>
        </div>
      ))}
    </div>
  );
}

function KPI({ icon, label, value, sub, color }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "18px 20px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(135deg, ${color} 0%, transparent 60%)`, opacity: .07, pointerEvents: "none" }} />
      <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.muted, textTransform: "uppercase", letterSpacing: ".5px" }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: C.text, fontFamily: "monospace", marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function KPIGrid({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(165px,1fr))", gap: 14, marginBottom: 24 }}>{children}</div>;
}

function DateFilter({ filter, setFilter, onApply, onPrint, onSave, saving }) {
  const { dark } = useTheme();
  const { language } = useLanguage(); const R = REPORT_COPY[language];
  const C = dark ? DARK : LIGHT;
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, marginBottom: 24, alignItems: "flex-end" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={lbl(C)}>{R.quickRange}</div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {["today", "week", "month", "year", "custom"].map(v => (
            <button key={v} style={btnSt(C, filter.mode === v, "primary")} onClick={() => {
              let start = todayStr(), end = todayStr();
              if (v === "week") start = weekStart();
              if (v === "month") start = monthStart();
              if (v === "year") start = yearStart();
              setFilter(f => ({ ...f, mode: v, start: v !== "custom" ? start : f.start, end: v !== "custom" ? end : f.end }));
            }}>{R[v]}</button>
          ))}
        </div>
      </div>
      {filter.mode === "custom" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={lbl(C)}>{R.period}</div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="date" value={filter.start} onChange={e => setFilter(f => ({ ...f, start: e.target.value }))} style={inputSt(C)} />
            <span style={{ color: C.muted }}>→</span>
            <input type="date" value={filter.end} onChange={e => setFilter(f => ({ ...f, end: e.target.value }))} style={inputSt(C)} />
          </div>
        </div>
      )}
      <div style={{ marginLeft: "auto", display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={lbl(C)}>{R.actions}</div>
        <div style={{ display: "flex", gap: 6 }} className="no-print">
          <button style={btnSt(C, false, "primary")} onClick={onApply}>🔍 Apply</button>
          {onPrint && <button style={btnSt(C, false, "warn")} onClick={onPrint}>🖨️ Print</button>}
          {onSave && <button style={{ ...btnSt(C, false, "success"), opacity: saving ? .5 : 1 }} disabled={saving} onClick={onSave}>{saving ? "⏳ Saving…" : "💾 Save PDF"}</button>}
        </div>
      </div>
    </div>
  );
}

function PageHdr({ icon, title, sub, onPrint, onSave, saving }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: C.text }}>{icon} {title}</div>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{sub}</div>
      </div>
      {(onPrint || onSave) && (
        <div style={{ display: "flex", gap: 8 }} className="no-print">
          {onPrint && <button style={btnSt(C, false, "warn")} onClick={onPrint}>🖨️ Print</button>}
          {onSave && <button style={{ ...btnSt(C, false, "success"), opacity: saving ? .5 : 1 }} disabled={saving} onClick={onSave}>{saving ? "⏳ Saving…" : "💾 Save PDF"}</button>}
        </div>
      )}
    </div>
  );
}

function TableCard({ title, count, children }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{title}</div>
        {count != null && <span style={{ fontSize: 12, color: C.muted }}>{count} records</span>}
      </div>
      {children}
    </div>
  );
}

function Tbl({ heads, children }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>{heads.map((h, i) => <th key={i} style={{ background: C.theadBg, color: C.muted, fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".5px", padding: "10px 16px", textAlign: "left", whiteSpace: "nowrap" }}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function TR({ children }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  const [hov, setHov] = useState(false);
  return <tr onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} style={{ borderBottom: `1px solid ${C.border}`, background: hov ? C.rowHover : "transparent" }}>{children}</tr>;
}

function TD({ children, mono, color, bold, sm }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  return <td style={{ padding: "11px 16px", fontSize: sm ? 12 : 13, color: color || C.text, fontFamily: mono ? "monospace" : "inherit", fontWeight: bold ? 600 : 400 }}>{children}</td>;
}

function Badge({ children, color = "blue" }) {
  const { dark } = useTheme();
  const C = dark ? DARK : LIGHT;
  const MAP = { blue: [C.accentSoft, C.accent], green: [C.greenSoft, C.green], yellow: [C.yellowSoft, C.yellow], red: [C.redSoft, C.red], purple: [C.purpleSoft, C.purple] };
  const [bg, fg] = MAP[color] || MAP.blue;
  return <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 9px", borderRadius: 100, fontSize: 11, fontWeight: 600, background: bg, color: fg }}>{children}</span>;
}

function NoData({ msg = "No data found" }) {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  return <TR><TD color={C.muted}>{msg}</TD></TR>;
}

function Loading() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  return <div style={{ textAlign: "center", padding: 48, color: C.muted, fontSize: 14 }}>Loading…</div>;
}

function Grid2({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>{children}</div>;
}

function ChartCard({ title, children }) {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  return (
    <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: "16px 20px", marginBottom: 20 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 14 }}>{title}</div>
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// SALES REPORT
// ═══════════════════════════════════════════════════════════════════════════════
function SaleReport() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const { language } = useLanguage(); const R = REPORT_COPY[language];
  const [filter, setFilter] = useState({ mode: "month", start: monthStart(), end: todayStr() });
  const [sales, setSales] = useState([]); const [allSales, setAllSales] = useState([]);
  const [loading, setLoading] = useState(false); const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => {
    setLoading(true);
    apiFetch("/Sale").then(d => {
      if (d) { setAllSales(d); setSales(d.filter(s => inRange(s.saleDate, filter.start, filter.end))); }
      setLoading(false);
    });
  }, []);

  const apply = () => setSales(allSales.filter(s => inRange(s.saleDate, filter.start, filter.end)));
  const rev = s => s.saleDetails?.reduce((a, d) => a + d.price * d.quantity - (d.discount || 0), 0) || 0;
  const qty = s => s.saleDetails?.reduce((a, d) => a + d.quantity, 0) || 0;
  const totalRevenue = sales.reduce((a, s) => a + rev(s), 0);
  const totalItems = sales.reduce((a, s) => a + qty(s), 0);
  const paid = sales.filter(s => s.isPay).length;
  const byDate = {}; sales.forEach(s => { const d = s.saleDate?.slice(0, 10) || "?"; byDate[d] = (byDate[d] || 0) + 1; });
  const chartData = Object.entries(byDate).sort().slice(-10).map(([date, count]) => ({ date: date.slice(5), count }));

  const kpis = [
    { label: R.totalRevenue, value: `$${fmt(totalRevenue)}` }, { label: R.transactions, value: fmtInt(sales.length) },
    { label: R.itemsSold, value: fmtInt(totalItems) }, { label: R.paid, value: `${paid}/${sales.length}` }, { label: R.unpaid, value: fmtInt(sales.length - paid) },
  ];

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: R.incomeReport, subtitle: `${R.period}: ${filter.start} to ${filter.end}`, kpis,
        columns: ["#", "Invoice", "Date", "Customer", "Staff", "Items", "Amount ($)", "Payment", "Status"],
        rows: sales.map((s, i) => [i + 1, s.invoiceNo || "—", s.saleDate?.slice(0, 10) || "—", s.customers?.customerName || "Walk-in", s.staff?.staffName || "—", (s.saleDetails || []).map(d => `${d.product?.productName || d.Product?.productName || d.description || d.Description || "?"}  ×${d.quantity || d.Quantity || 0}${d.unit || d.Unit ? ` ${d.unit || d.Unit}` : ""}`).join(", ") || "—", fmt(rev(s)), s.paymentMethod || "—", s.isPay ? "Paid" : "Pending"]),
        filename: `Sales_Report_${filter.start}_${filter.end}.pdf`
      });
      show("✅ Sales PDF saved!");
    } catch { show("❌ Failed to save PDF"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <div className="rpt-print-hide">
        <PageHdr icon="💵" title={R.incomeReport} sub={R.incomeSubtitle} />
      </div>
      <div className="rpt-print-hide">
        <DateFilter filter={filter} setFilter={setFilter} onApply={apply} onPrint={() => triggerPrint(R.incomeReport, `${R.period}: ${filter.start} → ${filter.end}`)} onSave={savePDF} saving={saving} />
        <KPIGrid>
          <KPI icon="💵" label={R.totalRevenue} value={`$${fmt(totalRevenue)}`} color={C.green} />
          <KPI icon="🧾" label={R.transactions} value={fmtInt(sales.length)} color={C.accent} />
          <KPI icon="📦" label={R.itemsSold} value={fmtInt(totalItems)} color={C.purple} />
          <KPI icon="✅" label={R.paid} value={`${paid}/${sales.length}`} sub={`${sales.length ? Math.round(paid / sales.length * 100) : 0}%`} color={C.green} />
          <KPI icon="⏳" label={R.unpaid} value={fmtInt(sales.length - paid)} color={C.yellow} />
        </KPIGrid>
      </div>
      {chartData.length > 0 && <div className="rpt-print-hide"><ChartCard title="📊 Daily Sales Volume"><MiniBar data={chartData} labelKey="date" valueKey="count" color={C.accent} /></ChartCard></div>}
      <TableCard title={R.transactionList} count={sales.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["#", R.invoice, R.date, R.customer, R.staff, R.items, R.amount, R.payment, R.status]}>
            {sales.length === 0 ? <NoData msg={R.noSales} /> : sales.map((s, i) => (
              <TR key={s.saleID}>
                <TD color={C.muted}>{i + 1}</TD><TD mono color={C.accent} sm>{s.invoiceNo}</TD>
                <TD>{s.saleDate?.slice(0, 10)}</TD><TD>{s.customers?.customerName || <span style={{ color: C.muted }}>{R.walkIn}</span>}</TD>
                <TD>{s.staff?.staffName || "—"}</TD>
                <TD>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {(s.saleDetails || []).length === 0 ? '—' : (s.saleDetails || []).map((d, idx) => {
                      const name = d.product?.productName || d.Product?.productName || d.description || d.Description || '—';
                      const q = d.quantity || d.Quantity || 0;
                      const unit = d.unit || d.Unit || '';
                      return (
                        <span key={idx} style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                          <span style={{ fontWeight: 600 }}>{name}</span>
                          <span style={{ color: C.muted }}> ×{q}{unit ? ` ${unit}` : ''}</span>
                        </span>
                      );
                    })}
                  </div>
                </TD>
                <TD mono color={C.green}>${fmt(rev(s))}</TD>
                <TD><Badge color="blue">{s.paymentMethod || "—"}</Badge></TD>
                <TD><Badge color={s.isPay ? "green" : "yellow"}>{s.isPay ? R.paid : R.pending}</Badge></TD>
              </TR>
            ))}
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// PURCHASE REPORT — FIXED
// ═══════════════════════════════════════════════════════════════════════════════
function PurchaseReport() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [filter, setFilter] = useState({ mode: "month", start: monthStart(), end: todayStr() });
  const [purchases, setPurchases] = useState([]); const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  // FIX: fetch once, apply filter immediately
  useEffect(() => {
    setLoading(true);
    apiFetch("/Purchase").then(d => {
      const list = Array.isArray(d) ? d : [];
      setAll(list);
      setPurchases(list.filter(p => inRange(p.purchaseDate, filter.start, filter.end)));
      setLoading(false);
    });
  }, []);

  const apply = useCallback(() => {
    setPurchases(all.filter(p => inRange(p.purchaseDate, filter.start, filter.end)));
  }, [all, filter]);

  const cost = p => p.purchaseDetails?.reduce((a, d) => a + (d.price || 0) * (d.stockQuantity || d.quantity || 0), 0) || 0;
  const items = p => p.purchaseDetails?.reduce((a, d) => a + (d.stockQuantity || d.quantity || 0), 0) || 0;
  const totalCost = purchases.reduce((a, p) => a + cost(p), 0);
  const totalItems = purchases.reduce((a, p) => a + items(p), 0);
  const paid = purchases.filter(p => p.isPay).length;

  const byDate = {};
  purchases.forEach(p => { const d = p.purchaseDate?.slice(0, 10) || "?"; byDate[d] = (byDate[d] || 0) + 1; });
  const chartData = Object.entries(byDate).sort().slice(-10).map(([date, count]) => ({ date: date.slice(5), count }));

  const kpis = [
    { label: "Total Cost", value: `$${fmt(totalCost)}` },
    { label: "Purchase Orders", value: fmtInt(purchases.length) },
    { label: "Items Received", value: fmtInt(totalItems) },
    { label: "Paid", value: `${paid}/${purchases.length}` },
    { label: "Outstanding", value: fmtInt(purchases.length - paid) },
  ];

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: "Purchase Report", subtitle: `Period: ${filter.start} to ${filter.end}`, kpis,
        columns: ["#", "Invoice", "Date", "Vendor", "Staff", "Items", "Total Cost ($)", "Payment", "Status"],
        rows: purchases.map((p, i) => [
          i + 1,
          p.invoiceNo || "—",
          p.purchaseDate?.slice(0, 10) || "—",
          p.vendor?.vendorName || p.vendors?.vendorName || "—",
          p.staff?.staffName || "—",
          items(p),
          fmt(cost(p)),
          p.paymentMethod || "—",
          p.isPay ? "Paid" : "Pending"
        ]),
        filename: `Purchase_Report_${filter.start}_${filter.end}.pdf`
      });
      show("✅ Purchase PDF saved!");
    } catch { show("❌ Failed to save PDF"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="🛒" title="Purchase Report" sub="Stock purchases & vendor payments" />
      <DateFilter
        filter={filter}
        setFilter={setFilter}
        onApply={apply}
        onPrint={() => triggerPrint("Purchase Report", `${filter.start} → ${filter.end}`)}
        onSave={savePDF}
        saving={saving}
      />
      <KPIGrid>
        <KPI icon="💸" label="Total Cost" value={`$${fmt(totalCost)}`} color={C.red} />
        <KPI icon="📋" label="Orders" value={fmtInt(purchases.length)} color={C.accent} />
        <KPI icon="📥" label="Items Received" value={fmtInt(totalItems)} color={C.purple} />
        <KPI icon="✅" label="Paid" value={`${paid}/${purchases.length}`} sub={`${purchases.length ? Math.round(paid / purchases.length * 100) : 0}% paid`} color={C.green} />
        <KPI icon="⏳" label="Outstanding" value={fmtInt(purchases.length - paid)} color={C.yellow} />
      </KPIGrid>
      {chartData.length > 0 && (
        <ChartCard title="📊 Daily Purchase Volume">
          <MiniBar data={chartData} labelKey="date" valueKey="count" color={C.red} />
        </ChartCard>
      )}
      <TableCard title="Purchase Orders" count={purchases.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["#", "Invoice", "Date", "Vendor", "Staff", "Items", "Total Cost", "Payment", "Status"]}>
            {purchases.length === 0
              ? <NoData msg="No purchases in selected period" />
              : purchases.map((p, i) => (
                <TR key={p.purchaseID || i}>
                  <TD color={C.muted}>{i + 1}</TD>
                  <TD mono color={C.accent} sm>{p.invoiceNo || "—"}</TD>
                  <TD>{p.purchaseDate?.slice(0, 10) || "—"}</TD>
                  <TD>{p.vendor?.vendorName || p.vendors?.vendorName || "—"}</TD>
                  <TD>{p.staff?.staffName || "—"}</TD>
                  <TD>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {(p.purchaseDetails || []).length === 0 ? '—' : (p.purchaseDetails || []).map((d, idx) => {
                        const name = d.product?.productName || d.Product?.productName || d.description || d.Description || '—';
                        const q = d.stockQuantity || d.quantity || 0;
                        return (
                          <span key={idx} style={{ fontSize: 12, whiteSpace: 'nowrap' }}>
                            <span style={{ fontWeight: 600 }}>{name}</span>
                            <span style={{ color: C.muted }}> ×{q}</span>
                          </span>
                        );
                      })}
                    </div>
                  </TD>
                  <TD mono color={C.red}>${fmt(cost(p))}</TD>
                  <TD><Badge color="blue">{p.paymentMethod || "—"}</Badge></TD>
                  <TD><Badge color={p.isPay ? "green" : "yellow"}>{p.isPay ? "Paid" : "Pending"}</Badge></TD>
                </TR>
              ))
            }
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// INVENTORY
// ═══════════════════════════════════════════════════════════════════════════════
function InventoryReport() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(""); const [sf, setSf] = useState("all");
  const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => { apiFetch("/Product").then(d => { if (d) setProducts(d); setLoading(false); }); }, []);

  const normal = products.filter(p => p.stockQuantity > 10);
  const low = products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= 10);
  const out = products.filter(p => p.stockQuantity === 0 || !p.isActive);
  const totalValue = products.reduce((a, p) => a + (p.price || 0) * (p.stockQuantity || 0), 0);
  const filtered = products.filter(p => {
    const m = p.productName?.toLowerCase().includes(search.toLowerCase());
    if (sf === "normal") return m && p.stockQuantity > 10;
    if (sf === "low") return m && p.stockQuantity > 0 && p.stockQuantity <= 10;
    if (sf === "out") return m && (p.stockQuantity === 0 || !p.isActive);
    return m;
  });

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: "Inventory Report", subtitle: `Filter: ${sf} | ${filtered.length} products | Total Value: $${fmt(totalValue)}`,
        kpis: [{ label: "Products", value: fmtInt(products.length) }, { label: "Normal", value: fmtInt(normal.length) }, { label: "Low", value: fmtInt(low.length) }, { label: "Out", value: fmtInt(out.length) }, { label: "Value", value: `$${fmt(totalValue)}` }],
        columns: ["#", "Product", "Category", "Brand", "Unit Price ($)", "Stock Qty", "Stock Value ($)", "Status"],
        rows: filtered.map((p, i) => { const q = p.stockQuantity || 0; return [i + 1, p.productName, p.category?.categoryName || "—", p.brand?.brandName || "—", fmt(p.price), q, fmt((p.price || 0) * q), q === 0 ? "Out of Stock" : q <= 10 ? "Low Stock" : "Normal"]; }),
        filename: `Inventory_Report_${todayStr()}.pdf`
      });
      show("✅ Inventory PDF saved!");
    } catch { show("❌ Failed"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="📦" title="Inventory Report" sub="Stock levels & product health" onPrint={() => triggerPrint("Inventory Report", todayStr())} onSave={savePDF} saving={saving} />
      <KPIGrid>
        <KPI icon="📦" label="Total Products" value={fmtInt(products.length)} color={C.accent} />
        <KPI icon="✅" label="Normal Stock" value={fmtInt(normal.length)} sub="> 10 units" color={C.green} />
        <KPI icon="⚠️" label="Low Stock" value={fmtInt(low.length)} sub="1–10 units" color={C.yellow} />
        <KPI icon="❌" label="Out of Stock" value={fmtInt(out.length)} sub="0 units" color={C.red} />
        <KPI icon="💰" label="Inventory Value" value={`$${fmt(totalValue)}`} color={C.purple} />
      </KPIGrid>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, marginBottom: 24, alignItems: "flex-end" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={lbl(C)}>Search</div>
          <input style={{ ...inputSt(C), width: 200 }} placeholder="Product name…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={lbl(C)}>Stock Status</div>
          <div style={{ display: "flex", gap: 6 }}>
            {[["all", "All"], ["normal", "✅ Normal"], ["low", "⚠️ Low"], ["out", "❌ Out"]].map(([v, label]) => (
              <button key={v} style={btnSt(C, sf === v, "primary")} onClick={() => setSf(v)}>{label}</button>
            ))}
          </div>
        </div>
      </div>
      <TableCard title="Product Stock List" count={filtered.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["#", "Product", "Category", "Brand", "Unit Price", "Stock", "Stock Value", "Status"]}>
            {filtered.length === 0 ? <NoData /> : filtered.map((p, i) => {
              const q = p.stockQuantity || 0; const st = q === 0 ? "out" : q <= 10 ? "low" : "normal";
              return (
                <TR key={p.productID}>
                  <TD color={C.muted}>{i + 1}</TD><TD bold>{p.productName}</TD>
                  <TD>{p.category?.categoryName || "—"}</TD><TD>{p.brand?.brandName || "—"}</TD>
                  <TD mono>${fmt(p.price)}</TD>
                  <TD mono bold color={st === "out" ? C.red : st === "low" ? C.yellow : C.green}>{fmtInt(q)}</TD>
                  <TD mono>${fmt((p.price || 0) * q)}</TD>
                  <TD><Badge color={st === "out" ? "red" : st === "low" ? "yellow" : "green"}>{st === "out" ? "Out of Stock" : st === "low" ? "Low Stock" : "Normal"}</Badge></TD>
                </TR>
              );
            })}
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// BEST SELLER
// ═══════════════════════════════════════════════════════════════════════════════
function BestSeller() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [filter, setFilter] = useState({ mode: "month", start: monthStart(), end: todayStr() });
  const [allSales, setAllSales] = useState([]); const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]); const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => {
    Promise.all([apiFetch("/Sale"), apiFetch("/Product")]).then(([sl, pr]) => {
      const list = sl || []; setAllSales(list);
      setSales(list.filter(x => inRange(x.saleDate, filter.start, filter.end)));
      if (pr) setProducts(pr); setLoading(false);
    });
  }, []);

  const apply = () => setSales(allSales.filter(x => inRange(x.saleDate, filter.start, filter.end)));

  const productMap = {};
  sales.forEach(sale => {
    sale.saleDetails?.forEach(d => {
      if (!productMap[d.productID]) {
        const prod = products.find(p => p.productID === d.productID);
        productMap[d.productID] = { productID: d.productID, productName: d.product?.productName || prod?.productName || `#${d.productID}`, category: d.product?.category?.categoryName || prod?.category?.categoryName || "—", totalQty: 0, totalRevenue: 0, orderCount: 0 };
      }
      productMap[d.productID].totalQty += d.quantity;
      productMap[d.productID].totalRevenue += d.price * d.quantity - (d.discount || 0);
      productMap[d.productID].orderCount += 1;
    });
  });
  const bestSellers = Object.values(productMap).sort((a, b) => b.totalQty - a.totalQty);
  const top10 = bestSellers.slice(0, 10);

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: "Best Seller Report", subtitle: `Period: ${filter.start} to ${filter.end} | ${bestSellers.length} products sold`,
        kpis: [{ label: "Products Sold", value: fmtInt(bestSellers.length) }, { label: "Top Product", value: top10[0]?.productName || "—" }, { label: "Total Units", value: fmtInt(bestSellers.reduce((a, p) => a + p.totalQty, 0)) }, { label: "Total Revenue", value: `$${fmt(bestSellers.reduce((a, p) => a + p.totalRevenue, 0))}` }],
        columns: ["Rank", "Product", "Category", "Qty Sold", "Orders", "Revenue ($)"],
        rows: bestSellers.map((p, i) => [i + 1, p.productName, p.category, fmtInt(p.totalQty), p.orderCount, fmt(p.totalRevenue)]),
        filename: `BestSeller_${filter.start}_${filter.end}.pdf`
      });
      show("✅ Best Seller PDF saved!");
    } catch { show("❌ Failed"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="🥇" title="Best Seller" sub="Top selling products by period" />
      <DateFilter filter={filter} setFilter={setFilter} onApply={apply} onPrint={() => triggerPrint("Best Seller Report", `${filter.start} → ${filter.end}`)} onSave={savePDF} saving={saving} />
      <KPIGrid>
        <KPI icon="🥇" label="Products Sold" value={fmtInt(bestSellers.length)} color={C.yellow} />
        <KPI icon="📦" label="Total Units" value={fmtInt(bestSellers.reduce((a, p) => a + p.totalQty, 0))} color={C.accent} />
        <KPI icon="💰" label="Total Revenue" value={`$${fmt(bestSellers.reduce((a, p) => a + p.totalRevenue, 0))}`} color={C.green} />
        <KPI icon="🏆" label="Top Product" value={top10[0]?.productName || "—"} sub={top10[0] ? `${fmtInt(top10[0].totalQty)} units` : ""} color={C.purple} />
      </KPIGrid>
      {top10.length > 0 && <ChartCard title="📊 Top 10 Products — Units Sold"><MiniBar data={top10.map(p => ({ name: p.productName.slice(0, 8), qty: p.totalQty }))} labelKey="name" valueKey="qty" color={C.yellow} /></ChartCard>}
      <TableCard title="Best Seller Ranking" count={bestSellers.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["Rank", "Product", "Category", "Qty Sold", "Orders", "Revenue"]}>
            {bestSellers.length === 0 ? <NoData msg="No sales data in selected period" /> : bestSellers.map((p, i) => (
              <TR key={p.productID}>
                <TD><Badge color={i === 0 ? "yellow" : i === 1 ? "blue" : i === 2 ? "purple" : "green"}>{i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}</Badge></TD>
                <TD bold>{p.productName}</TD><TD>{p.category}</TD>
                <TD mono bold color={C.accent}>{fmtInt(p.totalQty)}</TD>
                <TD>{p.orderCount}</TD>
                <TD mono color={C.green}>${fmt(p.totalRevenue)}</TD>
              </TR>
            ))}
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CUSTOMER REPORT
// ═══════════════════════════════════════════════════════════════════════════════
function CustomerReport() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [filter, setFilter] = useState({ mode: "month", start: monthStart(), end: todayStr() });
  const [customers, setCustomers] = useState([]); const [allSales, setAllSales] = useState([]); const [sales, setSales] = useState([]);
  const [search, setSearch] = useState(""); const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => {
    Promise.all([apiFetch("/Customer"), apiFetch("/Sale")]).then(([c, s]) => {
      if (c) setCustomers(c); const list = s || [];
      setAllSales(list); setSales(list.filter(x => inRange(x.saleDate, filter.start, filter.end)));
      setLoading(false);
    });
  }, []);

  const apply = () => setSales(allSales.filter(x => inRange(x.saleDate, filter.start, filter.end)));
  const rev = s => s.saleDetails?.reduce((a, d) => a + d.price * d.quantity - (d.discount || 0), 0) || 0;

  const stats = customers.map(c => {
    const cSales = sales.filter(s => s.customerID === c.customerID);
    return { ...c, saleCount: cSales.length, revenue: cSales.reduce((a, s) => a + rev(s), 0) };
  }).sort((a, b) => b.revenue - a.revenue);

  const filtered = stats.filter(c => c.customerName?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search));
  const top5 = stats.slice(0, 5);

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: "Customer Report", subtitle: `Period: ${filter.start} to ${filter.end} | ${filtered.length} customers`,
        kpis: [{ label: "Total Customers", value: fmtInt(customers.length) }, { label: "With Orders", value: fmtInt(stats.filter(c => c.saleCount > 0).length) }, { label: "Period Revenue", value: `$${fmt(stats.reduce((a, c) => a + c.revenue, 0))}` }, { label: "Top Customer", value: top5[0]?.customerName || "—" }],
        columns: ["#", "Customer Name", "Phone", "Address", "Orders", "Revenue ($)"],
        rows: filtered.map((c, i) => [i + 1, c.customerName, c.phone || "—", c.address || "—", c.saleCount, fmt(c.revenue)]),
        filename: `Customer_Report_${filter.start}_${filter.end}.pdf`
      });
      show("✅ Customer PDF saved!");
    } catch { show("❌ Failed"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="👥" title="Customer Report" sub="Customer list & purchasing behavior" />
      <DateFilter filter={filter} setFilter={setFilter} onApply={apply} onPrint={() => triggerPrint("Customer Report", `${filter.start} → ${filter.end}`)} onSave={savePDF} saving={saving} />
      <KPIGrid>
        <KPI icon="👥" label="Total Customers" value={fmtInt(customers.length)} color={C.accent} />
        <KPI icon="🏆" label="Top Customer" value={top5[0]?.customerName || "—"} sub={top5[0] ? `$${fmt(top5[0].revenue)}` : ""} color={C.yellow} />
        <KPI icon="🛒" label="With Orders" value={fmtInt(stats.filter(c => c.saleCount > 0).length)} color={C.green} />
        <KPI icon="💰" label="Period Revenue" value={`$${fmt(stats.reduce((a, c) => a + c.revenue, 0))}`} color={C.purple} />
      </KPIGrid>
      <Grid2>
        <TableCard title="🏆 Top 5 Customers">
          <Tbl heads={["Rank", "Customer", "Orders", "Revenue"]}>
            {top5.length === 0 ? <NoData /> : top5.map((c, i) => (
              <TR key={c.customerID}>
                <TD><Badge color={i === 0 ? "yellow" : i === 1 ? "blue" : "purple"}>#{i + 1}</Badge></TD>
                <TD bold>{c.customerName}</TD><TD>{c.saleCount}</TD>
                <TD mono color={C.green}>${fmt(c.revenue)}</TD>
              </TR>
            ))}
          </Tbl>
        </TableCard>
        <ChartCard title="📊 Top Customer Revenue">
          <MiniBar data={top5.map(c => ({ name: c.customerName?.split(" ")[0], revenue: Math.round(c.revenue) }))} labelKey="name" valueKey="revenue" color={C.purple} />
        </ChartCard>
      </Grid2>
      <div style={{ display: "flex", gap: 10, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={lbl(C)}>Search</div>
          <input style={{ ...inputSt(C), width: 240 }} placeholder="Name or phone…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>
      <TableCard title="Customer List" count={filtered.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["#", "Name", "Phone", "Address", "Orders", "Revenue"]}>
            {filtered.length === 0 ? <NoData /> : filtered.map((c, i) => (
              <TR key={c.customerID}>
                <TD color={C.muted}>{i + 1}</TD><TD bold>{c.customerName}</TD>
                <TD mono sm>{c.phone || "—"}</TD><TD color={C.dimmed}>{c.address || "—"}</TD>
                <TD><Badge color="blue">{c.saleCount}</Badge></TD>
                <TD mono color={c.revenue > 0 ? C.green : C.muted}>${fmt(c.revenue)}</TD>
              </TR>
            ))}
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// CUSTOMER SALE SEARCH — NEW FEATURE
// Search items bought by a specific customer filtered by date
// ═══════════════════════════════════════════════════════════════════════════════
function CustomerSaleSearch() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [filter, setFilter] = useState({ mode: "month", start: monthStart(), end: todayStr() });
  const [customers, setCustomers] = useState([]);
  const [allSales, setAllSales] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerSearch, setCustomerSearch] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => {
    Promise.all([apiFetch("/Customer"), apiFetch("/Sale")]).then(([c, s]) => {
      if (c) setCustomers(c);
      if (s) setAllSales(s);
      setLoading(false);
    });
  }, []);

  // Filter sales by selected customer AND date range
  // Cover all possible field name variants the API might return
  const matchesCustomer = (s) => {
    if (!selectedCustomer) return false;
    const id = selectedCustomer.customerID;
    return (
      s.customerID === id ||
      s.customersID === id ||
      s.customers?.customerID === id ||
      s.customer?.customerID === id
    );
  };

  const filteredSales = allSales.filter(s => {
    return matchesCustomer(s) && inRange(s.saleDate, filter.start, filter.end);
  });

  // Flatten all sale items from filtered sales
  const saleItems = [];
  filteredSales.forEach(sale => {
    sale.saleDetails?.forEach(detail => {
      saleItems.push({
        saleID: sale.saleID,
        invoiceNo: sale.invoiceNo,
        saleDate: sale.saleDate,
        productName: detail.product?.productName || `Product #${detail.productID}`,
        category: detail.product?.category?.categoryName || "—",
        quantity: detail.quantity,
        price: detail.price,
        discount: detail.discount || 0,
        subtotal: detail.price * detail.quantity - (detail.discount || 0),
        paymentMethod: sale.paymentMethod,
        isPay: sale.isPay,
      });
    });
  });

  const totalQty = saleItems.reduce((a, i) => a + i.quantity, 0);
  const totalRevenue = saleItems.reduce((a, i) => a + i.subtotal, 0);
  const totalDiscount = saleItems.reduce((a, i) => a + i.discount, 0);

  const filteredCustomers = customers.filter(c =>
    c.customerName?.toLowerCase().includes(customerSearch.toLowerCase()) ||
    c.phone?.includes(customerSearch)
  ).slice(0, 8);

  const apply = () => { /* filter already reactive */ };

  const savePDF = async () => {
    if (!selectedCustomer) { show("⚠️ Please select a customer first"); return; }
    setSaving(true);
    try {
      await buildPDF({
        title: `Customer Sale History`,
        subtitle: `Customer: ${selectedCustomer.customerName} | Period: ${filter.start} to ${filter.end}`,
        kpis: [
          { label: "Transactions", value: fmtInt(filteredSales.length) },
          { label: "Items Bought", value: fmtInt(totalQty) },
          { label: "Total Spent", value: `$${fmt(totalRevenue)}` },
          { label: "Discounts", value: `$${fmt(totalDiscount)}` },
        ],
        columns: ["#", "Invoice", "Date", "Product", "Category", "Qty", "Unit Price ($)", "Discount ($)", "Subtotal ($)", "Payment", "Status"],
        rows: saleItems.map((item, i) => [
          i + 1, item.invoiceNo || "—", item.saleDate?.slice(0, 10) || "—",
          item.productName, item.category, item.quantity,
          fmt(item.price), fmt(item.discount), fmt(item.subtotal),
          item.paymentMethod || "—", item.isPay ? "Paid" : "Pending"
        ]),
        filename: `Customer_${selectedCustomer.customerName.replace(/\s+/g, "_")}_${filter.start}_${filter.end}.pdf`
      });
      show("✅ PDF saved!");
    } catch { show("❌ Failed to save PDF"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="🔍" title="Customer Sale Search" sub="Find all sale items for a specific customer" />

      {/* Customer Picker */}
      <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 20, marginBottom: 20 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 14 }}>👤 Select Customer</div>
        <div style={{ position: "relative", maxWidth: 400 }}>
          <input
            style={{ ...inputSt(C), width: "100%", paddingRight: selectedCustomer ? 36 : 12 }}
            placeholder="Type customer name or phone…"
            value={selectedCustomer ? selectedCustomer.customerName : customerSearch}
            onChange={e => {
              setCustomerSearch(e.target.value);
              setSelectedCustomer(null);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
          />
          {selectedCustomer && (
            <button
              onClick={() => { setSelectedCustomer(null); setCustomerSearch(""); }}
              style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: C.muted, fontSize: 16, lineHeight: 1 }}
            >×</button>
          )}
          {showDropdown && !selectedCustomer && customerSearch && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100, background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, marginTop: 4, overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,.25)" }}>
              {filteredCustomers.length === 0
                ? <div style={{ padding: "12px 16px", color: C.muted, fontSize: 13 }}>No customers found</div>
                : filteredCustomers.map(c => (
                  <div
                    key={c.customerID}
                    onMouseDown={() => { setSelectedCustomer(c); setCustomerSearch(""); setShowDropdown(false); }}
                    style={{ padding: "10px 16px", cursor: "pointer", borderBottom: `1px solid ${C.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}
                    onMouseEnter={e => e.currentTarget.style.background = C.rowHover}
                    onMouseLeave={e => e.currentTarget.style.background = ""}
                  >
                    <span style={{ fontWeight: 600, color: C.text, fontSize: 13 }}>{c.customerName}</span>
                    <span style={{ color: C.muted, fontSize: 12, fontFamily: "monospace" }}>{c.phone || "—"}</span>
                  </div>
                ))
              }
            </div>
          )}
        </div>
        {selectedCustomer && (
          <div style={{ marginTop: 12, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div style={{ background: C.accentSoft, border: `1px solid ${C.accent}`, borderRadius: 8, padding: "8px 14px", display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: C.accent }}>✓ {selectedCustomer.customerName}</span>
              {selectedCustomer.phone && <span style={{ fontSize: 12, color: C.dimmed, fontFamily: "monospace" }}>{selectedCustomer.phone}</span>}
              {selectedCustomer.address && <span style={{ fontSize: 12, color: C.muted }}>{selectedCustomer.address}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Date Filter */}
      <DateFilter
        filter={filter}
        setFilter={setFilter}
        onApply={apply}
        onPrint={selectedCustomer ? () => triggerPrint(`Customer: ${selectedCustomer.customerName}`, `${filter.start} → ${filter.end}`) : null}
        onSave={selectedCustomer ? savePDF : null}
        saving={saving}
      />

      {/* Results */}
      {!selectedCustomer ? (
        <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 48, textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: C.text, marginBottom: 6 }}>Select a customer to view their sale history</div>
          <div style={{ fontSize: 13, color: C.muted }}>Search by name or phone number above</div>
        </div>
      ) : (
        <>
          <KPIGrid>
            <KPI icon="🧾" label="Transactions" value={fmtInt(filteredSales.length)} color={C.accent} />
            <KPI icon="📦" label="Items in Sales" value={fmtInt(totalQty)} color={C.purple} />
            <KPI icon="💰" label="Total Spent" value={`$${fmt(totalRevenue)}`} color={C.green} />
            <KPI icon="🏷️" label="Total Discount" value={`$${fmt(totalDiscount)}`} color={C.yellow} />
          </KPIGrid>

          {/* Per-transaction summary */}
          {filteredSales.length > 0 && (
            <TableCard title="📋 Sales in Period" count={filteredSales.length}>
              <Tbl heads={["Invoice", "Date", "Items", "Amount", "Payment", "Status"]}>
                {filteredSales.map(s => {
                  const sRev = s.saleDetails?.reduce((a, d) => a + d.price * d.quantity - (d.discount || 0), 0) || 0;
                  const sQty = s.saleDetails?.reduce((a, d) => a + d.quantity, 0) || 0;
                  return (
                    <TR key={s.saleID}>
                      <TD mono color={C.accent} sm>{s.invoiceNo || "—"}</TD>
                      <TD>{s.saleDate?.slice(0, 10)}</TD>
                      <TD mono>{fmtInt(sQty)}</TD>
                      <TD mono color={C.green}>${fmt(sRev)}</TD>
                      <TD><Badge color="blue">{s.paymentMethod || "—"}</Badge></TD>
                      <TD><Badge color={s.isPay ? "green" : "yellow"}>{s.isPay ? "Paid" : "Pending"}</Badge></TD>
                    </TR>
                  );
                })}
              </Tbl>
            </TableCard>
          )}

          {/* All items detail */}
          <TableCard title="🛒 All Sale Items" count={saleItems.length}>
            {loading ? <Loading /> : saleItems.length === 0
              ? (
                <div style={{ padding: 48, textAlign: "center" }}>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>📭</div>
                  <div style={{ fontSize: 14, color: C.muted }}>No sales found for this customer in the selected period</div>
                </div>
              )
              : (
                <Tbl heads={["#", "Invoice", "Date", "Product", "Category", "Qty", "Unit Price", "Discount", "Subtotal", "Status"]}>
                  {saleItems.map((item, i) => (
                    <TR key={i}>
                      <TD color={C.muted}>{i + 1}</TD>
                      <TD mono color={C.accent} sm>{item.invoiceNo || "—"}</TD>
                      <TD sm>{item.saleDate?.slice(0, 10)}</TD>
                      <TD bold>{item.productName}</TD>
                      <TD>{item.category}</TD>
                      <TD mono bold color={C.accent}>{fmtInt(item.quantity)}</TD>
                      <TD mono>${fmt(item.price)}</TD>
                      <TD mono color={item.discount > 0 ? C.yellow : C.muted}>{item.discount > 0 ? `-$${fmt(item.discount)}` : "—"}</TD>
                      <TD mono color={C.green} bold>${fmt(item.subtotal)}</TD>
                      <TD><Badge color={item.isPay ? "green" : "yellow"}>{item.isPay ? "Paid" : "Pending"}</Badge></TD>
                    </TR>
                  ))}
                  {/* Totals footer row */}
                  <tr style={{ borderTop: `2px solid ${C.border}`, background: dark ? "#1e2a3a" : "#f0f4f8" }}>
                    <td colSpan={5} style={{ padding: "12px 16px", fontSize: 13, fontWeight: 700, color: C.text }}>TOTAL</td>
                    <td style={{ padding: "12px 16px", fontFamily: "monospace", fontWeight: 700, color: C.accent }}>{fmtInt(totalQty)}</td>
                    <td style={{ padding: "12px 16px" }}></td>
                    <td style={{ padding: "12px 16px", fontFamily: "monospace", fontWeight: 700, color: C.yellow }}>{totalDiscount > 0 ? `-$${fmt(totalDiscount)}` : "—"}</td>
                    <td style={{ padding: "12px 16px", fontFamily: "monospace", fontWeight: 700, color: C.green }}>${fmt(totalRevenue)}</td>
                    <td style={{ padding: "12px 16px" }}></td>
                  </tr>
                </Tbl>
              )
            }
          </TableCard>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STAFF LIST
// ═══════════════════════════════════════════════════════════════════════════════
function StaffList() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [filter, setFilter] = useState({ mode: "custom", start: "2000-01-01", end: todayStr() });
  const [staffs, setStaffs] = useState([]); const [all, setAll] = useState([]);
  const [search, setSearch] = useState(""); const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => { apiFetch("/Staff").then(d => { if (d) { setAll(d); setStaffs(d); } setLoading(false); }); }, []);

  const apply = () => setStaffs(all.filter(s => { const d = s.hiredDate?.slice(0, 10); return !d || (d >= filter.start && d <= filter.end); }));
  const filtered = staffs.filter(s => s.staffName?.toLowerCase().includes(search.toLowerCase()) || s.department?.toLowerCase().includes(search.toLowerCase()) || s.email?.toLowerCase().includes(search.toLowerCase()));

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: "Staff List", subtitle: `Hired: ${filter.start} to ${filter.end} | ${filtered.length} staff`,
        kpis: [{ label: "Total Staff", value: fmtInt(filtered.length) }, { label: "Total Salary", value: `$${fmt(filtered.reduce((a, s) => a + (s.salary || 0), 0))}` }],
        columns: ["#", "Name", "Sex", "Department", "Email", "Phone", "Address", "Salary ($)", "Hired Date"],
        rows: filtered.map((s, i) => [i + 1, s.staffName, s.sex || "—", s.department || "—", s.email || "—", s.phone || "—", s.address || "—", fmt(s.salary), s.hiredDate?.slice(0, 10) || "—"]),
        filename: `Staff_List_${todayStr()}.pdf`
      });
      show("✅ Staff List PDF saved!");
    } catch { show("❌ Failed"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="📋" title="Staff List" sub="All staff — filter by hired date" />
      <DateFilter filter={filter} setFilter={setFilter} onApply={apply} onPrint={() => triggerPrint("Staff List", `Hired: ${filter.start} → ${filter.end}`)} onSave={savePDF} saving={saving} />
      <KPIGrid>
        <KPI icon="👔" label="Total Staff" value={fmtInt(filtered.length)} color={C.accent} />
        <KPI icon="💰" label="Total Salary" value={`$${fmt(filtered.reduce((a, s) => a + (s.salary || 0), 0))}`} color={C.green} />
        <KPI icon="👨" label="Male" value={fmtInt(filtered.filter(s => /^m/i.test(s.sex || "")).length)} color={C.accent} />
        <KPI icon="👩" label="Female" value={fmtInt(filtered.filter(s => /^f/i.test(s.sex || "")).length)} color={C.purple} />
      </KPIGrid>
      <div style={{ display: "flex", gap: 10, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={lbl(C)}>Search</div>
          <input style={{ ...inputSt(C), width: 240 }} placeholder="Name, department, email…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>
      <TableCard title="Staff List" count={filtered.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["#", "Name", "Sex", "Department", "Email", "Phone", "Address", "Salary", "Hired Date"]}>
            {filtered.length === 0 ? <NoData /> : filtered.map((s, i) => (
              <TR key={s.staffID}>
                <TD color={C.muted}>{i + 1}</TD><TD bold>{s.staffName}</TD>
                <TD>{s.sex || "—"}</TD>
                <TD><Badge color="blue">{s.department || "—"}</Badge></TD>
                <TD color={C.dimmed} sm>{s.email || "—"}</TD>
                <TD mono sm>{s.phone || "—"}</TD>
                <TD color={C.dimmed}>{s.address || "—"}</TD>
                <TD mono color={C.green}>${fmt(s.salary)}</TD>
                <TD mono sm>{s.hiredDate?.slice(0, 10) || "—"}</TD>
              </TR>
            ))}
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// STAFF PERFORMANCE
// ═══════════════════════════════════════════════════════════════════════════════
function StaffPerformance() {
  const { dark } = useTheme(); const C = dark ? DARK : LIGHT;
  const [filter, setFilter] = useState({ mode: "month", start: monthStart(), end: todayStr() });
  const [staffs, setStaffs] = useState([]); const [allSales, setAllSales] = useState([]); const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true); const [saving, setSaving] = useState(false);
  const { show, el: toastEl } = useToast();

  useEffect(() => {
    Promise.all([apiFetch("/Staff"), apiFetch("/Sale")]).then(([s, sl]) => {
      if (s) setStaffs(s); const list = sl || [];
      setAllSales(list); setSales(list.filter(x => inRange(x.saleDate, filter.start, filter.end)));
      setLoading(false);
    });
  }, []);

  const apply = () => setSales(allSales.filter(x => inRange(x.saleDate, filter.start, filter.end)));
  const rev = s => s.saleDetails?.reduce((a, d) => a + d.price * d.quantity - (d.discount || 0), 0) || 0;

  const stats = staffs.map(s => {
    const sSales = sales.filter(sale => sale.stuffID === s.staffID || sale.staff?.staffID === s.staffID);
    return { ...s, saleCount: sSales.length, revenue: sSales.reduce((a, sale) => a + rev(sale), 0) };
  }).sort((a, b) => b.revenue - a.revenue);

  const top5 = stats.slice(0, 5);
  const totalRevenue = stats.reduce((a, s) => a + s.revenue, 0);

  const savePDF = async () => {
    setSaving(true);
    try {
      await buildPDF({
        title: "Staff Performance Report", subtitle: `Period: ${filter.start} to ${filter.end} | ${stats.length} staff`,
        kpis: [{ label: "Total Staff", value: fmtInt(stats.length) }, { label: "Top Seller", value: top5[0]?.staffName || "—" }, { label: "Period Revenue", value: `$${fmt(totalRevenue)}` }, { label: "Period Sales", value: fmtInt(sales.length) }],
        columns: ["#", "Name", "Sex", "Department", "Email", "Salary ($)", "Sales Count", "Revenue ($)"],
        rows: stats.map((s, i) => [i + 1, s.staffName, s.sex || "—", s.department || "—", s.email || "—", fmt(s.salary), s.saleCount, fmt(s.revenue)]),
        filename: `Staff_Performance_${filter.start}_${filter.end}.pdf`
      });
      show("✅ Staff Performance PDF saved!");
    } catch { show("❌ Failed"); }
    setSaving(false);
  };

  return (
    <div>{toastEl}
      <PageHdr icon="📈" title="Staff Performance" sub="Sales performance per staff — filtered by sale date" />
      <DateFilter filter={filter} setFilter={setFilter} onApply={apply} onPrint={() => triggerPrint("Staff Performance", `${filter.start} → ${filter.end}`)} onSave={savePDF} saving={saving} />
      <KPIGrid>
        <KPI icon="👔" label="Total Staff" value={fmtInt(stats.length)} color={C.accent} />
        <KPI icon="🏆" label="Top Seller" value={top5[0]?.staffName || "—"} sub={top5[0] ? `${top5[0].saleCount} sales` : ""} color={C.yellow} />
        <KPI icon="💰" label="Period Revenue" value={`$${fmt(totalRevenue)}`} color={C.green} />
        <KPI icon="🧾" label="Period Sales" value={fmtInt(sales.length)} color={C.purple} />
      </KPIGrid>
      <Grid2>
        <TableCard title="🏆 Top 5 Performers">
          <Tbl heads={["Rank", "Staff", "Dept", "Sales", "Revenue"]}>
            {top5.length === 0 ? <NoData /> : top5.map((s, i) => (
              <TR key={s.staffID}>
                <TD><Badge color={i === 0 ? "yellow" : i === 1 ? "blue" : "purple"}>#{i + 1}</Badge></TD>
                <TD bold>{s.staffName}</TD><TD color={C.dimmed}>{s.department || "—"}</TD>
                <TD>{s.saleCount}</TD>
                <TD mono color={C.green}>${fmt(s.revenue)}</TD>
              </TR>
            ))}
          </Tbl>
        </TableCard>
        <ChartCard title="📊 Top Staff Revenue">
          <MiniBar data={top5.map(s => ({ name: s.staffName?.split(" ")[0], revenue: Math.round(s.revenue) }))} labelKey="name" valueKey="revenue" color={C.yellow} />
        </ChartCard>
      </Grid2>
      <TableCard title="All Staff Performance" count={stats.length}>
        {loading ? <Loading /> : (
          <Tbl heads={["#", "Name", "Sex", "Department", "Email", "Salary", "Sales", "Revenue"]}>
            {stats.length === 0 ? <NoData /> : stats.map((s, i) => (
              <TR key={s.staffID}>
                <TD color={C.muted}>{i + 1}</TD><TD bold>{s.staffName}</TD>
                <TD>{s.sex || "—"}</TD>
                <TD><Badge color="blue">{s.department || "—"}</Badge></TD>
                <TD color={C.dimmed} sm>{s.email || "—"}</TD>
                <TD mono>${fmt(s.salary)}</TD>
                <TD><Badge color={s.saleCount > 0 ? "green" : "yellow"}>{s.saleCount}</Badge></TD>
                <TD mono color={s.revenue > 0 ? C.green : C.muted}>${fmt(s.revenue)}</TD>
              </TR>
            ))}
          </Tbl>
        )}
      </TableCard>
    </div>
  );
}

// ─── Global CSS ───────────────────────────────────────────────────────────────
const GCSS = `
  @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+Khmer:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Noto Sans Khmer', 'Space Grotesk', sans-serif; }
  .rpt-toast { position: fixed; bottom: 28px; right: 28px; z-index: 9999; background: #1e293b; border: 1px solid #2d3748; color: #e2e8f0; padding: 14px 20px; border-radius: 10px; font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 10px; box-shadow: 0 8px 32px rgba(0,0,0,.4); animation: slideUp .2s ease; }
  @keyframes slideUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
  .rpt-print-banner { display: none; text-align: center; padding: 12px 0 18px; border-bottom: 2px solid #222; margin-bottom: 18px; }
  .rpt-print-banner h1 { font-size: 18px; font-weight: 700; }
  .rpt-print-banner p { font-size: 12px; color: #555; margin-top: 4px; }
  .report-shell > nav { display: none !important; }
  .rpt-tab { display: inline-flex; align-items: center; gap: 8px; border: 1px solid transparent; border-radius: 9px; padding: 9px 12px; background: transparent; color: #64748b; font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; transition: .16s ease; white-space: nowrap; }
  .rpt-tab:hover { background: rgba(37,99,235,.08); color: #2563eb; }
  .rpt-tab.active { background: #2563eb; color: #fff; box-shadow: 0 5px 12px rgba(37,99,235,.2); }
  .rpt-tabs { display: flex; gap: 6px; overflow-x: auto; padding: 6px; scrollbar-width: thin; }
  @media (max-width: 760px) { .report-main-panel { padding: 18px !important; } .rpt-overview { align-items: flex-start !important; flex-direction: column; } }
  @media print {
    .no-print, nav, .report-main-panel > *:first-child { display: none !important; }
    .rpt-print-hide { display: none !important; }
    body { background: #fff !important; color: #000 !important; }
    #report-page-root {
      display: block !important;
      padding: 0 !important;
      background: #fff !important;
    }
    .report-main-panel > *:not(.rpt-print-banner) { display: block !important; }
    .rpt-print-banner { display: block !important; }
  }
`;
if (typeof document !== "undefined" && !document.getElementById("rpt-global-css")) {
  const s = document.createElement("style"); s.id = "rpt-global-css"; s.textContent = GCSS; document.head.appendChild(s);
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROOT APP
// ═══════════════════════════════════════════════════════════════════════════════
const PAGES = [
  { key: "sales", label: "Sales Report", icon: "💰", section: "REPORTS" },
  { key: "purchase", label: "Purchase Report", icon: "🛒", section: "REPORTS" },
  { key: "inventory", label: "Inventory", icon: "📦", section: "REPORTS" },
  { key: "bestseller", label: "Best Seller", icon: "🥇", section: "REPORTS" },
  { key: "customers", label: "Customers", icon: "👥", section: "ANALYTICS" },
  { key: "custsearch", label: "Customer Sale Search", icon: "🔍", section: "ANALYTICS" },
  { key: "stafflist", label: "Staff List", icon: "📋", section: "ANALYTICS" },
  { key: "staffperf", label: "Staff Performance", icon: "📈", section: "ANALYTICS" },
];

const PROFESSIONAL_PAGES = [
  { key: "sales", label: "Sales", icon: BarChart3 },
  { key: "purchase", label: "Purchases", icon: ShoppingCart },
  { key: "inventory", label: "Inventory", icon: Package },
  { key: "bestseller", label: "Best Sellers", icon: Trophy },
  { key: "customers", label: "Customers", icon: Users },
  { key: "custsearch", label: "Customer Search", icon: Search },
  { key: "stafflist", label: "Staff", icon: ClipboardList },
  { key: "staffperf", label: "Performance", icon: TrendingUp },
];

export default function ReportDashboard() {
  const [page, setPage] = useState("sales");
  const { darkMode: dark } = useOutletContext();
  const { language } = useLanguage(); const R = REPORT_COPY[language];
  // The main application owns the theme. This no-op only supports legacy hidden markup.
  const setDark = () => {};
  const C = dark ? DARK : LIGHT;
  const sections = [...new Set(PAGES.map(p => p.section))];

  return (
    <ThemeCtx.Provider value={{ dark }}>
      <div className="report-shell" style={{ display: "flex", minHeight: "100%", background: C.bg, fontFamily: "'Space Grotesk', sans-serif", color: C.text, transition: "background .2s, color .2s" }}>

        {/* ── Sidebar ── */}
        <nav className="no-print" style={{ width: 224, flexShrink: 0, background: C.surface, borderRight: `1px solid ${C.border}`, padding: "20px 12px", display: "flex", flexDirection: "column", gap: 4, position: "sticky", top: 0, height: "100vh", overflowY: "auto" }}>
          <div style={{ padding: "0 8px 16px", borderBottom: `1px solid ${C.border}`, marginBottom: 8 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>📊 Reports</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 2 }}>VSTech POS System</div>
            <button onClick={() => setDark(d => !d)} style={{ marginTop: 12, width: "100%", padding: "8px 0", borderRadius: 8, border: `1px solid ${C.border}`, background: C.card, color: C.text, fontFamily: "inherit", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all .2s" }}>
              {dark ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>

          {sections.map(sec => (
            <div key={sec}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", color: C.muted, padding: "14px 12px 6px" }}>{sec}</div>
              {PAGES.filter(p => p.section === sec).map(p => (
                <button key={p.key} onClick={() => setPage(p.key)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8, border: "none", background: page === p.key ? C.accentSoft : "transparent", color: page === p.key ? C.accent : C.dimmed, fontFamily: "inherit", fontSize: 13, fontWeight: 500, cursor: "pointer", width: "100%", textAlign: "left", transition: "all .15s" }}>
                  <span style={{ fontSize: 16, width: 20, textAlign: "center" }}>{p.icon}</span>
                  {p.label}
                </button>
              ))}
            </div>
          ))}
        </nav>

        {/* ── Main ── */}
        <main id="report-page-root" className="report-main-panel" style={{ flex: 1, padding: 28, overflowX: "hidden", background: C.bg, transition: "background .2s" }}>
          <header className="no-print rpt-overview" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ display: "grid", placeItems: "center", width: 38, height: 38, borderRadius: 10, background: C.accentSoft, color: C.accent }}><BarChart3 size={20} /></span>
                <h1 style={{ margin: 0, fontSize: 24, letterSpacing: "-.02em" }}>{R.reportsAnalytics}</h1>
              </div>
              <p style={{ margin: "7px 0 0", color: C.muted, fontSize: 13 }}>{R.reportSubtitle}</p>
            </div>
            <div style={{ color: C.muted, fontSize: 12, fontWeight: 600 }}>Updated {new Date().toLocaleDateString()}</div>
          </header>
          <nav className="no-print" aria-label="Report types" style={{ display: "block", background: C.card, border: `1px solid ${C.border}`, borderRadius: 13, marginBottom: 24 }}>
            <div className="rpt-tabs">{PROFESSIONAL_PAGES.map(item => { const Icon = item.icon; return <button key={item.key} className={`rpt-tab ${page === item.key ? "active" : ""}`} onClick={() => setPage(item.key)}><Icon size={16} />{item.label}</button>; })}</div>
          </nav>
          {page === "sales" && <SaleReport />}
          {page === "purchase" && <PurchaseReport />}
          {page === "inventory" && <InventoryReport />}
          {page === "bestseller" && <BestSeller />}
          {page === "customers" && <CustomerReport />}
          {page === "custsearch" && <CustomerSaleSearch />}
          {page === "stafflist" && <StaffList />}
          {page === "staffperf" && <StaffPerformance />}
        </main>
      </div>
    </ThemeCtx.Provider>
  );
}
