import { describe, it, expect } from "vitest";
import { products } from "./products";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { showsAvailabilityPill, skusWithoutAvailabilityPill } from "./quoteOnlyAvailabilityPill";

/**
 * The rule behind quoteOnlyAvailabilityPill.ts, for every SKU listed there (no product list here, so a new
 * entry needs no edit to this file): only a quote-only page may drop its "Made to Order" pill, and a SKU that
 * is sold online always keeps its "Available to Order" pill, whatever the list says.
 */
describe("quote-only pages without a Made to Order pill", () => {
  const listed = new Set(skusWithoutAvailabilityPill());
  const bySku = new Map(products.map((p) => [getCommerce(p.id)?.sku, p] as const));
  const fedSkus = new Set(feedEligible().map((c) => c.sku));

  it("lists only real catalogue SKUs that are enquiry-only and not in the Merchant feed", () => {
    expect(listed.size).toBeGreaterThan(0);
    for (const sku of listed) {
      const product = bySku.get(sku);
      expect({ sku, exists: product !== undefined }).toEqual({ sku, exists: true });
      expect({ sku, purchasable: isPurchasable(product!.id), fed: fedSkus.has(sku) }).toEqual({ sku, purchasable: false, fed: false });
      expect({ sku, pill: showsAvailabilityPill(sku, false) }).toEqual({ sku, pill: false });
    }
  });

  it("never hides the pill of a purchasable SKU, and leaves every unlisted product page unchanged", () => {
    for (const product of products) {
      const sku = getCommerce(product.id)?.sku;
      expect({ sku, soldOnline: showsAvailabilityPill(sku, true) }).toEqual({ sku, soldOnline: true });
      if (sku === undefined || !listed.has(sku)) {
        expect({ sku, pill: showsAvailabilityPill(sku, isPurchasable(product.id)) }).toEqual({ sku, pill: true });
      }
    }
    expect(showsAvailabilityPill(undefined, false)).toBe(true);
  });
});
