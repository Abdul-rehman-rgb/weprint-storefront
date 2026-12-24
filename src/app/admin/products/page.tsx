import Link from "next/link";
import { categories, productsIn } from "@/lib/catalog";
import { routing } from "@/lib/admin";
import { AdminTitle, td, th } from "@/components/admin/ui";
import { fromPrice } from "@/components/product/ProductCard";
import { ProductArt } from "@/components/product/ProductArt";

export const metadata = { title: "Products" };

export default function ProductsAdmin() {
  return (
    <>
      <AdminTitle title="Products" sub="21 products in 4 categories. Each category is routed to a vendor from the capability matrix." />
      <div className="space-y-8">
        {categories.map((c) => {
          const r = routing[c.slug];
          const list = productsIn(c.slug);
          return (
            <section key={c.slug}>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-ink">{c.name}</h2>
                  <p className="text-[13px] text-muted">
                    <span className="font-semibold text-ink">{r.vendor.name}</span> · {r.mode} · {r.detail}
                  </p>
                </div>
                <Link href={`/shop/${c.slug}`} className="text-[13px] font-medium text-ink underline underline-offset-4">
                  View in store
                </Link>
              </div>
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full min-w-[720px] text-[14px]">
                  <thead className="border-b border-line bg-paper/60">
                    <tr>
                      <th className={th}>Product</th>
                      <th className={th}>Checkout</th>
                      <th className={th}>Options</th>
                      <th className={th}>Retail</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {list.map((p) => (
                      <tr key={p.slug}>
                        <td className={td}>
                          <div className="flex items-center gap-3">
                            <div className="w-14 shrink-0 overflow-hidden rounded-md border border-line">
                              <ProductArt kind={p.art} tone={c.tone} color={p.kind === "apparel" ? p.colors[0].hex : undefined} className="aspect-[4/3] w-full" />
                            </div>
                            <div>
                              <Link href={`/products/${p.slug}`} className="font-semibold text-ink hover:underline underline-offset-4">
                                {p.name}
                              </Link>
                              <p className="text-[12px] text-muted">{p.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className={td}>{p.kind === "quote" ? "Quote request" : "Online checkout"}</td>
                        <td className={`${td} text-muted`}>
                          {p.kind === "print"
                            ? `${p.options.length} option groups · ${p.quantities.length} quantity tiers`
                            : p.kind === "apparel"
                              ? `${p.colors.length} colors · ${p.sizes.length + p.plusSizes.length} sizes · min ${p.minimum}`
                              : `${p.imprint.length} imprint methods · min ${p.minimum}`}
                        </td>
                        <td className={`${td} whitespace-nowrap font-medium tabular-nums text-ink`}>{fromPrice(p)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-6 text-[13px] text-muted">
        In production, base prices come from the vendor APIs and WePrint&apos;s markup is applied on the server, so wholesale costs never reach the browser.
      </p>
    </>
  );
}
