import clsx from "clsx";
import { Check } from "lucide-react";
import { orderStages } from "@/lib/store";

export function stageLabel(stage: number, proofPending?: boolean, revision?: boolean) {
  if (proofPending && stage <= 1) return { text: "Proof ready for approval", tone: "poppy" as const };
  if (revision && stage <= 1) return { text: "Proof being revised", tone: "neutral" as const };
  if (stage >= 5) return { text: "Delivered", tone: "success" as const };
  if (stage === 4) return { text: "Shipped", tone: "ink" as const };
  return { text: orderStages[stage], tone: "neutral" as const };
}

export function OrderTimeline({ stage }: { stage: number }) {
  return (
    <ol className="grid grid-cols-6 gap-1" aria-label="Order progress">
      {orderStages.map((s, i) => {
        const done = i < stage || stage === orderStages.length - 1;
        const current = i === stage && stage !== orderStages.length - 1;
        return (
          <li key={s} className="min-w-0" aria-current={current ? "step" : undefined}>
            <div className={clsx("h-1.5 rounded-full", done ? "bg-ink" : current ? "bg-poppy" : "bg-ink/10")} />
            <div className="mt-2.5 flex items-start gap-1.5">
              <span
                className={clsx(
                  "mt-px hidden size-4 shrink-0 place-items-center rounded-full sm:grid",
                  done ? "bg-ink text-white" : current ? "border-2 border-poppy" : "border border-ink/20",
                )}
              >
                {done && <Check className="size-2.5" strokeWidth={4} />}
              </span>
              <span className={clsx("text-[11px] leading-tight sm:text-[12px]", done || current ? "font-semibold text-ink" : "text-muted")}>{s}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
