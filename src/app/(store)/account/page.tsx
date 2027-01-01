"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Package, Settings, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { longDate } from "@/lib/dates";
import { Badge, Container } from "@/components/ui/Misc";
import { SignInForm } from "@/components/auth/AuthForms";
import { Button, ButtonLink } from "@/components/ui/Button";
import { stageLabel } from "@/components/site/OrderTimeline";

export default function AccountPage() {
  const { user, signOut, orders, ready } = useStore();

  if (!ready) return <div className="min-h-[60vh]" />;

  if (!user)
    return (
      <Suspense fallback={<div className="min-h-[70vh]" />}>
        <SignInForm />
      </Suspense>
    );

  const open = orders.filter((o) => o.stage < 5);
  const proof = orders.filter((o) => o.proofPending);

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">{user.company}</p>
          <h1 className="font-display text-[36px] font-bold tracking-[-0.02em] text-ink">Hi, {user.name.split(" ")[0]}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href="/studio" size="sm">
            <Sparkles className="size-4" /> Design Studio
          </ButtonLink>
          <ButtonLink href="/account/settings" variant="outline" size="sm">
            <Settings className="size-4" /> Settings
          </ButtonLink>
          <Button variant="outline" size="sm" onClick={signOut}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </div>

      {proof.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-poppy/30 bg-poppy/[0.07] px-5 py-4">
          <p className="text-[15px] text-ink">
            <span className="font-semibold">{proof.length === 1 ? "A proof is" : `${proof.length} proofs are`} waiting for you.</span> Production starts once approved.
          </p>
          <ButtonLink href={`/account/orders/${proof[0].id}`} size="sm">
            Review proof
          </ButtonLink>
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          ["Open orders", open.length],
          ["Awaiting your approval", proof.length],
          ["Orders this year", orders.length],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line bg-white p-5">
            <p className="text-[13px] text-muted">{k}</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums text-ink">{v}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-ink">Recent orders</h2>
        <Link href="/account/orders" className="flex items-center gap-1.5 text-sm font-semibold text-ink hover:underline underline-offset-4">
          All orders <ArrowRight className="size-4" />
        </Link>
      </div>
      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
        {orders.slice(0, 4).map((o) => {
          const s = stageLabel(o.stage, o.proofPending, !!o.revisionNote);
          return (
            <li key={o.id}>
              <Link href={`/account/orders/${o.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-paper/60">
                <Package className="size-5 shrink-0 text-muted" strokeWidth={1.6} />
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-ink">{o.id}</p>
                  <p className="truncate text-[13px] text-muted">
                    {longDate(o.placedAt)} · {o.items.map((i) => i.name).join(", ")}
                  </p>
                </div>
                <Badge tone={s.tone} className="hidden sm:inline-flex">{s.text}</Badge>
                <span className="w-24 text-right text-[15px] font-semibold tabular-nums text-ink">{money(o.total)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </Container>
  );
}
