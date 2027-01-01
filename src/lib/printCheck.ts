/**
 * Live print check for the editor. Rules differ by supplier; these are sample rule sets until
 * each supplier's real file spec is confirmed. Backend (weeks 12 to 13): a licensed preflight
 * engine checks the exported PDF with the same rules before the order goes to the supplier.
 */
import { getStudioProduct } from "@/lib/studio";
import type { Design, PrintCheck, StudioImage } from "@/types/studio";

export type PrintRules = { id: string; label: string; minTextPt: number; dpiFactor: number; note: string };

export const printRuleSets: PrintRules[] = [
  { id: "standard", label: "Standard press", minTextPt: 6, dpiFactor: 1, note: "Sample rules" },
  { id: "premium", label: "Premium press", minTextPt: 7, dpiFactor: 1.2, note: "Sample rules, stricter" },
];

type Size = { w: number; h: number; pxPerIn: number; bleed: number; safe: number };

const round1 = (n: number) => Math.round(n * 10) / 10;
export const pxToPt = (px: number, pxPerIn: number) => (px / pxPerIn) * 72;

export function checkDesign(design: Design, images: StudioImage[], size: Size, rules: PrintRules): PrintCheck[] {
  const product = getStudioProduct(design.product);
  const out: PrintCheck[] = [];
  if (!product.printIn) return out;
  const minDpi = Math.round((product.dpi ?? 300) * rules.dpiFactor);
  const inner = size.bleed + size.safe;

  if (design.layers.length === 0) out.push({ id: "empty", level: "fail", title: "Nothing to print", detail: "Add an image or text first." });

  for (const l of design.layers) {
    const where = design.layers.some((x) => x.side === "back") ? ` (${l.side})` : "";
    if (l.kind === "image") {
      const img = images.find((i) => i.id === l.imageId);
      if (!img) continue;
      const dpi = Math.round(img.width / (l.width / size.pxPerIn));
      if (dpi < minDpi)
        out.push({
          id: `dpi-${l.id}`,
          level: dpi < minDpi / 2 ? "fail" : "warn",
          title: `Image may print blurry${where}`,
          detail: `${dpi} DPI at this size; this press needs ${minDpi}. Upscale it or make it smaller.`,
          fix: { kind: "upscale", imageId: img.id },
        });
      const nearEdge = l.rotation === 0 && (l.x < inner || l.y < inner || l.x + l.width > size.w - inner || l.y + l.height > size.h - inner);
      const reachesEdge = l.x <= 0.5 && l.y <= 0.5 && l.x + l.width >= size.w - 0.5 && l.y + l.height >= size.h - 0.5;
      const coversMost = l.width * l.height > size.w * size.h * 0.6;
      if (design.product !== "tshirt" && nearEdge && coversMost && !reachesEdge)
        out.push({ id: `bleed-${l.id}`, level: "warn", title: `Background stops short of the bleed${where}`, detail: "A thin white edge may show after trimming.", fix: { kind: "fill", layerId: l.id } });
    } else {
      const outside = l.x < inner || l.y < inner || l.x + l.width > size.w - inner || l.y + l.fontSize * 1.2 * l.text.split("\n").length > size.h - inner;
      if (outside)
        out.push({ id: `safe-${l.id}`, level: "fail", title: `Text outside the safe area${where}`, detail: `“${l.text.slice(0, 28)}” may be cut off when trimmed.`, fix: { kind: "moveInside", layerId: l.id } });
      const pt = pxToPt(l.fontSize, size.pxPerIn);
      if (pt < rules.minTextPt)
        out.push({
          id: `size-${l.id}`,
          level: "warn",
          title: `Text too small to read${where}`,
          detail: `“${l.text.slice(0, 28)}” is ${round1(pt)} pt; this press needs ${rules.minTextPt} pt or more.`,
          fix: { kind: "minSize", layerId: l.id, fontSize: Math.ceil((rules.minTextPt * size.pxPerIn) / 72) },
        });
    }
  }

  if (design.layers.some((l) => l.kind === "image"))
    out.push({ id: "cmyk", level: "info", title: "Colours converted to CMYK", detail: "Screens show RGB. Very bright blues, greens and pinks can print slightly duller." });

  const bad = out.filter((c) => c.level === "fail" || c.level === "warn").length;
  if (design.layers.length && !bad) out.unshift({ id: "ok", level: "pass", title: "Ready to print", detail: `Passes ${rules.label.toLowerCase()} checks: resolution, bleed, safe area and text size.` });
  return out;
}
