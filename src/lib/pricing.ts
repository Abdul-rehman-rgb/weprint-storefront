import type { ApparelProduct, PrintProduct } from "./catalog";

export const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Price for a print product at a given quantity index and option selection. */
export function printPrice(
  product: PrintProduct,
  qtyIndex: number,
  selected: Record<string, string>,
) {
  let factor = 1;
  let add = 0;
  for (const group of product.options) {
    const choice = group.choices.find((c) => c.id === selected[group.id]);
    if (!choice) continue;
    if (choice.factor) factor *= choice.factor;
    if (choice.add) add += choice.add;
  }
  const total = round2(product.basePrices[qtyIndex] * factor + add);
  const qty = product.quantities[qtyIndex];
  return { total, unit: total / qty, qty };
}

export const decorations = {
  "screen-print": {
    label: "Screen print",
    detail: "Bold, durable, best for 1 to 4 colors",
    perLocation: (colors: number) => 1.1 + colors * 0.55,
    setupPerColor: 25,
  },
  embroidery: {
    label: "Embroidery",
    detail: "Raised, premium finish, up to 8,000 stitches",
    perLocation: () => 4.75,
    setupPerColor: 0,
    digitizing: 45,
  },
  dtg: {
    label: "Digital print (DTG)",
    detail: "Full color and photos, no setup",
    perLocation: () => 4.2,
    setupPerColor: 0,
  },
} as const;

export type DecorationId = keyof typeof decorations;

export const locations = [
  { id: "front", label: "Full front" },
  { id: "left-chest", label: "Left chest" },
  { id: "back", label: "Full back" },
  { id: "sleeve", label: "Sleeve" },
] as const;

export function apparelPrice(
  product: ApparelProduct,
  pieces: number,
  plusPieces: number,
  decoration: DecorationId,
  locationCount: number,
  inkColors: number,
) {
  const total = pieces + plusPieces;
  const tier = [...product.tiers].reverse().find((t) => total >= t.min) ?? product.tiers[0];
  const d = decorations[decoration];
  const perPiece = tier.price + d.perLocation(inkColors) * locationCount;
  const plusUpcharge = plusPieces * 2.5;
  const setup =
    decoration === "screen-print"
      ? d.setupPerColor * inkColors * locationCount
      : decoration === "embroidery"
        ? 45
        : 0;
  const subtotal = round2(perPiece * total + plusUpcharge + setup);
  return { perPiece: round2(perPiece), setup, plusUpcharge, subtotal, tier, total };
}

export const shippingMethods = [
  { id: "ground", label: "Ground", detail: "3 to 5 business days after production", price: 14.95, freeOver: 150 },
  { id: "two-day", label: "2-Day", detail: "2 business days after production", price: 34.0 },
  { id: "pickup", label: "Local pickup", detail: "Saddle Brook, NJ · Mon to Fri, 9 to 5", price: 0 },
] as const;

export type ShippingId = (typeof shippingMethods)[number]["id"];

export function shippingCost(id: ShippingId, subtotal: number) {
  const m = shippingMethods.find((s) => s.id === id)!;
  if ("freeOver" in m && subtotal >= m.freeOver) return 0;
  return m.price;
}

const taxRates: Record<string, number> = { NJ: 0.06625, NY: 0.08875, FL: 0.07 };
export const estimatedTax = (state: string, taxable: number) =>
  round2((taxRates[state] ?? 0) * taxable);

export const usStates = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY",
];
