export type ArtKind =
  | "card"
  | "letterhead"
  | "envelope"
  | "flyer"
  | "brochure"
  | "banner"
  | "standee"
  | "yardsign"
  | "rigid"
  | "tablecover"
  | "tee"
  | "hoodie"
  | "polo"
  | "beanie"
  | "cap"
  | "tumbler"
  | "mug"
  | "tote"
  | "pen"
  | "notebook"
  | "lanyard";

export type CategorySlug =
  | "business-cards-stationery"
  | "signs-banners-displays"
  | "custom-apparel-uniforms"
  | "promotional-products";

export type Category = {
  slug: CategorySlug;
  name: string;
  short: string;
  description: string;
  fulfilment: string;
  tone: string; // background tint for art
  art: ArtKind;
};

export const categories: Category[] = [
  {
    slug: "business-cards-stationery",
    name: "Business Cards & Stationery",
    short: "Cards & stationery",
    description:
      "Cards, letterhead, envelopes, flyers and brochures, printed on trade stocks and shipped from production.",
    fulfilment: "Configure online, upload artwork, checkout.",
    tone: "#e9ddca",
    art: "card",
  },
  {
    slug: "signs-banners-displays",
    name: "Signs, Banners & Displays",
    short: "Signs & banners",
    description:
      "Vinyl banners, retractable stands, yard signs and rigid signage for storefronts, events and job sites.",
    fulfilment: "Configure online, upload artwork, checkout.",
    tone: "#d9e2ea",
    art: "standee",
  },
  {
    slug: "custom-apparel-uniforms",
    name: "Custom Apparel & Uniforms",
    short: "Apparel",
    description:
      "Tees, hoodies, polos and headwear in your colors, screen printed or embroidered for teams and staff.",
    fulfilment: "Choose sizes and decoration, upload your logo, checkout.",
    tone: "#f3dcd4",
    art: "tee",
  },
  {
    slug: "promotional-products",
    name: "Promotional Products",
    short: "Promo products",
    description:
      "Drinkware, bags, pens and desk items with your logo, sourced from vetted suppliers for each project.",
    fulfilment: "Request a quote. We confirm pricing and in-hands date.",
    tone: "#f5e6bd",
    art: "tumbler",
  },
];

export type Choice = { id: string; label: string; detail?: string; factor?: number; add?: number };
export type OptionGroup = { id: string; label: string; choices: Choice[] };

type Base = {
  slug: string;
  name: string;
  category: CategorySlug;
  art: ArtKind;
  summary: string;
  description: string;
  specs: [string, string][];
  badge?: string;
};

export type PrintProduct = Base & {
  kind: "print";
  quantities: number[];
  /** price for each quantity at factor 1 */
  basePrices: number[];
  options: OptionGroup[];
  artworkSize: { w: number; h: number; unit: "in" };
};

export type ApparelProduct = Base & {
  kind: "apparel";
  colors: { id: string; label: string; hex: string }[];
  sizes: string[];
  plusSizes: string[];
  /** blank price per piece by quantity tier */
  tiers: { min: number; price: number }[];
  minimum: number;
};

export type QuoteProduct = Base & {
  kind: "quote";
  minimum: number;
  typicalRange: string;
  imprint: string[];
  colors: string[];
};

export type Product = PrintProduct | ApparelProduct | QuoteProduct;

const turnaround: OptionGroup = {
  id: "turnaround",
  label: "Production time",
  choices: [
    { id: "standard", label: "Standard", detail: "5 business days", factor: 1 },
    { id: "express", label: "Express", detail: "3 business days", factor: 1.25 },
    { id: "rush", label: "Rush", detail: "Next business day", factor: 1.6 },
  ],
};

export const products: Product[] = [
  // ——— Business cards & stationery
  {
    kind: "print",
    slug: "business-cards",
    name: "Business Cards",
    category: "business-cards-stationery",
    art: "card",
    badge: "Most ordered",
    summary: "Standard 3.5 × 2 in cards on 14pt to 32pt stocks.",
    description:
      "The card most teams reorder. Full-color printing on one or both sides, with matte, gloss or uncoated finishes and an optional silk laminate for a heavier hand.",
    quantities: [100, 250, 500, 1000, 2500],
    basePrices: [24, 32, 39, 54, 108],
    artworkSize: { w: 3.5, h: 2, unit: "in" },
    options: [
      {
        id: "stock",
        label: "Paper stock",
        choices: [
          { id: "14pt-gloss", label: "14pt Gloss", detail: "Bright, reflective", factor: 1 },
          { id: "16pt-matte", label: "16pt Matte", detail: "Smooth, no glare", factor: 1.12 },
          { id: "14pt-uncoated", label: "14pt Uncoated", detail: "Writable, natural", factor: 1.08 },
          { id: "32pt-silk", label: "32pt Silk", detail: "Thick, soft-touch", factor: 1.9 },
        ],
      },
      {
        id: "sides",
        label: "Printed sides",
        choices: [
          { id: "4-0", label: "Front only", detail: "Full color", factor: 1 },
          { id: "4-4", label: "Front and back", detail: "Full color both sides", factor: 1.18 },
        ],
      },
      {
        id: "corners",
        label: "Corners",
        choices: [
          { id: "square", label: "Square", factor: 1 },
          { id: "rounded", label: "Rounded 1/8 in", add: 12 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Finished size", "3.5 × 2 in"],
      ["Bleed", "0.125 in each side"],
      ["Color", "CMYK, full color"],
      ["File types", "PDF, AI, high-res PNG or JPG"],
    ],
  },
  {
    kind: "print",
    slug: "letterhead",
    name: "Letterhead",
    category: "business-cards-stationery",
    art: "letterhead",
    summary: "8.5 × 11 in on 70lb text, laser and inkjet safe.",
    description:
      "Company letterhead on an uncoated text stock that runs cleanly through office printers. Pair it with matching envelopes and cards for a coordinated set.",
    quantities: [250, 500, 1000, 2500],
    basePrices: [68, 96, 142, 289],
    artworkSize: { w: 8.5, h: 11, unit: "in" },
    options: [
      {
        id: "stock",
        label: "Paper stock",
        choices: [
          { id: "70lb-text", label: "70lb Uncoated Text", detail: "Office-printer safe", factor: 1 },
          { id: "24lb-linen", label: "24lb Linen", detail: "Textured, classic", factor: 1.2 },
        ],
      },
      {
        id: "sides",
        label: "Printed sides",
        choices: [
          { id: "4-0", label: "Front only", factor: 1 },
          { id: "4-4", label: "Front and back", factor: 1.22 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Finished size", "8.5 × 11 in"],
      ["Bleed", "0.125 in each side"],
      ["Office use", "Tested for laser and inkjet"],
      ["File types", "PDF preferred"],
    ],
  },
  {
    kind: "print",
    slug: "envelopes",
    name: "#10 Envelopes",
    category: "business-cards-stationery",
    art: "envelope",
    summary: "Standard business envelopes, printed return address and logo.",
    description:
      "Business-size envelopes with your return address and logo. Choose a regular or window envelope to match your invoices and mail-outs.",
    quantities: [250, 500, 1000, 2500],
    basePrices: [84, 118, 176, 352],
    artworkSize: { w: 9.5, h: 4.125, unit: "in" },
    options: [
      {
        id: "style",
        label: "Style",
        choices: [
          { id: "regular", label: "Regular", factor: 1 },
          { id: "window", label: "Left window", detail: "For invoices", factor: 1.1 },
        ],
      },
      {
        id: "color",
        label: "Ink",
        choices: [
          { id: "1-color", label: "One color", detail: "Logo and address", factor: 1 },
          { id: "full-color", label: "Full color", factor: 1.28 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Size", "4.125 × 9.5 in (#10)"],
      ["Paper", "24lb white wove"],
      ["Print area", "Upper left and back flap"],
      ["File types", "PDF, AI"],
    ],
  },
  {
    kind: "print",
    slug: "flyers",
    name: "Flyers",
    category: "business-cards-stationery",
    art: "flyer",
    summary: "Full-color flyers from 4 × 6 to 8.5 × 11 in.",
    description:
      "Event handouts, menus and leave-behinds. Printed on gloss or matte text and cover stocks with sharp, saturated color.",
    quantities: [100, 250, 500, 1000, 2500, 5000],
    basePrices: [42, 58, 79, 118, 214, 368],
    artworkSize: { w: 8.5, h: 11, unit: "in" },
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "4x6", label: "4 × 6 in", factor: 0.62 },
          { id: "5.5x8.5", label: "5.5 × 8.5 in", factor: 0.8 },
          { id: "8.5x11", label: "8.5 × 11 in", factor: 1 },
        ],
      },
      {
        id: "stock",
        label: "Paper stock",
        choices: [
          { id: "100lb-gloss-text", label: "100lb Gloss Text", factor: 1 },
          { id: "100lb-matte-text", label: "100lb Matte Text", factor: 1 },
          { id: "14pt-cover", label: "14pt Gloss Cover", detail: "Card weight", factor: 1.35 },
        ],
      },
      {
        id: "sides",
        label: "Printed sides",
        choices: [
          { id: "4-0", label: "Front only", factor: 1 },
          { id: "4-4", label: "Front and back", factor: 1.2 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Sizes", "4 × 6, 5.5 × 8.5, 8.5 × 11 in"],
      ["Bleed", "0.125 in each side"],
      ["Color", "CMYK, full color"],
      ["File types", "PDF, AI, high-res PNG or JPG"],
    ],
  },
  {
    kind: "print",
    slug: "tri-fold-brochures",
    name: "Tri-fold Brochures",
    category: "business-cards-stationery",
    art: "brochure",
    summary: "8.5 × 11 in, folded to fit a #10 envelope or rack.",
    description:
      "Six panels to tell the whole story: services, pricing, a map or a menu. Scored and folded on 100lb text so they lie flat in a rack.",
    quantities: [100, 250, 500, 1000, 2500],
    basePrices: [96, 132, 178, 254, 486],
    artworkSize: { w: 11, h: 8.5, unit: "in" },
    options: [
      {
        id: "stock",
        label: "Paper stock",
        choices: [
          { id: "100lb-gloss-text", label: "100lb Gloss Text", factor: 1 },
          { id: "100lb-matte-text", label: "100lb Matte Text", factor: 1 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Flat size", "11 × 8.5 in"],
      ["Folded size", "3.67 × 8.5 in"],
      ["Fold", "Letter (tri-fold)"],
      ["File types", "PDF with fold marks"],
    ],
  },

  // ——— Signs, banners & displays
  {
    kind: "print",
    slug: "vinyl-banners",
    name: "Vinyl Banners",
    category: "signs-banners-displays",
    art: "banner",
    badge: "Outdoor rated",
    summary: "13oz vinyl, hemmed and grommeted, indoor or outdoor.",
    description:
      "Weather-resistant banners for storefronts, grand openings and fences. Hemmed edges with brass grommets every two feet, or pole pockets for hanging hardware.",
    quantities: [1, 2, 5, 10],
    basePrices: [69, 128, 295, 548],
    artworkSize: { w: 72, h: 36, unit: "in" },
    options: [
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "2x4", label: "2 × 4 ft", factor: 0.55 },
          { id: "3x6", label: "3 × 6 ft", factor: 1 },
          { id: "4x8", label: "4 × 8 ft", factor: 1.6 },
        ],
      },
      {
        id: "finishing",
        label: "Finishing",
        choices: [
          { id: "hem-grommet", label: "Hem and grommets", detail: "Every 2 ft", factor: 1 },
          { id: "pole-pocket", label: "Pole pockets", detail: "Top and bottom", factor: 1.1 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Material", "13oz scrim vinyl, matte"],
      ["Use", "Indoor and outdoor"],
      ["Resolution", "150 dpi at full size"],
      ["File types", "PDF, AI, high-res PNG or JPG"],
    ],
  },
  {
    kind: "print",
    slug: "retractable-banner-stand",
    name: "Retractable Banner Stand",
    category: "signs-banners-displays",
    art: "standee",
    summary: "33 × 81 in graphic with stand and carry bag.",
    description:
      "Sets up in under a minute and packs into its own bag. The go-to display for trade show booths, lobbies and check-in tables.",
    quantities: [1, 2, 5],
    basePrices: [189, 359, 849],
    artworkSize: { w: 33, h: 81, unit: "in" },
    options: [
      {
        id: "stand",
        label: "Stand",
        choices: [
          { id: "economy", label: "Economy", detail: "Lightweight, events", factor: 1 },
          { id: "premium", label: "Premium", detail: "Wide base, daily use", factor: 1.35 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Graphic", "33 × 81 in, 13oz smooth vinyl"],
      ["Includes", "Stand, pole, padded carry bag"],
      ["Visible area", "33 × 78 in"],
      ["File types", "PDF, AI"],
    ],
  },
  {
    kind: "print",
    slug: "yard-signs",
    name: "Yard Signs",
    category: "signs-banners-displays",
    art: "yardsign",
    summary: "18 × 24 in corrugated plastic, with or without stakes.",
    description:
      "Lightweight and weatherproof signs for open houses, job sites and campaigns. Add H-stakes to have them ready to place.",
    quantities: [10, 25, 50, 100],
    basePrices: [118, 236, 398, 712],
    artworkSize: { w: 24, h: 18, unit: "in" },
    options: [
      {
        id: "sides",
        label: "Printed sides",
        choices: [
          { id: "1", label: "One side", factor: 1 },
          { id: "2", label: "Two sides", factor: 1.25 },
        ],
      },
      {
        id: "stakes",
        label: "Hardware",
        choices: [
          { id: "none", label: "Sign only", factor: 1 },
          { id: "h-stakes", label: "Add H-stakes", detail: "One per sign", factor: 1.18 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Size", "18 × 24 in"],
      ["Material", "4mm corrugated plastic"],
      ["Flutes", "Vertical, for stakes"],
      ["File types", "PDF, AI, high-res PNG or JPG"],
    ],
  },
  {
    kind: "print",
    slug: "rigid-signs",
    name: "Rigid Signs",
    category: "signs-banners-displays",
    art: "rigid",
    summary: "Foam board or aluminum composite for walls and easels.",
    description:
      "Clean, flat signage for reception areas, menus and wayfinding. Foam board for indoor easels, aluminum composite for long-term outdoor use.",
    quantities: [1, 2, 5, 10],
    basePrices: [48, 88, 205, 380],
    artworkSize: { w: 24, h: 36, unit: "in" },
    options: [
      {
        id: "material",
        label: "Material",
        choices: [
          { id: "foam", label: "5mm Foam board", detail: "Indoor", factor: 1 },
          { id: "acm", label: "3mm Aluminum composite", detail: "Indoor and outdoor", factor: 1.9 },
        ],
      },
      {
        id: "size",
        label: "Size",
        choices: [
          { id: "18x24", label: "18 × 24 in", factor: 0.72 },
          { id: "24x36", label: "24 × 36 in", factor: 1 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Sizes", "18 × 24, 24 × 36 in"],
      ["Print", "Direct UV, full color"],
      ["Mounting", "Easel back available on request"],
      ["File types", "PDF, AI"],
    ],
  },
  {
    kind: "print",
    slug: "table-covers",
    name: "Fitted Table Covers",
    category: "signs-banners-displays",
    art: "tablecover",
    summary: "Fits 6 ft or 8 ft tables, full-color front panel.",
    description:
      "A finished look for vendor tables and registration desks. Machine-washable polyester with a dye-sublimated front panel.",
    quantities: [1, 2, 5],
    basePrices: [159, 298, 699],
    artworkSize: { w: 72, h: 30, unit: "in" },
    options: [
      {
        id: "size",
        label: "Table size",
        choices: [
          { id: "6ft", label: "6 ft table", factor: 1 },
          { id: "8ft", label: "8 ft table", factor: 1.14 },
        ],
      },
      turnaround,
    ],
    specs: [
      ["Fabric", "Polyester, wrinkle resistant"],
      ["Print", "Dye-sublimation, front panel"],
      ["Care", "Machine washable"],
      ["File types", "PDF, AI"],
    ],
  },

  // ——— Apparel
  {
    kind: "apparel",
    slug: "heavyweight-cotton-tee",
    name: "Heavyweight Cotton Tee",
    category: "custom-apparel-uniforms",
    art: "tee",
    badge: "Team favorite",
    summary: "5.3oz cotton crew neck, unisex fit.",
    description:
      "A durable everyday tee that holds a print well wash after wash. Unisex sizing from S to 3XL.",
    colors: [
      { id: "white", label: "White", hex: "#f8f6f1" },
      { id: "black", label: "Black", hex: "#1f2124" },
      { id: "navy", label: "Navy", hex: "#1d2f4a" },
      { id: "heather", label: "Sport Grey", hex: "#a7a9ab" },
      { id: "red", label: "Red", hex: "#b62d2b" },
      { id: "forest", label: "Forest", hex: "#2e4a37" },
    ],
    sizes: ["S", "M", "L", "XL"],
    plusSizes: ["2XL", "3XL"],
    tiers: [
      { min: 12, price: 6.4 },
      { min: 24, price: 5.6 },
      { min: 48, price: 4.9 },
      { min: 144, price: 4.3 },
    ],
    minimum: 12,
    specs: [
      ["Fabric", "100% cotton, 5.3oz"],
      ["Fit", "Unisex, classic"],
      ["Sizes", "S to 3XL"],
      ["Minimum", "12 pieces"],
    ],
  },
  {
    kind: "apparel",
    slug: "pullover-hoodie",
    name: "Pullover Hoodie",
    category: "custom-apparel-uniforms",
    art: "hoodie",
    summary: "8oz fleece with front pouch pocket.",
    description:
      "A warm midweight hoodie for crews, staff and supporters. Prints cleanly on the chest and back; embroidery recommended for small logos.",
    colors: [
      { id: "black", label: "Black", hex: "#1f2124" },
      { id: "navy", label: "Navy", hex: "#1d2f4a" },
      { id: "heather", label: "Sport Grey", hex: "#a7a9ab" },
      { id: "maroon", label: "Maroon", hex: "#5b2131" },
    ],
    sizes: ["S", "M", "L", "XL"],
    plusSizes: ["2XL", "3XL"],
    tiers: [
      { min: 12, price: 19.8 },
      { min: 24, price: 18.2 },
      { min: 48, price: 16.9 },
      { min: 144, price: 15.4 },
    ],
    minimum: 12,
    specs: [
      ["Fabric", "50/50 cotton-poly fleece, 8oz"],
      ["Features", "Lined hood, front pouch"],
      ["Sizes", "S to 3XL"],
      ["Minimum", "12 pieces"],
    ],
  },
  {
    kind: "apparel",
    slug: "performance-polo",
    name: "Performance Polo",
    category: "custom-apparel-uniforms",
    art: "polo",
    summary: "Moisture-wicking knit for front-of-house staff.",
    description:
      "A clean, professional polo that stays sharp through a full shift. Best finished with an embroidered left-chest logo.",
    colors: [
      { id: "white", label: "White", hex: "#f8f6f1" },
      { id: "black", label: "Black", hex: "#1f2124" },
      { id: "navy", label: "Navy", hex: "#1d2f4a" },
      { id: "steel", label: "Steel Grey", hex: "#6c7177" },
    ],
    sizes: ["S", "M", "L", "XL"],
    plusSizes: ["2XL", "3XL"],
    tiers: [
      { min: 12, price: 17.5 },
      { min: 24, price: 16.2 },
      { min: 48, price: 14.9 },
      { min: 144, price: 13.6 },
    ],
    minimum: 12,
    specs: [
      ["Fabric", "100% polyester pique"],
      ["Features", "Moisture wicking, snag resistant"],
      ["Sizes", "S to 3XL"],
      ["Minimum", "12 pieces"],
    ],
  },
  {
    kind: "apparel",
    slug: "structured-cap",
    name: "Structured Cap",
    category: "custom-apparel-uniforms",
    art: "cap",
    summary: "Six-panel cap with adjustable strap.",
    description:
      "A structured six-panel cap with a curved bill. Front embroidery gives a raised, lasting finish.",
    colors: [
      { id: "black", label: "Black", hex: "#1f2124" },
      { id: "navy", label: "Navy", hex: "#1d2f4a" },
      { id: "khaki", label: "Khaki", hex: "#c2b28f" },
    ],
    sizes: ["One size"],
    plusSizes: [],
    tiers: [
      { min: 12, price: 9.8 },
      { min: 24, price: 8.9 },
      { min: 48, price: 8.1 },
      { min: 144, price: 7.4 },
    ],
    minimum: 12,
    specs: [
      ["Fabric", "Cotton twill"],
      ["Closure", "Adjustable strap"],
      ["Decoration", "Front embroidery"],
      ["Minimum", "12 pieces"],
    ],
  },
  {
    kind: "apparel",
    slug: "cuffed-beanie",
    name: "Cuffed Beanie",
    category: "custom-apparel-uniforms",
    art: "beanie",
    summary: "Knit beanie with front-cuff embroidery.",
    description:
      "A warm knit beanie for winter events and outdoor crews, with your logo embroidered on the cuff.",
    colors: [
      { id: "black", label: "Black", hex: "#1f2124" },
      { id: "navy", label: "Navy", hex: "#1d2f4a" },
      { id: "red", label: "Red", hex: "#b62d2b" },
      { id: "heather", label: "Heather Grey", hex: "#a7a9ab" },
    ],
    sizes: ["One size"],
    plusSizes: [],
    tiers: [
      { min: 12, price: 7.2 },
      { min: 24, price: 6.5 },
      { min: 48, price: 5.9 },
      { min: 144, price: 5.3 },
    ],
    minimum: 12,
    specs: [
      ["Fabric", "100% acrylic knit"],
      ["Length", "12 in, cuffed"],
      ["Decoration", "Front-cuff embroidery"],
      ["Minimum", "12 pieces"],
    ],
  },

  // ——— Promotional products (quote)
  {
    kind: "quote",
    slug: "insulated-tumbler",
    name: "Insulated Tumbler",
    category: "promotional-products",
    art: "tumbler",
    badge: "Quote",
    summary: "20oz stainless tumbler with slide lid.",
    description:
      "Double-wall stainless steel that keeps drinks hot or cold for hours. Laser engraving or a full-color wrap.",
    minimum: 48,
    typicalRange: "Typical projects: 48 to 500 units",
    imprint: ["Laser engraving", "One-color print", "Full-color wrap"],
    colors: ["Stainless", "Black", "White", "Navy"],
    specs: [
      ["Capacity", "20oz"],
      ["Material", "Double-wall stainless steel"],
      ["Imprint", "Engraved or printed"],
      ["Minimum", "48 units"],
    ],
  },
  {
    kind: "quote",
    slug: "ceramic-mug",
    name: "Ceramic Mug",
    category: "promotional-products",
    art: "mug",
    badge: "Quote",
    summary: "11oz classic mug, printed one side or wrapped.",
    description: "The office classic. Dishwasher-safe printing in one color or a full-color wrap.",
    minimum: 72,
    typicalRange: "Typical projects: 72 to 1,000 units",
    imprint: ["One-color print", "Full-color wrap"],
    colors: ["White", "Black", "Navy interior"],
    specs: [
      ["Capacity", "11oz"],
      ["Material", "Ceramic"],
      ["Care", "Dishwasher safe"],
      ["Minimum", "72 units"],
    ],
  },
  {
    kind: "quote",
    slug: "canvas-tote",
    name: "Canvas Tote",
    category: "promotional-products",
    art: "tote",
    badge: "Quote",
    summary: "Natural cotton canvas, 15 × 16 in.",
    description: "A sturdy tote for conferences, retail and welcome kits, printed on one or both sides.",
    minimum: 50,
    typicalRange: "Typical projects: 50 to 1,000 units",
    imprint: ["One-color print", "Two-color print", "Full-color transfer"],
    colors: ["Natural", "Black", "Navy"],
    specs: [
      ["Size", "15 × 16 in, 22 in handles"],
      ["Material", "10oz cotton canvas"],
      ["Imprint", "Screen print or transfer"],
      ["Minimum", "50 units"],
    ],
  },
  {
    kind: "quote",
    slug: "ballpoint-pens",
    name: "Ballpoint Pens",
    category: "promotional-products",
    art: "pen",
    badge: "Quote",
    summary: "Click-action pens with barrel imprint.",
    description: "Reliable everyday pens for front desks, events and mail-outs, printed with your name and URL.",
    minimum: 250,
    typicalRange: "Typical projects: 250 to 5,000 units",
    imprint: ["One-color print", "Laser engraving"],
    colors: ["Black", "Navy", "White", "Red"],
    specs: [
      ["Ink", "Black or blue"],
      ["Barrel", "Plastic or metal"],
      ["Imprint area", "Barrel, 1.5 × 0.25 in"],
      ["Minimum", "250 units"],
    ],
  },
  {
    kind: "quote",
    slug: "softcover-notebook",
    name: "Softcover Notebook",
    category: "promotional-products",
    art: "notebook",
    badge: "Quote",
    summary: "A5 lined notebook with debossed cover.",
    description: "A notebook people actually keep. Debossed or printed covers, with a ribbon marker.",
    minimum: 50,
    typicalRange: "Typical projects: 50 to 500 units",
    imprint: ["Deboss", "One-color print"],
    colors: ["Black", "Navy", "Grey"],
    specs: [
      ["Size", "A5, 5.8 × 8.3 in"],
      ["Pages", "160 lined"],
      ["Cover", "Soft-touch PU"],
      ["Minimum", "50 units"],
    ],
  },
  {
    kind: "quote",
    slug: "event-lanyards",
    name: "Event Lanyards",
    category: "promotional-products",
    art: "lanyard",
    badge: "Quote",
    summary: "3/4 in polyester with metal clip.",
    description: "Lanyards for badges and passes, printed with your event name or sponsor logos.",
    minimum: 100,
    typicalRange: "Typical projects: 100 to 2,500 units",
    imprint: ["One-color print", "Full-color dye-sublimation"],
    colors: ["Black", "Navy", "Red", "Custom PMS"],
    specs: [
      ["Width", "3/4 in"],
      ["Attachment", "Metal J-hook"],
      ["Safety", "Breakaway clasp available"],
      ["Minimum", "100 units"],
    ],
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const productsIn = (slug: CategorySlug) => products.filter((p) => p.category === slug);
