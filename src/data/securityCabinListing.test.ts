import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { getImageAltText, getImageLabel, getProductGalleryNote } from "./productImageCaptions";
import { REFERENCE_IMAGE_LABEL, visibleImageLabel } from "./productImageDisclosure";
import { portableCabinRangeModels, VERIFIED_MODEL_PHOTOS } from "./portableCabinRange";
import { getProductSEO } from "./productSEO";
import { PRODUCT_PAGE_TITLES } from "./productPageTitles";
import { HELD_PRODUCT_PAGE_META } from "./heldProductPageMeta";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { generateProductStructuredData } from "@/lib/seo/structured-data";

/**
 * Security Cabin (id 26, POC-SC-SECAB) is ENQUIRY-ONLY (owner, 2026-12-08, #430; restored
 * 2026-12-10). No quotation, drawing, job card or written owner confirmation defines a sale package:
 * not the earlier ₹3,30,400 one (the 8 ft × 8 ft rental cabin is a different model), and not the
 * 6 ft × 6 ft cabin at ₹84,960 incl. GST sold online from 2026-12-09 (1d13bc77) and fed from
 * 2026-12-10 (6c5f235c), whose size and price came from a competitor's standard cabin and whose
 * fittings no record states. So the listing is not sold online, is not in the Merchant feed, and
 * tells the buyer that the size, fittings and price are confirmed in their written quotation. It
 * states only its record's material, lists other builds and fittings as options, and badges its
 * images "Concept view" (confirmed AI-generated) or "Reference image" (source unverified).
 * Restoring the online sale means changing this test on purpose, with the package the owner
 * confirms in writing.
 */
const ID = "26";
const SKU = "POC-SC-SECAB";
const QUOTED = "Confirmed in your written quotation";
const secab = products.find((p) => p.id === ID)!;
const content = readFileSync(join(process.cwd(), "src/components/products/SecurityCabinContent.tsx"), "utf8");
const listingText = [secab.description, secab.shortDescription, ...secab.features, ...secab.specifications.map((s) => `${s.label}: ${s.value}`)].join("\n");
/** "8 × 8", "8' x 8'", "8 ft × 8 ft": any stated size. */
const ANY_DIMENSION = /\d+\s*(?:'|′|ft|feet)?\s*[×x]\s*\d+/i;
/** Wording that offers the cabin for sale online at a shown price. */
const ONLINE_SALE = /buy online|bought online|sold online at|price shown|add (?:it )?to (?:the |your )?cart|pay (?:the full price )?online|paid in full online|at checkout/i;

describe("Security Cabin listing (POC-SC-SECAB) is enquiry-only", () => {
  it("keeps its static commerce identity, material and price record", () => {
    const c = getCommerce(ID)!;
    expect(secab.sku).toBe(SKU);
    expect(c.sku).toBe(SKU);
    expect(c.kind).toBe("product");
    // The 2026-12-09 figure is kept so the sale can be restored by one flag, with the confirmed package.
    expect(c.basePrice).toBe(72000);
    // No size is stated while the package is unconfirmed (the commerce size and feed title are
    // also the page title and the JSON-LD name when sold).
    expect(c.size).toBe("Custom sizes");
    expect(c.feedTitle).not.toMatch(ANY_DIMENSION);
    expect(c.material.toLowerCase()).toBe("ms steel with puf insulation");
    expect(secab.specifications.find((s) => s.label === "Material")?.value).toBe("MS steel with PUF insulation");
  });

  it("cannot be bought online, priced as a sale, or sent to Merchant Center", async () => {
    expect(getCommerce(ID)!.priceConfirmed).toBe(false);
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(false);
    // The explicit feed hold is the second layer: held for its PACKAGE, not its images, until the
    // owner confirms the size, included fittings and price in writing (owner, 2026-12-10).
    expect(feedExclusionFor(SKU)?.category).toBe("pending-review");
    expect(feedExclusionFor(SKU)?.reason).toMatch(/owner confirms in writing the exact sale package — size, included fittings and the GST-inclusive price/);
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain("/products/security-cabin<");
  });

  it("its website title and meta are the held-page ones, with no size", () => {
    expect(PRODUCT_PAGE_TITLES[SKU]).toBeUndefined();
    const held = HELD_PRODUCT_PAGE_META[SKU];
    expect(held?.title).toBe("Security Guard Cabin in MS Steel with PUF Insulation");
    expect(`${held?.title} ${held?.descriptionLead}`).not.toMatch(ANY_DIMENSION);
  });

  it("its structured data carries no offer, price or availability (a Service node, as on every unpriced quote-only page)", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: getCommerce(ID)!.h1Title ?? secab.name,
      description: secab.description,
      sku: SKU,
      slug: getProductDetailPath(secab).replace(/^\/products\//, ""),
    }) as Record<string, unknown>;
    // With no offer and no reviews the builder emits schema.org Service, not a Product node.
    expect(ld["@type"]).toBe("Service");
    expect(ld.offers).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/"price"|"availability"|330400|280000|72000|84960/);
  });

  it("a cart line saved before the change is never charged, and the rest of the order stays payable once it is removed", () => {
    // Cart, Checkout and the Razorpay order route all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.lines).toEqual([]);
    expect(alone.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(alone.payable).toBe(false);
    // Beside a purchasable product the order is refused, not silently charged without it.
    const mixed = computeTotals({ items: [{ productId: "48", quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual(["48"]);
    expect(mixed.payable).toBe(false);
    // After the buyer removes it, the remaining product is payable at its own price.
    const rest = computeTotals({ items: [{ productId: "48", quantity: 1 }], pincode: "560001" });
    expect(rest.payable).toBe(true);
    expect(rest.lines.map((l) => l.productId)).toEqual(["48"]);
  });

  it("tells the buyer that size, fittings and price are confirmed in the written quotation, and states no size", () => {
    expect(secab.specifications.find((s) => s.label === "Size")?.value).toBe(QUOTED);
    expect(secab.specifications.find((s) => s.label === "Fittings")?.value).toBe(QUOTED);
    expect(secab.specifications.find((s) => s.label === "Price")?.value).toBe(QUOTED);
    expect(secab.description).toContain("its size, fittings and price are confirmed in your written quotation");
    expect(secab.features).toContain("Made to order: size, fittings and price confirmed in your written quotation");
    expect(listingText).not.toMatch(ANY_DIMENSION);
    expect(listingText).not.toContain("₹");
  });

  it("offers no online sale in the listing, the page copy, the gallery note or the meta description", () => {
    expect(listingText).not.toMatch(ONLINE_SALE);
    expect(content).not.toMatch(ONLINE_SALE);
    expect(content).not.toMatch(/listed on this page|sold on this page/i);
    expect(content).toContain("This security cabin is made to order and is not sold online.");
    const description = getProductSEO(ID, secab.name).description;
    expect(description).not.toMatch(/buy online|price incl/i);
    expect(description).toContain("Size, fittings & price confirmed in your written quotation.");
    expect(getProductGalleryNote("security-cabin")).toContain("confirmed in your written quotation");
  });

  it("claims no unconfirmed inclusion", () => {
    expect(listingText).not.toMatch(/powder-coated exterior|forklift pockets|40–60\s*mm|included fittings|standard cabin as listed/i);
    expect(secab.features.some((f) => /^Custom options:/.test(f))).toBe(true);
  });

  it("content copy keeps the owner's relocation wording and no blanket AC inclusion", () => {
    expect(content).not.toMatch(/relocated 4–6 times/);
    expect(content).toContain("Relocation depends on the cabin’s condition, lifting points, and site access. Contact us to confirm whether your cabin can be moved.");
    expect(content).not.toMatch(/All cabin types come with/);
    expect(content).toContain("Optional add-ons (quoted separately):");
    expect(content).not.toMatch(/Standard sizes range from 3'×3'/);
  });

  it("its main image is badged Reference image, and its alt calls it neither a photograph nor a render (owner, 2026-12-08)", () => {
    const image = "/images/products/security-cabin-residential-gate.webp";
    expect(REFERENCE_IMAGE_LABEL).toBe("Reference image");
    expect(getImageLabel(image)).toBe(REFERENCE_IMAGE_LABEL);
    const alt = getImageAltText(image) ?? "";
    expect(alt).toMatch(/^Reference image of a security cabin with /);
    expect(alt).not.toMatch(/photograph|photo|render/i);
    expect(getProductGalleryNote("security-cabin")).not.toMatch(/illustrative|render|photograph/i);
    // Not on the range page's list of real photos: its range card is badged like every other one.
    expect(VERIFIED_MODEL_PHOTOS[ID]).toBeUndefined();
    const card = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(card.imageLabel).toBe(REFERENCE_IMAGE_LABEL);
    expect(card.imageAlt).toBe("Reference image for the Security Cabin: a security cabin with cream-framed glazed upper walls, a half-glazed door, dark grey lower panels and a flat overhanging roof");
    // The two pictures in the page content keep their "Reference image" captions in the code, shown only
    // while image labels are on (off since the owner's 2026-12-15 request): no visible label today.
    expect(content.split("<figcaption className=\"mt-2 text-xs text-muted-foreground\">{REFERENCE_IMAGE_LABEL}</figcaption>").length - 1).toBe(2);
    expect(content.split("{visibleImageLabel(REFERENCE_IMAGE_LABEL) && (").length - 1).toBe(2);
    expect(visibleImageLabel(card.imageLabel)).toBeUndefined();
  });
});
