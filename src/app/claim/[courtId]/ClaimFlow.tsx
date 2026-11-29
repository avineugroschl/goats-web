"use client";

// Claim a court: sign in (business account), then a short form. Avi confirms
// by phone and approves in /admin; until then it shows as requested.

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { bizDb } from "@/lib/firebase";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { Panel, panelLead, panelTitle } from "@/components/listing/ui";
import { ContactForm } from "@/components/owners/ContactForm";
import { OWN } from "@/lib/owners/config";
import { listMyRequests, requestClaim } from "@/lib/owners/status";
import { primaryLink, quietLink } from "@/components/owners/links";

const T = OWN.claim;
type Where = "form" | "pending" | "mine" | "taken" | "listed";

export function ClaimFlow({ court }: { court: { id: string; name: string; address: string; slug: string } }) {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [where, setWhere] = useState<Where | null>(null);

  useEffect(() => {
    if (!signedIn || !user) return;
    let gone = false;
    (async () => {
      const [snap, mine] = await Promise.all([
        getDoc(doc(bizDb, "courts", court.id)).catch(() => null),
        listMyRequests(user.uid).catch(() => []),
      ]);
      if (gone) return;
      const owner = snap?.get("ownerAccountId");
      if (owner === user.uid) return setWhere("mine");
      if (owner) return setWhere("taken");
      if (snap?.get("listingId")) return setWhere("listed");
      if (mine.some((r) => r.courtId === court.id && r.status === "pending")) return setWhere("pending");
      setWhere("form");
    })();
    return () => { gone = true; };
  }, [signedIn, user, court.id]);

  if (loading) return <PageLoading />;
  if (!signedIn) return <SignIn title={T.signIn} />;
  if (!where) return <PageLoading />;

  const head = (title: string, lead: string) => (
    <>
      <h1 className={panelTitle}>{title}</h1>
      <p className={panelLead}>{lead}</p>
    </>
  );
  const done = (title: string, lead: string, extra?: React.ReactNode) => (
    <Panel current="mine">
      {head(title, lead)}
      <div className="mt-8 flex flex-col gap-2">
        <Link className={primaryLink} href="/my-courts">{T.mine}</Link>
        {extra}
      </div>
    </Panel>
  );
  const backToCourt = <Link className={quietLink} href={`/courts/${court.slug}`}>{T.back}</Link>;

  if (where === "pending") return done(T.sentTitle, T.sentLead);
  if (where === "mine") return done(T.youOwn, T.youOwnLead);
  if (where === "taken") return done(T.takenTitle, T.takenLead, backToCourt);
  if (where === "listed") return done(T.listedTitle, T.listedLead, backToCourt);

  return (
    <Panel current="mine" width="wide">
      <h1 className={panelTitle}>{T.title(court.name)}</h1>
      {court.address && <p className="mt-1 text-[15px] text-text-secondary">{court.address}</p>}
      <p className={`${panelLead} mt-4`}>{T.lead}</p>
      <ContactForm
        submitLabel={T.send}
        onSubmit={async (c) => {
          try {
            await requestClaim({ courtId: court.id, ...c });
            setWhere("pending");
            return null;
          } catch (e) {
            const code = (e as { code?: string; message?: string });
            if (code.message === "listed") { setWhere("listed"); return null; }
            if (code.message === "claimed") { setWhere("taken"); return null; }
            return code.code === "functions/resource-exhausted" ? T.errTooMany : T.errSend;
          }
        }}
      />
    </Panel>
  );
}
