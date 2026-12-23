/** Sample rows for the Complaint Report: one row per complaint task, newest first. */
import { appNow } from "../appToday";
import { TASKS, taskDescription } from "./tasks";

/** the hotel's currency goes in the Amount heading only, so the rows show just the number */
export const complaintReportCols = (currency: string) => [
  "Date", "Time", "Room No", "Guest Name", "Complaint", "Detail", "Notes", "Completed By",
  "Completion Date and Time", "Compensation", `Amount (${currency})`,
];

/** columns whose cells hold several lines (one note per block), so the table and the PDF keep the line breaks */
export const COMPLAINT_REPORT_MULTILINE = ["Detail", "Notes"];

/** relative column widths for the PDF */
export const COMPLAINT_REPORT_WIDTHS = [1.0, 0.55, 0.65, 1.3, 1.5, 2.6, 3.2, 1.0, 1.5, 1.5, 0.8];

const NONE = "-";

// day = how many days before today, time = when the complaint task was created (hotel local time).
// Complaint = the title the AI wrote for the complaint.
// Detail and Notes come from the same complaint task in the Tasks page (its description and its logged notes).
// detail and notes below are only used when the task is no longer in the live task list.
// done = [days before today, time] the task was marked Completed; null while it is still open.
// Compensation is the type picked from the hotel's list, or "Other: <what staff typed>"; amount is the value saved when it was logged, in the hotel's currency (null when none was given).
// dept is not shown: it only decides which departments' complaints a manager sees.
type SeedNote = { text: string; by: string; at: string };
type Seed = {
  day: number; time: string; room: string; guest: string; complaint: string; detail?: string; notes?: SeedNote[];
  doneBy: string; done: [number, string] | null; comp: string; amount: number | null; dept: string;
};

const SEED: Seed[] = [
  { day: 0, time: "09:42", room: "2205", guest: "James Wilson", complaint: "AC Not Working", doneBy: NONE, done: null, comp: NONE, amount: null, dept: "Engineering" },
  {
    day: 1, time: "14:10", room: "1802", guest: "Liam Anderson", complaint: "Bathroom Tap Leaking",
    detail: "Guest in Room 1802 said the bathroom tap keeps dripping and the sink floor is wet.",
    notes: [
      { text: "Plumber replaced the tap washer and checked the pipe.", by: "Mike R. (Engineering)", at: "14:50" },
      { text: "Sent a fruit platter to the room as an apology.", by: "Sophia Carter (General Manager)", at: "15:20" },
    ],
    doneBy: "Mike R.", done: [1, "15:15"], comp: "Fruit Platter", amount: 10, dept: "Engineering",
  },
  { day: 0, time: "09:30", room: "1103", guest: "Michael Johnson", complaint: "Stained Bedding Complaint", doneBy: NONE, done: null, comp: "Fruit Platter", amount: 10, dept: "Housekeeping" },
  { day: 0, time: "09:15", room: "1802", guest: "Noah Martinez", complaint: "Pest Sighting Complaint", doneBy: NONE, done: null, comp: "Champagne", amount: 50, dept: "Housekeeping" },
  { day: 0, time: "08:50", room: "905", guest: "Robert Brown", complaint: "Room Not Cleaned Complaint", doneBy: NONE, done: null, comp: "Chocolate Cake", amount: 10, dept: "Housekeeping" },
  { day: 4, time: "20:30", room: "2501", guest: "Ava Thompson", complaint: "Missing Towels Complaint", doneBy: "Lisa M.", done: [4, "21:00"], comp: NONE, amount: null, dept: "Housekeeping" },
  {
    day: 5, time: "08:20", room: "1608", guest: "Emma Davis", complaint: "Late Breakfast Delivery",
    detail: "Guest in Room 1608 ordered breakfast for 7:30 AM and it had not arrived by 8:15 AM.",
    notes: [{ text: "Breakfast delivered. Gave a breakfast credit for the delay.", by: "Anna P. (Room Service)", at: "09:05" }],
    doneBy: "Anna P.", done: [5, "09:05"], comp: "Other: Breakfast credit", amount: 25, dept: "Room Service",
  },
  {
    day: 6, time: "19:10", room: "2104", guest: "Isabella Rossi", complaint: "Elevator Stuck for 10 Minutes",
    detail: "Guest was stuck in the elevator for about 10 minutes on the way to Room 2104.",
    notes: [
      { text: "Technician freed the elevator and checked it before reopening.", by: "Raj P. (Engineering)", at: "19:40" },
      { text: "Spoke to the guest and offered a cake.", by: "Sophia Carter (General Manager)", at: "19:55" },
    ],
    doneBy: "Raj P.", done: [6, "19:55"], comp: "Chocolate Cake", amount: 10, dept: "Engineering",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** every note of one complaint in one cell, oldest first: "1. note" then "By name, Dec 23, 9:50 AM" */
const notesCell = (list: { text: string; by: string; at: string }[]) =>
  list.length ? list.map((n, i) => `${i + 1}. ${n.text}\nBy ${n.by}, ${n.at}`).join("\n\n") : NONE;

const to12 = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
};

/** rows built from today's date; each row also carries its ISO date and department so the report filters can use them */
export function complaintReportData(currency: string, today = appNow()): { cols: string[]; rows: string[][]; dates: string[]; depts: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const sorted = [...SEED].sort((a, b) => a.day - b.day || b.time.localeCompare(a.time)); // newest first
  const detailAndNotes = (s: Seed): [string, string] => {
    const task = TASKS.find((t) => t.tag === "Complaint" && t.guest === s.guest && t.title === s.complaint);
    if (task) {
      // the task keeps its notes newest first; the report lists them in the order they were logged
      const list = [...(task.notes ?? [])].reverse().map((n) => ({ text: n.text, by: n.author, at: n.at ?? n.time }));
      return [taskDescription(task), notesCell(list)];
    }
    return [s.detail ?? NONE, notesCell((s.notes ?? []).map((n) => ({ ...n, at: `${short(at(s.day))}, ${to12(n.at)}` })))];
  };
  return {
    cols: complaintReportCols(currency),
    rows: sorted.map((s) => {
      const [detail, notes] = detailAndNotes(s);
      return [nice(at(s.day)), s.time, s.room, s.guest, s.complaint, detail, notes, s.doneBy, s.done ? `${nice(at(s.done[0]))} ${s.done[1]}` : NONE, s.comp, s.amount === null ? NONE : String(s.amount)];
    }),
    dates: sorted.map((s) => iso(at(s.day))),
    depts: sorted.map((s) => s.dept),
  };
}
