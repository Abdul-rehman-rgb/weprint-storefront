import clsx from "clsx";
import type { ReactNode } from "react";

export function StatusPill({ label, dot, className }: { label: string; dot: string; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-0.5 text-[12px] font-medium text-ink", className)}>
      <span className={clsx("size-1.5 rounded-full", dot)} aria-hidden />
      {label}
    </span>
  );
}

export function Panel({ title, action, children, className, pad = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={clsx("rounded-xl border border-line bg-white", className)}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[14px] font-semibold text-ink">{title}</h2>
          {action}
        </header>
      )}
      <div className={clsx(pad && "p-5")}>{children}</div>
    </section>
  );
}

export function AdminTitle({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{title}</h1>
        {sub && <p className="mt-0.5 text-[14px] text-muted">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Stat({ label, value, note }: { label: string; value: string; note?: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-white px-5 py-4">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 font-display text-[28px] font-bold leading-tight tabular-nums text-ink">{value}</p>
      {note && <p className="mt-1 text-[12px] text-muted">{note}</p>}
    </div>
  );
}

export function Skeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 rounded bg-ink/[0.06]" />
      <div className="grid gap-4 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-xl bg-ink/[0.05]" />
        ))}
      </div>
      <div className="h-72 rounded-xl bg-ink/[0.05]" />
    </div>
  );
}

export const th = "px-4 py-2.5 text-left text-[12px] font-semibold uppercase tracking-[0.06em] text-muted";
export const td = "px-4 py-3 align-middle";
