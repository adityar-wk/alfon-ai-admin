import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { X } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Page, Input, RoomNo } from "../components/ui";
import { DateChip, MarkLine, NeedPill } from "../components/GuestIntel";
import { GUESTS } from "../data/guests";
import { dateKey, dateLabel, onDay, setNeedStatus, useNeeds } from "../data/guestIntel";
import { usePersona } from "../persona";
import { useSelectedDate } from "../dateContext";

/** Anticipated Needs list: one row per need with date, guest, room and the need (spec section 06). Filter by date. */
export default function AnticipatedNeeds() {
  const { me } = usePersona();
  const { date: appDate } = useSelectedDate();
  const needs = useNeeds();
  // opened from a guest profile it starts on that guest; remove the chip to see every guest
  const [params, setParams] = useSearchParams();
  const guestFilter = GUESTS.find((g) => String(g.id) === params.get("guest"));
  const [day, setDay] = useState("");

  const guestOf = (id: number) => GUESTS.find((g) => g.id === id);
  const rows = useMemo(
    () =>
      needs
        .filter((n) => !guestFilter || n.guestId === guestFilter.id)
        .filter((n) => { const g = guestOf(n.guestId); return !!g && onDay(g, n.when, day); })
        .sort((x, y) => dateKey(guestOf(x.guestId)!, x.when) - dateKey(guestOf(y.guestId)!, y.when) || x.guestId - y.guestId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [needs, guestFilter, day],
  );

  return (
    <>
      <Topbar title="Anticipated Needs" />
      <Page>
        <p className="mb-4 max-w-3xl text-[14px] text-ink-secondary">Tips on what guests may appreciate, which they did not ask for. Filter by date, for example a day's arrivals, to prepare in one view. Acting on a tip is the hotel's choice.</p>
        <div className="flex flex-wrap items-center gap-3">
          {guestFilter && (
            <span className="inline-flex h-10 items-center gap-2 rounded-full bg-brand-tint pl-4 pr-2 text-[13px] font-medium text-brand">
              Guest: {guestFilter.name}
              <button onClick={() => setParams({}, { replace: true })} aria-label="Remove guest filter" className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white">
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          )}
          <div className="w-[160px] shrink-0">
            <Input aria-label="Date" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 text-[12px] text-ink-tertiary">
          <span>{rows.length} {rows.length === 1 ? "anticipated need" : "anticipated needs"}</span>
          {(guestFilter || day) && (
            <button onClick={() => { setParams({}, { replace: true }); setDay(""); }} className="flex items-center gap-1 font-medium text-brand">
              <X className="h-3.5 w-3.5" /> Reset filters
            </button>
          )}
        </div>

        <div className="mt-2 rounded-card border border-line bg-white shadow-card">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[12px] text-ink-secondary">
                <th className="w-[130px] px-5 py-3 font-medium">Date</th>
                <th className="w-[170px] px-5 py-3 font-medium">Guest</th>
                <th className="w-[80px] px-5 py-3 font-medium">Room</th>
                <th className="px-5 py-3 font-medium">Anticipated need</th>
                <th className="w-[150px] px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((n) => {
                const g = guestOf(n.guestId)!;
                return (
                  <tr key={n.id} className="border-b border-line/60 align-top last:border-0">
                    <td className="px-5 py-3.5"><DateChip label={dateLabel(g, n.when)} /></td>
                    <td className="px-5 py-3.5">
                      <Link to={`/guests/${g.id}`} className="font-medium text-ink hover:text-brand">{g.name}</Link>
                    </td>
                    <td className="px-5 py-3.5 text-ink-secondary">{g.room && <RoomNo room={g.room} />}</td>
                    <td className="px-5 py-3.5">
                      <div className={n.status === "Pending" ? "text-ink" : "text-ink-tertiary"}>{n.text}</div>
                      <MarkLine status={n.status} by={n.by} at={n.at} />
                      {n.msg && (
                        <Link to={`/guest-chats?guest=${g.id}`} className="mt-0.5 inline-block text-[12px] font-medium text-brand hover:underline" title={n.msg}>View message</Link>
                      )}
                    </td>
                    <td className="px-5 py-3.5"><NeedPill status={n.status} onChange={(st) => setNeedStatus(n.id, st, me.name, appDate)} /></td>
                  </tr>
                );
              })}
              {!rows.length && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] text-ink-tertiary">No anticipated needs for this filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Page>
    </>
  );
}
