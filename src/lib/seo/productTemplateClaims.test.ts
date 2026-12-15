import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stripComments } from "./cityBlocks";
import { products } from "../../data/products";
import { getCommerce } from "../../data/productCommerce";
import { namesUnverifiedGrade, templateMaterialRow } from "../../data/productMaterialRow";

/**
 * Product templates (every product page and every size-variant page) must not state the ISO 9001
 * certification or an "ISO-Grade" steel grade while no evidence is on record: no certificate copy,
 * certifying body, scope or validity (claims inventory E1), and "ISO grade" is not a steel grade
 * (claims inventory D, row "ProductDetailServer:526"). IsoCertificationBadge.tsx is kept so the
 * badge can be restored; if the owner supplies a current certificate, revert this guard together
 * with the template change.
 *
 * Owner, 2026-12-15: the shared "Steel Grade: MS CR Sheet / CRCA Sheet — IS 513 & IS 2062 · Corten"
 * row is gone as well (claims register P97: no mill certificate or supplier record supports either
 * standard). Each product now shows its own documented material instead (productMaterialRow.ts).
 */
const TEMPLATES = ["src/views/ProductDetailServer.tsx", "src/views/ProductVariantView.tsx"];

const CLAIMS: RegExp[] = [
  /\bISO\s*9001/i, /QT-99968/, /\bisoCertificate\b/, /\bIsoCertificationBadge\b/, /\bISO[- ]?grade\b/i,
  /\bIS\s?513\b/, /\bIS\s?2062\b/, /\bCRCA\b/, /\bSteel Grade\b/,
];

describe("product templates state no unverified ISO claim", () => {
  it("ProductDetailServer and ProductVariantView", () => {
    for (const file of TEMPLATES) {
      const code = stripComments(readFileSync(file, "utf8"));
      const found = CLAIMS.filter((re) => re.test(code)).map((re) => re.source);
      expect({ file, found }).toEqual({ file, found: [] });
    }
  });
});

describe("the template's Material row (owner, 2026-12-15)", () => {
  it("is rendered from the product's documented material", () => {
    const code = stripComments(readFileSync("src/views/ProductDetailServer.tsx", "utf8"));
    expect(code).toContain("templateMaterialRow(commerce)");
  });

  it("shows each catalogue product's material verbatim, and is omitted where it names an unverified grade", () => {
    const omitted: string[] = [];
    for (const product of products) {
      const commerce = getCommerce(product.id);
      const row = templateMaterialRow(commerce);
      if (row === null) {
        if (commerce?.material.trim()) omitted.push(commerce.sku);
        continue;
      }
      expect(row).toBe(commerce?.material.trim());
      expect(namesUnverifiedGrade(row)).toBe(false);
    }
    // Reviewed 2026-12-15. Each named a grade nothing on record verifies: "Corten (ASTM A588) / MS
    // (IS 2062)", "Corten Steel — 350 MPa Yield" and "High-Tensile MS / Corten Steel". Only these
    // may lose the row. Once one of their materials is documented without a grade, its row shows
    // again (the #107 claims PR does that for POC-CC-GUIDE), so this checks a subset.
    const REVIEWED_OMISSIONS = ["POC-CC-GUIDE", "POC-CO-GEN", "POC-SC-NRSP"];
    expect(omitted.filter((sku) => !REVIEWED_OMISSIONS.includes(sku))).toEqual([]);
  });

  it("omits the row for a standard number, grade label, yield strength, or a missing material", () => {
    expect(templateMaterialRow({ material: "Corten (ASTM A588) / MS (IS 2062)" })).toBeNull();
    expect(templateMaterialRow({ material: "Corten Steel — 350 MPa Yield" })).toBeNull();
    expect(templateMaterialRow({ material: "High-Tensile MS / Corten Steel" })).toBeNull();
    expect(templateMaterialRow({ material: "ISO-Grade Corrugated Steel" })).toBeNull();
    expect(templateMaterialRow({ material: "MS CR Sheet / CRCA Sheet — IS 513 & IS 2062 · Corten" })).toBeNull();
    expect(templateMaterialRow({ material: "   " })).toBeNull();
    expect(templateMaterialRow(undefined)).toBeNull();
  });

  it("keeps a documented material, including ISMC / ISMB section names", () => {
    expect(templateMaterialRow({ material: "Corrugated Steel" })).toBe("Corrugated Steel");
    expect(templateMaterialRow({ material: "Heavy-Duty MS ISMB / ISMC Sections" })).toBe("Heavy-Duty MS ISMB / ISMC Sections");
    expect(templateMaterialRow({ material: "1.5–2 mm MS Sheet, 30–50 mm Insulation" })).toBe("1.5–2 mm MS Sheet, 30–50 mm Insulation");
  });
});
