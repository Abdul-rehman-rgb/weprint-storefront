"use client";

import { useState } from "react";
import { CheckCircle2, MessageSquare, Truck } from "lucide-react";
import { useStore } from "@/lib/store";
import { getCategory, getProduct } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { longDate } from "@/lib/dates";
import { Badge, Breadcrumbs, Container } from "@/components/ui/Misc";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Field";
import { ProductArt } from "@/components/product/ProductArt";
import { LineItem } from "@/components/site/LineItem";
import { OrderTimeline, stageLabel } from "@/components/site/OrderTimeline";

export function OrderDetail({ id }: { id: string }) {
  const { orders, ready, approveProof, requestChanges, addToCart } = useStore();
  const [changes, setChanges] = useState(false);
  const [agree, setAgree] = useState(false);
  const order = orders.find((o) => o.id === id);

  if (!ready) return <div className="min-h-[60vh]" />;
  if (!order)
    return (
      <Container className="py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">We couldn&apos;t find order {id}</h1>
        <ButtonLink href="/account/orders" variant="dark" className="mt-6">
          Back to orders
        </ButtonLink>
      </Container>
    );

  const s = stageLabel(order.stage, order.proofPending, !!order.revisionNote);
  const first = order.items[0];
  const firstTone = getCategory(getProduct(first.slug)?.category ?? "")?.tone;

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Account", href: "/account" }, { label: "Orders", href: "/account/orders" }, { label: order.id }]} />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[36px] font-bold tracking-[-0.02em] text-ink">Order {order.id}</h1>
          <p className="text-[14px] text-muted">Placed {longDate(order.placedAt)}</p>
        </div>
        <Badge tone={s.tone}>{s.text}</Badge>
      </div>

      <div className="mt-8 rounded-xl border border-line bg-white p-5 sm:p-6">
        <OrderTimeline stage={order.stage} />
        {order.tracking && (
          <p className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-[14px] text-ink">
            <Truck className="size-4 text-muted" /> UPS {order.shipMethod} · <span className="font-mono font-semibold">{order.tracking}</span>
          </p>
        )}
      </div>

      {!order.proofPending && order.revisionNote && (
        <div className="mt-8 flex gap-3 rounded-xl border border-line bg-white p-5">
          <MessageSquare className="mt-0.5 size-5 shrink-0 text-muted" />
          <div>
            <p className="font-semibold text-ink">We&apos;re revising your proof</p>
            <p className="mt-1 text-[14px] text-muted">Your note: &ldquo;{order.revisionNote}&rdquo;. A new proof usually arrives within four business hours.</p>
          </div>
        </div>
      )}

      {order.proofPending && (
        <section className="mt-8 overflow-hidden rounded-xl border border-poppy/35 bg-white">
          <div className="border-b border-poppy/25 bg-poppy/[0.07] px-5 py-3.5 sm:px-6">
            <h2 className="font-display text-lg font-bold text-ink">Your proof is ready</h2>
            <p className="text-[13px] text-muted">Check spelling, colors and layout. Production starts when you approve.</p>
          </div>
          <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-[1.2fr_1fr]">
            <figure className="overflow-hidden rounded-lg border border-line">
              <div className="relative">
                <ProductArt kind={first.art} tone={firstTone} color={first.tone} className="aspect-[4/3] w-full" label={`Proof for ${first.name}`} />
                <span className="pointer-events-none absolute inset-0 grid place-items-center">
                  <span className="-rotate-12 rounded border-2 border-poppy/60 px-3 py-1 font-mono text-sm font-bold uppercase tracking-[0.2em] text-poppy/70">Proof · Not for print</span>
                </span>
              </div>
              <figcaption className="flex justify-between border-t border-line bg-paper px-3 py-2 text-[12px] text-muted">
                <span>{first.artwork?.name ?? "Awaiting artwork"}</span>
                <span>Version {order.proofVersion ?? 1}</span>
              </figcaption>
            </figure>
            <div>
              {changes ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const note = String(new FormData(e.currentTarget).get("note") ?? "").trim();
                    if (!note) return;
                    requestChanges(order.id, note);
                    setChanges(false);
                  }}
                  className="space-y-3"
                >
                  <label htmlFor="chg" className="text-[13px] font-semibold text-ink">
                    What should we change?
                  </label>
                  <Textarea id="chg" name="note" required placeholder="e.g. Move the logo up slightly and use Pantone 2955 for the navy." />
                  <div className="flex gap-2">
                    <Button type="submit" variant="dark">
                      Send changes
                    </Button>
                    <Button type="button" variant="ghost" onClick={() => setChanges(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <ul className="space-y-2 text-[14px] text-ink">
                    {["Spelling, phone numbers and emails are correct", "Colors are as expected (screens vary)", "Nothing important is inside the trim line"].map((t) => (
                      <li key={t} className="flex gap-2">
                        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-muted" /> {t}
                      </li>
                    ))}
                  </ul>
                  <label className="mt-5 flex cursor-pointer items-start gap-2.5 text-[14px] text-ink">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 size-4 accent-[#17334f]" />
                    I&apos;ve reviewed the proof and approve it for production.
                  </label>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Button disabled={!agree} onClick={() => approveProof(order.id)}>
                      Approve proof
                    </Button>
                    <Button variant="outline" onClick={() => setChanges(true)}>
                      Request changes
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section className="rounded-xl border border-line bg-white p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-ink">Items</h2>
          <ul className="mt-4 divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.id} className="py-4 first:pt-0 last:pb-0">
                <LineItem item={i}>
                  {order.stage >= 4 && (
                    <button
                      onClick={() => addToCart({ ...i, artwork: i.artwork })}
                      className="mt-3 text-[13px] font-semibold text-ink underline underline-offset-4 hover:text-poppy-700"
                    >
                      Reorder
                    </button>
                  )}
                </LineItem>
              </li>
            ))}
          </ul>
        </section>
        <aside className="space-y-4">
          <div className="rounded-xl border border-line bg-white p-5">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted">Ship to</h2>
            <address className="mt-2 text-[14px] not-italic leading-relaxed text-ink">
              {order.address.name}
              <br />
              {order.address.company && (
                <>
                  {order.address.company}
                  <br />
                </>
              )}
              {order.address.line1}
              <br />
              {order.address.city}, {order.address.state} {order.address.zip}
            </address>
          </div>
          <div className="rounded-xl border border-line bg-white p-5 text-[14px]">
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-muted">Payment</h2>
            <dl className="mt-2 space-y-1.5">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{money(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{order.shipping ? money(order.shipping) : "Free"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd className="tabular-nums">{money(order.tax)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  );
}
