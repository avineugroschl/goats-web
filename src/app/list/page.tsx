"use client";

// Paid listing walkthrough. SAMPLE STAGE (2026-11-24): all five steps, kept
// in the browser only. Sign-in, saved drafts, the address lookup with a map
// pin, and payment are wired in next.

import { useEffect, useState } from "react";
import { Button, ChipGroup, Counter, Field, StepShell, inputClass } from "@/components/listing/ui";
import {
  CourtSetting,
  DESCRIPTION_MAX,
  FACILITY_KINDS,
  FacilityKindId,
  HOOPS_MAX,
  HOOPS_MIN,
  LISTING_PRICE,
  SETTINGS,
  STEPS,
  StepId,
  TXT,
} from "@/lib/listings/config";

type Form = {
  name: string;
  address: string;
  kind: FacilityKindId | null;
  setting: CourtSetting | null;
  hoops: number;
  hours: string;
  access: string;
  bookingUrl: string;
  phone: string;
  description: string;
};

const EMPTY: Form = {
  name: "", address: "", kind: null, setting: null, hoops: 2,
  hours: "", access: "", bookingUrl: "", phone: "", description: "",
};

const SETTING_OPTIONS = SETTINGS.map((s) => ({ id: s, label: s }));
const REVIEW = STEPS.indexOf("review");

function looksLikeUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

// What is missing on a step. This one function owns "is this step done": the
// dulled Next button, the field messages and the review screen all read it.
function problems(step: StepId, f: Form, hasPhoto: boolean): Record<string, string> {
  const p: Record<string, string> = {};
  if (step === "where") {
    if (!f.name.trim()) p.name = TXT.where.errName;
    if (!f.address.trim()) p.address = TXT.where.errAddress;
  } else if (step === "court") {
    if (!f.kind) p.kind = TXT.court.errKind;
    if (!f.setting) p.setting = TXT.court.errSetting;
  } else if (step === "access") {
    if (!f.access.trim()) p.access = TXT.access.errAccess;
    if (f.bookingUrl.trim() && !looksLikeUrl(f.bookingUrl.trim())) p.bookingUrl = TXT.access.errBooking;
  } else if (step === "photo") {
    if (!hasPhoto) p.photo = TXT.photo.errPhoto;
    if (!f.description.trim()) p.description = TXT.photo.errDescription;
  }
  return p;
}

export default function ListPage() {
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [fromReview, setFromReview] = useState(false);
  const [form, setForm] = useState<Form>(EMPTY);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  // Release the preview when it is replaced or the page closes.
  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const id = STEPS[step];
  const missing = problems(id, form, Boolean(photoUrl));
  const ok = Object.keys(missing).length === 0;
  const err = (k: string) => (tried ? missing[k] : undefined);

  function go(to: number, viaReview = false) {
    setTried(false);
    setFromReview(viaReview);
    setStep(to);
  }
  function next() {
    if (!ok) return setTried(true);
    go(fromReview ? REVIEW : Math.min(step + 1, REVIEW));
  }

  const kindLabel = FACILITY_KINDS.find((k) => k.id === form.kind)?.label ?? "";
  const facts = [form.setting, `${form.hoops} ${form.hoops === 1 ? "hoop" : "hoops"}`, kindLabel].filter(Boolean).join(", ");

  const footer =
    id === "review" ? (
      <>
        <Button variant="quiet" onClick={() => go(step - 1)} className="w-24">{TXT.back}</Button>
        <Button variant="accent" className="flex-1">{TXT.review.pay}</Button>
      </>
    ) : (
      <>
        <Button variant="quiet" onClick={() => go(step - 1)} className={`w-24 ${step === 0 || fromReview ? "invisible" : ""}`}>
          {TXT.back}
        </Button>
        <Button onClick={next} dulled={!ok} className="flex-1">
          {fromReview ? TXT.review.backToReview : TXT.next}
        </Button>
      </>
    );

  return (
    <StepShell step={step + 1} total={STEPS.length} title={TXT[id].title} footer={footer}>
      {id === "where" && (
        <div>
          <Field label={TXT.where.name} required error={err("name")}>
            {(i) => <input id={i} className={inputClass} value={form.name} placeholder={TXT.where.namePh} autoComplete="organization" onChange={(e) => set("name", e.target.value)} />}
          </Field>
          <Field label={TXT.where.address} required error={err("address")}>
            {(i) => <input id={i} className={inputClass} value={form.address} placeholder={TXT.where.addressPh} autoComplete="off" onChange={(e) => set("address", e.target.value)} />}
          </Field>
          {/* Map with a draggable pin goes here once the Google key exists. */}
          <div className="flex h-44 items-center justify-center rounded-card border border-dashed border-line bg-bg text-[14px] text-text-secondary">
            {TXT.where.mapHint}
          </div>
        </div>
      )}

      {id === "court" && (
        <div>
          <Field label={TXT.court.kind} required error={err("kind")}>
            {() => <ChipGroup options={FACILITY_KINDS} value={form.kind} onChange={(v) => set("kind", v)} />}
          </Field>
          <Field label={TXT.court.setting} required error={err("setting")}>
            {() => <ChipGroup options={SETTING_OPTIONS} value={form.setting} onChange={(v) => set("setting", v)} />}
          </Field>
          <Field label={TXT.court.hoops}>
            {() => <Counter label="hoops" value={form.hoops} min={HOOPS_MIN} max={HOOPS_MAX} onChange={(n) => set("hoops", n)} />}
          </Field>
        </div>
      )}

      {id === "access" && (
        <div>
          <Field label={TXT.access.access} required error={err("access")}>
            {(i) => <input id={i} className={inputClass} value={form.access} placeholder={TXT.access.accessPh} onChange={(e) => set("access", e.target.value)} />}
          </Field>
          <Field label={TXT.access.hours}>
            {(i) => <input id={i} className={inputClass} value={form.hours} placeholder={TXT.access.hoursPh} onChange={(e) => set("hours", e.target.value)} />}
          </Field>
          <Field label={TXT.access.booking} error={err("bookingUrl")}>
            {(i) => <input id={i} className={inputClass} type="url" inputMode="url" value={form.bookingUrl} placeholder={TXT.access.bookingPh} autoComplete="url" onChange={(e) => set("bookingUrl", e.target.value)} />}
          </Field>
          <Field label={TXT.access.phone}>
            {(i) => <input id={i} className={inputClass} type="tel" inputMode="tel" value={form.phone} placeholder={TXT.access.phonePh} autoComplete="tel" onChange={(e) => set("phone", e.target.value)} />}
          </Field>
        </div>
      )}

      {id === "photo" && (
        <div>
          <Field label={photoUrl ? TXT.photo.change : TXT.photo.add} required error={err("photo")}>
            {(i) => (
              <label htmlFor={i} className="block cursor-pointer overflow-hidden rounded-card border border-dashed border-line bg-bg focus-within:border-ink">
                {photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photoUrl} alt="" className="aspect-[3/2] w-full object-cover" />
                ) : (
                  <span className="flex aspect-[3/2] w-full items-center justify-center text-[15px] font-medium text-text-secondary">
                    {TXT.photo.add}
                  </span>
                )}
                <input
                  id={i}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setPhotoUrl(URL.createObjectURL(file));
                  }}
                />
              </label>
            )}
          </Field>
          <Field label={TXT.photo.description} required error={err("description")}>
            {(i) => (
              <textarea
                id={i}
                rows={4}
                maxLength={DESCRIPTION_MAX}
                className={`${inputClass} h-auto resize-none py-3 leading-[1.45]`}
                value={form.description}
                placeholder={TXT.photo.descriptionPh}
                onChange={(e) => set("description", e.target.value)}
              />
            )}
          </Field>
        </div>
      )}

      {id === "review" && (
        <div className="pb-6">
          <div className="overflow-hidden rounded-card border border-line">
            {photoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="" className="aspect-[3/2] w-full object-cover" />
            )}
            <div className="p-4">
              <p className="text-[18px] font-bold leading-tight text-ink">{form.name}</p>
              <p className="mt-1 text-[14px] text-text-secondary">{facts}</p>
              <p className="mt-0.5 text-[14px] text-text-secondary">{form.address}</p>
            </div>
          </div>
          <p className="mt-2 text-[13px] text-text-secondary">{TXT.review.hint}</p>

          <ul className="mt-5 divide-y divide-line border-y border-line">
            {(["where", "court", "access", "photo"] as const).map((s) => (
              <li key={s} className="flex items-center justify-between py-3">
                <span className="text-[15px] text-ink">{TXT.review.rows[s]}</span>
                <button
                  type="button"
                  onClick={() => go(STEPS.indexOf(s), true)}
                  className="rounded text-[14px] font-bold text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
                >
                  {TXT.review.edit}
                </button>
              </li>
            ))}
          </ul>

          <div className="mt-5 rounded-card bg-ink p-4 text-white">
            <p className="text-[20px] font-bold leading-tight">
              {LISTING_PRICE.label} <span className="text-[14px] font-medium text-white/70">{LISTING_PRICE.per}</span>
            </p>
            <p className="mt-1 text-[14px] text-white/70">{TXT.review.liveNote}</p>
          </div>
        </div>
      )}
    </StepShell>
  );
}
