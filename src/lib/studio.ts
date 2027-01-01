import type { Aspect, GenerateSettings, Quality, Resolution, Style, StudioProduct, StudioProductId } from "@/types/studio";

/**
 * Print sizes: finished size + 0.125 in bleed, at the DPI the vendor needs,
 * rounded up to multiples of 32 px (the image model's rule). To confirm with the vendor.
 */
export const studioProducts: StudioProduct[] = [
  {
    id: "business-card",
    label: "Business card",
    catalogSlug: "business-cards",
    printIn: { w: 3.75, h: 2.25 },
    dpi: 300,
    requestPx: { w: 1152, h: 704 },
    defaultBackground: "auto",
  },
  {
    id: "flyer",
    label: "Flyer",
    catalogSlug: "flyers",
    printIn: { w: 8.75, h: 11.25 },
    dpi: 300,
    requestPx: { w: 2656, h: 3392 },
    defaultBackground: "auto",
  },
  {
    id: "yard-sign",
    label: "Yard sign",
    catalogSlug: "yard-signs",
    printIn: { w: 24, h: 18 },
    dpi: 150,
    requestPx: { w: 3616, h: 2720 },
    defaultBackground: "auto",
  },
  {
    id: "tshirt",
    label: "T-shirt",
    catalogSlug: "heavyweight-cotton-tee",
    printIn: { w: 12, h: 16 },
    dpi: 300,
    requestPx: { w: 3072, h: 4096 },
    note: "Upscaled 2x after generation",
    defaultBackground: "transparent",
  },
  {
    id: "rigid-sign",
    label: "Rigid sign",
    catalogSlug: "rigid-signs",
    printIn: { w: 24, h: 36 },
    dpi: 100,
    requestPx: { w: 2400, h: 3616 },
    defaultBackground: "auto",
  },
  { id: "canvas", label: "Free canvas", requestPx: { w: 1024, h: 1024 }, defaultBackground: "auto" },
];

export const getStudioProduct = (id: string | null | undefined) => studioProducts.find((p) => p.id === id) ?? studioProducts[0];
export const studioProductForSlug = (slug: string) => studioProducts.find((p) => p.catalogSlug === slug);

export const styles: { id: Style; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "minimal", label: "Minimal" },
  { id: "bold", label: "Bold" },
  { id: "vintage", label: "Vintage" },
  { id: "playful", label: "Playful" },
  { id: "elegant", label: "Elegant" },
  { id: "photo", label: "Photo" },
  { id: "illustration", label: "Illustration" },
];

export const palettes: { id: string; label: string; colors: string[] }[] = [
  { id: "harbor", label: "Harbor", colors: ["#17334f", "#ee573f", "#f7f0e4", "#f1c95e"] },
  { id: "citrus", label: "Citrus", colors: ["#f59e0b", "#84cc16", "#fef3c7", "#1f2937"] },
  { id: "forest", label: "Forest", colors: ["#14532d", "#4d7c0f", "#ecfccb", "#a16207"] },
  { id: "berry", label: "Berry", colors: ["#d71950", "#7c3aed", "#fdf2f8", "#1e1b4b"] },
  { id: "ocean", label: "Ocean", colors: ["#0e7490", "#38bdf8", "#ecfeff", "#0c4a6e"] },
  { id: "mono", label: "Mono", colors: ["#111827", "#6b7280", "#f9fafb", "#d1d5db"] },
  { id: "sunset", label: "Sunset", colors: ["#ea580c", "#db2777", "#fff7ed", "#7c2d12"] },
  { id: "pastel", label: "Pastel", colors: ["#a5b4fc", "#fbcfe8", "#fefce8", "#86efac"] },
];

export const aspects: { id: Aspect; label: string; ratio?: [number, number] }[] = [
  { id: "product", label: "Product size" },
  { id: "1:1", label: "1:1", ratio: [1, 1] },
  { id: "4:5", label: "4:5", ratio: [4, 5] },
  { id: "5:4", label: "5:4", ratio: [5, 4] },
  { id: "3:4", label: "3:4", ratio: [3, 4] },
  { id: "4:3", label: "4:3", ratio: [4, 3] },
  { id: "2:3", label: "2:3", ratio: [2, 3] },
  { id: "3:2", label: "3:2", ratio: [3, 2] },
  { id: "9:16", label: "9:16", ratio: [9, 16] },
  { id: "16:9", label: "16:9", ratio: [16, 9] },
  { id: "1:2", label: "1:2", ratio: [1, 2] },
  { id: "2:1", label: "2:1", ratio: [2, 1] },
  { id: "custom", label: "Custom" },
];

export const qualities: { id: Quality; label: string }[] = [
  { id: "very_low", label: "Draft" },
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];

/**
 * Credits per image at 2K (1 credit = 1 US cent), from Ideogram's published prices:
 * very low $0.008, low $0.03, medium $0.06, high $0.10. 4K costs double.
 * Mock estimate only: the real price comes from the API's dry_run quote.
 */
const creditsPerImage: Record<Quality, number> = { very_low: 1, low: 3, medium: 6, high: 10 };
/** High quality with reference images is $0.22; other qualities use the same ratio (estimate). */
const referenceFactor = 2.2;

export const DEFAULT_IMAGES = 4;
export const imageCount = (n: GenerateSettings["numImages"]) => (n === "auto" ? DEFAULT_IMAGES : n);

export function creditsFor(quality: Quality, resolution: Resolution, count: number, withReferences = false) {
  const per = creditsPerImage[quality] * (resolution === "4K" ? 2 : 1) * (withReferences ? referenceFactor : 1);
  return Math.ceil(per * count);
}

export function estimateCredits(s: GenerateSettings) {
  return creditsFor(s.quality, s.resolution, imageCount(s.numImages), s.references.length > 0);
}

const round32 = (n: number) => Math.max(256, Math.min(8192, Math.round(n / 32) * 32));
const MAX_AREA = 4096 * 4096;

/** Pixel size we would request for these settings. */
export function requestSize(s: Pick<GenerateSettings, "product" | "aspect" | "customSize" | "resolution">): { w: number; h: number } {
  const product = getStudioProduct(s.product);
  let w: number;
  let h: number;
  if (s.aspect === "product") ({ w, h } = product.requestPx);
  else if (s.aspect === "custom") ({ w, h } = s.customSize ?? { w: 1024, h: 1024 });
  else {
    const [rw, rh] = aspects.find((a) => a.id === s.aspect)!.ratio!;
    const long = s.resolution === "4K" ? 4096 : 2048;
    w = rw >= rh ? long : (long * rw) / rh;
    h = rh >= rw ? long : (long * rh) / rw;
  }
  w = round32(w);
  h = round32(h);
  if (w * h > MAX_AREA) {
    const k = Math.sqrt(MAX_AREA / (w * h));
    w = Math.floor((w * k) / 32) * 32;
    h = Math.floor((h * k) / 32) * 32;
  }
  return { w, h };
}

/** Billing tier of a pixel size: up to 1024² is 1K, up to 2048² is 2K, larger is 4K. */
export function tierFor(size: { w: number; h: number }): "1K" | "2K" | "4K" {
  const area = size.w * size.h;
  return area <= 1024 * 1024 ? "1K" : area <= 2048 * 2048 ? "2K" : "4K";
}

export function defaultSettings(product: StudioProductId = "business-card"): GenerateSettings {
  const p = getStudioProduct(product);
  return {
    product: p.id,
    prompt: "",
    style: "auto",
    paletteId: null,
    customPalette: [],
    references: [],
    aspect: "product",
    resolution: p.requestPx.w * p.requestPx.h > 2048 * 2048 ? "4K" : "2K",
    numImages: "auto",
    quality: "low",
    magicPrompt: "auto",
    background: p.defaultBackground,
    seed: null,
    collectionId: null,
  };
}

export const PROMPT_LIMIT = 2000;
export const MAX_REFERENCES = 5;
export const MAX_SEED = 2147483647;

export const qualityLabel = (q: Quality) => qualities.find((x) => x.id === q)?.label ?? q;
export const aspectLabel = (a: Aspect) => aspects.find((x) => x.id === a)?.label ?? a;
