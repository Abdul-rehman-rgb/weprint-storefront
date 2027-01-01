"use client";

import clsx from "clsx";
import { ChevronDown, Info } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";

/** Radio group drawn as a row of buttons. */
export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
  columns,
  size = "md",
  hideLabel,
  tone = "light",
}: {
  label: string;
  value: T;
  options: { id: T; label: ReactNode; title?: string; disabled?: boolean }[];
  onChange: (v: T) => void;
  columns?: number;
  size?: "sm" | "md";
  hideLabel?: boolean;
  tone?: "light" | "dark";
}) {
  return (
    <fieldset>
      <legend className={clsx("mb-1.5 text-[12.5px] font-semibold text-ink", hideLabel && "sr-only")}>{label}</legend>
      <div
        className={clsx("grid gap-1 rounded-lg p-1", tone === "dark" ? "bg-white/10" : "bg-ink/[0.05]", !columns && "auto-cols-fr grid-flow-col")}
        style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
      >
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={String(o.id)}
              type="button"
              role="radio"
              aria-checked={on}
              title={o.title}
              disabled={o.disabled}
              onClick={() => onChange(o.id)}
              className={clsx(
                "min-w-0 truncate rounded-md px-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-poppy disabled:opacity-40",
                size === "sm" ? "h-7 text-[12px]" : "h-8 text-[12.5px]",
                on ? "bg-white text-ink shadow-[0_1px_2px_rgba(16,36,56,.15)]" : tone === "dark" ? "text-paper-50/80 hover:text-white" : "text-muted hover:text-ink",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function Chip({ on, onClick, children, title }: { on: boolean; onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      title={title}
      onClick={onClick}
      className={clsx(
        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-poppy",
        on ? "border-ink bg-ink text-paper-50" : "border-line bg-white text-ink hover:border-ink/40",
      )}
    >
      {children}
    </button>
  );
}

/** A collapsible group in the settings panel. */
export function Section({ title, children, defaultOpen = true, aside }: { title: string; children: ReactNode; defaultOpen?: boolean; aside?: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-line py-3.5 last:border-b-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-2 text-left">
        <span className="flex-1 text-[13px] font-semibold text-ink">{title}</span>
        {aside && <span className="text-[12px] text-muted">{aside}</span>}
        <ChevronDown className={clsx("size-4 text-muted transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="mt-3 space-y-3">{children}</div>}
    </section>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 text-[12px] leading-snug text-muted">
      <Info className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
  hideLabel,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  hideLabel?: boolean;
}) {
  return (
    <label className="block">
      <span className={clsx("mb-1 flex justify-between text-[12.5px] font-semibold text-ink", hideLabel && "sr-only")}>
        {label}
        <span className="font-normal tabular-nums text-muted">{format ? format(value) : value}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--color-poppy)]"
        aria-label={hideLabel ? label : undefined}
      />
    </label>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <span className={clsx("inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent", className)} aria-hidden />;
}

export function ErrorBox({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-berry/25 bg-berry/[0.05] px-4 py-3.5">
      <p className="text-[14px] font-semibold text-berry">{title}</p>
      {children && <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink/80">{children}</p>}
      {action && <div className="mt-2.5">{action}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mx-auto max-w-sm py-16 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-ink/[0.06] text-ink">{icon}</span>
      <p className="mt-4 font-display text-[20px] font-bold text-ink">{title}</p>
      {children && <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{children}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

// ——— Toasts: a tiny global queue, rendered once by <Toaster /> in the Studio shell.

type Toast = { id: number; text: string; tone: "ok" | "error" };
let toasts: Toast[] = [];
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function toast(text: string, tone: Toast["tone"] = "ok") {
  const id = Date.now() + Math.random();
  toasts = [...toasts, { id, text, tone }];
  emit();
  setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3200);
}

export function Toaster() {
  const list = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => toasts,
    () => toasts,
  );
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4">
      {list.map((t) => (
        <div
          key={t.id}
          className={clsx(
            "rounded-lg px-4 py-2.5 text-[13.5px] font-medium shadow-lg animate-[rise_.18s_ease-out]",
            t.tone === "ok" ? "bg-ink text-paper-50" : "bg-berry text-white",
          )}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}
