"use client";

// Get verified: the lister of a paid court asks Avi to confirm they run it.
// Verified courts get the badge and can add venue tools (owners.ts).

import { useEffect, useState } from "react";
import Link from "next/link";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { Panel, panelLead, panelTitle } from "@/components/listing/ui";
import { ContactForm } from "@/components/owners/ContactForm";
import { primaryLink } from "@/components/owners/links";
import { OWN } from "@/lib/owners/config";
import { Listing, loadListing } from "@/lib/listings/status";
import { requestVerify } from "@/lib/owners/status";

const T = OWN.verify;

export default function VerifyPage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [listing, setListing] = useState<Listing | null>(null);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!signedIn || !user) return;
    const id = new URLSearchParams(window.location.search).get("listing");
    if (!id) return void window.location.replace("/my-courts");
    loadListing(id)
      .then((l) => (l && l.ownerId === user.uid ? setListing(l) : window.location.replace("/my-courts")))
      .catch(() => window.location.replace("/my-courts"));
  }, [signedIn, user]);

  if (loading) return <PageLoading />;
  if (!signedIn) return <SignIn title="Sign in to see your courts" />;
  if (!listing) return <PageLoading />;

  if (sent) {
    return (
      <Panel current="mine">
        <h1 className={panelTitle}>{T.sentTitle}</h1>
        <p className={panelLead}>{T.sentLead}</p>
        <Link className={`${primaryLink} mt-8`} href={`/my-courts/c/${listing.courtId}`}>{T.back}</Link>
      </Panel>
    );
  }
  return (
    <Panel current="mine" width="wide">
      <h1 className={panelTitle}>{T.title}</h1>
      <p className={`${panelLead} mt-3`}>{T.lead(listing.form.name)}</p>
      <ContactForm
        initialPhone={listing.form.phone}
        initialEmail={user?.email ?? ""}
        submitLabel={T.send}
        onSubmit={async (c) => {
          try {
            await requestVerify({ listingId: listing.id, ...c });
            setSent(true);
            return null;
          } catch {
            return OWN.claim.errSend;
          }
        }}
      />
    </Panel>
  );
}
