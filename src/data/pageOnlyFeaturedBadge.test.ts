import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { products } from "./products";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { showsFeaturedBadge, skusWithPageOnlyFeaturedBadge } from "./pageOnlyFeaturedBadge";

/**
 * The rule behind pageOnlyFeaturedBadge.ts: a listed SKU shows the "Featured" badge over the main image of
 * its own product page, and nothing else changes. Its `featured` flag (homepage Featured section, listing
 * card badge) stays as it is, and every unlisted product, the Executive Cabin and the Merchant-fed products
 * included, keeps exactly the badge its own `featured` flag gives it.
 */
describe("page-only Featured badge", () => {
  const listed = new Set(skusWithPageOnlyFeaturedBadge());
  const skuOf = (id: string) => getCommerce(id)?.sku;

  it("lists only real catalogue SKUs that are enquiry-only, not featured and not in the Merchant feed", () => {
    const fed = new Set(feedEligible().map((c) => c.sku));
    expect(listed.size).toBeGreaterThan(0);
    for (const sku of listed) {
      const product = products.find((p) => skuOf(p.id) === sku);
      expect({ sku, found: Boolean(product) }).toEqual({ sku, found: true });
      expect({
        sku,
        featured: product!.featured,
        purchasable: isPurchasable(product!.id),
        fed: fed.has(sku),
      }).toEqual({ sku, featured: false, purchasable: false, fed: false });
    }
  });

  it("leaves every unlisted product's badge exactly as its featured flag sets it", () => {
    for (const p of products) {
      const sku = skuOf(p.id);
      if (sku && listed.has(sku)) continue;
      expect({ id: p.id, badge: showsFeaturedBadge(sku, p.featured) }).toEqual({ id: p.id, badge: Boolean(p.featured) });
    }
  });

  it("changes no Merchant-fed product or the Executive Cabin", () => {
    for (const c of feedEligible()) {
      expect({ sku: c.sku, listed: listed.has(c.sku) }).toEqual({ sku: c.sku, listed: false });
      // A size variant has no product record of its own; its page (ProductVariantView) is not touched here.
      const p = products.find((x) => x.id === c.id);
      if (!p) continue;
      expect({ sku: c.sku, badge: showsFeaturedBadge(c.sku, p.featured) }).toEqual({ sku: c.sku, badge: Boolean(p.featured) });
    }
    const executive = products.find((p) => p.id === "1")!;
    expect(showsFeaturedBadge(skuOf("1"), executive.featured)).toBe(true);
  });

  it("is applied on the product page's main image only, never to the homepage or the listing card", () => {
    const page = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");
    expect(page).toContain("showsFeaturedBadge(commerce?.sku, product.featured)");
    expect(page).not.toMatch(/featured[=:]\s*\{?product\.featured\b/);
    for (const file of ["src/components/home/FeaturedProducts.tsx", "src/components/products/ProductCard.tsx"]) {
      expect(readFileSync(join(process.cwd(), file), "utf8")).not.toContain("pageOnlyFeaturedBadge");
    }
  });
});
