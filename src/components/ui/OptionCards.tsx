"use client";

import clsx from "clsx";
import { Check } from "lucide-react";

export type OptionCard = { id: string; label: string; detail?: string; aside?: string };

/** Accessible radio group rendered as selectable cards. */
export function OptionCards({
  name,
  label,
  options,
  value,
  onChange,
  columns = 2,
}: {
  name: string;
  label: string;
  options: OptionCard[];
  value: string;
  onChange: (id: string) => void;
  columns?: 2 | 3 | 4;
}) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-[13px] font-semibold text-ink">{label}</legend>
      <div
        className={clsx(
          "grid gap-2",
          columns === 2 && "grid-cols-1 sm:grid-cols-2",
          columns === 3 && "grid-cols-1 sm:grid-cols-3",
          columns === 4 && "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {options.map((o) => {
          const active = o.id === value;
          return (
            <label
              key={o.id}
              className={clsx(
                "group relative flex cursor-pointer items-start gap-3 rounded-[6px] border bg-white px-3.5 py-3 transition-colors",
                active ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink/40",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={active}
                onChange={() => onChange(o.id)}
                className="peer sr-only"
              />
              <span
                className={clsx(
                  "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-poppy",
                  active ? "border-ink bg-ink" : "border-ink/30 bg-white",
                )}
              >
                {active && <Check className="size-2.5 text-white" strokeWidth={4} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{o.label}</span>
                  {o.aside && <span className="shrink-0 text-xs font-medium tabular-nums text-muted">{o.aside}</span>}
                </span>
                {o.detail && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{o.detail}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
