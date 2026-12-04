import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { products } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { getProductGalleryNote } from "./productImageCaptions";
import { PROMOTION_BUYER_FACTS } from "./promotionBuyerFacts";
import { getProductSEO } from "./productSEO";
import { containerOfficeModels } from "@/components/products/containerOfficesCategoryData";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { quoteOnlyDeliveryNote, skusWithQuoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";

/**
 * MS Container Office Cabin (id "20", POC-CO-MSCO) is ENQUIRY-ONLY (owner, 2026-12-04) until the
 * outside dimensions and fittings of the ₹2,83,200 offer are verified against a measurement, drawing
 * or quotation. Until then nothing may sell it online, put it in the Merchant feed, or state the
 * unverified "15 × 10 ft" size. Restoring the sale means changing this test on purpose, together with
 * the verified size.
 */
const ID = "20";
const SKU = "POC-CO-MSCO";
const SLUG = "ms-container-office-cabin";
const seo = () => getProductSEO(ID, "MS Container Office Cabin");
/** "15 × 10", "15ft x 10ft", "15 ft × 10 ft", "15x10": the unverified size, 15 first. */
const UNVERIFIED_SIZE = /\b15\s*(?:ft|feet|′|')?\s*[x×]\s*10\b/i;
/** Any "<n> × <n>" dimension. */
const ANY_DIMENSION = /\d+\s*(?:ft|feet|′|')?\s*[x×]\s*\d+/i;

describe("MSCO is enquiry-only until its size and fittings are verified", () => {
  it("keeps its static commerce identity and price record", () => {
    const c = getCommerce(ID)!;
    expect(c.sku).toBe(SKU);
    expect(c.kind).toBe("product");
    // Kept unchanged so the sale can be restored by one flag, with the verified size.
    expect(c.basePrice).toBe(240000);
  });

  it("cannot be bought online, priced as a sale, or sent to Merchant Center", () => {
    expect(getCommerce(ID)!.priceConfirmed).toBe(false);
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(false);
    // The second layer stays as well: the explicit feed exclusion (#413's held title reads it).
    expect(feedExclusionFor(SKU)).toBeTruthy();
  });

  it("a stale cart line is never charged: the cart, checkout and Razorpay order route all refuse it", () => {
    // The order route (app/api/razorpay/order) and Cart/Checkout all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.lines).toEqual([]);
    expect(alone.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(alone.payable).toBe(false);
    // Beside a purchasable product the whole order is still refused, not silently charged without it.
    const mixed = computeTotals({ items: [{ productId: "48", quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual(["48"]);
    expect(mixed.payable).toBe(false);
  });

  it("states no unverified size in its commerce size, feed title, page title or JSON-LD name", () => {
    const c = getCommerce(ID)!;
    expect(c.size).toBe("");
    expect(c.feedTitle).not.toMatch(ANY_DIMENSION);
    expect(c.h1Title ?? "").not.toMatch(ANY_DIMENSION);
    expect(seo().title).not.toMatch(ANY_DIMENSION);
  });

  it("states no unverified size or online sale in its specifications, gallery note or meta description", () => {
    const product = products.find((p) => String(p.id) === ID)!;
    for (const s of product.specifications) expect(`${s.label}: ${s.value}`).not.toMatch(UNVERIFIED_SIZE);
    expect(product.description).not.toMatch(UNVERIFIED_SIZE);
    expect(product.shortDescription ?? "").not.toMatch(UNVERIFIED_SIZE);

    const note = getProductGalleryNote(SLUG)!;
    expect(note).toBeTruthy();
    expect(note).not.toMatch(ANY_DIMENSION);

    const description = seo().description;
    expect(description).not.toMatch(UNVERIFIED_SIZE);
    expect(description).not.toMatch(/buy online|order online|add to cart/i);
  });

  it("states no size list and no included fittings in its specifications, features or page highlights (#426 revision)", () => {
    const product = products.find((p) => String(p.id) === ID)!;
    // Owner: replace the generic "Popular Sizes" list (it included 10 × 15 ft) with one line.
    expect(product.specifications.some((s) => s.label === "Popular Sizes")).toBe(false);
    expect(product.specifications.find((s) => s.label === "Sizes")?.value).toBe("Dimensions confirmed in your quotation.");
    for (const s of product.specifications) expect(`${s.label}: ${s.value}`).not.toMatch(ANY_DIMENSION);
    // Owner: no fittings stated as included until they are verified.
    expect(product.features?.[0]).toBe("Flooring and electrical options can be specified in your quotation.");
    for (const f of product.features ?? []) {
      expect(f).not.toMatch(/flooring and basic electricals included/i);
      expect(f).not.toMatch(ANY_DIMENSION);
    }
    const source = readFileSync("src/components/products/MSContainerOfficeCabinContent.tsx", "utf8");
    expect(source).not.toMatch(/flooring and basic electricals included/i);
    // Owner: "including 10 × 15 ft" — the page names neither 10 × 15 nor 15 × 10 anywhere.
    expect(source).not.toMatch(/\b10\s*(?:ft|feet|’|′|')?\s*[x×]\s*15\b/i);
    expect(source).not.toMatch(UNVERIFIED_SIZE);
  });

  it("states no delivery window: the quotation note replaces it, for MSCO only and only while it is not sold online", () => {
    const NOTE = "Dispatch and delivery estimates are confirmed in your quotation.";
    expect(quoteOnlyDeliveryNote(SKU, isPurchasable(ID))).toBe(NOTE);
    // A purchasable SKU always shows its real dispatch window (it matches the feed and JSON-LD).
    expect(quoteOnlyDeliveryNote(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyDeliveryNote()).toEqual([SKU]);
    expect(quoteOnlyDeliveryNote(undefined, false)).toBeUndefined();
    // The buy box and the trust strip both read the note (no "Delivery: <window>", no dispatch window).
    const view = readFileSync("src/views/ProductDetailServer.tsx", "utf8");
    expect(view).toContain("const deliveryNote = quoteOnlyDeliveryNote(commerce?.sku, purchasable);");
    expect(view).toContain("{!deliveryNote && (");
    expect(view).toContain("{deliveryNote ? (");
  });

  it("is not listed with a size on any promotion page", () => {
    for (const config of Object.values(PROMOTION_BUYER_FACTS)) {
      for (const row of config.rows) expect(row.productIds).not.toContain(ID);
    }
  });

  it("is not priced in the container-offices category table, price band or meta", () => {
    expect(containerOfficeModels(products).some((m) => m.id === ID)).toBe(false);
  });

  it("the product content still has the price FAQ its enquiry-only swap is keyed on", () => {
    // MSContainerOfficeCabinContent.tsx replaces this FAQ by its question text while the listing is
    // enquiry-only. If the question is reworded, the swap must be updated with it.
    const source = readFileSync("src/components/products/MSContainerOfficeCabinContent.tsx", "utf8");
    const m = source.match(/export const MSCO_PRICE_FAQ_QUESTION = "([^"]+)";/);
    expect(m).toBeTruthy();
    expect(source.split(`question: "${m![1]}"`).length - 1).toBe(1);
    // Every "price shown above" / checkout sentence is chosen from the purchasability flag.
    expect(source).toContain('const sellsOnline = isPurchasable("20");');
  });
});
