import { deptRaw } from "./teamPerformance";
import { peakHourOf } from "../pages/Analytics";

/**
 * Response Time Report: two tables, By Department and By Channel. Department level only, no individual staff figures.
 *
 * By Department
 *   Tasks           guest tasks of the department in the period
 *   Avg Response    average time from the task being created until someone accepted it
 *   Avg Time Taken  average time from the task being created until it was done, across the department's completed tasks
 *   Fastest         the shortest time taken by one task
 *   Slowest         the longest time taken by one task
 *   Peak Hour       the department's busiest hour, taken from Peak Hours by Department in Analytics
 *   On-Time Rate    tasks done before their SLA timer reached 00:00, out of all tasks in the department
 *   SLA Breaches    tasks that went past their SLA time (done late, or still open past it)
 *
 * By Channel: two rows.
 *   System  requests the AI created tasks for from guest chats
 *   Staff   the remaining guest chat requests, handled by staff
 *   Share   each row's part of all requests, as a percentage (the two add up to 100%)
 * The three timing columns are filled for System only; the Staff row shows "-" there until the client confirms how they are measured.
 */
export const RESPONSE_DEPT_COLS = ["Department", "Tasks", "Avg Response", "Avg Time Taken", "Fastest", "Slowest", "Peak Hour", "On-Time Rate", "SLA Breaches"];
export const RESPONSE_DEPT_WIDTHS = [1.5, 0.7, 1.1, 1.2, 0.9, 0.9, 1.7, 1.0, 1.1];

export const RESPONSE_CHANNEL_COLS = ["Channel", "Requests", "Avg First Reply to Guest", "Avg Response (Staff)", "Avg Time Taken", "Share"];
export const RESPONSE_CHANNEL_WIDTHS = [1.2, 1, 2, 1.7, 1.4, 0.9];

// sample figures not held anywhere else: average response in seconds, fastest and slowest time taken in minutes
const EXTRA: Record<string, { resp: number; fast: number; slow: number }> = {
  Housekeeping: { resp: 145, fast: 3, slow: 96 },
  "Front Desk": { resp: 70, fast: 1, slow: 44 },
  "Room Service": { resp: 185, fast: 6, slow: 75 },
  Engineering: { resp: 260, fast: 8, slow: 180 },
  Concierge: { resp: 100, fast: 3, slow: 70 },
  "Guest Services": { resp: 120, fast: 2, slow: 90 },
  "Food & Beverage": { resp: 170, fast: 5, slow: 85 },
  Laundry: { resp: 210, fast: 15, slow: 240 },
  Security: { resp: 40, fast: 1, slow: 25 },
  IT: { resp: 150, fast: 4, slow: 110 },
  Operator: { resp: 20, fast: 1, slow: 10 },
  Reservations: { resp: 95, fast: 2, slow: 50 },
};

const mins = (m: number) => {
  const r = Math.round(m);
  return r >= 60 ? `${Math.floor(r / 60)}h ${String(r % 60).padStart(2, "0")}m` : `${r} min`;
};
const secs = (s: number) => (s >= 60 ? `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s` : `${Math.round(s)} sec`);
const count = (n: number) => n.toLocaleString("en-US");

/** the hour in 24-hour time, like "10:00 to 11:00" or "23:00 to 00:00" */
const hourRange = (h: number) => {
  const pad = (n: number) => String(n % 24).padStart(2, "0");
  return `${pad(h)}:00 to ${pad(h + 1)}:00`;
};

/** one row for each of the given departments that has data */
export const responseDeptRows = (depts: string[]) =>
  depts.filter((d) => deptRaw(d) && EXTRA[d]).map((d) => {
    const r = deptRaw(d)!;
    const e = EXTRA[d];
    const peak = peakHourOf(d);
    return [
      d,
      count(r.tasks),
      secs(e.resp),
      mins(r.completionMin),
      mins(e.fast),
      mins(e.slow),
      peak === undefined ? "-" : hourRange(peak),
      `${Math.round(((r.completed - r.late) / r.tasks) * 100)}%`,
      count(r.late + r.overdueOpen),
    ];
  });

/** the share of the sample tasks that the AI (System) created from guest chats */
const SYSTEM_SHARE = 0.85;
const FIRST_REPLY = "8 sec";

/** the System row and the Staff row, worked out for the given departments only */
export const responseChannelRows = (depts: string[]): string[][] => {
  const ds = depts.filter((d) => deptRaw(d) && EXTRA[d]);
  const tasks = ds.reduce((n, d) => n + deptRaw(d)!.tasks, 0);
  if (!tasks) return [["System", "-", "-", "-", "-", "-"], ["Staff", "-", "-", "-", "-", "-"]];
  const avg = (f: (d: string) => number) => ds.reduce((n, d) => n + f(d) * deptRaw(d)!.tasks, 0) / tasks;
  const system = Math.round(tasks * SYSTEM_SHARE);
  const staff = tasks - system;
  const systemPct = Math.round((system / tasks) * 100);
  return [
    ["System", count(system), FIRST_REPLY, secs(avg((d) => EXTRA[d].resp)), mins(avg((d) => deptRaw(d)!.completionMin)), `${systemPct}%`],
    ["Staff", count(staff), "-", "-", "-", `${100 - systemPct}%`],
  ];
};
