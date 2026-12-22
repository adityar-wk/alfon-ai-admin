/**
 * Team Performance Report: department level only, no individual staff figures.
 * Every figure is worked out from what is already recorded on tasks.
 *
 * Task Volume          tasks created for the department in the period (void tasks left out)
 * SLA Compliance %     guest tasks finished within their SLA time, out of guest tasks whose SLA deadline fell in the
 *                      period; a task finished late or still open past its deadline counts as a miss, internal tasks are left out
 * Avg Resolution Time  average time from creation to Completed, completed tasks only
 * Complaint Volume     complaint tasks created for the department
 * Compensation Volume  compensation entries logged on the department's complaint tasks (a count, not an amount)
 */
export const TEAM_PERF_COLS = ["Department", "Task Volume", "SLA Compliance %", "Avg Resolution Time", "Complaint Volume", "Compensation Volume"];

/** relative column widths for the PDF */
export const TEAM_PERF_WIDTHS = [1.5, 1, 1.1, 1.2, 1.1, 1.3];

type Raw = {
  tasks: number;
  completed: number;
  /** completed after the SLA time */
  late: number;
  /** still open and past the SLA deadline */
  overdueOpen: number;
  /** average minutes from created to completed */
  completionMin: number;
  complaints: number;
  /** compensation entries logged on this department's complaint tasks */
  compensations: number;
};

// sample data for the hotel's 12 departments
const RAW: Record<string, Raw> = {
  Housekeeping: { tasks: 1281, completed: 1204, late: 52, overdueOpen: 6, completionMin: 27, complaints: 24, compensations: 11 },
  "Front Desk": { tasks: 691, completed: 655, late: 20, overdueOpen: 3, completionMin: 11, complaints: 14, compensations: 3 },
  "Room Service": { tasks: 802, completed: 760, late: 31, overdueOpen: 4, completionMin: 32, complaints: 12, compensations: 6 },
  Engineering: { tasks: 426, completed: 390, late: 24, overdueOpen: 5, completionMin: 46, complaints: 33, compensations: 9 },
  Concierge: { tasks: 477, completed: 458, late: 12, overdueOpen: 1, completionMin: 21, complaints: 5, compensations: 2 },
  "Guest Services": { tasks: 590, completed: 549, late: 24, overdueOpen: 3, completionMin: 24, complaints: 27, compensations: 8 },
  "Food & Beverage": { tasks: 686, completed: 631, late: 31, overdueOpen: 4, completionMin: 36, complaints: 16, compensations: 5 },
  Laundry: { tasks: 312, completed: 298, late: 9, overdueOpen: 1, completionMin: 58, complaints: 6, compensations: 2 },
  Security: { tasks: 148, completed: 145, late: 3, overdueOpen: 0, completionMin: 9, complaints: 4, compensations: 1 },
  IT: { tasks: 205, completed: 194, late: 7, overdueOpen: 2, completionMin: 34, complaints: 3, compensations: 0 },
  Operator: { tasks: 264, completed: 262, late: 4, overdueOpen: 0, completionMin: 3, complaints: 2, compensations: 0 },
  Reservations: { tasks: 233, completed: 221, late: 6, overdueOpen: 1, completionMin: 15, complaints: 4, compensations: 1 },
};

/** the raw sample figures of one department (also used by the Response Time Report) */
export const deptRaw = (d: string): Raw | undefined => RAW[d];

const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "-");
const mins = (m: number) => {
  const r = Math.round(m);
  return r >= 60 ? `${Math.floor(r / 60)}h ${r % 60}m` : `${r} min`;
};
const count = (n: number) => n.toLocaleString("en-US");

const toRow = (label: string, r: Raw) => [
  label,
  count(r.tasks),
  pct(r.completed - r.late, r.completed + r.overdueOpen),
  r.completed ? mins(r.completionMin) : "-",
  count(r.complaints),
  count(r.compensations),
];

/** one row for each of the given departments that has data */
export const teamPerfRows = (depts: string[]) => depts.filter((d) => RAW[d]).map((d) => toRow(d, RAW[d]));

/** combined row for the given departments, the average resolution time weighted by completed tasks */
export function teamPerfTotal(label: string, depts: string[]) {
  const list = depts.filter((d) => RAW[d]).map((d) => RAW[d]);
  const sum = (f: (r: Raw) => number) => list.reduce((a, r) => a + f(r), 0);
  return toRow(label, {
    tasks: sum((r) => r.tasks),
    completed: sum((r) => r.completed),
    late: sum((r) => r.late),
    overdueOpen: sum((r) => r.overdueOpen),
    completionMin: sum((r) => r.completionMin * r.completed) / (sum((r) => r.completed) || 1),
    complaints: sum((r) => r.complaints),
    compensations: sum((r) => r.compensations),
  });
}
