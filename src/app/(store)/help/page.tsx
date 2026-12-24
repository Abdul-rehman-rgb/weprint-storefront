import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container, PageHeader } from "@/components/ui/Misc";
import { Faq } from "./Faq";

export const metadata: Metadata = { title: "Help and FAQ" };

const sections = [
  {
    id: "artwork",
    title: "Artwork and files",
    items: [
      ["What file types do you accept?", "Print-ready PDF is best. We also accept AI, EPS, SVG, and high-resolution PNG, JPG or TIFF. Keep files under 100 MB."],
      ["What resolution do I need?", "300 DPI at the finished size for cards, flyers and other small items. Large signs and banners print well at 100 to 150 DPI because they are viewed from a distance."],
      ["What is bleed?", "Extend any background color or image 0.125 in past the trim edge on every side. Keep text and logos at least 0.125 in inside the trim line."],
      ["Can you fix my file?", "Yes. Every order gets a free file check. Small fixes such as adding bleed are free. Design work is quoted before we start."],
    ],
  },
  {
    id: "proofs",
    title: "Proofs and approval",
    items: [
      ["When do I get a proof?", "Usually within four business hours of placing your order, during business days. You'll get an email and see it on your order page."],
      ["Does turnaround start before approval?", "No. Production time starts the business day after you approve the proof, so approving quickly keeps your date."],
      ["Can I request changes?", "Yes, as many rounds as needed for layout fixes. Major redesigns may be quoted separately."],
    ],
  },
  {
    id: "shipping",
    title: "Shipping and pickup",
    items: [
      ["How much is shipping?", "Ground is $14.95 and free on orders over $150. 2-Day is $34. Local pickup in Saddle Brook, NJ is free."],
      ["Where do you ship?", "Anywhere in the continental U.S. We regularly deliver across New Jersey, New York and Florida."],
      ["Can I split an order across addresses?", "Yes, for quoted projects. Send the address list with your quote request."],
    ],
  },
];

export default function HelpPage() {
  return (
    <>
      <PageHeader kicker="Help center" title="Answers before you order" lead="The questions we hear most about files, proofs and delivery." />
      <Container className="grid gap-12 py-12 lg:grid-cols-[220px_1fr_300px]">
        <nav className="hidden lg:block" aria-label="Help sections">
          <ul className="sticky top-24 space-y-1 text-[14px]">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-md px-3 py-2 font-medium text-ink hover:bg-ink/[0.05]">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-12">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-2xl font-bold text-ink">{s.title}</h2>
              <Faq items={s.items as [string, string][]} />
            </section>
          ))}
        </div>
        <aside className="h-fit rounded-xl border border-line bg-white p-6">
          <h2 className="font-display text-lg font-bold text-ink">Still need help?</h2>
          <p className="mt-1 text-[14px] text-muted">Monday to Friday, 9 am to 5 pm ET.</p>
          <ul className="mt-5 space-y-3 text-[14px] text-ink">
            <li className="flex items-center gap-2.5"><Phone className="size-4 text-muted" /> (201) 555-0148</li>
            <li className="flex items-center gap-2.5"><Mail className="size-4 text-muted" /> hello@weprint.example</li>
            <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 size-4 text-muted" /> Saddle Brook, New Jersey</li>
          </ul>
          <p className="mt-5 border-t border-line pt-4 text-[12px] text-muted">Prototype contact details. Replace with the real ones before launch.</p>
        </aside>
      </Container>
    </>
  );
}
