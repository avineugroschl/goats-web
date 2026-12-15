"use client";

// Stats (venue tools). Ported from the old operator dashboard's stats page:
// who is here now, the number tiles, page views per day, check-ins per day
// (tap a day for its hours), averages by day of the week (tap for hours) and
// players who saved the court, each with a 7D / 30D / 3M switch. The server
// sends 90 days of raw material with no player ids (venueToolsStats); the
// ranges and drill-downs are worked out here. All days and hours are the
// court's own, whatever time zone the owner is in.

import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Locked, box, card, cardLead, cardTitle, useCourt, useOpen } from "@/components/owners/CourtShell";
import { OWN, STATS_ENABLED } from "@/lib/owners/config";
import { CourtStats, loadStats } from "@/lib/owners/status";

const D = OWN.dash;
const TEAL = "#2BA88E"; // teal-dark: reads on white
const INK = "#1A1A1A";
const GRID = "#E4E0D8";
const AXIS = "#555555";
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY_MS = 24 * 60 * 60 * 1000;

// Calendar days as YYYY-MM-DD strings, stepped at noon UTC so no time zone
// can shift one into its neighbour.
const at = (day: string) => new Date(`${day}T12:00:00Z`);
const key = (d: Date) => d.toISOString().slice(0, 10);
const lastDays = (today: string, n: number) => Array.from({ length: n }, (_, i) => key(new Date(at(today).getTime() - (n - 1 - i) * DAY_MS)));
const short = (day: string) => at(day).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const hourLabel = (h: number) => (h === 0 ? "12am" : h < 12 ? `${h}am` : h === 12 ? "12pm" : `${h - 12}pm`);

const tip = { contentStyle: { background: "#fff", border: `1px solid ${GRID}`, borderRadius: 12, fontSize: 13 }, labelStyle: { color: INK, fontWeight: 700 }, itemStyle: { color: INK } };
const axis = { stroke: GRID, tick: { fontSize: 12, fill: AXIS }, tickLine: false };

function Ranges({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1 rounded-control bg-paper p-1" role="group">
      {D.ranges.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={value === r.id}
          onClick={() => onChange(r.id)}
          className={`h-9 rounded-[8px] px-3 text-[13px] font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark ${value === r.id ? "bg-ink text-white" : "text-text-secondary hover:text-ink"}`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}

function Tile({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="px-4 py-4 sm:px-5">
      <p className="text-[13px] font-medium text-text-secondary">{label}</p>
      <p className="mt-1 text-[28px] font-bold leading-none tabular-nums text-ink">{value}</p>
      <p className="mt-1.5 text-[13px] text-text-secondary">{sub}</p>
    </div>
  );
}

function Head({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className={cardTitle}>{title}</h2>
        {lead && <p className={cardLead}>{lead}</p>}
      </div>
      {children}
    </div>
  );
}

export default function StatsPage() {
  // Switched off (STATS_ENABLED): the page is not reachable by typing its URL.
  return STATS_ENABLED ? <StatsOn /> : null;
}

function StatsOn() {
  const { home } = useCourt();
  const open = useOpen("stats");
  const [s, setS] = useState<CourtStats | null>(null);
  const [failed, setFailed] = useState(false);
  const [viewsRange, setViewsRange] = useState("30");
  const [checkRange, setCheckRange] = useState("30");
  const [savedRange, setSavedRange] = useState("30");
  const [pickedDay, setPickedDay] = useState<string | null>(null);
  const [pickedDow, setPickedDow] = useState<number | null>(null);

  useEffect(() => {
    if (!open) return;
    loadStats({ courtId: home.courtId }).then(setS).catch(() => setFailed(true));
  }, [open, home.courtId]);

  const perDay = useMemo(() => {
    const m = new Map<string, number>();
    s?.checkIns.forEach((c) => m.set(c.day, (m.get(c.day) ?? 0) + 1));
    return m;
  }, [s]);

  const dow = useMemo(() => {
    if (!s) return [];
    const days = lastDays(s.today, 90);
    const seen = new Array(7).fill(0);
    days.forEach((d) => seen[at(d).getUTCDay()]++);
    const total = new Array(7).fill(0);
    s.checkIns.forEach((c) => { if (c.dow >= 0) total[c.dow]++; });
    return DOW.map((label, i) => ({ label, i, avg: seen[i] ? Math.round((total[i] / seen[i]) * 10) / 10 : 0, seen: seen[i] }));
  }, [s]);

  if (!open) return <Locked section="stats" />;
  if (failed) return <p className="text-[15px] text-coral-dark">{D.errAction}</p>;
  if (!s) {
    return (
      <div className="flex flex-col gap-5" aria-hidden="true">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-28 animate-pulse rounded-[10px] bg-surface-variant" />)}</div>
        <span className="h-72 animate-pulse rounded-[10px] bg-surface-variant" />
      </div>
    );
  }

  const series = (range: string, of: (day: string) => number) => lastDays(s.today, Number(range)).map((day) => ({ day, label: short(day), count: of(day) }));
  const views = s.viewDays;
  const viewsData = views ? series(viewsRange, (d) => views[d] ?? 0) : [];
  const checkData = series(checkRange, (d) => perDay.get(d) ?? 0);
  // Players who had saved the court as of the end of each day.
  const savedData = lastDays(s.today, Number(savedRange)).map((day) => {
    const end = at(day).getTime() + 12 * 60 * 60 * 1000;
    return { day, label: short(day), count: s.followers.filter((f) => f.from <= end && (f.to === null || f.to > end)).length };
  });
  const savedNow = s.followers.filter((f) => f.to === null).length;
  const every = (n: number) => Math.max(0, Math.floor(n / 7));

  // Hours for the pop-up: one day's counts, or a weekday's average.
  const hours = (() => {
    if (pickedDay === null && pickedDow === null) return null;
    const counts = new Array(24).fill(0);
    s.checkIns.forEach((c) => { if (pickedDay !== null ? c.day === pickedDay : c.dow === pickedDow) counts[c.hour]++; });
    const div = pickedDow !== null ? Math.max(1, dow[pickedDow].seen) : 1;
    const busy = counts.map((n, h) => (n ? h : -1)).filter((h) => h >= 0);
    const from = Math.min(6, ...busy);
    const to = Math.max(22, ...busy);
    return {
      title: pickedDay !== null ? at(pickedDay).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" }) : `${DOW_FULL[pickedDow!]}s`,
      sub: pickedDay !== null ? D.hourly : D.hourlyAvg,
      empty: busy.length === 0,
      data: Array.from({ length: to - from + 1 }, (_, i) => ({ label: hourLabel(from + i), value: Math.round((counts[from + i] / div) * 10) / 10 })),
    };
  })();
  const closeHours = () => { setPickedDay(null); setPickedDow(null); };
  const peak = Math.max(1, ...dow.map((d) => d.avg));

  return (
    <div>
      {/* Right now */}
      <section className={`${box} mb-4 px-4 py-4 sm:px-5`}>
        <p className={`flex items-center gap-2.5 text-[17px] font-bold ${s.here.length ? "text-ink" : "text-text-secondary"}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${s.here.length ? "bg-coral" : "bg-line"}`} aria-hidden="true" />
          {s.here.length ? D.hereNow(s.here.length) : D.hereNone}
        </p>
        {s.here.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-4">
            {s.here.map((u, i) => (
              <li key={i} className="flex w-16 flex-col items-center gap-1.5">
                {u.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={u.photo} alt="" className="h-14 w-14 rounded-full object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-light text-[18px] font-bold text-teal-dark" aria-hidden="true">{u.name ? u.name.charAt(0).toUpperCase() : "?"}</span>
                )}
                <span className="line-clamp-1 text-center text-[12px] text-text-secondary">{u.name || D.anonymous}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className={`${box} mb-7 grid grid-cols-2 divide-line max-lg:[&>*:nth-child(n+3)]:border-t lg:grid-cols-5 lg:divide-x`}>
        <Tile label={D.tiles.today} value={perDay.get(s.today) ?? 0} sub={D.tiles.todaySub} />
        <Tile label={D.tiles.days90} value={s.checkIns.length} sub={D.tiles.days90Sub} />
        {views && <Tile label={D.tiles.views} value={Object.values(views).reduce((a, b) => a + b, 0)} sub={D.tiles.viewsSub} />}
        {s.viewers !== null && <Tile label={D.tiles.viewers} value={s.viewers} sub={D.tiles.viewersSub} />}
        {s.ratings !== null && <Tile label={D.tiles.ratings} value={s.ratings} sub={D.tiles.ratingsSub} />}
      </div>

      {views && (
        <section className={card}>
          <Head title={D.viewsTitle} lead={D.viewsLead}><Ranges value={viewsRange} onChange={setViewsRange} /></Head>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={viewsData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke={GRID} vertical={false} />
                <XAxis dataKey="label" {...axis} interval={every(viewsData.length)} />
                <YAxis {...axis} axisLine={false} allowDecimals={false} domain={[0, (m: number) => Math.max(m, 4)]} />
                <Tooltip {...tip} formatter={(v) => [v as number, D.unitViews]} />
                <Line type="monotone" dataKey="count" stroke={TEAL} strokeWidth={2.5} dot={viewsData.length <= 30 ? { r: 2.5, fill: TEAL } : false} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      <section className={card}>
        <Head title={D.checkInsTitle} lead={D.checkInsLead}><Ranges value={checkRange} onChange={setCheckRange} /></Head>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={checkData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="label" {...axis} interval={every(checkData.length)} />
              <YAxis {...axis} axisLine={false} allowDecimals={false} domain={[0, (m: number) => Math.max(m, 4)]} />
              <Tooltip {...tip} cursor={{ fill: "rgba(43,168,142,0.08)" }} formatter={(v) => [v as number, D.unitCheckIns]} />
              <Bar dataKey="count" fill={TEAL} radius={[5, 5, 0, 0]} cursor="pointer" onClick={(p: unknown) => { const day = (p as { day?: string } | undefined)?.day; if (day) setPickedDay(day); }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className={card}>
        <Head title={D.dowTitle} lead={D.dowLead} />
        <div className="flex h-44 items-end gap-2 sm:gap-4">
          {dow.map((d) => (
            <button key={d.i} type="button" onClick={() => setPickedDow(d.i)} className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 rounded-control focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">
              <span className="text-[13px] font-bold tabular-nums text-ink">{d.avg}</span>
              <span className="w-full rounded-t-[6px] bg-teal transition-colors duration-150 group-hover:bg-teal-dark" style={{ height: `${Math.max(3, (d.avg / peak) * 100)}px` }} />
              <span className="text-[13px] font-medium text-text-secondary">{d.label}</span>
            </button>
          ))}
        </div>
      </section>

      <section className={card}>
        <Head title={D.savedTitle}>
          <div className="flex items-center gap-4">
            <span className="text-[24px] font-bold tabular-nums text-ink">{savedNow}</span>
            <Ranges value={savedRange} onChange={setSavedRange} />
          </div>
        </Head>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={savedData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis dataKey="label" {...axis} interval={every(savedData.length)} />
              <YAxis {...axis} axisLine={false} allowDecimals={false} domain={[0, (m: number) => Math.max(m, 4)]} />
              <Tooltip {...tip} formatter={(v) => [v as number, D.unitSaved]} />
              <Line type="stepAfter" dataKey="count" stroke={INK} strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {hours && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={closeHours} onKeyDown={(e) => e.key === "Escape" && closeHours()}>
          <div role="dialog" aria-modal="true" aria-label={hours.title} className="w-full max-w-[640px] rounded-t-[12px] border border-line bg-white p-5 sm:rounded-[12px] sm:p-7" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h3 className={cardTitle}>{hours.title}</h3>
                <p className={cardLead}>{hours.sub}</p>
              </div>
              <button type="button" autoFocus onClick={closeHours} className="h-10 shrink-0 rounded-control border border-line px-4 text-[14px] font-bold text-ink hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">{D.close}</button>
            </div>
            {hours.empty ? (
              <p className="py-10 text-center text-[15px] text-text-secondary">{D.hourlyNone}</p>
            ) : (
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={hours.data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke={GRID} vertical={false} />
                    <XAxis dataKey="label" {...axis} interval={1} />
                    <YAxis {...axis} axisLine={false} allowDecimals={pickedDow !== null} domain={[0, (m: number) => Math.max(m, 1)]} />
                    <Tooltip {...tip} cursor={{ fill: "rgba(43,168,142,0.08)" }} formatter={(v) => [v as number, D.unitCheckIns]} />
                    <Bar dataKey="value" fill={TEAL} radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
