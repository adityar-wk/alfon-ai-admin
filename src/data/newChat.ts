/** Shared by every "New Chat" entry point (web top bar, mobile Chats). */

export type ChatStage = "Pre-Arrival" | "In-House" | "Checked-Out";
export const CHAT_STAGES: ChatStage[] = ["Pre-Arrival", "In-House", "Checked-Out"];

/** A guest the hotel already has on file, as shown in the "pick a guest" step. */
export type ChatGuest = {
  /** the caller's own handle for this guest (an id on web, a name on mobile) */
  ref: string;
  name: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  stage: ChatStage;
  room: string;
};

export type NewChatResult =
  | { kind: "existing"; guest: ChatGuest }
  | { kind: "new"; name: string; code: string; number: string; room: string; stage: ChatStage };

/** Demo phone numbers for guests whose record only holds an email. Same name, same number. */
export function mockPhone(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 10000;
  return `+1 212 555 ${String(h).padStart(4, "0")}`;
}

export const phoneOf = (name: string, contact?: string) => (contact && contact.trim().startsWith("+") ? contact.trim() : mockPhone(name));

const digits = (s: string) => s.replace(/\D/g, "");
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 1);

/** Guests whose name resembles what was typed (or whose number matches), best match first. */
export function matchGuests(all: ChatGuest[], name: string, number: string): ChatGuest[] {
  const q = name.trim().toLowerCase();
  const qWords = words(q);
  const qDigits = digits(number);
  return all
    .map((g) => {
      const n = g.name.toLowerCase();
      let score = 0;
      if (qDigits.length >= 6 && digits(g.phone).endsWith(qDigits.slice(-7))) score += 5;
      if (n === q) score += 4;
      else if (q && (n.includes(q) || q.includes(n))) score += 3;
      else if (qWords.some((w) => words(n).includes(w))) score += 1;
      return { g, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.g.name.localeCompare(b.g.name))
    .map((x) => x.g);
}
