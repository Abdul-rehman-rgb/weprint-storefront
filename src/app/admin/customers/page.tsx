"use client";

import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { customersFrom, fmtDay } from "@/lib/admin";
import { AdminTitle, Skeleton, td, th } from "@/components/admin/ui";

export default function CustomersAdmin() {
  const { allOrders, ready } = useStore();
  if (!ready) return <Skeleton />;
  const list = customersFrom(allOrders);

  return (
    <>
      <AdminTitle title="Customers" sub={`${list.length} customers with orders, sorted by lifetime spend`} />
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[760px] text-[14px]">
          <thead className="border-b border-line bg-paper/60">
            <tr>
              <th className={th}>Customer</th>
              <th className={th}>Location</th>
              <th className={`${th} text-right`}>Orders</th>
              <th className={`${th} text-right`}>Lifetime spend</th>
              <th className={th}>Last order</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((c) => (
              <tr key={c.email}>
                <td className={td}>
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink/[0.07] text-[12px] font-semibold text-ink">
                      {c.name
                        .replace(/^Dr\.\s*/, "")
                        .split(" ")
                        .map((w) => w[0])
                        .slice(0, 2)
                        .join("")}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{c.company ?? c.name}</p>
                      <p className="truncate text-[12px] text-muted">
                        {c.company ? `${c.name} · ` : ""}
                        {c.email}
                      </p>
                    </div>
                  </div>
                </td>
                <td className={`${td} text-muted`}>
                  {c.city}, {c.state}
                </td>
                <td className={`${td} text-right tabular-nums`}>{c.orders}</td>
                <td className={`${td} text-right font-semibold tabular-nums text-ink`}>{money(c.spend)}</td>
                <td className={`${td} text-muted`}>{fmtDay(c.last)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
