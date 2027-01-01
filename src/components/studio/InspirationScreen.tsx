"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Lightbulb, Search, Sparkles } from "lucide-react";
import { inspirationCategories, listInspiration } from "@/services/library";
import { getStudioProduct } from "@/lib/studio";
import type { InspirationItem } from "@/types/studio";
import { Input } from "@/components/ui/Field";
import { EmptyState, ErrorBox } from "./controls";
import { SampleArt } from "./SampleArt";
import { SkeletonTile } from "./ImageTile";
import { qk } from "./StudioShell";

export function promptHref(item: InspirationItem) {
  const p = new URLSearchParams({ prompt: item.prompt });
  if (item.settings.product) p.set("product", item.settings.product);
  if (item.settings.style) p.set("style", item.settings.style);
  if (item.settings.paletteId) p.set("palette", item.settings.paletteId);
  return `/studio?${p}`;
}

export function InspirationScreen() {
  const [category, setCategory] = useState<string>("All");
  const [q, setQ] = useState("");
  const list = useQuery({ queryKey: qk.inspiration(category, q), queryFn: () => listInspiration(category, q) });

  return (
    <div className="mx-auto w-full max-w-[1500px] flex-1 px-4 pb-16 pt-6 sm:px-6">
      <h1 className="font-display text-[30px] font-bold tracking-[-0.02em] text-ink">Inspiration</h1>
      <p className="text-[14px] text-muted">Sample designs made by the WePrint team. Pick one to start from its prompt and settings.</p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Categories" className="flex flex-wrap gap-1.5">
          {inspirationCategories.map((c) => (
            <button
              key={c}
              role="tab"
              aria-selected={category === c}
              onClick={() => setCategory(c)}
              className={clsx(
                "h-9 rounded-full border px-3.5 text-[13px] font-medium transition-colors",
                category === c ? "border-ink bg-ink text-paper-50" : "border-line bg-white text-ink hover:border-ink/40",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="relative ml-auto w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label="Search inspiration" placeholder="Search, e.g. coffee, sale, yoga" value={q} onChange={(e) => setQ(e.target.value)} className="h-10 pl-9 text-[14px]" />
        </div>
      </div>

      <div className="mt-6">
        {list.isLoading ? (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="mb-4">
                <SkeletonTile w={i % 2 ? 4 : 7} h={i % 2 ? 5 : 4} />
              </div>
            ))}
          </div>
        ) : list.isError ? (
          <ErrorBox title="Couldn't load inspiration" />
        ) : list.data?.length ? (
          <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
            {list.data.map((item) => (
              <article key={item.id} className="group mb-4 break-inside-avoid overflow-hidden rounded-xl border border-line bg-white">
                <SampleArt spec={item.sample} width={item.aspect.w} height={item.aspect.h} title={item.title} />
                <div className="p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    {item.category} · {getStudioProduct(item.settings.product).label}
                  </p>
                  <h2 className="mt-0.5 text-[14.5px] font-semibold text-ink">{item.title}</h2>
                  <p className="mt-1 line-clamp-2 text-[12.5px] leading-snug text-muted">{item.prompt}</p>
                  <Link href={promptHref(item)} className="mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-poppy-700 hover:underline">
                    <Sparkles className="size-3.5" /> Use this prompt
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Lightbulb className="size-6" />} title="No matches">
            Try another word or category.
          </EmptyState>
        )}
      </div>
    </div>
  );
}
