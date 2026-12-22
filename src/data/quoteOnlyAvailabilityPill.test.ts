import { describe, it, expect } from "vitest";
import { products } from "./products";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { readFileSync } from "node:fs";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill, skusWithoutAvailabilityPill } from "./quoteOnlyAvailabilityPill";

/**
 * The rule behind quoteOnlyAvailabilityPill.ts, for every SKU listed there (no product list here, so a new
 * entry needs no edit to this file): only a quote-only page may drop its availability pill, and a SKU that
 * is sold online always keeps its "Available to Order" pill, whatever the list says.
 */
describe("quote-only pages without an availability pill", () => {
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

/**
 * Owner, 2026-12-21: "show available to order in all the products not made on order". Every availability
 * pill (product card, gallery image, product page, size-variant page) reads the one shared label, and the
 * homepage's featured cards no longer say "Made to order". Comments are stripped so only rendered code counts.
 */
describe("every product reads Available to Order, never Made to Order", () => {
  const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const files = [
    "src/components/products/ProductCard.tsx",
    "src/components/products/ProductGallery.tsx",
    "src/views/ProductDetailServer.tsx",
    "src/views/ProductVariantView.tsx",
    "src/components/home/FeaturedProducts.tsx",
  ];

  it("uses the one label for every product", () => {
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
  });

  it("renders no Made to Order wording on any pill or card", () => {
    for (const file of files) {
      const code = stripComments(readFileSync(file, "utf8"));
      expect({ file, madeToOrder: /made to order/i.test(code) }).toEqual({ file, madeToOrder: false });
    }
  });

  it("puts the shared label on every pill instead of a purchasable / quote-only switch", () => {
    for (const file of files.slice(0, 4)) {
      const code = stripComments(readFileSync(file, "utf8"));
      expect({ file, label: code.includes("{AVAILABILITY_PILL_LABEL}") }).toEqual({ file, label: true });
    }
  });
});
