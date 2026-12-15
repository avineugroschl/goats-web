"use client";

// Announcements (venue tools): the court banner, a notice at the top of the
// court page for a set time. It can notify followers, from the same
// two-a-day allowance as notifications. (The promo has its own section.) Written through the
// server onto the court fields the apps already show (operatorBanner, promo).

import { useCallback, useEffect, useState } from "react";
import { NotifyBox, useAction } from "@/components/owners/useAction";
import { Button, ChipGroup, CountedText, Field } from "@/components/listing/ui";
import { LoadFailed, Locked, card, cardLead, cardTitle, useCourt, useOpen } from "@/components/owners/CourtShell";
import { OWN, STATUS_FOR, STATUS_MAX } from "@/lib/owners/config";
import { shortDate } from "@/lib/listings/status";
import { ToolsPage, loadToolsPage, setTools } from "@/lib/owners/status";

const D = OWN.dash;

export default function AnnouncementsPage() {
  const { home, reload } = useCourt();
  const open = useOpen("announcements");
  const [page, setPage] = useState<ToolsPage | null>(null);
  const [welcome, setWelcome] = useState(false);
  const courtId = home.courtId;
  const [loadFailed, setLoadFailed] = useState(false);
  const load = useCallback(() => { setLoadFailed(false); return loadToolsPage({ courtId }).then(setPage).catch(() => setLoadFailed(true)); }, [courtId]);

  // Back from Stripe (?on=1) the payment webhook can land a moment after the
  // browser does: look again for a few seconds before showing "locked".
  useEffect(() => {
    const paid = new URLSearchParams(window.location.search).get("on") === "1";
    if (open) {
      setWelcome(paid);
      load();
      return;
    }
    if (!paid) return;
    let tries = 0;
    const t = setInterval(async () => {
      const h = await reload();
      if (h?.tools?.on || ++tries >= 15) clearInterval(t);
    }, 1500);
    return () => clearInterval(t);
  }, [open, load, reload]);

  if (!open) return <Locked section="announcements" />;
  if (!page && loadFailed) return <LoadFailed onRetry={load} />;
  if (!page) return <div className="h-64 animate-pulse rounded-[10px] bg-surface-variant" aria-hidden="true" />;
  const left = page.pushesLeft ?? 0;

  return (
    <div>
      {welcome && <p role="status" className="mb-7 rounded-[10px] border border-teal-dark/30 bg-teal-light px-4 py-3 text-[15px] font-medium text-ink">{D.toolsWelcome}</p>}
      <Announcement courtId={courtId} now={page.status ?? null} left={left} onDone={load} />
    </div>
  );
}

function Announcement({ courtId, now, left, onDone }: { courtId: string; now: { text: string; expiresAt: number | null } | null; left: number; onDone: () => void }) {
  const [text, setText] = useState(now?.text ?? "");
  const [span, setSpan] = useState<string>("1d");
  const [notify, setNotify] = useState(true);
  const a = useAction(onDone);
  const changed = text.trim() !== (now?.text ?? "");
  const until = now?.expiresAt ? new Date(now.expiresAt) : null;
  // A short one ends today, so the time says more than the date.
  const untilText = until && (until.getTime() - Date.now() < 36 * 60 * 60 * 1000
    ? until.toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" })
    : shortDate(until));
  return (
    <section className={card} aria-labelledby="ann-h">
      <h2 id="ann-h" className={cardTitle}>{D.annTitle}</h2>
      <p className={cardLead}>{D.annLead}</p>
      {now && <p className="mt-2 text-[14px] font-medium text-teal-dark">{D.annNow}{untilText ? `. ${D.annUntil(untilText)}` : ""}</p>}
      <div className="mt-5 max-w-[560px]">
        <Field label={D.annLabel}>
          {(id) => <CountedText id={id} rows={2} max={STATUS_MAX} value={text} placeholder={D.annPh} onChange={(v) => { setText(v); a.clear(); }} />}
        </Field>
        <Field label={D.annFor}>
          {() => <ChipGroup columns={3} options={STATUS_FOR} value={span} onChange={setSpan} />}
        </Field>
        {changed && <NotifyBox on={notify} setOn={setNotify} left={left} />}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="accent"
            busy={a.busy}
            dulled={!text.trim()}
            onClick={() => text.trim() && a.run(async () => {
              const r = await setTools({ courtId, notify: notify && left > 0, status: { text: text.trim(), for: span } });
              return r.pushed ? D.postedPushed : D.posted;
            })}
          >
            {a.busy ? D.posting : now ? D.update : D.post}
          </Button>
          {now && (
            <Button variant="quiet" onClick={() => a.run(async () => { await setTools({ courtId, notify: false, status: null }); setText(""); return D.removed; })}>{D.remove}</Button>
          )}
        </div>
        {a.line}
      </div>
    </section>
  );
}
