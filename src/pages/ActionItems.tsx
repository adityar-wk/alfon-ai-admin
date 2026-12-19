import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Download, X } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Page, Button, Input, Select, RoomNo } from "../components/ui";
import { DateChip, TickPill } from "../components/GuestIntel";
import { downloadPdf, downloadXlsx } from "../components/exportFiles";
import { GUESTS } from "../data/guests";
import { createdLabel, dateKey, dateLabel, isoDay, longDay, onDay, setActionDone, useActionItems } from "../data/guestIntel";
import { canonDept, usePersona } from "../persona";
import { useSelectedDate } from "../dateContext";

const STATUSES = ["All statuses", "Pending", "Done"] as const;
const COLS = ["Date", "Time", "Created at", "Guest", "Room", "Department", "Action item", "Status", "Done by"];
const WIDTHS = [8, 5, 10, 12, 5, 11, 26, 7, 16];

/** Action Items list: what guests asked for before arrival, by department and date (spec section 05) */
export default function ActionItems() {
  const { me, manager, scopeDepts, inScope } = usePersona();
  const { date: appDate } = useSelectedDate();
  const items = useActionItems();
  // opened from a guest profile it starts on that guest; remove the chip to see every guest
  const [params, setParams] = useSearchParams();
  const guestFilter = GUESTS.find((g) => String(g.id) === params.get("guest"));
  const [day, setDay] = useState("");
  const [dept, setDept] = useState("All departments");
  const [status, setStatus] = useState<(typeof STATUSES)[number]>("All statuses");

  const guestOf = (id: number) => GUESTS.find((g) => g.id === id);
  const visible = items.filter((a) => inScope(a.dept));
  const depts = manager ? scopeDepts : Array.from(new Set(visible.map((a) => canonDept(a.dept)))).sort();

  const rows = useMemo(
    () =>
      visible
        .filter((a) => !guestFilter || a.guestId === guestFilter.id)
        .filter((a) => { const g = guestOf(a.guestId); return !!g && onDay(g, a.day, day); })
        .filter((a) => dept === "All departments" || canonDept(a.dept) === dept)
        .filter((a) => status === "All statuses" || a.status === status)
        .sort((x, y) => dateKey(guestOf(x.guestId)!, x.day) - dateKey(guestOf(y.guestId)!, y.day) || x.guestId - y.guestId),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, guestFilter, day, dept, status, manager, scopeDepts],
  );

  const dayLabel = day ? longDay(new Date(day + "T00:00:00")) : "All dates";
  const meta = [`Guest: ${guestFilter?.name ?? "All guests"}`, `Date: ${dayLabel}`, `Department: ${dept}`, `Status: ${status === "All statuses" ? "All" : status}`];
  const exportRows = rows.map((a) => {
    const g = guestOf(a.guestId)!;
    return [dateLabel(g, a.day), a.time ?? "", createdLabel(g, a), g.name, g.room, a.dept, a.text, a.status, a.status === "Done" && a.by ? `${a.by} (${a.at})` : ""];
  });
  const stem = `action-items${guestFilter ? `_${guestFilter.name.toLowerCase().replace(/\s+/g, "-")}` : ""}${day ? `_${day}` : ""}`;
  const filtered = !!guestFilter || !!day || dept !== "All departments" || status !== "All statuses";

  return (
    <>
      <Topbar title="Action Items" />
      <Page>
        <p className="mb-4 max-w-3xl text-[14px] text-ink-secondary">What guests asked for before arrival, listed for the department and the date. Nothing here sends a notification; the team works through the list.</p>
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
          <div className="w-[180px] shrink-0">
            <Select aria-label="Department" value={dept} onChange={(e) => setDept(e.target.value)}>
              <option>All departments</option>
              {depts.map((d) => <option key={d}>{d}</option>)}
            </Select>
          </div>
          <div className="w-[150px] shrink-0">
            <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as (typeof STATUSES)[number])}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" onClick={() => downloadPdf({ key: "action-items", title: "Action Items", cols: COLS, widths: WIDTHS }, exportRows, meta)}>
              <Download className="h-4 w-4" /> PDF
            </Button>
            <Button variant="outline" onClick={() => downloadXlsx(`${stem}.xlsx`, "Action Items", "Action Items", meta, COLS, exportRows)}>
              <Download className="h-4 w-4" /> Excel
            </Button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-3 text-[12px] text-ink-tertiary">
          <span>{rows.length} {rows.length === 1 ? "action item" : "action items"}</span>
          {filtered && (
            <button onClick={() => { setParams({}, { replace: true }); setDay(""); setDept("All departments"); setStatus("All statuses"); }} className="flex items-center gap-1 font-medium text-brand">
              <X className="h-3.5 w-3.5" /> Reset filters
            </button>
          )}
        </div>

        <div className="mt-2 overflow-x-auto rounded-card border border-line bg-white shadow-card">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[12px] text-ink-secondary">
                <th className="w-[190px] px-5 py-3 font-medium">Date (Created at)</th>
                <th className="w-[170px] px-5 py-3 font-medium">Guest</th>
                <th className="w-[80px] px-5 py-3 font-medium">Room</th>
                <th className="w-[150px] px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Action item</th>
                <th className="w-[190px] px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const g = guestOf(a.guestId)!;
                const done = a.status === "Done";
                return (
                  <tr key={a.id} className="border-b border-line/60 align-top last:border-0">
                    <td className="px-5 py-3.5">
                      <DateChip label={dateLabel(g, a.day)} />
                      {a.time && <span className="ml-2 text-[12px] text-ink-secondary">{a.time}</span>}
                      <div className="mt-1 text-[11px] text-ink-tertiary">({createdLabel(g, a)})</div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link to={`/guests/${g.id}`} className="font-medium text-ink hover:text-brand">{g.name}</Link>
                    </td>
                    <td className="px-5 py-3.5 text-ink-secondary">{g.room && <RoomNo room={g.room} />}</td>
                    <td className="px-5 py-3.5 text-ink-secondary">{a.dept}</td>
                    <td className="px-5 py-3.5">
                      <div className={done ? "text-ink-tertiary" : "text-ink"}>{a.text}</div>
                      {a.msg && (
                        <Link to={`/guest-chats?guest=${g.id}`} className="mt-0.5 inline-block text-[12px] font-medium text-brand hover:underline" title={a.msg}>View message</Link>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <TickPill done={done} onToggle={() => setActionDone(a.id, !done, me.name, appDate)} />
                      {done && a.by && <div className="mt-1 text-[11px] text-green-600">{a.by} · {a.at}</div>}
                    </td>
                  </tr>
                );
              })}
              {!rows.length && (
                <tr><td colSpan={6} className="px-5 py-10 text-center text-[13px] text-ink-tertiary">No action items for this filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Page>
    </>
  );
}
