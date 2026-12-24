"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ArtKind } from "./catalog";

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  art: ArtKind;
  tone?: string;
  lines: string[];
  quantityLabel: string;
  price: number;
  artwork: { name: string; size: number } | null;
};

export const orderStages = [
  "Order placed",
  "Artwork review",
  "Proof approved",
  "In production",
  "Shipped",
  "Delivered",
] as const;

export type Activity = { at: string; text: string; by: "customer" | "staff" | "system" };

export type Address = { name: string; company?: string; line1: string; city: string; state: string; zip: string };

export type Order = {
  id: string;
  placedAt: string;
  stage: number;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  shipMethod: string;
  address: Address;
  email: string;
  phone?: string;
  tracking?: string;
  proofPending?: boolean;
  proofVersion?: number;
  revisionNote?: string;
  /** false for orders that belong to other customers (visible in admin only) */
  mine?: boolean;
  activity?: Activity[];
};

export type QuoteStatus = "new" | "quoted" | "won" | "lost";

export type Quote = {
  id: string;
  createdAt: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  item: string;
  qty: number;
  inHands?: string;
  imprint?: string;
  color?: string;
  notes?: string;
  artwork?: string;
  status: QuoteStatus;
  price?: number;
  reply?: string;
};

type User = { name: string; email: string; company: string };

type Store = {
  ready: boolean;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, "id">) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  /** the signed-in customer's orders */
  orders: Order[];
  /** every order, for the admin */
  allOrders: Order[];
  placeOrder: (o: Omit<Order, "id" | "placedAt" | "stage">) => Order;
  approveProof: (id: string, by?: Activity["by"]) => void;
  requestChanges: (id: string, note: string) => void;
  sendProof: (id: string, fileName: string) => void;
  setStage: (id: string, stage: number, text: string, extra?: Partial<Order>) => void;
  addNote: (id: string, text: string) => void;
  quotes: Quote[];
  addQuote: (q: Omit<Quote, "id" | "createdAt" | "status">) => Quote;
  updateQuote: (id: string, patch: Partial<Quote>) => void;
  user: User | null;
  signIn: (u: User) => void;
  signOut: () => void;
  resetDemo: () => void;
};

const Ctx = createContext<Store | null>(null);

// ——— Seed data

const dana: Address = {
  name: "Dana Whitfield",
  company: "Harbor & Pine Coffee",
  line1: "214 Market Street",
  city: "Saddle Brook",
  state: "NJ",
  zip: "07663",
};

const item = (
  id: string,
  slug: string,
  name: string,
  art: ArtKind,
  lines: string[],
  quantityLabel: string,
  price: number,
  artwork: CartItem["artwork"],
  tone?: string,
): CartItem => ({ id, slug, name, art, lines, quantityLabel, price, artwork, tone });

type SeedInput = Omit<Order, "subtotal" | "tax" | "total" | "shipping" | "shipMethod"> & {
  shipping?: number;
  shipMethod?: string;
  taxRate?: number;
};

function order({ taxRate = 0.06625, shipping, shipMethod = "Ground", ...rest }: SeedInput): Order {
  const subtotal = Math.round(rest.items.reduce((n, i) => n + i.price, 0) * 100) / 100;
  const ship = shipping ?? (subtotal >= 150 ? 0 : 14.95);
  const tax = Math.round(subtotal * taxRate * 100) / 100;
  return { ...rest, shipMethod, subtotal, shipping: ship, tax, total: Math.round((subtotal + ship + tax) * 100) / 100 };
}

const seedOrders: Order[] = [
  order({
    id: "WP-10512",
    placedAt: "2026-12-23",
    stage: 0,
    mine: false,
    email: "sam@patelrx.com",
    phone: "(201) 555-0193",
    address: { name: "Sam Patel", company: "Patel Pharmacy", line1: "88 Newark Avenue", city: "Jersey City", state: "NJ", zip: "07302" },
    items: [item("a1", "retractable-banner-stand", "Retractable Banner Stand", "standee", ["33.5 × 80 in", "Premium base", "Standard · 5 business days"], "1 stand", 189, { name: "patel-flu-season-stand.pdf", size: 9_420_000 })],
    activity: [{ at: "2026-12-23T15:12", text: "Order placed online", by: "customer" }],
  }),
  order({
    id: "WP-10508",
    placedAt: "2026-12-22",
    stage: 0,
    mine: false,
    email: "priya@lumendental.com",
    address: { name: "Dr. Priya Shah", company: "Lumen Dental", line1: "410 Washington Street", city: "Hoboken", state: "NJ", zip: "07030" },
    items: [
      item("a2", "business-cards", "Business Cards", "card", ["16pt Matte", "Front and back", "Express · 3 business days"], "1,000 cards", 89.1, null),
      item("a3", "envelopes", "#10 Envelopes", "envelope", ["Left window", "One color", "Standard · 5 business days"], "500 envelopes", 129.8, { name: "lumen-envelope.pdf", size: 420_000 }),
    ],
    activity: [{ at: "2026-12-22T10:40", text: "Order placed online", by: "customer" }],
  }),
  order({
    id: "WP-10497",
    placedAt: "2026-12-20",
    stage: 1,
    mine: false,
    email: "ray.ortiz@ironboundfc.org",
    address: { name: "Ray Ortiz", company: "Ironbound FC", line1: "52 Ferry Street", city: "Newark", state: "NJ", zip: "07105" },
    items: [
      item("a4", "heavyweight-cotton-tee", "Heavyweight Cotton Tee", "tee", ["Red", "Screen print · 2 colors", "Full front, Full back", "S 8, M 18, L 20, XL 10, 2XL 4"], "60 pieces", 624, { name: "ironbound-crest.ai", size: 3_100_000 }, "#b3262d"),
      item("a5", "structured-cap", "Structured Cap", "cap", ["Black", "Embroidery", "Full front", "One size 24"], "24 pieces", 393, { name: "ironbound-crest.ai", size: 3_100_000 }, "#222222"),
    ],
    activity: [
      { at: "2026-12-20T09:05", text: "Order placed online", by: "customer" },
      { at: "2026-12-20T11:30", text: "Artwork review started. Crest needs vector outlines for embroidery digitizing.", by: "staff" },
    ],
  }),
  order({
    id: "WP-10491",
    placedAt: "2026-12-19",
    stage: 1,
    proofPending: true,
    proofVersion: 1,
    email: "dana@harborandpine.co",
    address: dana,
    items: [item("s1", "vinyl-banners", "Vinyl Banners", "banner", ["3 × 6 ft", "Hem and grommets", "Standard · 5 business days"], "2 banners", 128, { name: "grand-opening-banner.pdf", size: 4_812_000 })],
    shipping: 0,
    activity: [
      { at: "2026-12-19T13:22", text: "Order placed online", by: "customer" },
      { at: "2026-12-19T16:05", text: "Proof sent to customer · grand-opening-banner-proof-v1.pdf", by: "staff" },
    ],
  }),
  order({
    id: "WP-10486",
    placedAt: "2026-12-18",
    stage: 1,
    mine: false,
    revisionNote: "Can the logo be a bit smaller on the back and use our lighter grey?",
    proofVersion: 1,
    email: "jordan@northsideyoga.com",
    address: { name: "Jordan Lee", company: "Northside Yoga", line1: "301 Driggs Avenue", city: "Brooklyn", state: "NY", zip: "11222" },
    items: [item("a6", "pullover-hoodie", "Pullover Hoodie", "hoodie", ["Heather grey", "Embroidery", "Left chest, Full back", "S 4, M 8, L 8, XL 4"], "24 pieces", 742.8, { name: "northside-lotus.svg", size: 88_000 }, "#9aa0a6")],
    taxRate: 0.08875,
    activity: [
      { at: "2026-12-18T12:10", text: "Order placed online", by: "customer" },
      { at: "2026-12-18T17:45", text: "Proof sent to customer · northside-hoodie-proof-v1.pdf", by: "staff" },
      { at: "2026-12-19T09:12", text: "Changes requested: Can the logo be a bit smaller on the back and use our lighter grey?", by: "customer" },
    ],
  }),
  order({
    id: "WP-10479",
    placedAt: "2026-12-17",
    stage: 2,
    mine: false,
    email: "tom@beckerhvac.com",
    address: { name: "Tom Becker", company: "Becker HVAC", line1: "1200 Main Avenue", city: "Clifton", state: "NJ", zip: "07011" },
    items: [item("a7", "rigid-signs", "Rigid Signs", "rigid", ["18 × 24 in", "4mm Coroplast", "Standard · 5 business days"], "10 signs", 214, { name: "becker-truck-sign.pdf", size: 2_640_000 })],
    activity: [
      { at: "2026-12-17T08:30", text: "Order placed online", by: "customer" },
      { at: "2026-12-17T10:02", text: "Proof sent to customer · becker-sign-proof-v1.pdf", by: "staff" },
      { at: "2026-12-17T14:20", text: "Proof approved", by: "customer" },
    ],
  }),
  order({
    id: "WP-10466",
    placedAt: "2026-12-15",
    stage: 3,
    mine: false,
    email: "nina@harborviewevents.com",
    address: { name: "Nina Brooks", company: "Harborview Events", line1: "37-18 Northern Boulevard", city: "Long Island City", state: "NY", zip: "11101" },
    items: [
      item("a8", "table-covers", "Table Covers", "tablecover", ["6 ft fitted", "Full-color front", "Express · 3 business days"], "4 covers", 596, { name: "harborview-table.pdf", size: 6_220_000 }),
      item("a9", "vinyl-banners", "Vinyl Banners", "banner", ["4 × 8 ft", "Hem and grommets", "Express · 3 business days"], "3 banners", 318, { name: "harborview-banner.pdf", size: 7_010_000 }),
    ],
    taxRate: 0.08875,
    shipMethod: "2-Day",
    shipping: 34,
    activity: [
      { at: "2026-12-15T11:00", text: "Order placed online", by: "customer" },
      { at: "2026-12-15T13:40", text: "Proof sent to customer · harborview-proof-v1.pdf", by: "staff" },
      { at: "2026-12-15T15:02", text: "Proof approved", by: "customer" },
      { at: "2026-12-16T09:00", text: "Sent to production · 4over job 4O-88213 (sandbox)", by: "staff" },
    ],
  }),
  order({
    id: "WP-10455",
    placedAt: "2026-12-12",
    stage: 3,
    email: "dana@harborandpine.co",
    address: dana,
    items: [item("s2", "heavyweight-cotton-tee", "Heavyweight Cotton Tee", "tee", ["Navy", "Screen print · 2 colors", "Full front, Full back"], "48 pieces", 513.6, { name: "hp-staff-tee-front.ai", size: 2_204_000 }, "#1f2f4a")],
    activity: [
      { at: "2026-12-12T10:15", text: "Order placed online", by: "customer" },
      { at: "2026-12-12T14:00", text: "Proof sent to customer · hp-staff-tee-proof-v1.pdf", by: "staff" },
      { at: "2026-12-13T09:30", text: "Proof approved", by: "customer" },
      { at: "2026-12-14T08:45", text: "Sent to production · blanks from S&S Activewear, decorator job created", by: "staff" },
    ],
  }),
  order({
    id: "WP-10442",
    placedAt: "2026-12-10",
    stage: 4,
    mine: false,
    tracking: "1Z 84W 9F0 03 6620 1185",
    email: "elena@casaruizbakery.com",
    address: { name: "Elena Ruiz", company: "Casa Ruiz Bakery", line1: "2150 SW 8th Street", city: "Miami", state: "FL", zip: "33135" },
    items: [item("a10", "flyers", "Flyers", "flyer", ["8.5 × 11 in", "100lb Gloss Text", "Front and back", "Standard · 5 business days"], "1,000 flyers", 168, { name: "casa-ruiz-holiday-menu.pdf", size: 3_300_000 })],
    taxRate: 0.07,
    activity: [
      { at: "2026-12-10T09:20", text: "Order placed online", by: "customer" },
      { at: "2026-12-10T12:00", text: "Proof approved", by: "customer" },
      { at: "2026-12-11T08:10", text: "Sent to production · 4over job 4O-87940 (sandbox)", by: "staff" },
      { at: "2026-12-17T16:30", text: "Shipped · UPS 1Z 84W 9F0 03 6620 1185", by: "system" },
    ],
  }),
  order({
    id: "WP-10431",
    placedAt: "2026-12-08",
    stage: 5,
    mine: false,
    tracking: "1Z 84W 9F0 03 6410 0922",
    email: "alicia@grantcpa.com",
    address: { name: "Alicia Grant", company: "Grant & Co. CPA", line1: "2050 Center Avenue", city: "Fort Lee", state: "NJ", zip: "07024" },
    items: [item("a11", "letterhead", "Letterhead", "letterhead", ["24lb Linen", "Front only", "Standard · 5 business days"], "1,000 sheets", 170.4, { name: "grant-letterhead.pdf", size: 510_000 })],
    activity: [
      { at: "2026-12-08T10:00", text: "Order placed online", by: "customer" },
      { at: "2026-12-16T11:00", text: "Delivered", by: "system" },
    ],
  }),
  order({
    id: "WP-10419",
    placedAt: "2026-12-05",
    stage: 5,
    mine: false,
    tracking: "1Z 84W 9F0 03 6302 7710",
    email: "marcus@bellrowe.com",
    address: { name: "Marcus Bell", company: "Bell & Rowe Realty", line1: "60 Route 17 North", city: "Paramus", state: "NJ", zip: "07652" },
    items: [item("a12", "yard-signs", "Yard Signs", "yardsign", ["18 × 24 in", "Double-sided", "H-stakes included", "Standard · 5 business days"], "50 signs", 412.5, { name: "bellrowe-for-sale.pdf", size: 1_900_000 })],
    activity: [
      { at: "2026-12-05T14:00", text: "Order placed online", by: "customer" },
      { at: "2026-12-12T13:00", text: "Delivered", by: "system" },
    ],
  }),
  order({
    id: "WP-10388",
    placedAt: "2026-11-28",
    stage: 5,
    tracking: "1Z 84W 9F0 03 5521 7740",
    email: "dana@harborandpine.co",
    address: dana,
    shipping: 0,
    items: [
      item("s3", "business-cards", "Business Cards", "card", ["16pt Matte", "Front and back", "Standard · 5 business days"], "500 cards", 51.53, { name: "dana-whitfield-card.pdf", size: 812_000 }),
      item("s4", "letterhead", "Letterhead", "letterhead", ["70lb Uncoated Text", "Front only", "Standard · 5 business days"], "500 sheets", 96, { name: "hp-letterhead.pdf", size: 640_000 }),
    ],
    activity: [
      { at: "2026-11-28T09:00", text: "Order placed online", by: "customer" },
      { at: "2026-12-05T15:00", text: "Delivered", by: "system" },
    ],
  }),
];

const seedQuotes: Quote[] = [
  {
    id: "Q-2481",
    createdAt: "2026-12-23T11:20",
    name: "Kim Alvarez",
    company: "Bergen County Library Foundation",
    email: "kalvarez@bclf.org",
    item: "canvas-tote",
    qty: 300,
    inHands: "2027-01-24",
    imprint: "Two-color print",
    color: "Natural",
    notes: "Gala gift bags. Logo on one side, sponsor line on the other.",
    artwork: "bclf-logo.eps",
    status: "new",
  },
  {
    id: "Q-2477",
    createdAt: "2026-12-22T16:05",
    name: "Derek Mills",
    company: "Summit Physical Therapy",
    email: "derek@summitpt.com",
    phone: "(973) 555-0172",
    item: "insulated-tumbler",
    qty: 120,
    imprint: "Laser engraving",
    color: "Black",
    notes: "Patient appreciation gifts for February.",
    status: "new",
  },
  {
    id: "Q-2463",
    createdAt: "2026-12-18T10:30",
    name: "Ana Torres",
    company: "Miami Run Club",
    email: "ana@miamirunclub.com",
    item: "event-lanyards",
    qty: 800,
    inHands: "2027-02-07",
    imprint: "Full-color dye-sublimation",
    color: "Custom PMS",
    status: "quoted",
    price: 1384,
    reply: "800 full-color sublimated lanyards with breakaway and swivel hook, $1.73 each, in hands Feb 4.",
  },
  {
    id: "Q-2450",
    createdAt: "2026-12-14T09:10",
    name: "Chris Navarro",
    company: "Navarro Construction",
    email: "chris@navarrobuild.com",
    item: "ballpoint-pens",
    qty: 1000,
    imprint: "One-color print",
    color: "Navy",
    status: "won",
    price: 690,
    reply: "1,000 click pens, navy barrel, white one-color imprint, $0.69 each.",
  },
];

const KEY = "weprint-proto-v2";
const stamp = () => new Date().toISOString().slice(0, 16);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(seedOrders);
  const [quotes, setQuotes] = useState<Quote[]>(seedQuotes);
  const [user, setUser] = useState<User | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const s = JSON.parse(raw);
        // Hydrate from localStorage after mount so server and client HTML match.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCart(s.cart ?? []);
        setOrders(s.orders ?? seedOrders);
        setQuotes(s.quotes ?? seedQuotes);
        setUser(s.user ?? null);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(KEY, JSON.stringify({ cart, orders, quotes, user }));
  }, [cart, orders, quotes, user, ready]);

  const patch = useCallback((id: string, fn: (o: Order) => Partial<Order>, log?: Activity) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...fn(o), activity: log ? [...(o.activity ?? []), log] : o.activity } : o)),
    );
  }, []);

  const addToCart = useCallback((item: Omit<CartItem, "id">) => {
    setCart((c) => [...c, { ...item, id: Math.random().toString(36).slice(2, 9) }]);
    setCartOpen(true);
  }, []);

  const placeOrder = useCallback((o: Omit<Order, "id" | "placedAt" | "stage">) => {
    const order: Order = {
      ...o,
      id: `WP-${10520 + Math.floor(Math.random() * 400)}`,
      placedAt: new Date().toISOString().slice(0, 10),
      stage: 0,
      proofPending: false,
      mine: true,
      activity: [{ at: stamp(), text: "Order placed online", by: "customer" }],
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    return order;
  }, []);

  const addQuote = useCallback((q: Omit<Quote, "id" | "createdAt" | "status">) => {
    const quote: Quote = { ...q, id: `Q-${2490 + Math.floor(Math.random() * 400)}`, createdAt: stamp(), status: "new" };
    setQuotes((prev) => [quote, ...prev]);
    return quote;
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      cart,
      addToCart,
      removeFromCart: (id) => setCart((c) => c.filter((i) => i.id !== id)),
      clearCart: () => setCart([]),
      cartOpen,
      setCartOpen,
      orders: orders.filter((o) => o.mine !== false),
      allOrders: orders,
      placeOrder,
      approveProof: (id, by = "customer") =>
        patch(id, (o) => ({ stage: Math.max(o.stage, 2), proofPending: false, revisionNote: undefined }), {
          at: stamp(),
          text: by === "customer" ? "Proof approved" : "Proof approval recorded by staff (phone or email)",
          by,
        }),
      requestChanges: (id, note) =>
        patch(id, () => ({ proofPending: false, revisionNote: note, stage: 1 }), { at: stamp(), text: `Changes requested: ${note}`, by: "customer" }),
      sendProof: (id, fileName) =>
        patch(
          id,
          (o) => ({ stage: 1, proofPending: true, revisionNote: undefined, proofVersion: (o.proofVersion ?? 0) + 1 }),
          { at: stamp(), text: `Proof sent to customer · ${fileName}`, by: "staff" },
        ),
      setStage: (id, stage, text, extra) => patch(id, () => ({ stage, ...extra }), { at: stamp(), text, by: "staff" }),
      addNote: (id, text) => patch(id, () => ({}), { at: stamp(), text: `Note: ${text}`, by: "staff" }),
      quotes,
      addQuote,
      updateQuote: (id, p) => setQuotes((prev) => prev.map((q) => (q.id === id ? { ...q, ...p } : q))),
      user,
      signIn: setUser,
      signOut: () => setUser(null),
      resetDemo: () => {
        setCart([]);
        setOrders(seedOrders);
        setQuotes(seedQuotes);
      },
    }),
    [ready, cart, addToCart, cartOpen, orders, placeOrder, patch, quotes, addQuote, user],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside StoreProvider");
  return v;
}
