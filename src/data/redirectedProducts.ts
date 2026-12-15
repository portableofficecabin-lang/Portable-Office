/**
 * PRODUCT URLS THAT 301 TO ANOTHER PRODUCT — one product sold from two URLs, folded into one page.
 *
 * Steel Portable Cabin (id 46, POC-PC-STEEL, /products/steel-portable-cabin) → MS Portable Cabin
 * (id 11, POC-PC-MSPC, /products/ms-portable-cabin). The owner confirmed on 2026-12-04 that the two
 * are the same product, at the same ₹5,19,200 incl. GST, and on 2026-12-08 asked for the Steel URLs to
 * 301 to MS Portable Cabin. MS Portable Cabin is the one Google Shopping offer and keeps its
 * submitted id (POC-PC-MSPC), so its page is the one URL kept; the Steel URL 301s to it.
 * This fold changes links only: the MS page's specifications and price box stay as they are (its
 * record names no size for that price, so it says "Confirm size for this price"). Naming the build
 * the price buys is separate work (#412).
 *
 * History, so nobody reads this as a first attempt: the same 301 shipped on 2026-09-04 (a1aef9d1,
 * which also deleted id 46) and the owner reversed it on 2026-09-05 (2c6d1929: "restore the
 * product and remove the conflicting redirect"). This time the owner's briefs of 2026-12-04 and
 * 2026-12-08 ask for the redirect again, and the catalogue record is KEPT (see below).
 *
 * WHAT DOES NOT CHANGE
 *   • The static id 46 record (products.ts), its commerce row (productCommerce.ts) and its feed
 *     exclusion (merchantFeedPolicy.ts, unchanged). Cart lines, checkout, the Razorpay
 *     order route and order history resolve products through getProductById() / getCommerce() on
 *     the static catalogue, so a guest cart that already holds the Steel cabin keeps its name,
 *     price and payability. Nothing in the protected purchase flow reads this file.
 *   • The admin panel (src/views/admin/Products.tsx reads the static catalogue directly).
 *   • The MS Portable Cabin offer: id, SKU, price, availability, feed item and page specifications.
 *
 * WHERE THIS LIST IS USED
 *   • next.config.ts — the one-hop 301 from the old URL and from its .html form, listed before the
 *     generic `/products/:slug.html` rule. A config redirect runs before routing, so it answers
 *     even though the old slug is still prerendered.
 *   • src/lib/products/server.ts — getAllProductsMerged() leaves the redirected product out, so
 *     every server-rendered LISTING (the /products and category grids and their counts, the
 *     portable-cabin range cards, featured and related products) stops linking to a redirect.
 *   • app/sitemap.ts — the old URL is not listed.
 *   • app/product/[...slug]/route.ts — the legacy /product/<old> form goes straight to the target.
 * src/data/redirectedProducts.test.ts keeps these in step and fails on a chain, a loop or a link.
 */
import { getProductSlug, products, type Product } from "@/data/products";

/** Old product slug → the slug of the product page it now 301s to. */
export const REDIRECTED_PRODUCT_SLUGS: Readonly<Record<string, string>> = {
  "steel-portable-cabin": "ms-portable-cabin",
};

/** The slug a redirected product URL now points at, or undefined if the slug is not redirected. */
export function redirectedProductTarget(slug: string): string | undefined {
  return Object.hasOwn(REDIRECTED_PRODUCT_SLUGS, slug) ? REDIRECTED_PRODUCT_SLUGS[slug] : undefined;
}

/** Static catalogue ids whose URL is redirected (derived, so it cannot drift from the slug list). */
export const REDIRECTED_PRODUCT_IDS: ReadonlySet<string> = new Set(
  products.filter((p) => redirectedProductTarget(getProductSlug(p)) !== undefined).map((p) => p.id),
);

/** A product list without the products whose URL 301s elsewhere (order preserved). */
export function withoutRedirectedProducts<T extends Product>(list: T[]): T[] {
  return list.filter(
    (p) => !REDIRECTED_PRODUCT_IDS.has(p.id) && redirectedProductTarget(getProductSlug(p)) === undefined,
  );
}
