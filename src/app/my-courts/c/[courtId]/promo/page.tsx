"use client";

// Promo (venue tools): an offer that highlights the court's card in the app's
// court list and shows its text, until it is taken down. Its own section, as
// it was on the old operator dashboard (Avi, 2026-12-09: an announcement and
// a promo are different things). Written through the server onto the court's
// `promo` field, which the apps already show.

import { useCallback, useEffect, useState } from "react";
import { Button, Field, inputClass } from "@/components/listing/ui";
import { LoadFailed, Locked, card, cardLead, cardTitle, useCourt, useOpen } from "@/components/owners/CourtShell";
import { NotifyBox, useAction } from "@/components/owners/useAction";
import { DEAL_MAX, OWN } from "@/lib/owners/config";
import { ToolsPage, loadToolsPage, setTools } from "@/lib/owners/status";

const D = OWN.dash;

export default function PromoPage() {
  const { home } = useCourt();
  const open = useOpen("promo");
  const [page, setPage] = useState<ToolsPage | null>(null);
  const courtId = home.courtId;
  const [loadFailed, setLoadFailed] = useState(false);
  const load = useCallback(() => { setLoadFailed(false); return loadToolsPage({ courtId }).then(setPage).catch(() => setLoadFailed(true)); }, [courtId]);
  useEffect(() => {
    if (open) load();
  }, [open, load]);

  if (!open) return <Locked section="promo" />;
  if (!page && loadFailed) return <LoadFailed onRetry={load} />;
  if (!page) return <div className="h-48 animate-pulse rounded-[10px] bg-surface-variant" aria-hidden="true" />;
  return <Promo courtId={courtId} now={page.deal ?? null} left={page.pushesLeft ?? 0} onDone={load} />;
}

function Promo({ courtId, now, left, onDone }: { courtId: string; now: { text: string } | null; left: number; onDone: () => void }) {
  const [text, setText] = useState(now?.text ?? "");
  const [notify, setNotify] = useState(true);
  const a = useAction(onDone);
  const changed = text.trim() !== (now?.text ?? "");
  return (
    <section className={card} aria-labelledby="promo-h">
      <h2 id="promo-h" className={cardTitle}>{D.promoTitle}</h2>
      <p className={cardLead}>{D.promoLead}</p>
      {now && <p className="mt-2 text-[14px] font-medium text-teal-dark">{D.promoNow}</p>}
      <div className="mt-5 max-w-[560px]">
        <Field label={D.promoLabel}>
          {(id) => <input id={id} className={inputClass} maxLength={DEAL_MAX} value={text} placeholder={D.promoPh} onChange={(e) => { setText(e.target.value); a.clear(); }} />}
        </Field>
        {changed && <NotifyBox on={notify} setOn={setNotify} left={left} />}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="accent"
            busy={a.busy}
            dulled={!text.trim()}
            onClick={() => text.trim() && a.run(async () => {
              const r = await setTools({ courtId, notify: notify && left > 0, deal: { text: text.trim() } });
              return r.pushed ? D.postedPushed : D.posted;
            })}
          >
            {a.busy ? D.posting : now ? D.update : D.post}
          </Button>
          {now && (
            <Button variant="quiet" onClick={() => a.run(async () => { await setTools({ courtId, notify: false, deal: null }); setText(""); return D.removed; })}>{D.remove}</Button>
          )}
        </div>
        {a.line}
      </div>
    </section>
  );
}
