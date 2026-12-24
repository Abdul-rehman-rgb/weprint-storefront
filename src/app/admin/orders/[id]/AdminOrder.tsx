"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { AlertTriangle, ArrowLeft, CheckCircle2, FileText, Mail, MapPin, Phone, Upload } from "lucide-react";
import { useStore, type Order } from "@/lib/store";
import { getCategory, getProduct } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { adminStatus, fmtDateTime, fmtDay, routeFor, statusMeta } from "@/lib/admin";
import { Panel, Skeleton, StatusPill } from "@/components/admin/ui";
import { Button } from "@/components/ui/Button";
import { ProductArt } from "@/components/product/ProductArt";
import { fileSize } from "@/components/product/ArtworkUpload";
import { OrderTimeline } from "@/components/site/OrderTimeline";

export function AdminOrder({ id }: { id: string }) {
  const { allOrders, ready, addNote } = useStore();
  const [note, setNote] = useState("");
  const order = allOrders.find((o) => o.id === id);

  if (!ready) return <Skeleton />;
  if (!order)
    return (
      <div className="py-20 text-center">
        <p className="font-display text-2xl font-bold text-ink">Order {id} not found</p>
        <Link href="/admin/orders" className="mt-4 inline-block font-semibold text-ink underline underline-offset-4">
          Back to orders
        </Link>
      </div>
    );

  const s = adminStatus(order);
  const captured = order.stage >= 2;

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> Orders
      </Link>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[28px] font-bold tracking-[-0.02em] text-ink">{order.id}</h1>
            <StatusPill label={statusMeta[s].label} dot={statusMeta[s].dot} />
          </div>
          <p className="mt-0.5 text-[14px] text-muted">
            Placed {fmtDay(order.placedAt)} by {order.address.name}
            {order.address.company ? `, ${order.address.company}` : ""} · {money(order.total)}
          </p>
        </div>
        {order.mine !== false && (
          <Link href={`/account/orders/${order.id}`} className="text-[13px] font-medium text-ink underline underline-offset-4">
            Open customer view
          </Link>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Panel>
            <OrderTimeline stage={order.stage} />
          </Panel>

          <NextAction order={order} />

          <Panel title={`Items (${order.items.length})`} pad={false}>
            <ul className="divide-y divide-line">
              {order.items.map((i) => {
                const r = routeFor(i.slug);
                const p = getProduct(i.slug);
                return (
                  <li key={i.id} className="flex gap-4 p-5">
                    <div className="w-24 shrink-0 self-start overflow-hidden rounded-lg border border-line">
                      <ProductArt kind={i.art} tone={p ? getCategory(p.category)?.tone : undefined} color={i.tone} className="aspect-[4/3] w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-ink">{i.name}</p>
                          <p className="text-[13px] text-muted">{i.quantityLabel}</p>
                        </div>
                        <p className="font-semibold tabular-nums text-ink">{money(i.price)}</p>
                      </div>
                      <p className="mt-1 text-[13px] text-muted">{i.lines.join(" · ")}</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-md bg-paper/70 px-3 py-2 text-[12px]">
                          <p className="font-semibold uppercase tracking-[0.06em] text-muted">Artwork</p>
                          {i.artwork ? (
                            <p className="mt-0.5 flex items-center gap-1.5 text-ink">
                              <FileText className="size-3.5 text-muted" />
                              <span className="truncate">{i.artwork.name}</span>
                              <span className="text-muted">· {fileSize(i.artwork.size)}</span>
                            </p>
                          ) : (
                            <p className="mt-0.5 flex items-center gap-1.5 font-medium text-berry">
                              <AlertTriangle className="size-3.5" /> Missing. Email the customer before proofing.
                            </p>
                          )}
                        </div>
                        <div className="rounded-md bg-paper/70 px-3 py-2 text-[12px]">
                          <p className="font-semibold uppercase tracking-[0.06em] text-muted">Fulfilment</p>
                          <p className="mt-0.5 text-ink">
                            <span className="font-semibold">{r.vendor.name}</span> · {r.mode}
                          </p>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Activity">
            <ol className="relative space-y-4 before:absolute before:bottom-1 before:left-[5px] before:top-1 before:w-px before:bg-line">
              {[...(order.activity ?? [])].reverse().map((a, i) => (
                <li key={i} className="relative pl-6">
                  <span
                    className={clsx(
                      "absolute left-0 top-1.5 size-[11px] rounded-full border-2 border-white",
                      a.by === "customer" ? "bg-poppy" : a.by === "staff" ? "bg-ink" : "bg-[#9aa3ad]",
                    )}
                  />
                  <p className="text-[14px] text-ink">{a.text}</p>
                  <p className="text-[12px] text-muted">
                    {fmtDateTime(a.at)} · {a.by === "customer" ? "Customer" : a.by === "staff" ? "Staff" : "System"}
                  </p>
                </li>
              ))}
            </ol>
            <form
              className="mt-5 flex gap-2 border-t border-line pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (!note.trim()) return;
                addNote(order.id, note.trim());
                setNote("");
              }}
            >
              <label htmlFor="note" className="sr-only">
                Internal note
              </label>
              <input
                id="note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add an internal note (not shown to the customer)"
                className="h-10 flex-1 rounded-md border border-line px-3 text-[14px] focus:border-ink focus:outline-none"
              />
              <Button type="submit" variant="outline" size="sm" className="h-10">
                Add note
              </Button>
            </form>
          </Panel>
        </div>

        <aside className="space-y-6">
          <Panel title="Customer">
            <p className="font-semibold text-ink">{order.address.name}</p>
            {order.address.company && <p className="text-[14px] text-muted">{order.address.company}</p>}
            <ul className="mt-3 space-y-2 text-[14px] text-ink">
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-muted" />
                <a href={`mailto:${order.email}`} className="truncate hover:underline underline-offset-4">
                  {order.email}
                </a>
              </li>
              {order.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="size-4 text-muted" /> {order.phone}
                </li>
              )}
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 text-muted" />
                <span>
                  {order.address.line1}
                  <br />
                  {order.address.city}, {order.address.state} {order.address.zip}
                </span>
              </li>
            </ul>
          </Panel>
          <Panel title="Payment">
            <dl className="space-y-1.5 text-[14px]">
              <Row k="Subtotal" v={money(order.subtotal)} />
              <Row k={`Shipping · ${order.shipMethod}`} v={order.shipping ? money(order.shipping) : "Free"} />
              <Row k="Tax" v={money(order.tax)} />
              <div className="flex justify-between border-t border-line pt-2 font-semibold">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(order.total)}</dd>
              </div>
            </dl>
            <p className={clsx("mt-3 flex items-center gap-1.5 text-[13px]", captured ? "text-success" : "text-muted")}>
              {captured ? <CheckCircle2 className="size-4" /> : <span className="size-2 rounded-full bg-gold" />}
              {captured ? "Captured after proof approval" : "Authorized, captured on proof approval"}
            </p>
          </Panel>
          <Panel title="Shipping">
            <p className="text-[14px] text-ink">{order.shipMethod}</p>
            <p className="mt-1 font-mono text-[13px] text-muted">{order.tracking ?? "No tracking yet"}</p>
          </Panel>
        </aside>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{k}</dt>
      <dd className="tabular-nums text-ink">{v}</dd>
    </div>
  );
}

/** The one thing staff should do next, based on where the order is. */
function NextAction({ order }: { order: Order }) {
  const { setStage, sendProof, approveProof } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [proof, setProof] = useState<string | null>(null);
  const [tracking, setTracking] = useState("");
  const s = adminStatus(order);
  const vendorsUsed = [...new Set(order.items.map((i) => routeFor(i.slug).vendor.name))];
  const version = (order.proofVersion ?? 0) + 1;
  const defaultProof = `${order.id.toLowerCase()}-proof-v${version}.pdf`;

  const box = (title: string, body: React.ReactNode, tone: "poppy" | "ink" | "gold" | "berry" | "muted" = "poppy") => (
    <section
      className={clsx(
        "rounded-xl border bg-white",
        tone === "poppy" && "border-poppy/40",
        tone === "berry" && "border-berry/40",
        tone === "ink" && "border-ink/30",
        tone === "gold" && "border-gold",
        tone === "muted" && "border-line",
      )}
    >
      <header
        className={clsx(
          "rounded-t-xl border-b px-5 py-3",
          tone === "poppy" && "border-poppy/25 bg-poppy/[0.06]",
          tone === "berry" && "border-berry/25 bg-berry/[0.05]",
          tone === "ink" && "border-ink/15 bg-ink/[0.04]",
          tone === "gold" && "border-gold/60 bg-gold/15",
          tone === "muted" && "border-line bg-paper/50",
        )}
      >
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Next step</p>
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      </header>
      <div className="p-5">{body}</div>
    </section>
  );

  const proofUpload = (
    <div className="space-y-4">
      {order.revisionNote && (
        <blockquote className="rounded-md border-l-4 border-berry bg-berry/[0.04] px-4 py-3 text-[14px] text-ink">
          &ldquo;{order.revisionNote}&rdquo;
          <span className="mt-1 block text-[12px] text-muted">Customer change request</span>
        </blockquote>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <input ref={file} type="file" accept=".pdf,.png,.jpg,.jpeg" className="sr-only" onChange={(e) => setProof(e.target.files?.[0]?.name ?? null)} />
        <Button variant="outline" onClick={() => file.current?.click()}>
          <Upload className="size-4" /> {proof ? "Replace file" : "Upload proof"}
        </Button>
        <span className="text-[14px] text-ink">{proof ?? <span className="text-muted">or send the generated {defaultProof}</span>}</span>
      </div>
      <Button onClick={() => sendProof(order.id, proof ?? defaultProof)}>Send proof v{version} to customer</Button>
      <p className="text-[12px] text-muted">The customer gets an email and approves from their order page. Payment is captured on approval.</p>
    </div>
  );

  switch (s) {
    case "new":
      return box(
        "Review artwork",
        <div className="space-y-3">
          <p className="text-[14px] text-muted">Check bleed, resolution and fonts for each item. Missing files are flagged below.</p>
          <Button variant="dark" onClick={() => setStage(order.id, 1, "Artwork review started")}>
            Start artwork review
          </Button>
        </div>,
        "ink",
      );
    case "needs-proof":
      return box("Upload and send the proof", proofUpload);
    case "revision":
      return box("Customer asked for changes", proofUpload, "berry");
    case "awaiting-customer":
      return box(
        `Waiting for the customer to approve proof v${order.proofVersion ?? 1}`,
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 text-[14px] text-muted">If they approved by phone or email, record it here.</p>
          <Button variant="outline" onClick={() => approveProof(order.id, "staff")}>
            Record approval
          </Button>
        </div>,
        "gold",
      );
    case "ready":
      return box(
        "Send to production",
        <div className="space-y-3">
          <ul className="space-y-1 text-[14px] text-ink">
            {order.items.map((i) => (
              <li key={i.id}>
                {i.name}: <span className="text-muted">{routeFor(i.slug).detail}</span>
              </li>
            ))}
          </ul>
          <Button
            variant="dark"
            onClick={() =>
              setStage(order.id, 3, `Sent to production · ${vendorsUsed.join(" + ")} (sandbox, simulated) · job ${Math.floor(88000 + Math.random() * 900)}`)
            }
          >
            Submit to {vendorsUsed.join(" + ")}
          </Button>
          <p className="text-[12px] text-muted">Prototype: no vendor API is called.</p>
        </div>,
        "ink",
      );
    case "production":
      return box(
        "Ship when production is done",
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const t = tracking.trim() || `1Z 84W 9F0 03 ${Math.floor(1000 + Math.random() * 8999)} ${Math.floor(1000 + Math.random() * 8999)}`;
            setStage(order.id, 4, `Shipped · UPS ${t}`, { tracking: t });
          }}
        >
          <label className="flex-1">
            <span className="mb-1.5 block text-[13px] font-semibold text-ink">UPS tracking number</span>
            <input
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              placeholder="Leave blank to generate a sample"
              className="h-10 w-full rounded-md border border-line px-3 font-mono text-[14px] focus:border-ink focus:outline-none"
            />
          </label>
          <Button type="submit" variant="dark" className="h-10">
            Mark shipped
          </Button>
        </form>,
        "muted",
      );
    case "shipped":
      return box(
        "In transit",
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex-1 text-[14px] text-muted">Delivery normally updates from the carrier webhook.</p>
          <Button variant="outline" onClick={() => setStage(order.id, 5, "Delivered")}>
            Mark delivered
          </Button>
        </div>,
        "muted",
      );
    default:
      return null;
  }
}
