/**
 * The size selector at the top of /products/workmen-accommodation (Workmen Accommodation, id 39,
 * POC-WA-G1). Owner's selector brief, 2026-12-15: one card per size (40, 60, 80 and 100 × 24 ft G+1;
 * the owner's 90 × 24 ft copy of 2026-12-16 adds a fifth, between 80 and 100, and the owner's
 * 120 × 24 ft copy of the same day a sixth, after 100),
 * each with a representative image and a visible size label; selecting a card updates the card
 * highlight, the main gallery image, the gallery thumbnails, the dimensions, the floor area, the price
 * and the size sent with the enquiry, all from one selected-size state (WorkmenSizeSelector.tsx).
 *
 * Nothing here is a new source of truth. Each option is assembled from the existing ones:
 *   - the footprint, floors and areas from the size table (workmenAccommodationSizes.ts);
 *   - the price from the owner's display-only price options (quoteOnlyPriceOptions.ts), formatted with
 *     the site's one GST arithmetic (sellPrice), and only while the SKU is not purchasable;
 *   - the images from each size's own image set: the 60 × 24 ft block's images are the product gallery
 *     (products.ts), the 40, 80, 90, 100 and 120 × 24 ft blocks' are their section images.
 *
 * DISPLAY ONLY, like the price options: no cart, no checkout line, no JSON-LD offer, no Merchant feed
 * item. The SKU stays enquiry-only; every size asks for a site quote.
 */
import {
  BLOCK_100X24_SECTION_IMAGES,
  BLOCK_120X24_SECTION_IMAGES,
  BLOCK_40X24_SECTION_IMAGES,
  BLOCK_80X24_SECTION_IMAGES,
  BLOCK_90X24_SECTION_IMAGES,
  WORKMEN_BLOCK_SIZES,
  blockLabel,
  floorsLabel,
  footprintLabel,
  formatSqFt,
  grossAreaPerFloorSqFt,
  totalGrossAreaSqFt,
} from "./workmenAccommodationSizes";
import { quoteOnlyPriceOption, type QuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/** The SKU whose page shows the size selector. */
export const WORKMEN_SIZE_SELECTOR_SKU = "POC-WA-G1";

/**
 * The size selected when the page loads, on the server and on the client alike (so hydration matches).
 * The 60 × 24 ft block: its images are the product gallery, which is also the page's og:image and the
 * Product JSON-LD image, so the image shown first is the one the markup names.
 */
export const WORKMEN_DEFAULT_SIZE_ID = "60x24-g1";

/** The size whose images are the product gallery (products.ts `images`). */
const GALLERY_SIZE_ID = "60x24-g1";

/**
 * Each other size's own images, in the order its section on the page shows them (its first image is
 * the card's representative image). A size missing here, with no gallery either, gets a text-only card.
 */
const SIZE_IMAGES: Readonly<Record<string, readonly string[]>> = {
  "40x24-g1": BLOCK_40X24_SECTION_IMAGES,
  "80x24-g1": BLOCK_80X24_SECTION_IMAGES,
  "90x24-g1": BLOCK_90X24_SECTION_IMAGES,
  "100x24-g1": BLOCK_100X24_SECTION_IMAGES,
  "120x24-g1": BLOCK_120X24_SECTION_IMAGES,
};

/** A layout line for a size, as the owner's selector brief words it (2026-12-15). */
const SIZE_LAYOUT: Readonly<Record<string, string>> = {
  "40x24-g1": "Sleeping-only layout",
};

/**
 * One size in the selector (WorkmenSizeSelector.tsx). Workmen Accommodation's sizes are G+1 blocks and
 * set every field. A single-storey size (the Portable Canteen Cabin for Workers, workmenDiningHall.ts) leaves
 * out `floors`, `configuration` and `totalArea`: the selector then shows its dimensions, floor area and
 * `layoutSummary` instead of the G+1 rows.
 */
export interface WorkmenSizeOption {
  /** Stable key, the same as WORKMEN_BLOCK_SIZES and the price options, e.g. "60x24-g1". */
  id: string;
  /** "60 × 24 ft G+1": the card label and the size sent with the enquiry. */
  label: string;
  /** "60 × 24 ft" */
  footprint: string;
  /** "G+1"; left out for a single-storey size. */
  floors?: string;
  /** "G+1 (ground floor + one upper floor)"; left out for a single-storey size. */
  configuration?: string;
  /** "1,440 sq ft": gross area of one floor (outside footprint); a single-storey size's floor area. */
  areaPerFloor: string;
  /** "2,880 sq ft": gross area of all floors together; left out for a single-storey size. */
  totalArea?: string;
  /** A layout line, where the owner gave one (the 40 × 24 ft sleeping-only block). */
  layout?: string;
  /**
   * The owner's layout sentence for a single-storey size, shown as its own "Layout" row, e.g. "Two
   * bench tables, a serving counter at one end, and one handwash point near the entrance."
   */
  layoutSummary?: string;
  /**
   * How many people a single-storey size sleeps, as the owner words it, e.g. "6 people", shown as its own
   * "Sleeps" row (the Portable Worker Sleeping Cabin, standaloneSleepingCabinSizes.ts).
   */
  sleeps?: string;
  /**
   * The furnishings a single-storey size's price includes, as the owner lists them, shown as a list in a
   * "Furnishings included" row (the Portable Worker Sleeping Cabin).
   */
  furnishings?: readonly string[];
  /**
   * The GST-inclusive base building price, formatted by formatINR, or undefined for a size listed
   * without a price: that size shows "Request a Site Quote" in its place.
   */
  price?: string;
  /** The size's images, in order; empty for a size with no confirmed image (text-only card). */
  images: string[];
}

/**
 * The selector's options for `sku`, in the size table's order, or undefined when the page shows no
 * selector: any other SKU, or no price options (which also means the SKU became purchasable, so its
 * page shows its one fixed price instead).
 *
 * `galleryImages` is the product page's gallery list (resolved URLs), used for the 60 × 24 ft block.
 */
export function workmenSizeOptions({
  sku,
  priceOptions,
  galleryImages,
}: {
  sku: string | undefined;
  priceOptions: QuoteOnlyPriceOptions | undefined;
  galleryImages: readonly string[];
}): WorkmenSizeOption[] | undefined {
  if (sku !== WORKMEN_SIZE_SELECTOR_SKU || !priceOptions) return undefined;
  return WORKMEN_BLOCK_SIZES.map((size) => {
    const basePrice = quoteOnlyPriceOption(priceOptions, size.id)?.basePrice;
    const layout = SIZE_LAYOUT[size.id];
    return {
      id: size.id,
      label: blockLabel(size),
      footprint: footprintLabel(size),
      floors: floorsLabel(size),
      configuration: size.configuration,
      areaPerFloor: formatSqFt(grossAreaPerFloorSqFt(size)),
      totalArea: formatSqFt(totalGrossAreaSqFt(size)),
      ...(layout ? { layout } : {}),
      ...(basePrice !== undefined ? { price: formatINR(sellPrice(basePrice)) } : {}),
      images: [...(size.id === GALLERY_SIZE_ID ? galleryImages : (SIZE_IMAGES[size.id] ?? []))],
    };
  });
}
