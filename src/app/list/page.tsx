"use client";

// Paid listing walkthrough. SAMPLE STAGE (2026-11-24): steps 1 and 2 only,
// kept in the browser, so the look can be approved before sign-in, saved
// drafts, the address lookup and payment are wired in.

import { useState } from "react";
import { Button, ChipGroup, Counter, Field, StepShell, inputClass } from "@/components/listing/ui";
import {
  FACILITY_KINDS,
  FacilityKindId,
  CourtSetting,
  HOOPS_MAX,
  HOOPS_MIN,
  SETTINGS,
  STEPS,
  TXT,
} from "@/lib/listings/config";

type Form = {
  name: string;
  address: string;
  kind: FacilityKindId | null;
  setting: CourtSetting | null;
  hoops: number;
};

const SETTING_OPTIONS = SETTINGS.map((s) => ({ id: s, label: s }));

// What is missing on a step. One function owns "is this step done", and the
// dulled Next button and the field messages both read it.
function problems(step: number, f: Form): Partial<Record<keyof Form, string>> {
  if (step === 0) {
    return {
      ...(f.name.trim() ? {} : { name: TXT.where.errName }),
      ...(f.address.trim() ? {} : { address: TXT.where.errAddress }),
    };
  }
  if (step === 1) {
    return {
      ...(f.kind ? {} : { kind: TXT.court.errKind }),
      ...(f.setting ? {} : { setting: TXT.court.errSetting }),
    };
  }
  return {};
}

export default function ListPage() {
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState(false);
  const [form, setForm] = useState<Form>({ name: "", address: "", kind: null, setting: null, hoops: 2 });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const missing = problems(step, form);
  const ok = Object.keys(missing).length === 0;
  const err = (k: keyof Form) => (tried ? missing[k] : undefined);

  function next() {
    if (!ok) return setTried(true);
    setTried(false);
    setStep((s) => Math.min(s + 1, 1)); // sample stage stops at step 2
  }
  function back() {
    setTried(false);
    setStep((s) => Math.max(s - 1, 0));
  }

  return (
    <StepShell
      step={step + 1}
      total={STEPS.length}
      title={step === 0 ? TXT.where.title : TXT.court.title}
      footer={
        <>
          <Button variant="quiet" onClick={back} className={`w-24 ${step === 0 ? "invisible" : ""}`}>
            {TXT.back}
          </Button>
          <Button onClick={next} dulled={!ok} className="flex-1">
            {TXT.next}
          </Button>
        </>
      }
    >
      {step === 0 && (
        <div>
          <Field label={TXT.where.name} required error={err("name")}>
            {(id) => (
              <input id={id} className={inputClass} value={form.name} placeholder={TXT.where.namePh} autoComplete="organization" onChange={(e) => set("name", e.target.value)} />
            )}
          </Field>
          <Field label={TXT.where.address} required error={err("address")}>
            {(id) => (
              <input id={id} className={inputClass} value={form.address} placeholder={TXT.where.addressPh} autoComplete="off" onChange={(e) => set("address", e.target.value)} />
            )}
          </Field>
          {/* Map with a draggable pin goes here once the Google key exists. */}
          <div className="flex h-44 items-center justify-center rounded-card border border-dashed border-line bg-bg text-[14px] text-text-secondary">
            {TXT.where.mapHint}
          </div>
        </div>
      )}
      {step === 1 && (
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
    </StepShell>
  );
}
