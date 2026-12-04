import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById } from "./products";
import { getCommerce, getKeySpecs } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { sellPrice } from "../lib/pricing/gst";

/**
 * POC-SC-PNYA ("Used 20 ft Shipping Container (Cargo-Worthy)", id 34) and POC-CC-FS ("Cargo
 * Container for Sale", id 17) describe the same thing: one used, cargo-worthy 20 ft container.
 * No stock, quotation or inspection record on file tells them apart (review of 2026-12-04), so:
 *   - the Peenya page states what its price buys, and nothing wider (no 20 ft / 40 ft range);
 *   - its price and purchasability are untouched until the owner decides how to reconcile them;
 *   - it stays out of the Merchant feed, so Shopping keeps ONE offer (POC-CC-FS) for this unit.
 */
describe("Peenya used 20 ft container listing (POC-SC-PNYA)", () => {
  const commerce = getCommerce("34")!;
  const product = getProductById("34")!;

  it("is the Peenya SKU", () => {
    expect(commerce.sku).toBe("POC-SC-PNYA");
    expect(product.sku).toBe("POC-SC-PNYA");
  });

  it("states the single size and condition the price buys", () => {
    expect(commerce.size).toBe("20 ft");
    const chips = getKeySpecs(commerce);
    expect(chips.find((c) => c.label === "Size")?.value).toBe("20 ft");
    expect(chips.find((c) => c.label === "Condition")?.value).toBe("Used, cargo-worthy");
    // The trust strip under the title reads the first "Size…" specification row.
    const firstSizeRow = (product.specifications ?? []).find((s) => /^size/i.test(s.label));
    expect(firstSizeRow).toEqual({ label: "Size", value: "20 ft" });
    expect(product.specifications?.[1]).toEqual({ label: "Condition", value: "Used, cargo-worthy" });
    expect(product.description).toMatch(/^One used, cargo-worthy 20 ft shipping container\b/);
    expect(product.description).toMatch(/40 ft and high-cube units[^.]*quoted separately/);
  });

  it("keeps its price, purchasability and feed hold unchanged", () => {
    expect(sellPrice(commerce.basePrice)).toBe(165000);
    expect(commerce.priceConfirmed).toBe(true);
    expect(commerce.inStock).toBe(true);
    expect(feedExclusionFor("POC-SC-PNYA")).toBeDefined();
  });

  it("leaves Shopping with one offer for this unit: POC-CC-FS, not POC-SC-PNYA", async () => {
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain("<g:id>POC-SC-PNYA</g:id>");
    const cc = /<item>\s*<g:id>POC-CC-FS<\/g:id>([\s\S]*?)<\/item>/.exec(xml)?.[1] ?? "";
    expect(cc).toContain("<g:price>147500.00 INR</g:price>");
    expect(cc).toContain("<g:condition>used</g:condition>");
  });
});
