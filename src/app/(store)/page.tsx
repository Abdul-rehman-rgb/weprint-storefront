import Link from "next/link";
import { ArrowRight, FileCheck2, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { categories, getProduct, productsIn } from "@/lib/catalog";
import { ButtonLink } from "@/components/ui/Button";
import { Container, Kicker } from "@/components/ui/Misc";
import { ProductArt } from "@/components/product/ProductArt";
import { ProductCard } from "@/components/product/ProductCard";

const featured = ["business-cards", "retractable-banner-stand", "heavyweight-cotton-tee", "insulated-tumbler"];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-paper-50">
        <Container className="grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:py-24">
          <div>
            <Kicker tone="gold">Saddle Brook, NJ · Shipping nationwide</Kicker>
            <h1 className="mt-5 font-display text-[44px] font-extrabold leading-[0.98] tracking-[-0.03em] sm:text-[64px] lg:text-[76px]">
              Print everything.
              <br />
              <span className="text-gold">Brand everything.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-[17px] leading-relaxed text-paper-50/75">
              Cards, signage, staff apparel and giveaways for small businesses, ordered in one place. Price it online, upload your file, approve a proof, and we handle production.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg">
                Shop products
              </ButtonLink>
              <ButtonLink href="/quote" size="lg" variant="light">
                Request a quote
              </ButtonLink>
            </div>
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-white/12 pt-6">
              {[
                ["Next day", "Rush on cards and flyers"],
                ["12 pcs", "Apparel minimum"],
                ["Free", "Ground over $150"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-display text-2xl font-bold">{k}</dt>
                  <dd className="mt-1 text-[13px] leading-snug text-paper-50/60">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative grid grid-cols-6 grid-rows-6 gap-3 sm:gap-4 lg:h-[540px]">
            <div className="col-span-4 row-span-4 overflow-hidden rounded-xl">
              <ProductArt kind="standee" tone="#e9ddca" className="h-full w-full" label="Retractable banner stand" />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-xl">
              <ProductArt kind="tee" tone="#f3dcd4" color="#17334f" className="h-full w-full" label="Navy tee" />
            </div>
            <div className="col-span-2 row-span-3 overflow-hidden rounded-xl">
              <ProductArt kind="tumbler" tone="#f5e6bd" className="h-full w-full" label="Tumbler" />
            </div>
            <div className="col-span-4 row-span-2 overflow-hidden rounded-xl">
              <ProductArt kind="card" tone="#d9e2ea" className="h-full w-full" label="Business cards" />
            </div>
          </div>
        </Container>
      </section>

      {/* Trust strip */}
      <section className="border-b border-line bg-paper">
        <Container className="grid grid-cols-2 gap-x-6 gap-y-5 py-6 md:grid-cols-4">
          {[
            [FileCheck2, "Free file check", "Every order reviewed by a person"],
            [ShieldCheck, "Proof before print", "Nothing runs until you approve"],
            [PackageCheck, "Reprint guarantee", "If it's our error, we reprint it"],
            [Truck, "Ships nationwide", "Local pickup in Saddle Brook"],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Truck;
            return (
              <div key={t as string} className="flex items-start gap-3">
                <I className="mt-0.5 size-5 shrink-0 text-poppy-700" strokeWidth={1.8} />
                <div>
                  <p className="text-sm font-semibold text-ink">{t as string}</p>
                  <p className="text-[13px] text-muted">{d as string}</p>
                </div>
              </div>
            );
          })}
        </Container>
      </section>

      {/* Categories */}
      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Kicker>Shop by category</Kicker>
              <h2 className="mt-2 font-display text-[32px] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">What are you printing?</h2>
            </div>
            <Link href="/shop" className="flex items-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline">
              All products <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => (
              <Link key={c.slug} href={`/shop/${c.slug}`} className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-[0_10px_30px_-12px_rgba(23,51,79,0.25)]">
                <ProductArt kind={c.art} tone={c.tone} className="aspect-[4/3] w-full" label={c.name} />
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-lg font-bold leading-tight text-ink">{c.name}</h3>
                  <p className="mt-1.5 flex-1 text-[13px] leading-relaxed text-muted">{c.description}</p>
                  <p className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[13px] font-semibold text-ink">
                    {productsIn(c.slug).length} products
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* How it works */}
      <section className="border-y border-line bg-paper py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Kicker>How ordering works</Kicker>
            <h2 className="mt-2 font-display text-[32px] font-bold leading-tight tracking-[-0.02em] text-ink sm:text-[40px]">
              From file to front door, with a proof in between.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Standard items are priced online. Promotional products and larger apparel runs are quoted by a project manager so the supplier, decoration and date are right before you pay.
            </p>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
            {[
              ["Configure", "Pick size, stock, quantity and turnaround. The price updates as you go."],
              ["Upload", "Send a PDF or high-res image. We check bleed, resolution and fonts."],
              ["Approve", "Review a digital proof from your account. Request changes for free."],
              ["Receive", "We print, pack and ship. Track it from your order page."],
            ].map(([t, d], i) => (
              <li key={t} className="bg-paper-50 p-6">
                <span className="font-mono text-[12px] font-semibold text-poppy-700">0{i + 1}</span>
                <h3 className="mt-2 font-display text-xl font-bold text-ink">{t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Featured */}
      <section className="py-16 sm:py-20">
        <Container>
          <Kicker>Popular this month</Kicker>
          <h2 className="mt-2 font-display text-[32px] font-bold tracking-[-0.02em] text-ink sm:text-[40px]">Reordered most by local teams</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
            {featured.map((s) => (
              <ProductCard key={s} product={getProduct(s)!} />
            ))}
          </div>
        </Container>
      </section>

      {/* Quote band */}
      <section className="pb-20">
        <Container>
          <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-poppy px-7 py-10 text-white sm:px-12 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="font-display text-[30px] font-bold leading-tight tracking-[-0.02em] sm:text-[38px]">Planning an event or a full rebrand?</h2>
              <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-white/85">
                Send us the list. We&apos;ll quote apparel, signage and giveaways together, with one in-hands date and one invoice.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <ButtonLink href="/quote" variant="dark" size="lg">
                Start a project quote
              </ButtonLink>
              <ButtonLink href="/help" variant="light" size="lg">
                Read the FAQ
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
