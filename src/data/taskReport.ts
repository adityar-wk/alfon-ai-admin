/** Sample rows for the Task Report: one row per task, newest first. */

export const TASK_REPORT_COLS = [
  "Date", "Time", "Room No", "Task", "Task Type", "Department", "Guest Name",
  "Logged By", "Assigned To", "Status", "SLA Status", "Completion Time",
];

/** relative column widths for the PDF (Task is the longest text) */
export const TASK_REPORT_WIDTHS = [1.1, 0.6, 0.7, 2.2, 2.3, 1.5, 1.5, 1.0, 1.0, 1.0, 1.0, 1.3];

const NONE = "-";
const AI = "ALFON AI";

// day = how many days before today, time = when the task was created (hotel local time).
// Task = the title the AI wrote for the request (or staff typed for a task made by hand). Task Type = the service from the hotel's list.
// SLA Status: Met / Breached for finished guest tasks, Within SLA / Breached while open,
// "No SLA" for internal tasks, and "-" while On Hold or Deferred (no at-risk or breach state).
type Seed = [day: number, time: string, room: string, task: string, type: string, dept: string, guest: string, by: string, to: string, status: string, sla: string, took: string];

const SEED: Seed[] = [
  [0, "10:20", "2104", "Extra Towels Request", "Extra Towels & Linen", "Housekeeping", "Isabella Rossi", AI, NONE, "Open", "Within SLA", NONE],
  [0, "10:05", "1608", "Airport Pickup at 6 PM", "Airport Transfer", "Concierge", "Emma Davis", AI, "John S.", "In Progress", "Within SLA", NONE],
  [0, "09:42", "2205", "AC Not Cooling", "HVAC Servicing", "Engineering", "James Wilson", AI, "Mike R.", "In Progress", "Breached", NONE],
  [0, "11:00", "1608", "Room Cleaning at 4 PM", "Room Cleaning", "Housekeeping", "Emma Davis", AI, NONE, "Deferred", NONE, NONE],
  [0, "08:15", "1502", "Fresh Linen Change", "Extra Towels & Linen", "Housekeeping", "Mia Chen", AI, "Lisa M.", "Completed", "Met", "18 min"],
  [0, "07:50", "1410", "Minibar Check in Vacant Room", "Minibar Check", "Housekeeping", NONE, "Lisa M.", "Lisa M.", "Completed", "No SLA", "25 min"],
  [1, "19:30", "2501", "Dinner Table for 4 Guests", "Restaurant Service", "Food & Beverage", "Sarah Mitchell", AI, "Tom H.", "Completed", "Met", "32 min"],
  [1, "14:10", "1802", "Bathroom Tap Leaking", "Electrical & Plumbing Fixes", "Engineering", "Liam Anderson", AI, "Mike R.", "Completed", "Breached", "1h 05m"],
  [1, "12:40", "1203", "Late Check-out Request", "Late Check-out Request", "Front Desk", "Olivia Brown", AI, "Sarah K.", "Completed", "Met", "9 min"],
  [2, "21:15", "1103", "Wake-up Call at 6:30 AM", "Wake-up Call Scheduling", "Front Desk", "Michael Johnson", AI, "Maria S.", "Completed", "Met", "4 min"],
  [2, "16:00", "602", "Heater Not Working", "HVAC Servicing", "Engineering", "Pooja Patel", AI, "Raj P.", "On Hold", "Breached", NONE],
  [3, "18:00", "1710", "Arabic-Speaking Meet & Greet", "Concierge Requests", "Guest Services", "Khalid Al-Mansouri", "Priya N.", "Priya N.", "Completed", "Met", "40 min"],
  [3, "11:25", "1209", "TV Remote Not Working", "TV & Remote Issues", "Engineering", "Grace Kim", "Sarah K.", "Mike R.", "Completed", "Met", "27 min"],
  [4, "13:00", "908", "In-Room Pasta Order for 2", "In-Room Dining Order", "Room Service", "Ananya Kapoor", AI, "Anna P.", "Completed", "Met", "28 min"],
  [4, "09:30", "1205", "Room Deep Clean", "Deep Cleaning", "Housekeeping", "Rohan Sharma", "Sarah A.", "Sarah A.", "Completed", "Breached", "3h 20m"],
  [5, "20:10", "2501", "Spa Massage Booking, 5 PM", "Spa Booking", "Concierge", "Ava Thompson", AI, "John S.", "Completed", "Met", "15 min"],
  [5, "15:45", "1904", "Shampoo and Soap Restock", "Amenity Restocking", "Housekeeping", "Sophia Lee", AI, "Maria S.", "Completed", "Met", "22 min"],
  [6, "17:20", "1107", "Room Move Request (Duplicate)", "Room Assignment & Upgrades", "Front Desk", "William Taylor", AI, "Sarah K.", "Void", NONE, NONE],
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
