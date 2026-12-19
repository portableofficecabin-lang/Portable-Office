/**
 * The size selector at the top of /products/prefab-workmen-dining-hall (Portable Canteen Cabin for Workers,
 * id 52, POC-WDH). Owner's page copy, 2026-12-17: "Use the two sizes as selectable options on one
 * product page. When a customer changes the size, update the image gallery, dimensions, layout summary,
 * and GST-inclusive price together. Pass the selected size into the Request a Site Quote form. Show each
 * size's exterior first, then its interior, handwash detail, and floor plan where available. Keep the
 * images free of overlaid labels."
 *
 * The page reuses the Workmen Accommodation size selector (WorkmenSizeSelector.tsx) in its single-storey
 * form: one card per size, and one selected-size state that drives the card highlight, the gallery, the
 * dimensions, the floor area, the layout, the price and the size sent with the enquiry.
 *
 * Nothing here is a new source of truth. Each option is assembled from the existing ones:
 *   - the size, floor area, layout and price from the owner's display-only price options
 *     (quoteOnlyPriceOptions.ts), the price formatted with the site's one GST arithmetic (sellPrice),
 *     and only while the SKU is not purchasable;
 *   - the images: the 40 × 12 ft hall's are the product gallery (products.ts), the 20 × 10 ft cabin's
 *     are listed below. Each set starts with an exterior and ends with the interior; no floor plan was
 *     supplied for either size.
 *
 * DISPLAY ONLY: no cart, no checkout line, no JSON-LD offer, no Merchant feed item. The SKU stays
 * enquiry-only; both sizes ask for a site quote.
 */
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { optionAreaPerFloorSqFt, optionLabel, type QuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { formatSqFt } from "./workmenAccommodationSizes";
import type { WorkmenSizeOption } from "./workmenSizeSelector";

/** The SKU whose page shows the dining hall size selector. */
export const DINING_HALL_SKU = "POC-WDH";

/**
 * The size selected when the page loads, on the server and on the client alike (so hydration matches).
 * The 40 × 12 ft hall: its images are the product gallery, which is also the page's og:image and the
 * Product JSON-LD image, so the image shown first is the one the markup names, and it is an exterior.
 */
export const DINING_HALL_DEFAULT_SIZE_ID = "40x12";

/** The size whose images are the product gallery (products.ts `images`). */
const GALLERY_SIZE_ID = "40x12";

/**
 * The 20 × 10 ft cabin's images, in the owner's order "exterior first, then its interior": the three
 * exteriors the owner added on 2026-12-17 (three-quarter, entrance end, rear end), then the interior view.
 * The first is the size card's image.
 */
export const DINING_HALL_20X10_IMAGES = [
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-three-quarter.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-entrance.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-rear.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-interior.webp",
] as const;

/** Each other size's own images, in gallery order (its first image is the card's representative image). */
const SIZE_IMAGES: Readonly<Record<string, readonly string[]>> = {
  "20x10": DINING_HALL_20X10_IMAGES,
};

/**
 * The selector's options for `sku`, in the owner's table order (20 × 10 ft, then 40 × 12 ft), or
 * undefined when the page shows no dining hall selector: any other SKU, or no price options (which also
 * means the SKU became purchasable, so its page shows its one fixed price instead).
 *
 * `galleryImages` is the product page's gallery list (resolved URLs), used for the 40 × 12 ft hall.
 */
export function diningHallSizeOptions({
  sku,
  priceOptions,
  galleryImages,
}: {
  sku: string | undefined;
  priceOptions: QuoteOnlyPriceOptions | undefined;
  galleryImages: readonly string[];
}): WorkmenSizeOption[] | undefined {
  if (sku !== DINING_HALL_SKU || !priceOptions) return undefined;
  return priceOptions.options.map((option) => ({
    id: option.id,
    label: optionLabel(option),
    footprint: optionLabel(option),
    areaPerFloor: formatSqFt(optionAreaPerFloorSqFt(option)),
    ...(option.layout ? { layoutSummary: option.layout } : {}),
    ...(option.basePrice !== undefined ? { price: formatINR(sellPrice(option.basePrice)) } : {}),
    images: [...(option.id === GALLERY_SIZE_ID ? galleryImages : (SIZE_IMAGES[option.id] ?? []))],
  }));
}
