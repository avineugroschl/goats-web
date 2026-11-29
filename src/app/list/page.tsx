"use client";

// Paid listing walkthrough: sign in, five steps, saved as you go.
// Steps and fields mirror the apps' Add Court form (see lib/listings/config).
// Three ways in: a new or resumed draft (default, ?d=, ?new=1), or editing a
// court that is already listed (?edit=<listingId>), which saves through the
// server and never touches drafts.

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useBusinessAuth } from "@/lib/business-auth";
import { Button, ChipGroup, Counter, CountedText, Field, StepShell, inputClass } from "@/components/listing/ui";
import { AppCourtCard } from "@/components/listing/AppCourtCard";
import { PageLoading, SignIn } from "@/components/listing/SignIn";
import { AddressPicker } from "@/components/listing/AddressPicker";
import { loadListing, startCheckout, updateListing } from "@/lib/listings/status";
import {
  ACCESS_TYPES,
  CONDITIONS,
  DESCRIPTION_MAX,
  FACILITY_KINDS,
  HOOPS_MAX,
  HOOPS_MIN,
  LISTING_PRICE,
  SETTINGS,
  STEPS,
  THREE_POINT_LINES,
  TXT,
} from "@/lib/listings/config";
import {
  EMPTY_FORM,
  FORMAT_PROBLEMS,
  ListingForm,
  ListingPhoto,
  listDrafts,
  loadDraft,
  newDraftId,
  saveDraft,
  stepProblems,
  uploadListingPhoto,
} from "@/lib/listings/drafts";

const opts = <T extends string>(list: readonly T[]) => list.map((v) => ({ id: v, label: v }));
const SETTING_OPTIONS = opts(SETTINGS);
const ACCESS_OPTIONS = opts(ACCESS_TYPES);
const CONDITION_OPTIONS = opts(CONDITIONS);
const THREE_POINT_OPTIONS = opts(THREE_POINT_LINES);
const YES_NO = [
  { id: "yes" as const, label: TXT.court.yes },
  { id: "no" as const, label: TXT.court.no },
];
const REVIEW = STEPS.indexOf("review");
// Field names for the "Still needed" line, keyed like stepProblems().
const FIELD_NAMES: Record<string, string> = {
  name: TXT.where.name,
  address: TXT.where.address,
  kind: TXT.court.kind,
  setting: TXT.court.setting,
  accessType: TXT.court.access,
  hasLights: TXT.court.lights,
  condition: TXT.details.condition,
  threePointLine: TXT.details.threePoint,
  hours: TXT.details.hours,
  phone: TXT.details.phone,
  bookingUrl: TXT.details.booking,
  photo: TXT.neededLabels.photo,
  description: TXT.neededLabels.description,
};
const SAVE_DELAY_MS = 800;

export default function ListPage() {
  const { user, loading } = useBusinessAuth();
  const signedIn = Boolean(user && !user.isAnonymous);

  const [draftId, setDraftId] = useState<string | null>(null); // null until the draft is resolved
  const [form, setForm] = useState<ListingForm>(EMPTY_FORM);
  const [photo, setPhoto] = useState<ListingPhoto | null>(null);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [fromReview, setFromReview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadFailed, setUploadFailed] = useState(false);
  const [editing, setEditing] = useState(false); // true = an already-listed court
  const [sending, setSending] = useState(false);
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
        if (cancelled) return;
        if (!l || l.ownerId !== user.uid) return window.location.replace("/my-courts");
        setForm({ ...EMPTY_FORM, ...l.form });
        setPhoto(l.photo);
        entryStep.current = REVIEW;
        setStep(REVIEW);
        setEditing(true);
        setDraftId(l.id);
        return;
      }
      const wanted = q.get("d");
      let d = wanted ? await loadDraft(wanted).catch(() => null) : null;
      if (!d && q.get("new") !== "1") d = (await listDrafts(user.uid).catch(() => []))[0] ?? null;
      if (cancelled) return;
      if (d) {
        setForm(d.form);
        setPhoto(d.photo);
        const at = Math.min(Math.max(d.step, 0), REVIEW);
        entryStep.current = at;
        setStep(at);
        setDraftId(d.id);
      } else {
        entryStep.current = 0;
        setDraftId(newDraftId());
      }
    })();
    return () => { cancelled = true; };
  }, [signedIn, user]);

  // Autosave: a short pause after any change, and on every step change.
  useEffect(() => {
    if (!user || !draftId || !dirty.current || editing) return;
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
  }, [user, draftId, form, photo, step, editing]);

  // Save anything not yet saved, right now. Used on the way out: the autosave
  // above waits a moment after each change, and leaving inside that moment
  // used to drop the last thing typed.
  const flush = useCallback(async () => {
    if (!user || !draftId || editing || !dirty.current) return;
    dirty.current = false;
    await saveDraft(user.uid, { id: draftId, ...latest.current }).catch(() => { dirty.current = true; });
  }, [user, draftId, editing]);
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
      setFromReview(false);
      setStep(Math.min(Math.max(to, 0), REVIEW));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  if (loading) return <PageLoading />;
  if (!signedIn || !user) return <SignIn />;
  if (!draftId) return <PageLoading />;

  const id = STEPS[step];
  const missing = stepProblems(id, form, Boolean(photo));
  const ok = Object.keys(missing).length === 0 && !uploading;
  const err = (k: string) => (tried ? missing[k] : undefined);

  function go(to: number, viaReview = false) {
    dirty.current = true;
    setTried(false);
    setFromReview(viaReview);
    setStep(to);
    window.history.pushState({ listStep: to }, "", window.location.href);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  // Out to My courts from any step. A draft is saved first; changes to a
  // listed court are only ever saved by its Save button.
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
    go(fromReview ? REVIEW : Math.min(step + 1, REVIEW));
  }

  // The line above Back/Next. One field: say exactly what it needs. Several:
  // one compact count. Either way it is a button that jumps to the first
  // affected field, where the specific message sits.
  const keys = Object.keys(missing);
  const noteText =
    keys.length === 0
      ? ""
      : keys.length > 1
        ? TXT.neededMany(keys.length)
        : FORMAT_PROBLEMS.has(missing[keys[0]])
          ? missing[keys[0]]
          : `${TXT.needed} ${FIELD_NAMES[keys[0]] ?? keys[0]}`;
  const note =
    id !== "review" && noteText ? (
      <button
        type="button"
        onClick={showProblems}
        className={`rounded text-left underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark ${tried ? "text-coral-dark" : "text-text-secondary"}`}
      >
        {noteText}
      </button>
    ) : null;

  // Pay (new court) or Save changes (listed court). Both go through the server.
  async function finish() {
    if (!user || !draftId || sending) return;
    const bad = STEPS.findIndex((s) => Object.keys(stepProblems(s, form, Boolean(photo))).length > 0);
    if (bad !== -1 || !photo) {
      setStep(bad === -1 ? STEPS.indexOf("photo") : bad);
      setFromReview(true);
      setTried(true);
      return;
    }
    setSending(true);
    setSendFailed(false);
    try {
      if (editing) {
        await updateListing({ listingId: draftId, form, photo });
        window.location.assign("/my-courts");
      } else {
        dirty.current = false;
        await saveDraft(user.uid, { id: draftId, form, photo, step });
        const { url } = await startCheckout({ listingId: draftId });
        window.location.assign(url);
      }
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

  const kindLabel = FACILITY_KINDS.find((k) => k.id === form.kind)?.label ?? "";
  const lights = form.setting === "Outdoor" ? (form.hasLights ? TXT.review.lightsYes : TXT.review.lightsNo) : "";
  const summary: Record<"where" | "court" | "details" | "photo", string> = {
    where: [form.name, form.address].filter(Boolean).join(", "),
    court: [kindLabel, form.setting, form.accessType, `${form.hoops} ${form.hoops === 1 ? "hoop" : "hoops"}`, lights].filter(Boolean).join(", "),
    details: [form.condition && TXT.review.condition(form.condition), form.threePointLine && TXT.review.threePoint(form.threePointLine), form.hours, form.phone, form.bookingUrl].filter(Boolean).join(", "),
    photo: form.description,
  };

  const footer =
    id === "review" ? (
      <>
        <Button variant="quiet" onClick={() => (editing ? window.location.assign("/my-courts") : go(step - 1))} className="w-24">{TXT.back}</Button>
        <Button variant="accent" busy={sending} onClick={finish} className="flex-1">
          {editing ? (sending ? TXT.review.saving : TXT.review.save) : sending ? TXT.review.paying : TXT.review.pay}
        </Button>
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
    <StepShell step={step + 1} total={STEPS.length} title={TXT[id].title} footer={footer} note={note} onExit={exit}>
      {id === "where" && (
        <div>
          <Field label={TXT.where.name} required error={err("name")}>
            {(i) => <input id={i} className={inputClass} value={form.name} placeholder={TXT.where.namePh} autoComplete="organization" onChange={(e) => set("name", e.target.value)} />}
          </Field>
          <AddressPicker
            address={form.address}
            lat={form.lat}
            lng={form.lng}
            error={err("address")}
            onChange={(v) => {
              dirty.current = true;
              setForm((f) => ({ ...f, ...v }));
            }}
          />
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
          {form.setting === "Outdoor" && (
            <Field label={TXT.court.lights} required error={err("hasLights")}>
              {() => (
                <ChipGroup
                  options={YES_NO}
                  value={form.hasLights === null ? null : form.hasLights ? "yes" : "no"}
                  onChange={(v) => set("hasLights", v === "yes")}
                />
              )}
            </Field>
          )}
          <Field label={TXT.court.access} required error={err("accessType")}>
            {() => <ChipGroup columns={3} options={ACCESS_OPTIONS} value={form.accessType} onChange={(v) => set("accessType", v)} />}
          </Field>
          <Field label={TXT.court.hoops} required>
            {() => <Counter label="hoops" value={form.hoops} min={HOOPS_MIN} max={HOOPS_MAX} onChange={(n) => set("hoops", n)} />}
          </Field>
        </div>
      )}

      {id === "details" && (
        <div>
          <Field label={TXT.details.condition} required error={err("condition")}>
            {() => <ChipGroup columns={3} options={CONDITION_OPTIONS} value={form.condition} onChange={(v) => set("condition", v)} />}
          </Field>
          <Field label={TXT.details.threePoint} required error={err("threePointLine")}>
            {() => <ChipGroup columns={3} options={THREE_POINT_OPTIONS} value={form.threePointLine} onChange={(v) => set("threePointLine", v)} />}
          </Field>
          <Field label={TXT.details.hours} required error={err("hours")}>
            {(i) => <input id={i} className={inputClass} value={form.hours} placeholder={TXT.details.hoursPh} onChange={(e) => set("hours", e.target.value)} />}
          </Field>
          <Field label={TXT.details.phone} required error={err("phone")}>
            {(i) => <input id={i} className={inputClass} type="tel" inputMode="tel" value={form.phone} placeholder={TXT.details.phonePh} autoComplete="tel" onChange={(e) => set("phone", e.target.value)} />}
          </Field>
          <Field label={TXT.details.booking} error={err("bookingUrl")}>
            {(i) => <input id={i} className={inputClass} type="url" inputMode="url" value={form.bookingUrl} placeholder={TXT.details.bookingPh} autoComplete="url" onChange={(e) => set("bookingUrl", e.target.value)} />}
          </Field>
        </div>
      )}

      {id === "photo" && (
        <div>
          <Field
            label={photo ? TXT.photo.change : TXT.photo.add}
            required
            error={uploadFailed ? TXT.photo.errUpload : err("photo")}
          >
            {(i) => (
              <label htmlFor={i} className="relative block cursor-pointer overflow-hidden rounded-card border border-dashed border-line bg-bg focus-within:border-ink">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={photo.cardUrl} alt="" className="aspect-[3/2] w-full object-cover" />
                ) : (
                  <span className="flex aspect-[3/2] w-full items-center justify-center text-[15px] font-medium text-text-secondary">
                    {uploading ? TXT.photo.uploading : TXT.photo.add}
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
                    if (file) pickPhoto(file);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
          </Field>
          <p className="-mt-3 mb-5 text-[13px] text-text-secondary">{TXT.photo.hint}</p>
          <Field label={TXT.photo.description} required error={err("description")}>
            {(i) => <CountedText id={i} rows={6} max={DESCRIPTION_MAX} value={form.description} placeholder={TXT.photo.descriptionPh} onChange={(v) => set("description", v)} />}
          </Field>
        </div>
      )}

      {id === "review" && (
        <div>
          <AppCourtCard
            photo={photo?.cardUrl ?? null}
            name={form.name}
            address={form.address}
            hoops={form.hoops}
            setting={form.setting}
            access={form.accessType}
            hours={form.hours}
          />
          <p className="mt-2 text-[13px] text-text-secondary">{TXT.review.hint}</p>

          {/* Each part with what was entered, so the review is a real check
              (Airbnb's last step), and Edit beside it. */}
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {(["where", "court", "details", "photo"] as const).map((s) => (
              <li key={s} className="flex items-start justify-between gap-4 py-3.5">
                <div className="min-w-0">
                  <p className="text-[15px] font-bold text-ink">{TXT.review.rows[s]}</p>
                  <p className="mt-0.5 line-clamp-2 text-[14px] leading-[1.45] text-text-secondary">{summary[s]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => go(STEPS.indexOf(s), true)}
                  className="shrink-0 rounded text-[14px] font-bold text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
                >
                  {TXT.review.edit}
                </button>
              </li>
            ))}
          </ul>

          {!editing && (
            <div className="mt-5 rounded-card bg-ink p-4 text-white">
              <p className="text-[20px] font-bold leading-tight">
                {LISTING_PRICE.label}
              </p>
              <p className="mt-1 text-[14px] text-white/70">{TXT.review.liveNote}</p>
            </div>
          )}
          {sendFailed && <p role="alert" className="mt-3 text-[14px] text-coral-dark">{TXT.review.errPay}</p>}
        </div>
      )}
    </StepShell>
  );
}
