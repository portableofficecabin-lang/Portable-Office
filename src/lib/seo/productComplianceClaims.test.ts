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

  it("Cargo Shipping Container content makes no NBC 2016 conversion claim", () => {
    const code = stripComments(readFileSync("src/components/products/CargoShippingContainerContent.tsx", "utf8"));
    expect(code).not.toMatch(/comply with NBC 2016/);
    expect(code).toContain("Share your site requirements when requesting a conversion quote.");
  });
});
