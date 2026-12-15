"use client";

// Schedule (venue tools): hours day by day, and special days that differ from
// the usual week. Back from the old operator dashboard (Avi, 2026-12-09).
// Saved through the server onto the court fields the apps already read
// (scheduleEnabled, schedule, scheduleOverrides). With the switch off,
// players see the plain hours text from the Court page.

import { useEffect, useState } from "react";
import { Button } from "@/components/listing/ui";
import { LoadFailed, Locked, box, card, cardLead, cardTitle, useCourt, useOpen } from "@/components/owners/CourtShell";
import { useAction } from "@/components/owners/useAction";
import { OWN } from "@/lib/owners/config";
import { Hours, Special, Week, loadToolsPage, saveSchedule } from "@/lib/owners/status";

const D = OWN.dash;
const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const USUAL: Hours = { open: "06:00", close: "22:00" };
const time = "h-11 rounded-control border border-line bg-white px-3 text-[16px] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
const check = "h-5 w-5 accent-[#1A1A1A]";

export default function SchedulePage() {
  const { home } = useCourt();
  const open = useOpen("schedule");
  const [ready, setReady] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [week, setWeek] = useState<Week>({});
  const [special, setSpecial] = useState<Special>({});
  const [newDay, setNewDay] = useState("");
  const a = useAction(() => undefined);
  const courtId = home.courtId;

  const [loadFailed, setLoadFailed] = useState(false);
  const [timeErr, setTimeErr] = useState(false);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    if (!open) return;
    setLoadFailed(false);
    loadToolsPage({ courtId }).then((p) => {
      const s = p.schedule;
      setEnabled(Boolean(s?.enabled));
      // A court that never had a schedule starts from the usual week, so
      // turning it on never shows a week of "Closed".
      setWeek(s && Object.keys(s.week).length ? s.week : Object.fromEntries(DAYS.map((d) => [d, USUAL])));
      setSpecial(s?.special ?? {});
      setReady(true);
    }).catch(() => setLoadFailed(true));
  }, [open, courtId, again]);

  if (!open) return <Locked section="schedule" />;
  if (!ready && loadFailed) return <LoadFailed onRetry={() => setAgain((n) => n + 1)} />;
  if (!ready) return <div className="h-64 animate-pulse rounded-[10px] bg-surface-variant" aria-hidden="true" />;

  const today = new Date().toLocaleDateString("en-CA");
  const blank = (h: unknown) => { const x = h as { open?: string; close?: string; closed?: boolean } | null; return Boolean(x) && !x!.closed && (!x!.open || !x!.close); };
  const timesMissing = Object.values(week).some(blank) || Object.values(special).some(blank);
  const setDay = (d: string, v: Hours | null) => { a.clear(); setWeek((w) => ({ ...w, [d]: v })); };
  const setOne = (d: string, v: Special[string] | null) => {
    a.clear();
    setSpecial((s) => {
      const next = { ...s };
      if (v) next[d] = v; else delete next[d];
      return next;
    });
  };
  const pretty = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  return (
    <div>
      <section className={card}>
        <label className="flex cursor-pointer items-start gap-3">
          <input type="checkbox" className={`${check} mt-0.5`} checked={enabled} onChange={(e) => { a.clear(); setEnabled(e.target.checked); }} />
          <span>
            <span className="block text-[16px] font-bold text-ink">{D.schedOn}</span>
            <span className="block max-w-[40em] text-[15px] leading-[1.45] text-text-secondary">{D.schedOnBody}</span>
          </span>
        </label>
      </section>

      <section className={card}>
        <h2 className={cardTitle}>{D.weekTitle}</h2>
        <ul className={`${box} mt-4 max-w-[640px] divide-y divide-line`}>
          {DAYS.map((d) => {
            const h = week[d] ?? null;
            return (
              <li key={d} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                <label className="flex w-36 cursor-pointer items-center gap-3 text-[15px] font-medium text-ink">
                  <input type="checkbox" className={check} checked={Boolean(h)} onChange={(e) => setDay(d, e.target.checked ? USUAL : null)} />
                  {D.days[d]}
                </label>
                {h ? (
                  <span className="flex items-center gap-2 text-[15px] text-text-secondary">
                    <input type="time" aria-label={`${D.days[d]} opens`} className={time} value={h.open} onChange={(e) => setDay(d, { ...h, open: e.target.value })} />
                    {D.to}
                    <input type="time" aria-label={`${D.days[d]} closes`} className={time} value={h.close} onChange={(e) => setDay(d, { ...h, close: e.target.value })} />
                  </span>
                ) : (
                  <span className="text-[15px] text-text-secondary">{D.dayClosed}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section className={card}>
        <h2 className={cardTitle}>{D.specialTitle}</h2>
        <p className={cardLead}>{D.specialLead}</p>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-[13px] font-medium text-ink">
            {D.specialDate}
            <input type="date" min={today} className={`${time} mt-1 block`} value={newDay} onChange={(e) => setNewDay(e.target.value)} />
          </label>
          <Button variant="quiet" className="h-11 px-4 text-[15px]" dulled={!newDay} onClick={() => { if (newDay) { setOne(newDay, { closed: true }); setNewDay(""); } }}>{D.specialAdd}</Button>
        </div>
        {Object.keys(special).length > 0 && (
          <ul className={`${box} mt-4 max-w-[640px] divide-y divide-line`}>
            {Object.keys(special).sort().map((d) => {
              const v = special[d];
              const closed = "closed" in v;
              return (
                <li key={d} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <span className="w-32 text-[15px] font-bold text-ink">{pretty(d)}</span>
                  <label className="flex cursor-pointer items-center gap-2 text-[15px] text-ink">
                    <input type="checkbox" className={check} checked={closed} onChange={(e) => setOne(d, e.target.checked ? { closed: true } : USUAL)} />
                    {D.specialClosed}
                  </label>
                  {!closed && (
                    <span className="flex items-center gap-2 text-[15px] text-text-secondary">
                      <input type="time" aria-label="Opens" className={time} value={(v as Hours).open} onChange={(e) => setOne(d, { ...(v as Hours), open: e.target.value })} />
                      {D.to}
                      <input type="time" aria-label="Closes" className={time} value={(v as Hours).close} onChange={(e) => setOne(d, { ...(v as Hours), close: e.target.value })} />
                    </span>
                  )}
                  <button type="button" className="ml-auto rounded text-[14px] font-medium text-text-secondary underline-offset-2 hover:text-coral-dark hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark" onClick={() => setOne(d, null)}>{D.specialRemove}</button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="pt-6">
        <Button variant="accent" busy={a.busy} className="min-w-[160px]" onClick={() => { if (timesMissing) { setTimeErr(true); return; } setTimeErr(false); a.run(async () => { await saveSchedule({ courtId, enabled, week, special }); return D.schedSaved; }); }}>
          {a.busy ? D.saving : D.schedSave}
        </Button>
        {timeErr && timesMissing && <p role="alert" className="mt-3 text-[14px] font-medium text-coral-dark">{D.schedTimes}</p>}
        {a.line}
      </div>
    </div>
  );
}
