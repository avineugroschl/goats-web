"use client";

import { useState } from "react";
import { Button, Field, inputClass } from "@/components/listing/ui";
import { SITE_TXT } from "@/lib/listings/config";
import { sendAdInquiry } from "@/lib/listings/status";

const T = SITE_TXT.ad;

export function InquiryForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const badEmail = !/^\S+@\S+\.\S+$/.test(email.trim());
  const badMessage = message.trim().length < 10;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    if (badEmail || badMessage) return;
    setState("sending");
    try {
      await sendAdInquiry({ name: name.trim(), email: email.trim(), message: message.trim() });
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return <p role="status" className="rounded-card border border-line-warm bg-white p-6 text-[17px] font-medium text-ink">{T.sent}</p>;
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-card border border-line-warm bg-white p-5 sm:p-6">
      <Field label={T.name}>
        {(id) => <input id={id} className={inputClass} value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} />}
      </Field>
      <Field label={T.email} required error={tried && badEmail ? T.errEmail : undefined}>
        {(id) => <input id={id} className={inputClass} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />}
      </Field>
      <Field label={T.message} required error={tried && badMessage ? T.errMessage : state === "failed" ? T.errSend : undefined}>
        {(id) => (
          <textarea id={id} rows={5} maxLength={2000} className={`${inputClass} h-auto resize-none py-3 leading-[1.45]`} value={message} onChange={(e) => setMessage(e.target.value)} />
        )}
      </Field>
      <Button type="submit" busy={state === "sending"} className="mt-1 w-full sm:w-auto sm:min-w-[160px]">
        {state === "sending" ? T.sending : T.send}
      </Button>
    </form>
  );
}
