/**
 * PORTABLE CABIN RANGE — the photo cards, filters and comparison on /products/portable-cabin
 * (owner brief, 2026-12-03; display rules of 2026-12-04).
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
 * Where the records do not settle what the price buys, the range says so instead of guessing:
 *   UNCONFIRMED_SIZE ............ "Confirm size for this price" in place of the size
 *   CONFIRM_CONFIGURATION ....... "Confirm configuration for this price" beside the price (the size
 *                                 range or "Custom sizes" stays visible)
 *   UNCONFIRMED_CONSTRUCTION .... "Confirm construction" in place of the build
 * These are range-page display rules only: product pages, commerce records and the feed are unchanged.
 *
 * IMAGES: the product's existing catalogue card image (getBestProductImage, the same image as its
 * category card). Every card carries a visible image badge, EXCEPT a model listed in
 * VERIFIED_MODEL_PHOTOS, whose card image is a recorded photograph of that model: "Concept view" for
 * a confirmed AI-generated image, otherwise "Reference image" (productImageDisclosure.ts, owner's
 * badge rule 2026-12-08). Images of a different or unconfirmed configuration are always badged.
 * The one other exception is UNBADGED_MODEL_IMAGES: a card image the owner has asked to show with
 * no badge at all (Prefab Porta Cabin, 2026-12-15).
 *
 * MODEL_CARD_ALTS is not a badge rule: it gives one model's card image an alt written for that model, in
 * place of the generated "… for the <name>" alt. Its badge (imageLabel) stays the generated one.
 */
import type { Product } from "@/data/products";
import { getProductDetailPath } from "@/data/products";
import { getBestProductImage } from "@/data/productImages";
import { getCommerce, isOutrightSale } from "@/data/productCommerce";
import { getCardImageDisclosure, getImageSourceLabel, imageFileBasename } from "@/data/productImageDisclosure";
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
  "70": "shops", // Portable Ticket Counter Cabin (enquiry only; owner, 2026-12-19)
  "48": "shops", // Portable Shop Cabin — 10 ft × 10 ft
  "71": "shops", // Portable Mobile Repair Shop Cabin (enquiry only; owner, 2026-12-19)
  "47": "shops", // Container Cafe and Restaurant (quote only)
  "78": "shops", // Portable Restaurant Cabin (enquiry only; owner's copy, 2026-12-24), beside the cafe and restaurant
  "65": "shops", // Portable Retail Showroom (enquiry only; owner chose Shops for the copy's "Commercial", 2026-12-19)
  "7": "worker-accommodation", // Portable Cabin 40ft Bunkhouse
  "22": "worker-accommodation", // Prefabricated Labour Hutments & Staff Accommodation
  "84": "shops", // Portable Flower Shop, 10 × 10 ft (enquiry only; owner's copy, 2026-12-24)
  "24": "worker-accommodation", // Labor Hutments
  "72": "shops", // Portable Bakery Outlet Cabin (enquiry only; owner chose Shops for the copy's "Commercial", 2026-12-19)
  "79": "shops", // Portable Cloud Kitchen, 20 × 10 ft (enquiry only; owner's copy, 2026-12-24)
  "49": "worker-accommodation", // Portable Worker Sleeping Cabin (enquiry only)
  "52": "worker-accommodation", // Portable Canteen Cabin for Workers (enquiry only)
  "66": "shops", // Portable Salon Cabin (enquiry only; owner, 2026-12-19)
  "77": "shops", // Container Coffee Shop, 20 × 10 ft (enquiry only; owner's copy, 2026-12-24)
};

/**
 * Models whose card image is a VERIFIED camera photograph of that model (id → [file basename,
 * source]): a camera original, stock record or job record ties it to the unit sold. Only these cards
 * are shown without an image badge.
 *
 * Empty since 2026-12-08: the Container Site Office (id 42, POC-CSO-4010) card image was listed here as
 * a photograph recorded by eye (PR #389), but nothing verifies it as the unit sold, so it now carries
 * the "Reference image" badge like every other card (owner, 2026-12-08).
 */
export const VERIFIED_MODEL_PHOTOS: Readonly<Record<string, readonly [string, string]>> = {};

/**
 * Models whose card image the owner has asked to show WITHOUT an image badge (id → [file basename,
 * owner's instruction]). Unlike VERIFIED_MODEL_PHOTOS this claims nothing about the image: no
 * "Photograph of" alt and no badge of any kind; the alt simply names the model. Keyed to the file,
 * so if the card image ever changes, the new picture is badged again until the owner reviews it.
 */
export const UNBADGED_MODEL_IMAGES: Readonly<Record<string, readonly [string, string]>> = {
  // Prefab Porta Cabin (POC-PC-PPCB). Owner, 2026-12-15: "i dont want any text below my cabin like
  // concept view or reference image its the image of the cabin thats it".
  "23": ["prefab-porta-cabin-exterior.webp", "owner 2026-12-15: the image of the cabin, shown with no badge"],
};

/**
 * A card alt written for one model (catalogue id → [card image file, alt]), used instead of the generated
 * "Reference image for the <name>" alt. Only the cards listed here change: every other card keeps the
 * generated alt, and every card keeps its generated badge. The file is part of the key, so a changed card
 * image falls back to the generated alt instead of describing a different picture. Each alt starts with the
 * model's name and describes only what the card image shows, never a photograph or a label.
 */
export const MODEL_CARD_ALTS: Readonly<Record<string, readonly [string, string]>> = {
  // Portable Cloud Kitchen, 20 × 10 ft (POC-PCK-2010). Owner, 2026-12-24: "Use descriptive, product-specific
  // alt text for the new range card, without modifying existing range cards." The sign, food packaging,
  // utensils and fascia colour in the view are not part of the standard package, so the alt leaves them out.
  "79": ["portable-cloud-kitchen-front-corner.webp", "Portable Cloud Kitchen – 20 × 10 ft: a light-grey corrugated steel cabin with a staff entrance door, a lift-up rider dispatch hatch with a stainless steel shelf, a sliding window and a roof exhaust duct"],
  // Container Coffee Shop, 20 × 10 ft (POC-CCS-2010). Owner, 2026-12-24: "Use descriptive, product-specific
  // alt text for the new range card only." The model's name, then the gallery's own description of the same
  // picture (productImageCaptions.ts).
  "77": ["container-coffee-shop-front-corner.webp", "Container Coffee Shop – 20 × 10 ft: an olive-green corrugated exterior, wood-finish front cladding and a takeaway serving hatch under a lift-up canopy"],
};

/**
 * Sizes the records do not tie to the card's price: the card and the comparison say "Confirm size for
 * this price" instead of the commerce `size` text (id → why). Owner display rule, 2026-12-04.
 */
export const UNCONFIRMED_SIZE: Readonly<Record<string, string>> = {
  // MS Portable Cabin (POC-PC-MSPC, ₹5,19,200 incl. GST): its commerce size is "Custom sizes", its spec
  // rows and feed item list four "popular sizes" (8x20, 10x20, 10x30, 40x10 ft), and its page FAQ
  // (MSPortableCabinContent.tsx, 2026-10-10) calls it "the same construction built to your own size"
  // while it sells one fixed price. The Steel Portable Cabin (id 46) at the same price is the standard
  // 20 ft × 10 ft × 8.5 ft build and keeps its own card with that size.
  "11": "MS record gives Custom sizes and four popular sizes, not the size ₹5,19,200 buys",
};

/**
 * Fixed-price models whose price sits beside a size range or "Custom sizes": the size stays visible and
 * "Confirm configuration for this price" is shown beside the price, on the card and in the comparison
 * (id → SKU). Owner display rule, 2026-12-04: the 11 such models on that day. There are 10 since
 * the owner gave the Prefab Porta Cabin's priced size the same day (id 23: 20 × 20 ft, two joined
 * 20 × 10 ft modules), so its card shows that size. A test fails if a fixed-price model with a size range or
 * "Custom sizes" is added without a decision here.
 */
export const CONFIRM_CONFIGURATION: Readonly<Record<string, string>> = {
  "28": "POC-SOC-SPOC", // 10ft to 40ft
  "13": "POC-PC-PREFAB", // Custom sizes
  "25": "POC-PC-CABPORT", // Custom sizes
  "19": "POC-SOC-MFR", // Custom sizes
  "21": "POC-PC-OFFICE", // Custom sizes
  // "15" POC-SOC-CSPO left this list 2026-12-08: the owner confirmed it is the 20 ft x 8 ft x 8.5 ft
  // Standard Site Office Container build, so its card now shows that size at the same price.
  // Enquiry-only again from 2026-12-10 (sold online as 6 ft x 6 ft from 2026-12-09 to 2026-12-10): its
  // card shows "Request a quote" and no price, so this entry has no effect while it stays quote-only.
  // Kept so a restored online sale is flagged again until the confirmed package is stated.
  "26": "POC-SC-SECAB", // Custom sizes
  "24": "POC-LH-WORKER", // Custom sizes
  "22": "POC-LH-STAFF", // Custom sizes
  // Enquiry-only since 2026-12-08 (#431; restored 2026-12-10): its card shows "Request a quote" and no price, so this entry
  // has no effect while it stays quote-only. Kept so a restored online sale is flagged again until the
  // verified package (rooms, beds, size) is stated.
  "39": "POC-WA-G1",
};

/**
 * Builds the records do not establish: the card says "Confirm construction" instead of the commerce
 * `material` text (id → why). The product page itself is unchanged.
 */
export const UNCONFIRMED_CONSTRUCTION: Readonly<Record<string, string>> = {
  // Staff Hutment (POC-LH-STAFF): the records give only ranges (3–5 mm sections; 40–60 mm PUF or EPS
  // panels; G, G+1 or G+2), not one priced build. The unverified "IS 800" claim was removed from the
  // listing itself on 2026-12-04.
  "22": "frame, panel and storey configuration given only as ranges",
};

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
  /** True when "Confirm configuration for this price" is shown beside the price. */
  confirmConfiguration: boolean;
  href: string;
  image: string;
  imageAlt: string;
  /**
   * "Concept view" or "Reference image"; undefined for a recorded photograph of the model or for a
   * card image the owner asked to show unbadged (UNBADGED_MODEL_IMAGES).
   */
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
    const unbadged = UNBADGED_MODEL_IMAGES[p.id];
    const isUnbadged = !isVerifiedPhoto && !!unbadged && imageFileBasename(image) === unbadged[0];
    const ownAlt = MODEL_CARD_ALTS[p.id];
    const hasOwnAlt = !!ownAlt && imageFileBasename(image) === ownAlt[0];
    const name = c.h1Title || p.name;
    const disclosureAlt = getCardImageDisclosure(image)?.alt;
    const altDetail = disclosureAlt
      ? `: ${disclosureAlt.replace(/^(Concept view|Reference image|Illustrative (render|example|image)) of /, "")}`
      : "";
    const sourceLabel = getImageSourceLabel(image);
    const price = isOutrightSale(p.id) ? sellPrice(c.basePrice) : null;
    models.push({
      id: p.id,
      sku: p.sku,
      group,
      name,
      size: p.id in UNCONFIRMED_SIZE ? null : c.size,
      construction: p.id in UNCONFIRMED_CONSTRUCTION ? null : c.material,
      bestFor: c.bestFor,
      price,
      confirmConfiguration: price !== null && p.id in CONFIRM_CONFIGURATION,
      href: getProductDetailPath(p),
      image,
      imageAlt: hasOwnAlt
        ? ownAlt[1]
        : isVerifiedPhoto
          ? (disclosureAlt ?? `Photograph of the ${name}`)
          : isUnbadged
            ? `${name}${altDetail}`
            : `${sourceLabel} for the ${name}${altDetail}`,
      imageLabel: isVerifiedPhoto || isUnbadged ? undefined : sourceLabel,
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

/**
 * CATALOGUE MODULES (docs/catalogue-modules.md): each product module's range group and range-card alt, by
 * product id, attached once while this file loads. A module can never replace an entry above: the attach
 * throws on a key that is already present. Like every import, this one is hoisted.
 */
import { attachCatalogueEntries, catalogueRangeCardAlts, catalogueRangeGroups } from "@/catalogue/index";
attachCatalogueEntries(GROUP_BY_ID, catalogueRangeGroups(), "portableCabinRange.ts GROUP_BY_ID");
attachCatalogueEntries(MODEL_CARD_ALTS, catalogueRangeCardAlts(), "portableCabinRange.ts MODEL_CARD_ALTS");
