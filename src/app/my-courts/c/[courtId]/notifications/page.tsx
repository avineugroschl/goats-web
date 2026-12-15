"use client";

// Notifications (venue tools): a push to every player who saved the court,
// two a day, and the list of what was sent. Carried over from the old
// operator dashboard, including "also post it as an announcement".

import { useCallback, useEffect, useState } from "react";
import { Button, CountedText, Field } from "@/components/listing/ui";
import { LoadFailed, Locked, card, cardLead, cardTitle, useCourt, useOpen } from "@/components/owners/CourtShell";
import { MESSAGE_MAX, OWN } from "@/lib/owners/config";
import { ToolsPage, loadToolsPage, messagePlayers } from "@/lib/owners/status";
import { useAction } from "@/components/owners/useAction";

const D = OWN.dash;

export default function NotificationsPage() {
  const { home } = useCourt();
  const open = useOpen("notifications");
  const [page, setPage] = useState<ToolsPage | null>(null);
  const [text, setText] = useState("");
  const [also, setAlso] = useState(false);
  const courtId = home.courtId;
  const [loadFailed, setLoadFailed] = useState(false);
  const load = useCallback(() => { setLoadFailed(false); return loadToolsPage({ courtId }).then(setPage).catch(() => setLoadFailed(true)); }, [courtId]);
  const a = useAction(load);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  if (!open) return <Locked section="notifications" />;
  if (!page && loadFailed) return <LoadFailed onRetry={load} />;
  if (!page) return <div className="h-64 animate-pulse rounded-[10px] bg-surface-variant" aria-hidden="true" />;

  const left = page.pushesLeft ?? 0;
  const saved = page.savedBy ?? 0;
  const when = page.nextPushAt ? new Date(page.nextPushAt).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" }) : "";
  const history = page.history ?? [];
  const tile = "rounded-[8px] border border-line px-4 py-2.5";

  return (
    <div>
      <section className={card} aria-labelledby="note-h">
        <h2 id="note-h" className={cardTitle}>{D.noteTitle}</h2>
        <p className={cardLead}>{D.noteHead}. {D.noteLead}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-[15px] font-medium text-ink">
          <p className={tile}>{saved > 0 ? D.noteTo(saved) : D.noteToAll}</p>
          <p className={`${tile} ${left > 0 ? "" : "text-text-secondary"}`}>{left > 0 ? D.noteLeft(left) : D.noteNoneLeft(when)}</p>
        </div>
        <div className="mt-5 max-w-[560px]">
          <Field label={D.noteLabel}>
            {(id) => <CountedText id={id} rows={3} max={MESSAGE_MAX} value={text} placeholder={D.notePh} onChange={(v) => { setText(v); a.clear(); }} />}
          </Field>
          <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-3 text-[15px] text-ink">
            <input type="checkbox" checked={also} onChange={(e) => setAlso(e.target.checked)} className="h-5 w-5 accent-[#1A1A1A]" />
            {D.alsoAnnounce}
          </label>
          <div className="mt-4">
            <Button
              variant="accent"
              busy={a.busy}
              dulled={!text.trim() || left <= 0}
              className="min-w-[140px]"
              onClick={() => text.trim() && left > 0 && a.run(async () => { await messagePlayers({ courtId, message: text.trim(), alsoAnnounce: also }); setText(""); return D.sent; })}
            >
              {a.busy ? D.sending : D.send}
            </Button>
          </div>
          {a.line}
        </div>
      </section>

      <section className={card} aria-labelledby="hist-h">
        <h2 id="hist-h" className={cardTitle}>{D.historyTitle}</h2>
        {history.length === 0 ? (
          <p className={cardLead}>{D.historyNone}</p>
        ) : (
          <ul className="mt-3">
            {history.map((n) => (
              <li key={n.id} className="flex flex-col gap-1 border-t border-line-warm py-3.5 first:border-t-0 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <p className="text-[15px] leading-[1.45] text-ink [overflow-wrap:anywhere]">{n.message}</p>
                  <p className="mt-0.5 text-[13px] text-text-secondary">
                    {n.sentAt ? new Date(n.sentAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : D.sending}
                  </p>
                </div>
                {n.failed ? (
                  <span className="shrink-0 text-[13px] font-bold text-coral-dark">{D.notDelivered}</span>
                ) : n.recipients !== null ? (
                  <span className="shrink-0 text-[13px] font-bold text-teal-dark">{D.sentTo(n.recipients)}</span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
