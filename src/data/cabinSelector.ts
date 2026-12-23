/**
 * Cabin selector (/cabin-selector): which catalogue models the page recommends for each use, and
 * where each comparison fact comes from.
 *
 * ── WHAT THIS PAGE MAY AND MAY NOT DO ───────────────────────────────────────────────────────────
 * The page READS existing product records and LINKS to their existing pages. It never changes a
 * product, its card, its images, its price, its availability, its structured data, its purchase
 * buttons or its Merchant feed entry (owner brief, 2026-12-23). In particular:
 *   • No ₹ figure and no price: prices stay on each model's own page.
 *   • No Add to Cart, no cart, checkout or payment code.
 *   • No Product, Offer or ItemList structured data (see the page's BreadcrumbList only).
 *   • The cards and comparison table are the page's own components (app/(site)/cabin-selector/),
 *     not the shared storefront ProductCard, so no storefront card is touched.
 *
 * ── WHERE THE FACTS COME FROM ───────────────────────────────────────────────────────────────────
 * Every comparison value is read, at render time, from the product's own `specifications` rows,
 * which are what its product page shows in its specification table. `FactSource` names the row
 * labels to read; nothing here restates a dimension or capacity by hand. The short `note` beside
 * each model is the only hand-written text, and cabinSelector.test.ts checks that every number in
 * it appears in that product's own record.
 */

import type { Product } from "@/data/products";

export type SelectorUseId = "office" | "security" | "accommodation" | "shops" | "homes";

/** Spec-row labels to read for each comparison field. Several labels are shown as "Label: value". */
export interface FactSource {
  size?: string[];
  area?: string[];
  capacity?: string[];
  layout?: string[];
  fittings?: string[];
}

export interface SelectorPick {
  productId: string;
  /** Why it is recommended, or how an alternative differs. Facts only, from the product's record. */
  note: string;
  /** Short "who it is for" label shown on the card, in the owner's words (2026-12-23). Only where given. */
  fitLabel?: string;
  facts: FactSource;
}

export interface SelectorUse {
  id: SelectorUseId;
  label: string;
  /** One line under the use's tile. Describes the use, not a product claim. */
  summary: string;
  recommended: SelectorPick;
  /** Up to two, where the catalogue supports them. */
  alternatives: SelectorPick[];
}

export const CABIN_SELECTOR_PATH = "/cabin-selector";
export const CABIN_SELECTOR_TITLE = "Find the Right Portable Cabin for Your Project";
export const CABIN_SELECTOR_DESCRIPTION =
  "Choose a cabin by use: office, security, worker accommodation, shops and cafés or prefab " +
  "homes. Compare up to three models, then request a layout and quote.";
export const CABIN_SELECTOR_QUESTION = "What will you use the cabin for?";
export const MAX_COMPARE = 3;

export const SELECTOR_USES: SelectorUse[] = [
  {
    id: "office",
    label: "Office & Meetings",
    summary: "Site offices, project offices and meeting space.",
    recommended: {
      productId: "1", // Executive Portable Cabin 20ft
      note: "An insulated 20 ft × 10 ft office cabin (200 sq ft) with 50 mm PUF wall panels, complete wiring with MCB and sliding aluminium windows with grills.",
      facts: { size: ["Dimensions"], area: ["Floor Area"], fittings: ["Wall Panels", "Electrical", "Windows", "Flooring"] },
    },
    alternatives: [
      {
        productId: "2", // Standard Site Office Container
        note: "A narrower 20 ft × 8 ft Corten-steel container (160 sq ft) with 50 mm rockwool insulation and a steel security door.",
        facts: { size: ["Dimensions"], area: ["Floor Area"], fittings: ["Insulation", "Door", "Windows"] },
      },
      {
        productId: "3", // Modern Container Office
        note: "A longer 40 ft × 8 ft container office (320 sq ft) with acoustic ceiling panels, LED panel lights and a split AC included.",
        facts: { size: ["Dimensions"], area: ["Floor Area"], fittings: ["HVAC", "Ceiling", "Lighting", "Flooring"] },
      },
    ],
  },
  {
    id: "security",
    label: "Security & Entry",
    summary: "Guard cabins, entry counters and monitoring rooms.",
    recommended: {
      productId: "6", // Guard Security Cabin
      note: "A 20 ft × 10 ft guard cabin with sliding glass windows on all 4 sides, a built-in workstation, LED tube lights and 15A socket points.",
      facts: { size: ["Dimensions"], fittings: ["Windows", "Desk", "Lighting", "Electrical"] },
    },
    alternatives: [
      {
        productId: "70", // Portable Ticket Counter Cabin, 10 × 8 ft
        note: "A compact 10 × 8 ft (80 sq ft) counter cabin with a front service window, a billing counter with a lockable cash drawer, and conduits for a turnstile or barrier controller.",
        facts: { size: ["External Dimensions"], area: ["Gross Footprint"], fittings: ["Service Window", "Billing Counter", "Electrical"] },
      },
      {
        productId: "68", // Portable CCTV Monitoring Room Cabin, 20 × 10 ft
        note: "A 20 × 10 ft (200 sq ft) monitoring room with a separate RCD-protected equipment circuit, conduit for an access-control reader and a window with a blackout blind.",
        facts: { size: ["External Dimensions"], area: ["Gross Footprint"], fittings: ["Lighting and Power", "Door and Access Provision", "Window"] },
      },
    ],
  },
  {
    id: "accommodation",
    label: "Worker Accommodation",
    summary: "Bunkhouses, sleeping cabins and G+1 blocks for site crews.",
    recommended: {
      productId: "7", // Portable Cabin 40ft Bunkhouse
      // Owner, 2026-12-23: "For crews of 8–12"; the detailed bunk count stays on the product page, so
      // neither the note nor the comparison reads the "Bunks" row.
      note: "A 40 ft × 10 ft bunkhouse with an attached shower bathroom, a pantry area and 2 × 1.5 ton split ACs.",
      fitLabel: "For crews of 8–12",
      facts: { size: ["Dimensions"], capacity: ["Capacity"], fittings: ["Bathroom", "Kitchen", "AC"] },
    },
    alternatives: [
      {
        productId: "49", // Portable Worker Sleeping Cabin
        note: "One sleeping room in 20 × 10 ft for 6 people or 30 × 10 ft for 8, with bunks and lockers fitted at the factory. A toilet is not included.",
        facts: { size: ["Dimensions"], area: ["Floor Area"], capacity: ["Sleeps"], layout: ["Layout"], fittings: ["Bunks & Lockers", "Windows", "Electrical"] },
      },
      {
        productId: "39", // Workmen Accommodation (G+1)
        note: "A G+1 block with outside footprints from 40 × 24 ft to 120 × 24 ft, and upper-floor rooms reached by an external steel staircase. The room and bed layout is confirmed in your written quotation.",
        facts: {
          size: ["Dimensions (Outside Footprint)"],
          area: ["Gross Area per Floor"],
          layout: ["Configuration", "Room & Bed Layout"],
          fittings: ["Fittings", "Toilets & Bathing"],
        },
      },
    ],
  },
  {
    id: "shops",
    label: "Shops & Cafés",
    summary: "Shop cabins, showrooms and container cafés.",
    recommended: {
      productId: "48", // Portable Shop Cabin — 10 ft × 10 ft
      note: "A 10 ft × 10 ft (100 sq ft) shop cabin with a glazed display front, a lockable entrance door and LED lights. Shelves, a sales counter and AC are not in the price.",
      fitLabel: "For a compact retail shop", // owner, 2026-12-23
      facts: { size: ["Size"], area: ["Floor Area"], fittings: ["Front", "Electricals", "Flooring"] },
    },
    alternatives: [
      {
        productId: "65", // Portable Retail Showroom, 30 × 12 ft
        note: "A larger 30 × 12 ft (360 sq ft) showroom with a glass front along the 30 ft side, a display floor, a billing counter and a stock room.",
        facts: { size: ["External Dimensions"], area: ["Gross Footprint"], layout: ["Configuration"], fittings: ["Glass Frontage", "Electrical", "Low-voltage Provision"] },
      },
      {
        productId: "47", // Container Cafe and Restaurant
        note: "Built to order from 10 ft, 20 ft or 40 ft containers as a takeaway kiosk, a dine-in café or a restaurant with a full kitchen, planned around your menu.",
        fitLabel: "For food service", // owner, 2026-12-23
        facts: { size: ["Sizes"], area: ["Approx. Footprint"], layout: ["Formats"], fittings: ["Kitchen Planning", "Container Options"] },
      },
    ],
  },
  {
    id: "homes",
    label: "Prefab Homes",
    summary: "Prefab houses, from a 1BHK to a G+1 villa.",
    recommended: {
      productId: "4", // Family Prefab Home 2BHK
      note: "An 800 sq ft home with 2 bedrooms, 1 bathroom and a modular fitted kitchen, on a light gauge steel structure.",
      facts: { area: ["Total Area"], layout: ["Bedrooms", "Bathrooms"], fittings: ["Kitchen", "Structure", "Roof"] },
    },
    alternatives: [
      {
        productId: "58", // Portable 1BHK House, 40 × 12 ft
        note: "A smaller 40 × 12 ft (480 sq ft) house with 1 bedroom, a living room, a kitchenette and a tiled bathroom.",
        facts: { size: ["Dimensions"], area: ["Floor Area"], layout: ["Layout"], fittings: ["Kitchenette", "Bathroom", "Electrical"] },
      },
      {
        productId: "8", // Luxury Prefab Villa G+1 Floors
        note: "A larger G+1 villa of 1,500 sq ft with 3 bedrooms, 2 bathrooms, a 300 sq ft living room and a wraparound porch.",
        facts: { size: ["Overall Size"], area: ["Total Area"], layout: ["Bedrooms", "Bathrooms", "Living Room"], fittings: ["External Wall", "Internal Finish", "Flooring", "Deck"] },
      },
    ],
  },
];

/** Comparison rows, in display order. */
export const COMPARE_ROWS = [
  { key: "size", label: "Size" },
  { key: "area", label: "Floor area" },
  { key: "capacity", label: "Capacity" },
  { key: "layout", label: "Layout" },
  { key: "fittings", label: "Included fittings" },
] as const satisfies ReadonlyArray<{ key: keyof FactSource; label: string }>;

export type CompareRowKey = (typeof COMPARE_ROWS)[number]["key"];

/** One resolved fact: a single row's value, or several rows shown with their labels. */
export interface SelectorFact {
  /** Each entry is one spec row. `label` is null when the field reads a single row. */
  parts: { label: string | null; value: string }[];
}

/** Everything the client component needs about one model. Plain, serialisable data. */
export interface SelectorModel {
  id: string;
  name: string;
  href: string;
  image: string;
  imageAlt: string;
  facts: Partial<Record<CompareRowKey, SelectorFact>>;
}

export interface ResolvedPick {
  model: SelectorModel;
  note: string;
  fitLabel?: string;
}

export interface ResolvedUse {
  id: SelectorUseId;
  label: string;
  summary: string;
  image: string;
  imageAlt: string;
  recommended: ResolvedPick;
  alternatives: ResolvedPick[];
}

const normaliseLabel = (label: string) => label.trim().toLowerCase();

/** The value of a product's spec row, matched by label (case and outer spaces ignored). */
export function specValue(product: Pick<Product, "specifications">, label: string): string | undefined {
  const want = normaliseLabel(label);
  const row = (product.specifications || []).find((s) => normaliseLabel(s.label) === want);
  const value = row?.value?.trim();
  return value ? value : undefined;
}

/** Read one comparison field from the product's own spec rows. Undefined when none of them exist. */
export function resolveFact(product: Pick<Product, "specifications">, labels: string[] | undefined): SelectorFact | undefined {
  if (!labels || labels.length === 0) return undefined;
  const parts = labels
    .map((label) => ({ label, value: specValue(product, label) }))
    .filter((p): p is { label: string; value: string } => p.value !== undefined);
  if (parts.length === 0) return undefined;
  // A field that reads one row shows the bare value; several rows keep their own labels.
  return { parts: labels.length === 1 ? [{ label: null, value: parts[0].value }] : parts };
}

/** Lookups the page passes in, so this module stays free of server-only and image code. */
export interface ModelLookups {
  path: (product: Product) => string;
  image: (product: Product) => string;
  imageAlt: (product: Product, image: string) => string;
}

export function resolveModel(product: Product, facts: FactSource, lookups: ModelLookups): SelectorModel {
  const image = lookups.image(product);
  const resolved: Partial<Record<CompareRowKey, SelectorFact>> = {};
  for (const row of COMPARE_ROWS) {
    const fact = resolveFact(product, facts[row.key]);
    if (fact) resolved[row.key] = fact;
  }
  return {
    id: product.id,
    name: product.name,
    href: lookups.path(product),
    image,
    imageAlt: lookups.imageAlt(product, image),
    facts: resolved,
  };
}

/**
 * Resolve every use against the catalogue the page renders from. A pick whose product is missing
 * is left out (never replaced by a guess); a use whose recommended model is missing is left out.
 */
export function resolveSelectorUses(
  findProduct: (id: string) => Product | undefined,
  lookups: ModelLookups,
  uses: SelectorUse[] = SELECTOR_USES,
): ResolvedUse[] {
  const out: ResolvedUse[] = [];
  for (const use of uses) {
    const pick = (p: SelectorPick): ResolvedPick | undefined => {
      const product = findProduct(p.productId);
      if (!product) return undefined;
      const resolved: ResolvedPick = { model: resolveModel(product, p.facts, lookups), note: p.note };
      if (p.fitLabel) resolved.fitLabel = p.fitLabel;
      return resolved;
    };
    const recommended = pick(use.recommended);
    if (!recommended) continue;
    const alternatives = use.alternatives
      .slice(0, 2)
      .map(pick)
      .filter((p): p is ResolvedPick => p !== undefined);
    out.push({
      id: use.id,
      label: use.label,
      summary: use.summary,
      image: recommended.model.image,
      imageAlt: recommended.model.imageAlt,
      recommended,
      alternatives,
    });
  }
  return out;
}

/** What the existing quote form (EnquiryModal) receives from this page. */
export interface SelectorEnquiry {
  product: { id: string; name: string };
  /** Always set, so the form records a custom layout and shows no price ("Priced on quotation"). */
  designOption: string;
}

/** The general "Request a Layout & Quote" button: no model, only the chosen use (if any). */
export const SELECTOR_ENQUIRY_SOURCE = { id: "cabin-selector", name: "Cabin Selector" } as const;

export function generalEnquiry(useLabel?: string): SelectorEnquiry {
  return {
    product: { ...SELECTOR_ENQUIRY_SOURCE },
    designOption: useLabel ? `Custom layout — ${useLabel}` : "Custom layout",
  };
}

/** A model's own "Request a Layout & Quote" button: the form carries the model (it already supports one). */
export function modelEnquiry(model: Pick<SelectorModel, "id" | "name">): SelectorEnquiry {
  return { product: { id: model.id, name: model.name }, designOption: "Custom layout" };
}

/** Toggle a model in the comparison, keeping at most MAX_COMPARE. `full` = refused because full. */
export function toggleCompare(current: string[], id: string): { next: string[]; added: boolean; full: boolean } {
  if (current.includes(id)) return { next: current.filter((x) => x !== id), added: false, full: false };
  if (current.length >= MAX_COMPARE) return { next: current, added: false, full: true };
  return { next: [...current, id], added: true, full: false };
}
