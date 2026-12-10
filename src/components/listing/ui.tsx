"use client";

// Shared building blocks for the paid listing flow (/list, /my-courts).
// One Button, one Field, one Chip, one Counter and one step shell, so every
// screen in the flow looks and behaves the same.

import { FocusEvent, ReactNode, useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { SiteNav } from "@/components/site/SiteNav";
import { SITE_TXT, TXT } from "@/lib/listings/config";

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "accent" | "quiet" | "ghost"; // ghost = outline on the dark bar
  dulled?: boolean; // looks inactive but still clickable, so a tap can show what is missing
  busy?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
};

export function Button({
  children,
  variant = "primary",
  dulled = false,
  busy = false,
  onClick,
  type = "button",
  className = "",
}: ButtonProps) {
  const look =
    variant === "accent"
      ? "bg-teal text-ink hover:bg-teal-dark"
      : variant === "quiet"
        ? "bg-transparent text-ink border border-line hover:bg-surface-variant"
        : variant === "ghost"
          ? "bg-transparent text-white border border-white/30 hover:bg-white/10"
        : "bg-ink text-white hover:bg-black";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={busy}
      aria-busy={busy}
      className={`h-12 rounded-control px-5 text-[16px] font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark active:scale-[0.99] disabled:cursor-wait ${look} ${
        dulled ? "opacity-40" : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  required = false,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: (id: string) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="relative scroll-mb-40 scroll-mt-6 pb-8" data-field-error={error ? "" : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-coral-dark" aria-hidden="true">*</span>}
      </label>
      {children(id)}
      {/* Reserved line: the message never moves the layout. */}
      <p role="alert" className="absolute bottom-2 left-0 text-[13px] leading-[18px] text-coral-dark">
        {error ?? ""}
      </p>
    </div>
  );
}

export const inputClass =
  "h-12 w-full scroll-mb-40 scroll-mt-6 rounded-control border border-line bg-white px-3.5 text-[16px] text-ink placeholder:text-text-muted outline-none transition-colors duration-150 focus:border-ink";

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  columns = 2,
}: {
  options: readonly { id: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  columns?: 2 | 3 | 5; // 5 = three across on a phone, one row of five from laptop width
}) {
  return (
    <div role="radiogroup" className={`grid gap-2 ${columns === 5 ? "grid-cols-3 sm:grid-cols-5" : columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`h-12 rounded-control border px-2 text-[15px] font-medium leading-[1.15] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark ${
              on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Counter({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  const btn =
    "h-12 w-12 rounded-control border border-line bg-white text-[22px] leading-none text-ink transition-colors duration-150 hover:border-ink disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark";
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={btn} aria-label={`Fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
        &minus;
      </button>
      <span className="w-10 text-center text-[20px] font-bold tabular-nums text-ink" aria-live="polite">
        {value}
      </span>
      <button type="button" className={btn} aria-label={`More ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}

// A quiet note under a field: what is welcome there, said once.
export function Info({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2.5 rounded-control border border-line-warm bg-paper px-3.5 py-3 text-[14px] leading-[1.45] text-text-secondary [text-wrap:pretty]">
      <svg className="mt-[3px] h-4 w-4 shrink-0 text-ink" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="10" cy="10" r="8" />
        <path d="M10 9v5M10 6.2v.1" />
      </svg>
      <span>{children}</span>
    </p>
  );
}

// The frame every walkthrough step sits in (2026-12-08, after Avi found the
// white box forced). Modelled on Airbnb's host flow: a focused full page with
// its own top bar (logo, "Save and exit"), no box, and one bar pinned to the
// bottom with the progress along its top edge and Back/Next in it.
//
// The charcoal panel carries the step count, the title and one line saying
// what the step is for (left half of the screen on a laptop, a band under the
// top bar on a phone); the fields sit on the page beside or under it. It is
// plain charcoal: the court drawing that filled in step by step was removed
// (Avi, 2026-12-09), and there is no photo in it for now. The page itself scrolls, so
// every step opens at its top and Back/Next never move.
export function StepShell({
  step,
  total,
  title,
  lead,
  children,
  footer,
  onExit,
  exitLabel = SITE_TXT.nav.mine,
}: {
  step: number; // 1-based
  total: number;
  title: string;
  lead?: string;
  children: ReactNode;
  footer: ReactNode;
  onExit?: () => void; // the way out to My courts, from any step
  exitLabel?: string;
}) {
  // A typing field that takes focus while it sits behind the pinned bar is
  // scrolled clear of it, with room for its message. (The browser does not do
  // this by itself: the field counts as "in view" even when the bar covers
  // it.) Typing fields only: moving the page under a button that is being
  // pressed makes the press miss it.
  const bar = useRef<HTMLElement>(null);
  function clearBar(e: FocusEvent<HTMLElement>) {
    const b = bar.current;
    if (!(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) return;
    if (!b || getComputedStyle(b).position !== "sticky") return;
    const over = e.target.getBoundingClientRect().bottom + 32 - b.getBoundingClientRect().top;
    if (over > 0) window.scrollBy({ top: over });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      {/* Same height and logo lockup as the site's top bar, so the logo does
          not move on the way in; the links give way to the one way out. */}
      <header className="sticky top-0 z-40 bg-paper shadow-[0_1px_0_var(--color-line-warm)]">
        <div className="flex h-14 items-center justify-between gap-4 px-5 sm:px-8 lg:h-16 lg:px-10">
          <Link href="/" className="flex shrink-0 items-center gap-2 rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark" aria-label="G.O.A.T.S home">
            <Image src="/app-icon.png" alt="" width={64} height={64} className="h-7 w-7 rounded-[7px] lg:h-8 lg:w-8 lg:rounded-[8px]" />
            <span className="wordmark text-[17px] leading-none text-ink lg:text-[20px]">G.O.A.T.S</span>
          </Link>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="h-10 rounded-full border border-line bg-white px-4 text-[14px] font-bold text-ink transition-colors duration-150 hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
            >
              {exitLabel}
            </button>
          )}
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <aside className="bg-surface-dark px-5 py-5 text-white sm:px-8 lg:sticky lg:top-[88px] lg:m-6 lg:mr-0 lg:flex lg:h-[calc(100dvh-64px-81px-48px)] lg:min-h-[420px] lg:flex-col lg:justify-center lg:self-start lg:rounded-media lg:p-14">
          <p className="text-[13px] font-medium text-white/60 lg:text-[15px]">{TXT.step(step, total)}</p>
          <h1 className="mt-1 font-[family-name:var(--font-headline)] text-[26px] font-extrabold leading-[1.05] [font-stretch:125%] [text-wrap:balance] lg:mt-3 lg:text-[52px]">{title}</h1>
          {lead && <p className="mt-2 max-w-[26em] text-[15px] leading-[1.45] text-white/70 [text-wrap:pretty] lg:mt-5 lg:text-[19px]">{lead}</p>}
        </aside>
        <main className="flex-1 px-5 pb-12 pt-7 sm:px-8 lg:px-12 lg:pb-16 lg:pt-14" onFocus={clearBar}>
          <div className="mx-auto w-full max-w-[540px]">{children}</div>
        </main>
      </div>

      <footer ref={bar} className="sticky bottom-0 z-30 bg-surface-dark [@media(max-height:520px)]:static">
        <div className="flex gap-1" aria-hidden="true">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1 flex-1 transition-colors duration-200 motion-reduce:transition-none ${i < step ? "bg-teal" : "bg-white/15"}`} />
          ))}
        </div>
        <div className="flex items-center justify-between gap-3 px-5 pb-[max(0.875rem,env(safe-area-inset-bottom))] pt-3.5 sm:px-8 lg:px-10">{footer}</div>
      </footer>
    </div>
  );
}

// The focused white card on the page colour, used by sign-in, the live page,
// claim and verify (2026-11-28: one shell instead of four copies). `width`
// "wide" is for the editing screens that hold a form.
export function Panel({ children, current, width = "narrow" }: { children: ReactNode; current?: "mine" | "list"; width?: "narrow" | "wide" }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <SiteNav current={current} />
      <div
        className={`flex w-full flex-1 flex-col bg-white px-5 pb-10 sm:mx-auto sm:my-12 sm:flex-none sm:rounded-card sm:border sm:border-line-warm sm:px-8 ${
          width === "wide" ? "sm:max-w-[560px]" : "sm:max-w-[440px]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export const panelTitle = "mt-8 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink [text-wrap:balance]";
export const panelLead = "mt-2 text-[16px] leading-[1.5] text-text-secondary [text-wrap:pretty]";

// A text box with a live character count under it (Field reserves the
// error line; the count sits at the right of the same line).
export function CountedText({
  id, value, onChange, max, rows = 4, placeholder,
}: { id: string; value: string; onChange: (v: string) => void; max: number; rows?: number; placeholder?: string }) {
  return (
    <div className="relative">
      <textarea
        id={id}
        rows={rows}
        maxLength={max}
        className={`${inputClass} h-auto resize-none py-3 leading-[1.45]`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
      <span className="pointer-events-none absolute -bottom-6 right-0 text-[12px] tabular-nums text-text-muted" aria-hidden="true">
        {value.length}/{max}
      </span>
    </div>
  );
}
