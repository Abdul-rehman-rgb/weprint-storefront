import Link from "next/link";
import { FileText } from "lucide-react";
import type { CartItem } from "@/lib/store";
import { getCategory, getProduct } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { ProductArt } from "@/components/product/ProductArt";
import { fileSize } from "@/components/product/ArtworkUpload";

export function LineItem({ item, compact, children }: { item: CartItem; compact?: boolean; children?: React.ReactNode }) {
  const p = getProduct(item.slug);
  const tone = p ? getCategory(p.category)?.tone : undefined;
  return (
    <div className="flex gap-4">
      <Link href={`/products/${item.slug}`} className={`shrink-0 self-start overflow-hidden rounded-lg border border-line bg-white ${compact ? "w-16" : "w-24 sm:w-28"}`}>
        <ProductArt kind={item.art} tone={tone} color={item.tone} className="aspect-[4/3] w-full" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/products/${item.slug}`} className={`font-semibold text-ink hover:underline underline-offset-4 ${compact ? "text-[14px]" : "text-[15px]"}`}>
              {item.name}
            </Link>
            <p className="text-[13px] text-muted">{item.quantityLabel}</p>
          </div>
          <p className={`shrink-0 font-semibold tabular-nums text-ink ${compact ? "text-[14px]" : "text-[15px]"}`}>{money(item.price)}</p>
        </div>
        {!compact && (
          <ul className="mt-1.5 space-y-0.5 text-[13px] text-muted">
            {item.lines.filter(Boolean).map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        )}
        {!compact && (
          <p className="mt-2 flex items-center gap-1.5 text-[12px]">
            <FileText className="size-3.5 text-muted" />
            {item.artwork ? (
              <span className="text-ink">
                {item.artwork.name} <span className="text-muted">· {fileSize(item.artwork.size)}</span>
              </span>
            ) : (
              <span className="font-medium text-poppy-700">Artwork needed · upload after checkout</span>
            )}
          </p>
        )}
        {children}
      </div>
    </div>
  );
}
