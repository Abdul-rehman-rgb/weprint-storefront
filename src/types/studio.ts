/**
 * Shared types for the AI Design Studio.
 * The mock services in src/services return exactly these shapes; the real API
 * (backend sprints) must return the same, so screens never change.
 */

export type StudioProductId = "business-card" | "flyer" | "yard-sign" | "tshirt" | "rigid-sign" | "canvas";

export type StudioProduct = {
  id: StudioProductId;
  label: string;
  /** slug of the matching catalog product, if any */
  catalogSlug?: string;
  /** finished print size in inches, bleed included */
  printIn?: { w: number; h: number };
  /** pixel size we ask the image model for (multiples of 32) */
  requestPx: { w: number; h: number };
  dpi?: number;
  /** extra note shown under the size, e.g. an upscale step */
  note?: string;
  defaultBackground: Background;
};

export type Quality = "very_low" | "low" | "medium" | "high";
export type Resolution = "2K" | "4K";
export type MagicPrompt = "auto" | "on" | "off";
export type Background = "auto" | "transparent" | "opaque";
export type Style = "auto" | "minimal" | "bold" | "vintage" | "playful" | "elegant" | "photo" | "illustration";
export type Layout = "list" | "grid" | "mosaic";

/** "product" = use the product's print size; "custom" = customSize */
export type Aspect = "product" | "1:1" | "4:5" | "5:4" | "3:4" | "4:3" | "2:3" | "3:2" | "9:16" | "16:9" | "1:2" | "2:1" | "custom";

export type GuidedPrompt = {
  business?: string;
  industry?: string;
  mood?: string;
  exactText?: string;
};

export type GenerateSettings = {
  product: StudioProductId;
  prompt: string;
  guided?: GuidedPrompt;
  style: Style;
  /** null = no palette */
  paletteId: string | null;
  customPalette: string[];
  /** ids of library images used as references (max 5) */
  references: string[];
  aspect: Aspect;
  customSize?: { w: number; h: number };
  resolution: Resolution;
  numImages: number | "auto";
  quality: Quality;
  magicPrompt: MagicPrompt;
  background: Background;
  /** null = random */
  seed: number | null;
  collectionId: string | null;
};

export type JobType = "generate" | "edit" | "remix" | "upscale" | "reframe" | "remove_bg";
export type JobStatus = "queued" | "running" | "done" | "failed";

export type Generation = {
  id: string;
  type: JobType;
  createdAt: string;
  /** when the mock job finishes; the real API reports status instead */
  readyAt: string;
  status: JobStatus;
  prompt: string;
  settings: GenerateSettings;
  /** image this job started from (edit, remix, upscale, reframe, remove background) */
  sourceImageId?: string;
  imageIds: string[];
  costCredits: number;
  error?: string;
};

/** Drawing instructions for the sample images used until the real API is connected. */
export type SampleSpec = {
  seed: number;
  palette: string[];
  style: Style;
  motif: number;
  text?: string;
};

export type StudioImage = {
  id: string;
  source: "ai" | "upload";
  generationId: string | null;
  createdAt: string;
  prompt: string;
  /** file name, for uploads */
  name?: string;
  mime: "image/png" | "image/jpeg" | "image/webp";
  width: number;
  height: number;
  product: StudioProductId;
  aspect: Aspect;
  quality: Quality;
  resolution: Resolution;
  transparent: boolean;
  favorite: boolean;
  collectionIds: string[];
  usedInOrder: boolean;
  seed: number;
  sample: SampleSpec;
};

export type Collection = { id: string; name: string; updatedAt: string };

export type LibraryTab = "generations" | "uploads" | "favorites" | "collections";
export type SortOrder = "newest" | "oldest" | "name" | "updated";

export type LibraryFilters = {
  tab: LibraryTab;
  q: string;
  product?: StudioProductId | "all";
  aspect?: Aspect | "all";
  quality?: Quality | "all";
  resolution?: Resolution | "all";
  transparent?: "all" | "yes" | "no";
  usedInOrder?: "all" | "yes" | "no";
  fileType?: "all" | "image/png" | "image/jpeg" | "image/webp";
  from?: string;
  to?: string;
  collectionId?: string;
  sort: SortOrder;
};

export type LayerBase = { id: string; x: number; y: number; rotation: number; side: "front" | "back" };
export type ImageLayer = LayerBase & { kind: "image"; imageId: string; width: number; height: number };
export type TextLayer = LayerBase & {
  kind: "text";
  text: string;
  fontSize: number;
  fontFamily: "DM Sans" | "Bricolage Grotesque" | "Space Grotesk" | "Georgia";
  fill: string;
  fontStyle: "normal" | "bold" | "italic";
  width: number;
};
export type Layer = ImageLayer | TextLayer;

export type Design = {
  id: string;
  product: StudioProductId;
  name: string;
  layers: Layer[];
  updatedAt: string;
  status: "draft" | "approved";
};

export type InspirationItem = {
  id: string;
  category: "Business cards" | "Flyers" | "Signs" | "T-shirts" | "Marketing";
  title: string;
  prompt: string;
  settings: Partial<GenerateSettings>;
  sample: SampleSpec;
  aspect: { w: number; h: number };
};

export type Quota = { usedToday: number; dailyLimit: number; credits: number };

export type DescribeResult = { prompt: string; tags: string[] };

export type AiUsageRow = {
  customer: string;
  email: string;
  images: number;
  credits: number;
  costUsd: number;
  lastUsed: string;
  blocked: number;
};

export type AiUsageSummary = {
  today: { images: number; costUsd: number; failed: number; blocked: number };
  month: { images: number; costUsd: number };
  byDay: { day: string; images: number; costUsd: number }[];
  byType: { type: JobType; count: number }[];
  customers: AiUsageRow[];
};

/** Brand kit read from a customer's public website. Backend: weeks 14 to 15. */
export type BrandKit = {
  id: string;
  name: string;
  website: string;
  colors: string[];
  fonts: { heading: TextLayer["fontFamily"]; body: TextLayer["fontFamily"] };
  logo: { imageId: string; widthPx: number; heightPx: number; vector: boolean };
  createdAt: string;
};

export type PrintCheckLevel = "fail" | "warn" | "info" | "pass";
export type PrintCheckFix =
  | { kind: "fill"; layerId: string }
  | { kind: "moveInside"; layerId: string }
  | { kind: "minSize"; layerId: string; fontSize: number }
  | { kind: "upscale"; imageId: string };
export type PrintCheck = { id: string; level: PrintCheckLevel; title: string; detail: string; fix?: PrintCheckFix };

/** Result of splitting an uploaded image into editable parts. Backend: weeks 16 to 17. */
export type LayerSplit = { design: Design; found: string[] };
