"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { FileCheck2, ShoppingBag, Trash2, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { getProduct, getCategory } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { ProductArt } from "@/components/product/ProductArt";
import { ButtonLink } from "@/components/ui/Button";

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, removeFromCart } = useStore();
  const subtotal = cart.reduce((s, i) => s + i.price, 0);

  return (
    <Dialog.Root open={cartOpen} onOpenChange={setCartOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/50 data-[state=open]:animate-[fade_.15s_ease-out]" />
        <Dialog.Content className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col bg-paper-50 shadow-2xl data-[state=open]:animate-[slide-right_.22s_ease-out]">
          <div className="flex h-16 items-center justify-between border-b border-line px-6">
            <Dialog.Title className="font-display text-xl font-bold text-ink">
              Your cart <span className="font-sans text-base font-medium text-muted">({cart.length})</span>
            </Dialog.Title>
            <Dialog.Close className="grid size-9 place-items-center rounded-md hover:bg-ink/5" aria-label="Close cart">
              <X className="size-5" />
            </Dialog.Close>
          </div>

          {cart.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <div className="grid size-14 place-items-center rounded-full bg-ink/[0.06]">
                <ShoppingBag className="size-6 text-ink" />
              </div>
              <p className="mt-4 font-display text-lg font-bold text-ink">Your cart is empty</p>
              <p className="mt-1 text-[14px] text-muted">Configure a product to see live pricing and add it here.</p>
              <ButtonLink href="/shop" variant="dark" className="mt-6" onClick={() => setCartOpen(false)}>
                Browse products
              </ButtonLink>
            </div>
          ) : (
            <>
              <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                {cart.map((item) => {
                  const p = getProduct(item.slug);
                  const tone = p ? getCategory(p.category)?.tone : undefined;
                  return (
                    <li key={item.id} className="flex gap-4 py-5">
                      <ProductArt kind={item.art} tone={tone} className="h-[72px] w-24 shrink-0 rounded" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="text-[15px] font-semibold leading-snug text-ink hover:underline underline-offset-4"
                          >
                            {item.name}
                          </Link>
                          <p className="text-[15px] font-semibold tabular-nums text-ink">{money(item.price)}</p>
                        </div>
                        <p className="mt-0.5 text-[13px] text-muted">{item.quantityLabel}</p>
                        <p className="mt-1 text-[13px] leading-snug text-muted">{item.lines.join(" · ")}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink/80">
                            <FileCheck2 className="size-3.5" />
                            {item.artwork ? item.artwork.name : "Artwork to follow"}
                          </span>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-muted hover:text-berry"
                          >
                            <Trash2 className="size-3.5" /> Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="border-t border-line bg-paper px-6 py-5">
                <div className="flex items-center justify-between text-[15px]">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-semibold tabular-nums text-ink">{money(subtotal)}</span>
                </div>
                <p className="mt-1 text-[12px] text-muted">Shipping and tax calculated at checkout.</p>
                <div className="mt-4 grid gap-2">
                  <ButtonLink href="/checkout" size="lg" onClick={() => setCartOpen(false)}>
                    Checkout
                  </ButtonLink>
                  <ButtonLink href="/cart" variant="outline" onClick={() => setCartOpen(false)}>
                    View cart
                  </ButtonLink>
                </div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
