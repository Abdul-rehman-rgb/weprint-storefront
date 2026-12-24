import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/catalog";
import { Container } from "@/components/ui/Misc";

const cols = [
  {
    title: "Orders",
    links: [
      { label: "Track an order", href: "/track" },
      { label: "Your account", href: "/account" },
      { label: "Order history", href: "/account/orders" },
      { label: "Request a quote", href: "/quote" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Help and FAQ", href: "/help" },
      { label: "Artwork guidelines", href: "/help#artwork" },
      { label: "Shipping and turnaround", href: "/help#shipping" },
      { label: "Proofs and reprints", href: "/help#proofs" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper-50">
      <Container className="grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Image src="/brand/weprint-logo.png" alt="WePrint Marketing" width={150} height={61} className="h-14 w-auto" />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed text-paper-50/70">
            Commercial print, signage, apparel and branded merchandise for teams, organizations and campaigns.
          </p>
          <p className="mt-5 text-[14px] text-paper-50/70">
            Saddle Brook, New Jersey
            <br />
            Serving Miami, New York, New Jersey and the rest of the U.S.
          </p>
        </div>
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">Shop</p>
          <ul className="mt-4 space-y-2.5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={`/shop/${c.slug}`} className="text-[14px] text-paper-50/80 hover:text-white">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {cols.map((col) => (
          <div key={col.title}>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-[14px] text-paper-50/80 hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-[12px] text-paper-50/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 WePrint Marketing. Print Everything. Brand Everything.</p>
          <p>Storefront prototype by Markeltree · sample data only · <Link href="/admin" className="underline underline-offset-4 hover:text-white">Staff admin</Link></p>
        </Container>
      </div>
    </footer>
  );
}
