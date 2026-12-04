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

export interface RangeModel {
  id: string;
  sku: string;
  group: RangeGroupId;
  name: string;
  size: string;
  construction: string;
  bestFor: string;
  /** GST-inclusive price in whole rupees, or null when the model is sold on quotation. */
  price: number | null;
  href: string;
  image: string;
  imageAlt: string;
  /** "Illustrative example", or undefined for a verified photograph of the model. */
  imageLabel?: string;
}

export function rangeGroupOf(product: Pick<Product, "id" | "categorySlug">): RangeGroupId | undefined {
  if (!(product.categorySlug in GROUP_BY_CATEGORY)) return undefined;
  return GROUP_BY_ID[product.id] ?? GROUP_BY_CATEGORY[product.categorySlug];
}

/** The range, grouped in RANGE_GROUPS order; within a group by price, quote-only models last. */
export function portableCabinRangeModels(products: Product[]): RangeModel[] {
  const order = new Map(RANGE_GROUPS.map((g, i) => [g.id, i]));
  const models: RangeModel[] = [];
  for (const p of products) {
    const group = rangeGroupOf(p);
    const c = getCommerce(p.id);
    if (!group || !c) continue;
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
      size: c.size,
      construction: c.material,
      bestFor: c.bestFor,
      price: isOutrightSale(p.id) ? sellPrice(c.basePrice) : null,
      href: getProductDetailPath(p),
      image,
      imageAlt: isVerifiedPhoto
        ? (disclosureAlt ?? `Photograph of the ${name}`)
        : `Illustrative example for the ${name}${disclosureAlt ? `: ${disclosureAlt.replace(/^Illustrative (render|example) of /, "")}` : ""}`,
      imageLabel: isVerifiedPhoto ? undefined : EXAMPLE_LABEL,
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
