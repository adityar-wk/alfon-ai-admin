/** Sample rows for the Task Report: one row per task, newest first. */
import { appNow } from "../appToday";

export const TASK_REPORT_COLS = [
  "Date", "Time", "Room No", "Task", "Department", "Guest Name",
  "Logged By", "Assigned To", "Status", "SLA Status", "Completion Time",
];

/** relative column widths for the PDF (Task is the longest text) */
export const TASK_REPORT_WIDTHS = [1.1, 0.6, 0.7, 2.7, 1.5, 1.7, 1.1, 1.1, 1.1, 1.1, 1.4];

const NONE = "-";
const SYSTEM = "System";
const UNASSIGNED = "Unassigned";

// day = how many days before today, time = when the task was created (hotel local time).
// Task = the title the AI wrote for the request (or staff typed for a task made by hand).
// Logged By: "System" for tasks created from a guest chat, the staff member's name for tasks made by hand.
// SLA Status is one of four: Within SLA, SLA At Risk, SLA Breached, SLA Met.
// Tasks with no running SLA (internal, Void, emergency) show "-" until the client says otherwise.
// Assigned To shows "Unassigned" while nobody has accepted the task.
// Times are chosen so the newest four rows show a mix of statuses on screen.
type Seed = [day: number, time: string, room: string, task: string, dept: string, guest: string, by: string, to: string, status: string, sla: string, took: string];

const SEED: Seed[] = [
  [0, "08:40", "1802", "Late Check-out Beyond 2 PM", "Front Desk", "Noah Martinez", SYSTEM, "Sarah K.", "In Progress", "Within SLA", NONE],
  [0, "08:20", "1209", "Extra Pillows Request", "Housekeeping", "Grace Kim", SYSTEM, UNASSIGNED, "Open", "SLA Breached", NONE],
  [0, "08:05", "908", "In-Room Breakfast Order", "Room Service", "Ananya Kapoor", "Priya N.", "Anna P.", "Completed", "SLA Breached", "44 min"],
  [3, "19:40", "2104", "Tray Collection After Dinner", "Room Service", "Isabella Rossi", SYSTEM, "Anna P.", "Completed", "SLA Breached", "52 min"],
  [5, "08:05", "1608", "Luggage Help at Check-in", "Front Desk", "Emma Davis", SYSTEM, "Maria S.", "Completed", "SLA Breached", "38 min"],
  [0, "10:20", "2104", "Extra Towels Request", "Housekeeping", "Isabella Rossi", SYSTEM, UNASSIGNED, "Open", "Within SLA", NONE],
  [0, "10:05", "1608", "Airport Pickup at 6 PM", "Concierge", "Emma Davis", SYSTEM, "John S.", "In Progress", "SLA At Risk", NONE],
  [0, "09:42", "2205", "AC Not Cooling", "Engineering", "James Wilson", "Sarah K.", "Mike R.", "In Progress", "SLA Breached", NONE],
  [0, "09:10", "1904", "Broken Glass in Bathroom", "Housekeeping", "Sophia Lee", SYSTEM, "Lisa M.", "Completed", "SLA Met", "14 min"],
  [0, "08:15", "1502", "Fresh Linen Change", "Housekeeping", "Mia Chen", SYSTEM, "Lisa M.", "Completed", "SLA Met", "18 min"],
  [0, "07:50", "1410", "Minibar Check in Vacant Room", "Housekeeping", NONE, "Lisa M.", "Lisa M.", "Completed", NONE, "25 min"],
  [1, "22:40", "1305", "Guest Unwell in Room", "Security", "Daniel Kim", SYSTEM, "Omar K.", "Completed", NONE, "6 min"],
  [1, "19:30", "2501", "Dinner Table for 4 Guests", "Food & Beverage", "Sarah Mitchell", SYSTEM, "Tom H.", "Completed", "SLA Met", "32 min"],
  [1, "17:05", "1203", "Guest Wants to Speak to Staff", "Front Desk", "Olivia Brown", SYSTEM, "Maria S.", "Completed", "SLA Met", "5 min"],
  [1, "14:10", "1802", "Bathroom Tap Leaking", "Engineering", "Liam Anderson", SYSTEM, "Mike R.", "Completed", "SLA Breached", "1h 05m"],
  [1, "12:40", "1203", "Late Check-out Request", "Front Desk", "Olivia Brown", SYSTEM, "Sarah K.", "Completed", "SLA Met", "9 min"],
  [2, "21:15", "1103", "Wake-up Call at 6:30 AM", "Front Desk", "Michael Johnson", SYSTEM, "Maria S.", "Completed", "SLA Met", "4 min"],
  [2, "12:10", "1103", "Stained Bedding Complaint", "Housekeeping", "Michael Johnson", SYSTEM, "Sarah A.", "In Progress", "SLA Breached", NONE],
  [2, "16:00", "602", "Heater Not Working", "Engineering", "Pooja Patel", SYSTEM, "Raj P.", "In Progress", "SLA Breached", NONE],
  [2, "10:30", "2104", "Guest Asks for Privacy on Calls", "Front Desk", "Isabella Rossi", SYSTEM, "Sarah K.", "Completed", "SLA Met", "20 min"],
  [3, "08:30", NONE, "Check Corridor Lights, Floor 12", "Engineering", NONE, "Raj P.", "Raj P.", "Completed", NONE, "45 min"],
  [3, "18:00", "1710", "Arabic-Speaking Meet & Greet", "Guest Services", "Khalid Al-Mansouri", "Priya N.", "Priya N.", "Completed", "SLA Met", "40 min"],
  [3, "11:25", "1209", "TV Remote Not Working", "Engineering", "Grace Kim", "Sarah K.", "Mike R.", "Completed", "SLA Met", "27 min"],
  [4, "13:00", "908", "In-Room Pasta Order for 2", "Room Service", "Ananya Kapoor", SYSTEM, "Anna P.", "Completed", "SLA Met", "28 min"],
  [4, "09:30", "1205", "Room Deep Clean", "Housekeeping", "Rohan Sharma", "Sarah A.", "Sarah A.", "Completed", "SLA Breached", "3h 20m"],
  [5, "20:10", "2501", "Spa Massage Booking, 5 PM", "Concierge", "Ava Thompson", SYSTEM, "John S.", "Completed", "SLA Met", "15 min"],
  [5, "15:45", "1904", "Shampoo and Soap Restock", "Housekeeping", "Sophia Lee", SYSTEM, "Maria S.", "Completed", "SLA Met", "22 min"],
  [6, "17:20", "1107", "Room Move Request (Duplicate)", "Front Desk", "William Taylor", SYSTEM, "Sarah K.", "Void", NONE, NONE],
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date, with the ISO date of each row so the date filter can use it */
export function taskReportData(today = appNow()): { rows: string[][]; dates: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const sorted = [...SEED].sort((a, b) => a[0] - b[0] || b[1].localeCompare(a[1])); // newest first
  return {
    rows: sorted.map(([day, ...rest]) => [at(day).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), ...rest]),
    dates: sorted.map(([day]) => iso(at(day))),
  };
}
