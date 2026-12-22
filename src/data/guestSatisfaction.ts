/**
 * Guest Satisfaction Report: one row per sentiment signal the AI picked up from a guest's own words.
 * Sentiment is never asked for (Annexure A 4.3). The AI labels it as Positive, Neutral or Negative.
 *
 * Task Type: the kind of task the message led to, or "-" when it did not create a task.
 * Department is not shown. It only decides which departments' signals a manager sees.
 */
export const GUEST_SATISFACTION_COLS = ["Date", "Task Type", "Sentiment Signal", "Guest Name", "Room No"];

/** relative column widths for the PDF */
export const GUEST_SATISFACTION_WIDTHS = [1.2, 1.6, 1.5, 1.8, 1.0];

const NONE = "-";

// day = how many days before today. Listed newest first.
type Seed = { day: number; type: string; sentiment: "Positive" | "Neutral" | "Negative"; guest: string; room: string; dept: string };
const SEED: Seed[] = [
  { day: 0, type: "Complaint", sentiment: "Negative", guest: "James Wilson", room: "2205", dept: "Engineering" },
  { day: 0, type: "Guest request", sentiment: "Positive", guest: "Mia Chen", room: "1502", dept: "Housekeeping" },
  { day: 0, type: NONE, sentiment: "Positive", guest: "Grace Kim", room: "1209", dept: "Front Desk" },
  { day: 1, type: "Policy", sentiment: "Neutral", guest: "Olivia Brown", room: "1203", dept: "Front Desk" },
  { day: 1, type: "Asks for person", sentiment: "Negative", guest: "Noah Martinez", room: "1802", dept: "Front Desk" },
  { day: 2, type: "Complaint", sentiment: "Negative", guest: "Michael Johnson", room: "1103", dept: "Housekeeping" },
  { day: 2, type: "Guest request", sentiment: "Neutral", guest: "Ananya Kapoor", room: "908", dept: "Room Service" },
  { day: 3, type: "Safety", sentiment: "Negative", guest: "Sophia Lee", room: "1904", dept: "Housekeeping" },
  { day: 3, type: "Guest request", sentiment: "Positive", guest: "Khalid Al-Mansouri", room: "1710", dept: "Guest Services" },
  { day: 4, type: "Sensitivity", sentiment: "Neutral", guest: "Isabella Rossi", room: "2104", dept: "Front Desk" },
  { day: 4, type: "Guest request", sentiment: "Positive", guest: "Ava Thompson", room: "2501", dept: "Concierge" },
  { day: 5, type: "Emergency", sentiment: "Negative", guest: "Daniel Kim", room: "1305", dept: "Security" },
  { day: 5, type: "Complaint", sentiment: "Negative", guest: "Emma Davis", room: "1608", dept: "Room Service" },
  { day: 6, type: "Guest request", sentiment: "Neutral", guest: "William Taylor", room: "1107", dept: "Front Desk" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date; each row also carries its ISO date and department so the report filters can use them */
export function guestSatisfactionData(today = new Date()): { rows: string[][]; dates: string[]; depts: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return {
    rows: SEED.map((s) => [nice(at(s.day)), s.type, s.sentiment, s.guest, s.room]),
    dates: SEED.map((s) => iso(at(s.day))),
    depts: SEED.map((s) => s.dept),
  };
}

/** the rows of one department, for the phone app */
export const guestSatisfactionRowsFor = (dept: string) => {
  const { rows, depts } = guestSatisfactionData();
  return rows.filter((_, i) => depts[i] === dept);
};
