export type Priority = "Critical" | "High" | "Medium" | "Low";
import { appNow, dayLabel } from "../appToday";

/** "Dec 23, 9:50 AM": a day counted back from today plus a clock time, for sample notes */
const stamp = (daysAgo: number, time: string) => `${dayLabel(-daysAgo)}, ${time}`;
export type SlaKind = "overdue" | "due" | "left" | "met";
export type Status = "Escalated" | "In Progress" | "Yet to Assign" | "Completed" | "Void";

export type Task = {
  id: number;
  title: string;
  tag?: "Complaint";
  vip?: boolean;
  guest: string;
  room: string;
  dept: string;
  owner: string | null;
  priority: Priority;
  /** `since` is when the timer started, for tasks created while the app is open */
  sla: { kind: SlaKind; text: string; since?: number };
  status: Status;
  source: string;
  details?: string;
  escalation?: string;
  summary?: string;
  /** management-level notes (Mid Manager) */
  notes?: { author: string; text: string; time: string; /** full date and time the note was logged, e.g. "Dec 23, 9:50 AM" */ at?: string }[];
  /** extra staff added to help */
  support?: string[];
  escalatedTo?: string;
  /** reason recorded when a manager closes / overrides / voids */
  resolution?: string;
  /** guest compensation given for this task */
  compensation?: { type: string; amount: number; currency: string; reason: string; approvedBy: string; time: string }[];
};

/** departments a task can be routed to when it is created by hand (web and mobile) */
export const TASK_DEPTS = ["Engineering", "Concierge", "Front Desk", "Room Service", "Housekeeping", "Food & Beverage", "Guest Services"];

const T = (
  id: number, title: string, guest: string, room: string, dept: string, owner: string | null,
  priority: Priority, sla: Task["sla"], status: Status, source: string, extra: Partial<Task> = {},
): Task => ({ id, title, guest, room, dept, owner, priority, sla, status, source, ...extra });

const SEED: Task[] = [
  T(1, "AC Not Working", "James Wilson", "2205", "Engineering", "Mike R.", "Critical", { kind: "overdue", text: "Overdue 12 min" }, "Escalated", "Guest Chat", {
    tag: "Complaint", vip: true,
    escalation: "No AC for over 30 minutes; guest asked for immediate help.",
    summary: "Air conditioning in Room 2205 stopped around 2:15 PM. The room is very warm, especially uncomfortable for their child. Guest followed up once and has been waiting 25+ minutes.",
    // notes are kept newest first, like notes added in the app
    notes: [
      { author: "Sophia Carter (General Manager)", text: "Offered the guest a move to a suite if the AC is not fixed in 30 minutes.", time: "", at: stamp(0, "10:05 AM") },
      { author: "Sophia Carter (General Manager)", text: "Escalated to me. Engineering is on the way with a spare unit.", time: "", at: stamp(0, "9:50 AM") },
    ],
  }),
  T(2, "Airport Pickup", "Emma Davis", "1608", "Concierge", "John S.", "High", { kind: "due", text: "Due in 4 min" }, "In Progress", "Guest Chat", { vip: true }),
  T(3, "Late Checkout Request", "Olivia Brown", "1203", "Front Desk", "Sarah K.", "Medium", { kind: "left", text: "22 min left" }, "Yet to Assign", "Guest Chat"),
  T(4, "Minibar Restock", "Noah Martinez", "1802", "Room Service", "Anna P.", "Medium", { kind: "left", text: "35 min left" }, "Yet to Assign", "Staff"),
  T(5, "Extra Towels", "Isabella Rossi", "2104", "Housekeeping", null, "Low", { kind: "due", text: "Due in 11 min" }, "Yet to Assign", "Guest Chat"),
  T(6, "Restaurant Reservation", "Sarah Mitchell", "2501", "Food & Beverage", "Tom H.", "Medium", { kind: "left", text: "32 min left" }, "In Progress", "Guest Chat"),
  T(7, "Plumbing Issue", "Liam Anderson", "1802", "Engineering", "Mike R.", "High", { kind: "due", text: "Due in 4 min" }, "In Progress", "Guest Chat", { tag: "Complaint" }),
  T(8, "Room Move Request", "William Taylor", "1107", "Front Desk", "Sarah K.", "Medium", { kind: "left", text: "38 min left" }, "Yet to Assign", "PMS"),
  T(9, "Wake-up Call Setup", "Ava Thompson", "2501", "Front Desk", "Maria S.", "Low", { kind: "left", text: "55 min left" }, "Yet to Assign", "Guest Chat"),
  T(10, "Newspaper Delivery", "Daniel Kim", "1305", "Room Service", null, "Low", { kind: "due", text: "Due in 10 min" }, "Yet to Assign", "Staff"),
  T(11, "Iron & Ironing Board", "Sophia Lee", "1904", "Housekeeping", "Maria S.", "Low", { kind: "left", text: "50 min left" }, "Yet to Assign", "Guest Chat"),
  T(12, "Arabic-Speaking Meet & Greet", "Khalid Al-Mansouri", "1710", "Concierge", "John S.", "High", { kind: "due", text: "Due in 3 min" }, "Yet to Assign", "Staff", { vip: true }),
  T(13, "Fresh Linen Change", "Mia Chen", "1502", "Housekeeping", "Lisa M.", "Low", { kind: "met", text: "Met" }, "Completed", "Guest Chat"),
  T(14, "Spa Booking", "Ethan Ross", "2010", "Guest Services", "Priya N.", "Medium", { kind: "met", text: "Met" }, "Completed", "Guest Chat"),
  T(15, "TV Remote Replacement", "Grace Kim", "1209", "Engineering", "Mike R.", "Low", { kind: "met", text: "Met" }, "Completed", "Staff"),
  T(16, "Room Deep Clean", "Rohan Sharma", "1205", "Housekeeping", "Sarah A.", "Medium", { kind: "overdue", text: "Overdue 8 min" }, "In Progress", "Staff"),
  T(17, "Extra Pillows", "Ananya Kapoor", "908", "Housekeeping", "Lisa M.", "Low", { kind: "due", text: "Due in 12 min" }, "Yet to Assign", "Guest Chat"),
  T(18, "Baby Cot Setup", "Sarah Chen", "704", "Housekeeping", null, "Medium", { kind: "due", text: "Due in 7 min" }, "Yet to Assign", "Guest Chat"),
  T(19, "Turndown Service", "Michael Johnson", "1103", "Housekeeping", "Maria S.", "Low", { kind: "left", text: "1 hr left" }, "In Progress", "Staff", { vip: true }),
  T(20, "Stained Bedding Complaint", "Michael Johnson", "1103", "Housekeeping", "Sarah A.", "High", { kind: "overdue", text: "Overdue 14 min" }, "Escalated", "Guest Chat", {
    tag: "Complaint", vip: true,
    escalation: "Guest reported stained linen; the supervisor could not resolve it within the SLA window.",
    summary: "Guest found stains on the bedding in Room 1103 and asked for it to be changed right away.",
    notes: [
      { author: "Daniel Reyes (Housekeeping Manager)", text: "Bedding changed. Sent a fruit platter as an apology.", time: "", at: stamp(0, "10:15 AM") },
      { author: "Daniel Reyes (Housekeeping Manager)", text: "Sent Sarah A. with fresh linen. Guest is waiting in the room.", time: "", at: stamp(0, "9:40 AM") },
    ],
    compensation: [{ type: "Fruit Platter", amount: 10, currency: "USD", reason: "Apology for the stained linen", approvedBy: "Daniel Reyes (Housekeeping Manager)", time: "10:12 AM" }],
  }),
  T(21, "Wi-Fi Not Connecting", "David Williams", "1008", "Engineering", "Raj P.", "Medium", { kind: "due", text: "Due in 8 min" }, "Yet to Assign", "Guest Chat"),
  T(22, "Key Card Not Working", "Ananya Kapoor", "908", "Front Desk", "Sarah K.", "High", { kind: "overdue", text: "Overdue 5 min" }, "Escalated", "Guest Chat", {
    escalation: "Second key card failure this stay; agent could not re-encode.",
  }),
  T(23, "Bathroom Amenities Restock", "Olivia Brown", "1203", "Housekeeping", "Lisa M.", "Low", { kind: "left", text: "40 min left" }, "In Progress", "Staff"),
  T(24, "Extra Blanket", "Pooja Patel", "602", "Housekeeping", null, "Low", { kind: "due", text: "Due in 9 min" }, "Yet to Assign", "Guest Chat"),
  T(25, "Mattress Topper Request", "Robert Brown", "905", "Housekeeping", "Maria S.", "Medium", { kind: "left", text: "50 min left" }, "Yet to Assign", "PMS"),
  T(26, "Balcony Cleaning", "Sarah Mitchell", "2501", "Housekeeping", "Sarah A.", "Low", { kind: "overdue", text: "Overdue 6 min" }, "In Progress", "Staff"),
  T(27, "Laundry Pickup", "Ava Thompson", "2501", "Housekeeping", "Lisa M.", "Low", { kind: "met", text: "Met" }, "Completed", "Guest Chat"),
  T(28, "Room Ready for Early Check-in", "Khalid Al-Mansouri", "1710", "Housekeeping", "Maria S.", "High", { kind: "met", text: "Met" }, "Completed", "PMS"),
  T(29, "Pillow Menu Selection", "Emma Davis", "1608", "Housekeeping", null, "Medium", { kind: "due", text: "Due in 6 min" }, "Yet to Assign", "Guest Chat"),
  T(30, "Airport Transfer Booking", "Robert Brown", "905", "Concierge", "John S.", "Medium", { kind: "left", text: "45 min left" }, "Yet to Assign", "Guest Chat"),
  T(31, "Dinner Reservation — 4 Guests", "Sarah Mitchell", "2501", "Food & Beverage", "Tom H.", "Medium", { kind: "left", text: "36 min left" }, "In Progress", "Guest Chat"),
  T(32, "Heater Not Working", "Pooja Patel", "602", "Engineering", "Raj P.", "High", { kind: "overdue", text: "Overdue 10 min" }, "Escalated", "Guest Chat", {
    escalation: "Heating unit failed twice this evening; technician is waiting for a part.",
  }),
  T(33, "Invoice Copy Request", "David Williams", "1008", "Front Desk", null, "Low", { kind: "due", text: "Due in 11 min" }, "Yet to Assign", "Guest Chat"),
  T(34, "In-Room Dining Order", "Ananya Kapoor", "908", "Room Service", "Anna P.", "Medium", { kind: "met", text: "Met" }, "Completed", "Guest Chat"),
  T(35, "Wake-up Call Change", "Michael Johnson", "1103", "Front Desk", "Maria S.", "Low", { kind: "met", text: "Met" }, "Completed", "Guest Chat"),
  T(36, "Spa Appointment Change", "Emma Davis", "1608", "Guest Services", "Priya N.", "Medium", { kind: "left", text: "1 hr left" }, "Yet to Assign", "Guest Chat"),
  T(37, "Extra Hangers", "Liam Anderson", "623", "Housekeeping", null, "Low", { kind: "left", text: "55 min left" }, "Yet to Assign", "Guest Chat"),
  T(38, "Bathrobe Replacement", "Olivia Turner", "1108", "Housekeeping", null, "Medium", { kind: "left", text: "40 min left" }, "Yet to Assign", "Staff"),
  T(39, "Pest Sighting Complaint", "Noah Martinez", "1802", "Housekeeping", "Sarah A.", "Critical", { kind: "overdue", text: "Overdue 9 min" }, "Escalated", "Guest Chat", {
    tag: "Complaint",
    escalation: "Guest reported insects in the bathroom; the room needs to be changed immediately.",
    summary: "Guest saw insects in the bathroom of Room 1802 and wants to move to another room.",
    notes: [
      { author: "Sophia Carter (General Manager)", text: "Guest moved to a new room. Champagne approved.", time: "", at: stamp(0, "9:48 AM") },
      { author: "Daniel Reyes (Housekeeping Manager)", text: "Pest control has been called. Looking for a free room on the same floor.", time: "", at: stamp(0, "9:25 AM") },
    ],
    compensation: [{ type: "Champagne", amount: 50, currency: "USD", reason: "Room changed after the pest sighting", approvedBy: "Sophia Carter (General Manager)", time: "9:48 AM" }],
  }),
  T(40, "Missing Towels Complaint", "Ava Thompson", "2501", "Housekeeping", "Lisa M.", "High", { kind: "overdue", text: "Overdue 6 min" }, "Escalated", "Guest Chat", {
    tag: "Complaint",
    escalation: "Third request for towels; the guest is upset and asked for a manager.",
    summary: "Guest in Room 2501 has asked three times for towels and is upset that none have arrived.",
    notes: [
      { author: "Daniel Reyes (Housekeeping Manager)", text: "Towels delivered. Called the guest to say sorry.", time: "", at: stamp(4, "9:00 PM") },
      { author: "Daniel Reyes (Housekeeping Manager)", text: "Guest asked for a manager. Lisa M. is taking towels up now.", time: "", at: stamp(4, "8:40 PM") },
    ],
  }),
  T(41, "Room Not Cleaned Complaint", "Robert Brown", "905", "Housekeeping", "Maria S.", "High", { kind: "due", text: "Due in 4 min" }, "In Progress", "Guest Chat", {
    tag: "Complaint",
    summary: "Guest in Room 905 came back in the afternoon and the room had still not been cleaned.",
    notes: [{ author: "Daniel Reyes (Housekeeping Manager)", text: "Maria S. is cleaning the room now. Guest was offered a cake.", time: "", at: stamp(0, "9:05 AM") }],
    compensation: [{ type: "Chocolate Cake", amount: 10, currency: "USD", reason: "Late cleaning apology", approvedBy: "Daniel Reyes (Housekeeping Manager)", time: "11:05 AM" }],
  }),
  T(42, "Stale Smell in Room", "Sophia Lee", "1904", "Housekeeping", "Lisa M.", "Medium", { kind: "due", text: "Due in 7 min" }, "Escalated", "Guest Chat", {
    tag: "Complaint",
    escalation: "Odour remains after two cleans; guest wants to move rooms.",
  }),
  T(43, "Laundry Not Returned", "Daniel Kim", "1305", "Housekeeping", "Sarah A.", "High", { kind: "overdue", text: "Overdue 22 min" }, "In Progress", "Guest Chat", { tag: "Complaint" }),
  T(44, "Late Turndown Service", "Olivia Brown", "1203", "Housekeeping", "Maria S.", "Low", { kind: "overdue", text: "Overdue 4 min" }, "In Progress", "Staff"),
  T(45, "Extra Bed Not Ready", "Sarah Mitchell", "2501", "Housekeeping", "Lisa M.", "Medium", { kind: "overdue", text: "Overdue 15 min" }, "In Progress", "PMS"),
];


/** Shared in-memory task list — Tasks page and Team page both read/write it. */
// a task is either an escalation or a complaint, never both: complaints stay complaints
const NORMALIZED: Task[] = SEED.map((t) =>
  t.tag === "Complaint" && t.status === "Escalated" ? { ...t, status: "In Progress" as Status, escalation: undefined } : t,
);
export const TASKS: Task[] = [...NORMALIZED];

export const shortName = (full: string) => {
  const [first, ...rest] = full.split(" ");
  return rest.length ? `${first} ${rest[rest.length - 1][0]}.` : first;
};

/** the description the task view shows at the top of a task */
export const taskDescription = (t: Task) =>
  t.details ?? t.summary ?? `${t.guest} (Room ${t.room}) asked for “${t.title.toLowerCase()}” via ${t.source.toLowerCase()}.`;

/** "Dec 23, 9:50 AM" for the current moment in the app */
export const noteStamp = () => {
  const now = appNow();
  return now.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

export function assignTask(id: number, owner: string) {
  const i = TASKS.findIndex((x) => x.id === id);
  if (i >= 0) TASKS[i] = { ...TASKS[i], owner };
}

/* ---------- audit trail ---------- */

export type AuditEntry = { id: number; time: string; who: string; action: string; task: string; detail: string };

export const AUDIT: AuditEntry[] = [
  { id: 5, time: "Dec 23, 3:05 PM", who: "Daniel Reyes", action: "Support added", task: "Extra Towels", detail: "Lisa M. added to help" },
  { id: 1, time: "Dec 23, 2:40 PM", who: "System", action: "Escalated", task: "AC Not Working", detail: "No resolution after 25 minutes → General Manager" },
  { id: 2, time: "Dec 23, 1:12 PM", who: "Daniel Reyes", action: "Reassigned", task: "Plumbing Issue", detail: "Sarah K. → Mike R. (Engineering)" },
  { id: 3, time: "Dec 22, 6:05 PM", who: "Daniel Reyes", action: "Override closed", task: "Late Checkout Request", detail: "Reason: guest checked out early, no action needed" },
  { id: 4, time: "Dec 22, 11:20 AM", who: "Sophia Carter", action: "Priority changed", task: "Airport Pickup", detail: "Medium → High" },
];

let auditSeq = AUDIT.length;

export function logAudit(who: string, action: string, task: string, detail: string) {
  const now = appNow();
  const time = now.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  AUDIT.unshift({ id: ++auditSeq, time, who, action, task, detail });
}

/* ---------- help & reassignment requests (raised against a task) ---------- */

export type HelpRequest = { id: number; taskId: number; from: string; type: "Reassignment" | "Extra support"; reason: string; done?: boolean };

/** AI-drafted guest replies waiting for manager approval, keyed by guest name. */
export const AI_DRAFTS: Record<string, string> = {};

export const HELP_REQUESTS: HelpRequest[] = [
  { id: 1, taskId: 5, from: "Sarah Ali (Supervisor)", type: "Extra support", reason: "Floor 21 team is fully booked until 4 PM." },
  { id: 2, taskId: 17, from: "Lisa Morgan", type: "Reassignment", reason: "Called away to a guest turndown; needs someone to take over." },
  { id: 3, taskId: 7, from: "Raj Patel (Supervisor)", type: "Extra support", reason: "Needs a second technician to isolate the water line." },
  { id: 4, taskId: 1, from: "Mike Rogers", type: "Reassignment", reason: "Compressor part needed; cannot finish this shift." },
  { id: 5, taskId: 8, from: "Noah Bennett (Supervisor)", type: "Extra support", reason: "Two group check-ins arriving at the same time." },
];

export const pendingHelpFor = (taskId: number) => HELP_REQUESTS.find((h) => h.taskId === taskId && !h.done);
export function resolveHelp(id: number) {
  const h = HELP_REQUESTS.find((x) => x.id === id);
  if (h) h.done = true;
}
