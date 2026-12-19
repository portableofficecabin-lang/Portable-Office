import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stripComments } from "./cityBlocks";
import { getProductById } from "@/data/products";
import { getProductSEO } from "@/data/productSEO";

/**
 * Owner, 2026-12-15: no record supports a BOCW Act or NBC 2016 compliance claim for the Staff Labour
 * Hutments (POC-LH-STAFF, id 22), or an NBC 2016 claim for cargo container conversions, so neither page
 * states one. This guards the page content, the catalogue features and the SEO keywords (which are
 * published in the meta keywords and the Product JSON-LD "keywords"). Restore wording only with the
 * owner's evidence.
 */
describe("unsupported compliance claims stay off these product pages", () => {
  it("Staff Labour Hutments page content states no BOCW / NBC compliance", () => {
    const code = stripComments(readFileSync("src/components/products/LabourHutmentsStaffAccommodationContent.tsx", "utf8"));
    expect(code).not.toMatch(/BOCW/);
    expect(code).not.toMatch(/NBC\s?2016/);
  });

  it("Staff Labour Hutments catalogue features and SEO keywords carry no BOCW / NBC claim", () => {
    const product = getProductById("22");
    expect(product?.sku).toBe("POC-LH-STAFF");
    expect((product?.features ?? []).filter((f) => /BOCW|NBC/.test(f))).toEqual([]);
    expect(getProductSEO("22", product?.name ?? "").keywords).not.toMatch(/BOCW|NBC/);
  });

  /*
   * Owner, 2026-12-18: "Investigate the unsupported BOCW compliance wording and prepare a separate
   * correction." No record supports a BOCW Act (or BIS / NBC 2016 / EHS-ESG) compliance claim, or a
   * "build certificate", for the Executive Portable Cabin 20ft (POC-PC-20EX, id 1) or the Labour Colony
   * (POC-LC-PREFAB, id 40). Both are live Merchant products.
   */
  it("Executive 20ft field notes make no BOCW claim and promise no build certificate", () => {
    const code = stripComments(readFileSync("src/components/products/FreshInsightSection.tsx", "utf8"));
    expect(code).not.toMatch(/BOCW/);
    expect(code).not.toMatch(/build certificate/i);
    expect(code).toContain("we do not certify it against any particular Act");
  });

  it("Labour Colony page content states no BIS / NBC 2016 / BOCW / EHS-ESG compliance", () => {
    const code = stripComments(readFileSync("src/components/products/LabourColonyContent.tsx", "utf8"));
    expect(code).not.toMatch(/BOCW/);
    expect(code).not.toMatch(/NBC\s?2016/);
    expect(code).not.toMatch(/BIS standards/);
    expect(code).not.toMatch(/EHS\/ESG/);
    expect(code).not.toMatch(/documentation for tender submissions/);
  });

  it("Labour Colony catalogue features and SEO keywords carry no BOCW / NBC claim", () => {
    const product = getProductById("40");
    expect(product?.sku).toBe("POC-LC-PREFAB");
    expect((product?.features ?? []).filter((f) => /BOCW|NBC|BIS\b|EHS/.test(f))).toEqual([]);
    expect(getProductSEO("40", product?.name ?? "").keywords).not.toMatch(/BOCW|NBC/);
  });

  it("Cargo Shipping Container content makes no NBC 2016 conversion claim", () => {
    const code = stripComments(readFileSync("src/components/products/CargoShippingContainerContent.tsx", "utf8"));
    expect(code).not.toMatch(/comply with NBC 2016/);
    expect(code).toContain("Share your site requirements when requesting a conversion quote.");
  });
});
