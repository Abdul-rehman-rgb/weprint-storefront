"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import clsx from "clsx";
import { ChevronDown, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { categories, productsIn } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Container } from "@/components/ui/Misc";
import { SearchDialog } from "./SearchDialog";

export function Header() {
  const pathname = usePathname();
  const { cart, setCartOpen, ready } = useStore();
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const shopRef = useRef<HTMLDivElement>(null);

  // Close menus after navigation.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setShopOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!shopOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!shopRef.current?.contains(e.target as Node)) setShopOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShopOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [shopOpen]);

  const count = ready ? cart.length : 0;

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-ink-900 text-[12px] text-paper-50/75">
        <Container className="flex h-9 items-center justify-between gap-4">
          <p className="truncate">
            <span className="mr-2 rounded-[3px] bg-gold px-1.5 py-px font-mono text-[10px] font-bold uppercase tracking-wider text-ink">
              Prototype
            </span>
            Sample prices and turnaround. No live orders are placed.
          </p>
          <div className="hidden items-center gap-5 md:flex">
            <span>Saddle Brook, NJ · Shipping nationwide</span>
            <Link href="/track" className="hover:text-white">
              Track an order
            </Link>
            <Link href="/help" className="hover:text-white">
              Help
            </Link>
          </div>
        </Container>
      </div>

      <div className="border-b border-white/10 bg-ink text-paper-50">
        <Container className="flex h-[72px] items-center gap-4 xl:gap-6">
          <button
            className="-ml-2 grid size-10 place-items-center rounded-md hover:bg-white/10 lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>

          <Link href="/" className="shrink-0" aria-label="WePrint Marketing home">
            <Image src="/brand/weprint-logo.png" alt="WePrint Marketing" width={124} height={50} priority className="h-[46px] w-auto" />
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex xl:ml-4 xl:gap-1">
            <div ref={shopRef} className="relative">
              <button
                onClick={() => setShopOpen((v) => !v)}
                aria-expanded={shopOpen}
                className={clsx(
                  "flex h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-[14px] font-medium hover:bg-white/10 xl:px-3",
                  shopOpen && "bg-white/10",
                )}
              >
                Shop all
                <ChevronDown className={clsx("size-4 transition-transform", shopOpen && "rotate-180")} />
              </button>
              {shopOpen && <MegaMenu />}
            </div>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/shop/${c.slug}`}
                className={clsx(
                  "flex h-10 items-center whitespace-nowrap rounded-md px-2.5 text-[14px] font-medium text-paper-50/85 hover:bg-white/10 hover:text-white xl:px-3",
                  pathname.startsWith(`/shop/${c.slug}`) && "text-white underline decoration-gold decoration-2 underline-offset-[10px]",
                )}
              >
                {c.short}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/studio"
              className="mr-1 hidden h-10 items-center whitespace-nowrap rounded-md bg-poppy px-4 text-[14px] font-semibold text-white hover:bg-poppy-700 xl:flex"
            >
              Design Studio
            </Link>
            <Link
              href="/quote"
              className="mr-2 hidden h-10 items-center whitespace-nowrap rounded-md border border-white/25 px-4 text-[14px] font-semibold hover:border-white/60 2xl:flex"
            >
              Request a quote
            </Link>
            <IconButton label="Search products" onClick={() => setSearchOpen(true)}>
              <Search className="size-[19px]" />
            </IconButton>
            <Link href="/account" aria-label="Account" className="grid size-10 place-items-center rounded-md hover:bg-white/10">
              <User className="size-[19px]" />
            </Link>
            <IconButton label={`Cart, ${count} items`} onClick={() => setCartOpen(true)}>
              <ShoppingBag className="size-[19px]" />
              {count > 0 && (
                <span className="absolute right-0.5 top-0.5 grid min-w-[18px] place-items-center rounded-full bg-poppy px-1 text-[10px] font-bold leading-[18px] text-white">
                  {count}
                </span>
              )}
            </IconButton>
          </div>
        </Container>
      </div>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

      <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/50 data-[state=open]:animate-[fade_.15s_ease-out]" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-sm flex-col bg-paper-50 shadow-xl data-[state=open]:animate-[slide-left_.2s_ease-out]">
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <Dialog.Title className="font-display text-lg font-bold text-ink">Menu</Dialog.Title>
              <Dialog.Close className="grid size-9 place-items-center rounded-md hover:bg-ink/5" aria-label="Close menu">
                <X className="size-5" />
              </Dialog.Close>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <p className="mb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Shop</p>
              <ul className="divide-y divide-line border-y border-line">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/shop/${c.slug}`} className="flex items-center justify-between py-3.5 text-[15px] font-semibold text-ink">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-6 space-y-3 text-[15px] text-ink">
                <li><Link href="/studio">Design Studio (AI)</Link></li>
                <li><Link href="/quote">Request a quote</Link></li>
                <li><Link href="/track">Track an order</Link></li>
                <li><Link href="/account">Account</Link></li>
                <li><Link href="/help">Help and FAQ</Link></li>
              </ul>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  );
}

function IconButton({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-label={label} className="relative grid size-10 place-items-center rounded-md hover:bg-white/10">
      {children}
    </button>
  );
}

function MegaMenu() {
  return (
    <div className="absolute left-0 top-[calc(100%+14px)] w-[880px] overflow-hidden rounded-lg border border-line bg-paper-50 text-ink shadow-[0_24px_60px_-20px_rgba(16,36,56,.45)]">
      <div className="grid grid-cols-4 divide-x divide-line">
        {categories.map((c) => (
          <div key={c.slug} className="p-5">
            <Link href={`/shop/${c.slug}`} className="group block">
              <p className="font-display text-[15px] font-bold leading-snug group-hover:text-poppy-700">{c.name}</p>
            </Link>
            <ul className="mt-3 space-y-2">
              {productsIn(c.slug).map((p) => (
                <li key={p.slug}>
                  <Link href={`/products/${p.slug}`} className="text-[14px] text-muted hover:text-ink">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-line bg-paper px-5 py-3 text-[13px]">
        <span className="text-muted">Need something not listed? We source it.</span>
        <Link href="/quote" className="font-semibold text-ink underline underline-offset-4 hover:text-poppy-700">
          Start a custom quote
        </Link>
      </div>
    </div>
  );
}
