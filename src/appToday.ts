/**
 * The one "today" the whole prototype is built around (the same day the real app shows).
 * Every date in the demo data is worked out from this, so changing this line moves all of them together.
 */
export const APP_TODAY = new Date(2026, 11, 23);

export const addDays = (d: Date, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** "Dec 23" */
export const mdLabel = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
/** "Dec 23" for a day counted from today: 0 is today, 1 is tomorrow, -1 is yesterday */
export const dayLabel = (offset: number) => mdLabel(addDays(APP_TODAY, offset));
/** the year every "Dec 23" style stay date belongs to */
export const STAY_YEAR = APP_TODAY.getFullYear();

/** Pre-Arrival numbers its days so that today is day 24 */
export const PRE_TODAY = 24;
export const preDayDate = (n: number) => addDays(APP_TODAY, n - PRE_TODAY);
export const preDayNumber = (d: Date) => PRE_TODAY + Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() - APP_TODAY.getTime()) / 86400000);

/** the app's today with the clock time of right now: use this wherever the code would ask for "now" */
export const appNow = () => {
  const n = new Date();
  const d = new Date(APP_TODAY);
  d.setHours(n.getHours(), n.getMinutes(), n.getSeconds(), 0);
  return d;
};
