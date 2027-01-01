"use client";

import Link from "next/link";
import clsx from "clsx";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { printRuleSets } from "@/lib/printCheck";
import type { PrintCheck, PrintCheckFix } from "@/types/studio";
import { Select } from "@/components/ui/Field";

const meta = {
  fail: { icon: XCircle, cls: "text-berry", label: "Must fix" },
  warn: { icon: AlertTriangle, cls: "text-[#8a5a00]", label: "Check" },
  info: { icon: Info, cls: "text-muted", label: "Note" },
  pass: { icon: CheckCircle2, cls: "text-success", label: "Ready" },
} as const;

const fixLabel = (f: PrintCheckFix) => (f.kind === "fill" ? "Stretch to the edge" : f.kind === "moveInside" ? "Move inside" : f.kind === "minSize" ? "Make it bigger" : "Upscale image");

export function PrintCheckPanel({ checks, rulesId, onRules, onFix }: { checks: PrintCheck[]; rulesId: string; onRules: (id: string) => void; onFix: (f: PrintCheckFix) => void }) {
  const fails = checks.filter((c) => c.level === "fail").length;
  const warns = checks.filter((c) => c.level === "warn").length;
  return (
    <section aria-labelledby="print-check" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p id="print-check" className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted">
          Print check
        </p>
        <span className={clsx("text-[12px] font-semibold", fails ? "text-berry" : warns ? "text-[#8a5a00]" : "text-success")} role="status">
          {fails ? `${fails} to fix` : warns ? `${warns} to check` : "Ready"}
        </span>
      </div>
      <label className="block">
        <span className="sr-only">Supplier rules</span>
        <Select value={rulesId} onChange={(e) => onRules(e.target.value)} className="h-9 text-[13px]">
          {printRuleSets.map((r) => (
            <option key={r.id} value={r.id}>
              {r.label} (sample)
            </option>
          ))}
        </Select>
      </label>
      <ul className="space-y-1.5">
        {checks.map((c) => {
          const m = meta[c.level];
          return (
            <li key={c.id} className="flex gap-2 rounded-md border border-line bg-white px-2.5 py-2">
              <m.icon className={clsx("mt-0.5 size-4 shrink-0", m.cls)} aria-label={m.label} />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-ink">{c.title}</p>
                <p className="text-[12px] leading-snug text-muted">{c.detail}</p>
                {c.fix &&
                  (c.fix.kind === "upscale" ? (
                    <Link href={`/studio/image/${c.fix.imageId}`} className="mt-1 inline-block text-[12px] font-semibold text-ink underline underline-offset-2">
                      {fixLabel(c.fix)}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => onFix(c.fix!)} className="mt-1 text-[12px] font-semibold text-ink underline underline-offset-2">
                      {fixLabel(c.fix)}
                    </button>
                  ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
