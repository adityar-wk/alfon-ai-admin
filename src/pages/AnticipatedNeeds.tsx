import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "../components/Topbar";
import { Page, Input, RoomNo } from "../components/ui";
import { DateChip, MarkLine, NeedPill } from "../components/GuestIntel";
import { GUESTS } from "../data/guests";
import { isoDay, onDay, setNeedStatus, useNeeds, whenLabel } from "../data/guestIntel";
import { usePersona } from "../persona";
import { useSelectedDate } from "../dateContext";

/** Anticipated Needs list: one row per need with date, guest, room and the need (spec section 06). Filter by date. */
export default function AnticipatedNeeds() {
  const { me } = usePersona();
  const { date: today } = useSelectedDate();
  const needs = useNeeds();
  const [day, setDay] = useState(isoDay(today));

  const guestOf = (id: number) => GUESTS.find((g) => g.id === id);
  const rows = useMemo(
    () =>
      needs
        .filter((n) => onDay(n.when, today, day))
        .sort((x, y) => (typeof x.when === "number" ? x.when : x.when.from) - (typeof y.when === "number" ? y.when : y.when.from)),
    [needs, day, today],
  );

  return (
    <>
      <Topbar title="Anticipated Needs" />
      <Page>
        <p className="mb-4 max-w-3xl text-[14px] text-ink-secondary">Tips on what guests may appreciate, which they did not ask for. Filter by date, for example today's arrivals, to prepare in one view. Acting on a tip is the hotel's choice.</p>
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-[160px] shrink-0">
            <Input aria-label="Date" type="date" value={day} onChange={(e) => setDay(e.target.value)} />
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 text-[12px] text-ink-tertiary">
          <span>{rows.length} {rows.length === 1 ? "anticipated need" : "anticipated needs"}</span>
          {day && <button onClick={() => setDay("")} className="font-medium text-brand">Show all dates</button>}
          {day !== isoDay(today) && <button onClick={() => setDay(isoDay(today))} className="font-medium text-brand">Back to today</button>}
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
                const g = guestOf(n.guestId);
                return (
                  <tr key={n.id} className="border-b border-line/60 align-top last:border-0">
                    <td className="px-5 py-3.5"><DateChip label={whenLabel(n.when, today)} /></td>
                    <td className="px-5 py-3.5">
                      {g ? <Link to={`/guests/${g.id}`} className="font-medium text-ink hover:text-brand">{g.name}</Link> : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-ink-secondary">{g && <RoomNo room={g.room} />}</td>
                    <td className="px-5 py-3.5">
                      <div className={n.status === "Pending" ? "text-ink" : "text-ink-tertiary"}>{n.text}</div>
                      <MarkLine status={n.status} by={n.by} at={n.at} />
                      {n.msg && g && (
                        <Link to={`/guest-chats?guest=${g.id}`} className="mt-0.5 inline-block text-[12px] font-medium text-brand hover:underline" title={n.msg}>View message</Link>
                      )}
                    </td>
                    <td className="px-5 py-3.5"><NeedPill status={n.status} onChange={(st) => setNeedStatus(n.id, st, me.name)} /></td>
                  </tr>
                );
              })}
              {!rows.length && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-[13px] text-ink-tertiary">No anticipated needs for this date.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Page>
    </>
  );
}
