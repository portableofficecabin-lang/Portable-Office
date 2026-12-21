import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { MARKETING_OFFICE_FAQS } from "@/components/products/MarketingOfficeContent";
import { PREFAB_MARKETING_OFFICE_FAQS } from "@/components/products/PrefabMarketingOfficeContent";

/**
 * Marketing Office (id 43, POC-MO-CNTR) and Prefab Marketing Office (id 44, POC-PMO-165): enquiry-only.
 *
 * Owner, 2026-12-18: "Prepare a separate draft PR to convert Marketing Office and Prefab Marketing Office
 * into enquiry-only listings, but do not merge it", and "Retain oversized, multi-module, G+1 and G+2
 * products as enquiry-only until their complete delivery costs are confirmed". Both buildings are several
 * loads with crane placement or days of on-site assembly, which the flat per-order PIN-zone delivery
 * charge cannot cover. Their prices do not change: the pages show the same GST-inclusive figures as
 * display-only content, with no Add to Cart, no JSON-LD offer and no Merchant feed item.
 */

const SKUS = { "43": "POC-MO-CNTR", "44": "POC-PMO-165" } as const;
const LISTED = { "43": "₹84,00,000", "44": "₹1,16,00,000" } as const;
const BASE = { "43": 7118644, "44": 9830508.47 } as const;
const CONTENT = {
  "43": "src/components/products/MarketingOfficeContent.tsx",
  "44": "src/components/products/PrefabMarketingOfficeContent.tsx",
} as const;

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("Marketing Office and Prefab Marketing Office: enquiry-only (owner, 2026-12-18)", () => {
  for (const id of ["43", "44"] as const) {
    const sku = SKUS[id];

    it(`${sku}: keeps its commerce identity and base price`, () => {
      const c = getCommerce(id)!;
      expect({ id: c.id, sku: c.sku, basePrice: c.basePrice, kind: c.kind, inStock: c.inStock }).toEqual({
        id,
        sku,
        basePrice: BASE[id],
        kind: "product",
        inStock: true,
      });
      expect(getProductById(id)?.sku).toBe(sku);
    });

    it(`${sku}: cannot be bought online and is not a Merchant feed item`, async () => {
      expect(getCommerce(id)!.priceConfirmed).toBe(false);
      expect(isPurchasable(id)).toBe(false);
      expect(isOutrightSale(id)).toBe(false);
      expect(feedEligible().map((c) => c.sku)).not.toContain(sku);
      const xml = await merchantFeedGET().text();
      expect(xml).not.toContain(sku);
    });

    it(`${sku}: shows the same ${LISTED[id]} as one display-only listed price`, () => {
      const price = quoteOnlyPackagePrice(sku, false)!;
      expect(price.label).toBe("Listed price");
      expect(price.basePrice).toBe(getCommerce(id)!.basePrice);
      expect(packagePriceInclGst(price)).toBe(LISTED[id]);
      expect(formatINR(sellPrice(getCommerce(id)!.basePrice))).toBe(LISTED[id]);
      // Shown only while it cannot be bought; never also as size or layout options.
      expect(quoteOnlyPackagePrice(sku, true)).toBeUndefined();
      expect(quoteOnlyPriceOptions(sku, false)).toBeUndefined();
      expect(quoteOnlyLayoutPrices(sku, false)).toBeUndefined();
    });

    it(`${sku}: states no delivery window; the quotation confirms it`, () => {
      expect(quoteOnlyDeliveryNote(sku, false)).toMatch(/^Dispatch, delivery and (installation|assembly) timelines are confirmed in your quotation\.$/);
    });

    it(`${sku}: page copy carries no ₹ figure and no online-purchase or fixed-dispatch wording`, () => {
      const faqs = id === "43" ? MARKETING_OFFICE_FAQS : PREFAB_MARKETING_OFFICE_FAQS;
      const text = [read(CONTENT[id]).replace(/^\s*\/\/.*$/gm, ""), ...faqs.map((f) => f.answer)].join("\n");
      expect(text).not.toMatch(/₹/);
      expect(text).not.toMatch(/bought online|online order|at checkout|7–10 working days/i);
      const features = getProductById(id)!.features ?? [];
      expect(features.join("\n")).not.toMatch(/bought online|7–10 working days/i);
    });
  }
});
