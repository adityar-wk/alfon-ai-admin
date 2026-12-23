/**
 * Guest Satisfaction Report: one row per sentiment signal the AI picked up from a guest's own words.
 * Sentiment is never asked for (Annexure A 4.3). The AI labels it as Positive, Neutral or Negative.
 *
 * Reservation: the guest's reservation date range for the stay the signal belongs to.
 * The same guest can appear more than once, with a different reservation and a separate signal.
 * Department is not shown. It only decides which departments' signals a manager sees.
 */
import { appNow } from "../appToday";
export const GUEST_SATISFACTION_COLS = ["Reservation", "Guest Name", "Room No", "Sentiment Signal"];

/** relative column widths for the PDF */
export const GUEST_SATISFACTION_WIDTHS = [2.6, 1.8, 1.0, 1.5];

// from / to = days before today that the reservation starts and ends (a negative number is in the future).
// Listed newest reservation first.
type Seed = { from: number; to: number; guest: string; room: string; sentiment: "Positive" | "Neutral" | "Negative"; dept: string };
const SEED: Seed[] = [
  { from: 2, to: -2, guest: "James Wilson", room: "2205", sentiment: "Negative", dept: "Engineering" },
  { from: 2, to: -1, guest: "Mia Chen", room: "1502", sentiment: "Positive", dept: "Housekeeping" },
  { from: 1, to: -3, guest: "Grace Kim", room: "1209", sentiment: "Positive", dept: "Front Desk" },
  { from: 3, to: -1, guest: "Olivia Brown", room: "1203", sentiment: "Neutral", dept: "Front Desk" },
  { from: 4, to: 0, guest: "Noah Martinez", room: "1802", sentiment: "Negative", dept: "Front Desk" },
  { from: 5, to: 1, guest: "Michael Johnson", room: "1103", sentiment: "Negative", dept: "Housekeeping" },
  { from: 5, to: 2, guest: "Ananya Kapoor", room: "908", sentiment: "Neutral", dept: "Room Service" },
  { from: 6, to: 3, guest: "Sophia Lee", room: "1904", sentiment: "Negative", dept: "Housekeeping" },
  { from: 7, to: 4, guest: "Khalid Al-Mansouri", room: "1710", sentiment: "Positive", dept: "Guest Services" },
  { from: 8, to: 5, guest: "Isabella Rossi", room: "2104", sentiment: "Neutral", dept: "Front Desk" },
  { from: 9, to: 6, guest: "Ava Thompson", room: "2501", sentiment: "Positive", dept: "Concierge" },
  // the same guests on an earlier stay, with a different reservation and a separate signal
  { from: 40, to: 37, guest: "James Wilson", room: "1807", sentiment: "Positive", dept: "Housekeeping" },
  { from: 62, to: 59, guest: "Michael Johnson", room: "1106", sentiment: "Neutral", dept: "Room Service" },
  { from: 85, to: 82, guest: "Mia Chen", room: "1502", sentiment: "Negative", dept: "Engineering" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Rows built from today's date. Each row also carries its reservation start and end (ISO) and its department,
 * so the date filter can keep the reservations that overlap the chosen period.
 */
export function guestSatisfactionData(today = appNow()): { rows: string[][]; dates: string[]; ends: string[]; depts: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return {
    rows: SEED.map((s) => [`${nice(at(s.from))} – ${nice(at(s.to))}`, s.guest, s.room, s.sentiment]),
    dates: SEED.map((s) => iso(at(s.from))),
    ends: SEED.map((s) => iso(at(s.to))),
    depts: SEED.map((s) => s.dept),
  };
}

/** the rows of one department, for the phone app */
export const guestSatisfactionRowsFor = (dept: string) => {
  const { rows, depts } = guestSatisfactionData();
  return rows.filter((_, i) => depts[i] === dept);
};
