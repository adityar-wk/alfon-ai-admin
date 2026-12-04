import { useState, type ReactNode } from "react";
import { ArrowLeft, Check, UserPlus } from "lucide-react";
import { Button, Field, Input, Modal, PhoneInput, Select } from "./ui";
import { Sheet } from "../linestaff/mobile";
import { CHAT_STAGES, matchGuests, type ChatGuest, type ChatStage, type NewChatResult } from "../data/newChat";

const STAGE_TONE: Record<ChatStage, string> = {
  "Pre-Arrival": "bg-blue-50 text-blue-600",
  "In-House": "bg-[#F0FDF4] text-[#16A34A]",
  "Checked-Out": "bg-subtle text-ink-secondary",
};

/**
 * New Chat, in two steps.
 *  1. Guest details: name, WhatsApp number, room (optional), guest status.
 *  2. Pick the guest on file this chat belongs to, or create a new guest profile.
 * `layout` only changes the shell: a centred dialog on the web, a bottom sheet in the mobile app.
 */
export function NewChatFlow({
  layout,
  guests,
  onClose,
  onStart,
}: {
  layout: "modal" | "sheet";
  guests: ChatGuest[];
  onClose: () => void;
  onStart: (result: NewChatResult) => void;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [code, setCode] = useState("+971");
  const [number, setNumber] = useState("");
  const [room, setRoom] = useState("");
  const [stage, setStage] = useState<ChatStage | "">("");
  const [pick, setPick] = useState<string | "new" | null>(null);

  const valid = name.trim().length > 1 && number.replace(/\D/g, "").length >= 6 && stage !== "";
  const matches = step === 2 ? matchGuests(guests, name, number) : [];

  const start = () => {
    if (!stage || !pick) return;
    if (pick === "new") {
      onStart({ kind: "new", name: name.trim(), code, number: number.trim(), room: room.trim(), stage });
      return;
    }
    const guest = guests.find((g) => g.ref === pick);
    if (guest) onStart({ kind: "existing", guest });
  };

  const actions1 = (
    <>
      <Button variant="outline" onClick={onClose} className={layout === "sheet" ? "flex-1" : ""}>Cancel</Button>
      <Button disabled={!valid} className={`disabled:opacity-40 ${layout === "sheet" ? "flex-1" : ""}`} onClick={() => { setPick(null); setStep(2); }}>
        Next
      </Button>
    </>
  );
  const actions2 = (
    <>
      <Button variant="outline" onClick={onClose} className={layout === "sheet" ? "flex-1" : ""}>Cancel</Button>
      <Button disabled={!pick} className={`disabled:opacity-40 ${layout === "sheet" ? "flex-1" : ""}`} onClick={start}>
        Start Chat
      </Button>
    </>
  );

  const body: ReactNode =
    step === 1 ? (
      <>
        <Field label="Guest Name" required>
          <Input autoFocus={layout === "modal"} value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter guest full name" />
        </Field>
        <Field className="mt-3" label="WhatsApp Number" required>
          <PhoneInput code={code} number={number} onChange={(c, n) => { setCode(c); setNumber(n); }} placeholder="50 000 0000" />
        </Field>
        <Field className="mt-3" label="Room Number" hint="Optional. Can be assigned later">
          <Input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="e.g. 1608" />
        </Field>
        <Field className="mt-3" label="Guest Status" required>
          <Select value={stage} onChange={(e) => setStage(e.target.value as ChatStage)}>
            <option value="" disabled>Select guest status</option>
            {CHAT_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </Field>
      </>
    ) : (
      <>
        <button
          type="button"
          onClick={() => setStep(1)}
          className="mb-3 flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Edit details
        </button>
        <p className="text-[13px] text-ink-secondary">
          {matches.length > 0
            ? <>We found {matches.length} {matches.length === 1 ? "guest" : "guests"} that could be <span className="font-semibold text-ink">{name.trim()}</span>. Pick one, or create a new profile.</>
            : <>No guest on file matches <span className="font-semibold text-ink">{name.trim()}</span>. You can create a new guest profile.</>}
        </p>

        <div role="radiogroup" aria-label="Matching guests" className="mt-3 space-y-2">
          {matches.map((g) => {
            const on = pick === g.ref;
            return (
              <button
                key={g.ref}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setPick(g.ref)}
                className={`flex w-full items-start gap-3 rounded-card border p-3 text-left transition-colors ${on ? "border-brand bg-brand-tint" : "border-line bg-white hover:bg-subtle/60"}`}
              >
                <Radio on={on} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-[14px] font-semibold text-ink">{g.name}</span>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${STAGE_TONE[g.stage]}`}>{g.stage}</span>
                  </span>
                  <span className="mt-0.5 block text-[12px] text-ink-secondary">{g.phone}</span>
                  <span className="mt-1.5 grid grid-cols-2 gap-2 text-[12px]">
                    <span><span className="block text-ink-tertiary">Check-In</span><span className="font-medium text-ink">{g.checkIn}</span></span>
                    <span><span className="block text-ink-tertiary">Check-Out</span><span className="font-medium text-ink">{g.checkOut}</span></span>
                  </span>
                </span>
              </button>
            );
          })}

          <button
            type="button"
            role="radio"
            aria-checked={pick === "new"}
            onClick={() => setPick("new")}
            className={`flex w-full items-center gap-3 rounded-card border border-dashed p-3 text-left transition-colors ${pick === "new" ? "border-brand bg-brand-tint" : "border-line bg-white hover:bg-subtle/60"}`}
          >
            <Radio on={pick === "new"} />
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><UserPlus className="h-4 w-4" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-[14px] font-semibold text-ink">Create New Guest Profile</span>
              <span className="block truncate text-[12px] text-ink-secondary">{name.trim()} · {code} {number.trim()}</span>
            </span>
          </button>
        </div>
      </>
    );

  if (layout === "sheet") {
    return (
      <Sheet title={step === 1 ? "New chat" : "Select guest"} onClose={onClose}>
        {body}
        <div className="mt-5 flex gap-2">{step === 1 ? actions1 : actions2}</div>
      </Sheet>
    );
  }
  return (
    <Modal title={step === 1 ? "Start New Guest Conversation" : "Select Guest"} onClose={onClose} footer={step === 1 ? actions1 : actions2}>
      {body}
    </Modal>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <span className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${on ? "border-brand bg-brand text-white" : "border-line bg-white"}`}>
      {on && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}
