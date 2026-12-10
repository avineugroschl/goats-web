"use client";

// Every court field, in the wizard's five groups (2026-12-09). ONE place for
// them, used three ways so they can never differ:
//   - the wizard shows one group per step (`CourtFields group=...`);
//   - the wizard's review step shows them all on one page (`CourtSheet`);
//   - a court's page in My courts shows the same fields as a plainer form
//     (components/owners/CourtForm), under the same rules.
// Avi, 2026-12-09: managing a court should be one form like the old operator
// dashboard's, never a trip back through the wizard.

import { AddressPicker } from "@/components/listing/AddressPicker";
import { ChipGroup, Counter, CountedText, Field, Info, inputClass } from "@/components/listing/ui";
import {
  ACCESS_TYPES,
  CONDITIONS,
  DESCRIPTION_MAX,
  HOOPS_MAX,
  HOOPS_MIN,
  HOURS_MAX,
  SETTINGS,
  STEPS,
  THREE_POINT_LINES,
  TXT,
} from "@/lib/listings/config";
import { ListingForm, ListingPhoto, stepProblems } from "@/lib/listings/drafts";

const opts = <T extends string>(list: readonly T[]) => list.map((v) => ({ id: v, label: v }));
const SETTING_OPTIONS = opts(SETTINGS);
const ACCESS_OPTIONS = opts(ACCESS_TYPES);
const CONDITION_OPTIONS = opts(CONDITIONS);
const THREE_POINT_OPTIONS = opts(THREE_POINT_LINES);
const YES_NO = [
  { id: "yes" as const, label: TXT.court.yes },
  { id: "no" as const, label: TXT.court.no },
];

export const GROUPS = ["where", "contact", "court", "booking", "photo"] as const;
export type Group = (typeof GROUPS)[number];

/** Everything still missing across the whole court, field -> message. */
export function allProblems(form: ListingForm, hasPhoto: boolean): Record<string, string> {
  return Object.assign({}, ...STEPS.map((s) => stepProblems(s, form, hasPhoto)));
}

export type FieldsProps = {
  form: ListingForm;
  set: <K extends keyof ListingForm>(k: K, v: ListingForm[K]) => void;
  setAddress: (v: { address: string; lat: number | null; lng: number | null }) => void;
  photo: ListingPhoto | null;
  uploading: boolean;
  uploadFailed: boolean;
  onPickPhoto: (file: File) => void;
  err: (k: string) => string | undefined; // the message to show under a field, if any
  descriptionMax?: number;
  existing?: boolean; // a court already in the app: no "is it one of these?" check on its own address
};

export function CourtFields({ group, form, set, setAddress, photo, uploading, uploadFailed, onPickPhoto, err, descriptionMax = DESCRIPTION_MAX, existing = false }: FieldsProps & { group: Group }) {
  if (group === "where") {
    return (
      <div>
        <Field label={TXT.where.name} required error={err("name")}>
          {(i) => <input id={i} className={inputClass} value={form.name} placeholder={TXT.where.namePh} autoComplete="organization" onChange={(e) => set("name", e.target.value)} />}
        </Field>
        <AddressPicker address={form.address} lat={form.lat} lng={form.lng} error={err("address")} skipNearby={existing} onChange={setAddress} />
      </div>
    );
  }
  if (group === "contact") {
    return (
      <div>
        <Field label={TXT.contact.access} required error={err("accessType")}>
          {() => <ChipGroup columns={3} options={ACCESS_OPTIONS} value={form.accessType} onChange={(v) => set("accessType", v)} />}
        </Field>
        <Field label={TXT.contact.hours} required error={err("hours")}>
          {(i) => (
            <textarea id={i} rows={3} maxLength={HOURS_MAX} className={`${inputClass} h-auto resize-none py-3 leading-[1.45]`} value={form.hours} placeholder={TXT.contact.hoursPh} onChange={(e) => set("hours", e.target.value)} />
          )}
        </Field>
        <Field label={TXT.contact.phone} error={err("phone")}>
          {(i) => <input id={i} className={inputClass} type="tel" inputMode="tel" value={form.phone} placeholder={TXT.contact.phonePh} autoComplete="tel" onChange={(e) => set("phone", e.target.value)} />}
        </Field>
      </div>
    );
  }
  if (group === "court") {
    return (
      <div>
        <Field label={TXT.court.hoops} required>
          {() => <Counter label="hoops" value={form.hoops} min={HOOPS_MIN} max={HOOPS_MAX} onChange={(n) => set("hoops", n)} />}
        </Field>
        <Field label={TXT.court.setting} required error={err("setting")}>
          {() => <ChipGroup options={SETTING_OPTIONS} value={form.setting} onChange={(v) => set("setting", v)} />}
        </Field>
        {form.setting === "Outdoor" && (
          <Field label={TXT.court.lights} required error={err("hasLights")}>
            {() => (
              <ChipGroup options={YES_NO} value={form.hasLights === null ? null : form.hasLights ? "yes" : "no"} onChange={(v) => set("hasLights", v === "yes")} />
            )}
          </Field>
        )}
        <Field label={TXT.court.condition} required error={err("condition")}>
          {() => <ChipGroup columns={3} options={CONDITION_OPTIONS} value={form.condition} onChange={(v) => set("condition", v)} />}
        </Field>
        <Field label={TXT.court.threePoint} required error={err("threePointLine")}>
          {() => <ChipGroup columns={3} options={THREE_POINT_OPTIONS} value={form.threePointLine} onChange={(v) => set("threePointLine", v)} />}
        </Field>
      </div>
    );
  }
  if (group === "booking") {
    return (
      <div>
        <div className="mb-6"><Info>{TXT.booking.info}</Info></div>
        <Field label={TXT.booking.label} error={err("bookingUrl")}>
          {(i) => <input id={i} className={inputClass} type="url" inputMode="url" value={form.bookingUrl} placeholder={TXT.booking.ph} autoComplete="url" onChange={(e) => set("bookingUrl", e.target.value)} />}
        </Field>
      </div>
    );
  }
  return (
    <div>
      <Field label={TXT.photo.label} required error={uploadFailed ? TXT.photo.errUpload : err("photo")}>
        {(i) => (
          <label htmlFor={i} className="relative block cursor-pointer overflow-hidden rounded-card border border-dashed border-line bg-white focus-within:border-ink">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.cardUrl} alt="" className="aspect-[3/2] w-full object-cover" />
            ) : (
              <span className="flex aspect-[3/2] w-full items-center justify-center text-[15px] font-medium text-text-secondary">
                {uploading ? TXT.photo.uploading : TXT.photo.add}
              </span>
            )}
            {photo && !uploading && (
              <span className="absolute bottom-3 right-3 rounded-full bg-white px-3.5 py-2 text-[14px] font-bold text-ink shadow-[0_1px_4px_rgba(26,26,26,0.25)]">
                {TXT.photo.change}
              </span>
            )}
            {uploading && photo && (
              <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-[15px] font-medium text-ink">
                {TXT.photo.uploading}
              </span>
            )}
            <input
              id={i}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onPickPhoto(file);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </Field>
      {/* Shares the line with the photo message, so only one shows. */}
      {!(uploadFailed || err("photo")) && <p className="-mt-6 mb-6 text-[13px] leading-[18px] text-text-secondary">{TXT.photo.hint}</p>}
      <Field label={TXT.photo.description} required error={err("description")}>
        {(i) => (
          <>
            <div className="mb-2"><Info>{TXT.photo.descriptionInfo}</Info></div>
            <CountedText id={i} rows={5} max={descriptionMax} value={form.description} onChange={(v) => set("description", v)} />
          </>
        )}
      </Field>
    </div>
  );
}

/** The whole court on one page, group under group: the wizard's review
 *  step. (The dashboard's Court page uses the plainer CourtForm.) */
export function CourtSheet(props: FieldsProps) {
  return (
    <div className="flex flex-col gap-6">
      {GROUPS.map((g) => (
        <section key={g} aria-labelledby={`sheet-${g}`}>
          <h2 id={`sheet-${g}`} className="mb-5 text-[22px] font-bold leading-[1.2] tracking-[-0.01em] text-ink">{TXT.sheet[g]}</h2>
          <CourtFields group={g} {...props} />
        </section>
      ))}
    </div>
  );
}
