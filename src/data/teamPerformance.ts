/**
 * Team Performance Report: department level only, no individual staff figures.
 * Every figure is worked out from what is already recorded on tasks and guest conversations.
 */
export const TEAM_PERF_COLS = ["Department", "On-time completion %", "Avg completion time", "Avg delay", "Task reopened %", "Task escalation %", "Complaint %"];

type Raw = {
  tasks: number;
  completed: number;
  /** completed after the SLA time */
  late: number;
  /** average minutes from created to completed */
  completionMin: number;
  /** average minutes past the SLA time, late completed tasks only */
  delayMin: number;
  reopened: number;
  escalated: number;
  /** guest conversations that raised a task for this department */
  conversations: number;
  complaints: number;
};

// sample data, task counts match the Task Report
const RAW: Record<string, Raw> = {
  Housekeeping: { tasks: 1281, completed: 1204, late: 52, completionMin: 27, delayMin: 14, reopened: 31, escalated: 48, conversations: 610, complaints: 24 },
  "Front Desk": { tasks: 691, completed: 655, late: 20, completionMin: 11, delayMin: 8, reopened: 9, escalated: 17, conversations: 402, complaints: 14 },
  "Room Service": { tasks: 802, completed: 760, late: 31, completionMin: 32, delayMin: 11, reopened: 14, escalated: 26, conversations: 455, complaints: 12 },
  Engineering: { tasks: 426, completed: 390, late: 24, completionMin: 46, delayMin: 23, reopened: 19, escalated: 30, conversations: 244, complaints: 33 },
  Concierge: { tasks: 477, completed: 458, late: 12, completionMin: 21, delayMin: 9, reopened: 6, escalated: 10, conversations: 290, complaints: 5 },
  "Guest Services": { tasks: 590, completed: 549, late: 24, completionMin: 24, delayMin: 12, reopened: 13, escalated: 22, conversations: 338, complaints: 27 },
  "Food & Beverage": { tasks: 686, completed: 631, late: 31, completionMin: 36, delayMin: 15, reopened: 17, escalated: 27, conversations: 374, complaints: 16 },
};

const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "-");
const mins = (m: number) => {
  const r = Math.round(m);
  return r >= 60 ? `${Math.floor(r / 60)}h ${r % 60}m` : `${r} min`;
};

const toRow = (label: string, r: Raw) => [
  label,
  pct(r.completed - r.late, r.completed),
  mins(r.completionMin),
  mins(r.delayMin),
  pct(r.reopened, r.tasks),
  pct(r.escalated, r.tasks),
  pct(r.complaints, r.conversations),
];

export const deptRaw = (d: string): Raw | undefined => RAW[d];

/** one row for each of the given departments that has data */
export const teamPerfRows = (depts: string[]) => depts.filter((d) => RAW[d]).map((d) => toRow(d, RAW[d]));

/** combined row for the given departments, averages weighted by how many tasks they cover */
export function teamPerfTotal(label: string, depts: string[]) {
  const list = depts.filter((d) => RAW[d]).map((d) => RAW[d]);
  const sum = (f: (r: Raw) => number) => list.reduce((a, r) => a + f(r), 0);
  return toRow(label, {
    tasks: sum((r) => r.tasks),
    completed: sum((r) => r.completed),
    late: sum((r) => r.late),
    completionMin: sum((r) => r.completionMin * r.completed) / (sum((r) => r.completed) || 1),
    delayMin: sum((r) => r.delayMin * r.late) / (sum((r) => r.late) || 1),
    reopened: sum((r) => r.reopened),
    escalated: sum((r) => r.escalated),
    conversations: sum((r) => r.conversations),
    complaints: sum((r) => r.complaints),
  });
}
