import { useMemo, useState } from "react";
import { Button, Field, Input, Modal, Select } from "./ui";
import { PersonFields, roomList, toDate, type Person } from "./NewGuestModal";

export type BookingStay = { room: string; checkIn: string; checkInTime: string; checkOut: string; checkOutTime: string };
export type PhoneValue = { code: string; number: string };

/**
 * One form for the two booking dialogs on Pre-Arrival.
 *  - "add": Add Guest to Booking. The new person shares the booking, so the booking number, room and stay are shown but locked.
 *  - "edit": Edit Booking. The guest, room and stay can be corrected; the booking number stays the same.
 * Times are the hotel's local time.
 */
export function BookingGuestModal({
  mode, booking, person, phone, stay, onClose, onSave,
}: {
  mode: "add" | "edit";
  booking: string;
  person: Person;
  phone: PhoneValue;
  stay: BookingStay;
  onClose: () => void;
  onSave: (person: Person, phone: PhoneValue, stay: BookingStay) => void;
}) {
  const [p, setP] = useState(person);
  const [ph, setPh] = useState(phone);
  const [s, setS] = useState(stay);
  const rooms = useMemo(() => {
    const all = roomList();
    return stay.room && !all.some((r) => r.room === stay.room) ? [...all, { room: stay.room, roomType: "" }] : all;
  }, [stay.room]);
  const locked = mode === "add";
  const setPerson = (k: keyof Person) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setP((x) => ({ ...x, [k]: e.target.value }));
  const setStay = (k: keyof BookingStay) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setS((x) => ({ ...x, [k]: e.target.value }));

  const datesBad = !!s.checkIn && !!s.checkOut && toDate(s.checkOut) <= toDate(s.checkIn);
  const valid = p.first.trim() && p.last.trim() && ph.number.replace(/\D/g, "").length >= 6 && s.checkIn && s.checkInTime && s.checkOut && s.checkOutTime && !datesBad;

  return (
    <Modal
      title={mode === "add" ? "Add Guest to Booking" : "Edit Booking"}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!valid} onClick={() => onSave(p, ph, s)} className="disabled:opacity-40">{mode === "add" ? "Add Guest" : "Save Changes"}</Button>
        </>
      }
    >
      <p className="-mt-1 mb-4 text-[13px] text-ink-secondary">
        {mode === "add"
          ? "Add another guest staying on this booking. They share its room and stay."
          : "Correct the guest, room or stay of this booking. The booking number stays the same. Times are the hotel's local time."}
      </p>
      <div className="space-y-4">
        <PersonFields v={p} onChange={setPerson} phone={ph} onPhone={setPh} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Booking Number" required><Input value={booking} disabled readOnly className="!bg-subtle !text-ink-secondary" /></Field>
          <Field label="Room Number">
            <Select value={s.room} onChange={setStay("room")} disabled={locked} className={locked ? "!bg-subtle !text-ink-secondary" : ""}>
              <option value="">Select a room</option>
              {rooms.map((r) => <option key={r.room} value={r.room}>{r.room}</option>)}
            </Select>
          </Field>
          <Field label="Check-in" required><Input type="date" value={s.checkIn} onChange={setStay("checkIn")} disabled={locked} className={locked ? "!bg-subtle !text-ink-secondary" : ""} /></Field>
          <Field label="Check-in time" required><Input type="time" value={s.checkInTime} onChange={setStay("checkInTime")} disabled={locked} className={locked ? "!bg-subtle !text-ink-secondary" : ""} /></Field>
          <Field label="Check-out" required><Input type="date" value={s.checkOut} onChange={setStay("checkOut")} disabled={locked} className={locked ? "!bg-subtle !text-ink-secondary" : ""} /></Field>
          <Field label="Check-out time" required><Input type="time" value={s.checkOutTime} onChange={setStay("checkOutTime")} disabled={locked} className={locked ? "!bg-subtle !text-ink-secondary" : ""} /></Field>
        </div>
        {datesBad && <p className="text-[12px] text-red-600">Check-out must be after check-in.</p>}
      </div>
    </Modal>
  );
}
