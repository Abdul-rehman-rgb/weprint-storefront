import { getProduct, type CategorySlug } from "./catalog";
import type { Order, Quote } from "./store";

export type AdminStatus =
  | "new"
  | "needs-proof"
  | "revision"
  | "awaiting-customer"
  | "ready"
  | "production"
  | "shipped"
  | "delivered";

export const statusMeta: Record<AdminStatus, { label: string; dot: string; action: boolean }> = {
  new: { label: "New", dot: "bg-[#2f6fb3]", action: true },
  "needs-proof": { label: "Needs proof", dot: "bg-poppy", action: true },
  revision: { label: "Revision requested", dot: "bg-berry", action: true },
  "awaiting-customer": { label: "Awaiting customer", dot: "bg-gold", action: false },
  ready: { label: "Ready for production", dot: "bg-ink", action: true },
  production: { label: "In production", dot: "bg-[#7b8794]", action: false },
  shipped: { label: "Shipped", dot: "bg-[#5b8a72]", action: false },
  delivered: { label: "Delivered", dot: "bg-success", action: false },
};

export function adminStatus(o: Order): AdminStatus {
  if (o.stage === 0) return "new";
  if (o.stage === 1) return o.proofPending ? "awaiting-customer" : o.revisionNote ? "revision" : "needs-proof";
  if (o.stage === 2) return "ready";
  if (o.stage === 3) return "production";
  if (o.stage === 4) return "shipped";
  return "delivered";
}

export type Vendor = { id: "4over" | "ss" | "sanmar" | "asi"; name: string };

export const vendors: Record<Vendor["id"], Vendor> = {
  "4over": { id: "4over", name: "4over" },
  ss: { id: "ss", name: "S&S Activewear" },
  sanmar: { id: "sanmar", name: "SanMar" },
  asi: { id: "asi", name: "ASI ESP+" },
};

/** How each category is fulfilled, per the vendor discovery capability matrix. */
export const routing: Record<CategorySlug, { vendor: Vendor; mode: string; detail: string }> = {
  "business-cards-stationery": { vendor: vendors["4over"], mode: "Automated", detail: "Order and artwork sent to 4over by API after proof approval" },
  "signs-banners-displays": { vendor: vendors["4over"], mode: "Automated", detail: "Order and artwork sent to 4over by API after proof approval" },
  "custom-apparel-uniforms": { vendor: vendors.ss, mode: "Blanks + decorator", detail: "Blanks ordered from S&S Activewear, decorated by partner (to be confirmed)" },
  "promotional-products": { vendor: vendors.asi, mode: "Quote, manual PO", detail: "Supplier found in ESP+, PO placed by hand" },
};

export function routeFor(slug: string) {
  const p = getProduct(slug);
  return p ? routing[p.category] : routing["promotional-products"];
}

export const productName = (slug: string) => getProduct(slug)?.name ?? (slug === "not-sure" ? "Not sure yet" : slug);

export function fmtDateTime(s: string) {
  const d = new Date(s.length <= 10 ? `${s}T12:00` : s);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function fmtDay(s: string) {
  return new Date(`${s.slice(0, 10)}T12:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export const quoteStatusMeta: Record<Quote["status"], { label: string; dot: string }> = {
  new: { label: "New", dot: "bg-[#2f6fb3]" },
  quoted: { label: "Quote sent", dot: "bg-gold" },
  won: { label: "Won", dot: "bg-success" },
  lost: { label: "Lost", dot: "bg-[#9aa3ad]" },
};

/** Day keys (YYYY-MM-DD) for the n days ending at `end`. */
export function dayRange(end: string, n: number) {
  const out: string[] = [];
  const d = new Date(`${end}T12:00`);
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d);
    x.setDate(d.getDate() - i);
    out.push(x.toISOString().slice(0, 10));
  }
  return out;
}

export function customersFrom(orders: Order[]) {
  const map = new Map<string, { email: string; name: string; company?: string; city: string; state: string; orders: number; spend: number; last: string }>();
  for (const o of orders) {
    const c = map.get(o.email);
    if (c) {
      c.orders += 1;
      c.spend += o.total;
      if (o.placedAt > c.last) c.last = o.placedAt;
    } else {
      map.set(o.email, {
        email: o.email,
        name: o.address.name,
        company: o.address.company,
        city: o.address.city,
        state: o.address.state,
        orders: 1,
        spend: o.total,
        last: o.placedAt,
      });
    }
  }
  return [...map.values()].sort((a, b) => b.spend - a.spend);
}
