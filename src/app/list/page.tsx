"use client";

// Paid listing walkthrough: sign in, six steps, saved as you go.
// Steps and fields mirror the apps' Add Court form (see lib/listings/config).
// Since 2026-12-09 the page is ONE plain form (LIST_AS_FORM in the config,
// the same CourtForm as the Court page in My courts), saved as a draft as it
// is filled in, with Pay at the bottom. The stepped version below it is kept
// whole behind that switch:
// The five fill-in steps each show one group of fields; the last step is the
// whole court on one sheet, fixed in place, then Pay (2026-12-09). The fields
// themselves live in components/listing/CourtFields, shared with the court's
// page in My courts, which is where a listed court is edited now: an old
// ?edit=<listingId> link is sent there.

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useBusinessAuth } from "@/lib/business-auth";
import { Button, StepShell } from "@/components/listing/ui";
import { CourtFields, CourtSheet, Group, allProblems } from "@/components/listing/CourtFields";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { AddressPicker } from "@/components/listing/AddressPicker";
import { loadListing, startCheckout } from "@/lib/listings/status";
import Image from "next/image";
import Link from "next/link";
import { CourtForm } from "@/components/owners/CourtForm";
import { LIST_AS_FORM, STEPS, TXT } from "@/lib/listings/config";
import { useBackFromAway } from "@/components/owners/CourtShell";
import {
  EMPTY_FORM,
  ListingForm,
  ListingPhoto,
  listDrafts,
  loadDraft,
  newDraftId,
  saveDraft,
  stepProblems,
  uploadListingPhoto,
} from "@/lib/listings/drafts";

const REVIEW = STEPS.indexOf("review");
const SAVE_DELAY_MS = 800;

export default function ListPage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);

  const [draftId, setDraftId] = useState<string | null>(null); // null until the draft is resolved
  const [form, setForm] = useState<ListingForm>(EMPTY_FORM);
  const [photo, setPhoto] = useState<ListingPhoto | null>(null);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [sending, setSending] = useState(false);
  useBackFromAway(() => setSending(false));
  const [sendFailed, setSendFailed] = useState(false);
  const dirty = useRef(false);
  const router = useRouter();
  // The newest values, for a save that has to happen on the way out.
  const latest = useRef({ form, photo, step });
  latest.current = { form, photo, step };
  // The step this visit opened on. The browser's Back returns here last.
  const entryStep = useRef<number | null>(null);

  const set = <K extends keyof ListingForm>(k: K, v: ListingForm[K]) => {
    dirty.current = true;
    setForm((f) => ({ ...f, [k]: v }));
  };

  // Resolve which draft this visit works on: ?d=<id>, or the most recent
  // unfinished one, or a fresh one (also when ?new=1).
  useEffect(() => {
    if (!signedIn || !user) return;
    let cancelled = false;
    (async () => {
      const q = new URLSearchParams(window.location.search);
      const editId = q.get("edit");
      if (editId) {
        const l = await loadListing(editId).catch(() => null);
        if (!cancelled) window.location.replace(l && l.ownerId === user.uid ? `/my-courts/c/${l.courtId}` : "/my-courts");
        return;
      }
      const wanted = q.get("d");
      let d = wanted ? await loadDraft(wanted).catch(() => null) : null;
      if (!d && q.get("new") !== "1") d = (await listDrafts(user.uid).catch(() => []))[0] ?? null;
      if (cancelled) return;
      if (d) {
        setForm(d.form);
        setPhoto(d.photo);
        const at = LIST_AS_FORM ? REVIEW : Math.min(Math.max(d.step, 0), REVIEW);
        entryStep.current = at;
        setStep(at);
        setDraftId(d.id);
      } else {
        entryStep.current = LIST_AS_FORM ? REVIEW : 0;
        if (LIST_AS_FORM) setStep(REVIEW);
        setDraftId(newDraftId());
      }
    })();
    return () => { cancelled = true; };
  }, [signedIn, user]);

  // Autosave: a short pause after any change, and on every step change.
  useEffect(() => {
    if (!user || !draftId || !dirty.current) return;
    const t = setTimeout(() => {
      // Pay saves the draft itself and clears the flag; without this check a
      // timer already waiting would save again after the server had removed
      // the draft, and it would reappear in My courts.
      if (!dirty.current) return;
      dirty.current = false;
      saveDraft(user.uid, { id: draftId, form, photo, step })
        .then(() => {
          // Once the draft exists, the address names it, so a refresh comes
          // back to this draft (a "?new=1" address would start another).
          if (!new URLSearchParams(window.location.search).get("d")) {
            window.history.replaceState(window.history.state, "", `/list?d=${draftId}`);
          }
        })
        .catch(() => { dirty.current = true; });
    }, SAVE_DELAY_MS);
    return () => clearTimeout(t);
  }, [user, draftId, form, photo, step]);

  // Save anything not yet saved, right now. Used on the way out: the autosave
  // above waits a moment after each change, and leaving inside that moment
  // used to drop the last thing typed.
  const flush = useCallback(async () => {
    if (!user || !draftId || !dirty.current) return;
    dirty.current = false;
    await saveDraft(user.uid, { id: draftId, ...latest.current }).catch(() => { dirty.current = true; });
  }, [user, draftId]);
  useEffect(() => {
    const onHide = () => void flush();
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      onHide();
    };
  }, [flush]);

  // Each step is its own entry in the browser's history, so the browser's
  // (or the phone's) Back goes to the step before, not out of the form.
  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const to = (e.state as { listStep?: number } | null)?.listStep ?? entryStep.current;
      if (typeof to !== "number") return;
      dirty.current = true;
      setTried(false);
      setStep(Math.min(Math.max(to, 0), REVIEW));
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn />;
  if (!draftId) return <PageLoading />;

  const id = STEPS[step];
  const review = LIST_AS_FORM || id === "review";
  // On the review sheet every field is on screen, so every problem counts.
  const missing = review ? allProblems(form, Boolean(photo)) : stepProblems(id, form, Boolean(photo));
  const ok = Object.keys(missing).length === 0 && !uploading;
  const err = (k: string) => (tried ? missing[k] : undefined);

  function go(to: number) {
    dirty.current = true;
    setTried(false);
    setStep(to);
    window.history.pushState({ listStep: to }, "", window.location.href);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  // Out to My courts from any step, with the draft saved first.
  async function exit() {
    await flush();
    router.push("/my-courts");
  }
  // Show each affected field's message and bring the first one into view.
  function showProblems() {
    setTried(true);
    requestAnimationFrame(() => {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const first = document.querySelector<HTMLElement>("[data-field-error]");
      first?.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
      first?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
    });
  }
  function next() {
    if (!ok) return showProblems();
    go(Math.min(step + 1, REVIEW));
  }

  // Pay: the draft is saved, then the server opens the payment page.
  async function finish() {
    if (!user || !draftId || sending) return;
    if (!ok || !photo) return showProblems();
    setSending(true);
    setSendFailed(false);
    try {
      dirty.current = false;
      await saveDraft(user.uid, { id: draftId, form, photo, step });
      const { url } = await startCheckout({ listingId: draftId });
      window.location.assign(url);
    } catch {
      setSendFailed(true);
      setSending(false);
    }
  }

  async function pickPhoto(file: File) {
    if (!user || !draftId) return;
    setUploading(true);
    setUploadFailed(false);
    try {
      const urls = await uploadListingPhoto(user.uid, draftId, file);
      dirty.current = true;
      setPhoto(urls);
    } catch {
      setUploadFailed(true);
    } finally {
      setUploading(false);
    }
  }

  // Back at the left end of the dark bar, the step's one action at the right.
  const wide = "min-w-[150px] flex-1 sm:flex-none sm:px-10";
  const footer = (
    <>
      <Button variant="ghost" onClick={() => go(step - 1)} className={`w-24 ${step === 0 ? "invisible" : ""}`}>{TXT.back}</Button>
      {review ? (
        <Button variant="accent" busy={sending} onClick={finish} dulled={!ok} className={wide}>
          {sending ? TXT.review.paying : TXT.review.pay}
        </Button>
      ) : (
        <Button variant="accent" onClick={next} dulled={!ok} className={wide}>{TXT.next}</Button>
      )}
    </>
  );

  const fields = {
    form,
    set,
    setAddress: (v: { address: string; lat: number | null; lng: number | null }) => {
      dirty.current = true;
      setForm((f) => ({ ...f, ...v }));
    },
    photo,
    uploading,
    uploadFailed,
    onPickPhoto: pickPhoto,
    err,
  };

  if (LIST_AS_FORM) {
    return (
      <div className="flex min-h-dvh flex-col bg-white">
        {/* Same height and logo as the site's top bar; the links give way to
            the one way out. */}
        <header className="sticky top-0 z-40 bg-paper shadow-[0_1px_0_var(--color-line-warm)]">
          <div className="flex h-14 items-center justify-between gap-4 px-5 sm:px-8 lg:h-16 lg:px-10">
            <Link href="/" className="flex shrink-0 items-center gap-2 rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark" aria-label="G.O.A.T.S home">
              <Image src="/app-icon.png" alt="" width={64} height={64} className="h-7 w-7 rounded-[7px] lg:h-8 lg:w-8 lg:rounded-[8px]" />
              <span className="wordmark text-[17px] leading-none text-ink lg:text-[20px]">G.O.A.T.S</span>
            </Link>
            <button type="button" onClick={exit} className="h-10 rounded-full border border-line bg-white px-4 text-[14px] font-bold text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark">{TXT.exit}</button>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[924px] flex-1 px-5 pb-10 pt-8 sm:px-8 sm:pt-10">
          <h1 className="text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[32px]">{TXT.form.title}</h1>
          <p className="mb-8 mt-1.5 text-[16px] text-text-secondary">{TXT.form.lead}</p>
          <CourtForm {...fields} existing={false} />
        </main>
        <footer className="sticky bottom-0 z-30 border-t border-line bg-white [@media(max-height:520px)]:static">
          <div className="mx-auto flex w-full max-w-[924px] flex-wrap items-center justify-between gap-3 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:px-8">
            <p role="status" className={`text-[14px] ${(tried && !ok) || sendFailed ? "font-medium text-coral-dark" : "text-text-secondary"}`}>
              {sendFailed ? TXT.review.errPay : tried && !ok ? TXT.review.errFix : TXT.form.saved}
            </p>
            <Button variant="accent" busy={sending} onClick={finish} dulled={!ok} className="min-w-[180px]">{sending ? TXT.review.paying : TXT.review.pay}</Button>
          </div>
        </footer>
      </div>
    );
  }

  return (
    <StepShell step={step + 1} total={STEPS.length} title={TXT[id].title} lead={TXT[id].lead} footer={footer} onExit={exit} exitLabel={TXT.exit}>
      {review ? (
        <>
          <CourtSheet {...fields} />
          {tried && !ok && <p role="alert" className="mt-2 text-[14px] text-coral-dark">{TXT.review.errFix}</p>}
          {sendFailed && <p role="alert" className="mt-2 text-[14px] text-coral-dark">{TXT.review.errPay}</p>}
        </>
      ) : (
        <CourtFields group={id as Group} {...fields} />
      )}
    </StepShell>
  );
}
