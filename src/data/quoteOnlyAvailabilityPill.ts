/**
 * The availability pill's wording, the same for EVERY product: on the product card, the gallery's main
 * image, the delivery line of the product page and the size-variant page. Owner, 2026-12-21: "show
 * available to order in all the products not made on order the products are available". A quote-only SKU
 * used to read "Made to Order"; it now reads the same as a SKU sold online.
 *
 * Display wording only. It does not change what can be bought online (isPurchasable), the price, the cart,
 * the checkout, the Merchant feed or the JSON-LD availability: a quote-only SKU still shows its WhatsApp and
 * Call buttons and no Add to Cart.
 */
export const AVAILABILITY_PILL_LABEL = "Available to Order";

/**
 * QUOTE-ONLY PRODUCT PAGES THAT SHOW NO AVAILABILITY PILL.
 *
 * A product page normally shows an availability pill twice: on the gallery's main image
 * (ProductGallery.tsx) and beside the delivery line above the enquiry buttons (ProductDetailServer.tsx).
 * Every SKU reads AVAILABILITY_PILL_LABEL (above). For a SKU listed here, both pills are left out of its
 * own product page. Product cards elsewhere are unchanged.
 *
 * Keyed by SKU, the stable commerce identity. Applied ONLY while the SKU is not purchasable: a
 * purchasable SKU always keeps its "Available to Order" pill, so an entry left here can never hide the
 * availability of a product that is sold online. Remove the entry when the SKU is sold online.
 */
const QUOTE_ONLY_NO_AVAILABILITY_PILL: ReadonlySet<string> = new Set([
  // Tool Store Container with Issue Counter (id 54), owner 2026-12-18: "Remove the Made to Order pill from
  // this product page without affecting other products."
  "POC-TCIC-2008",
]);

/** False only for a quote-only SKU listed above: its product page shows no availability pill. */
export function showsAvailabilityPill(sku: string | undefined, purchasable: boolean): boolean {
  if (!sku || purchasable) return true;
  return !QUOTE_ONLY_NO_AVAILABILITY_PILL.has(sku);
}

/** The SKUs listed above (for tests). */
export function skusWithoutAvailabilityPill(): string[] {
  return [...QUOTE_ONLY_NO_AVAILABILITY_PILL];
}
