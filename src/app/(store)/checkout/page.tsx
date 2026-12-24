"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { Check, Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { estimatedTax, money, shippingCost, shippingMethods, usStates, type ShippingId } from "@/lib/pricing";
import { Container } from "@/components/ui/Misc";
import { Field, Input, Select } from "@/components/ui/Field";
import { Button, ButtonLink } from "@/components/ui/Button";
import { OptionCards } from "@/components/ui/OptionCards";
import { LineItem } from "@/components/site/LineItem";

const steps = ["Contact", "Shipping", "Payment"] as const;

type Address = { name: string; company: string; line1: string; city: string; state: string; zip: string };

export default function CheckoutPage() {
  const { cart, ready, placeOrder, user } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("");
  const [addr, setAddr] = useState<Address>({ name: user?.name ?? "", company: user?.company ?? "", line1: "", city: "", state: "NJ", zip: "" });
  const [ship, setShip] = useState<ShippingId>("ground");
  const [card, setCard] = useState({ number: "", exp: "", cvc: "", name: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);

  const subtotal = cart.reduce((n, i) => n + i.price, 0);
  const shipping = shippingCost(ship, subtotal);
  const tax = estimatedTax(ship === "pickup" ? "NJ" : addr.state, subtotal);
  const total = subtotal + shipping + tax;

  if (ready && cart.length === 0 && !placing)
    return (
      <Container className="py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-ink">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add a product before checking out.</p>
        <ButtonLink href="/shop" variant="dark" className="mt-6">
          Browse products
        </ButtonLink>
      </Container>
    );

  function validate(s: number) {
    const e: Record<string, string> = {};
    if (s === 0) {
      if (!/^\S+@\S+\.\S+$/.test(email)) e.email = "Enter a valid email address";
    }
    if (s === 1 && ship !== "pickup") {
      if (!addr.name.trim()) e.name = "Enter a name";
      if (!addr.line1.trim()) e.line1 = "Enter a street address";
      if (!addr.city.trim()) e.city = "Enter a city";
      if (!/^\d{5}$/.test(addr.zip)) e.zip = "5-digit ZIP";
    }
    if (s === 1 && ship === "pickup" && !addr.name.trim()) e.name = "Enter a name for pickup";
    if (s === 2) {
      if (card.number.replace(/\s/g, "").length < 15) e.number = "Enter a card number";
      if (!/^\d{2} \/ \d{2}$/.test(card.exp)) e.exp = "MM / YY";
      if (!/^\d{3,4}$/.test(card.cvc)) e.cvc = "3 or 4 digits";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function next() {
    if (!validate(step)) return;
    if (step < 2) return setStep(step + 1);
    setPlacing(true);
    setTimeout(() => {
      const method = shippingMethods.find((m) => m.id === ship)!;
      const order = placeOrder({
        items: cart,
        subtotal,
        shipping,
        tax,
        total,
        shipMethod: method.label,
        address: ship === "pickup" ? { name: addr.name, company: addr.company, line1: "Local pickup", city: "Saddle Brook", state: "NJ", zip: "07663" } : addr,
        email,
        proofPending: true,
      });
      router.push(`/checkout/confirmation?order=${order.id}`);
    }, 900);
  }

  const a = (k: keyof Address) => ({
    id: k,
    value: addr[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setAddr({ ...addr, [k]: e.target.value }),
    "aria-invalid": !!errors[k],
  });

  return (
    <div className="bg-paper-50">
      <Container className="grid gap-10 py-8 sm:py-12 lg:grid-cols-[1fr_400px] lg:gap-14">
        <div>
          <h1 className="font-display text-[34px] font-bold tracking-[-0.02em] text-ink">Checkout</h1>

          {/* Stepper */}
          <ol className="mt-6 flex items-center gap-2 text-[13px] font-semibold">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={i > step}
                  onClick={() => setStep(i)}
                  className={clsx(
                    "flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors",
                    i === step ? "bg-ink text-paper-50" : i < step ? "text-ink hover:bg-ink/[0.06]" : "text-muted",
                  )}
                >
                  <span className={clsx("grid size-6 place-items-center rounded-full text-[12px]", i === step ? "bg-white/15" : i < step ? "bg-success text-white" : "bg-ink/[0.07]")}>
                    {i < step ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}
                  </span>
                  {s}
                </button>
                {i < steps.length - 1 && <span className="h-px w-6 bg-line sm:w-10" />}
              </li>
            ))}
          </ol>

          <form
            className="mt-8 space-y-6"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              next();
            }}
          >
            {step === 0 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-ink">Contact</h2>
                <p className="text-sm text-muted">We send proofs and tracking to this address.</p>
                <Field id="email" label="Email" error={errors.email}>
                  <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!errors.email} />
                </Field>
                <Field id="phone" label="Phone" hint="Optional, for delivery questions">
                  <Input id="phone" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </Field>
                {!user && (
                  <p className="text-[13px] text-muted">
                    Have an account?{" "}
                    <Link href="/account" className="font-semibold text-ink underline underline-offset-4">
                      Sign in
                    </Link>{" "}
                    to use saved details.
                  </p>
                )}
              </section>
            )}

            {step === 1 && (
              <section className="space-y-5">
                <h2 className="font-display text-xl font-bold text-ink">Delivery</h2>
                <OptionCards
                  name="ship"
                  label="Shipping method"
                  columns={3}
                  value={ship}
                  onChange={(v) => setShip(v as ShippingId)}
                  options={shippingMethods.map((m) => ({
                    id: m.id,
                    label: m.label,
                    detail: m.detail,
                    aside: shippingCost(m.id, subtotal) === 0 ? "Free" : money(m.price),
                  }))}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field id="name" label="Full name" error={errors.name}>
                    <Input autoComplete="name" {...a("name")} />
                  </Field>
                  <Field id="company" label="Company" hint="Optional">
                    <Input autoComplete="organization" {...a("company")} />
                  </Field>
                </div>
                {ship !== "pickup" ? (
                  <>
                    <Field id="line1" label="Street address" error={errors.line1}>
                      <Input autoComplete="address-line1" {...a("line1")} />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-[1fr_120px_140px]">
                      <Field id="city" label="City" error={errors.city}>
                        <Input autoComplete="address-level2" {...a("city")} />
                      </Field>
                      <Field id="state" label="State">
                        <Select id="state" value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })}>
                          {usStates.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </Select>
                      </Field>
                      <Field id="zip" label="ZIP" error={errors.zip}>
                        <Input inputMode="numeric" maxLength={5} autoComplete="postal-code" {...a("zip")} />
                      </Field>
                    </div>
                  </>
                ) : (
                  <div className="rounded-lg border border-line bg-white p-4 text-[14px]">
                    <p className="font-semibold text-ink">WePrint Marketing, Saddle Brook, NJ</p>
                    <p className="mt-1 text-muted">We email you when your order is ready. Pickup Monday to Friday, 9 am to 5 pm. Bring your order number.</p>
                  </div>
                )}
              </section>
            )}

            {step === 2 && (
              <section className="space-y-4">
                <h2 className="font-display text-xl font-bold text-ink">Payment</h2>
                <div className="rounded-md border border-gold/60 bg-gold/15 px-3.5 py-2.5 text-[13px] text-ink">
                  Prototype checkout. Enter any test number such as 4242 4242 4242 4242. No card is charged.
                </div>
                <Field id="cc" label="Card number" error={errors.number}>
                  <Input
                    id="cc"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 1234 1234 1234"
                    value={card.number}
                    aria-invalid={!!errors.number}
                    onChange={(e) =>
                      setCard({ ...card, number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim() })
                    }
                  />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field id="exp" label="Expiry" error={errors.exp}>
                    <Input
                      id="exp"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      placeholder="MM / YY"
                      value={card.exp}
                      aria-invalid={!!errors.exp}
                      onChange={(e) => {
                        const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                        setCard({ ...card, exp: d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d });
                      }}
                    />
                  </Field>
                  <Field id="cvc" label="Security code" error={errors.cvc}>
                    <Input id="cvc" inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" value={card.cvc} aria-invalid={!!errors.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, "").slice(0, 4) })} />
                  </Field>
                </div>
                <p className="flex items-center gap-1.5 text-[12px] text-muted">
                  <Lock className="size-3.5" /> Your card is authorized now and charged after you approve the proof.
                </p>
              </section>
            )}

            <div className="flex items-center justify-between border-t border-line pt-6">
              {step > 0 ? (
                <Button type="button" variant="ghost" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              ) : (
                <ButtonLink href="/cart" variant="ghost">
                  Back to cart
                </ButtonLink>
              )}
              <Button type="submit" size="lg" disabled={placing}>
                {placing ? "Placing order…" : step < 2 ? `Continue to ${steps[step + 1].toLowerCase()}` : `Place order · ${money(total)}`}
              </Button>
            </div>
          </form>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-line bg-white p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-lg font-bold text-ink">Order summary</h2>
          <ul className="mt-4 space-y-4">
            {cart.map((i) => (
              <li key={i.id}>
                <LineItem item={i} compact />
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[14px]">
            <Row k="Subtotal" v={money(subtotal)} />
            <Row k="Shipping" v={step >= 1 ? (shipping === 0 ? "Free" : money(shipping)) : "Next step"} />
            <Row k="Estimated tax" v={step >= 1 ? money(tax) : "Next step"} />
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="font-semibold text-ink">Total</span>
            <span className="font-display text-2xl font-bold tabular-nums text-ink">{money(step >= 1 ? total : subtotal)}</span>
          </div>
        </aside>
      </Container>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-muted">{k}</dt>
      <dd className="tabular-nums text-ink">{v}</dd>
    </div>
  );
}
