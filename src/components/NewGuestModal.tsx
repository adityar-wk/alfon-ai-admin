import { useMemo, useState } from "react";
import { Button, Field, Input, Modal, PhoneInput, Select } from "./ui";
import { GUESTS, type Guest } from "../data/guests";
import { ROOMS } from "../linestaff/data";

type Tab = "booking" | "secondary";

const DAY = 86400000;
export const toDate = (v: string) => { const [y, m, d] = v.split("-").map(Number); return new Date(y, m - 1, d); };
const dayLabel = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const dateOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** "14:00" becomes "2:00 PM" */
export const timeLabel = (t?: string) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

/** every room the hotel knows about, lowest number first */
export function roomList(): { room: string; roomType: string }[] {
  const all = new Map<string, string>();
  ROOMS.forEach((r) => all.set(r.number.replace(/^Room\s+/i, ""), r.roomType));
  GUESTS.forEach((g) => { if (g.room && !all.has(g.room)) all.set(g.room, g.roomType); });
  return Array.from(all, ([room, roomType]) => ({ room, roomType })).sort((a, b) => a.room.localeCompare(b.room, undefined, { numeric: true }));
}

const GENDERS = ["Not given", "Male", "Female", "Other"];

export type Person = { title: string; first: string; last: string; email: string; nationality: string; gender: string };

/** the person fields every guest form shares: name, WhatsApp number, email, nationality, gender */
export function PersonFields({
  v, onChange, phone, onPhone,
}: {
  v: Person;
  onChange: (k: keyof Person) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  phone: { code: string; number: string };
  onPhone: (p: { code: string; number: string }) => void;
}) {
  return (
    <>
      <div className="grid grid-cols-[1fr_1.5fr_1.5fr] gap-3">
        <Field label="Title"><Input value={v.title} onChange={onChange("title")} placeholder="e.g. Mr" /></Field>
        <Field label="First Name" required><Input value={v.first} onChange={onChange("first")} placeholder="e.g. Emma" /></Field>
        <Field label="Last Name" required><Input value={v.last} onChange={onChange("last")} placeholder="e.g. Davis" /></Field>
      </div>
      <Field label="WhatsApp Number" required>
        <PhoneInput code={phone.code} number={phone.number} placeholder="50 000 0000" onChange={(code, number) => onPhone({ code, number })} />
      </Field>
      <Field label="Email"><Input type="email" value={v.email} onChange={onChange("email")} placeholder="guest@example.com" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Nationality"><Input value={v.nationality} onChange={onChange("nationality")} placeholder="Not given" /></Field>
        <Field label="Gender"><Select value={v.gender} onChange={onChange("gender")}>{GENDERS.map((g) => <option key={g}>{g}</option>)}</Select></Field>
      </div>
    </>
  );
}

/**
 * Add New Guest.
 *  - New booking: the guest, the booking number, an optional room and the stay dates and times.
 *  - Secondary guest: another person on a booking that already exists. Find the booking by number; the stay is copied from it.
 */
export function NewGuestModal({ today, onClose, onAdd }: { today: Date; onClose: () => void; onAdd: (g: Guest) => void }) {
  const [tab, setTab] = useState<Tab>("booking");
  const [f, setF] = useState({
    title: "", first: "", last: "", email: "", nationality: "", gender: "Not given",
    booking: "", room: "", checkIn: "", checkInTime: "14:00", checkOut: "", checkOutTime: "12:00",
  });
  const [phone, setPhone] = useState({ code: "+971", number: "" });
  const [found, setFound] = useState<Guest | null | undefined>(undefined); // undefined: not searched yet, null: no match
  const rooms = useMemo(roomList, []);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  const find = () => {
    const b = f.booking.trim().toLowerCase();
    setFound(b ? GUESTS.find((g) => !g.secondary && g.booking?.toLowerCase() === b) ?? null : undefined);
  };

  const phoneOk = phone.number.replace(/\D/g, "").length >= 6;
  const personOk = f.first.trim() && f.last.trim() && phoneOk;
  const datesBad = !!f.checkIn && !!f.checkOut && toDate(f.checkOut) <= toDate(f.checkIn);
  const bookingOk = f.booking.trim() && f.checkIn && f.checkInTime && f.checkOut && f.checkOutTime && !datesBad;
  const valid = tab === "booking" ? personOk && bookingOk : personOk && !!found;

  const add = () => {
    const name = `${f.first.trim()} ${f.last.trim()}`;
    const base = {
      id: Math.max(0, ...GUESTS.map((g) => g.id)) + 1,
      name,
      initials: `${f.first.trim()[0]}${f.last.trim()[0]}`.toUpperCase(),
      contact: `${phone.code} ${phone.number.trim()}`,
      country: f.nationality.trim(),
      type: "Leisure" as const,
      last: null,
      tint: "bg-subtle text-ink-secondary",
      title: f.title.trim() || undefined,
      email: f.email.trim() || undefined,
      gender: f.gender === "Not given" ? undefined : f.gender,
    };
    if (tab === "secondary" && found) {
      onAdd({ ...base, room: found.room, roomType: found.roomType, from: found.from, to: found.to, nights: found.nights, status: found.status, booking: found.booking, year: found.year, checkInTime: found.checkInTime, checkOutTime: found.checkOutTime, secondary: true });
      return;
    }
    const inD = toDate(f.checkIn);
    const outD = toDate(f.checkOut);
    const t = dateOnly(today);
    const room = rooms.find((r) => r.room === f.room);
    onAdd({
      ...base,
      room: room?.room ?? "",
      roomType: room?.roomType ?? "",
      from: dayLabel(inD),
      to: dayLabel(outD),
      year: inD.getFullYear(),
      checkInTime: f.checkInTime,
      checkOutTime: f.checkOutTime,
      nights: Math.max(1, Math.round((outD.getTime() - inD.getTime()) / DAY)),
      status: inD > t ? "Arriving" : outD <= t ? "Checked Out" : "In House",
      booking: f.booking.trim(),
    });
  };

  const TabBtn = ({ id, label }: { id: Tab; label: string }) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      className={`h-9 flex-1 rounded-lg text-[13px] font-medium ${tab === id ? "bg-white text-ink shadow-sm" : "text-ink-secondary hover:text-ink"}`}
    >
      {label}
    </button>
  );

  const person = <PersonFields v={f} onChange={set} phone={phone} onPhone={setPhone} />;

  return (
    <Modal
      title="Add New Guest"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!valid} onClick={add} className="disabled:opacity-40">Add Guest</Button>
        </>
      }
    >
      <p className="-mt-1 mb-4 text-[13px] text-ink-secondary">Add a guest who is arriving or staying. Times are the hotel's local time.</p>
      <div className="mb-4 flex gap-1 rounded-xl bg-subtle p-1">
        <TabBtn id="booking" label="New booking" />
        <TabBtn id="secondary" label="Secondary guest" />
      </div>

      {tab === "booking" ? (
        <div className="space-y-4">
          {person}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Booking Number" required><Input value={f.booking} onChange={set("booking")} placeholder="e.g. W-1024" /></Field>
            <Field label="Room Number">
              <Select value={f.room} onChange={set("room")} className={f.room ? "" : "text-ink-tertiary"}>
                <option value="">Select a room</option>
                {rooms.map((r) => <option key={r.room} value={r.room}>{r.room}</option>)}
              </Select>
            </Field>
            <Field label="Check-in" required><Input type="date" value={f.checkIn} onChange={set("checkIn")} /></Field>
            <Field label="Check-in time" required><Input type="time" value={f.checkInTime} onChange={set("checkInTime")} /></Field>
            <Field label="Check-out" required><Input type="date" value={f.checkOut} onChange={set("checkOut")} /></Field>
            <Field label="Check-out time" required><Input type="time" value={f.checkOutTime} onChange={set("checkOutTime")} /></Field>
          </div>
          {datesBad && <p className="text-[12px] text-red-600">Check-out must be after check-in.</p>}
        </div>
      ) : (
        <div className="space-y-4">
          <Field label="Booking Number" required>
            <div className="flex gap-2">
              <Input
                value={f.booking}
                onChange={(e) => { set("booking")(e); setFound(undefined); }}
                onKeyDown={(e) => { if (e.key === "Enter") find(); }}
                placeholder="e.g. W-1024"
              />
              <Button type="button" variant="outline" onClick={find} className="shrink-0 px-5">Find</Button>
            </div>
          </Field>
          {found && (
            <p className="rounded-lg bg-green-50 px-3 py-2 text-[13px] text-green-700">
              Booking found: {found.name}{found.room && `, room ${found.room}`}, {found.from} to {found.to}.
            </p>
          )}
          {found === null && <p className="rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-600">No booking found with this number.</p>}
          {person}
        </div>
      )}
    </Modal>
  );
}
