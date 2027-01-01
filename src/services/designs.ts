/**
 * Print editor designs. Backend: /api/designs, canvas JSON in Postgres, previews in R2.
 */
import { getStudioProduct } from "@/lib/studio";
import type { Design, Layer, StudioProductId } from "@/types/studio";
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

export async function createDesign(product: StudioProductId, imageId?: string): Promise<Design> {
  await delay(200);
  const c = canvasSize(product);
  const layers: Layer[] = [];
  if (imageId) {
    const img = db().images.find((i) => i.id === imageId);
    if (!img) throw new StudioError("not_found", "We couldn't find that image.");
    // cover the canvas, keeping the image's shape
    const k = Math.max(c.w / img.width, c.h / img.height);
    const w = img.width * k;
    const h = img.height * k;
    layers.push({ id: uid("ly"), kind: "image", imageId, x: (c.w - w) / 2, y: (c.h - h) / 2, width: w, height: h, rotation: 0, side: "front" });
  }
  const d: Design = { id: uid("dsn"), product, name: `${getStudioProduct(product).label} design`, layers, updatedAt: now(), status: "draft" };
  db().designs.unshift(d);
  save();
  return d;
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
