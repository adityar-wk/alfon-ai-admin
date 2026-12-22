/** Sample rows for the Task Report: one row per task, newest first. */

export const TASK_REPORT_COLS = [
  "Date", "Time", "Room No", "Task", "Task Type", "Department", "Guest Name",
  "Logged By", "Assigned To", "Status", "SLA Status", "Completion Time",
];

/** relative column widths for the PDF (Task is the longest text) */
export const TASK_REPORT_WIDTHS = [1.1, 0.6, 0.7, 2.6, 1.3, 1.5, 1.6, 1.1, 1.1, 1.1, 1.1, 1.4];

const NONE = "-";
const AI = "ALFON AI";

// day = how many days before today, time = when the task was created (hotel local time).
// Task = the title the AI wrote for the request (or staff typed for a task made by hand).
// Task Type = the kind of task: Guest request, Internal, Complaint, Emergency, Safety, Sensitivity, Asks for person or Policy.
// SLA Status: Met / Breached for finished guest tasks, Within SLA / Breached while open,
// "No SLA" for internal tasks, and "-" while On Hold or Deferred (no at-risk or breach state).
// Emergency tasks skip the normal SLA queues, so their SLA Status is "-" until the client says how to show it.
type Seed = [day: number, time: string, room: string, task: string, type: string, dept: string, guest: string, by: string, to: string, status: string, sla: string, took: string];

const SEED: Seed[] = [
  [0, "10:40", "1802", "Late Check-out Beyond 2 PM", "Policy", "Front Desk", "Noah Martinez", AI, "Sarah K.", "In Progress", "Within SLA", NONE],
  [0, "10:20", "2104", "Extra Towels Request", "Guest request", "Housekeeping", "Isabella Rossi", AI, NONE, "Open", "Within SLA", NONE],
  [0, "10:05", "1608", "Airport Pickup at 6 PM", "Guest request", "Concierge", "Emma Davis", AI, "John S.", "In Progress", "Within SLA", NONE],
  [0, "09:42", "2205", "AC Not Cooling", "Complaint", "Engineering", "James Wilson", AI, "Mike R.", "In Progress", "Breached", NONE],
  [0, "11:00", "1608", "Room Cleaning at 4 PM", "Guest request", "Housekeeping", "Emma Davis", AI, NONE, "Deferred", NONE, NONE],
  [0, "09:10", "1904", "Broken Glass in Bathroom", "Safety", "Housekeeping", "Sophia Lee", AI, "Lisa M.", "Completed", "Met", "14 min"],
  [0, "08:15", "1502", "Fresh Linen Change", "Guest request", "Housekeeping", "Mia Chen", AI, "Lisa M.", "Completed", "Met", "18 min"],
  [0, "07:50", "1410", "Minibar Check in Vacant Room", "Internal", "Housekeeping", NONE, "Lisa M.", "Lisa M.", "Completed", "No SLA", "25 min"],
  [1, "22:40", "1305", "Guest Unwell in Room", "Emergency", "Security", "Daniel Kim", AI, "Omar K.", "Completed", NONE, "6 min"],
  [1, "19:30", "2501", "Dinner Table for 4 Guests", "Guest request", "Food & Beverage", "Sarah Mitchell", AI, "Tom H.", "Completed", "Met", "32 min"],
  [1, "17:05", "1203", "Guest Wants to Speak to Staff", "Asks for person", "Front Desk", "Olivia Brown", AI, "Maria S.", "Completed", "Met", "5 min"],
  [1, "14:10", "1802", "Bathroom Tap Leaking", "Complaint", "Engineering", "Liam Anderson", AI, "Mike R.", "Completed", "Breached", "1h 05m"],
  [1, "12:40", "1203", "Late Check-out Request", "Guest request", "Front Desk", "Olivia Brown", AI, "Sarah K.", "Completed", "Met", "9 min"],
  [2, "21:15", "1103", "Wake-up Call at 6:30 AM", "Guest request", "Front Desk", "Michael Johnson", AI, "Maria S.", "Completed", "Met", "4 min"],
  [2, "12:10", "1103", "Stained Bedding Complaint", "Complaint", "Housekeeping", "Michael Johnson", AI, "Sarah A.", "In Progress", "Breached", NONE],
  [2, "16:00", "602", "Heater Not Working", "Guest request", "Engineering", "Pooja Patel", AI, "Raj P.", "On Hold", "Breached", NONE],
  [2, "10:30", "2104", "Guest Asks for Privacy on Calls", "Sensitivity", "Front Desk", "Isabella Rossi", AI, "Sarah K.", "Completed", "Met", "20 min"],
  [3, "08:30", NONE, "Check Corridor Lights, Floor 12", "Internal", "Engineering", NONE, "Raj P.", "Raj P.", "Completed", "No SLA", "45 min"],
  [3, "18:00", "1710", "Arabic-Speaking Meet & Greet", "Guest request", "Guest Services", "Khalid Al-Mansouri", "Priya N.", "Priya N.", "Completed", "Met", "40 min"],
  [3, "11:25", "1209", "TV Remote Not Working", "Guest request", "Engineering", "Grace Kim", "Sarah K.", "Mike R.", "Completed", "Met", "27 min"],
  [4, "13:00", "908", "In-Room Pasta Order for 2", "Guest request", "Room Service", "Ananya Kapoor", AI, "Anna P.", "Completed", "Met", "28 min"],
  [4, "09:30", "1205", "Room Deep Clean", "Guest request", "Housekeeping", "Rohan Sharma", "Sarah A.", "Sarah A.", "Completed", "Breached", "3h 20m"],
  [5, "20:10", "2501", "Spa Massage Booking, 5 PM", "Guest request", "Concierge", "Ava Thompson", AI, "John S.", "Completed", "Met", "15 min"],
  [5, "15:45", "1904", "Shampoo and Soap Restock", "Guest request", "Housekeeping", "Sophia Lee", AI, "Maria S.", "Completed", "Met", "22 min"],
  [6, "17:20", "1107", "Room Move Request (Duplicate)", "Guest request", "Front Desk", "William Taylor", AI, "Sarah K.", "Void", NONE, NONE],
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date, with the ISO date of each row so the date filter can use it */
export function taskReportData(today = new Date()): { rows: string[][]; dates: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  return {
    rows: SEED.map(([day, ...rest]) => [at(day).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }), ...rest]),
    dates: SEED.map(([day]) => iso(at(day))),
  };
}
