import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { getImageAltText, getImageLabel, getProductGalleryNote } from "./productImageCaptions";
import { REFERENCE_IMAGE_LABEL } from "./productImageDisclosure";
import { portableCabinRangeModels, VERIFIED_MODEL_PHOTOS } from "./portableCabinRange";
import { getProductSEO } from "./productSEO";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { sellPrice } from "@/lib/pricing/gst";
import { generateProductStructuredData } from "@/lib/seo/structured-data";

/**
 * Security Cabin (id 26, POC-SC-SECAB) is SOLD ONLINE again from 2026-12-09 (owner) as the 6 ft × 6 ft
 * MS cabin with PUF insulation at ₹72,000 ex-GST (₹84,960 incl. 18% GST), priced a little under the
 * competitor's standard 6x6 ft MS security cabin the owner named. Every other size, build and fitting
 * stays quoted in writing. It was enquiry-only from 2026-12-08 (#430) while no record defined the
 * earlier ₹3,30,400 package. From 2026-12-10 it is IN the Merchant feed: the owner withdrew the
 * camera-photo requirement (clean labelled images are valid product images). Its images are badged
 * "Concept view" (confirmed AI renders) or "Reference image" (source unverified). Changing the price or
 * the size means changing this test on purpose, with the owner's decision.
 */
const ID = "26";
const SKU = "POC-SC-SECAB";
const BASE = 72000;
const secab = products.find((p) => p.id === ID)!;
const content = readFileSync(join(process.cwd(), "src/components/products/SecurityCabinContent.tsx"), "utf8");
const listingText = [secab.description, secab.shortDescription, ...secab.features, ...secab.specifications.map((s) => `${s.label}: ${s.value}`)].join("\n");
/** The priced size, in any of the site's spellings ("6 ft × 6 ft", "6' × 6'"). */
const PRICED_SIZE = /\b6\s*(?:'|′|ft|feet)?\s*[×x]\s*6\b/i;
/** Enquiry-only wording that the listing no longer carries for the cabin sold online. */
const ENQUIRY_ONLY = /not sold online|made to order: size, fittings and price|size, fittings and price are confirmed in your written quotation/i;

describe("Security Cabin listing (POC-SC-SECAB) is sold online as the 6 ft x 6 ft MS cabin", () => {
  it("keeps its static commerce identity and material, at the owner's price and size", () => {
    const c = getCommerce(ID)!;
    expect(secab.sku).toBe(SKU);
    expect(c.sku).toBe(SKU);
    expect(c.kind).toBe("product");
    expect(c.basePrice).toBe(BASE);
    expect(sellPrice(c.basePrice)).toBe(84960);
    expect(c.size).toBe("6 ft × 6 ft");
    expect(c.feedTitle).toMatch(PRICED_SIZE);
    expect(c.material.toLowerCase()).toBe("ms steel with puf insulation");
    expect(secab.specifications.find((s) => s.label === "Material")?.value).toBe("MS steel with PUF insulation");
  });

  it("can be bought online at that one price, passes the commerce gates, and is in the Merchant feed at the same price", async () => {
    expect(getCommerce(ID)!.priceConfirmed).toBe(true);
    expect(isPurchasable(ID)).toBe(true);
    expect(isOutrightSale(ID)).toBe(true);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(true);
    // The image hold was lifted on 2026-12-10 (owner's image rule).
    expect(feedExclusionFor(SKU)).toBeUndefined();
    const xml = await merchantFeedGET().text();
    const item = xml.split("<item>").slice(1).map((c) => c.split("</item>")[0]).find((c) => c.includes(`<g:id>${SKU}</g:id>`));
    expect(item).toBeTruthy();
    expect(item).toContain("<g:price>84960.00 INR</g:price>");
    expect(item).toContain("/images/products/security-cabin-residential-gate.webp");
  });

  it("its structured data is a Product with one offer at the GST-inclusive price", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: getCommerce(ID)!.h1Title ?? secab.name,
      description: secab.description,
      sku: SKU,
      slug: getProductDetailPath(secab).replace(/^\/products\//, ""),
    }) as Record<string, unknown>;
    expect(ld["@type"]).toBe("Product");
    const offers = (Array.isArray(ld.offers) ? ld.offers[0] : ld.offers) as Record<string, unknown>;
    expect(offers).toBeTruthy();
    expect(Number(offers.price)).toBe(84960);
    expect(JSON.stringify(ld)).not.toMatch(/330400|280000/);
  });

  it("the cart, checkout and Razorpay order route all charge it at the same price", () => {
    // Cart, Checkout and the Razorpay order route all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.skipped).toEqual([]);
    expect(alone.lines.map((l) => [l.productId, l.unitPrice])).toEqual([[ID, 84960]]);
    expect(alone.payable).toBe(true);
    const mixed = computeTotals({ items: [{ productId: "48", quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual(["48", ID]);
    expect(mixed.payable).toBe(true);
  });

  it("states the 6 ft x 6 ft size and the fixed online price, and no enquiry-only wording for it", () => {
    expect(secab.specifications.find((s) => s.label === "Size")?.value).toBe("6 ft × 6 ft");
    expect(secab.specifications.find((s) => s.label === "Price")?.value).toBe("Fixed price shown on this page, inclusive of 18% GST");
    expect(secab.specifications.find((s) => s.label === "Fittings")?.value).toMatch(/quoted separately/);
    expect(secab.description).toContain("The 6 ft × 6 ft cabin is sold online at the price shown, inclusive of 18% GST");
    expect(secab.features).toContain("6 ft × 6 ft cabin sold online at a fixed price; other sizes and builds quoted separately");
    expect(listingText).toMatch(PRICED_SIZE);
    expect(listingText).not.toMatch(ENQUIRY_ONLY);
    // No ₹ figure in the listing text: the one price is the buy box (commerce row), the cart and the JSON-LD.
    expect(listingText).not.toContain("₹");
  });

  it("the page copy, the gallery note and the meta description say the 6 ft x 6 ft cabin is sold online and the rest is quoted", () => {
    expect(content).toContain("The 6 ft × 6 ft MS cabin with PUF insulation is sold online at the price shown above, inclusive of 18% GST");
    expect(content).toContain("The 6 ft × 6 ft MS cabin can be ordered online above, with delivery across India.");
    expect(content).not.toMatch(/not sold online/i);
    expect(content).not.toContain("<BuyNowCTA productId=\"26\" />".replace("<BuyNowCTA", "<NeverRendered"));
    const description = getProductSEO(ID, secab.name).description;
    expect(description).toMatch(PRICED_SIZE);
    expect(description).toMatch(/sold online at a fixed price/);
    const note = getProductGalleryNote("security-cabin") ?? "";
    expect(note).toMatch(PRICED_SIZE);
    expect(note).not.toMatch(/confirmed in your written quotation/);
    // Its range card shows the size at the fixed price with nothing to confirm (it left CONFIRM_CONFIGURATION).
    const card = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect({ price: card.price, size: card.size, confirmConfiguration: card.confirmConfiguration }).toEqual({ price: 84960, size: "6 ft × 6 ft", confirmConfiguration: false });
  });

  it("claims no unconfirmed inclusion", () => {
    expect(listingText).not.toMatch(/powder-coated exterior|forklift pockets|40–60\s*mm|included fittings/i);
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
    // The two pictures in the page content keep their own captions: "Reference image" (no recorded source).
    expect(content.split("<figcaption className=\"mt-2 text-xs text-muted-foreground\">Reference image</figcaption>").length - 1).toBe(2);
  });
});
