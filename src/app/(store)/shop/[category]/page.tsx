import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, getCategory, productsIn } from "@/lib/catalog";
import { Breadcrumbs, Container, PageHeader } from "@/components/ui/Misc";
import { CategoryGrid } from "./CategoryGrid";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const c = getCategory((await params).category);
  return { title: c?.name ?? "Category" };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const c = getCategory((await params).category);
  if (!c) notFound();
  const items = productsIn(c.slug);
  return (
    <>
      <PageHeader kicker={c.fulfilment} title={c.name} lead={c.description}>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Shop", href: "/shop" }, { label: c.name }]} />
      </PageHeader>
      <Container className="py-10 sm:py-14">
        <CategoryGrid products={items} />
      </Container>
    </>
  );
}
