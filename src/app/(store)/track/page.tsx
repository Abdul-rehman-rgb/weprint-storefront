"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore, type Order } from "@/lib/store";
import { longDate } from "@/lib/dates";
import { Container, Kicker } from "@/components/ui/Misc";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { OrderTimeline, stageLabel } from "@/components/site/OrderTimeline";
import { Badge } from "@/components/ui/Misc";

export default function TrackPage() {
  const { orders } = useStore();
  const [num, setNum] = useState("");
  const [zip, setZip] = useState("");
  const [result, setResult] = useState<Order | null | "none">(null);

  return (
    <Container className="max-w-2xl py-12 sm:py-16">
      <Kicker>Order tracking</Kicker>
      <h1 className="mt-2 font-display text-[36px] font-bold tracking-[-0.02em] text-ink sm:text-[44px]">Where&apos;s my order?</h1>
      <p className="mt-2 text-[15px] text-muted">
        Enter the order number from your confirmation email. Try <button className="font-semibold text-ink underline underline-offset-4" onClick={() => { setNum("WP-10455"); setZip("07663"); }}>WP-10455</button> with ZIP 07663.
      </p>
      <form
        className="mt-7 grid gap-4 sm:grid-cols-[1fr_160px_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const o = orders.find((x) => x.id.toLowerCase() === num.trim().toLowerCase() && x.address.zip === zip.trim());
          setResult(o ?? "none");
        }}
      >
        <Field id="num" label="Order number">
          <Input id="num" placeholder="WP-10000" value={num} onChange={(e) => setNum(e.target.value)} />
        </Field>
        <Field id="zip" label="Shipping ZIP">
          <Input id="zip" inputMode="numeric" maxLength={5} value={zip} onChange={(e) => setZip(e.target.value)} />
        </Field>
        <Button type="submit" variant="dark">
          Track
        </Button>
      </form>

      {result === "none" && (
        <p className="mt-6 rounded-lg border border-berry/25 bg-berry/[0.05] px-4 py-3 text-[14px] text-ink" role="alert">
          No order matches that number and ZIP. Check your confirmation email, or <Link href="/help" className="font-semibold underline underline-offset-4">contact us</Link>.
        </p>
      )}
      {result && result !== "none" && (
        <div className="mt-8 rounded-xl border border-line bg-white p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display text-xl font-bold text-ink">{result.id}</p>
              <p className="text-[13px] text-muted">Placed {longDate(result.placedAt)} · {result.items.length} {result.items.length === 1 ? "item" : "items"}</p>
            </div>
            <Badge tone={stageLabel(result.stage, result.proofPending, !!result.revisionNote).tone}>{stageLabel(result.stage, result.proofPending, !!result.revisionNote).text}</Badge>
          </div>
          <div className="mt-6">
            <OrderTimeline stage={result.stage} />
          </div>
          {result.tracking && <p className="mt-6 border-t border-line pt-4 font-mono text-[14px] text-ink">UPS {result.tracking}</p>}
        </div>
      )}
    </Container>
  );
}
