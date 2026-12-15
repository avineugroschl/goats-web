"use client";

// "More photos" on the Court page, under the court's details (2026-12-09:
// photos are not a section of their own). Free for every verified owner;
// until then the Add button is shown as unavailable and pressing it says
// what opens it. Same gallery the apps show on a court.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cardLead, cardTitle, courtStatus, useCourt } from "@/components/owners/CourtShell";
import { primaryLink } from "@/components/owners/links";
import { textLink } from "@/components/owners/links";
import { OWN } from "@/lib/owners/config";
import { GalleryPhoto, gallery, uploadGalleryPhoto } from "@/lib/owners/status";

const D = OWN.dash;
const add = "inline-flex h-11 shrink-0 items-center gap-2 rounded-control px-5 text-[15px] font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";

export function Gallery() {
  const { home, uid } = useCourt();
  const tools = home.verified; // the one thing that opens the gallery
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);
  const [progress, setProgress] = useState<{ n: number; of: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [asked, setAsked] = useState(false); // pressed Add while locked
  const input = useRef<HTMLInputElement>(null);
  const courtId = home.courtId;

  useEffect(() => {
    if (!home.verified) return;
    gallery({ courtId, action: "list" }).then((r) => setPhotos(r.photos)).catch(() => undefined);
  }, [home.verified, courtId]);

  async function upload(files: File[]) {
    if (!files.length) return;
    const cut = files.length > 20; // the server takes 20 per go
    files = files.slice(0, 20);
    setNote(null);
    const done: { url: string; storagePath: string }[] = [];
    let failed = false;
    for (let i = 0; i < files.length; i++) {
      setProgress({ n: i + 1, of: files.length });
      try { done.push(await uploadGalleryPhoto(uid, files[i])); } catch { failed = true; }
    }
    try {
      if (done.length) {
        const r = await gallery({ courtId, action: "add", photos: done });
        setPhotos(r.photos);
        if (r.full) setNote(D.galleryFull);
        else if (cut) setNote(D.galleryBatch);
      }
    } catch {
      failed = true;
    }
    if (failed) setNote(D.errGallery);
    setProgress(null);
  }

  return (
    <section aria-labelledby="gallery-h" className="max-w-[860px] border-t border-line py-7">
      <h2 id="gallery-h" className={`${cardTitle} mb-1`}>{D.galleryTitle}</h2>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className={`${cardLead} mt-0`}>{tools ? D.galleryLead : D.galleryLocked}</p>
          {tools ? (
            <button type="button" disabled={Boolean(progress)} onClick={() => input.current?.click()} className={`${add} bg-teal text-ink hover:bg-teal-dark disabled:opacity-60`}>
              {progress ? D.uploadingN(progress.n, progress.of) : D.addPhotos}
            </button>
          ) : (
            <button type="button" aria-expanded={asked} onClick={() => setAsked(true)} className={`${add} border border-line bg-surface-variant text-text-secondary`}>
              <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="9" width="12" height="8" rx="2" /><path d="M7 9V6.500a3 3 0 016 0V9" /></svg>
              {D.addPhotos}
            </button>
          )}
          <input ref={input} type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { const f = Array.from(e.target.files ?? []); e.target.value = ""; upload(f); }} />
        </div>
        {!tools && asked && (
          <div className="mt-4 flex max-w-[640px] flex-col gap-3 rounded-[10px] border border-line px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[15px] text-ink">{home.pending ? D.step1Pending : `${D.step1}. ${D.step1Body}`}</p>
            {!home.pending && home.listing && courtStatus(home).live && (
              <Link href={`/my-courts/verify?listing=${home.listing.id}`} className={`${primaryLink} h-10 shrink-0 px-4 text-[15px]`}>{OWN.my.getVerified}</Link>
            )}
          </div>
        )}
        {note && <p role="status" className="mt-3 text-[14px] text-coral-dark">{note}</p>}
        {photos.length > 0 && (
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {photos.map((p) => (
              <li key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-[8px] border border-line object-cover" />
                {p.mine && (
                  <button type="button" className={`${textLink} mt-1 min-h-9 font-medium text-text-secondary`} onClick={() => gallery({ courtId, action: "remove", photoId: p.id }).then((r) => setPhotos(r.photos)).catch(() => setNote(D.errAction))}>
                    {D.removePhoto}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
