import Link from "next/link";
import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

export function Kicker({ children, className, tone = "poppy" }: { children: ReactNode; className?: string; tone?: "poppy" | "gold" | "muted" }) {
  return (
    <p
      className={clsx(
        "font-mono text-[11px] font-semibold uppercase tracking-[0.16em]",
        tone === "poppy" && "text-poppy-700",
        tone === "gold" && "text-gold",
        tone === "muted" && "text-muted",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "poppy" | "gold" | "ink" | "success"; className?: string }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.06em]",
        tone === "neutral" && "bg-ink/[0.06] text-ink",
        tone === "poppy" && "bg-poppy/12 text-poppy-700",
        tone === "gold" && "bg-gold/35 text-ink",
        tone === "ink" && "bg-ink text-paper-50",
        tone === "success" && "bg-success/12 text-success",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {it.href ? (
              <Link href={it.href} className="hover:text-ink hover:underline underline-offset-4">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">
                {it.label}
              </span>
            )}
            {i < items.length - 1 && <ChevronRight className="size-3.5 text-muted/60" />}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx("mx-auto w-full max-w-[1240px] px-5 sm:px-8", className)}>{children}</div>;
}

export function PageHeader({ kicker, title, lead, children }: { kicker?: string; title: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-paper">
      <Container className="py-10 sm:py-14">
        {children}
        {kicker && <Kicker className="mt-6">{kicker}</Kicker>}
        <h1 className="mt-2 max-w-3xl font-display text-[34px] font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-[48px]">
          {title}
        </h1>
        {lead && <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-muted">{lead}</p>}
      </Container>
    </div>
  );
}
