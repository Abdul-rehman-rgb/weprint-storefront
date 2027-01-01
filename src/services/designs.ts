/**
 * Print editor designs. Backend: /api/designs, canvas JSON in Postgres, previews in R2.
 */
import { getStudioProduct } from "@/lib/studio";
import type { BrandKit, Design, ImageLayer, Layer, LayerSplit, StudioImage, StudioProductId, TextLayer } from "@/types/studio";
import { db, delay, now, save, uid } from "./mockDb";
import { StudioError } from "./studio";

export const newLayerId = () => uid("ly");

/** Editor canvas in px for a product: long side 640, same shape as the print size. */
export function canvasSize(product: StudioProductId) {
  const p = getStudioProduct(product);
  const w = p.printIn?.w ?? 1;
  const h = p.printIn?.h ?? 1;
  const k = 640 / Math.max(w, h);
  return { w: Math.round(w * k), h: Math.round(h * k), pxPerIn: k, bleed: p.printIn ? 0.125 * k : 0, safe: p.printIn ? 0.25 * k : 0 };
}

/** Image layer for a product: full bleed on flat products, a centred print area on apparel. */
function placeImage(product: StudioProductId, img: StudioImage): ImageLayer {
  const c = canvasSize(product);
  if (product === "tshirt") {
    const k = Math.min((c.w * 0.8) / img.width, (c.h * 0.62) / img.height);
    const w = img.width * k;
    return { id: uid("ly"), kind: "image", imageId: img.id, x: (c.w - w) / 2, y: c.h * 0.08, width: w, height: img.height * k, rotation: 0, side: "front" };
  }
  const k = Math.max(c.w / img.width, c.h / img.height);
  const w = img.width * k;
  const h = img.height * k;
  return { id: uid("ly"), kind: "image", imageId: img.id, x: (c.w - w) / 2, y: (c.h - h) / 2, width: w, height: h, rotation: 0, side: "front" };
}

/** Headline sized for how far away the product is read: large on signs, small on cards. */
const headlineScale: Partial<Record<StudioProductId, number>> = { "business-card": 0.13, flyer: 0.07, "yard-sign": 0.12, "rigid-sign": 0.065, tshirt: 0.075 };

function headline(product: StudioProductId, text: string, kit?: BrandKit | null): TextLayer {
  const c = canvasSize(product);
  const inset = product === "tshirt" ? c.w * 0.1 : c.bleed + c.safe + 6;
  const fontSize = Math.round(Math.min(c.w, c.h) * (headlineScale[product] ?? 0.08) * (c.h > c.w ? c.w / c.h + 0.35 : 1));
  return {
    id: uid("ly"),
    kind: "text",
    side: "front",
    text,
    x: inset,
    y: product === "tshirt" ? c.h * 0.74 : inset,
    width: c.w - 2 * inset,
    rotation: 0,
    fontSize,
    fontFamily: kit?.fonts.heading ?? "Bricolage Grotesque",
    fill: kit?.colors.at(-1) ?? "#17334f",
    fontStyle: "bold",
  };
}

function findImage(imageId: string) {
  const img = db().images.find((i) => i.id === imageId);
  if (!img) throw new StudioError("not_found", "We couldn't find that image.");
  return img;
}

function addDesign(product: StudioProductId, layers: Layer[], name?: string): Design {
  const d: Design = { id: uid("dsn"), product, name: name ?? `${getStudioProduct(product).label} design`, layers, updatedAt: now(), status: "draft" };
  db().designs.unshift(d);
  save();
  return d;
}

export async function createDesign(product: StudioProductId, imageId?: string): Promise<Design> {
  await delay(200);
  return addDesign(product, imageId ? [placeImage(product, findImage(imageId))] : []);
}

/**
 * One design per product from the same image and headline, each laid out for that product's
 * shape, safe area and reading distance. Backend (weeks 14 to 15): layout rules per product family.
 */
export async function createDesignSet(imageId: string, products: StudioProductId[], text: string, kit?: BrandKit | null): Promise<Design[]> {
  await delay(900);
  if (!products.length) throw new StudioError("invalid", "Choose at least one product.");
  const img = findImage(imageId);
  const set = products.map((p) => addDesign(p, [placeImage(p, img), ...(text.trim() ? [headline(p, text.trim(), kit)] : [])], `${getStudioProduct(p).label} · matching set`));
  return set;
}

/**
 * Splits an uploaded image into background, logo and text layers. Week 1: a fixed sample split.
 * Backend (weeks 16 to 17): OCR for text, background removal, logo vectorising.
 */
export async function splitIntoLayers(imageId: string, product: StudioProductId): Promise<LayerSplit> {
  await delay(1600);
  const img = findImage(imageId);
  const c = canvasSize(product);
  const inset = c.bleed + c.safe + 6;
  const business = img.sample.text || (img.name ?? "Your business").replace(/\.[a-z]+$/i, "").slice(0, 24);
  const logo: StudioImage = {
    ...img,
    id: uid("img"),
    name: `${img.name ?? "Image"} · logo`,
    width: 600,
    height: 600,
    transparent: true,
    favorite: false,
    collectionIds: [],
    createdAt: now(),
    sample: { ...img.sample, motif: 5, text: undefined },
  };
  db().images.unshift(logo);
  const size = Math.min(c.w, c.h) * 0.32;
  const textColor = img.sample.palette.at(-1) ?? "#17334f";
  const layers: Layer[] = [
    placeImage(product, img),
    { id: uid("ly"), kind: "image", imageId: logo.id, side: "front", x: inset, y: inset, width: size, height: size, rotation: 0 },
    { id: uid("ly"), kind: "text", side: "front", text: business, x: inset, y: inset + size + 8, width: c.w - 2 * inset, rotation: 0, fontSize: Math.round(Math.min(c.w, c.h) * 0.1), fontFamily: "Bricolage Grotesque", fill: textColor, fontStyle: "bold" },
    { id: uid("ly"), kind: "text", side: "front", text: "(201) 555-0142", x: inset, y: c.h - inset - Math.round(Math.min(c.w, c.h) * 0.06) * 1.2 - 4, width: c.w - 2 * inset, rotation: 0, fontSize: Math.round(Math.min(c.w, c.h) * 0.06), fontFamily: "DM Sans", fill: textColor, fontStyle: "normal" },
  ];
  const design = addDesign(product, layers, `${img.name ?? "Upload"} · editable`);
  return { design, found: ["Background separated", "1 logo, traced to a vector", `2 text blocks: “${business}” and a phone number`] };
}

export async function getDesign(id: string): Promise<Design> {
  await delay(150);
  const d = db().designs.find((x) => x.id === id);
  if (!d) throw new StudioError("not_found", "We couldn't find that design.");
  return d;
}

export async function saveDesign(design: Design): Promise<Design> {
  await delay(120);
  const d = db();
  const next = { ...design, updatedAt: now() };
  d.designs = d.designs.map((x) => (x.id === design.id ? next : x));
  save();
  return next;
}

export async function listDesigns(): Promise<Design[]> {
  await delay(150);
  return db().designs;
}

/** Marks every image used in the design, so the Library's "used in an order" filter works. */
export async function markUsed(design: Design) {
  const ids = design.layers.flatMap((l) => (l.kind === "image" ? [l.imageId] : []));
  db().images.forEach((i) => ids.includes(i.id) && (i.usedInOrder = true));
  save();
}
