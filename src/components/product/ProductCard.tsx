import Link from "next/link";
import { getCategory, type Product } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { ProductArt } from "./ProductArt";

export function fromPrice(p: Product) {
  if (p.kind === "print") return `From ${money(p.basePrices[0])}`;
  if (p.kind === "apparel") return `From ${money(p.tiers[p.tiers.length - 1].price + 4.2)} / piece`;
  return `Quote · min. ${p.minimum}`;
}

export function ProductCard({ product }: { product: Product }) {
  const cat = getCategory(product.category)!;
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-lg border border-line bg-white">
        <ProductArt
          kind={product.art}
          tone={cat.tone}
          color={product.kind === "apparel" ? product.colors[0].hex : undefined}
          className="aspect-[4/3] w-full transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          label={product.name}
        />
        {product.badge && (
          <span className="absolute left-3 top-3 rounded-[4px] bg-ink px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-paper-50">
            {product.badge}
          </span>
        )}
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-ink group-hover:underline group-hover:underline-offset-4">{product.name}</h3>
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted">{product.summary}</p>
        </div>
      </div>
      <p className="mt-2 text-[13px] font-semibold tabular-nums text-ink">{fromPrice(product)}</p>
    </Link>
  );
}
