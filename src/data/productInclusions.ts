/**
 * PRODUCT PAGE: "What's included at this price" + a separate section for other sizes, grades, upgrades
 * and custom packages (owner brief, 2026-12-03).
 *
 * The owner asked for ONE clear section per product holding only VERIFIED dimensions, construction,
 * fittings, warranty and delivery scope, with alternatives, upgrades and custom packages moved to a
 * separate section. Rules for this file:
 *   · A product gets an entry only when every `unit` and `warranty` line is verified: an owner statement
 *     or a record, cited in `source`. No entry = no section (the page is unchanged). Facts read off a
 *     render, estimated from a price, or taken from another maker's website never go here.
 *   · Delivery and installation lines are NOT written here: they come from deliveryCopy.ts, which reads
 *     shippingZones.ts — the table checkout charges from — so the section can never promise more than
 *     checkout sells.
 *   · No ₹ figure anywhere: the price box carries the page's one price.
 *
 * Rendered by src/components/products/WhatsIncludedAtThisPrice.tsx, placed in ProductDetailServer
 * directly under the Specifications table.
 */
import { FREE_DELIVERY_LINE, INSTALLATION_OPTIONAL_LINE, OTHER_ZONES_LINE } from "@/data/deliveryCopy";
import { INSTALLATION_NOT_COVERED, INSTALLATION_SCOPE } from "@/data/shippingZones";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { isPurchasable } from "@/data/productCommerce";

/** A line of text, or a line that links to another page on this site. */
export type InclusionLine = string | { text: string; href: string };

export interface ProductInclusions {
  /** Where the unit and warranty lines come from. Not rendered; required so every claim has a source. */
  source: string;
  /** The unit this price buys: dimensions, construction, fittings. Verified lines only. */
  unit: InclusionLine[];
  /** The warranty that applies to this unit. Verified lines only. */
  warranty: InclusionLine[];
  /** Product-specific note under the optional installation line (e.g. who unloads without it). */
  installationNote?: string;
  /** Product-specific exclusions, listed before the installation exclusions from shippingZones.ts. */
  notIncluded: string[];
  /** Heading of the separate section for other sizes, grades, upgrades and custom packages. */
  otherHeading: string;
  /** Other sizes, grades, upgrades and custom packages: none of them is in this price. */
  other: InclusionLine[];
}

export interface InclusionGroup {
  title: string;
  kind: "included" | "warranty" | "delivery" | "installation" | "excluded";
  lines: InclusionLine[];
}

export const PRODUCT_INCLUSIONS: Readonly<Record<string, ProductInclusions>> = {
  // POC-SC-KRMG, /products/used-20ft-shipping-container-as-is-grade
  "29": {
    source:
      "owner, 2026-12-03 (PR #408): one used 20 ft × 8 ft × 8 ft 6 in Corten container in as-is grade; " +
      "12-month warranty on the structure (frame, corner posts and rails), claims as on /warranty; delivery " +
      "follows the site rule (the zone charge is transport only, unloading is the optional installation line)",
    unit: [
      "One used 20 ft × 8 ft × 8 ft 6 in (standard height) Corten steel shipping container",
      "As-is grade: sold in its current used condition",
      `${GST_PERCENT_LABEL} GST: the listed price includes it, and it is the amount you pay for the container at checkout`,
    ],
    warranty: [
      "12 months from delivery on the structure: the frame, corner posts and rails",
      { text: "How to claim: see our Warranty page", href: "/warranty" },
    ],
    installationNote: "Without it, you arrange the unloading and positioning at your site.",
    notIncluded: ["Doors, windows, insulation, electrical work and any other conversion work"],
    otherHeading: "Other grades, sizes and conversions",
    other: [
      {
        text: "Other 20 ft containers (used wind and water tight, cargo-worthy, refurbished and new) are listed at their own prices: compare them on the category page",
        href: "/products/category/cargo-storage-shipping-containers",
      },
      "40 ft and high-cube containers are quoted on request",
      "Conversions into offices, cafés, homes or fitted stores, with doors, windows, insulation and electrical work, are quoted separately to your specification",
    ],
  },
};

/** The ids of products that show the section. */
export const INCLUSION_PRODUCT_IDS: readonly string[] = Object.keys(PRODUCT_INCLUSIONS);

/**
 * The groups the product page shows: only while the product is sold online (isPurchasable), because the
 * section states what checkout sells (the listed price, the zone transport line, the optional installation
 * line). An enquiry-only product shows no section, and its entry is kept so the section returns with the
 * online sale (POC-SC-KRMG, enquiry-only from 2026-12-21).
 */
export function shownInclusionGroupsFor(productId: string): InclusionGroup[] | null {
  return isPurchasable(productId) ? inclusionGroupsFor(productId) : null;
}

/** The section's groups for one product, or null when the product has no verified entry. */
export function inclusionGroupsFor(productId: string): InclusionGroup[] | null {
  const p = PRODUCT_INCLUSIONS[productId];
  if (!p) return null;
  return [
    { title: "The unit", kind: "included", lines: p.unit },
    { title: "Warranty", kind: "warranty", lines: p.warranty },
    { title: "Delivery", kind: "delivery", lines: [FREE_DELIVERY_LINE, OTHER_ZONES_LINE] },
    {
      title: "Unloading and positioning (optional)",
      kind: "installation",
      lines: [
        INSTALLATION_OPTIONAL_LINE,
        ...INSTALLATION_SCOPE.map((s) => `${s.title}: ${s.text}`),
        ...(p.installationNote ? [p.installationNote] : []),
      ],
    },
    { title: "Not included in this price", kind: "excluded", lines: [...p.notIncluded, ...INSTALLATION_NOT_COVERED] },
  ];
}
