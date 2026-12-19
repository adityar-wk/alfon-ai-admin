import { useSyncExternalStore } from "react";
import { GUESTS, type Guest } from "./guests";

/**
 * Action Items and Anticipated Needs, as defined in the Guest Intelligence Specification (v1.1).
 *
 * Action Item: what a guest asked for before arrival, placed on a department's list for a date (§05).
 * Anticipated Need: a tip the guest did not ask for; one sentence that starts with the reason (§06).
 * Both stay where they are when ticked, and record who ticked and when (§05, §06, §11).
 * Anticipated Needs can also be marked "Not needed" (hotel staff checked with the guest).
 *
 * Every date is tied to the guest's own reservation: it is stored as a number of days after check-in
 * (0 = arrival day, `nights` = departure day), never as a fixed or "today" date.
 */

export type ActionStatus = "Pending" | "Done";
export type NeedStatus = "Pending" | "Done" | "Not needed";

export type ActionItem = {
  id: string;
  guestId: number;
  dept: string;
  /** one sentence, e.g. "Baby cot in room." */
  text: string;
  /** the day it is for, in days after check-in */
  day: number;
  /** time, only if the guest gave one */
  time?: string;
  /** when it was created: days after check-in (negative = before arrival) and the time */
  createdDay: number;
  createdTime: string;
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
  /** the day it is relevant for, in days after check-in, or the whole stay */
  when: number | "stay";
  status: NeedStatus;
  by?: string;
  at?: string;
  msg?: string;
};

/* ---------- dates, all taken from the guest's reservation ---------- */

/** the guest records hold check-in and check-out as "May 14"; the profile shows them as 2025 */
const STAY_YEAR = 2025;

const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const checkInOf = (g: Guest) => new Date(`${g.from}, ${STAY_YEAR}`);
export const checkOutOf = (g: Guest) => new Date(`${g.to}, ${STAY_YEAR}`);
export const dayOf = (g: Guest, offset: number) => addDays(checkInOf(g), offset);

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** "May 14" */
export const longDay = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });

/** the date shown on a chip: "May 14", or "Whole stay" */
export const dateLabel = (g: Guest, when: number | "stay") => (when === "stay" ? "Whole stay" : longDay(dayOf(g, when)));

/** "May 24, 10:20" */
export const createdLabel = (g: Guest, a: Pick<ActionItem, "createdDay" | "createdTime">) => `${longDay(dayOf(g, a.createdDay))}, ${a.createdTime}`;

/** a sort key for the day an item is for */
export const dateKey = (g: Guest, when: number | "stay") => dayOf(g, when === "stay" ? 0 : when).getTime();

/** is this item relevant on the chosen day (an ISO date); a whole-stay item is relevant on every day of the stay */
export function onDay(g: Guest, when: number | "stay", iso: string): boolean {
  if (!iso) return true;
  if (when === "stay") return isoDay(checkInOf(g)) <= iso && iso <= isoDay(checkOutOf(g));
  return isoDay(dayOf(g, when)) === iso;
}

/** "May 24, 10:20": when a tick was made, using the app's own date and the clock time now */
export const nowStamp = (appDate: Date) => {
  const n = new Date();
  return `${longDay(appDate)}, ${String(n.getHours()).padStart(2, "0")}:${String(n.getMinutes()).padStart(2, "0")}`;
};

/* ---------- demo data ---------- */

const guestById = (id: number) => GUESTS.find((g) => g.id === id)!;
/** [who, days after check-in, time] */
type Mark = [string, number, string];
const markAt = (guestId: number, m?: Mark) => (m ? { by: m[0], at: `${longDay(dayOf(guestById(guestId), m[1]))}, ${m[2]}` } : {});

let seq = 0;
const A = (
  guestId: number, dept: string, text: string, day: number, created: [number, string],
  status: ActionStatus, done?: Mark, extra: Partial<ActionItem> = {},
): ActionItem => ({ id: `a${++seq}`, guestId, dept, text, day, createdDay: created[0], createdTime: created[1], status, ...markAt(guestId, done), ...extra });
const N = (guestId: number, text: string, when: Need["when"], status: NeedStatus, done?: Mark, extra: Partial<Need> = {}): Need => ({
  id: `n${++seq}`, guestId, text, when, status, ...markAt(guestId, done), ...extra,
});

const MSG_COT = "Hi! We're coming from Milan with our 3-month-old. Could we have a baby cot in the room?";
const MSG_FLIGHT = "Our flight lands at 14:00. By the way, I'm vegetarian.";

let actions: ActionItem[] = [
  // Elena Rossi: pre-arrival, the worked example in the specification
  A(12, "Housekeeping", "Baby cot in room.", 0, [-2, "18:40"], "Pending", undefined, { msg: MSG_COT }),

  A(1, "Front Desk", "Early check-in before 2:00 PM.", 0, [-3, "10:30"], "Done", ["Sarah Khan", 0, "11:05"]),
  A(1, "Housekeeping", "Extra towels in room.", 0, [-3, "10:32"], "Pending"),

  A(2, "Housekeeping", "Extra blanket and blackout curtains in room.", 0, [-4, "09:15"], "Done", ["Maria Santos", 0, "09:40"]),
  A(2, "Front Desk", "Late check-out at 2:00 PM on the departure day.", 7, [-4, "09:20"], "Pending", undefined, { time: "14:00" }),

  A(3, "Food & Beverage", "Jain and vegetarian meals at breakfast and room service.", 0, [-3, "16:05"], "Done", ["Ali Hassan", 0, "10:15"]),
  A(3, "Housekeeping", "Twin sofa bed made up in room.", 0, [-3, "16:07"], "Done", ["Lisa Morgan", 0, "13:20"]),

  A(4, "Housekeeping", "Extra pillow and a desk lamp in room.", 0, [-2, "14:10"], "Done", ["Maria Santos", 0, "08:50"]),
  A(4, "Front Desk", "Quiet room away from the elevator.", 0, [-2, "14:12"], "Done", ["Sarah Khan", 0, "09:10"]),
  // "every day of the stay" makes one item per day (shown here for two days)
  A(4, "Room Service", "Breakfast delivered to the room at 7:30 AM.", 1, [-2, "14:15"], "Done", ["Ali Hassan", 1, "07:28"], { time: "07:30" }),
  A(4, "Room Service", "Breakfast delivered to the room at 7:30 AM.", 2, [-2, "14:15"], "Pending", undefined, { time: "07:30" }),

  A(5, "Food & Beverage", "Gluten-free and dairy-free breakfast.", 1, [-2, "19:20"], "Done", ["Ali Hassan", 1, "07:30"]),
  A(5, "Front Desk", "High floor with a city view.", 0, [-2, "19:22"], "Done", ["Sarah Khan", 0, "09:45"]),

  A(6, "Housekeeping", "Twin beds pushed apart and an extra desk lamp.", 0, [-3, "11:40"], "Done", ["Lisa Morgan", 0, "10:05"]),
  A(6, "Laundry", "Express laundry pick-up at 9:00 AM on the second day.", 1, [-3, "11:42"], "Pending", undefined, { time: "09:00" }),

  A(9, "Housekeeping", "Extra pillows in room.", 0, [-2, "13:00"], "Done", ["Maria Santos", 0, "10:30"]),
  A(10, "Front Desk", "Airport pick-up on the arrival day.", 0, [-4, "12:15"], "Done", ["Sarah Khan", 0, "08:20"]),
  A(10, "Housekeeping", "Desk and extra hangers in room.", 0, [-4, "12:18"], "Pending"),
  A(11, "Housekeeping", "Baby cot in room.", 0, [-3, "09:50"], "Done", ["Lisa Morgan", 0, "12:10"]),
];

let needs: Need[] = [
  // Elena Rossi: in the order of the specification's worked example
  N(12, "Newborn: a baby blanket and bath set could be a welcome touch.", 0, "Done", ["Sofia Chen", -1, "15:37"], { msg: MSG_COT }),
  N(12, "Travelling with a baby: a room away from the lift may help the baby sleep.", 0, "Done", ["Sofia Chen", -1, "15:37"], { msg: MSG_COT }),
  N(12, "Landing at 14:00 with a baby: having the room ready by 15:00 would let them settle straight away.", 0, "Pending", undefined, { msg: MSG_FLIGHT }),
  N(12, "Vegetarian: a vegetarian welcome amenity.", 0, "Pending", undefined, { msg: MSG_FLIGHT }),

  N(1, "Loyalty member on his fifth stay: a fresh towel set on arrival could be a welcome touch.", 0, "Done", ["Sarah Khan", 0, "12:10"]),
  N(1, "Late evening turndown on every earlier stay: a late turndown could be offered again.", "stay", "Pending"),
  N(1, "Vegetarian, no onion or garlic: a vegetarian welcome amenity without onion or garlic.", "stay", "Pending"),

  N(2, "Seven-night stay: an unpacking service on arrival may be appreciated.", 0, "Done", ["Sarah Khan", 0, "11:30"]),
  N(2, "Third stay: a welcome amenity different from the earlier ones could be a nice touch.", 0, "Not needed", ["Sarah Khan", 0, "17:40"]),
  N(2, "Celebrating an anniversary during the stay: an anniversary gesture in the room could be arranged.", 1, "Pending"),

  N(3, "Travelling with family: a child-friendly welcome amenity could be offered on arrival.", 0, "Pending"),
  N(3, "Vegetarian and Jain: the kitchen could confirm Jain options before each meal service.", "stay", "Pending"),

  N(4, "Early breakfast on earlier stays: breakfast delivery before 7:30 AM could be offered.", "stay", "Pending"),
  N(4, "9 AM meeting tomorrow: a wake-up call and an early breakfast may help.", 2, "Pending"),
  N(4, "Business stay: a printer and stationery set in the room may be useful.", "stay", "Done", ["Maria Santos", 1, "14:25"]),

  N(5, "First stay and gluten-free: a gluten-free welcome amenity could be a good fit.", 0, "Done", ["Maria Lopez", 0, "10:20"]),
  N(5, "Short city break: a list of nearby restaurants could help her plan.", "stay", "Pending"),

  N(6, "Attending a conference nearby: a late check-out on the last day may suit his schedule.", 5, "Pending"),
  N(6, "Second stay with a work desk requested: a quiet workspace could be reserved.", "stay", "Pending"),

  N(8, "Returning guest on a business stay: a quiet room with a work desk may suit him again.", 0, "Pending"),

  N(9, "Leisure stay: a dinner recommendation could be a welcome touch.", 1, "Done", ["Maria Lopez", 1, "16:00"]),
  N(10, "Business stay: an early breakfast option could be offered.", 1, "Done", ["Sarah Khan", 1, "09:30"]),
  N(11, "Travelling with a baby: a bottle warmer in the room could be offered.", 0, "Done", ["Lisa Morgan", 0, "12:40"]),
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
export function setActionDone(id: string, done: boolean, by: string, appDate: Date) {
  actions = actions.map((a) =>
    a.id !== id ? a : done ? { ...a, status: "Done", by, at: nowStamp(appDate) } : { ...a, status: "Pending", by: undefined, at: undefined },
  );
  emit();
}

/** Pending, Done or Not needed; Done and Not needed record who and when */
export function setNeedStatus(id: string, status: NeedStatus, by: string, appDate: Date) {
  needs = needs.map((n) =>
    n.id !== id ? n : status === "Pending" ? { ...n, status, by: undefined, at: undefined } : { ...n, status, by, at: nowStamp(appDate) },
  );
  emit();
}
