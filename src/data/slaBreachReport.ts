/**
 * Sample rows for the SLA Breach Report: one row per guest task that went past its SLA time, newest first.
 * Internal tasks have no SLA and never appear here (BR-03).
 *
 * Date and Time: when the task was created (the request came in). Hotel local time.
 * Task: the title the AI wrote for the request (or staff typed for a task made by hand).
 * SLA Target: the hotel's resolution time for that service.
 * Completion Time: how long the task took, from the request coming in until it was marked done, like "42 min".
 *   A hyphen while nobody has finished it.
 * Breach Duration: Completion Time minus SLA Target. For a task still open, how far past the target it is so far.
 * Assigned Staff shows "Unassigned" while nobody has accepted the task.
 */
import { appNow } from "../appToday";
export const SLA_BREACH_COLS = [
  "Date", "Time", "Room No", "Task", "Logged By", "Department", "Assigned Staff", "SLA Target", "Completion Time", "Breach Duration",
];

/** relative column widths for the PDF */
export const SLA_BREACH_WIDTHS = [1.1, 0.6, 0.7, 2.7, 1.1, 1.5, 1.2, 0.9, 1.3, 1.2];

const SYSTEM = "System";
const UNASSIGNED = "Unassigned";
const NONE = "-";

const fmt = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m} min`);

// Logged By: a staff name when someone made the task by hand, "System" when the AI made it from a guest chat.
// day = days before today, target = SLA target in minutes,
// took = minutes the task took (null while still open), over = minutes past the target so far (only for open tasks).
type Seed = { day: number; time: string; task: string; room: string; by: string; dept: string; to: string; target: number; took: number | null; over?: number };
const SEED: Seed[] = [
  { day: 0, time: "09:42", task: "AC Not Cooling", room: "2205", by: "Sarah K.", dept: "Engineering", to: "Mike R.", target: 30, took: null, over: 18 },
  { day: 0, time: "08:20", task: "Extra Pillows Request", room: "1209", by: SYSTEM, dept: "Housekeeping", to: UNASSIGNED, target: 30, took: null, over: 130 },
  { day: 0, time: "08:05", task: "In-Room Breakfast Order", room: "908", by: "Priya N.", dept: "Room Service", to: "Anna P.", target: 30, took: 44 },
  { day: 1, time: "14:10", task: "Bathroom Tap Leaking", room: "1802", by: SYSTEM, dept: "Engineering", to: "Mike R.", target: 45, took: 65 },
  { day: 2, time: "16:00", task: "Heater Not Working", room: "602", by: SYSTEM, dept: "Engineering", to: "Raj P.", target: 45, took: null, over: 2505 },
  { day: 2, time: "12:10", task: "Stained Bedding Complaint", room: "1103", by: SYSTEM, dept: "Housekeeping", to: "Sarah A.", target: 30, took: null, over: 2750 },
  { day: 3, time: "19:40", task: "Tray Collection After Dinner", room: "2104", by: SYSTEM, dept: "Room Service", to: "Anna P.", target: 30, took: 52 },
  { day: 4, time: "09:30", task: "Room Deep Clean", room: "1205", by: "Sarah A.", dept: "Housekeeping", to: "Sarah A.", target: 120, took: 200 },
  { day: 5, time: "08:05", task: "Luggage Help at Check-in", room: "1608", by: SYSTEM, dept: "Front Desk", to: "Maria S.", target: 15, took: 38 },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date, with the ISO date of each row so the date filter can use it */
export function slaBreachReportData(today = appNow()): { rows: string[][]; dates: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const sorted = [...SEED].sort((a, b) => a.day - b.day || b.time.localeCompare(a.time)); // newest first
  return {
    rows: sorted.map((s) => [
      nice(at(s.day)), s.time, s.room, s.task, s.by, s.dept, s.to, fmt(s.target),
      s.took === null ? NONE : fmt(s.took),
      fmt(s.took === null ? s.over ?? 0 : s.took - s.target),
    ]),
    dates: sorted.map((s) => iso(at(s.day))),
  };
}
