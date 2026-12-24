"use client";

import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { Container } from "@/components/ui/Misc";
import { ButtonLink } from "@/components/ui/Button";
import { LineItem } from "@/components/site/LineItem";

export function Confirmation() {
  const id = useSearchParams().get("order");
  const { orders, ready } = useStore();
  const order = orders.find((o) => o.id === id);

  if (!ready) return <div className="min-h-[60vh]" />;
  if (!order)
    return (
      <Container className="py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Order not found</h1>
        <ButtonLink href="/account/orders" variant="dark" className="mt-6">
          View your orders
        </ButtonLink>
      </Container>
    );

  const needsArt = order.items.some((i) => !i.artwork);

  return (
    <Container className="max-w-3xl py-12 sm:py-16">
      <CheckCircle2 className="size-10 text-success" strokeWidth={1.6} />
      <p className="mt-5 font-mono text-[12px] font-semibold uppercase tracking-[0.14em] text-muted">Order {order.id}</p>
      <h1 className="mt-1 font-display text-[36px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[44px]">Thanks, your order is in.</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-muted">
        A confirmation is on its way to <span className="font-semibold text-ink">{order.email}</span>. Our prepress team checks your files next, and you&apos;ll get a proof to approve, usually within four business hours.
      </p>

      <ol className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {[
          ["Now", needsArt ? "Upload any missing artwork from your order page" : "We review your files for print readiness"],
          ["Within 4 hours", "Approve the digital proof from your account"],
          ["After approval", "Production starts and tracking is emailed"],
        ].map(([t, d]) => (
          <li key={t} className="bg-white p-5">
            <p className="text-[13px] font-semibold text-poppy-700">{t}</p>
            <p className="mt-1 text-[14px] leading-snug text-ink">{d}</p>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-xl border border-line bg-white p-6">
        <ul className="space-y-5">
          {order.items.map((i) => (
            <li key={i.id}>
              <LineItem item={i} />
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-1.5 border-t border-line pt-4 text-[14px]">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{money(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">{order.shipMethod}</dt><dd className="tabular-nums">{order.shipping === 0 ? "Free" : money(order.shipping)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd className="tabular-nums">{money(order.tax)}</dd></div>
          <div className="flex justify-between border-t border-line pt-2 font-semibold"><dt>Total authorized</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
        </dl>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href={`/account/orders/${order.id}`} size="lg">
          View order status
        </ButtonLink>
        <ButtonLink href="/shop" size="lg" variant="outline">
          Continue shopping
        </ButtonLink>
      </div>
    </Container>
  );
}
