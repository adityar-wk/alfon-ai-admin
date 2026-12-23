/**
 * Hotel-wide activity log for the Hotel Admin: who did what, when.
 * Mock entries are generated once, counting back from the moment the app loads, so date filters always have data.
 */

import { APP_TODAY } from "../appToday";

export const LOG_ACTIONS = ["Created", "Updated", "Assigned", "Completed", "Escalated", "Cancelled", "Removed"] as const;
export type LogAction = (typeof LOG_ACTIONS)[number];

export type LogEntry = { id: number; at: Date; staff: string; action: LogAction; record: string };

const STAFF = ["Sophia Carter", "Daniel Reyes", "Sarah Ali", "James Wilson", "Maria Lopez", "Lisa Morgan", "David Kim", "Chen Li", "Front Desk 2", "Alfon AI"];
const ROOMS = [1608, 1204, 905, 1401, 1103, 501, 812, 1502, 704, 1202];
const GUESTS = ["Emma Davis", "Liam Anderson", "Olivia Turner", "Ananya Kapoor", "Patel family", "Sarah Chen", "Michael Johnson", "David Williams"];
const SERVICES = ["Extra towels", "Room cleaning", "AC / heating", "In-room dining", "Late checkout", "Airport transfer", "Minibar refill", "Plumbing"];
const DEPTS = ["Housekeeping", "Engineering", "Front Desk", "Room Service", "Concierge"];
const COMP = ["Chocolate Cake", "Fruit Platter", "Prosecco", "Champagne", "Room Upgrade"];

// deterministic pseudo-random numbers so the log looks the same on every load
let seed = 20261209;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rand() * xs.length)];

type Template = { action: LogAction; staff?: string; record: (task: number) => string };
const TEMPLATES: Template[] = [
  { action: "Created", record: (t) => `Created task T-${t} "${pick(SERVICES)}" for room ${pick(ROOMS)}` },
  { action: "Assigned", record: (t) => `Assigned task T-${t} to ${pick(["Lisa Morgan", "Fatima Khan", "David Kim", "Ravi Shankar", "Ali Hassan"])}` },
  { action: "Completed", record: (t) => `Completed task T-${t} in room ${pick(ROOMS)}` },
  { action: "Escalated", staff: "Alfon AI", record: (t) => `Escalated task T-${t} to ${pick(["the department manager", "the General Manager"])} after the SLA ran out` },
  { action: "Updated", record: () => `Changed room ${pick(ROOMS)} status to ${pick(["Clean & Ready", "In Progress", "Needs Inspection", "Out of Service"])}` },
  { action: "Created", record: () => `Added guest profile for ${pick(GUESTS)}` },
  { action: "Updated", record: () => `Updated preferences for ${pick(GUESTS)}` },
  { action: "Created", record: (t) => `Logged compensation "${pick(COMP)}" on task T-${t}` },
  { action: "Cancelled", record: (t) => `Cancelled task T-${t} (duplicate request)` },
  { action: "Updated", staff: "Sophia Carter", record: () => `Changed the SLA for ${pick(DEPTS)} to ${pick([10, 15, 20, 30])} minutes` },
  { action: "Removed", staff: "Sophia Carter", record: () => `Removed compensation type "${pick(["Date Box", "Prosecco", "Fruit Platter"])}"` },
  { action: "Created", staff: "Sophia Carter", record: () => `Invited ${pick(["Meera Pillai", "Arjun Mehta", "Priya Sharma"])} to the team` },
  { action: "Updated", record: () => `Moved ${pick(GUESTS)} from room ${pick(ROOMS)} to room ${pick(ROOMS)}` },
];

function build(count: number): LogEntry[] {
  const out: LogEntry[] = [];
  const now = new Date();
  let at = new Date(APP_TODAY);
  at.setHours(now.getHours(), now.getMinutes(), 0, 0);
  let task = 2140;
  for (let i = 0; i < count; i++) {
    at = new Date(at.getTime() - (40 + Math.floor(rand() * 300)) * 60_000); // 40 min – 5h40 between entries
    const t = pick(TEMPLATES);
    out.push({ id: count - i, at, staff: t.staff ?? pick(STAFF.filter((s) => s !== "Alfon AI")), action: t.action, record: t.record(task--) });
  }
  return out;
}

/** newest first */
export const ACTIVITY_LOG: LogEntry[] = build(140);

/** "2026-12-09" in the viewer's local time, for date inputs */
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const logTime = (d: Date) =>
  `${d.toLocaleDateString("en-US", { month: "short", day: "2-digit" })}, ${d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;

/** entries whose day is within [from, to] (ISO days, inclusive); an empty bound is open */
export const inRange = (e: LogEntry, from: string, to: string) => {
  const day = isoDay(e.at);
  return (!from || day >= from) && (!to || day <= to);
};

/** CSV text: Date, Time, Staff, Action, Record */
export function logCsv(entries: LogEntry[]) {
  const cell = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const rows = entries.map((e) => [isoDay(e.at), e.at.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }), e.staff, e.action, e.record]);
  return [["Date", "Time", "Staff", "Action", "Record"], ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}
