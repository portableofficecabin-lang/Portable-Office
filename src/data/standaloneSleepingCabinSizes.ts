/**
 * The size selector at the top of /products/standalone-sleeping-cabin (Portable Worker Sleeping Cabin,
 * id 49, POC-SSC). Owner's page copy, 2026-12-17: "When customers change size, update the gallery,
 * dimensions, furnishing package, and GST-inclusive price together, and carry the selected size into the
 * enquiry form." Gallery order: "Front corner → full side → bunk-and-locker interior → floor plan. Keep
 * images free of overlaid labels."
 *
 * The page reuses the Workmen Accommodation size selector (WorkmenSizeSelector.tsx) in its single-storey
 * form, as the Portable Canteen Cabin for Workers does (workmenDiningHall.ts): one card per size, and one
 * selected-size state that drives the card highlight, the gallery, the dimensions, the floor area, how
 * many people the size sleeps, its furnishings, the price and the size sent with the enquiry.
 *
 * Nothing here is a new source of truth. Each option is assembled from the existing ones:
 *   - the size, floor area, sleeps, furnishings and price from the owner's display-only price options
 *     (quoteOnlyPriceOptions.ts), the price formatted with the site's one GST arithmetic (sellPrice),
 *     and only while the SKU is not purchasable;
 *   - the images: the 20 × 10 ft cabin's are the product gallery (products.ts), the 30 × 10 ft cabin's
 *     are listed below.
 *
 * Which images show which size (the owner, 2026-12-17: "depending on the image you decide what size it
 * is"; all six are ChatGPT views with signed C2PA in each original):
 *   - 20 × 10 ft: the front corner and full side live since #478 (2026-12-15). Two windows on the long
 *     side, a door near one end of it, and the proportions of a 20 ft unit. Its interior view (the shorter
 *     room) is no longer shown: owner, 2026-12-22, "Hide interior for 20×10", because it does not match
 *     the furnished package (below). The file stays in public/.
 *   - 30 × 10 ft: the owner's three views of 2026-12-17. Four windows along the long side, a door in the
 *     end wall, and a longer room with eight lockers.
 * The owner on the interiors ("there are 2 interior so in the smaller size show the interior",
 * 2026-12-17) first gave each size its own. Neither interior is the exact furnished package: the
 * 20 × 10 ft view shows four bunks and four lockers and no table (the package has three bunks, six lockers
 * and a folding table), the 30 × 10 ft view more bunks than the package's four. On 2026-12-22 the owner
 * chose to hide the 20 × 10 ft interior; the 30 × 10 ft cabin keeps its own. No floor plan was supplied
 * for either size.
 *
 * DISPLAY ONLY: no cart, no checkout line, no JSON-LD offer, no Merchant feed item. The SKU stays
 * enquiry-only; both sizes ask for a site quote.
 */
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { optionAreaPerFloorSqFt, optionLabel, type QuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { formatSqFt } from "./workmenAccommodationSizes";
import type { WorkmenSizeOption } from "./workmenSizeSelector";

/** The SKU whose page shows the sleeping cabin size selector. */
export const SLEEPING_CABIN_SKU = "POC-SSC";

/**
 * The size selected when the page loads, on the server and on the client alike (so hydration matches).
 * The 20 × 10 ft cabin: the first row of the owner's table, and its images are the product gallery, which
 * is also the page's og:image and the Product JSON-LD image, so the image shown first is the one the
 * markup names.
 */
export const SLEEPING_CABIN_DEFAULT_SIZE_ID = "20x10";

/** The radio group of the page's one selector (Workmen Accommodation keeps the selector's default name). */
export const SLEEPING_CABIN_RADIO_GROUP = "standalone-sleeping-cabin-size";

/** The size whose images are the product gallery (products.ts `images`). */
const GALLERY_SIZE_ID = "20x10";

/**
 * The 30 × 10 ft cabin's images, in the owner's order: the front (the end wall with its door, a 3:2 view
 * that also makes the size card's image), the corner view along the full side, then the interior.
 */
export const SLEEPING_CABIN_30X10_IMAGES = [
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-30x10-front.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-30x10-side.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-30x10-interior.webp",
] as const;

/** Each other size's own images, in gallery order (its first image is the card's representative image). */
const SIZE_IMAGES: Readonly<Record<string, readonly string[]>> = {
  "30x10": SLEEPING_CABIN_30X10_IMAGES,
};

/**
 * The selector's options for `sku`, in the owner's table order (20 × 10 ft, then 30 × 10 ft), or
 * undefined when the page shows no sleeping cabin selector: any other SKU, or no price options (which
 * also means the SKU became purchasable, so its page shows its one fixed price instead).
 *
 * `galleryImages` is the product page's gallery list (resolved URLs), used for the 20 × 10 ft cabin.
 */
export function sleepingCabinSizeOptions({
  sku,
  priceOptions,
  galleryImages,
}: {
  sku: string | undefined;
  priceOptions: QuoteOnlyPriceOptions | undefined;
  galleryImages: readonly string[];
}): WorkmenSizeOption[] | undefined {
  if (sku !== SLEEPING_CABIN_SKU || !priceOptions) return undefined;
  return priceOptions.options.map((option) => ({
    id: option.id,
    label: optionLabel(option),
    footprint: optionLabel(option),
    areaPerFloor: formatSqFt(optionAreaPerFloorSqFt(option)),
    ...(option.sleeps ? { sleeps: option.sleeps } : {}),
    ...(option.furnishings && option.furnishings.length > 0 ? { furnishings: option.furnishings } : {}),
    ...(option.basePrice !== undefined ? { price: formatINR(sellPrice(option.basePrice)) } : {}),
    images: [...(option.id === GALLERY_SIZE_ID ? galleryImages : (SIZE_IMAGES[option.id] ?? []))],
  }));
}
