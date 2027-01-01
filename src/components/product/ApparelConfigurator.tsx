"use client";

import { useState } from "react";
import clsx from "clsx";
import { Check, Minus, Plus } from "lucide-react";
import type { ApparelProduct } from "@/lib/catalog";
import { apparelPrice, decorations, locations, money, type DecorationId } from "@/lib/pricing";
import { addBusinessDays, shortDate, useToday } from "@/lib/dates";
import { useStore } from "@/lib/store";
import { OptionCards } from "@/components/ui/OptionCards";
import { Button } from "@/components/ui/Button";
import { ArtworkUpload, type Artwork } from "./ArtworkUpload";
import { useAttachedDesign } from "./DesignWithAi";

export function ApparelConfigurator({
  product,
  color,
  onColor,
}: {
  product: ApparelProduct;
  color: string;
  onColor: (id: string) => void;
}) {
  const { addToCart } = useStore();
  const allSizes = [...product.sizes, ...product.plusSizes];
  const [qty, setQty] = useState<Record<string, number>>(() => {
    const start: Record<string, number> = {};
    const seed = [2, 6, 8, 6, 2];
    allSizes.forEach((s, i) => (start[s] = seed[i] ?? 0));
    return start;
  });
  const [decoration, setDecoration] = useState<DecorationId>(product.slug.includes("cap") || product.slug.includes("beanie") || product.slug.includes("polo") ? "embroidery" : "screen-print");
  const [locs, setLocs] = useState<string[]>([product.slug.includes("cap") || product.slug.includes("beanie") ? "front" : product.slug.includes("polo") ? "left-chest" : "front"]);
  const [inks, setInks] = useState(2);
  const [artwork, setArtwork] = useState<Artwork>(null);
  useAttachedDesign(setArtwork);
  const [added, setAdded] = useState(false);

  const headwear = product.sizes.length === 1;
  const availableLocs = headwear ? locations.filter((l) => l.id === "front" || l.id === "back") : locations;
  const pieces = product.sizes.reduce((n, s) => n + (qty[s] || 0), 0);
  const plus = product.plusSizes.reduce((n, s) => n + (qty[s] || 0), 0);
  const total = pieces + plus;
  const short = Math.max(0, product.minimum - total);
  const p = apparelPrice(product, pieces, plus, decoration, locs.length, decoration === "screen-print" ? inks : 1);
  const colorObj = product.colors.find((c) => c.id === color) ?? product.colors[0];
  const nextTier = product.tiers.find((t) => t.min > total);
  const today = useToday();
  const ready = today ? addBusinessDays(today, decoration === "embroidery" ? 10 : 8) : null;

  const setSize = (s: string, n: number) => setQty((q) => ({ ...q, [s]: Math.max(0, Math.min(9999, Math.round(n) || 0)) }));
  const toggleLoc = (id: string) =>
    setLocs((l) => (l.includes(id) ? (l.length === 1 ? l : l.filter((x) => x !== id)) : [...l, id]));

  function add() {
    if (short > 0) return;
    const sizes = allSizes.filter((s) => qty[s] > 0).map((s) => `${s} ${qty[s]}`).join(", ");
    addToCart({
      slug: product.slug,
      name: product.name,
      art: product.art,
      tone: colorObj.hex,
      price: p.subtotal,
      quantityLabel: `${total} pieces`,
      lines: [
        colorObj.label,
        decoration === "screen-print" ? `Screen print · ${inks} ${inks === 1 ? "color" : "colors"}` : decorations[decoration].label,
        locs.map((id) => locations.find((l) => l.id === id)!.label).join(", "),
        sizes,
      ],
      artwork,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2.5 flex w-full justify-between text-[13px] font-semibold text-ink">
          Garment color <span className="font-normal text-muted">{colorObj.label}</span>
        </legend>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((c) => (
            <label key={c.id} title={c.label} className="cursor-pointer">
              <input type="radio" name="color" className="peer sr-only" checked={c.id === color} onChange={() => onColor(c.id)} />
              <span
                className={clsx(
                  "block size-9 rounded-full border border-ink/15 ring-offset-2 ring-offset-paper-50 transition peer-focus-visible:ring-2 peer-focus-visible:ring-poppy",
                  c.id === color ? "ring-2 ring-ink" : "hover:ring-2 hover:ring-ink/25",
                )}
                style={{ background: c.hex }}
              />
              <span className="sr-only">{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 flex w-full justify-between text-[13px] font-semibold text-ink">
          Sizes and quantities
          <span className="font-normal text-muted">Minimum {product.minimum} pieces, mix sizes freely</span>
        </legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {allSizes.map((s) => {
            const isPlus = product.plusSizes.includes(s);
            return (
              <div key={s} className="rounded-[6px] border border-line bg-white p-2.5">
                <div className="flex items-baseline justify-between px-0.5">
                  <label htmlFor={`size-${s}`} className="text-[13px] font-semibold text-ink">
                    {s}
                  </label>
                  {isPlus && <span className="text-[11px] text-muted">+$2.50</span>}
                </div>
                <div className="mt-1.5 flex items-center">
                  <button
                    type="button"
                    aria-label={`Fewer ${s}`}
                    onClick={() => setSize(s, (qty[s] || 0) - 1)}
                    className="grid size-8 place-items-center rounded-[4px] text-ink hover:bg-ink/[0.06]"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <input
                    id={`size-${s}`}
                    inputMode="numeric"
                    value={qty[s] || 0}
                    onChange={(e) => setSize(s, Number(e.target.value.replace(/\D/g, "")))}
                    className="h-8 w-full min-w-0 rounded-[4px] border border-line text-center text-sm font-semibold tabular-nums text-ink focus:border-ink focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label={`More ${s}`}
                    onClick={() => setSize(s, (qty[s] || 0) + 1)}
                    className="grid size-8 place-items-center rounded-[4px] text-ink hover:bg-ink/[0.06]"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
          <span className="font-semibold text-ink tabular-nums">{total} pieces</span>
          {short > 0 ? (
            <span className="font-medium text-berry">Add {short} more to reach the {product.minimum}-piece minimum</span>
          ) : nextTier ? (
            <span className="text-muted">
              Add {nextTier.min - total} more for {money(nextTier.price)} blanks
            </span>
          ) : (
            <span className="text-muted">Best volume pricing applied</span>
          )}
        </div>
      </fieldset>

      <OptionCards
        name="decoration"
        label="Decoration"
        columns={3}
        value={decoration}
        onChange={(v) => setDecoration(v as DecorationId)}
        options={(Object.keys(decorations) as DecorationId[])
          .filter((id) => !(headwear && id === "dtg"))
          .map((id) => ({ id, label: decorations[id].label, detail: decorations[id].detail }))}
      />

      <fieldset>
        <legend className="mb-2.5 text-[13px] font-semibold text-ink">Print locations</legend>
        <div className="flex flex-wrap gap-2">
          {availableLocs.map((l) => {
            const on = locs.includes(l.id);
            return (
              <label
                key={l.id}
                className={clsx(
                  "flex cursor-pointer items-center gap-2 rounded-[6px] border bg-white px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  on ? "border-ink ring-1 ring-ink" : "border-line text-ink hover:border-ink/40",
                )}
              >
                <input type="checkbox" className="peer sr-only" checked={on} onChange={() => toggleLoc(l.id)} />
                <span className={clsx("grid size-4 place-items-center rounded-[3px] border peer-focus-visible:ring-2 peer-focus-visible:ring-poppy", on ? "border-ink bg-ink" : "border-ink/30")}>
                  {on && <Check className="size-3 text-white" strokeWidth={3.5} />}
                </span>
                {l.label}
              </label>
            );
          })}
        </div>
      </fieldset>

      {decoration === "screen-print" && (
        <fieldset>
          <legend className="mb-2.5 text-[13px] font-semibold text-ink">Ink colors per location</legend>
          <div className="inline-flex overflow-hidden rounded-[6px] border border-line bg-white">
            {[1, 2, 3, 4].map((n) => (
              <label key={n} className={clsx("cursor-pointer border-r border-line px-5 py-2.5 text-sm font-semibold last:border-r-0", inks === n ? "bg-ink text-paper-50" : "text-ink hover:bg-paper")}>
                <input type="radio" name="inks" className="sr-only" checked={inks === n} onChange={() => setInks(n)} />
                {n}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <ArtworkUpload title="Logo file" target={{ w: 12, h: 14 }} value={artwork} onChange={setArtwork} />

      <div className="rounded-lg border border-ink/15 bg-white p-5">
        <dl className="space-y-1.5 text-[13px]">
          <Row k={`Garment + decoration × ${total}`} v={money(p.perPiece * total)} />
          {p.plusUpcharge > 0 && <Row k={`2XL and up × ${plus}`} v={money(p.plusUpcharge)} />}
          {p.setup > 0 && <Row k={decoration === "embroidery" ? "Digitizing (one time)" : `Screen setup · ${inks * locs.length} ${inks * locs.length === 1 ? "screen" : "screens"}`} v={money(p.setup)} />}
        </dl>
        <div className="mt-3 flex items-end justify-between gap-4 border-t border-line pt-3">
          <div>
            <p className="text-[13px] text-muted">{total > 0 ? `${money(total ? p.subtotal / total : 0)} per piece, all in` : "Choose sizes"}</p>
            <p className="font-display text-[34px] font-bold leading-none tracking-tight tabular-nums text-ink">{money(p.subtotal)}</p>
          </div>
          <p className="text-right text-[13px] text-muted">
            Ships by <span className="font-semibold text-ink">{ready ? shortDate(ready) : "…"}</span>
          </p>
        </div>
        <Button size="lg" className="mt-4 w-full" onClick={add} disabled={short > 0}>
          {added ? (
            <>
              <Check className="size-4" /> Added to cart
            </>
          ) : short > 0 ? (
            `Minimum ${product.minimum} pieces`
          ) : (
            "Add to cart"
          )}
        </Button>
      </div>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{k}</dt>
      <dd className="font-medium tabular-nums text-ink">{v}</dd>
    </div>
  );
}
