/**
 * Library service: the customer's generations, uploads, favourites and collections.
 * Backend: GET /api/library with the same filters, images served from R2 by signed link.
 */
import { defaultSettings, palettes } from "@/lib/studio";
import type { Collection, Generation, InspirationItem, LibraryFilters, StudioImage } from "@/types/studio";
import { db, delay, hash, makeImage, now, resetDb, save, uid } from "./mockDb";
import { StudioError } from "./studio";

export const MAX_ZIP = 250;
export const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const UPLOAD_MAX_MB = 25;

const inRange = (iso: string, from?: string, to?: string) => (!from || iso.slice(0, 10) >= from) && (!to || iso.slice(0, 10) <= to);
const eq = <T,>(v: T | "all" | undefined, actual: T) => !v || v === "all" || v === actual;
const yesNo = (v: "all" | "yes" | "no" | undefined, actual: boolean) => !v || v === "all" || (v === "yes") === actual;

function visible(i: StudioImage) {
  const g = i.generationId ? db().generations.find((x) => x.id === i.generationId) : null;
  return !g || Date.parse(g.readyAt) <= Date.now();
}

export async function listImages(f: LibraryFilters): Promise<StudioImage[]> {
  await delay(250);
  const q = f.q.trim().toLowerCase();
  let out = db().images.filter(visible);
  if (f.tab === "generations") out = out.filter((i) => i.source === "ai");
  if (f.tab === "uploads") out = out.filter((i) => i.source === "upload");
  if (f.tab === "favorites") out = out.filter((i) => i.favorite);
  if (f.tab === "collections" && f.collectionId) out = out.filter((i) => i.collectionIds.includes(f.collectionId!));
  out = out.filter(
    (i) =>
      (!q || (i.source === "upload" ? (i.name ?? "") : i.prompt).toLowerCase().includes(q)) &&
      eq(f.product, i.product) &&
      eq(f.aspect, i.aspect) &&
      eq(f.quality, i.quality) &&
      eq(f.resolution, i.resolution) &&
      eq(f.fileType, i.mime) &&
      yesNo(f.transparent, i.transparent) &&
      yesNo(f.usedInOrder, i.usedInOrder) &&
      inRange(i.createdAt, f.from, f.to),
  );
  out.sort((a, b) => (f.sort === "oldest" ? a.createdAt.localeCompare(b.createdAt) : b.createdAt.localeCompare(a.createdAt)));
  return out;
}

export async function getImage(id: string): Promise<{ image: StudioImage; generation: Generation | null }> {
  await delay(150);
  const image = db().images.find((i) => i.id === id);
  if (!image) throw new StudioError("not_found", "We couldn't find that image. It may have been deleted.");
  return { image, generation: db().generations.find((g) => g.id === image.generationId) ?? null };
}

export async function toggleFavorite(id: string) {
  await delay(80);
  const img = db().images.find((i) => i.id === id);
  if (img) img.favorite = !img.favorite;
  save();
  return img?.favorite ?? false;
}

export async function deleteImages(ids: string[]) {
  await delay(250);
  const d = db();
  d.images = d.images.filter((i) => !ids.includes(i.id));
  save();
}

export async function listCollections(): Promise<(Collection & { count: number; coverId?: string })[]> {
  await delay(150);
  const d = db();
  return d.collections
    .map((c) => {
      const imgs = d.images.filter((i) => i.collectionIds.includes(c.id));
      return { ...c, count: imgs.length, coverId: imgs[0]?.id };
    })
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createCollection(name: string): Promise<Collection> {
  await delay(150);
  const clean = name.trim();
  if (!clean) throw new StudioError("invalid", "Give the collection a name.");
  const c = { id: uid("col"), name: clean.slice(0, 60), updatedAt: now() };
  db().collections.unshift(c);
  save();
  return c;
}

export async function addToCollection(collectionId: string, ids: string[]) {
  await delay(150);
  const d = db();
  d.images.forEach((i) => ids.includes(i.id) && !i.collectionIds.includes(collectionId) && i.collectionIds.push(collectionId));
  const c = d.collections.find((x) => x.id === collectionId);
  if (c) c.updatedAt = now();
  save();
}

export async function upload(files: { name: string; type: string; size: number }[]): Promise<{ added: StudioImage[]; rejected: { name: string; reason: string }[] }> {
  await delay(600);
  const added: StudioImage[] = [];
  const rejected: { name: string; reason: string }[] = [];
  for (const f of files) {
    if (!(UPLOAD_TYPES as readonly string[]).includes(f.type)) rejected.push({ name: f.name, reason: "Use a JPEG, PNG or WebP file" });
    else if (f.size > UPLOAD_MAX_MB * 1_000_000) rejected.push({ name: f.name, reason: `Over ${UPLOAD_MAX_MB} MB` });
    else {
      const seed = hash(f.name + f.size) % 100000;
      added.push({
        ...makeImage({ ...defaultSettings("canvas"), prompt: "" }, null, seed, now()),
        source: "upload",
        name: f.name,
        mime: f.type as StudioImage["mime"],
        sample: { seed, palette: palettes[seed % palettes.length].colors, style: "minimal", motif: 5, text: f.name.slice(0, 3).toUpperCase() },
      });
    }
  }
  db().images.unshift(...added);
  save();
  return { added, rejected };
}

/** Mock of the ZIP download; the real app builds the ZIP in the worker and emails a link when large. */
export async function downloadZip(ids: string[]) {
  await delay(700);
  if (ids.length > MAX_ZIP) throw new StudioError("invalid", `Select up to ${MAX_ZIP} images per download.`);
  return { fileName: `weprint-images-${ids.length}.zip`, count: ids.length };
}

export async function resetStudioDemo() {
  await delay(100);
  resetDb();
}

const insp = (
  id: string,
  category: InspirationItem["category"],
  title: string,
  prompt: string,
  product: InspirationItem["settings"]["product"],
  paletteId: string,
  style: InspirationItem["settings"]["style"],
  aspect: { w: number; h: number },
  motif: number,
): InspirationItem => ({
  id,
  category,
  title,
  prompt,
  settings: { product, paletteId, style },
  sample: { seed: hash(id) % 100000, palette: palettes.find((p) => p.id === paletteId)!.colors, style: style ?? "auto", motif },
  aspect,
});

/** WePrint's own sample designs (not customers' work). */
const inspiration: InspirationItem[] = [
  insp("i1", "Business cards", "Clean coffee shop card", "Minimal business card for a coffee shop, single line-art cup, cream paper feel, lots of white space", "business-card", "harbor", "minimal", { w: 7, h: 4 }, 0),
  insp("i2", "Business cards", "Bold contractor card", "Bold business card for a roofing contractor, strong diagonal stripes, high contrast", "business-card", "citrus", "bold", { w: 7, h: 4 }, 2),
  insp("i3", "Business cards", "Elegant salon card", "Elegant business card for a hair salon, thin gold lines, soft gradient", "business-card", "pastel", "elegant", { w: 7, h: 4 }, 3),
  insp("i4", "Flyers", "Grand opening flyer", "Grand opening flyer, bursting shapes, confetti, space for a large headline at the top", "flyer", "sunset", "playful", { w: 4, h: 5 }, 1),
  insp("i5", "Flyers", "Farmers market flyer", "Farmers market flyer, hand-drawn vegetables, earthy colours, vintage poster look", "flyer", "forest", "vintage", { w: 4, h: 5 }, 4),
  insp("i6", "Flyers", "Yoga class flyer", "Calm yoga class flyer, soft circles, pastel tones, lots of breathing room", "flyer", "pastel", "minimal", { w: 4, h: 5 }, 0),
  insp("i7", "Signs", "Open house yard sign", "Real estate open house yard sign background, clean house outline, strong contrast for large text", "yard-sign", "ocean", "bold", { w: 4, h: 3 }, 2),
  insp("i8", "Signs", "Election yard sign", "Civic event yard sign, stars and stripes pattern, bold and readable from the street", "yard-sign", "berry", "bold", { w: 4, h: 3 }, 2),
  insp("i9", "T-shirts", "Retro run club tee", "Retro run club T-shirt badge, sun rays, 1970s colours, screen print texture", "tshirt", "sunset", "vintage", { w: 3, h: 4 }, 4),
  insp("i10", "T-shirts", "Family reunion tee", "Family reunion T-shirt graphic, tree with roots, friendly illustration style", "tshirt", "forest", "illustration", { w: 3, h: 4 }, 5),
  insp("i11", "Marketing", "Sale banner art", "Summer sale banner artwork, bright waves and sun, space for text on the left", "rigid-sign", "citrus", "playful", { w: 2, h: 3 }, 1),
  insp("i12", "Marketing", "Menu board art", "Cafe menu board background, chalkboard texture, small doodles in the corners", "rigid-sign", "mono", "illustration", { w: 2, h: 3 }, 3),
];

export async function listInspiration(category: string, q: string): Promise<InspirationItem[]> {
  await delay(200);
  const t = q.trim().toLowerCase();
  return inspiration.filter((i) => (category === "All" || i.category === category) && (!t || `${i.title} ${i.prompt}`.toLowerCase().includes(t)));
}

export const inspirationCategories = ["All", "Business cards", "Flyers", "Signs", "T-shirts", "Marketing"] as const;

/** Used by the print editor when a design starts from a sample. */
export function sampleImageFor(item: InspirationItem) {
  return makeImage({ ...defaultSettings(item.settings.product), prompt: item.prompt }, null, item.sample.seed, now(), { sample: item.sample });
}
