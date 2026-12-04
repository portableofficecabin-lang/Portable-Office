import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { products } from "./products";
import { getCommerce } from "./productCommerce";
import { getImageAltText, getImageLabel, getProductGalleryNote } from "./productImageCaptions";

/**
 * Security Cabin (id 26, POC-SC-SECAB), owner brief 2026-12-04. No quotation, drawing, job card or
 * photograph on file yet ties the listed price to one cabin (the 8 ft × 8 ft draft, #398, was a
 * different unit). Until the owner confirms it, the listing:
 *   • states only its record's material, and no size or size range (verified dimensions only);
 *   • asks the buyer to confirm the size and included fittings before ordering;
 *   • labels other builds, fittings and add-ons as options or quoted separately;
 *   • says its images are illustrative renders.
 * When the unit is confirmed, its size and fittings replace the "Confirm" rows and this test changes.
 */
const secab = products.find((p) => p.id === "26")!;
const content = readFileSync(join(process.cwd(), "src/components/products/SecurityCabinContent.tsx"), "utf8");
const listingText = [secab.description, secab.shortDescription, ...secab.features, ...secab.specifications.map((s) => `${s.label}: ${s.value}`)].join("\n");

describe("Security Cabin listing (POC-SC-SECAB)", () => {
  it("is the record the commerce catalogue sells", () => {
    expect(secab.sku).toBe("POC-SC-SECAB");
    expect(getCommerce("26")?.sku).toBe("POC-SC-SECAB");
    // The listing's material is the commerce record's material, worded the same way.
    expect(getCommerce("26")?.material.toLowerCase()).toBe("ms steel with puf insulation");
    expect(secab.specifications.find((s) => s.label === "Material")?.value).toBe("MS steel with PUF insulation");
  });

  it("states no size or size range, and asks the buyer to confirm the size and fittings", () => {
    expect(listingText).not.toMatch(/\d+\s*(?:'|ft|feet)\s*[×x]\s*\d+/i);
    expect(secab.specifications.find((s) => s.label === "Size")?.value).toBe("Confirm with us before you order");
    expect(secab.specifications.find((s) => s.label === "Included Fittings")?.value).toBe("Confirm with us before you order");
  });

  it("claims no unconfirmed inclusion and prints no ₹ figure", () => {
    expect(listingText).not.toMatch(/powder-coated exterior|forklift pockets|40–60\s*mm/i);
    expect(listingText).not.toContain("₹");
    // Other builds and custom work are marked as quoted separately.
    expect(secab.specifications.find((s) => s.label === "Other Builds")?.value).toMatch(/quoted separately$/);
    expect(secab.features.some((f) => /^Custom options, quoted separately:/.test(f))).toBe(true);
  });

  it("content copy keeps the owner's relocation wording and no blanket AC inclusion", () => {
    expect(content).not.toMatch(/relocated 4–6 times/);
    expect(content).toContain("Relocation depends on the cabin’s condition, lifting points, and site access. Contact us to confirm whether your cabin can be moved.");
    expect(content).not.toMatch(/All cabin types come with/);
    expect(content).toContain("Optional add-ons (quoted separately):");
    expect(content).not.toMatch(/Standard sizes range from 3'×3'/);
  });

  it("its gallery image is an illustrative render, described as one, with a gallery note", () => {
    const image = "/images/products/security-cabin-residential-gate.webp";
    expect(getImageLabel(image)).toBe("Illustrative render");
    expect(getImageAltText(image)).toMatch(/^Illustrative render of a security cabin with /);
    expect(getProductGalleryNote("security-cabin")).toMatch(/^All images on this page are illustrative renders/);
  });
});
