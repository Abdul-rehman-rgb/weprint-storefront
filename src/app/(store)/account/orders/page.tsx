"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { longDate } from "@/lib/dates";
import { Badge, Breadcrumbs, Container } from "@/components/ui/Misc";
import { stageLabel } from "@/components/site/OrderTimeline";

export default function OrdersPage() {
  const { orders, ready } = useStore();
  return (
    <Container className="py-8 sm:py-12">
      <Breadcrumbs items={[{ label: "Account", href: "/account" }, { label: "Orders" }]} />
      <h1 className="mt-4 font-display text-[36px] font-bold tracking-[-0.02em] text-ink">Orders</h1>
      {ready && (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[640px] text-left text-[14px]">
            <thead className="border-b border-line bg-paper text-[12px] uppercase tracking-[0.06em] text-muted">
              <tr>
                <th className="px-5 py-3 font-semibold">Order</th>
                <th className="px-5 py-3 font-semibold">Placed</th>
                <th className="px-5 py-3 font-semibold">Items</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => {
                const s = stageLabel(o.stage, o.proofPending, !!o.revisionNote);
                return (
                  <tr key={o.id} className="hover:bg-paper/50">
                    <td className="px-5 py-4">
                      <Link href={`/account/orders/${o.id}`} className="font-semibold text-ink underline-offset-4 hover:underline">
                        {o.id}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-muted">{longDate(o.placedAt)}</td>
                    <td className="max-w-[260px] truncate px-5 py-4 text-ink">{o.items.map((i) => i.name).join(", ")}</td>
                    <td className="px-5 py-4">
                      <Badge tone={s.tone}>{s.text}</Badge>
                    </td>
                    <td className="px-5 py-4 text-right font-semibold tabular-nums">{money(o.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}
