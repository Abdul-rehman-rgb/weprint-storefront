/**
 * AI Studio service. Week 1: mock jobs that finish after a short wait.
 * Backend: the same functions call our /api/ai/* routes, which call Ideogram from the server.
 */
import { creditsFor, estimateCredits, imageCount, requestSize } from "@/lib/studio";
import type { Aspect, DescribeResult, Generation, GenerateSettings, JobType, Quality, Quota, Resolution, StudioImage } from "@/types/studio";
import { db, delay, hash, makeImage, now, save, uid } from "./mockDb";

export const DAILY_LIMIT = 40;
const START_CREDITS = 500;

export class StudioError extends Error {
  constructor(
    public code: "blocked" | "limit" | "credits" | "invalid" | "not_found",
    message: string,
  ) {
    super(message);
  }
}

/** Stand-in for the server's prompt check (brands, logos, real people). */
const BLOCKED = /\b(nike|adidas|disney|mickey|coca[- ]?cola|starbucks|apple logo|marvel|taylor swift|elon musk)\b/i;

export async function getQuota(): Promise<Quota> {
  await delay(120);
  const d = db();
  const spent = d.generations.reduce((n, g) => n + g.costCredits, 0);
  return { usedToday: d.usedToday, dailyLimit: DAILY_LIMIT, credits: Math.max(0, START_CREDITS - spent) };
}

/** Price before generating (real API: the same request with ?dry_run=true). */
export async function quote(s: GenerateSettings): Promise<{ credits: number; size: { w: number; h: number } }> {
  await delay(80);
  return { credits: estimateCredits(s), size: requestSize(s) };
}

function startJob(type: JobType, s: GenerateSettings, count: number, credits: number, sourceImageId?: string, build?: (seed: number, at: string, gid: string) => StudioImage): Generation {
  const d = db();
  if (BLOCKED.test(s.prompt)) throw new StudioError("blocked", "We can't make images of other brands' logos or real people. Try describing your own idea.");
  if (d.usedToday + count > DAILY_LIMIT)
    throw new StudioError("limit", `You've used ${d.usedToday} of your ${DAILY_LIMIT} free images today. Come back tomorrow for more.`);
  const createdAt = now();
  const gid = uid("gen");
  const baseSeed = s.seed ?? hash(createdAt + Math.random()) % 2147483647;
  const images = Array.from({ length: count }, (_, i) =>
    build ? build(baseSeed + i * 7919, createdAt, gid) : makeImage(s, gid, baseSeed + i * 7919, createdAt),
  );
  const fail = /\[fail\]/i.test(s.prompt);
  const g: Generation = {
    id: gid,
    type,
    createdAt,
    readyAt: new Date(Date.now() + 1800 + count * 350).toISOString(),
    status: "queued",
    prompt: s.prompt,
    settings: s,
    sourceImageId,
    imageIds: fail ? [] : images.map((i) => i.id),
    costCredits: fail ? 0 : credits,
    error: fail ? "The image service didn't answer in time. You weren't charged; try again." : undefined,
  };
  d.generations.unshift(g);
  if (!fail) {
    d.images.unshift(...images);
    d.usedToday += count;
  }
  save();
  return g;
}

export async function generate(s: GenerateSettings): Promise<Generation> {
  await delay(250);
  if (!s.prompt.trim()) throw new StudioError("invalid", "Describe your design first.");
  return startJob("generate", s, imageCount(s.numImages), estimateCredits(s));
}

/** Current state of a job. The real app polls GET /api/ai/jobs/:id every 2 seconds. */
export async function getJob(id: string): Promise<Generation & { images: StudioImage[] }> {
  await delay(100);
  const d = db();
  const g = d.generations.find((x) => x.id === id);
  if (!g) throw new StudioError("not_found", "This job no longer exists.");
  const left = Date.parse(g.readyAt) - Date.now();
  const status = left > 0 ? (left > 1200 ? "queued" : "running") : g.error ? "failed" : "done";
  if (status !== g.status && (status === "done" || status === "failed")) {
    g.status = status;
    save();
  }
  return { ...g, status, images: status === "done" ? d.images.filter((i) => g.imageIds.includes(i.id)) : [] };
}

export async function listGenerations(limit = 20): Promise<(Generation & { images: StudioImage[] })[]> {
  await delay(200);
  const d = db();
  return d.generations
    .filter((g) => g.status === "done" || Date.parse(g.readyAt) <= Date.now())
    .slice(0, limit)
    .map((g) => ({ ...g, status: g.error ? "failed" : "done", images: d.images.filter((i) => g.imageIds.includes(i.id)) }));
}

function source(id: string) {
  const img = db().images.find((i) => i.id === id);
  if (!img) throw new StudioError("not_found", "We couldn't find that image.");
  return img;
}

function settingsFrom(img: StudioImage, patch: Partial<GenerateSettings> = {}): GenerateSettings {
  const g = db().generations.find((x) => x.id === img.generationId);
  return {
    ...(g?.settings ?? {
      product: img.product,
      prompt: img.prompt,
      style: img.sample.style,
      paletteId: null,
      customPalette: img.sample.palette,
      references: [],
      aspect: img.aspect,
      resolution: img.resolution,
      numImages: 1,
      quality: img.quality,
      magicPrompt: "auto",
      background: img.transparent ? "transparent" : "auto",
      seed: null,
      collectionId: null,
    }),
    seed: null,
    collectionId: null,
    references: [],
    ...patch,
  };
}

export async function edit(input: { imageId: string; prompt: string; quality: Quality; numImages: number; contextWindow: "none" | "auto"; maskArea: number }) {
  await delay(250);
  if (!input.prompt.trim()) throw new StudioError("invalid", "Say what should change in the marked area.");
  if (input.maskArea < 0.002) throw new StudioError("invalid", "Mark the area to change with the brush, lasso or rectangle first.");
  const img = source(input.imageId);
  const s = settingsFrom(img, { prompt: `${img.prompt} · Edit: ${input.prompt}`, quality: input.quality });
  return startJob("edit", s, input.numImages, creditsFor(input.quality, img.resolution, input.numImages), img.id, (seed, at, gid) =>
    makeImage(s, gid, seed, at, { width: img.width, height: img.height, sample: { ...img.sample, seed, motif: (img.sample.motif + 1) % 6 } }),
  );
}

export async function remix(input: { imageId: string; prompt: string; strength: number | "auto"; numImages: number; resolution: Resolution; references: string[] }) {
  await delay(250);
  const img = source(input.imageId);
  const s = settingsFrom(img, { prompt: input.prompt || img.prompt, resolution: input.resolution, references: input.references });
  return startJob("remix", s, input.numImages, creditsFor(img.quality, input.resolution, input.numImages, input.references.length > 0), img.id, (seed, at, gid) =>
    makeImage(s, gid, seed, at, { sample: { ...img.sample, seed, motif: input.strength !== "auto" && input.strength > 60 ? seed % 6 : img.sample.motif } }),
  );
}

export async function upscale(input: { imageId: string; factor: 2 | 4 | 8 }) {
  await delay(250);
  const img = source(input.imageId);
  const w = Math.min(8192, img.width * input.factor);
  const h = Math.min(8192, img.height * input.factor);
  const s = settingsFrom(img, { numImages: 1 });
  return startJob("upscale", s, 1, input.factor * 4, img.id, (_seed, at, gid) =>
    makeImage(s, gid, img.seed, at, { width: w, height: h, resolution: "4K", sample: img.sample, aspect: img.aspect }),
  );
}

export async function reframe(input: { imageId: string; aspect: Aspect }) {
  await delay(250);
  const img = source(input.imageId);
  const s = settingsFrom(img, { aspect: input.aspect, numImages: 1 });
  return startJob("reframe", s, 1, creditsFor(img.quality, img.resolution, 1), img.id, (seed, at, gid) =>
    makeImage(s, gid, seed, at, { sample: { ...img.sample, seed } }),
  );
}

export async function removeBackground(imageId: string) {
  await delay(250);
  const img = source(imageId);
  const s = settingsFrom(img, { background: "transparent", numImages: 1 });
  return startJob("remove_bg", s, 1, 2, img.id, (_seed, at, gid) =>
    makeImage(s, gid, img.seed, at, { width: img.width, height: img.height, transparent: true, sample: img.sample, aspect: img.aspect }),
  );
}

/** Turns an uploaded image into a prompt (real API: the Describe endpoint). */
export async function describe(fileName: string): Promise<DescribeResult> {
  await delay(900);
  const base = fileName.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ");
  return {
    prompt: `A clean flat graphic inspired by "${base}", simple shapes, two to three colours, centred composition, plenty of empty space around the subject`,
    tags: ["flat graphic", "centred", "simple shapes"],
  };
}
