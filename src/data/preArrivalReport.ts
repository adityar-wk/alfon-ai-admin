/**
 * Pre-Arrival Preference Report: one row per arriving guest, newest arrival first.
 *
 * Arrival              the date and time the guest is expected to arrive (hotel local time, 24-hour)
 * Guest Name           the guest's first name and surname
 * Room                 the room number from the PMS or booking file, "-" until a room is assigned
 * Nights               nights in the reservation, from arrival to departure
 * Origin               the guest's nationality or country
 * Language             the language ALFON detected in the guest's chat
 * Dietary & Allergies  food restrictions or allergies the guest told ALFON or staff recorded
 * Minibar              what the guest wants in the minibar, or wants removed
 * Room Set-up          how the guest wants the room prepared
 * Special Requests     anything else the guest asked for before arrival
 *
 * Sample rows. Departments are not shown, so the report is not narrowed by department.
 */
import { appNow } from "../appToday";
export const PRE_ARRIVAL_COLS = [
  "Arrival", "Guest Name", "Room", "Nights", "Origin", "Language", "Dietary & Allergies", "Minibar", "Room Set-up", "Special Requests",
];

/** relative column widths for the PDF (the preference columns hold the longest text) */
export const PRE_ARRIVAL_WIDTHS = [1.5, 1.4, 0.6, 0.65, 1.1, 0.95, 1.6, 1.7, 1.7, 2.2];

// day = how many days before today the guest arrives (a negative number is in the future)
type Seed = {
  day: number; time: string; guest: string; room: string; nights: number; origin: string; language: string;
  diet: string; minibar: string; setup: string; requests: string;
};
const SEED: Seed[] = [
  { day: -1, time: "15:30", guest: "Oliver Reed", room: "1408", nights: 3, origin: "United Kingdom", language: "English", diet: "No restrictions", minibar: "Water, dark chocolate", setup: "Firm pillows", requests: "Anniversary: champagne on arrival" },
  { day: 0, time: "19:20", guest: "Carlos Mendez", room: "1901", nights: 1, origin: "Spain", language: "Spanish", diet: "Lactose-free", minibar: "Standard", setup: "Turndown at check-in", requests: "Late check-out request" },
  { day: 0, time: "16:45", guest: "Hana Sato", room: "1204", nights: 2, origin: "Japan", language: "English", diet: "No raw fish", minibar: "Green tea, still water", setup: "Slippers, humidifier", requests: "Business stay: iron needed" },
  { day: 0, time: "14:00", guest: "Priya Nair", room: "902", nights: 4, origin: "India", language: "English", diet: "Vegetarian", minibar: "Sparkling water", setup: "Firm pillows, high floor", requests: "Anniversary: flowers on arrival" },
  { day: 0, time: "11:30", guest: "James Whitfield", room: "615", nights: 3, origin: "United Kingdom", language: "English", diet: "No restrictions", minibar: "Black coffee", setup: "Quiet room, work desk", requests: "Early check-in at 11:30" },
  { day: 1, time: "13:00", guest: "Layla Haddad", room: "1105", nights: 5, origin: "UAE", language: "Arabic", diet: "Halal only", minibar: "No alcohol, dates", setup: "Prayer mat, Qibla card", requests: "Repeat guest: GM welcome note" },
  { day: 1, time: "10:15", guest: "Chen Wei", room: "2203", nights: 3, origin: "China", language: "Mandarin", diet: "Nut allergy (severe)", minibar: "Remove all nut products", setup: "Feather-free pillows", requests: "Kitchen to flag the allergy" },
  { day: 2, time: "17:30", guest: "Elodie Martin", room: "1510", nights: 6, origin: "France", language: "French", diet: "Gluten-free", minibar: "Kids' juices", setup: "Baby cot, extra towels", requests: "Travelling with an infant" },
  { day: 3, time: "21:00", guest: "Can Demir", room: "-", nights: 2, origin: "Türkiye", language: "Turkish", diet: "No restrictions", minibar: "Standard", setup: "Extra blanket", requests: "Airport transfer booked" },
];

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** rows built from today's date, with the ISO arrival date of each row so the date filter can use it */
export function preArrivalReportData(today = appNow()): { rows: string[][]; dates: string[] } {
  const at = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return d; };
  const nice = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return {
    rows: SEED.map((s) => [`${nice(at(s.day))}, ${s.time}`, s.guest, s.room, String(s.nights), s.origin, s.language, s.diet, s.minibar, s.setup, s.requests]),
    dates: SEED.map((s) => iso(at(s.day))),
  };
}
