"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";
import { Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { adminStatus, fmtDay, routeFor, statusMeta, type AdminStatus } from "@/lib/admin";
import { AdminTitle, Skeleton, StatusPill, td, th } from "@/components/admin/ui";

const tabs: { id: string; label: string; match: (s: AdminStatus) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "action", label: "Needs action", match: (s) => statusMeta[s].action },
  { id: "awaiting-customer", label: "Awaiting customer", match: (s) => s === "awaiting-customer" },
  { id: "production", label: "In production", match: (s) => s === "production" || s === "ready" },
  { id: "done", label: "Shipped", match: (s) => s === "shipped" || s === "delivered" },
];

export function OrdersTable() {
  const { allOrders, ready } = useStore();
  const params = useSearchParams();
  const router = useRouter();
  const status = params.get("status") ?? "all";
  const [q, setQ] = useState("");

  const tab = tabs.find((t) => t.id === status);
  const single = !tab && status in statusMeta ? (status as AdminStatus) : null;

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allOrders.filter((o) => {
      const s = adminStatus(o);
      if (single ? s !== single : !(tab ?? tabs[0]).match(s)) return false;
      if (!term) return true;
      return [o.id, o.address.name, o.address.company ?? "", o.email, ...o.items.map((i) => i.name)].some((v) => v.toLowerCase().includes(term));
    });
  }, [allOrders, q, single, tab]);

  if (!ready) return <Skeleton />;

  return (
    <>
      <AdminTitle title="Orders" sub={`${allOrders.length} orders in total`} />

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter orders" className="flex flex-wrap gap-1 rounded-lg border border-line bg-white p-1">
          {tabs.map((t) => {
            const n = allOrders.filter((o) => t.match(adminStatus(o))).length;
            const on = (tab?.id ?? (single ? "" : "all")) === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => router.replace(t.id === "all" ? "/admin/orders" : `/admin/orders?status=${t.id}`)}
                className={clsx("rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors", on ? "bg-ink text-white" : "text-ink hover:bg-ink/[0.05]")}
              >
                {t.label} <span className={clsx("ml-0.5 tabular-nums", on ? "text-white/70" : "text-muted")}>{n}</span>
              </button>
            );
          })}
          {single && (
            <span className="flex items-center rounded-md bg-ink px-3 py-1.5 text-[13px] font-medium text-white">{statusMeta[single].label}</span>
          )}
        </div>
        <label className="relative">
          <span className="sr-only">Search orders</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Order, customer or product"
            className="h-9 w-64 rounded-md border border-line bg-white pl-9 pr-3 text-[14px] text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none"
          />
        </label>
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[860px] text-[14px]">
          <thead className="border-b border-line bg-paper/60">
            <tr>
              <th className={th}>Order</th>
              <th className={th}>Customer</th>
              <th className={th}>Items</th>
              <th className={th}>Fulfilment</th>
              <th className={th}>Status</th>
              <th className={th}>Placed</th>
              <th className={clsx(th, "text-right")}>Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((o) => {
              const s = adminStatus(o);
              const vs = [...new Set(o.items.map((i) => routeFor(i.slug).vendor.name))];
              const missingArt = o.items.some((i) => !i.artwork);
              return (
                <tr key={o.id} className="cursor-pointer hover:bg-paper/50" onClick={() => router.push(`/admin/orders/${o.id}`)}>
                  <td className={td}>
                    <Link href={`/admin/orders/${o.id}`} className="font-semibold text-ink hover:underline underline-offset-4" onClick={(e) => e.stopPropagation()}>
                      {o.id}
                    </Link>
                  </td>
                  <td className={td}>
                    <p className="font-medium text-ink">{o.address.company ?? o.address.name}</p>
                    <p className="text-[12px] text-muted">
                      {o.address.city}, {o.address.state}
                    </p>
                  </td>
                  <td className={clsx(td, "max-w-[240px]")}>
                    <p className="truncate text-ink">{o.items.map((i) => i.name).join(", ")}</p>
                    {missingArt && <p className="text-[12px] font-medium text-berry">Artwork missing</p>}
                  </td>
                  <td className={td}>
                    <div className="flex flex-wrap gap-1">
                      {vs.map((v) => (
                        <span key={v} className="rounded-[4px] bg-ink/[0.06] px-1.5 py-0.5 text-[12px] text-ink">
                          {v}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className={td}>
                    <StatusPill label={statusMeta[s].label} dot={statusMeta[s].dot} />
                  </td>
                  <td className={clsx(td, "whitespace-nowrap text-muted")}>{fmtDay(o.placedAt)}</td>
                  <td className={clsx(td, "text-right font-semibold tabular-nums text-ink")}>{money(o.total)}</td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-muted">
                  No orders match.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
