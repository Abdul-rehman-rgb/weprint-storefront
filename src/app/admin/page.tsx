"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { money } from "@/lib/pricing";
import { adminStatus, dayRange, fmtDateTime, productName, quoteStatusMeta, statusMeta, type AdminStatus } from "@/lib/admin";
import { AdminTitle, Panel, Skeleton, Stat, StatusPill } from "@/components/admin/ui";
import { RevenueChart } from "@/components/admin/RevenueChart";

const nextStep: Partial<Record<AdminStatus, string>> = {
  new: "Review artwork",
  "needs-proof": "Upload proof",
  revision: "Send revised proof",
  ready: "Send to production",
};

export default function AdminOverview() {
  const { allOrders, quotes, ready } = useStore();
  if (!ready) return <Skeleton />;

  // Anchor the reporting window on the newest order so sample data always fills it.
  const end = allOrders.reduce((m, o) => (o.placedAt > m ? o.placedAt : m), "2026-12-24");
  const days14 = dayRange(end, 14);
  const days30 = new Set(dayRange(end, 30));
  const byDay = days14.map((day) => {
    const os = allOrders.filter((o) => o.placedAt === day);
    return { day, total: os.reduce((n, o) => n + o.total, 0), count: os.length };
  });
  const rev30 = allOrders.filter((o) => days30.has(o.placedAt)).reduce((n, o) => n + o.total, 0);
  const n30 = allOrders.filter((o) => days30.has(o.placedAt)).length;
  const open = allOrders.filter((o) => o.stage < 4);
  const attention = allOrders.filter((o) => statusMeta[adminStatus(o)].action);
  const newQuotes = quotes.filter((q) => q.status === "new");

  const pipeline = (Object.keys(statusMeta) as AdminStatus[]).map((s) => ({ s, n: allOrders.filter((o) => adminStatus(o) === s).length }));

  return (
    <>
      <AdminTitle title="Overview" sub={`Sales and production through ${new Date(`${end}T12:00`).toLocaleDateString("en-US", { month: "long", day: "numeric" })}`} />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Revenue, last 30 days" value={money(rev30).replace(/\.\d\d$/, "")} note={`${n30} orders · avg ${money(n30 ? rev30 / n30 : 0)}`} />
        <Stat label="Open orders" value={String(open.length)} note="Not yet shipped" />
        <Stat label="Need your action" value={String(attention.length)} note="New, proofs and production" />
        <Stat label="New quote requests" value={String(newQuotes.length)} note="Reply within 1 business day" />
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Revenue, last 14 days">
          <RevenueChart days={byDay} />
        </Panel>
        <Panel title="Production pipeline" pad={false}>
          <ul className="divide-y divide-line">
            {pipeline.map(({ s, n }) => (
              <li key={s}>
                <Link href={`/admin/orders?status=${s}`} className="flex items-center justify-between px-5 py-2.5 text-[14px] hover:bg-paper/60">
                  <StatusPill label={statusMeta[s].label} dot={statusMeta[s].dot} className="border-transparent bg-transparent px-0" />
                  <span className="font-semibold tabular-nums text-ink">{n}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel
          title="Needs attention"
          pad={false}
          action={
            <Link href="/admin/orders?status=action" className="flex items-center gap-1 text-[13px] font-medium text-ink hover:underline underline-offset-4">
              All <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          {attention.length === 0 ? (
            <p className="px-5 py-8 text-center text-[14px] text-muted">Nothing waiting on the team.</p>
          ) : (
            <ul className="divide-y divide-line">
              {attention.map((o) => {
                const s = adminStatus(o);
                return (
                  <li key={o.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px]">
                        <Link href={`/admin/orders/${o.id}`} className="font-semibold text-ink hover:underline underline-offset-4">
                          {o.id}
                        </Link>{" "}
                        <span className="text-muted">· {o.address.company ?? o.address.name}</span>
                      </p>
                      <p className="truncate text-[13px] text-muted">{o.items.map((i) => i.name).join(", ")}</p>
                    </div>
                    <StatusPill label={statusMeta[s].label} dot={statusMeta[s].dot} />
                    <Link href={`/admin/orders/${o.id}`} className="rounded-md border border-ink/20 px-2.5 py-1 text-[13px] font-semibold text-ink hover:border-ink">
                      {nextStep[s]}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
        <Panel
          title="Latest quote requests"
          pad={false}
          action={
            <Link href="/admin/quotes" className="flex items-center gap-1 text-[13px] font-medium text-ink hover:underline underline-offset-4">
              All <ArrowRight className="size-3.5" />
            </Link>
          }
        >
          <ul className="divide-y divide-line">
            {quotes.slice(0, 4).map((q) => (
              <li key={q.id}>
                <Link href={`/admin/quotes?id=${q.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-paper/60">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-semibold text-ink">{q.company ?? q.name}</p>
                    <p className="truncate text-[13px] text-muted">
                      {q.qty.toLocaleString()} × {productName(q.item)} · {fmtDateTime(q.createdAt)}
                    </p>
                  </div>
                  <StatusPill label={quoteStatusMeta[q.status].label} dot={quoteStatusMeta[q.status].dot} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
