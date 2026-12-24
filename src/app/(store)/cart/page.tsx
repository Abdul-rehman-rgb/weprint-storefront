"use client";

import { ShoppingBag } from "lucide-react";
import { useStore } from "@/lib/store";
import { money, shippingMethods } from "@/lib/pricing";
import { Breadcrumbs, Container } from "@/components/ui/Misc";
import { ButtonLink } from "@/components/ui/Button";
import { LineItem } from "@/components/site/LineItem";

export default function CartPage() {
  const { cart, removeFromCart, ready } = useStore();
  const subtotal = cart.reduce((n, i) => n + i.price, 0);
  const freeAt = shippingMethods[0].freeOver;
  const toFree = Math.max(0, freeAt - subtotal);

  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <h1 className="mt-4 font-display text-[36px] font-bold tracking-[-0.02em] text-ink sm:text-[44px]">Your cart</h1>

      {!ready ? null : cart.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-ink/20 bg-white px-6 py-16 text-center">
          <ShoppingBag className="mx-auto size-8 text-muted" strokeWidth={1.5} />
          <h2 className="mt-4 font-display text-xl font-bold text-ink">Nothing here yet</h2>
          <p className="mt-1 text-sm text-muted">Configure a product and it will show up here.</p>
          <ButtonLink href="/shop" variant="dark" className="mt-6">
            Browse products
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
          <ul className="divide-y divide-line border-y border-line">
            {cart.map((item) => (
              <li key={item.id} className="py-6">
                <LineItem item={item}>
                  <button onClick={() => removeFromCart(item.id)} className="mt-3 text-[13px] font-semibold text-ink underline underline-offset-4 hover:text-berry">
                    Remove
                  </button>
                </LineItem>
              </li>
            ))}
          </ul>
          <aside className="h-fit rounded-xl border border-line bg-white p-6 lg:sticky lg:top-24">
            <h2 className="font-display text-xl font-bold text-ink">Summary</h2>
            <dl className="mt-4 space-y-2 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal · {cart.length} {cart.length === 1 ? "item" : "items"}</dt>
                <dd className="font-semibold tabular-nums">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="text-muted">Calculated at checkout</dd>
              </div>
            </dl>
            <div className="mt-4 rounded-md bg-paper px-3 py-2.5 text-[13px] text-ink">
              {toFree > 0 ? (
                <>
                  Add <span className="font-semibold">{money(toFree)}</span> for free ground shipping
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/10">
                    <div className="h-full rounded-full bg-poppy" style={{ width: `${Math.min(100, (subtotal / freeAt) * 100)}%` }} />
                  </div>
                </>
              ) : (
                "Your order ships free by ground."
              )}
            </div>
            <ButtonLink href="/checkout" size="lg" className="mt-5 w-full">
              Continue to checkout
            </ButtonLink>
            <ButtonLink href="/shop" variant="ghost" className="mt-2 w-full">
              Keep shopping
            </ButtonLink>
          </aside>
        </div>
      )}
    </Container>
  );
}
