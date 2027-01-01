"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { useQuery } from "@tanstack/react-query";
import { BookImage, Images, Lightbulb, LogIn, Palette, Sparkles, Store } from "lucide-react";
import { useStore } from "@/lib/store";
import { getQuota } from "@/services/studio";
import { ButtonLink } from "@/components/ui/Button";
import { Toaster } from "./controls";

export const qk = {
  quota: ["quota"] as const,
  generations: ["generations"] as const,
  job: (id: string) => ["job", id] as const,
  library: (f: unknown) => ["library", f] as const,
  image: (id: string) => ["image", id] as const,
  collections: ["collections"] as const,
  design: (id: string) => ["design", id] as const,
  inspiration: (c: string, q: string) => ["inspiration", c, q] as const,
};

const nav = [
  { href: "/studio", label: "Create", icon: Sparkles },
  { href: "/studio/library", label: "Library", icon: Images },
  { href: "/studio/inspiration", label: "Inspiration", icon: Lightbulb },
  { href: "/studio/brand", label: "Brand kit", icon: Palette },
];

export function StudioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, ready } = useStore();
  const quota = useQuery({ queryKey: qk.quota, queryFn: getQuota, enabled: !!user });
  const active = (href: string) => (href === "/studio" ? pathname === "/studio" || pathname.startsWith("/studio/image") : pathname.startsWith(href));

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <a href="#studio-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded focus:bg-white focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink text-paper-50">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-3 px-3 sm:gap-5 sm:px-5">
          <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="WePrint home">
            <Image src="/brand/weprint-logo.png" alt="WePrint" width={90} height={36} className="h-8 w-auto" />
          </Link>
          <span className="hidden rounded-[4px] bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-paper-50/80 sm:inline">
            Design Studio
          </span>
          <nav aria-label="Studio" className="flex items-center gap-0.5 overflow-x-auto sm:ml-3">
            {nav.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={clsx(
                  "flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[13.5px] font-medium transition-colors sm:px-3",
                  active(href) ? "bg-white/[0.14] text-white" : "text-paper-50/75 hover:bg-white/[0.07] hover:text-white",
                )}
              >
                <Icon className="size-4" strokeWidth={1.9} />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user && quota.data && (
              <span
                className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-medium tabular-nums md:flex"
                title="Free images today and credits left"
              >
                <BookImage className="size-3.5 text-gold" />
                {quota.data.dailyLimit - quota.data.usedToday} free today · {quota.data.credits} credits
              </span>
            )}
            <Link href="/" className="flex h-9 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-paper-50/75 hover:bg-white/[0.07] hover:text-white">
              <Store className="size-4" />
              <span className="hidden lg:inline">Back to store</span>
            </Link>
            {ready && user ? (
              <Link href="/account" className="grid size-9 place-items-center rounded-full bg-gold text-[12px] font-bold text-ink" aria-label={`Account, ${user.name}`}>
                {user.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </Link>
            ) : null}
          </div>
        </div>
      </header>
      <main id="studio-main" className="flex min-h-0 flex-1 flex-col">
        {children}
      </main>
      <Toaster />
    </div>
  );
}

/** Wraps each Studio page: the AI Studio needs an account. */
export function RequireUser({ children }: { children: React.ReactNode }) {
  const { user, ready } = useStore();
  const pathname = usePathname();
  if (!ready) return <div className="flex-1" />;
  return user ? <>{children}</> : <SignInNeeded next={pathname} />;
}

function SignInNeeded({ next }: { next: string }) {
  return (
    <div className="grid flex-1 place-items-center px-5 py-16">
      <div className="max-w-md text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-poppy/12 text-poppy-700">
          <Sparkles className="size-7" />
        </span>
        <h1 className="mt-5 font-display text-[30px] font-bold tracking-[-0.02em] text-ink">Sign in to design with AI</h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Your designs are saved to your account, and each account gets free images every day.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href={`/sign-in?next=${encodeURIComponent(next)}`} size="lg">
            <LogIn className="size-4" /> Sign in
          </ButtonLink>
          <ButtonLink href={`/sign-up?next=${encodeURIComponent(next)}`} size="lg" variant="outline">
            Create an account
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
