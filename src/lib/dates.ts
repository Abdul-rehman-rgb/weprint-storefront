import { useEffect, useState } from "react";

export function addBusinessDays(from: Date, days: number) {
  const d = new Date(from);
  let added = 0;
  while (added < days) {
    d.setDate(d.getDate() + 1);
    const wd = d.getDay();
    if (wd !== 0 && wd !== 6) added++;
  }
  return d;
}

export const shortDate = (d: Date | string) =>
  new Date(typeof d === "string" ? `${d}T12:00:00` : d).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

export const longDate = (d: Date | string) =>
  new Date(typeof d === "string" ? `${d}T12:00:00` : d).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export const productionDays: Record<string, number> = { standard: 5, express: 3, rush: 1 };

/** Today's date, available only after mount, so prerendered HTML stays stable. */
export function useToday() {
  const [d, setD] = useState<Date | null>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setD(new Date()), []);
  return d;
}
