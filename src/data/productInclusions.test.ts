import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { INCLUSION_PRODUCT_IDS, PRODUCT_INCLUSIONS, inclusionGroupsFor, shownInclusionGroupsFor, type InclusionLine } from "./productInclusions";
import { FREE_DELIVERY_LINE, INSTALLATION_OPTIONAL_LINE, OTHER_ZONES_LINE, PRODUCT_DELIVERY_SECTION_IDS } from "./deliveryCopy";
import { INSTALLATION_NOT_COVERED, INSTALLATION_SCOPE } from "./shippingZones";
import { SITE_OFFICE_OWN_SECTIONS } from "./siteOfficeOwnSections";
import { PRODUCT_COMMERCE, isPurchasable } from "./productCommerce";
import { products } from "./products";
import { CATEGORY_LANDING_SLUGS } from "./categoryLandings";
import { getProductImageById } from "./productImages";
import { getImageLabel } from "./productImageCaptions";
import { CONCEPT_VIEW_LABEL } from "./productImageDisclosure";
import { feedExclusionFor } from "./merchantFeedPolicy";

const text = (l: InclusionLine) => (typeof l === "string" ? l : l.text);
const idOf = (sku: string) => PRODUCT_COMMERCE.find((c) => c.sku === sku)!.id;

describe("What's included at this price (owner brief, 2026-12-03)", () => {
  it("only products whose unit, warranty and delivery scope are verified have a section", () => {
    // KRMG: owner, 2026-12-03 (#408). CSPO, SECAB and WA-G1 stay out until their configuration is confirmed.
    expect([...INCLUSION_PRODUCT_IDS]).toEqual([idOf("POC-SC-KRMG")]);
    for (const sku of ["POC-SOC-CSPO", "POC-SC-SECAB", "POC-WA-G1"]) {
      expect({ sku, hasSection: idOf(sku) in PRODUCT_INCLUSIONS }).toEqual({ sku, hasSection: false });
    }
  });

  it("every entry cites its source and describes a real product", () => {
    for (const id of INCLUSION_PRODUCT_IDS) {
      const e = PRODUCT_INCLUSIONS[id];
      expect(e.source.length).toBeGreaterThan(20);
      expect(e.unit.length).toBeGreaterThan(0);
      expect(e.warranty.length).toBeGreaterThan(0);
      expect(e.other.length).toBeGreaterThan(0);
      expect(products.some((p) => p.id === id)).toBe(true);
      expect(PRODUCT_COMMERCE.some((c) => c.id === id)).toBe(true);
    }
  });

  it("carries no ₹ figure: the price box keeps the page's one price", () => {
    for (const id of INCLUSION_PRODUCT_IDS) {
      const lines = [...inclusionGroupsFor(id)!.flatMap((g) => g.lines), ...PRODUCT_INCLUSIONS[id].other].map(text);
      expect(lines.filter((l) => /₹|\bRs\.?\s?\d|\bINR\b/.test(l))).toEqual([]);
    }
  });

  it("delivery and installation lines are the checkout constants, never restated", () => {
    for (const id of INCLUSION_PRODUCT_IDS) {
      const groups = inclusionGroupsFor(id)!;
      expect(groups.map((g) => g.kind)).toEqual(["included", "warranty", "delivery", "installation", "excluded"]);
      expect(groups[2].lines).toEqual([FREE_DELIVERY_LINE, OTHER_ZONES_LINE]);
      expect(groups[3].lines[0]).toBe(INSTALLATION_OPTIONAL_LINE);
      expect(groups[3].lines.slice(1, 1 + INSTALLATION_SCOPE.length)).toEqual(INSTALLATION_SCOPE.map((s) => `${s.title}: ${s.text}`));
      expect(groups[4].lines.slice(-INSTALLATION_NOT_COVERED.length)).toEqual([...INSTALLATION_NOT_COVERED]);
      // Transport never includes unloading: that is the optional installation line.
      const unitAndDelivery = [...groups[0].lines, ...groups[2].lines].map(text).join(" ");
      expect(/includ\w* (crane|hydra|unloading|installation)/i.test(unitAndDelivery)).toBe(false);
    }
  });

  it("does not repeat a section another component already renders on the same page", () => {
    const siteOffice = SITE_OFFICE_OWN_SECTIONS.map((s) => s.productId);
    for (const id of INCLUSION_PRODUCT_IDS) {
      expect({ id, delivery: PRODUCT_DELIVERY_SECTION_IDS.includes(id) }).toEqual({ id, delivery: false });
      expect({ id, siteOffice: siteOffice.includes(id) }).toEqual({ id, siteOffice: false });
    }
  });

  it("links only to pages that exist", () => {
    for (const id of INCLUSION_PRODUCT_IDS) {
      const e = PRODUCT_INCLUSIONS[id];
      for (const l of [...e.unit, ...e.warranty, ...e.other]) {
        if (typeof l === "string") continue;
        const cat = l.href.match(/^\/products\/category\/([^/]+)$/);
        if (cat) expect(CATEGORY_LANDING_SLUGS).toContain(cat[1]);
        else expect({ href: l.href, exists: existsSync(join(process.cwd(), "app/(site)", l.href, "page.tsx")) }).toEqual({ href: l.href, exists: true });
      }
    }
  });

  it("is shown only while the product is sold online; KRMG is enquiry-only from 2026-12-21, so its page shows none", () => {
    for (const id of INCLUSION_PRODUCT_IDS) {
      expect({ id, shown: shownInclusionGroupsFor(id) !== null }).toEqual({ id, shown: isPurchasable(id) });
    }
    const krmg = idOf("POC-SC-KRMG");
    expect(isPurchasable(krmg)).toBe(false);
    expect(shownInclusionGroupsFor(krmg)).toBeNull();
    // The verified entry is kept, so the section returns with the online sale.
    expect(inclusionGroupsFor(krmg)).not.toBeNull();
    const component = readFileSync(join(process.cwd(), "src/components/products/WhatsIncludedAtThisPrice.tsx"), "utf8");
    expect(component).toContain("shownInclusionGroupsFor(productId)");
    expect(/\binclusionGroupsFor\(/.test(component)).toBe(false);
  });

  it("KRMG: the section matches the listing checkout sells (owner, 2026-12-03)", () => {
    const id = idOf("POC-SC-KRMG");
    const e = PRODUCT_INCLUSIONS[id];
    const p = products.find((x) => x.id === id)!;
    const spec = (label: string) => p.specifications.find((s) => s.label === label)?.value;
    expect(text(e.unit[0])).toContain("20 ft × 8 ft × 8 ft 6 in");
    expect(spec("Size")).toContain("20 ft × 8 ft × 8 ft 6 in");
    expect(text(e.unit[1])).toMatch(/^As-is grade/);
    expect(spec("Condition")).toBe("Used, as-is grade");
    expect(text(e.warranty[0])).toMatch(/^12 months from delivery on the structure/);
    expect(spec("Warranty")).toMatch(/^12 months from delivery on the structure/);
    expect(e.warranty.some((l) => typeof l !== "string" && l.href === "/warranty")).toBe(true);
    // Alternatives live in their own section, not in the unit lines.
    expect(e.unit.map(text).filter((l) => /40 ft|high.cube|refurbished|conversion|café|office/i.test(l))).toEqual([]);
    // The warranty and delivery terms are written once, in this section, not again in the KRMG content block.
    const content = readFileSync(join(process.cwd(), "src/components/products/ShippingContainerKormangalaContent.tsx"), "utf8");
    expect(/Warranty: 12 months|Delivery: transport/.test(content)).toBe(false);
  });
});

describe("KRMG images (owner brief, 2026-12-03)", () => {
  it("stays out of the Merchant feed while every gallery image is an AI concept view (owner, 2026-12-15)", () => {
    // No verified photo of the used unit exists yet; the gallery is #441's four concept views (website only,
    // see krmgConceptGallery.test.ts). When a verified photo becomes the first image, remove the feed hold
    // in merchantFeedPolicy.ts and update this test, krmgConceptGallery.test.ts and productCondition.test.ts.
    const p = products.find((x) => x.sku === "POC-SC-KRMG")!;
    expect(p.images.length).toBeGreaterThan(0);
    expect(p.images.map((i) => (typeof i === "string" ? i : i.src)).filter((i) => !i.includes("-as-is-concept-"))).toEqual([]);
    expect(getImageLabel(getProductImageById("29", "POC-SC-KRMG")!)).toBe(CONCEPT_VIEW_LABEL);
    expect(feedExclusionFor("POC-SC-KRMG")?.category).toBe("pending-review");
  });
});
