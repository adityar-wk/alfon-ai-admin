/**
 * Guest Satisfaction Report: complaints against total tasks, by department.
 * More complaints per 100 tasks means lower satisfaction. The score itself stays on the Analytics graph.
 */
import { deptRaw } from "./teamPerformance";

export const SAT_COLS = ["Department", "Total tasks", "Complaints", "Complaints per 100 tasks", "Satisfaction"];

/** small line shown below a column heading */
export const SAT_NOTES: Record<string, string> = { "Complaints per 100 tasks": "Rounded off to nearest whole number" };

const toRow = (label: string, tasks: number, complaints: number) => {
  if (!tasks) return [label, "0", String(complaints), "-", "-"];
  const per100 = Math.round((complaints / tasks) * 100);
  // the label follows the rounded number, so the two never disagree
  const level = per100 <= 3 ? "High" : per100 <= 6 ? "Average" : "Low";
  return [label, String(tasks), String(complaints), String(per100), level];
};

/** one row for each of the given departments that has data */
export const satisfactionRows = (depts: string[]) =>
  depts.flatMap((d) => {
    const r = deptRaw(d);
    return r ? [toRow(d, r.tasks, r.complaints)] : [];
  });

/** combined row for the given departments */
export function satisfactionTotal(label: string, depts: string[]) {
  const list = depts.flatMap((d) => deptRaw(d) ?? []);
  return toRow(label, list.reduce((a, r) => a + r.tasks, 0), list.reduce((a, r) => a + r.complaints, 0));
}
