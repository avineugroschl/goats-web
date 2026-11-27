"use client";

// Shared building blocks for the paid listing flow (/list, /my-courts).
// One Button, one Field, one Chip, one Counter and one step shell, so every
// screen in the flow looks and behaves the same.

import { FocusEvent, ReactNode, useId, useRef } from "react";
import { SiteNav } from "@/components/site/SiteNav";
import { SITE_TXT } from "@/lib/listings/config";

type ButtonProps = {
  children: ReactNode;
  variant?: "primary" | "accent" | "quiet";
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
    <div className="relative scroll-mb-40 scroll-mt-6 pb-5" data-field-error={error ? "" : undefined}>
      <label htmlFor={id} className="mb-1.5 block text-[14px] font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-coral-dark" aria-hidden="true">*</span>}
      </label>
      {children(id)}
      {/* Reserved line: the message never moves the layout. */}
      <p role="alert" className="absolute bottom-0 left-0 text-[13px] text-coral-dark">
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
  columns?: 2 | 3;
}) {
  return (
    <div role="radiogroup" className={`grid gap-2 ${columns === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={`h-12 rounded-control border px-3 text-[15px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark ${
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

// The frame every walkthrough step sits in: wordmark, progress, title, the
// step's fields, and Back/Next in the same place on every step.
//
// The page itself scrolls (no inner scroll box), so every field can be reached
// and nothing is clipped. Back/Next stay pinned to the bottom of the screen;
// the fields end with enough room to clear that bar, focused fields scroll
// clear of it (scroll-mb on Field), and when the screen is very short (a phone
// keyboard that shrinks the page) the bar stops pinning and sits after the
// fields instead. `note` is the line above the buttons that says what is
// still needed before Next will work.
export function StepShell({
  step,
  total,
  title,
  children,
  footer,
  note,
  onExit,
}: {
  step: number; // 1-based
  total: number;
  title: string;
  children: ReactNode;
  footer: ReactNode;
  note?: ReactNode;
  onExit?: () => void; // the way out to My courts, from any step
}) {
  // A field that takes focus while it sits behind the pinned bar is scrolled
  // clear of it, with room for its message. (The browser does not do this by
  // itself: the field counts as "in view" even when the bar covers it.)
  const bar = useRef<HTMLElement>(null);
  function clearBar(e: FocusEvent<HTMLElement>) {
    const b = bar.current;
    if (!b || getComputedStyle(b).position !== "sticky") return;
    const over = e.target.getBoundingClientRect().bottom + 32 - b.getBoundingClientRect().top;
    if (over > 0) window.scrollBy({ top: over });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <SiteNav current="list" />
      <div className="flex w-full flex-1 flex-col bg-white sm:mx-auto sm:my-10 sm:min-h-[600px] sm:max-w-[520px] sm:flex-none sm:rounded-card sm:border sm:border-line-warm">
        <header className="flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-6">
          {/* The way back to My courts from any step (the work so far is
              saved first). Without one, the only exits were the account menu
              and the browser's own Back. */}
          {onExit ? (
            <button
              type="button"
              onClick={onExit}
              className="-my-2 inline-flex items-center gap-1 rounded py-2 text-[13px] font-bold text-ink underline decoration-ink/25 decoration-2 underline-offset-4 hover:decoration-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-dark"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
              {SITE_TXT.nav.mine}
            </button>
          ) : (
            <span className="text-[13px] font-bold text-ink">{SITE_TXT.nav.list}</span>
          )}
          <span className="text-[13px] text-text-secondary">
            Step {step} of {total}
          </span>
        </header>
        <div className="mx-5 mt-3 h-1 overflow-hidden rounded-full bg-surface-variant sm:mx-8" aria-hidden="true">
          <div
            className="h-full rounded-full bg-teal transition-[width] duration-200 ease-out motion-reduce:transition-none"
            style={{ width: `${(step / total) * 100}%` }}
          />
        </div>
        <main className="flex-1 px-5 pb-10 pt-7 sm:px-8" onFocus={clearBar}>
          <h1 className="mb-6 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{title}</h1>
          {children}
        </main>
        <footer ref={bar} className="sticky bottom-0 border-t border-line-warm bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:rounded-b-card sm:px-8 [@media(max-height:520px)]:static">
          {/* Reserved line, so the buttons never move when it fills in. */}
          <div className="mb-2 min-h-[18px] text-[13px] leading-[18px]" aria-live="polite">{note}</div>
          <div className="flex gap-3">{footer}</div>
        </footer>
      </div>
    </div>
  );
}
