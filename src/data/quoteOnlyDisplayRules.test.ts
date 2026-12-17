import { describe, it, expect } from "vitest";

import { PRODUCT_COMMERCE, feedEligible, isOutrightSale, isPurchasable } from "./productCommerce";
import { quoteOnlyDeliveryNote, skusWithQuoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyLayoutPrices, skusWithQuoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { quoteOnlyPackagePrice, skusWithQuoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";

/**
 * One rule for every display-only price or note on an enquiry-only page (2026-12-17).
 *
 * The four quote-only modules hold prices and notes that may be shown only on pages that cannot be bought
 * online: never next to Add to Cart, in JSON-LD offers or in the Merchant feed (no second ₹ on a fed page).
 * Several page tests used to pin each module's full SKU list, so every new enquiry-only page had to edit
 * other pages' tests, and pages built on parallel branches always collided there. Those tests now check
 * only their own SKU. This file checks the rule itself for EVERY SKU in each module, including any added
 * later, so no list needs updating and a wrong entry still fails.
 */
const MODULES = {
  "quoteOnlyPackagePrices.ts": { skus: skusWithQuoteOnlyPackagePrice(), get: quoteOnlyPackagePrice },
  "quoteOnlyPriceOptions.ts": { skus: skusWithQuoteOnlyPriceOptions(), get: quoteOnlyPriceOptions },
  "quoteOnlyLayoutPrices.ts": { skus: skusWithQuoteOnlyLayoutPrices(), get: quoteOnlyLayoutPrices },
  "quoteOnlyDeliveryNotes.ts": { skus: skusWithQuoteOnlyDeliveryNote(), get: quoteOnlyDeliveryNote },
} as const;

describe("quote-only display prices and notes: one rule for every SKU", () => {
  const fed = new Set(feedEligible().map((c) => c.sku));

  for (const [module, { skus, get }] of Object.entries(MODULES)) {
    it(`${module}: every SKU is one catalogue product that cannot be bought online and is never fed`, () => {
      expect(skus.length).toBeGreaterThan(0);
      expect(new Set(skus).size).toBe(skus.length);
      for (const sku of skus) {
        const records = PRODUCT_COMMERCE.filter((c) => c.sku === sku);
        expect({ module, sku, records: records.length }).toEqual({ module, sku, records: 1 });
        const c = records[0];
        expect({ module, sku, purchasable: isPurchasable(c.id), outright: isOutrightSale(c.id), fed: fed.has(sku) }).toEqual({
          module,
          sku,
          purchasable: false,
          outright: false,
          fed: false,
        });
      }
    });

    it(`${module}: shown only while the product is not sold online`, () => {
      for (const sku of skus) {
        expect({ module, sku, shown: get(sku, false) !== undefined }).toEqual({ module, sku, shown: true });
        expect({ module, sku, shownWhenBuyable: get(sku, true) !== undefined }).toEqual({ module, sku, shownWhenBuyable: false });
      }
      expect(get(undefined, false)).toBeUndefined();
    });
  }

  it("a product has at most one kind of display price (package, options or layouts)", () => {
    const priced = [
      ...skusWithQuoteOnlyPackagePrice(),
      ...skusWithQuoteOnlyPriceOptions(),
      ...skusWithQuoteOnlyLayoutPrices(),
    ];
    const twice = priced.filter((sku, i) => priced.indexOf(sku) !== i);
    expect(twice).toEqual([]);
  });
});
