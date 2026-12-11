import { CHECKED_OUT_GUESTS, GUEST_STAYS, PRE_ARRIVAL_GUESTS } from "./data";
import { mockPhone, type ChatGuest, type ChatStage } from "../data/newChat";
import type { ChatStatus } from "./mobile";

/** Every guest the mobile app knows about, for the "pick a guest" step of New Chat. `created` are guests added during this session. */
export function chatGuestsFor(inHouse: { name: string; room: string }[], created: ChatGuest[]): ChatGuest[] {
  const seen = new Set<string>();
  const out: ChatGuest[] = [];
  const add = (g: ChatGuest) => {
    if (seen.has(g.name)) return;
    seen.add(g.name);
    out.push(g);
  };
  for (const g of inHouse) {
    const stay = GUEST_STAYS[g.name];
    add({ ref: g.name, name: g.name, phone: mockPhone(g.name), checkIn: stay?.checkIn ?? "—", checkOut: stay?.checkOut ?? "—", stage: "In-House", room: g.room });
  }
  for (const g of PRE_ARRIVAL_GUESTS) {
    add({ ref: g.name, name: g.name, phone: mockPhone(g.name), checkIn: g.checkIn, checkOut: g.checkOut, stage: "Pre-Arrival", room: g.room });
  }
  for (const g of CHECKED_OUT_GUESTS) {
    add({ ref: g.name, name: g.name, phone: mockPhone(g.name), checkIn: g.checkIn, checkOut: g.checkOut, stage: "Checked-Out", room: g.room });
  }
  created.forEach(add);
  return out;
}

export const chatStatusOf = (stage: ChatStage): ChatStatus => (stage === "Pre-Arrival" ? "Pre-Arrival" : stage === "Checked-Out" ? "Checked Out" : "In-House");
