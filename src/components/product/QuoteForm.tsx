"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { CheckCircle2 } from "lucide-react";
import { products, type QuoteProduct } from "@/lib/catalog";
import { addBusinessDays, useToday } from "@/lib/dates";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { ArtworkUpload, type Artwork } from "./ArtworkUpload";

/** Quote request for promotional products, or a general custom request when no product is passed. */
export function QuoteForm({ product }: { product?: QuoteProduct }) {
  const { addQuote } = useStore();
  const [sent, setSent] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [artwork, setArtwork] = useState<Artwork>(null);
  const today = useToday();
  const minDate = today ? addBusinessDays(today, 10).toISOString().slice(0, 10) : undefined;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const err: Record<string, string> = {};
    const qty = Number(f.get("qty"));
    if (!String(f.get("name")).trim()) err.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(String(f.get("email")))) err.email = "Enter a valid email";
    if (!qty) err.qty = "Enter a quantity";
    else if (product && qty < product.minimum) err.qty = `Minimum for this item is ${product.minimum}`;
    setErrors(err);
    if (Object.keys(err).length) return;
    const s = (k: string) => String(f.get(k) ?? "").trim() || undefined;
    const q = addQuote({
      name: s("name")!,
      company: s("company"),
      email: s("email")!,
      phone: s("phone"),
      item: product?.slug ?? s("item") ?? "not-sure",
      qty,
      inHands: s("date"),
      imprint: s("imprint"),
      color: s("pcolor"),
      notes: s("notes"),
      artwork: artwork?.name,
    });
    setSent(q.id);
  }

  if (sent)
    return (
      <div className="rounded-lg border border-success/30 bg-success/[0.06] p-6">
        <CheckCircle2 className="size-7 text-success" />
        <h3 className="mt-3 font-display text-2xl font-bold text-ink">Request {sent} received</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          A WePrint project manager will confirm pricing, a digital mockup and your in-hands date within one business day. Nothing is charged until you approve the quote.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <ButtonLink href="/shop/promotional-products" variant="dark">
            Keep browsing
          </ButtonLink>
          <Button variant="outline" onClick={() => setSent(null)}>
            Send another request
          </Button>
        </div>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {!product && (
        <Field id="item" label="What do you need?">
          <Select id="item" name="item" defaultValue="">
            <option value="">Not sure yet, help me choose</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
            <option value="other">Something else</option>
          </Select>
        </Field>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="qty" label="Quantity" hint={product ? `Min. ${product.minimum}` : undefined} error={errors.qty}>
          <Input id="qty" name="qty" inputMode="numeric" placeholder={product ? String(product.minimum * 2) : "250"} aria-invalid={!!errors.qty} />
        </Field>
        <Field id="date" label="In-hands date" hint="Optional">
          <Input id="date" name="date" type="date" min={minDate} />
        </Field>
      </div>
      {product && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="imprint" label="Imprint method">
            <Select id="imprint" name="imprint">
              {product.imprint.map((m) => (
                <option key={m}>{m}</option>
              ))}
              <option>Recommend for me</option>
            </Select>
          </Field>
          <Field id="pcolor" label="Item color">
            <Select id="pcolor" name="pcolor">
              {product.colors.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name}>
          <Input id="name" name="name" autoComplete="name" aria-invalid={!!errors.name} />
        </Field>
        <Field id="company" label="Company" hint="Optional">
          <Input id="company" name="company" autoComplete="organization" />
        </Field>
        <Field id="email" label="Work email" error={errors.email}>
          <Input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} />
        </Field>
        <Field id="phone" label="Phone" hint="Optional">
          <Input id="phone" name="phone" type="tel" autoComplete="tel" />
        </Field>
      </div>
      <Field id="notes" label="Project details" hint="Optional">
        <Textarea id="notes" name="notes" placeholder="Event, decoration ideas, budget per piece, shipping to multiple addresses…" />
      </Field>
      <ArtworkUpload title="Logo (optional)" target={{ w: 3, h: 2 }} value={artwork} onChange={setArtwork} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-muted">Typical response within one business day. Quotes are valid for 14 days.</p>
        <Button type="submit" size="lg">
          Request quote
        </Button>
      </div>
    </form>
  );
}
