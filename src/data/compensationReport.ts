/** Rows for the Compensation Report: one row per compensation given on a complaint, newest first. */
import { appNow } from "../appToday";

/** the hotel's currency goes in the Amount heading only, so the rows show just the number */
export const compensationReportCols = (currency: string) => [
  "Date", "Room No", "Guest Name", "Complaint", "Compensation Type", `Amount (${currency})`, "Approved By",
];

/** relative column widths for the PDF */
export const COMPENSATION_REPORT_WIDTHS = [1.1, 0.8, 1.5, 2.3, 1.8, 1.3, 2.5];

/** compensation logged on a task in the app */
export type LoggedComp = { guest: string; room: string; complaint: string; type: string; amount: number; currency: string; approvedBy: string };

// day = how many days before today the compensation was logged. Amounts are in the hotel's currency.
type Seed = { day: number; room: string; guest: string; complaint: string; type: string; amount: number; approvedBy: string };
const SEED: Seed[] = [
  { day: 1, room: "1802", guest: "Liam Anderson", complaint: "Bathroom Tap Leaking", type: "Fruit Platter", amount: 10, approvedBy: "Sophia Carter" },
  { day: 5, room: "1608", guest: "Emma Davis", complaint: "Late Breakfast Delivery", type: "Other: Breakfast credit", amount: 25, approvedBy: "Sophia Carter" },
  { day: 6, room: "2104", guest: "Isabella Rossi", complaint: "Elevator Stuck for 10 Minutes", type: "Chocolate Cake", amount: 10, approvedBy: "Noah B." },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 3 });

/**
 * Logged entries (today) come first, then the earlier ones. The rows show the amount only; the hotel's
 * currency is in the Amount heading. (The prototype does not convert amounts, see src/data/compensation.ts.)
 */
export function compensationReportData(
  currency: string, logged: LoggedComp[], today = appNow(),
): { cols: string[]; rows: string[][]; dates: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const entries = [
    ...logged.map((l) => ({ day: 0, room: l.room, guest: l.guest, complaint: l.complaint, type: l.type.replace(" — ", ": "), amount: num(l.amount), approvedBy: l.approvedBy })),
    ...SEED.sort((a, b) => a.day - b.day).map((s) => ({ ...s, amount: num(s.amount) })),
  ];
  return {
    cols: compensationReportCols(currency),
    rows: entries.map((e) => [nice(at(e.day)), e.room, e.guest, e.complaint, e.type, e.amount, e.approvedBy]),
    dates: entries.map((e) => iso(at(e.day))),
  };
}
