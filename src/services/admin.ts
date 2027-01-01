/**
 * Admin AI usage. Week 1: this browser's own jobs plus fixed sample customers.
 * Backend: aggregated from the ai_generations table.
 */
import type { AiUsageSummary, JobType } from "@/types/studio";
import { db, delay } from "./mockDb";

const sampleCustomers = [
  { customer: "Rosa Martinez", email: "rosa@bluedoorbakery.com", images: 64, credits: 212, lastUsed: 0, blocked: 0 },
  { customer: "Kevin O'Neill", email: "kevin@oneillroofing.com", images: 38, credits: 96, lastUsed: 1, blocked: 1 },
  { customer: "Priya Shah", email: "priya@shahrealty.com", images: 27, credits: 121, lastUsed: 2, blocked: 0 },
  { customer: "Marcus Bell", email: "coach@bellrunclub.org", images: 19, credits: 44, lastUsed: 4, blocked: 0 },
];

export async function getAiUsage(): Promise<AiUsageSummary> {
  await delay(300);
  const d = db();
  const day = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const mine = d.generations.filter((g) => Date.parse(g.readyAt) <= Date.now());
  const myImages = mine.reduce((n, g) => n + g.imageIds.length, 0);
  const myCredits = mine.reduce((n, g) => n + g.costCredits, 0);

  const byDay = Array.from({ length: 14 }, (_, i) => {
    const key = day(13 - i);
    const own = mine.filter((g) => g.createdAt.slice(0, 10) === key);
    const sample = 18 + ((i * 37) % 23);
    const images = sample + own.reduce((n, g) => n + g.imageIds.length, 0);
    const credits = sample * 4 + own.reduce((n, g) => n + g.costCredits, 0);
    return { day: key, images, costUsd: credits / 100 };
  });

  const types: JobType[] = ["generate", "edit", "remix", "upscale", "reframe", "remove_bg"];
  const byType = types.map((t, i) => ({ type: t, count: [212, 41, 33, 28, 9, 17][i] + mine.filter((g) => g.type === t).length }));

  const customers = [
    {
      customer: "Dana Whitfield",
      email: "dana@harborandpine.co",
      images: myImages,
      credits: myCredits,
      costUsd: myCredits / 100,
      lastUsed: mine[0]?.createdAt.slice(0, 10) ?? day(0),
      blocked: 0,
    },
    ...sampleCustomers.map((c) => ({ ...c, costUsd: c.credits / 100, lastUsed: day(c.lastUsed) })),
  ].sort((a, b) => b.credits - a.credits);

  const last = byDay.at(-1)!;
  return {
    today: { images: last.images, costUsd: last.costUsd, failed: mine.filter((g) => g.error).length + 1, blocked: 1 },
    month: { images: byDay.reduce((n, x) => n + x.images, 0) + 240, costUsd: byDay.reduce((n, x) => n + x.costUsd, 0) + 9.6 },
    byDay,
    byType,
    customers,
  };
}
