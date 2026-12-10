"use client";

// The court's details as one plain form, for the dashboard's Court page
// (2026-12-09, Avi: closer to the old admin portal; uniform boxes and
// dropdowns instead of the wizard's big choice buttons, nothing pushed to the
// right for the sake of a section label, and latitude / longitude boxes beside
// the map). Same fields, option lists, labels and rules as the wizard
// (lib/listings/config, stepProblems); only the controls differ.

import { useEffect, useState } from "react";
import { AddressPicker } from "@/components/listing/AddressPicker";
import type { FieldsProps } from "@/components/listing/CourtFields";
import {
  ACCESS_TYPES,
  CONDITIONS,
  DESCRIPTION_MAX,
  HOOPS_MAX,
  HOOPS_MIN,
  HOURS_MAX,
  SETTINGS,
  THREE_POINT_LINES,
  TXT,
} from "@/lib/listings/config";
import { OWN } from "@/lib/owners/config";

const D = OWN.dash;
const control =
  "h-11 w-full rounded-[8px] border border-line bg-white px-3 text-[16px] text-ink placeholder:text-text-muted outline-none transition-colors duration-150 focus:border-ink";

// A dropdown with its arrow drawn by us, 12px in from the edge (the
// browser's own arrow sits hard against the end of the box).
const select = `${control} appearance-none pr-10`;
const arrow = {
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 20 20' fill='none' stroke='#1A1A1A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M5 7.5l5 5 5-5'/></svg>")}")`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "right 12px center",
  backgroundSize: "16px 16px",
} as const;

function F({ label, required, error, wide, children }: { label: string; required?: boolean; error?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <label className={`relative block pb-6 ${wide ? "sm:col-span-2" : ""}`} data-field-error={error ? "" : undefined}>
      <span className="mb-1 block text-[13px] font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-coral-dark" aria-hidden="true">*</span>}
      </span>
      {children}
      <span role="alert" className="absolute bottom-1 left-0 text-[13px] leading-[18px] text-coral-dark">{error ?? ""}</span>
    </label>
  );
}

function Select<T extends string>({ value, options, onChange }: { value: T | null; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <select className={select} style={arrow} value={value ?? ""} onChange={(e) => e.target.value && onChange(e.target.value as T)}>
      {value === null && <option value="">{D.choose}</option>}
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}

// A coordinate box. Holds what is being typed; a valid number moves the pin.
function Coord({ value, min, max, onChange }: { value: number | null; min: number; max: number; onChange: (n: number) => void }) {
  const shown = (v: number | null) => (v === null ? "" : String(Math.round(v * 1e6) / 1e6));
  const [text, setText] = useState(shown(value));
  useEffect(() => {
    // Follow the pin when it is dragged or a new address is picked, but leave
    // alone what the person is in the middle of typing.
    setText((t) => (value !== null && t.trim() !== "" && Math.abs(Number(t) - value) < 1e-9 ? t : shown(value)));
  }, [value]);
  return (
    <input
      className={control}
      inputMode="decimal"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        const n = Number(e.target.value);
        if (e.target.value.trim() !== "" && Number.isFinite(n) && n >= min && n <= max) onChange(n);
      }}
    />
  );
}

export function CourtForm({ form, set, setAddress, photo, uploading, uploadFailed, onPickPhoto, err, descriptionMax = DESCRIPTION_MAX, existing = true }: FieldsProps) {
  const outdoor = form.setting === "Outdoor";
  return (
    <div className="grid max-w-[860px] gap-x-5 sm:grid-cols-2">
      {/* The photo first: it is what an owner recognises the court by, and
          the thing most often changed. */}
      <div className="relative pb-6 sm:col-span-2" id="sheet-photo" data-field-error={uploadFailed || err("photo") ? "" : undefined}>
        <span className="mb-1 block text-[13px] font-medium text-ink">{TXT.photo.label}<span className="ml-0.5 text-coral-dark" aria-hidden="true">*</span></span>
        <div className="flex flex-wrap items-end gap-4">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo.cardUrl} alt="" className="aspect-[3/2] w-[240px] rounded-[8px] border border-line object-cover" />
          ) : (
            <span className="flex aspect-[3/2] w-[240px] items-center justify-center rounded-[8px] border border-dashed border-line text-[14px] text-text-secondary">{TXT.photo.add}</span>
          )}
          <label className="inline-flex h-10 cursor-pointer items-center rounded-[8px] border border-line px-4 text-[15px] font-bold text-ink transition-colors duration-150 hover:bg-surface-variant focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-teal-dark">
            {uploading ? TXT.photo.uploading : photo ? TXT.photo.change : TXT.photo.add}
            <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; if (f) onPickPhoto(f); e.target.value = ""; }} />
          </label>
        </div>
        <span role="alert" className="absolute bottom-1 left-0 text-[13px] leading-[18px] text-coral-dark">{uploadFailed ? TXT.photo.errUpload : err("photo") ?? ""}</span>
      </div>
      <F label={TXT.where.name} required error={err("name")}>
        <input className={control} value={form.name} autoComplete="organization" onChange={(e) => set("name", e.target.value)} />
      </F>
      <F label={TXT.contact.phone} error={err("phone")}>
        <input className={control} type="tel" inputMode="tel" value={form.phone} placeholder={TXT.contact.phonePh} autoComplete="tel" onChange={(e) => set("phone", e.target.value)} />
      </F>

      {/* Address lookup (shared with the wizard), the pin as numbers, then
          the pin on the map. */}
      <div className="pb-4 sm:col-span-2">
        <AddressPicker
          address={form.address}
          lat={form.lat}
          lng={form.lng}
          error={err("address")}
          skipNearby={existing}
          inputClassName={control}
          onChange={setAddress}
          between={
            <div className="grid gap-x-5 sm:grid-cols-2">
              <F label={D.latitude}>
                <Coord value={form.lat} min={-90} max={90} onChange={(n) => form.lng !== null && setAddress({ address: form.address, lat: n, lng: form.lng })} />
              </F>
              <F label={D.longitude}>
                <Coord value={form.lng} min={-180} max={180} onChange={(n) => form.lat !== null && setAddress({ address: form.address, lat: form.lat, lng: n })} />
              </F>
            </div>
          }
        />
      </div>
      <F label={TXT.contact.access} required error={err("accessType")}>
        <Select value={form.accessType} options={ACCESS_TYPES} onChange={(v) => set("accessType", v)} />
      </F>
      <F label={TXT.court.hoops} required>
        <input className={control} type="number" min={HOOPS_MIN} max={HOOPS_MAX} value={form.hoops} onChange={(e) => set("hoops", Math.min(HOOPS_MAX, Math.max(HOOPS_MIN, Math.round(Number(e.target.value) || HOOPS_MIN))))} />
      </F>
      <F label={TXT.court.setting} required error={err("setting")}>
        <Select value={form.setting} options={SETTINGS} onChange={(v) => { set("setting", v); if (v === "Indoor") set("hasLights", null); }} />
      </F>
      <F label={TXT.court.lights} required={outdoor} error={err("hasLights")}>
        {outdoor ? (
          <select className={select} style={arrow} value={form.hasLights === null ? "" : form.hasLights ? "yes" : "no"} onChange={(e) => e.target.value && set("hasLights", e.target.value === "yes")}>
            {form.hasLights === null && <option value="">{D.choose}</option>}
            <option value="yes">{TXT.court.yes}</option>
            <option value="no">{TXT.court.no}</option>
          </select>
        ) : (
          <input className={`${control} bg-surface-variant text-text-secondary`} value={D.indoorLit} disabled />
        )}
      </F>
      <F label={TXT.court.condition} required error={err("condition")}>
        <Select value={form.condition} options={CONDITIONS} onChange={(v) => set("condition", v)} />
      </F>
      <F label={TXT.court.threePoint} required error={err("threePointLine")}>
        <Select value={form.threePointLine} options={THREE_POINT_LINES} onChange={(v) => set("threePointLine", v)} />
      </F>

      <F label={TXT.contact.hours} required error={err("hours")} wide>
        <textarea rows={2} maxLength={HOURS_MAX} className={`${control} h-auto resize-y py-2.5 leading-[1.45]`} value={form.hours} placeholder={TXT.contact.hoursPh} onChange={(e) => set("hours", e.target.value)} />
      </F>
      <F label={D.bookingLabel} error={err("bookingUrl")} wide>
        <input className={control} type="url" inputMode="url" value={form.bookingUrl} placeholder={TXT.booking.ph} autoComplete="url" onChange={(e) => set("bookingUrl", e.target.value)} />
      </F>
      <F label={TXT.photo.description} required error={err("description")} wide>
        <textarea rows={5} maxLength={descriptionMax} className={`${control} h-auto resize-y py-2.5 leading-[1.45]`} value={form.description} onChange={(e) => set("description", e.target.value)} />
        <span className="absolute bottom-1 right-0 text-[12px] tabular-nums text-text-muted" aria-hidden="true">{form.description.length}/{descriptionMax}</span>
      </F>

    </div>
  );
}
