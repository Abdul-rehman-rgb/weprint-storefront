"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { Select } from "@/components/ui/Field";

const startPrice = (p: Product) =>
  p.kind === "print" ? p.basePrices[0] : p.kind === "apparel" ? p.tiers[p.tiers.length - 1].price : p.minimum;

export function CategoryGrid({ products }: { products: Product[] }) {
  const [sort, setSort] = useState("featured");
  const list = useMemo(() => {
    const l = [...products];
    if (sort === "price") l.sort((a, b) => startPrice(a) - startPrice(b));
    if (sort === "name") l.sort((a, b) => a.name.localeCompare(b.name));
    return l;
  }, [products, sort]);

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          <span className="font-semibold text-ink">{products.length}</span> products
        </p>
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="h-9 w-44 text-sm">
            <option value="featured">Featured</option>
            <option value="price">Lowest starting price</option>
            <option value="name">Name A to Z</option>
          </Select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </>
  );
}
