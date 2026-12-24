import type { Metadata } from "next";
import { Clock, FileText, Users } from "lucide-react";
import { Container, Kicker } from "@/components/ui/Misc";
import { QuoteForm } from "@/components/product/QuoteForm";

export const metadata: Metadata = { title: "Request a quote" };

export default function QuotePage() {
  return (
    <div className="bg-paper">
      <Container className="grid gap-12 py-12 sm:py-16 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <Kicker>Custom projects</Kicker>
          <h1 className="mt-2 font-display text-[38px] font-bold leading-[1.05] tracking-[-0.02em] text-ink sm:text-[48px]">Tell us what you&apos;re making.</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-muted">
            Promotional products, large apparel runs, multi-location rollouts and anything not in the catalog. A project manager replies with pricing, a mockup and a confirmed date.
          </p>
          <ul className="mt-8 space-y-5">
            {[
              [Clock, "One business day", "Typical time to a written quote"],
              [Users, "One point of contact", "The same person from quote to delivery"],
              [FileText, "Mockup included", "See your logo on the product before paying"],
            ].map(([I, t, d]) => {
              const Icon = I as typeof Clock;
              return (
                <li key={t as string} className="flex gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-poppy-700 ring-1 ring-line">
                    <Icon className="size-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="font-semibold text-ink">{t as string}</p>
                    <p className="text-[14px] text-muted">{d as string}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
          <QuoteForm />
        </div>
      </Container>
    </div>
  );
}
