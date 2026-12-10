"use client";

// Where Stripe sends the owner back after paying. The court is created by the
// payment webhook a moment later, so this waits for the listing to appear.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading } from "@/components/listing/SignIn";
import { Panel, panelLead, panelTitle } from "@/components/listing/ui";
import { primaryLink as primary, quietLink as quiet } from "@/components/owners/links";
import { TXT } from "@/lib/listings/config";
import { Listing, loadListing } from "@/lib/listings/status";

const T = TXT.live;
const TRIES = 20; // about 30 seconds
export default function LivePage() {
  const { user, loading } = useBusinessAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  useEffect(() => {
    if (loading) return;
    const id = new URLSearchParams(window.location.search).get("l");
    if (!user || !id) return void window.location.replace("/my-courts");
    let n = 0;
    let timer: ReturnType<typeof setTimeout>;
    const look = async () => {
      // Until the listing exists the read is refused (no document to own), so
      // a failure here simply means "not yet".
      const l = await loadListing(id).catch(() => null);
      if (l) return setListing(l);
      if (++n >= TRIES) return setGaveUp(true);
      timer = setTimeout(look, 1500);
    };
    look();
    return () => clearTimeout(timer);
  }, [user, loading]);

  if (loading) return <PageLoading />;

  return (
    <Panel current="mine">
      {listing ? (
        <>
          <h1 className={panelTitle}>{T.title}</h1>
          <p className={panelLead}>{T.lead(listing.form.name)}</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={listing.photo.cardUrl} alt="" className="mt-6 aspect-[3/2] w-full rounded-card object-cover" />
          <div className="mt-6 flex flex-col gap-2">
            <Link className={primary} href={`/my-courts/c/${listing.courtId}`}>{T.mine}</Link>
          </div>
          {/* The one next step worth taking: verification (free), which is
              also the way into venue tools. */}
          <div className="mt-8 rounded-card border border-line-warm bg-paper p-4">
            <p className="text-[17px] font-bold text-ink">{T.nextTitle}</p>
            <p className="mt-1 text-[15px] leading-[1.5] text-text-secondary">{T.nextBody}</p>
            <Link className={`${quiet} mt-4 h-11 bg-white text-[15px]`} href={`/my-courts/verify?listing=${listing.id}`}>
              {T.nextLink}
            </Link>
          </div>
        </>
      ) : (
        <div role="status">
          <h1 className={panelTitle}>{T.waitingTitle}</h1>
          <p className={panelLead}>{gaveUp ? T.slow : T.waiting}</p>
          {gaveUp && <Link className={`${quiet} mt-8`} href="/my-courts">{T.mine}</Link>}
        </div>
      )}
    </Panel>
  );
}
