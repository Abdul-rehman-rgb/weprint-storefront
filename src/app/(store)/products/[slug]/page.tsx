import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategory, getProduct, products, productsIn } from "@/lib/catalog";
import { Breadcrumbs, Container } from "@/components/ui/Misc";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductView } from "./ProductView";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  return { title: p?.name ?? "Product", description: p?.summary };
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const cat = getCategory(product.category)!;
  const related = productsIn(cat.slug).filter((p) => p.slug !== product.slug).slice(0, 4);

  return (
    <>
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: cat.short, href: `/shop/${cat.slug}` },
            { label: product.name },
          ]}
        />
      </Container>
      <ProductView product={product} tone={cat.tone} />
      <section className="border-t border-line bg-paper py-14">
        <Container>
          <h2 className="font-display text-[26px] font-bold tracking-[-0.01em] text-ink">More in {cat.short.toLowerCase()}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

export default function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-[80vh]" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
