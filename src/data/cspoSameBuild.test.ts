import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { products } from "./products";
import { sellPrice } from "@/lib/pricing/gst";
import { CSPO_PRICED_BUILD } from "@/components/products/ConstructionSitePortableOfficeContent";

/**
 * Owner, 2026-12-08: the Construction Site Portable Office (id 15, POC-SOC-CSPO) is the same build as
 * the Standard Site Office Container (id 2, POC-SOC-20ST), and is sold at the same price. POC-SOC-20ST
 * stays the ONE Merchant offer under its already-submitted id; POC-SOC-CSPO stays live and purchasable
 * on its own page but out of the feed as a duplicate. These checks keep the two listings from drifting
 * apart again (they had been ₹3,54,000 vs ₹4,01,200 for the same unit).
 */
describe("Construction Site Portable Office = Standard Site Office Container (owner, 2026-12-08)", () => {
  const cspo = getCommerce("15")!;
  const soc = getCommerce("2")!;
  const cspoProduct = products.find((p) => p.id === "15")!;
  const socProduct = products.find((p) => p.id === "2")!;

  it("keeps both static identities", () => {
    expect([cspo.id, cspo.sku, soc.id, soc.sku]).toEqual(["15", "POC-SOC-CSPO", "2", "POC-SOC-20ST"]);
    expect([cspoProduct.sku, socProduct.sku]).toEqual(["POC-SOC-CSPO", "POC-SOC-20ST"]);
  });

  it("one price: ₹4,01,200 incl. GST on both, and both still purchasable", () => {
    expect(cspo.basePrice).toBe(soc.basePrice);
    expect(sellPrice(cspo.basePrice)).toBe(401200);
    expect(cspo.priceConfirmed).toBe(true);
    expect(isPurchasable("15")).toBe(true);
    expect(isPurchasable("2")).toBe(true);
    // products.ts mirrors the commerce base (every customer surface renders from productCommerce.ts).
    expect(cspoProduct.price).toBe(cspo.basePrice);
  });

  it("one stated build: size and material are the Standard Site Office Container's own text", () => {
    expect(cspo.size).toBe(soc.size);
    expect(cspo.material).toBe(soc.material);
    expect(cspo.size).toBe("20ft x 8ft x 8.5ft (160 sq ft)");
    expect(cspo.feedTitle).not.toMatch(/MS Frame|Insulated Panels|Custom/i);
  });

  it("the CSPO spec rows and features are the SOC-20ST record's, with no ranges left", () => {
    const row = (p: typeof cspoProduct, label: string) => p.specifications.find((s) => s.label === label)?.value;
    for (const label of ["Dimensions", "Floor Area", "Frame", "Insulation", "Door", "Windows"]) {
      expect({ label, value: row(cspoProduct, label) }).toEqual({ label, value: row(socProduct, label) });
    }
    // SOC-20ST's features, less "Wiring done and ready": electrics are listed only once confirmed.
    expect(cspoProduct.features).toEqual(socProduct.features.filter((f) => !/wiring/i.test(f)));
    for (const gone of ["Popular Sizes", "Structure", "Openings", "Flooring", "Electrical", "Mobility"]) {
      expect({ gone, present: cspoProduct.specifications.some((s) => s.label === gone) }).toEqual({ gone, present: false });
    }
    expect(cspoProduct.description).toContain("20 ft x 8 ft x 8.5 ft");
    expect(cspoProduct.description).toContain("Standard Site Office Container");
  });

  it("the page's 'what this price buys' line names the same build and no second price", () => {
    const text = CSPO_PRICED_BUILD.toLowerCase();
    for (const part of ["20 ft x 8 ft x 8.5 ft", "corten steel", "50 mm rockwool", "steel security door", "two reinforced glass windows"]) {
      expect({ part, found: text.includes(part) }).toEqual({ part, found: true });
    }
    expect(CSPO_PRICED_BUILD).not.toMatch(/₹|\d{2},\d{3}/);
  });

  it("the guide's larger builds and fit-outs are headed as options, not as the unit sold at this price", () => {
    const src = readFileSync(join(process.cwd(), "src/components/products/ConstructionSitePortableOfficeContent.tsx"), "utf8");
    expect(src).toContain('offer ? "Construction options for offices built to order"');
    expect(src).toContain('offer ? "Typical 40 ft × 10 ft layout (built to order)"');
    expect(src).toContain('offer ? "Comfort, productivity and safety options"');
    expect(src).toContain("they are not included in the price on this page");
    expect(src).toContain('href="/products/standard-site-office-container"');
  });

  it("states no flooring, electrics or extras as included until the owner confirms them (owner, 2026-12-08)", () => {
    const stated = [
      cspo.size, cspo.material, cspo.feedTitle, cspoProduct.description, cspoProduct.shortDescription,
      ...cspoProduct.features, ...cspoProduct.specifications.map((s) => `${s.label} ${s.value}`), CSPO_PRICED_BUILD,
    ].join(" | ");
    const claim = /wiring|electric|MCB|\bLED\b|socket|\bAC\b|air.?condition|flooring|vinyl|marine ply|furnish|furniture|toilet incl|pantry incl/i;
    expect({ claim: stated.match(claim)?.[0] ?? null }).toEqual({ claim: null });
  });

  it("Google gets ONE offer: POC-SOC-20ST fed, POC-SOC-CSPO held as its duplicate", () => {
    expect(feedExclusionFor("POC-SOC-20ST")).toBeUndefined();
    expect(feedEligible().some((c) => c.sku === "POC-SOC-20ST")).toBe(true);
    const hold = feedExclusionFor("POC-SOC-CSPO");
    expect(hold?.category).toBe("duplicate");
    expect(hold?.reason).toContain("POC-SOC-20ST");
  });
});
