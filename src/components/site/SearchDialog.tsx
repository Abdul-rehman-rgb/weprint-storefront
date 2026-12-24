"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { getCategory, products } from "@/lib/catalog";
import { ProductArt } from "@/components/product/ProductArt";

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return products.slice(0, 6);
    return products.filter((p) => `${p.name} ${p.summary} ${getCategory(p.category)?.name}`.toLowerCase().includes(t));
  }, [q]);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) setQ("");
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink-900/50 data-[state=open]:animate-[fade_.15s_ease-out]" />
        <Dialog.Content className="fixed left-1/2 top-[12vh] z-50 w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-lg bg-paper-50 shadow-2xl data-[state=open]:animate-[rise_.18s_ease-out]">
          <Dialog.Title className="sr-only">Search products</Dialog.Title>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-5 text-muted" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search business cards, banners, hoodies…"
              className="h-14 flex-1 bg-transparent text-[16px] text-ink placeholder:text-muted/70 focus:outline-none"
            />
            <Dialog.Close className="grid size-8 place-items-center rounded-md hover:bg-ink/5" aria-label="Close search">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <div className="max-h-[60vh] overflow-y-auto p-2">
            {!q && <p className="px-3 pb-1 pt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Popular</p>}
            {results.length === 0 ? (
              <div className="px-3 py-10 text-center">
                <p className="font-semibold text-ink">No products match “{q}”.</p>
                <p className="mt-1 text-sm text-muted">
                  Try a broader word, or{" "}
                  <Link href="/quote" onClick={() => onOpenChange(false)} className="font-semibold text-ink underline underline-offset-4">
                    request a custom quote
                  </Link>
                  .
                </p>
              </div>
            ) : (
              <ul>
                {results.map((p) => {
                  const c = getCategory(p.category)!;
                  return (
                    <li key={p.slug}>
                      <Link
                        href={`/products/${p.slug}`}
                        onClick={() => onOpenChange(false)}
                        className="flex items-center gap-3 rounded-md p-2.5 hover:bg-ink/[0.05]"
                      >
                        <ProductArt kind={p.art} tone={c.tone} className="h-12 w-16 shrink-0 rounded" />
                        <span className="min-w-0">
                          <span className="block text-[15px] font-semibold text-ink">{p.name}</span>
                          <span className="block truncate text-[13px] text-muted">{c.name}</span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
