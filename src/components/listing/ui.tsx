"use client";

// Shared building blocks for the paid listing flow (/list, /my-courts).
// One Button, one Field, one Chip, one Counter and one step shell, so every
// screen in the flow looks and behaves the same.

import { ReactNode, useId } from "react";
import Link from "next/link";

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
    <div className="relative pb-5">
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
  "h-12 w-full rounded-control border border-line bg-white px-3.5 text-[16px] text-ink placeholder:text-text-muted outline-none transition-colors duration-150 focus:border-ink";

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
// step's fields, and Back/Next pinned in the same place on every step.
export function StepShell({
  step,
  total,
  title,
  children,
  footer,
}: {
  step: number; // 1-based
  total: number;
  title: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-bg sm:items-center sm:justify-center sm:py-10">
      <div className="flex w-full flex-1 flex-col bg-white sm:h-[680px] sm:max-w-[520px] sm:flex-none sm:rounded-card sm:border sm:border-line">
        <header className="flex items-center justify-between px-5 pt-4 sm:px-8 sm:pt-6">
          <Link href="/" className="wordmark text-[18px] text-ink">
            G.O.A.T.S
          </Link>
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
        <main className="flex-1 overflow-y-auto px-5 pt-7 sm:px-8">
          <h1 className="mb-6 text-[28px] font-bold leading-[1.1] tracking-[-0.02em] text-ink">{title}</h1>
          {children}
        </main>
        <footer className="flex gap-3 border-t border-line px-5 py-4 sm:px-8">{footer}</footer>
      </div>
    </div>
  );
}
