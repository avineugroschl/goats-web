"use client";

// Edit a claimed court's basics: photo, hours, phone, booking link and
// description (Avi, 2026-11-27: the free part of claiming). Saved through the
// server (ownerCourtUpdate), live at once; Avi is emailed every change.
// A paid listing is edited in the listing walkthrough instead.

import { useEffect, useState } from "react";
import Link from "next/link";
import { doc, getDoc } from "firebase/firestore";
import { bizDb } from "@/lib/firebase";
import { useBusinessAuth } from "@/lib/business-auth";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { Button, CountedText, Field, Panel, inputClass, panelLead, panelTitle } from "@/components/listing/ui";
import { quietLink } from "@/components/owners/links";
import { DESCRIPTION_MAX, OWN } from "@/lib/owners/config";
import { ListingPhoto, uploadListingPhoto } from "@/lib/listings/drafts";
import { updateOwnedCourt } from "@/lib/owners/status";

const T = OWN.edit;
type Form = { hours: string; phone: string; bookingUrl: string; description: string };

const validUrl = (v: string) => {
  try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; }
};

export default function EditOwnedCourt() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);
  const [courtId, setCourtId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [photoNow, setPhotoNow] = useState<string | null>(null);
  const [photo, setPhoto] = useState<ListingPhoto | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);

  useEffect(() => {
    if (!signedIn || !user) return;
    const id = new URLSearchParams(window.location.search).get("court");
    if (!id) return void window.location.replace("/my-courts");
    getDoc(doc(bizDb, "courts", id)).then((s) => {
      if (!s.exists() || s.get("ownerAccountId") !== user.uid || s.get("listingId")) return window.location.replace("/my-courts");
      setCourtId(id);
      setName(String(s.get("name") || ""));
      setPhotoNow((s.get("photoUrlCard") as string) || (s.get("photoUrl") as string) || null);
      setForm({
        hours: String(s.get("hoursOfOperation") || ""),
        phone: String(s.get("phoneNumber") || ""),
        bookingUrl: String(s.get("bookingUrl") || ""),
        description: String(s.get("goatsTake") || ""),
      });
    }).catch(() => window.location.replace("/my-courts"));
  }, [signedIn, user]);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn title="Sign in to see your courts" />;
  if (!form || !courtId) return <PageLoading />;
  const uid = user.uid;

  const problems: Partial<Record<keyof Form, string>> = {
    hours: form.hours.trim() ? undefined : T.errHours,
    phone: form.phone.replace(/\D/g, "").length >= 10 ? undefined : T.errPhone,
    bookingUrl: !form.bookingUrl.trim() || validUrl(form.bookingUrl.trim()) ? undefined : T.errBooking,
    description: form.description.trim() ? undefined : T.errDescription,
  };
  const ok = !Object.values(problems).some(Boolean) && !uploading;
  const set = (k: keyof Form, v: string) => { setForm({ ...form, [k]: v }); setResult(null); };
  const err = (k: keyof Form) => (tried ? problems[k] : undefined);

  async function pick(file: File) {
    setUploading(true);
    setUploadFailed(false);
    try {
      setPhoto(await uploadListingPhoto(uid, `court_${courtId}`, file));
      setResult(null);
    } catch {
      setUploadFailed(true);
    } finally {
      setUploading(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!ok || busy || !form || !courtId) return;
    setBusy(true);
    try {
      await updateOwnedCourt({ courtId, hours: form.hours.trim(), phone: form.phone.trim(), bookingUrl: form.bookingUrl.trim(), description: form.description.trim(), photo });
      setResult("saved");
    } catch {
      setResult("failed");
    } finally {
      setBusy(false);
    }
  }

  const shown = photo?.cardUrl ?? photoNow;
  return (
    <Panel current="mine" width="wide">
      <h1 className={panelTitle}>{name}</h1>
      <p className={panelLead}>{T.lead}</p>
      <form onSubmit={save} noValidate className="mt-8">
        <Field label={T.photo} error={uploadFailed ? T.errUpload : undefined}>
          {(id) => (
            <label htmlFor={id} className="relative block cursor-pointer overflow-hidden rounded-card border border-line bg-bg focus-within:border-ink">
              {shown ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={shown} alt="" className="aspect-[3/2] w-full object-cover" />
              ) : (
                <span className="flex aspect-[3/2] w-full items-center justify-center text-[15px] font-medium text-text-secondary">{T.change}</span>
              )}
              <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-3 py-1.5 text-[13px] font-bold text-ink shadow-sm">
                {uploading ? T.uploading : T.change}
              </span>
              <input id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) pick(f); e.target.value = ""; }} />
            </label>
          )}
        </Field>
        <Field label={T.hours} required error={err("hours")}>
          {(id) => <input id={id} className={inputClass} value={form.hours} placeholder={T.hoursPh} onChange={(e) => set("hours", e.target.value)} />}
        </Field>
        <Field label={T.phone} required error={err("phone")}>
          {(id) => <input id={id} className={inputClass} type="tel" inputMode="tel" autoComplete="tel" value={form.phone} placeholder={T.phonePh} onChange={(e) => set("phone", e.target.value)} />}
        </Field>
        <Field label={T.booking} error={err("bookingUrl")}>
          {(id) => <input id={id} className={inputClass} type="url" inputMode="url" value={form.bookingUrl} placeholder={T.bookingPh} onChange={(e) => set("bookingUrl", e.target.value)} />}
        </Field>
        <Field label={T.description} required error={err("description")}>
          {(id) => <CountedText id={id} rows={6} max={DESCRIPTION_MAX} value={form.description} placeholder={T.descriptionPh} onChange={(v) => set("description", v)} />}
        </Field>
        <div className="mt-4 flex gap-3">
          <Link href="/my-courts" className={`${quietLink} w-28`}>{T.cancel}</Link>
          <Button type="submit" variant="accent" busy={busy} dulled={!ok} className="flex-1">{busy ? T.saving : T.save}</Button>
        </div>
        <p className="mt-3 min-h-[20px] text-[14px]" role="status">
          {result === "saved" ? <span className="text-teal-dark">{T.saved}</span> : result === "failed" ? <span className="text-coral-dark">{T.errSave}</span> : null}
        </p>
      </form>
    </Panel>
  );
}
