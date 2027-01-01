/**
 * Week 1 only: an in-browser stand-in for the database, kept in localStorage.
 * Nothing outside src/services may import this file.
 */
import { defaultSettings, getStudioProduct, palettes, requestSize } from "@/lib/studio";
import type { BrandKit, Collection, Design, Generation, GenerateSettings, SampleSpec, StudioImage } from "@/types/studio";

export type MockDb = {
  generations: Generation[];
  images: StudioImage[];
  collections: Collection[];
  designs: Design[];
  brandKits?: BrandKit[];
  usedToday: number;
  usedDay: string;
};

const KEY = "weprint-studio-mock-v1";

export const uid = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
export const now = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);

/** Fake network delay, so loading states show up in the UI. */
export const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms + Math.random() * 250));

export function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function sampleFor(s: GenerateSettings, seed: number): SampleSpec {
  const palette = s.paletteId
    ? palettes.find((p) => p.id === s.paletteId)!.colors
    : s.customPalette.length
      ? s.customPalette
      : palettes[(seed + hash(s.prompt)) % palettes.length].colors;
  return { seed, palette, style: s.style, motif: (seed + hash(s.prompt)) % 6, text: s.guided?.exactText || s.guided?.business };
}

export function makeImage(s: GenerateSettings, generationId: string | null, seed: number, createdAt: string, extra: Partial<StudioImage> = {}): StudioImage {
  const size = requestSize(s);
  return {
    id: uid("img"),
    source: "ai",
    generationId,
    createdAt,
    prompt: s.prompt,
    mime: "image/png",
    width: size.w,
    height: size.h,
    product: s.product,
    aspect: s.aspect,
    quality: s.quality,
    resolution: s.resolution,
    transparent: s.background === "transparent",
    favorite: false,
    collectionIds: s.collectionId ? [s.collectionId] : [],
    usedInOrder: false,
    seed,
    sample: sampleFor(s, seed),
    ...extra,
  };
}

function seedDb(): MockDb {
  const day = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
  const col: Collection = { id: "col_harbor", name: "Harbor & Pine launch", updatedAt: day(1) };

  const runs: { days: number; settings: GenerateSettings }[] = [
    {
      days: 3,
      settings: {
        ...defaultSettings("business-card"),
        prompt: "Minimal coffee shop business card, pine tree mark, warm cream background, navy text area",
        style: "minimal",
        paletteId: "harbor",
        guided: { business: "Harbor & Pine" },
      },
    },
    {
      days: 1,
      settings: {
        ...defaultSettings("flyer"),
        prompt: "Grand opening flyer for a coffee shop, bold shapes, sunrise over the harbor, space for a headline",
        style: "bold",
        paletteId: "sunset",
        quality: "medium",
        collectionId: col.id,
      },
    },
    {
      days: 0,
      settings: {
        ...defaultSettings("tshirt"),
        prompt: "Vintage badge for a coffee roaster T-shirt, steaming cup and waves, screen print look",
        style: "vintage",
        paletteId: "forest",
      },
    },
  ];

  const generations: Generation[] = [];
  const images: StudioImage[] = [];
  runs.forEach((r, i) => {
    const at = day(r.days);
    const g: Generation = {
      id: `gen_seed${i}`,
      type: "generate",
      createdAt: at,
      readyAt: at,
      status: "done",
      prompt: r.settings.prompt,
      settings: r.settings,
      imageIds: [],
      costCredits: 0,
    };
    for (let k = 0; k < 4; k++) {
      const img = makeImage(r.settings, g.id, 1000 + i * 17 + k * 101, at, { favorite: i === 0 && k === 1, usedInOrder: i === 0 && k === 0 });
      g.imageIds.push(img.id);
      images.push(img);
    }
    g.costCredits = 4 * (r.settings.quality === "medium" ? 6 : 3) * (r.settings.resolution === "4K" ? 2 : 1);
    generations.push(g);
  });

  images.push({
    ...makeImage({ ...defaultSettings("canvas"), prompt: "" }, null, 77, day(2)),
    source: "upload",
    name: "harbor-pine-logo.png",
    prompt: "",
    width: 1200,
    height: 1200,
    transparent: true,
    sample: { seed: 77, palette: palettes[0].colors, style: "minimal", motif: 5, text: "H&P" },
  });

  return { generations, images, collections: [col], designs: [], usedToday: 0, usedDay: today() };
}

let cache: MockDb | null = null;

export function db(): MockDb {
  if (cache) return cache;
  if (typeof window === "undefined") return seedDb();
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as MockDb) : seedDb();
  } catch {
    cache = seedDb();
  }
  // keep the first seed, so ids survive a page reload
  if (!localStorage.getItem(KEY)) save();
  if (cache.usedDay !== today()) {
    cache.usedDay = today();
    cache.usedToday = 0;
  }
  return cache;
}

export function save() {
  if (cache && typeof window !== "undefined") localStorage.setItem(KEY, JSON.stringify(cache));
}

export function resetDb() {
  cache = seedDb();
  save();
}

export const productLabel = (id: string) => getStudioProduct(id).label;
