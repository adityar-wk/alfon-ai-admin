import { useEffect, useState } from "react";
import {
  ShieldAlert,
  ScrollText,
  History,
  Bell,
  ClipboardCheck,
  ListChecks,
  AlertTriangle,
  DollarSign,
  Users,
  Star,
  Timer,
  Globe,
  Lock,
  ArrowRight,
  Download,
  ChevronLeft,
  ChevronDown,
  X,
} from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Button, Field, Select, Input } from "../components/ui";
import { AUDIT, TASKS } from "../data/tasks";
import { usePersona } from "../persona";
import { ScopePicker } from "../components/ScopePicker";
import { TEAM_PERF_COLS, teamPerfRows, teamPerfTotal } from "../data/teamPerformance";
import { SAT_COLS, SAT_NOTES, satisfactionRows, satisfactionTotal } from "../data/guestSatisfaction";
import { money } from "../data/compensation";

type Action = "view" | "generate" | "download";

type Report = {
  key: string;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  action: Action;
  gmOnly?: boolean;
  cols: string[];
  rows: string[][];
  /** small line shown below a column heading */
  notes?: Record<string, string>;
  /** long text columns: let cells wrap instead of running past the edge */
  wrap?: boolean;
};

const REPORTS: Report[] = [
  {
    key: "action", title: "Action Report", icon: Bell, action: "generate",
    desc: "All proactive guest actions flagged by Alfon AI — department, assignee, and completion status.",
    cols: ["Action", "Department", "Assignee", "Status"],
    rows: [["Offer early check-in", "Front Desk", "Sarah K.", "Completed"], ["Arrange baby cot", "Housekeeping", "Lisa M.", "In progress"], ["Prepare vegetarian welcome", "Food & Beverage", "Tom H.", "Pending"]],
  },
  {
    key: "prearrival", title: "Pre-Arrival Preference Report", icon: ClipboardCheck, action: "download",
    desc: "Amenity preparation guide per arriving guest — dietary, minibar, room setup, and special requests.",
    cols: ["Guest", "Room", "Dietary", "Minibar", "Room setup", "Special requests"],
    rows: [["Emma Davis", "1608", "Vegetarian", "Sparkling water", "High floor, firm pillow", "Airport pickup"], ["Liam Anderson", "1102", "None", "No alcohol", "Quiet room", "Early check-in"], ["Rohan Sharma", "1205", "No shellfish", "Standard", "Extra blanket", "Late turndown"]],
  },
  {
    key: "task", title: "Task Report", icon: ListChecks, action: "generate",
    desc: "Breakdown of all tasks by department, status, and response time.",
    cols: ["Department", "Total", "Completed", "Overdue", "Avg response"],
    rows: [["Housekeeping", "1281", "1204", "52", "3m 10s"], ["Room Service", "802", "760", "31", "2m 40s"], ["Front Desk", "691", "655", "20", "2m 05s"], ["Engineering", "426", "390", "24", "4m 30s"]],
  },
  {
    key: "complaint", title: "Complaint Report", icon: AlertTriangle, action: "generate",
    desc: "Guest complaints logged, their category, and resolution status.",
    cols: ["Category", "Logged", "Resolved", "Open"],
    rows: [["Room move", "67", "60", "7"], ["AC not working", "31", "29", "2"], ["Elevator issues", "18", "18", "0"], ["Noise disturbance", "11", "9", "2"]],
  },
  {
    key: "compensation", title: "Compensation Report", icon: DollarSign, action: "generate",
    desc: "Compensation issued to guests with reason and approval trail.",
    cols: ["Guest", "Room", "Compensation", "Reason", "Amount", "Approved by", "Status"], wrap: true,
    // earlier entries; compensation logged on tasks is added above these when the report opens
    rows: [["James Wilson", "2205", "Other — Dinner voucher", "AC outage", "USD 120", "Sophia Carter", "Completed"], ["Liam Anderson", "1802", "Other — Spa voucher", "Plumbing issue", "USD 80", "Sophia Carter", "Completed"], ["Ava Thompson", "2501", "Other — Bar credit", "Noise", "USD 40", "Noah B.", "Not completed"], ["Emma Davis", "1608", "Other — Breakfast credit", "Late breakfast", "USD 25", "Sophia Carter", "Completed"]],
  },
  {
    key: "team", title: "Team Performance Report", icon: Users, action: "generate",
    desc: "On-time completion, time taken, delays, reopens, escalations and complaints by department.",
    cols: TEAM_PERF_COLS,
    rows: teamPerfRows(["Housekeeping", "Front Desk", "Room Service", "Engineering", "Concierge", "Guest Services", "Food & Beverage"]),
  },
  {
    key: "satisfaction", title: "Guest Satisfaction Report", icon: Star, action: "generate",
    desc: "Complaints against total tasks by department, with a satisfaction level.",
    cols: SAT_COLS,
    notes: SAT_NOTES,
    rows: satisfactionRows(["Housekeeping", "Front Desk", "Room Service", "Engineering", "Concierge", "Guest Services", "Food & Beverage"]),
  },
  {
    key: "breach", title: "SLA Breach Report", icon: ShieldAlert, action: "generate",
    desc: "Tasks that missed their SLA escalation window, by department.",
    cols: ["Department", "Breaches", "Worst delay", "Top cause"],
    rows: [["Housekeeping", "52", "48 min", "Staffing"], ["Engineering", "24", "1h 05m", "Parts"], ["Room Service", "31", "35 min", "Peak hours"], ["Front Desk", "20", "22 min", "Queue"]],
  },
  {
    key: "response", title: "Response Time Report", icon: Timer, action: "generate",
    desc: "Average and peak response times across departments and channels.",
    cols: ["Channel", "Average", "Peak", "Fastest dept"],
    rows: [["WhatsApp", "2m 10s", "9m 40s", "Front Desk"], ["Phone", "1m 30s", "6m 05s", "Operator"], ["Staff app", "3m 20s", "12m 00s", "Housekeeping"]],
  },
  {
    key: "language", title: "Language & Guest Origin Report", icon: Globe, action: "generate",
    desc: "Guest nationality and preferred communication language distribution.",
    cols: ["Nationality", "Share", "Top language"],
    rows: [["United Kingdom", "28%", "English"], ["United States", "24%", "English"], ["France", "18%", "French"], ["UAE", "16%", "Arabic"], ["India", "8%", "Hindi"]],
  },
];

const AUDIT_REPORT: Report = {
  key: "audit", title: "Audit Trail", icon: ScrollText, action: "view",
  desc: "Escalations, overrides, reassignments and other task changes with who did what and when.",
  cols: ["When", "Who", "Action", "Task", "Detail"],
  rows: [],
};

const LABEL: Record<Action, string> = { view: "View Report", generate: "Generate", download: "Download" };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return iso(d); };
const RANGE_PRESETS: { label: string; from: () => string; to: () => string }[] = [
  { label: "Today", from: () => daysAgo(0), to: () => daysAgo(0) },
  { label: "Last 7 days", from: () => daysAgo(6), to: () => daysAgo(0) },
  { label: "Last 30 days", from: () => daysAgo(29), to: () => daysAgo(0) },
];
const niceDate = (v: string) => new Date(v + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

type Filters = { from: string; to: string; depts: string[] };

/** rows narrowed to the chosen department (only reports that have a department column can be narrowed) */
function filterRows(r: Report, f: Filters): string[][] {
  const di = r.cols.findIndex((c) => /^(department|dept)$/i.test(c));
  if (di < 0) return r.rows;
  return r.rows.filter((row) => f.depts.includes(row[di]));
}

function saveBlob(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function downloadCsv(r: Report, rows: string[][], meta: string[]) {
  const q = (c: string) => `"${c.replace(/"/g, '""')}"`;
  const lines = [[r.title], ...meta.map((m) => [m]), [], r.cols.map((c) => (r.notes?.[c] ? `${c} (${r.notes[c].toLowerCase()})` : c)), ...rows].map((row) => row.map(q).join(","));
  saveBlob(new Blob([lines.join("\n")], { type: "text/csv" }), `${r.key}-report.csv`);
}

const pdfEscape = (s: string) => s.replace(/[^\x20-\x7E]/g, " ").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
const fitPdf = (s: string, width: number, size: number) => {
  const max = Math.max(1, Math.floor(width / (size * 0.5)));
  return s.length > max ? `${s.slice(0, Math.max(1, max - 3))}...` : s;
};

/** one-page-or-more PDF of the same rows the CSV uses, with no extra library */
function downloadPdf(r: Report, rows: string[][], meta: string[]) {
  const wide = r.cols.length >= 7 || !!r.notes;
  const W = wide ? 842 : 595;
  const H = wide ? 595 : 842;
  const M = 40;
  const colW = (W - M * 2) / Math.max(r.cols.length, 1);
  const pages: string[][] = [];
  let cmds: string[] = [];
  let y = H - M;

  const txt = (font: "F1" | "F2", size: number, x: number, yy: number, s: string, color = "0 0 0") => {
    cmds.push("BT", `${color} rg`, `/${font} ${size} Tf`, `1 0 0 1 ${x.toFixed(1)} ${yy.toFixed(1)} Tm`, `(${pdfEscape(s)}) Tj`, "ET");
  };
  const rule = (yy: number) => cmds.push(`0.9 0.9 0.9 RG ${M} ${yy.toFixed(1)} m ${W - M} ${yy.toFixed(1)} l S`);
  const header = (continued: boolean) => {
    txt("F2", 16, M, y - 16, r.title);
    y -= 28;
    if (continued) {
      txt("F1", 9, M, y, "Continued", "0.45 0.45 0.45");
      y -= 16;
    } else {
      for (const line of meta) {
        txt("F1", 10, M, y, line, "0.35 0.35 0.35");
        y -= 14;
      }
      y -= 6;
    }
    r.cols.forEach((c, i) => txt("F2", 8, M + i * colW, y, fitPdf(c, colW - 8, 8)));
    if (r.notes) {
      y -= 10;
      r.cols.forEach((c, i) => r.notes?.[c] && txt("F1", 7, M + i * colW, y, fitPdf(r.notes[c], colW - 8, 7), "0.45 0.45 0.45"));
    }
    y -= 6;
    rule(y);
    y -= 16;
  };
  const nextPage = () => {
    if (cmds.length) pages.push(cmds);
    cmds = [];
    y = H - M;
    header(true);
  };

  header(false);
  if (!rows.length) txt("F1", 10, M, y, "Nothing to report for this filter.", "0.45 0.45 0.45");
  for (const row of rows) {
    if (y < M + 16) nextPage();
    row.forEach((c, i) => txt("F1", 9, M + i * colW, y, fitPdf(String(c), colW - 8, 9)));
    y -= 16;
  }
  pages.push(cmds);

  const streams = pages.map((p) => p.join("\n"));
  const pagesId = 2;
  let id = 5;
  const contentIds = streams.map(() => id++);
  const pageIds = streams.map(() => id++);
  const total = id - 1;
  const bodies: string[] = [];
  bodies[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  bodies[2] = `<< /Type /Pages /Kids [${pageIds.map((n) => `${n} 0 R`).join(" ")}] /Count ${streams.length} >>`;
  bodies[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
  bodies[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>";
  streams.forEach((s, i) => {
    bodies[contentIds[i]] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`;
    bodies[pageIds[i]] = `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Contents ${contentIds[i]} 0 R /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> >>`;
  });

  let out = "%PDF-1.4\n";
  const offsets = [0];
  for (let n = 1; n <= total; n++) {
    offsets[n] = out.length;
    out += `${n} 0 obj\n${bodies[n]}\nendobj\n`;
  }
  const xref = out.length;
  out += `xref\n0 ${total + 1}\n0000000000 65535 f \n`;
  for (let n = 1; n <= total; n++) out += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  out += `trailer\n<< /Size ${total + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  saveBlob(new Blob([out], { type: "application/pdf" }), `${r.key}-report.pdf`);
}

export default function Reports() {
  const { manager, scopeDepts, inScope } = usePersona();
  // hotel-wide reports (guest origin, compensation) stay with the General Manager
  const list = manager ? [...REPORTS.filter((r) => r.key !== "language" && r.key !== "compensation"), AUDIT_REPORT] : REPORTS;
  const scopeLabel = manager ? scopeDepts.join(", ") : "All departments";
  const [active, setActive] = useState<Report | null>(null);
  const deptOptions = manager ? scopeDepts : ["Housekeeping", "Front Desk", "Room Service", "Engineering", "Concierge", "Guest Services", "Food & Beverage"];
  const [filters, setFilters] = useState<Filters>({ from: daysAgo(6), to: daysAgo(0), depts: deptOptions });
  const [applied, setApplied] = useState<Filters>({ from: daysAgo(6), to: daysAgo(0), depts: deptOptions });
  const [toast, setToast] = useState<string | null>(null);
  const [deptOpen, setDeptOpen] = useState(false);
  const allSelected = deptOptions.every((d) => filters.depts.includes(d));
  const labelOf = (f: Filters) => (deptOptions.every((d) => f.depts.includes(d)) ? "All departments" : f.depts.join(", "));
  const deptLabel = labelOf(filters);
  const appliedLabel = labelOf(applied);

  const flash = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 2000);
  };

  const run = (r: Report) => {
    if (r.key === "audit") {
      r = {
        ...r,
        rows: AUDIT.filter((a) => {
          const t = TASKS.find((x) => x.title === a.task);
          return !manager || (t && inScope(t.dept));
        }).map((a) => [a.time, a.who, a.action, a.task, a.detail]),
      };
    }
    if (r.key === "compensation") {
      const logged = TASKS.flatMap((t) =>
        (t.compensation ?? []).map((c) => [t.guest, t.room, c.type, c.reason, money(c.amount, c.currency), c.approvedBy, "Completed"]),
      );
      r = { ...r, rows: [...logged, ...r.rows] };
    }
    const fresh = { from: daysAgo(6), to: daysAgo(0), depts: deptOptions };
    setFilters(fresh);
    setApplied(fresh);
    setDeptOpen(false);
    setActive(r);
  };

  const reportRows = active ? filterRows(active, applied) : [];
  // Team Performance and Guest Satisfaction add a combined row when more than one department is shown
  const totalLabel = manager ? "Your departments" : appliedLabel === "All departments" ? "All departments" : "Selected departments";
  const totalOf = active?.key === "team" ? teamPerfTotal : active?.key === "satisfaction" ? satisfactionTotal : null;
  const exportRows =
    totalOf && reportRows.length > 1 ? [...reportRows, totalOf(totalLabel, reportRows.map((r) => r[0]))] : reportRows;
  const meta = [`Period: ${niceDate(applied.from)} - ${niceDate(applied.to)}`, `Department: ${appliedLabel}`, `Generated for: ${scopeLabel}`];
  const rangeOk = !!filters.from && !!filters.to && filters.from <= filters.to && filters.depts.length > 0;

  return (
    <>
      <Topbar title="Reports" actions={manager ? <ScopePicker /> : undefined} />
      <main className="flex-1 overflow-y-auto bg-page">
        <div className="px-8 pb-8 pt-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((r) => (
              <div key={r.key} className="flex w-full flex-col rounded-card border border-line bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-brand/25 bg-white text-brand">
                  <r.icon className="h-[18px] w-[18px]" />
                </span>
                <h3 className="mb-1 mt-3 font-display text-sm font-semibold text-ink">{r.title}</h3>
                <p className="flex-1 text-xs text-ink-secondary">{r.desc}</p>
                <button onClick={() => run(r)} className="mt-3 flex items-center gap-1 self-start text-xs font-medium text-brand hover:underline">
                  {r.action === "download" ? (
                    <>
                      <Download className="h-[13px] w-[13px]" /> {LABEL[r.action]}
                    </>
                  ) : (
                    <>
                      {LABEL[r.action]} <ArrowRight className="h-[13px] w-[13px]" />
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </main>

      {active && (
        <Overlay onClose={() => setActive(null)} title={active.title} wide extraWide={active.cols.length >= 7}>
          <div className="border-b border-line bg-subtle/40 px-6 py-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-tertiary">Filters</span>
              <div className="flex gap-1.5">
                {RANGE_PRESETS.map((pr) => (
                  <button key={pr.label} onClick={() => setFilters((f) => ({ ...f, from: pr.from(), to: pr.to() }))} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-secondary ring-1 ring-inset ring-line hover:bg-subtle">{pr.label}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-[1fr_1fr_1.3fr_auto] items-end gap-3">
              <Field label="From"><Input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} /></Field>
              <Field label="To"><Input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} /></Field>
              <div className="relative">
                <div className="mb-1.5 text-[13px] font-medium text-ink">Departments</div>
                <button
                  type="button"
                  aria-expanded={deptOpen}
                  onClick={() => setDeptOpen((o) => !o)}
                  className={`flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-[13px] ${deptOpen ? "border-brand" : "border-line"}`}
                >
                  <span className="min-w-0 flex-1 truncate text-ink">{filters.depts.length ? deptLabel : <span className="text-ink-tertiary">Select departments</span>}</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-ink-tertiary transition-transform ${deptOpen ? "rotate-180" : ""}`} />
                </button>
                {deptOpen && (
                  <div className="absolute left-0 right-0 top-full z-20 mt-1.5 max-h-56 overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-lg">
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-semibold text-ink hover:bg-subtle">
                      <input type="checkbox" className="h-4 w-4 accent-brand" checked={allSelected} onChange={(e) => setFilters((f) => ({ ...f, depts: e.target.checked ? deptOptions : [] }))} />
                      All departments
                    </label>
                    <div className="my-1 border-t border-line/70" />
                    {deptOptions.map((d) => (
                      <label key={d} className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[13px] text-ink hover:bg-subtle">
                        <input type="checkbox" className="h-4 w-4 accent-brand" checked={filters.depts.includes(d)} onChange={(e) => setFilters((f) => ({ ...f, depts: e.target.checked ? [...f.depts, d] : f.depts.filter((x) => x !== d) }))} />
                        {d}
                      </label>
                    ))}
                  </div>
                )}
              </div>
              <Button onClick={() => { setApplied(filters); setDeptOpen(false); }} disabled={!rangeOk} className="disabled:opacity-40">Apply filter</Button>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-secondary">
              <span><span className="text-ink-tertiary">Period</span> {niceDate(applied.from)} – {niceDate(applied.to)}</span>
              <span><span className="text-ink-tertiary">{applied.depts.length === 1 ? "Department" : "Departments"}</span> {appliedLabel}</span>
              <span className="text-ink-tertiary">{reportRows.length} {reportRows.length === 1 ? "row" : "rows"}</span>
            </div>
            <div className="overflow-x-auto">
              <ReportTable r={{ ...active, rows: exportRows }} totalRow={exportRows.length > reportRows.length} />
            </div>
            {!reportRows.length && <p className="pt-4 text-center text-[13px] text-ink-tertiary">Nothing to report for this filter.</p>}
          </div>
          <div className="flex justify-end gap-2 border-t border-line px-6 py-3.5">
            <Button variant="outline" onClick={() => { downloadPdf(active, exportRows, meta); flash("PDF downloaded"); }}>
              <Download className="h-4 w-4" /> PDF
            </Button>
            <Button onClick={() => { downloadCsv(active, exportRows, meta); flash("CSV downloaded"); }}>
              <Download className="h-4 w-4" /> CSV
            </Button>
          </div>
        </Overlay>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center">
          <span className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white shadow-lg">{toast}</span>
        </div>
      )}
    </>
  );
}

function ReportTable({ r, totalRow }: { r: Report; totalRow?: boolean }) {
  return (
    <div className="overflow-hidden rounded-[20px] border border-line/40 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.05)]">
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="bg-[#F4F4F5] text-[12px] uppercase tracking-wide text-[#6B7280]">
            {r.cols.map((c) => (
              <th key={c} className="py-3.5 pl-6 align-top font-medium">
                {c}
                {r.notes?.[c] && <span className="mt-0.5 block text-[10px] font-normal normal-case tracking-normal text-ink-tertiary">{r.notes[c]}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {r.rows.map((row, i) => (
            <tr key={i} className={`border-b border-line/50 last:border-0 ${totalRow && i === r.rows.length - 1 ? "bg-subtle/60 font-semibold" : ""}`}>
              {row.map((c, j) => (
                <td key={j} className={`py-3.5 pl-6 pr-3 ${r.cols.length >= 7 && !r.wrap ? "whitespace-nowrap" : r.wrap && ["Amount", "Status"].includes(r.cols[j]) ? "whitespace-nowrap" : ""}`}>
                  {r.cols[j] === "Status" ? (
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${c === "Completed" ? "bg-green-50 text-green-700" : c === "In progress" ? "bg-blue-50 text-blue-700" : "bg-amber-50 text-amber-700"}`}>{c}</span>
                  ) : r.cols[j] === "Satisfaction" && c !== "-" ? (
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-[12px] font-medium ${c === "High" ? "bg-green-50 text-green-700" : c === "Average" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-600"}`}>{c}</span>
                  ) : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Overlay({ title, onClose, wide, extraWide, children }: { title: string; onClose: () => void; wide?: boolean; extraWide?: boolean; children: React.ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${extraWide ? "max-w-[1040px]" : wide ? "max-w-[880px]" : "max-w-[600px]"}`}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-ink-tertiary hover:bg-subtle hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
