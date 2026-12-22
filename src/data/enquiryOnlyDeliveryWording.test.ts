import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

import { getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { products } from "./products";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { publishedFamilies, publishedVariants, variantIsPurchasable } from "./productFamilies";

/**
 * An enquiry-only page states no dispatch window that its own record contradicts (2026-12-21).
 *
 * · Used 20 ft As-Is container (POC-SC-KRMG, enquiry-only since #530): its page says the dispatch date is
 *   confirmed in the written quotation, but the template still printed "Dispatch 7–10 working days + 1–10
 *   working days transit" and an "8–20 Working Days" delivery chip. A quoteOnlyDeliveryNotes.ts entry
 *   replaces both, as it already does for MSCO, SSC, WDH and the two Marketing Offices.
 * · Container Office size pages (ProductVariantView): an enquiry-only size says "Delivery: Set out in your
 *   written quotation", yet the header line always printed "Dispatch 7–10 working days + transit". The
 *   window is now printed only for a size sold online, so the live 20 × 10 ft offer keeps it unchanged.
 */
const KRMG_ID = "29";
const KRMG_SKU = "POC-SC-KRMG";

describe("Used 20 ft As-Is container states no delivery window while enquiry-only", () => {
  it("shows its delivery note instead of the 7–10 day line and the 8–20 day chip", () => {
    expect(isPurchasable(KRMG_ID)).toBe(false);
    expect(getCommerce(KRMG_ID)?.sku).toBe(KRMG_SKU);
    expect(quoteOnlyDeliveryNote(KRMG_SKU, isPurchasable(KRMG_ID))).toBe(
      "Dispatch date, transport and unloading are confirmed in your written quotation.",
    );
    // Gone again the moment the unit is sold online, so a sold unit always shows its real window.
    expect(quoteOnlyDeliveryNote(KRMG_SKU, true)).toBeUndefined();
  });

  it("agrees with the page's own Dispatch Time and Delivery rows", () => {
    const krmg = products.find((p) => p.id === KRMG_ID)!;
    const spec = (label: string) => krmg.specifications.find((s) => s.label === label)?.value ?? "";
    expect(spec("Dispatch Time")).toMatch(/written quotation/);
    expect(spec("Delivery")).toMatch(/quoted for your site/);
  });
});

describe("Container Office size pages print the dispatch window only for a size sold online", () => {
  const view = readFileSync("src/views/ProductVariantView.tsx", "utf8");
  const WINDOW = "working days + transit`}</span>";

  it("gates the header window on the same purchasable flag as the price and the CTAs", () => {
    expect(view.split(WINDOW).length - 1).toBe(1);
    const at = view.indexOf(WINDOW);
    const gate = view.lastIndexOf("{purchasable && (", at);
    expect(gate).toBeGreaterThan(view.lastIndexOf("Pan-India Delivery", at));
    expect(view).toContain("const purchasable = variantIsPurchasable(family, variant) && isOutrightSale(variant.variantId);");
  });

  it("every enquiry-only size has its own quotation wording; every size sold online keeps the window", () => {
    let enquiry = 0;
    let online = 0;
    for (const family of publishedFamilies()) {
      for (const variant of publishedVariants(family)) {
        const sold = variantIsPurchasable(family, variant) && isOutrightSale(variant.variantId);
        if (sold) { online += 1; continue; }
        enquiry += 1;
        const days = getCommerce(variant.variantId)?.deliveryDays ?? "";
        expect({ variant: variant.variantId, days, quoted: /quotation/i.test(days) }).toEqual({ variant: variant.variantId, days, quoted: true });
      }
    }
    expect(online).toBeGreaterThan(0);
    expect(enquiry).toBeGreaterThan(0);
  });
});
