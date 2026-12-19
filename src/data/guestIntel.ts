import { useSyncExternalStore } from "react";
import { APP_TODAY } from "../dateContext";

/**
 * Action Items and Anticipated Needs, as defined in the Guest Intelligence Specification (v1.1).
 *
 * Action Item: what a guest asked for before arrival, placed on a department's list for a date (§05).
 * Anticipated Need: a tip the guest did not ask for; one sentence that starts with the reason (§06).
 * Both stay where they are when ticked, and record who ticked and when (§05, §06, §11).
 * Anticipated Needs can also be marked "Not needed" (hotel staff checked with the guest).
 *
 * Dates are kept as day offsets from the prototype's "today" so the demo data never goes stale.
 */

export type ActionStatus = "Pending" | "Done";
export type NeedStatus = "Pending" | "Done" | "Not needed";

export type ActionItem = {
  id: string;
  guestId: number;
  dept: string;
  /** one sentence, e.g. "Baby cot in room (requested at pre-arrival)." */
  text: string;
  /** days from today: 0 = today, 1 = tomorrow, -1 = yesterday */
  day: number;
  /** time, only if the guest gave one */
  time?: string;
  status: ActionStatus;
  /** who marked it Done, and when */
  by?: string;
  at?: string;
  /** the guest message it came from (only where the demo chat holds that message) */
  msg?: string;
};

export type Need = {
  id: string;
  guestId: number;
  /** one sentence, starting with the reason */
  text: string;
  /** the day it is relevant for, or a range of days for the whole stay */
  when: number | { from: number; to: number };
  status: NeedStatus;
  by?: string;
  at?: string;
  msg?: string;
};

/* ---------- dates ---------- */

const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const shortDay = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** "Today, 15:37" or "Sep 21, 11:05" */
const stampAt = (today: Date, day: number, time: string) => (day === 0 ? `Today, ${time}` : `${shortDay(addDays(today, day))}, ${time}`);
const seedStamp = (day: number, time: string) => stampAt(APP_TODAY, day, time);

/** the label on the date chip */
export function whenLabel(when: Need["when"], today: Date): string {
  if (typeof when !== "number") return "Whole stay";
  return when === 0 ? "Today" : shortDay(addDays(today, when));
}

/** is this item relevant on the chosen day (an ISO date), or any day if none is chosen */
export function onDay(when: Need["when"], today: Date, iso: string): boolean {
  if (!iso) return true;
  const from = typeof when === "number" ? when : when.from;
  const to = typeof when === "number" ? when : when.to;
  return isoDay(addDays(today, from)) <= iso && iso <= isoDay(addDays(today, to));
}

export const nowStamp = () => {
  const n = new Date();
  return `Today, ${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
};

/* ---------- demo data ---------- */

let seq = 0;
const A = (guestId: number, dept: string, text: string, day: number, status: ActionStatus, done?: [string, string], extra: Partial<ActionItem> = {}): ActionItem => ({
  id: `a${++seq}`,
  guestId,
  dept,
  text,
  day,
  status,
  ...(done ? { by: done[0], at: seedStamp(day, done[1]) } : {}),
  ...extra,
});
const N = (guestId: number, text: string, when: Need["when"], status: NeedStatus, done?: [string, number, string], extra: Partial<Need> = {}): Need => ({
  id: `n${++seq}`,
  guestId,
  text,
  when,
  status,
  ...(done ? { by: done[0], at: seedStamp(done[1], done[2]) } : {}),
  ...extra,
});

const MSG_COT = "Hi! We're coming from Milan with our 3-month-old. Could we have a baby cot in the room?";
const MSG_FLIGHT = "Our flight lands at 14:00. By the way, I'm vegetarian.";

let actions: ActionItem[] = [
  // Elena Rossi: pre-arrival, the worked example in the specification
  A(12, "Housekeeping", "Baby cot in room (requested at pre-arrival).", 0, "Pending", undefined, { msg: MSG_COT }),

  A(1, "Front Desk", "Early check-in before 2:00 PM (requested at pre-arrival).", -2, "Done", ["Sarah Khan", "11:05"]),
  A(1, "Housekeeping", "Extra towels in room (requested at pre-arrival).", -2, "Pending"),

  A(2, "Housekeeping", "Extra blanket and blackout curtains in room (requested at pre-arrival).", -3, "Done", ["Maria Santos", "09:40"]),
  A(2, "Front Desk", "Late check-out at 2:00 PM on the departure day (requested at pre-arrival).", 4, "Pending", undefined, { time: "14:00" }),

  A(3, "Food & Beverage", "Jain and vegetarian meals at breakfast and room service (requested at pre-arrival).", -3, "Done", ["Ali Hassan", "10:15"]),
  A(3, "Housekeeping", "Twin sofa bed made up in room (requested at pre-arrival).", -3, "Done", ["Lisa Morgan", "13:20"]),

  A(4, "Housekeeping", "Extra pillow and a desk lamp in room (requested at pre-arrival).", -2, "Done", ["Maria Santos", "08:50"]),
  // "every day of the stay" makes one item per day (shown here for today and tomorrow)
  A(4, "Room Service", "Breakfast delivered to the room at 7:30 AM (requested at pre-arrival).", 0, "Done", ["Ali Hassan", "07:28"], { time: "07:30" }),
  A(4, "Room Service", "Breakfast delivered to the room at 7:30 AM (requested at pre-arrival).", 1, "Pending", undefined, { time: "07:30" }),
  A(4, "Front Desk", "Quiet room away from the elevator (requested at pre-arrival).", -2, "Done", ["Sarah Khan", "09:10"]),

  A(5, "Food & Beverage", "Gluten-free and dairy-free breakfast (requested at pre-arrival).", -1, "Done", ["Ali Hassan", "07:30"]),
  A(5, "Front Desk", "High floor with a city view (requested at pre-arrival).", -1, "Done", ["Sarah Khan", "09:45"]),

  A(6, "Housekeeping", "Twin beds pushed apart and an extra desk lamp (requested at pre-arrival).", -1, "Done", ["Lisa Morgan", "10:05"]),
  A(6, "Laundry", "Express laundry pick-up at 9:00 AM on the second day (requested at pre-arrival).", 0, "Pending", undefined, { time: "09:00" }),

  A(9, "Housekeeping", "Extra pillows in room (requested at pre-arrival).", -5, "Done", ["Maria Santos", "10:30"]),
  A(10, "Front Desk", "Airport pick-up on the arrival day (requested at pre-arrival).", -6, "Done", ["Sarah Khan", "08:20"]),
  A(10, "Housekeeping", "Desk and extra hangers in room (requested at pre-arrival).", -6, "Pending"),
  A(11, "Housekeeping", "Baby cot in room (requested at pre-arrival).", -4, "Done", ["Lisa Morgan", "12:10"]),
];

let needs: Need[] = [
  // Elena Rossi: in the order of the specification's worked example
  N(12, "Newborn: a baby blanket and bath set could be a welcome touch.", 0, "Done", ["Sofia Chen", 0, "15:37"], { msg: MSG_COT }),
  N(12, "Travelling with a baby: a room away from the lift may help the baby sleep.", 0, "Done", ["Sofia Chen", 0, "15:37"], { msg: MSG_COT }),
  N(12, "Landing at 14:00 with a baby: having the room ready by 15:00 would let them settle straight away.", 0, "Pending", undefined, { msg: MSG_FLIGHT }),
  N(12, "Vegetarian: a vegetarian welcome amenity.", 0, "Pending", undefined, { msg: MSG_FLIGHT }),

  N(1, "Loyalty member on his fifth stay: a fresh towel set on arrival could be a welcome touch.", -2, "Done", ["Sarah Khan", -2, "12:10"]),
  N(1, "Late evening turndown on every earlier stay: a late turndown could be offered again.", { from: -2, to: 2 }, "Pending"),
  N(1, "Vegetarian, no onion or garlic: a vegetarian welcome amenity without onion or garlic.", { from: -2, to: 2 }, "Pending"),

  N(2, "Seven-night stay: an unpacking service on arrival may be appreciated.", -3, "Done", ["Sarah Khan", -3, "11:30"]),
  N(2, "Third stay: a welcome amenity different from the earlier ones could be a nice touch.", -3, "Not needed", ["Sarah Khan", -3, "17:40"]),
  N(2, "Celebrating an anniversary during the stay: an anniversary gesture in the room could be arranged.", 1, "Pending"),

  N(3, "Travelling with family: a child-friendly welcome amenity could be offered on arrival.", -3, "Pending"),
  N(3, "Vegetarian and Jain: the kitchen could confirm Jain options before each meal service.", { from: -3, to: 1 }, "Pending"),

  N(4, "Early breakfast on earlier stays: breakfast delivery before 7:30 AM could be offered.", { from: -2, to: 3 }, "Pending"),
  N(4, "9 AM meeting tomorrow: a wake-up call and an early breakfast may help.", 1, "Pending"),
  N(4, "Business stay: a printer and stationery set in the room may be useful.", { from: -2, to: 3 }, "Done", ["Maria Santos", -1, "14:25"]),

  N(5, "First stay and gluten-free: a gluten-free welcome amenity could be a good fit.", -1, "Done", ["Maria Lopez", -1, "10:20"]),
  N(5, "Short city break: a list of nearby restaurants could help her plan.", { from: -1, to: 1 }, "Pending"),

  N(6, "Attending a conference nearby: a late check-out on the last day may suit his schedule.", 3, "Pending"),
  N(6, "Second stay with a work desk requested: a quiet workspace could be reserved.", { from: -1, to: 3 }, "Pending"),

  N(8, "Returning guest on a business stay: a quiet room with a work desk may suit him again.", 1, "Pending"),

  N(9, "Leisure stay: a dinner recommendation could be a welcome touch.", -5, "Done", ["Maria Lopez", -5, "16:00"]),
  N(10, "Business stay: an early breakfast option could be offered.", -6, "Done", ["Sarah Khan", -6, "09:30"]),
  N(11, "Travelling with a baby: a bottle warmer in the room could be offered.", -4, "Done", ["Lisa Morgan", -4, "12:40"]),
];

/* ---------- store ---------- */

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useActionItems = () => useSyncExternalStore(subscribe, () => actions);
export const useNeeds = () => useSyncExternalStore(subscribe, () => needs);

/** tick or untick an Action Item; ticking records who and when */
export function setActionDone(id: string, done: boolean, by: string) {
  actions = actions.map((a) =>
    a.id !== id ? a : done ? { ...a, status: "Done", by, at: nowStamp() } : { ...a, status: "Pending", by: undefined, at: undefined },
  );
  emit();
}

/** Pending, Done or Not needed; Done and Not needed record who and when */
export function setNeedStatus(id: string, status: NeedStatus, by: string) {
  needs = needs.map((n) =>
    n.id !== id ? n : status === "Pending" ? { ...n, status, by: undefined, at: undefined } : { ...n, status, by, at: nowStamp() },
  );
  emit();
}
