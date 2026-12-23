/** Sample rows for the Complaint Report: one row per complaint task, newest first. */
import { appNow } from "../appToday";

export const COMPLAINT_REPORT_COLS = [
  "Date", "Time", "Room No", "Guest Name", "Complaint", "Logged By", "Completed By",
  "Completion Date and Time", "Compensation", "Amount",
];

/** relative column widths for the PDF */
export const COMPLAINT_REPORT_WIDTHS = [1.1, 0.6, 0.7, 1.6, 2.4, 1.0, 1.1, 1.9, 2.0, 0.9];

const NONE = "-";
const SYSTEM = "System";

// day = how many days before today, time = when the complaint task was created (hotel local time).
// Complaint = the title the AI wrote for the complaint.
// Logged By: "System" when the complaint came from a guest chat, the staff member's name when logged by hand.
// done = [days before today, time] the task was marked Completed; null while it is still open.
// Compensation is the type picked from the hotel's list, or "Other: <what staff typed>"; Amount is the value saved when it was logged.
// dept is not shown: it only decides which departments' complaints a manager sees.
type Seed = {
  day: number; time: string; room: string; guest: string; complaint: string; by: string;
  doneBy: string; done: [number, string] | null; comp: string; amount: string; dept: string;
};

const SEED: Seed[] = [
  { day: 0, time: "09:42", room: "2205", guest: "James Wilson", complaint: "AC Not Cooling", by: SYSTEM, doneBy: NONE, done: null, comp: NONE, amount: NONE, dept: "Engineering" },
  { day: 1, time: "14:10", room: "1802", guest: "Liam Anderson", complaint: "Bathroom Tap Leaking", by: SYSTEM, doneBy: "Mike R.", done: [1, "15:15"], comp: "Fruit Platter", amount: "USD 10", dept: "Engineering" },
  { day: 0, time: "09:30", room: "1103", guest: "Michael Johnson", complaint: "Stained Bedding Complaint", by: SYSTEM, doneBy: NONE, done: null, comp: "Fruit Platter", amount: "USD 10", dept: "Housekeeping" },
  { day: 0, time: "09:15", room: "1802", guest: "Noah Martinez", complaint: "Pest Sighting Complaint", by: SYSTEM, doneBy: NONE, done: null, comp: "Champagne", amount: "USD 50", dept: "Housekeeping" },
  { day: 0, time: "08:50", room: "905", guest: "Robert Brown", complaint: "Room Not Cleaned Complaint", by: SYSTEM, doneBy: NONE, done: null, comp: "Chocolate Cake", amount: "USD 10", dept: "Housekeeping" },
  { day: 4, time: "20:30", room: "2501", guest: "Ava Thompson", complaint: "Missing Towels Complaint", by: SYSTEM, doneBy: "Lisa M.", done: [4, "21:00"], comp: NONE, amount: NONE, dept: "Housekeeping" },
  { day: 5, time: "08:20", room: "1608", guest: "Emma Davis", complaint: "Late Breakfast Delivery", by: "Sarah K.", doneBy: "Anna P.", done: [5, "09:05"], comp: "Other: Breakfast credit", amount: "USD 25", dept: "Room Service" },
  { day: 6, time: "19:10", room: "2104", guest: "Isabella Rossi", complaint: "Elevator Stuck for 10 Minutes", by: SYSTEM, doneBy: "Raj P.", done: [6, "19:55"], comp: "Chocolate Cake", amount: "USD 10", dept: "Engineering" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date; each row also carries its ISO date and department so the report filters can use them */
export function complaintReportData(today = appNow()): { rows: string[][]; dates: string[]; depts: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const sorted = [...SEED].sort((a, b) => a.day - b.day || b.time.localeCompare(a.time)); // newest first
  return {
    rows: sorted.map((s) => [nice(at(s.day)), s.time, s.room, s.guest, s.complaint, s.by, s.doneBy, s.done ? `${nice(at(s.done[0]))} ${s.done[1]}` : NONE, s.comp, s.amount]),
    dates: sorted.map((s) => iso(at(s.day))),
    depts: sorted.map((s) => s.dept),
  };
}
