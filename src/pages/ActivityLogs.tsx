import { useState } from "react";
import { Search, Download, X } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { Page, Button, Field, Input, Modal, Select } from "../components/ui";
import { ACTIVITY_LOG, LOG_ACTIONS, inRange, isoDay, logCsv, logTime } from "../data/activityLog";
import { appNow } from "../appToday";

/** Hotel Admin: every change made in the hotel, newest first, with a CSV download by date range. */
export default function ActivityLogs() {
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("All actions");
  const [day, setDay] = useState("");
  const [downloadOpen, setDownloadOpen] = useState(false);

  const q = query.trim().toLowerCase();
  const list = ACTIVITY_LOG.filter(
    (e) =>
      (action === "All actions" || e.action === action) &&
      (!day || isoDay(e.at) === day) &&
      (!q || `${e.staff} ${e.record}`.toLowerCase().includes(q)),
  );
  const filtered = !!(q || day || action !== "All actions");

  return (
    <>
      <Topbar title="Activity Logs" />
      <Page>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
            <Input className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search record, guest, room, staff" />
          </div>
          <div className="w-[150px] shrink-0">
            <Select aria-label="Action" value={action} onChange={(e) => setAction(e.target.value)}>
              <option>All actions</option>
              {LOG_ACTIONS.map((a) => <option key={a}>{a}</option>)}
            </Select>
          </div>
          <div className="w-[160px] shrink-0">
            <Input aria-label="Date" type="date" value={day} max={isoDay(appNow())} onChange={(e) => setDay(e.target.value)} />
          </div>
          <Button variant="outline" className="shrink-0" onClick={() => setDownloadOpen(true)}>
            <Download className="h-4 w-4" /> Download CSV
          </Button>
        </div>

        <div className="mt-3 flex items-center gap-3 text-[12px] text-ink-tertiary">
          <span>{list.length} {list.length === 1 ? "entry" : "entries"}</span>
          {filtered && (
            <button onClick={() => { setQuery(""); setAction("All actions"); setDay(""); }} className="flex items-center gap-1 font-medium text-brand">
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>

        <div className="mt-2 overflow-x-auto rounded-card border border-line bg-white shadow-card">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[12px] text-ink-secondary">
                <th className="w-[190px] px-5 py-3 font-medium">Time</th>
                <th className="w-[170px] px-5 py-3 font-medium">Staff</th>
                <th className="px-5 py-3 font-medium">Record</th>
              </tr>
            </thead>
            <tbody>
              {list.map((e) => (
                <tr key={e.id} className="border-b border-line/70 last:border-0">
                  <td className="whitespace-nowrap px-5 py-3 text-ink-secondary">{logTime(e.at)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-ink">{e.staff}</td>
                  <td className="px-5 py-3 text-ink">{e.record}</td>
                </tr>
              ))}
              {!list.length && (
                <tr><td colSpan={3} className="px-5 py-12 text-center text-ink-tertiary">No activity matches these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Page>

      {downloadOpen && <DownloadModal defaultDay={day} onClose={() => setDownloadOpen(false)} />}
    </>
  );
}

function DownloadModal({ defaultDay, onClose }: { defaultDay: string; onClose: () => void }) {
  const today = isoDay(appNow());
  const weekAgo = isoDay(new Date(Date.now() - 6 * 86_400_000));
  const [from, setFrom] = useState(defaultDay || weekAgo);
  const [to, setTo] = useState(defaultDay || today);
  const valid = !!from && !!to && from <= to;
  const entries = valid ? ACTIVITY_LOG.filter((e) => inRange(e, from, to)) : [];

  const download = () => {
    const blob = new Blob(["﻿" + logCsv(entries)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `alfon-activity-log_${from}_${to}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    onClose();
  };

  return (
    <Modal
      title="Download activity log"
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button disabled={!entries.length} className="disabled:opacity-40" onClick={download}>
            <Download className="h-4 w-4" /> Download CSV
          </Button>
        </>
      }
    >
      <p className="text-[13px] text-ink-secondary">Choose the dates to include. The file has every action in that range, with date, time, staff, action and record.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="From">
          <Input type="date" value={from} max={to || today} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label="To">
          <Input type="date" value={to} min={from} max={today} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>
      <p className={`mt-3 text-[12.5px] ${valid ? "text-ink-secondary" : "text-danger"}`}>
        {!valid ? "The From date must be on or before the To date." : entries.length ? `${entries.length} entries will be downloaded.` : "There is no activity in these dates."}
      </p>
    </Modal>
  );
}
