import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, productsIn } from "@/lib/catalog";
import { Breadcrumbs, Container, PageHeader } from "@/components/ui/Misc";
import { ProductCard } from "@/components/product/ProductCard";

export const metadata: Metadata = { title: "Shop all products" };

export default function ShopPage() {
  return (
    <>
      <PageHeader
        kicker="All products"
        title="Everything we print, in one catalog"
        lead="Standard print and apparel are priced online. Promotional products are quoted for each project."
      >
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop" }]} />
      </PageHeader>
      <Container className="space-y-16 py-12 sm:py-16">
        {categories.map((c) => (
          <section key={c.slug} aria-labelledby={c.slug}>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
              <div>
                <h2 id={c.slug} className="font-display text-[26px] font-bold tracking-[-0.01em] text-ink">
                  {c.name}
                </h2>
                <p className="mt-1 text-[14px] text-muted">{c.fulfilment}</p>
              </div>
              <Link href={`/shop/${c.slug}`} className="flex items-center gap-1.5 text-sm font-semibold text-ink hover:underline underline-offset-4">
                View category <ArrowRight className="size-4" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-5">
              {productsIn(c.slug).map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </section>
        ))}
      </Container>
    </>
  );
}
