/**
 * PORTABLE CABIN RANGE — the photo cards, filters and comparison on /products/portable-cabin
 * (owner brief, 2026-12-03).
 *
 * WHICH MODELS: every catalogue product in the five categories behind the page's five groups:
 *   Office & Site ........ portable-cabins (office types) + site-office-containers
 *   Security ............. security-cabins
 *   Shops ................ portable-cabins: the shop cabin and the container café
 *   Toilets .............. portable-toilet-cabins
 *   Worker Accommodation . portable-cabins: bunkhouse and hutments + g1-workmen-accommodation
 * A category default puts a new product in its group automatically; GROUP_BY_ID moves the few
 * portable-cabins products that are not offices. Container offices, shipping containers, prefab homes
 * and prefab buildings have their own pages and are not part of this range.
 *
 * WHAT A CARD SAYS: the commerce record's H1 (the destination page's <h1>), size and build, and
 * sellPrice(basePrice): the same GST-inclusive figure as the product page, cart, checkout and feed.
 * Nothing here types a price. A product that cannot be bought online shows "Request a quote".
 * A build the records do not establish (UNCONFIRMED_CONSTRUCTION) shows "Confirm construction", and a
 * size the records do not tie to the card's price (UNCONFIRMED_SIZE) shows "Confirm size for this price".
 *
 * ONE CARD PER CABIN: a product listed under a second name (SAME_CABIN_AS) has no card of its own; its
 * link sits on the main model's card instead, so both product pages stay linked from the range.
 *
 * IMAGES: the product's existing catalogue card image (getBestProductImage, the same image as its
 * category card). Every card carries the visible "Illustrative example" label, EXCEPT a model listed
 * in VERIFIED_MODEL_PHOTOS, whose card image is a recorded photograph of that model. Renders, and
 * photographs of a different or unconfirmed configuration, are always labelled.
 */
import type { Product } from "@/data/products";
import { getProductDetailPath } from "@/data/products";
import { getBestProductImage } from "@/data/productImages";
import { getCommerce, isOutrightSale } from "@/data/productCommerce";
import { EXAMPLE_LABEL, getCardImageDisclosure, imageFileBasename } from "@/data/productImageDisclosure";
import { sellPrice } from "@/lib/pricing/gst";

/** The most models a buyer can compare side by side. */
export const MAX_COMPARE = 3;

export type RangeGroupId = "office-site" | "security" | "shops" | "toilets" | "worker-accommodation";

export const RANGE_GROUPS: ReadonlyArray<{ id: RangeGroupId; label: string }> = [
  { id: "office-site", label: "Office & Site" },
  { id: "security", label: "Security" },
  { id: "shops", label: "Shops" },
  { id: "toilets", label: "Toilets" },
  { id: "worker-accommodation", label: "Worker Accommodation" },
];

/** Category → group. Every product in these categories is in the range. */
const GROUP_BY_CATEGORY: Readonly<Record<string, RangeGroupId>> = {
  "portable-cabins": "office-site",
  "site-office-containers": "office-site",
  "security-cabins": "security",
  "portable-toilet-cabins": "toilets",
  "g1-workmen-accommodation": "worker-accommodation",
};

/** Portable-cabins products that are not offices (catalogue id → group). */
const GROUP_BY_ID: Readonly<Record<string, RangeGroupId>> = {
  "48": "shops", // Portable Shop Cabin — 10 ft × 10 ft
  "47": "shops", // Container Cafe and Restaurant (quote only)
  "7": "worker-accommodation", // Portable Cabin 40ft Bunkhouse
  "22": "worker-accommodation", // Prefabricated Labour Hutments & Staff Accommodation
  "24": "worker-accommodation", // Labor Hutments
};

/**
 * Models whose card image is a recorded photograph OF THAT MODEL (id → [file basename, source]).
 * Only these cards are shown without the "Illustrative example" label.
 */
export const VERIFIED_MODEL_PHOTOS: Readonly<Record<string, readonly [string, string]>> = {
  // Container Site Office, 40 ft × 10 ft (POC-CSO-4010): real exterior and interior photographs of the
  // 40 × 10 ft unit, checked when it was released to the feed (PR #389, 2026-11-30); recorded as a
  // photograph in productImageDisclosure.ts.
  "42": ["container-site-office-main.webp", "PR #389 (2026-11-30): photographs of the 40 ft × 10 ft unit"],
};

/**
 * The same cabin sold under a second name (secondary id → main id, owner brief 2026-12-04). The
 * secondary product gets no card; the main card links to it. Applied only while both are sold online
 * at the same base price (isSameCabin), so a later price change brings the second card back.
 */
export const SAME_CABIN_AS: Readonly<Record<string, string>> = {
  // Steel Portable Cabin (id 46, POC-PC-STEEL) → MS Portable Cabin (id 11, POC-PC-MSPC): basePrice
  // 440000 each (₹5,19,200 incl. GST) and the same frame, wall, roof, floor, window, electrical and
  // paint rows. productCommerce.ts / products.ts / merchantFeedPolicy.ts call it "the same cabin sold
  // under its material name"; the MS page (MSPortableCabinContent.tsx, 2026-10-10) calls them two
  // listings of the same construction — Steel the standard 20 ft × 10 ft build sold as listed, MS
  // built to the buyer's size. So the card says "same construction and price", and the MS size is
  // in UNCONFIRMED_SIZE until the owner confirms what ₹5,19,200 buys on the MS page.
  "46": "11",
};

/**
 * Builds the records do not establish: the card says "Confirm construction" instead of the commerce
 * `material` text (id → why). The product page itself is unchanged.
 */
export const UNCONFIRMED_CONSTRUCTION: Readonly<Record<string, string>> = {
  // Staff Hutment (POC-LH-STAFF): the "IS 800" frame claim is unverified, and the records give only
  // ranges (3–5 mm sections; 40–60 mm PUF or EPS panels; G, G+1 or G+2), not one priced build.
  "22": "IS 800 claim unverified; frame, panel and storey configuration given only as ranges",
};

/**
 * Sizes the records do not tie to the card's price: the card and the comparison say "Confirm size for
 * this price" instead of the commerce `size` text (id → why). The product page itself is unchanged.
 */
export const UNCONFIRMED_SIZE: Readonly<Record<string, string>> = {
  // MS Portable Cabin (POC-PC-MSPC, ₹5,19,200 incl. GST; owner brief 2026-12-04): its commerce size is
  // "Custom sizes", its spec rows and feed item list four "popular sizes" (8x20, 10x20, 10x30, 40x10 ft),
  // and its page calls it "the same construction built to your own size" while selling one fixed price.
  // Only the Steel record (id 46) names a size for ₹5,19,200: 20 ft × 10 ft × 8.5 ft.
  "11": "MS record gives Custom sizes and four popular sizes, not the size ₹5,19,200 buys",
};

/** True while two catalogue ids are both sold online at the same commerce base price. */
export function isSameCabin(secondaryId: string, mainId: string): boolean {
  const a = getCommerce(secondaryId);
  const b = getCommerce(mainId);
  return !!a && !!b && isOutrightSale(secondaryId) && isOutrightSale(mainId) && a.basePrice === b.basePrice;
}

export interface RangeModel {
  id: string;
  sku: string;
  group: RangeGroupId;
  name: string;
  /** The size from the commerce record, or null where the records do not tie it to the price. */
  size: string | null;
  /** The build from the commerce record, or null where the records do not establish it. */
  construction: string | null;
  bestFor: string;
  /** GST-inclusive price in whole rupees, or null when the model is sold on quotation. */
  price: number | null;
  href: string;
  image: string;
  imageAlt: string;
  /** "Illustrative example", or undefined for a verified photograph of the model. */
  imageLabel?: string;
  /** The same cabin's other product pages (SAME_CABIN_AS), linked from this card. */
  alsoListedAs?: { name: string; href: string }[];
}

export function rangeGroupOf(product: Pick<Product, "id" | "categorySlug">): RangeGroupId | undefined {
  if (!(product.categorySlug in GROUP_BY_CATEGORY)) return undefined;
  return GROUP_BY_ID[product.id] ?? GROUP_BY_CATEGORY[product.categorySlug];
}

/** The range, grouped in RANGE_GROUPS order; within a group by price, quote-only models last. */
export function portableCabinRangeModels(products: Product[]): RangeModel[] {
  const order = new Map(RANGE_GROUPS.map((g, i) => [g.id, i]));
  const byId = new Map(products.map((p) => [p.id, p]));
  const merged = (id: string): boolean => {
    const main = SAME_CABIN_AS[id];
    return !!main && byId.has(main) && rangeGroupOf(byId.get(main)!) !== undefined && isSameCabin(id, main);
  };
  const models: RangeModel[] = [];
  for (const p of products) {
    const group = rangeGroupOf(p);
    const c = getCommerce(p.id);
    if (!group || !c || merged(p.id)) continue;
    const alsoListedAs = products
      .filter((x) => SAME_CABIN_AS[x.id] === p.id && merged(x.id))
      .map((x) => ({ name: getCommerce(x.id)?.h1Title || x.name, href: getProductDetailPath(x) }));
    const image = getBestProductImage(p.id, p.categorySlug, p.images?.[0], p.sku);
    const verified = VERIFIED_MODEL_PHOTOS[p.id];
    const isVerifiedPhoto = !!verified && imageFileBasename(image) === verified[0];
    const name = c.h1Title || p.name;
    const disclosureAlt = getCardImageDisclosure(image)?.alt;
    models.push({
      id: p.id,
      sku: p.sku,
      group,
      name,
      size: p.id in UNCONFIRMED_SIZE ? null : c.size,
      construction: p.id in UNCONFIRMED_CONSTRUCTION ? null : c.material,
      bestFor: c.bestFor,
      price: isOutrightSale(p.id) ? sellPrice(c.basePrice) : null,
      href: getProductDetailPath(p),
      image,
      imageAlt: isVerifiedPhoto
        ? (disclosureAlt ?? `Photograph of the ${name}`)
        : `Illustrative example for the ${name}${disclosureAlt ? `: ${disclosureAlt.replace(/^Illustrative (render|example) of /, "")}` : ""}`,
      imageLabel: isVerifiedPhoto ? undefined : EXAMPLE_LABEL,
      ...(alsoListedAs.length ? { alsoListedAs } : {}),
    });
  }
  return models.sort(
    (a, b) =>
      order.get(a.group)! - order.get(b.group)! ||
      (a.price === null ? 1 : 0) - (b.price === null ? 1 : 0) ||
      (a.price ?? 0) - (b.price ?? 0) ||
      a.name.localeCompare(b.name),
  );
}
