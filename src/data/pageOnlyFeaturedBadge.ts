/**
 * PRODUCT PAGES THAT SHOW A "FEATURED" BADGE OVER THE MAIN IMAGE WITHOUT BEING A FEATURED PRODUCT.
 *
 * The gallery's top-left "Featured" badge (ProductGallery.tsx) normally follows `product.featured`, which
 * also puts a product in the homepage Featured section and badges its listing card. A SKU listed here gets
 * the same badge, in the same style and position, over the main image of its own product page only. Its
 * `featured` flag, the homepage, its listing card and every other page are unchanged, and so is the rule
 * for every product not listed here.
 *
 * Display only: it does not make the SKU purchasable, add a price or a structured-data offer, change its
 * stock flag or put it in the Merchant feed. Keyed by SKU, the stable commerce identity.
 */
const PAGE_ONLY_FEATURED_BADGE: ReadonlySet<string> = new Set([
  // Used 20 ft Shipping Container, As-Is Grade (id 29, enquiry-only), owner 2026-12-22: "Show a Featured
  // badge and an Available to Order badge over the main product image, styled and positioned like the
  // Executive Cabin."
  "POC-SC-KRMG",
]);

/** True when the product page's main image shows the "Featured" badge. */
export function showsFeaturedBadge(sku: string | undefined, featured: boolean | undefined): boolean {
  if (featured) return true;
  return sku !== undefined && PAGE_ONLY_FEATURED_BADGE.has(sku);
}

/** The SKUs listed above (for tests). */
export function skusWithPageOnlyFeaturedBadge(): string[] {
  return [...PAGE_ONLY_FEATURED_BADGE];
}
