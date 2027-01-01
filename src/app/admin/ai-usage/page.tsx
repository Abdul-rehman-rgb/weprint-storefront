"use client";

import { useQuery } from "@tanstack/react-query";
import { getAiUsage } from "@/services/admin";
import { AdminTitle, Panel, Skeleton, Stat, td, th } from "@/components/admin/ui";

const usd = (n: number) => `$${n.toFixed(2)}`;
const typeLabel: Record<string, string> = {
  generate: "Generate",
  edit: "Edit area",
  remix: "Remix",
  upscale: "Upscale",
  reframe: "Reframe",
  remove_bg: "Remove background",
};

export default function AiUsageAdmin() {
  const { data } = useQuery({ queryKey: ["admin", "ai-usage"], queryFn: getAiUsage });
  if (!data) return <Skeleton />;
  const maxImages = Math.max(...data.byDay.map((d) => d.images));
  const maxType = Math.max(...data.byType.map((t) => t.count));

  return (
    <>
      <AdminTitle title="AI usage" sub="Design Studio images and spend. Sample data for the Week 1 UI; real figures come from the backend." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Images today" value={String(data.today.images)} note={`${usd(data.today.costUsd)} estimated cost`} />
        <Stat label="Images, last 30 days" value={String(data.month.images)} note={`${usd(data.month.costUsd)} estimated cost`} />
        <Stat label="Failed jobs today" value={String(data.today.failed)} note="Credits are refunded" />
        <Stat label="Blocked prompts today" value={String(data.today.blocked)} note="Brand or real-person filter" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Panel title="Images per day, last 14 days">
          <div className="flex h-44 items-end gap-1.5" role="img" aria-label="Bar chart of images per day">
            {data.byDay.map((d) => (
              <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
                <div className="rounded-t-[4px] bg-ink/80 group-hover:bg-poppy" style={{ height: `${(d.images / maxImages) * 100}%` }} />
                <span className="pointer-events-none absolute -top-8 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded bg-ink px-2 py-1 text-[11px] text-white group-hover:block">
                  {d.day.slice(5)}: {d.images} images, {usd(d.costUsd)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted">
            <span>{data.byDay[0].day.slice(5)}</span>
            <span>{data.byDay.at(-1)!.day.slice(5)}</span>
          </div>
        </Panel>

        <Panel title="Jobs by type">
          <ul className="space-y-3">
            {data.byType.map((t) => (
              <li key={t.type}>
                <div className="flex justify-between text-[13px]">
                  <span className="text-ink">{typeLabel[t.type] ?? t.type}</span>
                  <span className="tabular-nums text-muted">{t.count}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-ink/[0.06]">
                  <div className="h-2 rounded-full bg-ink/70" style={{ width: `${(t.count / maxType) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Customers" className="mt-5" pad={false}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-[14px]">
            <thead className="border-b border-line bg-paper/60">
              <tr>
                <th className={th}>Customer</th>
                <th className={`${th} text-right`}>Images</th>
                <th className={`${th} text-right`}>Credits</th>
                <th className={`${th} text-right`}>Cost</th>
                <th className={`${th} text-right`}>Blocked</th>
                <th className={th}>Last used</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {data.customers.map((c) => (
                <tr key={c.email}>
                  <td className={td}>
                    <p className="font-semibold text-ink">{c.customer}</p>
                    <p className="text-[12px] text-muted">{c.email}</p>
                  </td>
                  <td className={`${td} text-right tabular-nums`}>{c.images}</td>
                  <td className={`${td} text-right tabular-nums`}>{c.credits}</td>
                  <td className={`${td} text-right font-semibold tabular-nums text-ink`}>{usd(c.costUsd)}</td>
                  <td className={`${td} text-right tabular-nums`}>{c.blocked}</td>
                  <td className={`${td} text-muted`}>{c.lastUsed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}
