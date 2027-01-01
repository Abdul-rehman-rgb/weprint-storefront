"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { CalendarDays, Check } from "lucide-react";
import type { PrintProduct } from "@/lib/catalog";
import { money, printPrice } from "@/lib/pricing";
import { addBusinessDays, productionDays, shortDate, useToday } from "@/lib/dates";
import { useStore } from "@/lib/store";
import { OptionCards } from "@/components/ui/OptionCards";
import { Button } from "@/components/ui/Button";
import { ArtworkUpload, type Artwork } from "./ArtworkUpload";
import { useAttachedDesign } from "./DesignWithAi";

export function PrintConfigurator({ product }: { product: PrintProduct }) {
  const { addToCart } = useStore();
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map((g) => [g.id, g.choices[0].id])),
  );
  const [qtyIndex, setQtyIndex] = useState(Math.min(2, product.quantities.length - 1));
  const [artwork, setArtwork] = useState<Artwork>(null);
  useAttachedDesign(setArtwork);
  const [added, setAdded] = useState(false);

  const price = printPrice(product, qtyIndex, selected);
  const today = useToday();
  const ready = today ? addBusinessDays(today, productionDays[selected.turnaround] ?? 5) : null;
  const unitWord = "each";

  const qtyRows = useMemo(
    () => product.quantities.map((q, i) => ({ q, ...printPrice(product, i, selected) })),
    [product, selected],
  );

  const choiceLabel = (gid: string) =>
    product.options.find((g) => g.id === gid)!.choices.find((c) => c.id === selected[gid])!;

  function add() {
    addToCart({
      slug: product.slug,
      name: product.name,
      art: product.art,
      price: price.total,
      quantityLabel: `${price.qty.toLocaleString()} ${price.qty === 1 ? "piece" : "pieces"}`,
      lines: product.options.map((g) => {
        const c = choiceLabel(g.id);
        return g.id === "turnaround" ? `${c.label} · ${c.detail}` : c.label;
      }),
      artwork,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="space-y-7">
      {product.options
        .filter((g) => g.id !== "turnaround")
        .map((g) => (
          <OptionCards
            key={g.id}
            name={g.id}
            label={g.label}
            value={selected[g.id]}
            onChange={(id) => setSelected((s) => ({ ...s, [g.id]: id }))}
            options={g.choices.map((c) => ({ id: c.id, label: c.label, detail: c.detail, aside: c.add ? `+${money(c.add)}` : undefined }))}
          />
        ))}

      <fieldset>
        <legend className="mb-2.5 text-[13px] font-semibold text-ink">Quantity</legend>
        <div className="overflow-hidden rounded-[6px] border border-line bg-white">
          <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-line bg-paper px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            <span>Quantity</span>
            <span className="w-20 text-right">Unit</span>
            <span className="w-24 text-right">Total</span>
          </div>
          {qtyRows.map((r, i) => {
            const active = i === qtyIndex;
            const best = i === qtyRows.length - 1;
            return (
              <label
                key={r.q}
                className={clsx(
                  "grid cursor-pointer grid-cols-[1fr_auto_auto] items-center gap-4 border-b border-line px-4 py-3 last:border-b-0 transition-colors",
                  active ? "bg-ink/[0.045]" : "hover:bg-paper/70",
                )}
              >
                <input type="radio" name="qty" className="peer sr-only" checked={active} onChange={() => setQtyIndex(i)} />
                <span className="flex items-center gap-3 text-sm font-semibold text-ink">
                  <span
                    className={clsx(
                      "grid size-4 place-items-center rounded-full border peer-focus-visible:ring-2",
                      active ? "border-ink bg-ink" : "border-ink/30",
                    )}
                  >
                    {active && <Check className="size-2.5 text-white" strokeWidth={4} />}
                  </span>
                  {r.q.toLocaleString()}
                  {best && <span className="rounded-[3px] bg-gold/40 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide">Best value</span>}
                </span>
                <span className="w-20 text-right text-[13px] tabular-nums text-muted">{money(r.unit)}</span>
                <span className="w-24 text-right text-sm font-semibold tabular-nums text-ink">{money(r.total)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {product.options
        .filter((g) => g.id === "turnaround")
        .map((g) => (
          <OptionCards
            key={g.id}
            name={g.id}
            label={g.label}
            columns={3}
            value={selected[g.id]}
            onChange={(id) => setSelected((s) => ({ ...s, [g.id]: id }))}
            options={g.choices.map((c) => {
              const t = printPrice(product, qtyIndex, { ...selected, turnaround: c.id }).total;
              return { id: c.id, label: c.label, detail: c.detail, aside: c.id === "standard" ? undefined : `+${money(t - printPrice(product, qtyIndex, { ...selected, turnaround: "standard" }).total)}` };
            })}
          />
        ))}

      <ArtworkUpload target={product.artworkSize} value={artwork} onChange={setArtwork} />

      <div className="rounded-lg border border-ink/15 bg-white p-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[13px] text-muted">
              {price.qty.toLocaleString()} × {money(price.unit)} {unitWord}
            </p>
            <p className="font-display text-[34px] font-bold leading-none tracking-tight tabular-nums text-ink">{money(price.total)}</p>
          </div>
          <p className="flex items-center gap-1.5 text-right text-[13px] text-muted">
            <CalendarDays className="size-4 text-ink" />
            Ships by <span className="font-semibold text-ink">{ready ? shortDate(ready) : "…"}</span>
          </p>
        </div>
        <p className="mt-2 text-[12px] text-muted">If artwork and proof are approved today. Shipping time is added at checkout.</p>
        <Button size="lg" className="mt-4 w-full" onClick={add}>
          {added ? (
            <>
              <Check className="size-4" /> Added to cart
            </>
          ) : (
            "Add to cart"
          )}
        </Button>
      </div>
    </div>
  );
}
