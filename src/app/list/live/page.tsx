"use client";

// Where Stripe sends the owner back after paying. The court is created by the
// payment webhook a moment later, so this waits for the listing to appear.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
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
  const { user, loading } = useAuth();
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
    <div className="flex min-h-dvh flex-col bg-bg sm:items-center sm:justify-center sm:py-10">
      <div className="flex w-full flex-1 flex-col bg-white px-5 pb-8 pt-4 sm:max-w-[440px] sm:flex-none sm:rounded-card sm:border sm:border-line sm:px-8 sm:pt-6">
        <Link href="/" className="wordmark text-[18px] text-ink">G.O.A.T.S</Link>
        {listing ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={listing.photo.cardUrl} alt="" className="mt-8 aspect-[3/2] w-full rounded-card object-cover" />
            <h1 className="mt-6 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{T.title}</h1>
            <p className="mt-2 text-[16px] text-text-secondary">{T.lead(listing.form.name)}</p>
            <div className="mt-8 flex flex-col gap-2">
              <Link className={primary} href="/my-courts">{T.mine}</Link>
            </div>
          </>
        ) : (
          <div role="status">
            <h1 className="mt-10 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{T.waitingTitle}</h1>
            <p className="mt-2 text-[16px] text-text-secondary">{gaveUp ? T.slow : T.waiting}</p>
            {gaveUp && <Link className={`${quiet} mt-8`} href="/my-courts">{T.mine}</Link>}
          </div>
        )}
      </div>
    </div>
  );
}
