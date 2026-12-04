import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";

import { getProductEnquirySizes, productIdsWithEnquirySizes } from "./productEnquirySizes";
import { getProductBySlug, products } from "./products";
import { builtUpAreaSqFt, getFamilyBySlug, publishedVariants } from "./productFamilies";
import { getCommerce, isPurchasable } from "./productCommerce";

/**
 * Container Office (id 10, POC-CO-GEN), owner 2026-12-04: the Specifications table shows only the
 * configuration sold at the fixed price — 25 ft x 14 ft, 350 sq ft, no unverified height — and the
 * other sizes are listed apart, on enquiry, with no ₹ figure.
 */
const containerOffice = getProductBySlug("container-office")!;
const family = getFamilyBySlug("container-office")!;
const pricedSize = publishedVariants(family).find((v) => v.rendersAtParent)!;
const spec = (label: string) => containerOffice.specifications?.find((s) => s.label === label)?.value;

describe("Container Office priced configuration", () => {
  it("is the family's parent-rendered, purchasable 25 ft x 14 ft size", () => {
    expect(containerOffice.id).toBe("10");
    expect(pricedSize.sku).toBe("POC-CO-GEN");
    expect([pricedSize.lengthFt, pricedSize.widthFt]).toEqual([25, 14]);
    expect(isPurchasable("10")).toBe(true);
  });

  it("states 25 ft x 14 ft and the size's own floor area, 350 sq ft", () => {
    expect(spec("Dimensions")).toBe(`L ${pricedSize.lengthFt} ft x W ${pricedSize.widthFt} ft`);
    expect(spec("Floor Area")).toBe(`${builtUpAreaSqFt(pricedSize)} sq ft`);
    expect(builtUpAreaSqFt(pricedSize)).toBe(350);
  });

  it("publishes no height until it is verified (was 'H 9 ft'; family standard 8 ft 6 in)", () => {
    for (const s of containerOffice.specifications ?? []) {
      expect(`${s.label}: ${s.value}`).not.toMatch(/\bH\s*\d|height|\b9\s*ft\b|8\s*ft\s*6|8\.5\s*ft|8['′]\s*6/i);
    }
  });

  it("no longer lists other sizes or a floor-area range in the priced table", () => {
    expect(spec("Sizes Available")).toBeUndefined();
    for (const s of containerOffice.specifications ?? []) expect(s.value).not.toMatch(/\d\s*[–-]\s*\d+\+?\s*sq\s*ft|\/\s*Custom/i);
  });
});

describe("other sizes on enquiry", () => {
  it("only lists static catalogue products", () => {
    for (const id of productIdsWithEnquirySizes()) expect(products.some((p) => p.id === id)).toBe(true);
  });

  it("carries no ₹ figure and no price wording that could read as a second offer", () => {
    for (const id of productIdsWithEnquirySizes()) {
      const s = getProductEnquirySizes(id)!;
      const text = [s.heading, s.intro, ...s.options.flatMap((o) => [o.label, o.detail, o.link.label])].join(" ");
      expect(text).not.toMatch(/₹|\bRs\.?\s*\d|INR\s*\d|\blakh\b/i);
    }
  });

  it("Container Office: 20 x 8 ft (unpriced family size), 40 x 8 ft (separate product), custom (contact)", () => {
    const s = getProductEnquirySizes("10")!;
    expect(s.options.map((o) => o.label)).toEqual(["20 ft × 8 ft", "40 ft × 8 ft", "Custom sizes"]);

    const twentyByEight = publishedVariants(family).find((v) => v.sizeSlug === "20x8-ft")!;
    expect(twentyByEight.priceConfirmed).toBe(false);
    expect(s.options[0].link.href).toBe(`/products/${family.slug}/${twentyByEight.sizeSlug}`);

    const modern = getProductBySlug("modern-container-office")!;
    expect(modern.id).toBe("3");
    expect(getCommerce("3")?.size).toMatch(/^40ft x 8ft/);
    expect(s.options[1].link.href).toBe("/products/modern-container-office");

    expect(s.options[2].link.href).toBe("/contact");
    expect(existsSync("app/(site)/contact/page.tsx")).toBe(true);
  });

  it("the intro names the priced configuration exactly as the table does", () => {
    const s = getProductEnquirySizes("10")!;
    expect(s.intro).toContain(`${pricedSize.sizeLabel} container office (${builtUpAreaSqFt(pricedSize)} sq ft)`);
  });
});
