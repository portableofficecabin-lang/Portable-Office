/**
 * QUOTE-ONLY PRODUCT PAGES THAT SHOW NO "MADE TO ORDER" PILL.
 *
 * A product page normally shows an availability pill twice: on the gallery's main image
 * (ProductGallery.tsx) and beside the delivery line above the enquiry buttons (ProductDetailServer.tsx).
 * A purchasable SKU reads "Available to Order"; a quote-only SKU reads "Made to Order". For a SKU listed
 * here, both pills are left out of its own product page. Product cards elsewhere are unchanged.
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
