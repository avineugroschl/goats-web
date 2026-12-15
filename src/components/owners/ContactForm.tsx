"use client";

// The short form behind "Claim this court" and "Get verified": who you are,
// your role, an email, a phone. Avi confirms by calling the venue (owners.ts).

import { useState } from "react";
import { Button, ChipGroup, Field, inputClass } from "@/components/listing/ui";
import { OWN, ROLES, RoleId } from "@/lib/owners/config";
import { validEmail, validPhone } from "@/lib/validate";

const T = OWN.claim;
export type Contact = { contactName: string; role: string; email: string; phone: string; note: string };

export function ContactForm({
  initialPhone = "",
  initialEmail = "",
  submitLabel,
  onSubmit,
}: {
  initialPhone?: string;
  // The address they signed in with; they can swap it for a work one.
  initialEmail?: string;
  submitLabel: string;
  // Resolves to an error message, or null when it went through.
  onSubmit: (c: Contact) => Promise<string | null>;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState<RoleId | null>(null);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [note, setNote] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const problems = {
    name: name.trim() ? undefined : T.errName,
    role: role ? undefined : T.errRole,
    email: validEmail(email) ? undefined : T.errEmail,
    phone: validPhone(phone) ? undefined : T.errPhone,
  };
  const ok = !problems.name && !problems.role && !problems.email && !problems.phone;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (!ok || !role || busy) return;
    setBusy(true);
    setFailed(null);
    const err = await onSubmit({ contactName: name.trim(), role, email: email.trim(), phone: phone.trim(), note: note.trim() });
    if (err) {
      setFailed(err);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8">
      <Field label={T.name} required error={tried ? problems.name : undefined}>
        {(id) => <input id={id} className={inputClass} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />}
      </Field>
      <Field label={T.role} required error={tried ? problems.role : undefined}>
        {() => <ChipGroup columns={3} options={ROLES} value={role} onChange={setRole} />}
      </Field>
      <Field label={T.email} required error={tried ? problems.email : undefined}>
        {(id) => <input id={id} className={inputClass} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Field label={T.phone} required error={tried ? problems.phone : undefined}>
        {(id) => (
          <>
            <input id={id} className={inputClass} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} aria-describedby={`${id}-hint`} />
            <p id={`${id}-hint`} className="mt-1.5 text-[13px] leading-[1.4] text-text-secondary">{T.phoneHint}</p>
          </>
        )}
      </Field>
      <Field label={T.note}>
        {(id) => (
          <textarea id={id} rows={3} maxLength={500} placeholder={T.notePh} className={`${inputClass} h-auto resize-none py-3 leading-[1.45]`} value={note} onChange={(e) => setNote(e.target.value)} />
        )}
      </Field>
      <Button type="submit" variant="accent" busy={busy} className="mt-2 w-full">
        {busy ? T.sending : submitLabel}
      </Button>
      <p className="mt-3 min-h-[20px] text-[14px] text-coral-dark" role="alert">{failed ?? ""}</p>
    </form>
  );
}
