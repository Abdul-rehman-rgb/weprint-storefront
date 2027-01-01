"use client";

import { useState } from "react";
import { Clock, FileCheck2, MessageSquareText, Truck } from "lucide-react";
import type { Product } from "@/lib/catalog";
import { Badge, Container } from "@/components/ui/Misc";
import { ProductArt } from "@/components/product/ProductArt";
import { PrintConfigurator } from "@/components/product/PrintConfigurator";
import { ApparelConfigurator } from "@/components/product/ApparelConfigurator";
import { QuoteForm } from "@/components/product/QuoteForm";
import { fromPrice } from "@/components/product/ProductCard";
import { DesignWithAi } from "@/components/product/DesignWithAi";

export function ProductView({ product, tone }: { product: Product; tone: string }) {
  const [color, setColor] = useState(product.kind === "apparel" ? product.colors[0].id : "");
  const hex = product.kind === "apparel" ? product.colors.find((c) => c.id === color)?.hex : undefined;
  const [view, setView] = useState(0);
  const views = [tone, "#ffffff", "#e9eef3"];

  return (
    <Container className="grid gap-10 py-8 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-14 lg:py-10">
      {/* Gallery */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <ProductArt kind={product.art} tone={views[view]} color={hex} className="aspect-[4/3] w-full" label={product.name} />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {views.map((t, i) => (
            <button
              key={t}
              onClick={() => setView(i)}
              aria-label={`View ${i + 1}`}
              aria-pressed={view === i}
              className={`overflow-hidden rounded-lg border bg-white transition ${view === i ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/40"}`}
            >
              <ProductArt kind={product.art} tone={t} color={hex} className="aspect-[4/3] w-full" />
            </button>
          ))}
        </div>

        <div className="mt-8 hidden lg:block">
          <Specs product={product} />
        </div>
      </div>

      {/* Buy box */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          {product.badge && <Badge tone="gold">{product.badge}</Badge>}
          {product.kind === "quote" && <Badge tone="ink">Quoted item</Badge>}
        </div>
        <h1 className="mt-3 font-display text-[36px] font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-[44px]">{product.name}</h1>
        <p className="mt-2 text-[15px] font-semibold tabular-nums text-ink">{fromPrice(product)}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">{product.description}</p>

        <ul className="mt-5 grid gap-2 border-y border-line py-4 text-[13px] text-ink sm:grid-cols-2">
          <li className="flex items-center gap-2">
            <FileCheck2 className="size-4 text-poppy-700" /> Free file check and proof
          </li>
          <li className="flex items-center gap-2">
            <Truck className="size-4 text-poppy-700" /> Free ground over $150
          </li>
          {product.kind === "quote" ? (
            <>
              <li className="flex items-center gap-2">
                <MessageSquareText className="size-4 text-poppy-700" /> Reply within one business day
              </li>
              <li className="flex items-center gap-2">
                <Clock className="size-4 text-poppy-700" /> {product.typicalRange.replace("Typical projects: ", "")}
              </li>
            </>
          ) : (
            <li className="flex items-center gap-2">
              <Clock className="size-4 text-poppy-700" /> {product.kind === "apparel" ? "8 to 10 business days" : "Rush available"}
            </li>
          )}
        </ul>

        <div className="mt-7">
          {product.kind !== "quote" && <DesignWithAi slug={product.slug} />}
          {product.kind === "print" && <PrintConfigurator product={product} />}
          {product.kind === "apparel" && <ApparelConfigurator product={product} color={color} onColor={setColor} />}
          {product.kind === "quote" && (
            <>
              <h2 className="mb-4 font-display text-xl font-bold text-ink">Request pricing</h2>
              <QuoteForm product={product} />
            </>
          )}
        </div>

        <div className="mt-10 lg:hidden">
          <Specs product={product} />
        </div>
      </div>
    </Container>
  );
}

function Specs({ product }: { product: Product }) {
  return (
    <div>
      <h2 className="font-display text-lg font-bold text-ink">Specifications</h2>
      <dl className="mt-3 divide-y divide-line border-y border-line">
        {product.specs.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[150px_1fr] gap-4 py-2.5 text-[14px]">
            <dt className="text-muted">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
