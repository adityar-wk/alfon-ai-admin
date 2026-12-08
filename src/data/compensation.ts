/**
 * The hotel's operating currency and the compensation types staff can log.
 * Shared by the web pages and the phone prototypes. Amounts are never converted:
 * each logged entry keeps the currency it was logged in.
 */
import { useSyncExternalStore } from "react";

export const CURRENCIES = [
  "USD (US Dollar)", "AED (UAE Dirham)", "SAR (Saudi Riyal)", "QAR (Qatari Riyal)", "OMR (Omani Rial)",
  "BHD (Bahraini Dinar)", "KWD (Kuwaiti Dinar)", "GBP (British Pound)", "EUR (Euro)", "CHF (Swiss Franc)",
  "INR (Indian Rupee)", "PHP (Philippine Peso)", "IDR (Indonesian Rupiah)",
];
export const currencyCode = (label: string) => label.split(" ")[0];
export const currencyLabel = (code: string) => CURRENCIES.find((c) => currencyCode(c) === currencyCode(code)) ?? CURRENCIES[0];

export const money = (amount: number, code: string) => `${code} ${amount.toLocaleString("en-US", { maximumFractionDigits: 3 })}`;

export type CompType = { id: number; name: string; amount: number };
/** what was given, saved on the task */
export type CompValue = { type: string; amount: number; currency: string };

type Settings = { currency: string; types: CompType[]; allowOther: boolean };

const DEFAULTS: Settings = {
  currency: "USD",
  allowOther: true,
  types: [
    ["Chocolate Cake", 10], ["Fruit Platter", 10], ["Date Box", 10], ["Non-Alcoholic Sparkling Beverage", 10],
    ["Prosecco", 20], ["Champagne", 50], ["Room Upgrade", 100], ["Resort Credit", 500], ["Premium Resort Credit", 1000],
  ].map(([name, amount], i) => ({ id: i + 1, name: name as string, amount: amount as number })),
};

const KEY = "alfon.compensation";

function read(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...DEFAULTS, ...JSON.parse(raw) };
  } catch {
    /* storage unavailable */
  }
  return DEFAULTS;
}

let state = read();
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function set(patch: Partial<Settings>) {
  state = { ...state, ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

export const useCompensationSettings = () => useSyncExternalStore(subscribe, () => state);

export const setHotelCurrency = (code: string) => set({ currency: currencyCode(code) });
export const setAllowOther = (allowOther: boolean) => set({ allowOther });
export const deleteCompType = (id: number) => set({ types: state.types.filter((t) => t.id !== id) });

/** adds a new type, or updates the one with this id */
export function saveCompType({ id, name, amount }: { id?: number; name: string; amount: number }) {
  const next = { id: id ?? Math.max(0, ...state.types.map((t) => t.id)) + 1, name: name.trim(), amount };
  set({ types: id ? state.types.map((t) => (t.id === id ? next : t)) : [...state.types, next] });
}

/** a positive, non-zero amount, or null */
export function parseAmount(text: string): number | null {
  const v = text.trim().replace(/,/g, "");
  if (!/^(\d+(\.\d{1,3})?|\.\d{1,3})$/.test(v)) return null;
  return Number(v) > 0 ? Number(v) : null;
}

export const AMOUNT_ERROR = "Enter an amount greater than 0.";

export function nameError(name: string, id?: number): string {
  const n = name.trim().toLowerCase();
  if (!n) return "Enter a name.";
  if (n === "other") return "Use the Other switch for this.";
  return state.types.some((t) => t.id !== id && t.name.toLowerCase() === n) ? "This name is already in the list." : "";
}

/* ---------- logging against a task ---------- */

export const OTHER = "Other";
export const compOption = (t: CompType, code: string) => `${t.name} — ${money(t.amount, code)}`;
export const compOptions = (s: Settings) => [...s.types.map((t) => compOption(t, s.currency)), ...(s.allowOther ? [OTHER] : [])];

/** the entry for the picked option, or null while the form is not complete */
export function compValue(s: Settings, choice: string, otherText: string, otherAmount: string): CompValue | null {
  if (choice === OTHER) {
    const amount = parseAmount(otherAmount);
    return s.allowOther && otherText.trim() && amount ? { type: `Other — ${otherText.trim()}`, amount, currency: s.currency } : null;
  }
  const t = s.types.find((x) => compOption(x, s.currency) === choice);
  return t ? { type: t.name, amount: t.amount, currency: s.currency } : null;
}
