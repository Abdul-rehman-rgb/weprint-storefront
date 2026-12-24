"use client";

import { useState } from "react";
import { money } from "@/lib/pricing";
import { fmtDay } from "@/lib/admin";

/** Daily revenue bars. Single series, so no legend; hover or focus a day for its value. */
export function RevenueChart({ days }: { days: { day: string; total: number; count: number }[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const W = 720;
  const H = 220;
  const pad = { l: 48, r: 8, t: 12, b: 26 };
  const max = Math.max(500, ...days.map((d) => d.total));
  const step = max > 2000 ? 1000 : 500;
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const slot = iw / days.length;
  const bw = Math.max(6, slot - 2 - slot * 0.3);
  const y = (v: number) => pad.t + ih - (v / top) * ih;

  // Rounded top corners (4px), square at the baseline.
  const bar = (x: number, v: number) => {
    const h = Math.max(0, (v / top) * ih);
    if (h === 0) return "";
    const r = Math.min(4, h, bw / 2);
    const yb = pad.t + ih;
    const yt = yb - h;
    return `M${x},${yb} V${yt + r} Q${x},${yt} ${x + r},${yt} H${x + bw - r} Q${x + bw},${yt} ${x + bw},${yt + r} V${yb} Z`;
  };

  const h = hover !== null ? days[hover] : null;

  return (
    <div>
      <div className="mb-2 flex justify-end">
        <button onClick={() => setTable((t) => !t)} className="text-[12px] font-medium text-muted underline underline-offset-4 hover:text-ink">
          {table ? "Show chart" : "Show as table"}
        </button>
      </div>
      {table ? (
        <div className="max-h-[220px] overflow-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 font-medium">Day</th>
                <th className="py-1 text-right font-medium">Orders</th>
                <th className="py-1 text-right font-medium">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {days.map((d) => (
                <tr key={d.day}>
                  <td className="py-1.5">{fmtDay(d.day)}</td>
                  <td className="py-1.5 text-right tabular-nums">{d.count}</td>
                  <td className="py-1.5 text-right tabular-nums">{money(d.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Daily revenue for the last 14 days" onMouseLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#e9e2d6" strokeWidth={1} />
                <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" fontSize={11} fill="#586576">
                  {t === 0 ? "$0" : `$${t >= 1000 ? `${t / 1000}k` : t}`}
                </text>
              </g>
            ))}
            {days.map((d, i) => {
              const x = pad.l + i * slot + (slot - bw) / 2;
              return (
                <g key={d.day}>
                  <path d={bar(x, d.total)} fill="#17334f" opacity={hover === null || hover === i ? 1 : 0.45} />
                  {(i % 2 === 1 || days.length <= 7) && (
                    <text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="#586576">
                      {fmtDay(d.day)}
                    </text>
                  )}
                  <rect
                    x={pad.l + i * slot}
                    y={pad.t}
                    width={slot}
                    height={ih}
                    fill="transparent"
                    tabIndex={0}
                    aria-label={`${fmtDay(d.day)}: ${money(d.total)} from ${d.count} orders`}
                    onMouseEnter={() => setHover(i)}
                    onFocus={() => setHover(i)}
                    onBlur={() => setHover(null)}
                    className="outline-none"
                  />
                </g>
              );
            })}
          </svg>
          {h && hover !== null && (
            <div
              className="pointer-events-none absolute -translate-x-1/2 rounded-md border border-line bg-white px-2.5 py-1.5 text-[12px] shadow-[0_6px_20px_-8px_rgba(16,36,56,0.35)]"
              style={{ left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%`, top: 0 }}
            >
              <p className="font-semibold text-ink">{fmtDay(h.day)}</p>
              <p className="tabular-nums text-ink">{money(h.total)}</p>
              <p className="text-muted">
                {h.count} {h.count === 1 ? "order" : "orders"}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
