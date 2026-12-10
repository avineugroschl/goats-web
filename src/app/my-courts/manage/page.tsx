"use client";

// Old address of a court's manage page (2026-12-08). The court dashboard at
// /my-courts/c/<courtId> replaced it on 2026-12-09; links in older emails and
// bookmarks land here and are sent on.

import { useEffect } from "react";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { loadListing } from "@/lib/listings/status";

export default function OldManagePage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  useEffect(() => {
    if (!signedIn) return;
    const q = new URLSearchParams(window.location.search);
    (async () => {
      const l = q.get("listing") ? await loadListing(q.get("listing")!).catch(() => null) : null;
      const courtId = l?.courtId ?? q.get("court");
      window.location.replace(courtId ? `/my-courts/c/${courtId}` : "/my-courts");
    })();
  }, [signedIn]);
  if (loading || signedIn) return <PageLoading />;
  return <SignIn title="Sign in to see your courts" />;
}
