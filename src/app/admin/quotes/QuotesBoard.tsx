"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { CalendarDays, FileText, Mail, Phone } from "lucide-react";
import { useStore, type Quote } from "@/lib/store";
import { getProduct } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { fmtDateTime, fmtDay, productName, quoteStatusMeta } from "@/lib/admin";
import { AdminTitle, Panel, Skeleton, StatusPill } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";

export function QuotesBoard() {
  const { quotes, ready } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | Quote["status"]>("all");

  if (!ready) return <Skeleton />;
  const list = quotes.filter((q) => filter === "all" || q.status === filter);
  const selectedId = params.get("id") ?? list[0]?.id;
  const selected = quotes.find((q) => q.id === selectedId);

  return (
    <>
      <AdminTitle title="Quote requests" sub="Promotional products and custom projects, priced by hand from ESP+ suppliers" />
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div>
          <div className="mb-3 flex flex-wrap gap-1">
            {(["all", "new", "quoted", "won", "lost"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                aria-pressed={filter === f}
                className={clsx(
                  "rounded-full border px-3 py-1 text-[13px] font-medium",
                  filter === f ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-ink/40",
                )}
              >
                {f === "all" ? "All" : quoteStatusMeta[f].label}
              </button>
            ))}
          </div>
          <ul className="overflow-hidden rounded-xl border border-line bg-white">
            {list.map((q) => (
              <li key={q.id} className="border-b border-line last:border-b-0">
                <button
                  onClick={() => router.replace(`/admin/quotes?id=${q.id}`)}
                  aria-current={q.id === selectedId}
                  className={clsx("block w-full px-4 py-3 text-left", q.id === selectedId ? "bg-ink/[0.05]" : "hover:bg-paper/60")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[14px] font-semibold text-ink">{q.company ?? q.name}</span>
                    <StatusPill label={quoteStatusMeta[q.status].label} dot={quoteStatusMeta[q.status].dot} />
                  </div>
                  <p className="mt-0.5 truncate text-[13px] text-muted">
                    {q.qty.toLocaleString()} × {productName(q.item)}
                  </p>
                  <p className="text-[12px] text-muted">
                    {q.id} · {fmtDateTime(q.createdAt)}
                  </p>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-4 py-10 text-center text-[14px] text-muted">No quotes here.</li>}
          </ul>
        </div>
        {selected ? <QuoteDetail key={selected.id} q={selected} /> : <Panel>Select a quote.</Panel>}
      </div>
    </>
  );
}

function QuoteDetail({ q }: { q: Quote }) {
  const { updateQuote } = useStore();
  const p = getProduct(q.item);
  const [unit, setUnit] = useState(q.price ? (q.price / q.qty).toFixed(2) : "");
  const [msg, setMsg] = useState(q.reply ?? "");
  const total = Math.round(Number(unit || 0) * q.qty * 100) / 100;

  return (
    <div className="space-y-6">
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[12px] text-muted">{q.id}</p>
            <h2 className="font-display text-2xl font-bold text-ink">
              {q.qty.toLocaleString()} × {productName(q.item)}
            </h2>
            <p className="text-[14px] text-muted">Received {fmtDateTime(q.createdAt)}</p>
          </div>
          <StatusPill label={quoteStatusMeta[q.status].label} dot={quoteStatusMeta[q.status].dot} />
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-3 text-[14px] sm:grid-cols-2">
          <Item k="Customer" v={`${q.name}${q.company ? `, ${q.company}` : ""}`} />
          <Item k="Contact" v={<span className="flex flex-col gap-0.5"><span className="flex items-center gap-1.5"><Mail className="size-3.5 text-muted" />{q.email}</span>{q.phone && <span className="flex items-center gap-1.5"><Phone className="size-3.5 text-muted" />{q.phone}</span>}</span>} />
          <Item k="Imprint" v={q.imprint ?? "Not specified"} />
          <Item k="Item color" v={q.color ?? "Not specified"} />
          <Item k="In-hands date" v={q.inHands ? <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5 text-muted" />{fmtDay(q.inHands)}</span> : "Flexible"} />
          <Item k="Logo" v={q.artwork ? <span className="flex items-center gap-1.5"><FileText className="size-3.5 text-muted" />{q.artwork}</span> : "Not attached"} />
          {p?.kind === "quote" && <Item k="Catalog minimum" v={`${p.minimum} units · ${p.typicalRange.replace("Typical projects: ", "")}`} />}
        </dl>
        {q.notes && <p className="mt-5 rounded-md bg-paper/70 px-4 py-3 text-[14px] text-ink">{q.notes}</p>}
      </Panel>

      <Panel title={q.status === "new" ? "Send a quote" : "Quote"}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!total) return;
            updateQuote(q.id, { status: "quoted", price: total, reply: msg.trim() || undefined });
          }}
        >
          <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
            <label>
              <span className="mb-1.5 block text-[13px] font-semibold text-ink">Price per unit</span>
              <span className="relative block">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">$</span>
                <input
                  inputMode="decimal"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value.replace(/[^\d.]/g, ""))}
                  className="h-10 w-full rounded-md border border-line pl-7 pr-3 text-[14px] tabular-nums focus:border-ink focus:outline-none"
                  placeholder="0.00"
                />
              </span>
            </label>
            <div className="flex items-end">
              <p className="text-[14px] text-muted">
                Total for {q.qty.toLocaleString()} units: <span className="font-display text-xl font-bold tabular-nums text-ink">{money(total)}</span>
              </p>
            </div>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-semibold text-ink">Message to customer</span>
            <textarea
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              rows={3}
              placeholder="Product, decoration, setup, in-hands date and what's included"
              className="w-full rounded-md border border-line px-3 py-2 text-[14px] leading-relaxed focus:border-ink focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" disabled={!total}>
              {q.status === "new" ? "Send quote" : "Update quote"}
            </Button>
            {q.status === "quoted" && (
              <>
                <Button type="button" variant="dark" onClick={() => updateQuote(q.id, { status: "won" })}>
                  Mark won
                </Button>
                <Button type="button" variant="outline" onClick={() => updateQuote(q.id, { status: "lost" })}>
                  Mark lost
                </Button>
              </>
            )}
          </div>
          <p className="text-[12px] text-muted">Prototype: the quote is saved here; no email is sent.</p>
        </form>
      </Panel>
    </div>
  );
}

function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] font-semibold uppercase tracking-[0.06em] text-muted">{k}</dt>
      <dd className="mt-0.5 text-ink">{v}</dd>
    </div>
  );
}
