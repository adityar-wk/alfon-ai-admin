/**
 * Guest Action Report: the Anticipated Needs ALFON generated, newest first.
 * An Anticipated Need is a tip the guest did not ask for (Guest Intelligence Specification, section 06).
 *
 * Generated At                   the date and time ALFON generated the need (hotel local time, 24-hour)
 * Guest Name                     the guest the need belongs to
 * Room                           the room number, left blank until it is known
 * Flagged From                   where ALFON picked up the fact: Guest Chat, Past Stay or Reservation
 * Action Suggested by ALFON AI   the one-sentence tip, starting with the reason
 * Department                     the department the system assigned to the need when it generated it
 * Status                         Pending, Done or Not needed
 * Marked By                      the staff member who marked it Done or Not needed, "-" while Pending
 * Completion Time                the date and time it was marked Done; "-" for Pending and Not needed
 */
import { appNow } from "../appToday";
export const GUEST_ACTION_COLS = [
  "Generated At", "Guest Name", "Room", "Flagged From", "Action Suggested by ALFON AI", "Department", "Status", "Marked By", "Completion Time",
];

/** relative column widths for the PDF (the tip is the longest text) */
export const GUEST_ACTION_WIDTHS = [1.8, 1.5, 0.6, 1.2, 3.0, 1.4, 1.1, 1.2, 1.8];

const NONE = "-";
/** a room that is not known yet is left empty */
const BLANK = "";

// gen = [days before today, time]; done = [days before today, time] it was marked Done
type Seed = {
  gen: [number, string]; guest: string; room: string; from: string; tip: string; dept: string;
  status: "Pending" | "Done" | "Not needed"; by: string; done?: [number, string];
};
const SEED: Seed[] = [
  { gen: [0, "10:12"], guest: "Isabella Rossi", room: BLANK, from: "Guest Chat", tip: "Newborn: a baby blanket and bath set could be a welcome touch.", dept: "Housekeeping", status: "Pending", by: NONE },
  { gen: [0, "09:40"], guest: "Khalid Al-Mansouri", room: "1710", from: "Guest Chat", tip: "Speaks Arabic: an Arabic-speaking colleague could assist at check-in.", dept: "Guest Services", status: "Done", by: "Sarah Khan", done: [0, "10:55"] },
  { gen: [0, "08:30"], guest: "Priya Nair", room: "902", from: "Past Stay", tip: "Returning guest: a welcome-back note could be a nice touch.", dept: "Front Desk", status: "Done", by: "Maria Lopez", done: [0, "11:20"] },
  { gen: [1, "18:05"], guest: "James Whitfield", room: "615", from: "Reservation", tip: "Business trip: a quiet room could help him work.", dept: "Front Desk", status: "Not needed", by: "Sarah Khan" },
  { gen: [1, "15:22"], guest: "Layla Haddad", room: BLANK, from: "Guest Chat", tip: "Vegetarian: a vegetarian welcome amenity.", dept: "Food & Beverage", status: "Pending", by: NONE },
  { gen: [2, "11:47"], guest: "Emma Davis", room: "1608", from: "Guest Chat", tip: "Celebrating an anniversary: an anniversary gesture in the room could be a nice touch.", dept: "Concierge", status: "Done", by: "Lisa Morgan", done: [2, "15:30"] },
  { gen: [2, "09:15"], guest: "Noah Martinez", room: "1802", from: "Past Stay", tip: "Early breakfast on earlier stays: breakfast in the room could be offered again.", dept: "Room Service", status: "Done", by: "Ali Hassan", done: [2, "13:00"] },
  { gen: [3, "16:40"], guest: "Rohan Sharma", room: "1205", from: "Guest Chat", tip: "Gluten-free: a gluten-free welcome amenity.", dept: "Food & Beverage", status: "Pending", by: NONE },
  { gen: [4, "12:20"], guest: "Ava Thompson", room: "2501", from: "Reservation", tip: "Travelling with family: a welcome amenity for the children could be offered.", dept: "Guest Services", status: "Not needed", by: "Maria Santos" },
  { gen: [5, "10:05"], guest: "Michael Johnson", room: "1103", from: "Past Stay", tip: "Third stay: a welcome-back note could be a nice touch.", dept: "Front Desk", status: "Done", by: "Sarah Khan", done: [5, "12:00"] },
  { gen: [6, "14:30"], guest: "Ananya Kapoor", room: "908", from: "Guest Chat", tip: "Meeting at 9 AM: a wake-up call may help.", dept: "Front Desk", status: "Done", by: "Sarah Khan", done: [6, "18:10"] },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date; each row also carries the ISO date it was generated on so the date filter can use it */
export function guestActionReportData(today = appNow()): { rows: string[][]; dates: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return {
    rows: SEED.map((s) => [
      `${nice(at(s.gen[0]))}, ${s.gen[1]}`, s.guest, s.room, s.from, s.tip, s.dept, s.status, s.by,
      s.status === "Done" && s.done ? `${nice(at(s.done[0]))}, ${s.done[1]}` : NONE,
    ]),
    dates: SEED.map((s) => iso(at(s.gen[0]))),
  };
}
