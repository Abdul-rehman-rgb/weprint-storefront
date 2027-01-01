/**
 * Brand kit from a website. Week 1: a fake reading of the URL, built from a hash of the domain.
 * Backend (weeks 14 to 15): fetch the public page on the server, pull the logo, colours and fonts,
 * and check the logo is large enough to print.
 */
import { defaultSettings, palettes } from "@/lib/studio";
import type { BrandKit, StudioImage, TextLayer } from "@/types/studio";
import { db, delay, hash, makeImage, now, save, uid } from "./mockDb";
import { StudioError } from "./studio";

const FONTS: TextLayer["fontFamily"][] = ["Bricolage Grotesque", "DM Sans", "Space Grotesk", "Georgia"];

/** Pixels a logo needs to print sharp, 2 inches wide at 300 DPI. */
export const LOGO_PRINT_PX = 600;

function parseSite(input: string) {
  const raw = input.trim();
  if (!raw) throw new StudioError("invalid", "Enter your website address.");
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new StudioError("invalid", "That doesn't look like a website address.");
  }
  if (!url.hostname.includes(".")) throw new StudioError("invalid", "That doesn't look like a website address.");
  if (/(login|signin|sign-in|account)/i.test(url.pathname)) throw new StudioError("invalid", "That page needs a sign-in. Use your public home page.");
  return url;
}

const titleCase = (s: string) => s.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export async function readWebsite(input: string): Promise<BrandKit> {
  const url = parseSite(input);
  await delay(1400);
  const host = url.hostname.replace(/^www\./, "");
  const h = hash(host);
  const name = titleCase(host.split(".")[0]);
  const colors = palettes[h % palettes.length].colors.slice(0, 4);
  const logo: StudioImage = {
    ...makeImage({ ...defaultSettings("canvas"), prompt: `Logo from ${host}` }, null, h % 100000, now()),
    source: "upload",
    name: `${host} logo.png`,
    width: 180 + (h % 3) * 60,
    height: 60 + (h % 3) * 20,
    transparent: true,
    sample: { seed: h % 100000, palette: colors, style: "minimal", motif: 5, text: name.slice(0, 12) },
  };
  db().images.unshift(logo);
  save();
  return {
    id: uid("brand"),
    name,
    website: url.origin,
    colors,
    fonts: { heading: FONTS[h % FONTS.length], body: FONTS[(h >> 3) % FONTS.length] },
    logo: { imageId: logo.id, widthPx: logo.width, heightPx: logo.height, vector: false },
    createdAt: now(),
  };
}

/** Mock of logo vectorising: the real one traces the logo to SVG so it prints at any size. */
export async function vectoriseLogo(kit: BrandKit): Promise<BrandKit> {
  await delay(1100);
  return { ...kit, logo: { ...kit.logo, vector: true } };
}

export async function saveBrandKit(kit: BrandKit): Promise<BrandKit> {
  await delay(250);
  const d = db();
  d.brandKits = [kit, ...(d.brandKits ?? []).filter((k) => k.id !== kit.id)];
  save();
  return kit;
}

export async function listBrandKits(): Promise<BrandKit[]> {
  await delay(150);
  return db().brandKits ?? [];
}

export async function deleteBrandKit(id: string) {
  await delay(200);
  const d = db();
  d.brandKits = (d.brandKits ?? []).filter((k) => k.id !== id);
  save();
}
