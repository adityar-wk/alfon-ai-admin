import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import type { NeedStatus } from "../data/guestIntel";

/** small salmon chip with the day the item is for: "Today", "Sep 24" or "Whole stay" */
export function DateChip({ label }: { label: string }) {
  return <span className="whitespace-nowrap rounded-full bg-brand-tint px-2 py-0.5 text-[11px] font-medium text-brand">{label}</span>;
}

const BOX = "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border";

/** the Pending / Done pill with its tick box. One click ticks Done, another click puts it back to Pending. */
export function TickPill({ done, onToggle }: { done: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={done}
      title={done ? "Mark as Pending" : "Mark as Done"}
      className={`inline-flex w-[84px] items-center justify-center gap-1.5 rounded-full border py-1 text-[12px] font-medium transition-colors ${
        done ? "border-green-200 bg-green-50 text-green-700" : "border-line bg-white text-ink-secondary hover:bg-subtle"
      }`}
    >
      <span className={`${BOX} ${done ? "border-green-600 bg-green-600 text-white" : "border-[#D1D5DB] bg-white"}`}>
        {done && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
      </span>
      {done ? "Done" : "Pending"}
    </button>
  );
}

const NEED_STYLE: Record<NeedStatus, string> = {
  Pending: "border-line bg-white text-ink-secondary hover:bg-subtle",
  Done: "border-green-200 bg-green-50 text-green-700",
  "Not needed": "border-line bg-subtle text-ink-secondary",
};

/** Pending / Done / Not needed. Click the pill to choose; the pick stays in place on the list. */
export function NeedPill({ status, onChange }: { status: NeedStatus; onChange: (s: NeedStatus) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  const pick = (s: NeedStatus) => {
    setOpen(false);
    if (s !== status) onChange(s);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Change status"
        className={`inline-flex min-w-[84px] items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors ${NEED_STYLE[status]}`}
      >
        <span
          className={`${BOX} ${status === "Done" ? "border-green-600 bg-green-600 text-white" : status === "Not needed" ? "border-[#9CA3AF] bg-[#9CA3AF] text-white" : "border-[#D1D5DB] bg-white"}`}
        >
          {status === "Done" && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
          {status === "Not needed" && <X className="h-2.5 w-2.5" strokeWidth={3.5} />}
        </span>
        {status}
      </button>
      {open && (
        <div role="listbox" className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-line bg-white p-1.5 shadow-lg">
          {(["Pending", "Done", "Not needed"] as NeedStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              role="option"
              aria-selected={s === status}
              onClick={() => pick(s)}
              className="flex w-full items-center justify-between rounded-control px-2.5 py-2 text-left text-[13px] text-ink hover:bg-subtle"
            >
              {s}
              {s === status && <Check className="h-4 w-4 text-brand" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** the small line under a tip: who ticked it and when, in green for Done and grey for Not needed */
export function MarkLine({ status, by, at }: { status: NeedStatus | "Pending" | "Done"; by?: string; at?: string }) {
  if (status === "Pending" || !by) return null;
  const text = status === "Not needed" ? `Not needed, marked by ${by} · ${at}` : `Done by ${by} · ${at}`;
  return <div className={`mt-0.5 text-[11px] ${status === "Done" ? "text-green-600" : "text-ink-tertiary"}`}>{text}</div>;
}
