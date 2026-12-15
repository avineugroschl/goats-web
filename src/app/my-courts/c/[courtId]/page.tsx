"use client";

// The Court section: every detail on one sheet, edited in place, one Save
// (Avi, 2026-12-09: like the old operator dashboard's My Court form; never a
// trip back through the wizard). The sheet is the same component as the
// wizard's review step. A lister saves through the listing; a claimer through
// the owner call. Both go live at once and Avi is emailed the changes.

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { allProblems } from "@/components/listing/CourtFields";
import { CourtForm } from "@/components/owners/CourtForm";
import { Button } from "@/components/listing/ui";
import { box, cardLead, cardTitle, courtStatus, useCourt } from "@/components/owners/CourtShell";
import { Gallery } from "@/components/owners/Gallery";
import { primaryLink } from "@/components/owners/links";
import { OWN } from "@/lib/owners/config";
import { ListingForm, ListingPhoto, uploadListingPhoto } from "@/lib/listings/drafts";
import { updateListing } from "@/lib/listings/status";
import { updateOwnedCourt } from "@/lib/owners/status";
import { ACCESS_TYPES, CONDITIONS, SETTINGS, THREE_POINT_LINES } from "@/lib/listings/config";

const D = OWN.dash;

// The server sends plain strings; the form wants "not chosen yet" as null so
// an old court with a value outside today's choices asks to be picked again.
const pick = <T extends string>(list: readonly T[], v: unknown): T | null => (list.includes(v as T) ? (v as T) : null);
function toForm(f: ListingForm): ListingForm {
  const setting = pick(SETTINGS, f.setting);
  return {
    ...f,
    lat: Number.isFinite(f.lat as number) ? f.lat : null,
    lng: Number.isFinite(f.lng as number) ? f.lng : null,
    kind: f.kind || null,
    setting,
    accessType: pick(ACCESS_TYPES, f.accessType),
    condition: pick(CONDITIONS, f.condition),
    threePointLine: pick(THREE_POINT_LINES, f.threePointLine),
    hoops: Math.max(1, Number(f.hoops) || 1),
    hasLights: setting === "Outdoor" ? Boolean(f.hasLights) : null,
  };
}

export default function CourtPage() {
  const { home, uid, reload } = useCourt();
  const start = useMemo(() => toForm(home.form), [home.form]);
  const [form, setForm] = useState<ListingForm>(start);
  const [photo, setPhoto] = useState<ListingPhoto | null>(home.photo.cardUrl ? home.photo : null);
  const [uploading, setUploading] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);

  const dirty = JSON.stringify(form) !== JSON.stringify(start) || (photo?.fullUrl ?? "") !== (home.photo.fullUrl ?? "");
  const missing = allProblems(form, Boolean(photo));
  const ok = Object.keys(missing).length === 0 && !uploading;
  const closed = Boolean(home.listing?.admin);
  const live = courtStatus(home).live;

  // Unsaved changes are never dropped silently: closing or reloading the
  // tab gets the browser's own warning, and a link to another page asks first.
  useEffect(() => {
    if (!dirty) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href]");
      if (a && !a.getAttribute("href")!.startsWith("#") && !window.confirm(D.leaveUnsaved)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);

  const set = <K extends keyof ListingForm>(k: K, v: ListingForm[K]) => {
    setResult(null);
    setForm((f) => ({ ...f, [k]: v }));
  };

  async function pickPhoto(file: File) {
    setUploading(true);
    setUploadFailed(false);
    setResult(null);
    try {
      setPhoto(await uploadListingPhoto(uid, home.courtId, file));
    } catch {
      setUploadFailed(true);
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    if (!ok || !photo) {
      setTried(true);
      requestAnimationFrame(() => document.querySelector<HTMLElement>("[data-field-error]")?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    setBusy(true);
    setResult(null);
    try {
      if (home.listing) await updateListing({ listingId: home.listing.id, form, photo });
      else await updateOwnedCourt({ courtId: home.courtId, form, photo });
      const h = await reload();
      if (h) {
        setForm(toForm(h.form));
        setPhoto(h.photo.cardUrl ? h.photo : null);
      }
      setTried(false);
      setResult("saved");
    } catch {
      setResult("failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {!home.verified && home.listing && live && (
        <section className={`${box} mb-7 flex flex-col gap-4 bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5`}>
          <div>
            <h2 className={cardTitle}>{D.verifyTitle}</h2>
            <p className={`${cardLead} max-w-[40em]`}>{home.pending ? OWN.my.verifyPending : D.verifyBody}</p>
          </div>
          {!home.pending && (
            <Link href={`/my-courts/verify?listing=${home.listing.id}`} className={`${primaryLink} shrink-0`}>{OWN.my.getVerified}</Link>
          )}
        </section>
      )}

      {closed ? (
        <p className="text-[16px] text-text-secondary">{D.closed}</p>
      ) : (
        <>
          <CourtForm
            form={form}
            set={set}
            setAddress={(v) => { setResult(null); setForm((f) => ({ ...f, ...v })); }}
            photo={photo}
            uploading={uploading}
            uploadFailed={uploadFailed}
            onPickPhoto={pickPhoto}
            err={(k) => (tried ? missing[k] : undefined)}
            descriptionMax={home.descriptionMax}
          />
          <Gallery />

          {/* Stays in reach at the bottom of the screen while there is
              something to save, so Save is never a scroll away. */}
          <div className={`sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-ink bg-white px-4 py-3 sm:px-5 ${dirty || result ? "" : "hidden"}`}>
            <p role="status" className={`text-[15px] font-medium ${result === "failed" || (tried && !ok) ? "text-coral-dark" : result === "saved" ? "text-teal-dark" : "text-ink"}`}>
              {result === "saved" && !dirty ? D.saved : result === "failed" ? D.errSave : tried && !ok ? D.errFix : D.unsaved}
            </p>
            {dirty && (
              <div className="flex gap-2">
                <Button variant="quiet" onClick={() => { setForm(start); setPhoto(home.photo.cardUrl ? home.photo : null); setTried(false); setResult(null); }} className="h-11 px-4 text-[15px]">{D.discard}</Button>
                <Button variant="accent" busy={busy} onClick={save} className="h-11 min-w-[140px] px-5 text-[15px]">{busy ? D.saving : D.save}</Button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
