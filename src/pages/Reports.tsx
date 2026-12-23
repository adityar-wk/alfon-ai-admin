import { useEffect, useState } from "react";
import { downloadPdf, saveBlob } from "../components/exportFiles";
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
import { TEAM_PERF_COLS, TEAM_PERF_WIDTHS, teamPerfRows, teamPerfTotal } from "../data/teamPerformance";
import { GUEST_ACTION_COLS, GUEST_ACTION_WIDTHS, guestActionReportData } from "../data/guestActionReport";
import { PRE_ARRIVAL_COLS, PRE_ARRIVAL_WIDTHS, preArrivalReportData } from "../data/preArrivalReport";
import { LANGUAGE_COLS, LANGUAGE_WIDTHS, NATIONALITY_COLS, NATIONALITY_WIDTHS, languageRows, nationalityRows } from "../data/languageOrigin";
import { RESPONSE_DEPT_COLS, RESPONSE_DEPT_WIDTHS, RESPONSE_CHANNEL_COLS, RESPONSE_CHANNEL_WIDTHS, responseDeptRows, responseChannelRows } from "../data/responseTime";
import { SLA_BREACH_COLS, SLA_BREACH_WIDTHS, slaBreachReportData } from "../data/slaBreachReport";
import { GUEST_SATISFACTION_COLS, GUEST_SATISFACTION_WIDTHS, guestSatisfactionData } from "../data/guestSatisfaction";
import { useCompensationSettings } from "../data/compensation";
import { COMPENSATION_REPORT_WIDTHS, compensationReportCols, compensationReportData } from "../data/compensationReport";
import { TASK_REPORT_COLS, TASK_REPORT_WIDTHS, taskReportData } from "../data/taskReport";
import { complaintReportCols, COMPLAINT_REPORT_MULTILINE, COMPLAINT_REPORT_WIDTHS, complaintReportData } from "../data/complaintReport";
import { appNow } from "../appToday";

type Action = "view" | "generate" | "download";

/** rows shown on screen for the reports that follow the client's column lists; the PDF and CSV hold the complete list */
const PREVIEW_ROWS = 4;

/** the hotel's 12 departments (Annexure A 9.1), named the way tasks and the persona scopes name them */
const ALL_DEPTS = ["Housekeeping", "Front Desk", "Room Service", "Engineering", "Concierge", "Guest Services", "Food & Beverage", "Laundry", "Security", "IT", "Operator", "Reservations"];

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
  /** keep every cell on one line so a wide table stays tidy */
  nowrap?: boolean;
  /** columns that hold several lines in one cell (kept as written); they wrap inside a set width and the rest of the row lines up to the top */
  multiline?: string[];
  /** show only this many rows on screen; PDF and CSV always hold the complete list */
  preview?: number;
  /** relative column widths for the PDF */
  widths?: number[];
  /** the report has no department column, so the department filter is hidden (a manager still only gets their own departments' rows) */
  noDeptFilter?: boolean;
  /** heading above the table, for a report that has two tables */
  sectionTitle?: string;
  /** a second table shown and downloaded under the first; it is worked out from the departments left after filtering */
  second?: { title: string; cols: string[]; widths?: number[]; build: (depts: string[]) => string[][]; /** rows shown on screen; the downloads hold all of them */ preview?: number };
  /** ISO date of each row, so the date filter can narrow the rows */
  dates?: string[];
  /** where a row spans a date range (a reservation), the ISO end date of each row; the row stays when its range overlaps the chosen period */
  ends?: string[];
  /** department of each row, for reports that do not show a Department column but still follow the department filter */
  depts?: string[];
};

const REPORTS: Report[] = [
  {
    key: "action", title: "Guest Action Report", icon: Bell, action: "generate",
    desc: "Anticipated needs ALFON suggested for guests, with where they came from, the department, status and who marked them.",
    cols: GUEST_ACTION_COLS, widths: GUEST_ACTION_WIDTHS, wrap: true, preview: PREVIEW_ROWS,
    rows: [], // one row per anticipated need, built when the report opens
  },
  {
    key: "prearrival", title: "Pre-Arrival Preference Report", icon: ClipboardCheck, action: "download",
    desc: "Arriving guests with their origin, language, dietary needs, minibar, room set-up and special requests.",
    cols: PRE_ARRIVAL_COLS, widths: PRE_ARRIVAL_WIDTHS, wrap: true, noDeptFilter: true, preview: PREVIEW_ROWS,
    rows: [], // one row per arriving guest, built when the report opens
  },
  {
    key: "task", title: "Task Report", icon: ListChecks, action: "generate",
    desc: "Every task with its room, guest, department, who logged and owns it, status, SLA status and completion time.",
    cols: TASK_REPORT_COLS, widths: TASK_REPORT_WIDTHS, nowrap: true, preview: PREVIEW_ROWS,
    rows: [], // one row per task, built when the report opens
  },
  {
    key: "complaint", title: "Complaint Report", icon: AlertTriangle, action: "generate",
    desc: "Every guest complaint with its detail, the notes logged on it, who completed it, when, and any compensation given.",
    cols: complaintReportCols("USD"), widths: COMPLAINT_REPORT_WIDTHS, nowrap: true, multiline: COMPLAINT_REPORT_MULTILINE, preview: PREVIEW_ROWS,
    rows: [], // one row per complaint, built when the report opens
  },
  {
    key: "compensation", title: "Compensation Report", icon: DollarSign, action: "generate",
    desc: "Compensation given to guests on complaints, with the complaint, type, amount and who approved it.",
    cols: compensationReportCols("USD"), widths: COMPENSATION_REPORT_WIDTHS, nowrap: true, preview: PREVIEW_ROWS,
    rows: [], // built when the report opens: compensation logged on tasks, then earlier entries
  },
  {
    key: "team", title: "Team Performance Report", icon: Users, action: "generate",
    desc: "Task volume, SLA compliance, average resolution time, complaints and compensation by department.",
    cols: TEAM_PERF_COLS, widths: TEAM_PERF_WIDTHS, preview: PREVIEW_ROWS,
    rows: teamPerfRows(ALL_DEPTS),
  },
  {
    key: "satisfaction", title: "Guest Satisfaction Report", icon: Star, action: "generate",
    desc: "Sentiment signals picked up from guest chats, with the guest, room and reservation dates.",
    cols: GUEST_SATISFACTION_COLS, widths: GUEST_SATISFACTION_WIDTHS, noDeptFilter: true, preview: PREVIEW_ROWS,
    rows: [], // one row per sentiment signal, built when the report opens
  },
  {
    key: "breach", title: "SLA Breach Report", icon: ShieldAlert, action: "generate",
    desc: "Guest tasks that went past their SLA time, with when they were created, the target, completion time and how late they were.",
    cols: SLA_BREACH_COLS, widths: SLA_BREACH_WIDTHS, preview: PREVIEW_ROWS,
    rows: [], // built when the report opens
  },
  {
    key: "response", title: "Response Time Report", icon: Timer, action: "generate",
    desc: "How fast tasks are accepted and finished, by department and by channel.",
    sectionTitle: "By Department", cols: RESPONSE_DEPT_COLS, widths: RESPONSE_DEPT_WIDTHS, preview: PREVIEW_ROWS,
    rows: [], // built when the report opens
    second: { title: "By Channel", cols: RESPONSE_CHANNEL_COLS, widths: RESPONSE_CHANNEL_WIDTHS, build: responseChannelRows },
  },
  {
    key: "language", title: "Language & Guest Origin Report", icon: Globe, action: "generate",
    desc: "The languages guests chat in, and where guests come from, with their top language and request.",
    sectionTitle: "Communication Language", cols: LANGUAGE_COLS, widths: LANGUAGE_WIDTHS, preview: PREVIEW_ROWS, noDeptFilter: true,
    rows: [], // built when the report opens
    second: { title: "Guest Nationality", cols: NATIONALITY_COLS, widths: NATIONALITY_WIDTHS, build: nationalityRows, preview: PREVIEW_ROWS },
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
const daysAgo = (n: number) => { const d = appNow(); d.setDate(d.getDate() - n); return iso(d); };
const RANGE_PRESETS: { label: string; from: () => string; to: () => string }[] = [
  { label: "Today", from: () => daysAgo(0), to: () => daysAgo(0) },
  { label: "Last 7 days", from: () => daysAgo(6), to: () => daysAgo(0) },
  { label: "Last 30 days", from: () => daysAgo(29), to: () => daysAgo(0) },
];
const niceDate = (v: string) => new Date(v + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

type Filters = { from: string; to: string; depts: string[] };

/** rows narrowed to the chosen department (only reports that have a department column can be narrowed) and, where rows carry a date, to the chosen period */
function filterRows(r: Report, f: Filters): string[][] {
  const di = r.cols.findIndex((c) => /^(department|dept)$/i.test(c));
  const inRange = (i: number) => !r.dates || (r.ends ? r.dates[i] <= f.to && r.ends[i] >= f.from : r.dates[i] >= f.from && r.dates[i] <= f.to);
  const deptOk = (row: string[], i: number) => (di >= 0 ? f.depts.includes(row[di]) : r.depts ? f.depts.includes(r.depts[i]) : true);
  if (di < 0 && !r.dates && !r.depts) return r.rows;
  return r.rows.filter((row, i) => deptOk(row, i) && inRange(i));
}

function downloadCsv(r: Report, rows: string[][], meta: string[], second?: { title: string; cols: string[]; rows: string[][] }) {
  const q = (c: string) => `"${c.replace(/"/g, '""')}"`;
  const lines = [
    [r.title], ...meta.map((m) => [m]), [],
    ...(r.sectionTitle ? [[r.sectionTitle]] : []),
    r.cols.map((c) => (r.notes?.[c] ? `${c} (${r.notes[c].toLowerCase()})` : c)), ...rows,
    ...(second ? [[], [second.title], second.cols, ...second.rows] : []),
  ].map((row) => row.map(q).join(","));
  saveBlob(new Blob([lines.join("\n")], { type: "text/csv" }), `${r.key}-report.csv`);
}

export default function Reports() {
  const { manager, scopeDepts, inScope } = usePersona();
  const { currency: hotelCurrency } = useCompensationSettings();
  // hotel-wide reports (guest origin, compensation) stay with the General Manager
  const list = manager ? [...REPORTS.filter((r) => r.key !== "language" && r.key !== "compensation"), AUDIT_REPORT] : REPORTS;
  const scopeLabel = manager ? scopeDepts.join(", ") : "All departments";
  const [active, setActive] = useState<Report | null>(null);
  // for a report with two tables: 0 shows the first, 1 shows the second
  const [view, setView] = useState(0);
  const deptOptions = manager ? scopeDepts : ALL_DEPTS;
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
    if (r.key === "task") r = { ...r, ...taskReportData() };
    if (r.key === "breach") r = { ...r, ...slaBreachReportData() };
    if (r.key === "action") r = { ...r, ...guestActionReportData() };
    if (r.key === "prearrival") r = { ...r, ...preArrivalReportData() };
    if (r.key === "language") r = { ...r, rows: languageRows() };
    if (r.key === "response") r = { ...r, rows: responseDeptRows(ALL_DEPTS) };
    if (r.key === "complaint") r = { ...r, ...complaintReportData(hotelCurrency) };
    if (r.key === "satisfaction") r = { ...r, ...guestSatisfactionData() };
    if (r.key === "compensation") {
      const logged = TASKS.flatMap((t) =>
        (t.compensation ?? []).map((c) => ({ guest: t.guest, room: t.room, complaint: t.title, type: c.type, amount: c.amount, currency: c.currency, approvedBy: c.approvedBy })),
      );
      r = { ...r, ...compensationReportData(hotelCurrency, logged) };
    }
    const fresh = { from: daysAgo(6), to: daysAgo(0), depts: deptOptions };
    setFilters(fresh);
    setApplied(fresh);
    setDeptOpen(false);
    setView(0);
    setActive(r);
  };

  const reportRows = active ? filterRows(active, applied) : [];
  // Team Performance adds a combined row when more than one department is shown
  const totalLabel = manager ? "Your departments" : appliedLabel === "All departments" ? "All departments" : "Selected departments";
  const totalOf = active?.key === "team" ? teamPerfTotal : null;
  const exportRows =
    totalOf && reportRows.length > 1 ? [...reportRows, totalOf(totalLabel, reportRows.map((r) => r[0]))] : reportRows;
  // a report with a preview limit shows only its first rows on screen; the downloads hold all of them
  const limited = !!active?.preview && reportRows.length > active.preview;
  const shownRows = limited ? reportRows.slice(0, active!.preview) : exportRows;
  // a report with a second table: worked out from the departments still shown after filtering
  const secondRows = active?.second && reportRows.length ? active.second.build(reportRows.map((r) => r[0])) : null;
  const secondExport = active?.second && secondRows ? { title: active.second.title, cols: active.second.cols, widths: active.second.widths, rows: secondRows } : undefined;
  const onSecond = !!active?.second && view === 1;
  const secondLimit = active?.second?.preview;
  const secondLimited = !!secondRows && !!secondLimit && secondRows.length > secondLimit;
  const secondShown = secondRows && secondLimited ? secondRows.slice(0, secondLimit) : secondRows;
  const noDept = !!active?.noDeptFilter;
  const meta = [`Period: ${niceDate(applied.from)} - ${niceDate(applied.to)}`, ...(noDept ? [] : [`Department: ${appliedLabel}`]), `Generated for: ${scopeLabel}`];
  const rangeOk = !!filters.from && !!filters.to && filters.from <= filters.to && (noDept || filters.depts.length > 0);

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
        <Overlay
          onClose={() => setActive(null)}
          title={active.title}
          wide
          extraWide={active.cols.length >= 7}
          huge={active.cols.length >= 9 || !!active.nowrap}
          footer={
            // stays at the bottom of the window while the report scrolls, so the downloads are always in view
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line bg-white px-6 py-3">
              <p className="min-w-0 text-[13px] text-ink-secondary">
                {!onSecond && limited && `Showing ${shownRows.length} of ${reportRows.length} rows. Download the PDF or CSV to see the complete list.`}
                {onSecond && secondLimited && secondRows && secondShown && `Showing ${secondShown.length} of ${secondRows.length} rows. Download the PDF or CSV to see the complete list.`}
              </p>
              <div className="ml-auto flex gap-2">
                <Button variant="outline" onClick={() => { downloadPdf(active, exportRows, meta, secondExport); flash("PDF downloaded"); }}>
                  <Download className="h-4 w-4" /> PDF
                </Button>
                <Button onClick={() => { downloadCsv(active, exportRows, meta, secondExport); flash("CSV downloaded"); }}>
                  <Download className="h-4 w-4" /> CSV
                </Button>
              </div>
            </div>
          }
        >
          {active.second && (
            <div role="tablist" className="flex flex-wrap gap-2 border-b border-line px-6 py-3.5">
              {[active.sectionTitle ?? "Table 1", active.second.title].map((label, i) => (
                <button
                  key={label}
                  role="tab"
                  aria-selected={view === i}
                  onClick={() => setView(i)}
                  className={`rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors ${view === i ? "bg-brand text-white" : "bg-white text-ink-secondary ring-1 ring-inset ring-line hover:bg-subtle"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div className="border-b border-line bg-subtle/40 px-6 py-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-tertiary">Filters</span>
              <div className="flex gap-1.5">
                {RANGE_PRESETS.map((pr) => (
                  <button key={pr.label} onClick={() => setFilters((f) => ({ ...f, from: pr.from(), to: pr.to() }))} className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink-secondary ring-1 ring-inset ring-line hover:bg-subtle">{pr.label}</button>
                ))}
              </div>
            </div>
            <div className={`grid grid-cols-2 items-end gap-3 ${noDept ? "md:grid-cols-[1fr_1fr_auto]" : "md:grid-cols-[1fr_1fr_1.3fr_auto]"}`}>
              <Field label="From"><Input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} /></Field>
              <Field label="To"><Input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} /></Field>
              {!noDept && (
              <div className="relative col-span-2 md:col-span-1">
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
              )}
              <Button onClick={() => { setApplied(filters); setDeptOpen(false); }} disabled={!rangeOk} className={`disabled:opacity-40 md:col-span-1 ${noDept ? "" : "col-span-2"}`}>Apply filter</Button>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-ink-secondary">
              <span><span className="text-ink-tertiary">Period</span> {niceDate(applied.from)} – {niceDate(applied.to)}</span>
              {!noDept && <span><span className="text-ink-tertiary">{applied.depts.length === 1 ? "Department" : "Departments"}</span> {appliedLabel}</span>}
              <span className="text-ink-tertiary">{onSecond ? secondRows?.length ?? 0 : reportRows.length} {(onSecond ? secondRows?.length ?? 0 : reportRows.length) === 1 ? "row" : "rows"}</span>
            </div>
            {!onSecond && (
            <div className="overflow-x-auto">
              <ReportTable r={{ ...active, rows: shownRows }} totalRow={!limited && exportRows.length > reportRows.length} />
            </div>
            )}
            {active.second && secondRows && onSecond && (
              <div>
                <div className="overflow-x-auto">
                  <ReportTable r={{ key: active.key, title: active.second.title, icon: active.icon, desc: "", action: active.action, cols: active.second.cols, rows: secondShown ?? secondRows }} />
                </div>
              </div>
            )}
            {!reportRows.length && <p className="pt-4 text-center text-[13px] text-ink-tertiary">Nothing to report for this filter.</p>}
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

// pill colours for the Status column; anything not listed (Open, Pending, Not completed) stays amber
const STATUS_PILL: Record<string, string> = {
  completed: "bg-green-50 text-green-700",
  "in progress": "bg-blue-50 text-blue-700",
  void: "bg-gray-100 text-gray-500",
  done: "bg-green-50 text-green-700",
  "not needed": "bg-gray-100 text-gray-500",
};
const SENTIMENT_PILL: Record<string, string> = {
  Positive: "bg-green-50 text-green-700",
  Neutral: "bg-gray-100 text-gray-600",
  Negative: "bg-red-50 text-red-600",
};
const SLA_PILL: Record<string, string> = {
  "SLA Met": "bg-green-50 text-green-700",
  "Within SLA": "bg-blue-50 text-blue-700",
  "SLA At Risk": "bg-amber-50 text-amber-700",
  "SLA Breached": "bg-red-50 text-red-600",
};

/** short columns that never wrap in a report that fits the screen */
const FIT_NOWRAP = ["Date", "Time", "Room No", "Amount"];

function ReportTable({ r, totalRow }: { r: Report; totalRow?: boolean }) {
  // a report with multi-line columns fits the screen: only short columns stay on one line, the others wrap (the wrapper still scrolls on a tablet or phone)
  const fit = !!r.multiline;
  const dense = r.cols.length >= 10 || !!r.nowrap; // wide tables: smaller text and tighter spacing so the table stays tidy
  // the wrapper below scrolls sideways when the screen is narrower than the table (tablet, mobile)
  return (
    <div className="overflow-x-auto rounded-[20px] border border-line/40 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.05)]">
      <table className={`w-full text-left ${dense ? "text-[12.5px]" : "text-[13px]"}`}>
        <thead>
          <tr className={`bg-[#F4F4F5] uppercase tracking-wide text-[#6B7280] ${dense ? "text-[11px]" : "text-[12px]"}`}>
            {r.cols.map((c) => (
              <th key={c} className={`align-top font-medium ${fit ? "py-3 pl-3 pr-1.5" : dense ? "whitespace-nowrap py-3 pl-4 pr-2" : "py-3.5 pl-6"}`}>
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
                <td key={j} className={`${fit ? "py-3 pl-3 pr-1.5 align-top" : dense ? "py-3 pl-4 pr-2" : "py-3.5 pl-6 pr-3"} ${fit ? (r.multiline!.includes(r.cols[j]) ? "min-w-[200px] whitespace-pre-line" : FIT_NOWRAP.some((n) => r.cols[j].startsWith(n)) ? "whitespace-nowrap" : "") : r.nowrap || r.cols[j] === "Department" || r.cols[j] === "Reservation" || (r.cols.length >= 7 && !r.wrap) ? "whitespace-nowrap" : r.wrap && ["Amount", "Status", "Date", "Time", "Room No", "SLA Status", "Completion Time", "Arrival", "Room", "Nights", "Generated At", "Marked By"].includes(r.cols[j]) ? "whitespace-nowrap" : ""}`}>
                  {r.cols[j] === "Status" ? (
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${STATUS_PILL[c.toLowerCase()] ?? "bg-amber-50 text-amber-700"}`}>{c}</span>
                  ) : r.cols[j] === "SLA Status" && SLA_PILL[c] ? (
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${SLA_PILL[c]}`}>{c}</span>
                  ) : r.cols[j] === "Assigned To" && c === "Unassigned" ? (
                    <span className="text-ink-tertiary">{c}</span>
                  ) : r.cols[j] === "Sentiment Signal" && SENTIMENT_PILL[c] ? (
                    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium ${SENTIMENT_PILL[c]}`}>{c}</span>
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

function Overlay({ title, onClose, wide, extraWide, huge, footer, children }: { title: string; onClose: () => void; wide?: boolean; extraWide?: boolean; huge?: boolean; /** pinned under the scrolling content */ footer?: React.ReactNode; children: React.ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" className={`flex max-h-[90vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${huge ? "max-w-[1360px]" : extraWide ? "max-w-[1040px]" : wide ? "max-w-[880px]" : "max-w-[600px]"}`}>
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[16px] font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-ink-tertiary hover:bg-subtle hover:text-ink">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer}
      </div>
    </div>
  );
}
