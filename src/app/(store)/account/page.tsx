"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, LogOut, Package } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { longDate } from "@/lib/dates";
import { Badge, Container } from "@/components/ui/Misc";
import { Field, Input } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { stageLabel } from "@/components/site/OrderTimeline";

export default function AccountPage() {
  const { user, signIn, signOut, orders, ready } = useStore();
  const [email, setEmail] = useState("dana@harborandpine.co");
  const [pw, setPw] = useState("••••••••••");
  const [err, setErr] = useState("");

  if (!ready) return <div className="min-h-[60vh]" />;

  if (!user)
    return (
      <Container className="grid min-h-[70vh] place-items-center py-14">
        <div className="w-full max-w-[420px]">
          <h1 className="font-display text-[34px] font-bold tracking-[-0.02em] text-ink">Sign in</h1>
          <p className="mt-2 text-[15px] text-muted">Track orders, approve proofs and reorder in a click.</p>
          <form
            className="mt-7 space-y-4"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email");
              if (pw.length < 4) return setErr("Enter your password");
              signIn({ name: "Dana Whitfield", email, company: "Harbor & Pine Coffee" });
            }}
          >
            <Field id="email" label="Email">
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
            </Field>
            <Field id="pw" label="Password" hint={<span className="underline underline-offset-2">Forgot password?</span>} error={err || undefined}>
              <Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
            </Field>
            <Button type="submit" size="lg" className="w-full">
              Sign in
            </Button>
          </form>
          <p className="mt-5 rounded-md bg-paper px-3.5 py-2.5 text-[13px] text-muted">
            Prototype: the demo account is filled in. Press Sign in to continue.
          </p>
        </div>
      </Container>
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
        <Button variant="outline" size="sm" onClick={signOut}>
          <LogOut className="size-4" /> Sign out
        </Button>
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
