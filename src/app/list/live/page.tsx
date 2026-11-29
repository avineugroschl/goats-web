"use client";

// Where Stripe sends the owner back after paying. The court is created by the
// payment webhook a moment later, so this waits for the listing to appear.

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading } from "@/components/listing/SignIn";
import { TXT } from "@/lib/listings/config";
import { Listing, loadListing } from "@/lib/listings/status";

const T = TXT.live;
const TRIES = 20; // about 30 seconds
const primary =
  "inline-flex h-12 items-center justify-center rounded-control bg-teal px-5 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
const quiet =
  "inline-flex h-12 items-center justify-center rounded-control border border-line px-5 text-[16px] font-bold text-ink transition-colors duration-150 hover:bg-surface-variant focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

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
    <div className="flex min-h-dvh flex-col bg-paper">
      <SiteNav current="mine" />
      <div className="flex w-full flex-1 flex-col bg-white px-5 pb-8 sm:mx-auto sm:my-12 sm:max-w-[440px] sm:flex-none sm:rounded-card sm:border sm:border-line-warm sm:px-8">
        {listing ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.photo.cardUrl} alt="" className="mt-8 aspect-[3/2] w-full rounded-card object-cover" />
            <h1 className="mt-6 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{T.title}</h1>
            <p className="mt-2 text-[16px] text-text-secondary">{T.lead(listing.form.name)}</p>
            <div className="mt-8 flex flex-col gap-2">
              <Link className={primary} href="/my-courts">{T.mine}</Link>
              <Link className={quiet} href={`/courts/${listing.courtId}`}>{T.see}</Link>
            </div>
            {/* The one next step worth taking: verification (free), which is
                also the way into venue tools. */}
            <div className="mt-8 border-t border-line-warm pt-6">
              <p className="text-[17px] font-bold text-ink">{T.nextTitle}</p>
              <p className="mt-1 text-[15px] leading-[1.5] text-text-secondary">{T.nextBody}</p>
              <Link className="mt-3 inline-block rounded text-[15px] font-bold text-ink underline underline-offset-2 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark" href={`/my-courts/verify?listing=${listing.id}`}>
                {T.nextLink}
              </Link>
            </div>
          </>
        ) : (
          <div role="status">
            <h1 className="mt-8 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{T.waitingTitle}</h1>
            <p className="mt-2 text-[16px] text-text-secondary">{gaveUp ? T.slow : T.waiting}</p>
            {gaveUp && <Link className={`${quiet} mt-8`} href="/my-courts">{T.mine}</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
