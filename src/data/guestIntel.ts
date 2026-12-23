import { useSyncExternalStore } from "react";
import { GUESTS, type Guest } from "./guests";
import { STAY_YEAR } from "../appToday";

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

/** the guest records hold check-in and check-out as "Dec 23"; the year comes from the app's today */
export { STAY_YEAR };

const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
export const checkInOf = (g: Guest) => new Date(`${g.from}, ${STAY_YEAR}`);
export const checkOutOf = (g: Guest) => new Date(`${g.to}, ${STAY_YEAR}`);
export const dayOf = (g: Guest, offset: number) => addDays(checkInOf(g), offset);

export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** "December 23" */
export const longDay = (d: Date) => d.toLocaleDateString("en-US", { month: "long", day: "numeric" });

/** the date shown on a chip: "December 23", or "Whole stay" */
export const dateLabel = (g: Guest, when: number | "stay") => (when === "stay" ? "Whole stay" : longDay(dayOf(g, when)));

/** "December 23, 10:20" */
export const createdLabel = (g: Guest, a: Pick<ActionItem, "createdDay" | "createdTime">) => `${longDay(dayOf(g, a.createdDay))}, ${a.createdTime}`;

/** a sort key for the day an item is for */
export const dateKey = (g: Guest, when: number | "stay") => dayOf(g, when === "stay" ? 0 : when).getTime();

/** is this item relevant on the chosen day (an ISO date); a whole-stay item is relevant on every day of the stay */
export function onDay(g: Guest, when: number | "stay", iso: string): boolean {
  if (!iso) return true;
  if (when === "stay") return isoDay(checkInOf(g)) <= iso && iso <= isoDay(checkOutOf(g));
  return isoDay(dayOf(g, when)) === iso;
}

/** "December 23, 10:20": when a tick was made, using the app's own date and the clock time now */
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

  A(1, "Front Desk", "Early check-in at 11:00 AM.", 0, [-3, "10:30"], "Done", ["Sarah Khan", 0, "11:05"], { time: "11:00" }),
  A(1, "Housekeeping", "Extra towels in room.", 0, [-3, "10:32"], "Pending"),

  A(2, "Housekeeping", "Extra blanket in room.", 0, [-4, "09:15"], "Done", ["Maria Santos", 0, "09:40"]),
  A(2, "Front Desk", "Late check-out at 2:00 PM.", 7, [-4, "09:20"], "Pending", undefined, { time: "14:00" }),

  A(3, "Food & Beverage", "Vegetarian breakfast.", 0, [-3, "16:05"], "Done", ["Ali Hassan", 0, "10:15"]),
  A(3, "Housekeeping", "Sofa bed made up in room.", 0, [-3, "16:07"], "Done", ["Lisa Morgan", 0, "13:20"]),

  A(4, "Housekeeping", "Extra pillow in room.", 0, [-2, "14:10"], "Done", ["Maria Santos", 0, "08:50"]),
  A(4, "Front Desk", "Quiet room away from the lift.", 0, [-2, "14:12"], "Done", ["Sarah Khan", 0, "09:10"]),
  // "every day of the stay" makes one item per day (shown here for two days)
  A(4, "Room Service", "Breakfast in the room at 7:30 AM.", 1, [-2, "14:15"], "Done", ["Ali Hassan", 1, "07:28"], { time: "07:30" }),
  A(4, "Room Service", "Breakfast in the room at 7:30 AM.", 2, [-2, "14:15"], "Pending", undefined, { time: "07:30" }),

  A(5, "Food & Beverage", "Gluten-free breakfast.", 1, [-2, "19:20"], "Done", ["Ali Hassan", 1, "07:30"]),
  A(5, "Front Desk", "High floor.", 0, [-2, "19:22"], "Done", ["Sarah Khan", 0, "09:45"]),

  A(6, "Housekeeping", "Twin beds in room.", 0, [-3, "11:40"], "Done", ["Lisa Morgan", 0, "10:05"]),
  A(6, "Laundry", "Laundry pick-up at 9:00 AM.", 1, [-3, "11:42"], "Pending", undefined, { time: "09:00" }),

  // pre-arrival guests whose room is not assigned yet
  A(7, "Housekeeping", "Extra pillows in room.", 0, [-2, "11:15"], "Pending"),
  A(8, "Front Desk", "Airport pick-up.", 0, [-3, "15:40"], "Pending"),

  A(9, "Housekeeping", "Extra pillows in room.", 0, [-2, "13:00"], "Done", ["Maria Santos", 0, "10:30"]),
  A(10, "Front Desk", "Airport pick-up.", 0, [-4, "12:15"], "Done", ["Sarah Khan", 0, "08:20"]),
  A(10, "Housekeeping", "Extra hangers in room.", 0, [-4, "12:18"], "Pending"),
  A(11, "Housekeeping", "Baby cot in room.", 0, [-3, "09:50"], "Done", ["Lisa Morgan", 0, "12:10"]),
];

let needs: Need[] = [
  // Elena Rossi: in the order of the specification's worked example
  N(12, "Newborn: a baby blanket and bath set could be a welcome touch.", 0, "Done", ["Sofia Chen", -1, "15:37"], { msg: MSG_COT }),
  N(12, "Travelling with a baby: a room away from the lift may help the baby sleep.", 0, "Done", ["Sofia Chen", -1, "15:37"], { msg: MSG_COT }),
  N(12, "Landing at 14:00 with a baby: having the room ready by 15:00 would let them settle straight away.", 0, "Pending", undefined, { msg: MSG_FLIGHT }),
  N(12, "Vegetarian: a vegetarian welcome amenity.", 0, "Pending", undefined, { msg: MSG_FLIGHT }),

  N(1, "Returning guest: a welcome-back note could be a nice touch.", 0, "Done", ["Sarah Khan", 0, "12:10"]),
  N(1, "Vegetarian: a vegetarian welcome amenity.", "stay", "Pending"),
  N(1, "Business trip: a quiet room could help him work.", "stay", "Pending"),

  N(2, "Third stay: a welcome-back note could be a nice touch.", 0, "Done", ["Sarah Khan", 0, "11:30"]),
  N(2, "Long stay: an unpacking service on arrival may be appreciated.", 0, "Not needed", ["Sarah Khan", 0, "17:40"]),
  N(2, "Celebrating an anniversary: an anniversary gesture in the room could be a nice touch.", 1, "Pending"),

  N(3, "Travelling with family: a welcome amenity for the children could be offered.", 0, "Pending"),
  N(3, "Vegetarian: a vegetarian welcome amenity.", "stay", "Pending"),

  N(4, "Early breakfast on earlier stays: breakfast in the room could be offered again.", "stay", "Pending"),
  N(4, "Meeting at 9 AM: a wake-up call may help.", 2, "Pending"),
  N(4, "Business trip: a printer in the room may be useful.", "stay", "Done", ["Maria Santos", 1, "14:25"]),

  N(5, "First stay: a welcome note with hotel tips could be a nice touch.", 0, "Done", ["Maria Lopez", 0, "10:20"]),
  N(5, "Gluten-free: a gluten-free welcome amenity.", "stay", "Pending"),

  N(6, "Conference nearby: a late check-out on the last day may help.", 5, "Pending"),
  N(6, "Business trip: a quiet workspace could be reserved.", "stay", "Pending"),

  N(7, "Leisure trip: a dinner recommendation could be a welcome touch.", 0, "Pending"),

  N(8, "Returning guest: the same quiet room as last time could be offered.", 0, "Pending"),

  N(9, "Leisure trip: a dinner recommendation could be a welcome touch.", 1, "Done", ["Maria Lopez", 1, "16:00"]),
  N(10, "Business trip: an early breakfast option could be offered.", 1, "Done", ["Sarah Khan", 1, "09:30"]),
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
