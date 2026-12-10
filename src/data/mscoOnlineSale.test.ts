import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { getProductGalleryNote } from "./productImageCaptions";
import { getProductSEO } from "./productSEO";
import { containerOfficeModels } from "@/components/products/containerOfficesCategoryData";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { sellPrice } from "@/lib/pricing/gst";
import { quoteOnlyDeliveryNote, skusWithQuoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";

/**
 * MS Container Office Cabin (id "20", POC-CO-MSCO) is SOLD ONLINE again from 2026-12-09 (owner) as the
 * 20 ft × 10 ft cabin at ₹2,16,000 ex-GST (₹2,54,880 incl. 18% GST), priced a little under the same size
 * on the competitor ladder the owner named. It was enquiry-only from 2026-12-04 while the outside
 * dimensions and fittings of the earlier ₹2,83,200 offer were unverified; the 2026-07 "15 × 10 ft" was
 * never confirmed and must still appear nowhere. Since 2026-12-10 it is IN the Merchant feed (owner's
 * image rule: a clean labelled render is a valid product image), led by its site render with the 'MST'
 * lettering painted out. Changing the price or the size means changing this test on purpose, with the
 * owner's decision.
 */
const ID = "20";
const SKU = "POC-CO-MSCO";
const SLUG = "ms-container-office-cabin";
const BASE = 216000;
const seo = () => getProductSEO(ID, "MS Container Office Cabin");
/** "15 × 10", "15ft x 10ft", "15 ft × 10 ft", "15x10": the unverified size, 15 first. */
const UNVERIFIED_SIZE = /\b15\s*(?:ft|feet|′|')?\s*[x×]\s*10\b/i;
/** The priced size, in any of the site's spellings. */
const PRICED_SIZE = /\b20\s*(?:ft|feet|′|')?\s*[x×]\s*10\b/i;

describe("MSCO is sold online as the 20 ft x 10 ft cabin (owner, 2026-12-09)", () => {
  it("keeps its static commerce identity, at the owner's price and size", () => {
    const c = getCommerce(ID)!;
    expect(c.sku).toBe(SKU);
    expect(c.kind).toBe("product");
    expect(c.basePrice).toBe(BASE);
    expect(sellPrice(c.basePrice)).toBe(254880);
    expect(c.size).toBe("20 ft × 10 ft (200 sq ft)");
    expect(c.feedTitle).toMatch(PRICED_SIZE);
    expect(c.h1Title).toBe("MS Container Office Cabin");
  });

  it("can be bought online at that one price, and the cart, checkout and Razorpay order route all charge it", () => {
    expect(getCommerce(ID)!.priceConfirmed).toBe(true);
    expect(isPurchasable(ID)).toBe(true);
    expect(isOutrightSale(ID)).toBe(true);
    // The order route (app/api/razorpay/order) and Cart/Checkout all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.skipped).toEqual([]);
    expect(alone.lines.map((l) => [l.productId, l.unitPrice])).toEqual([[ID, 254880]]);
    expect(alone.payable).toBe(true);
  });

  it("is in the Merchant feed at that price, led by the cleaned site render (owner, 2026-12-10)", async () => {
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(true);
    expect(feedExclusionFor(SKU)).toBeUndefined();
    const xml = await merchantFeedGET().text();
    const start = xml.indexOf(`<g:id>${SKU}</g:id>`);
    expect(start).toBeGreaterThan(-1);
    const item = xml.slice(xml.lastIndexOf("<item>", start), xml.indexOf("</item>", start));
    expect(item).toContain("<g:price>254880.00 INR</g:price>");
    expect(item).toContain("/images/products/ms-container-office-cabin/container-office-cabin-site-render.webp");
    expect(products.find((p) => p.id === ID)!.images[0]).toBe(
      "/images/products/ms-container-office-cabin/container-office-cabin-site-render.webp",
    );
  });

  it("states the 20 ft x 10 ft size, and the unverified 15 x 10 ft size nowhere", () => {
    const product = products.find((p) => String(p.id) === ID)!;
    const c = getCommerce(ID)!;
    const content = readFileSync("src/components/products/MSContainerOfficeCabinContent.tsx", "utf8");
    expect(product.specifications.find((s) => s.label === "Size")?.value).toBe("20 ft × 10 ft (200 sq ft built-up)");
    expect(product.specifications.some((s) => s.label === "Popular Sizes")).toBe(false);
    expect(product.specifications.find((s) => s.label === "Configuration")?.value).toMatch(PRICED_SIZE);
    expect(seo().description).toMatch(PRICED_SIZE);
    expect(getProductGalleryNote(SLUG)).toMatch(PRICED_SIZE);
    for (const text of [
      c.size, c.feedTitle, c.h1Title ?? "", seo().title, seo().description, product.description,
      product.shortDescription ?? "", ...product.specifications.map((s) => `${s.label}: ${s.value}`),
      ...(product.features ?? []), getProductGalleryNote(SLUG) ?? "", content,
    ]) {
      expect({ text: text.slice(0, 80), unverified: UNVERIFIED_SIZE.test(text) }).toEqual({ text: text.slice(0, 80), unverified: false });
    }
    // Owner, 2026-12-04 (#426): the page names neither 10 × 15 nor 15 × 10 anywhere. Still true.
    expect(content).not.toMatch(/\b10\s*(?:ft|feet|’|′|')?\s*[x×]\s*15\b/i);
  });

  it("carries no enquiry-only wording now that it is sold online", () => {
    const product = products.find((p) => String(p.id) === ID)!;
    const listing = [product.description, product.shortDescription ?? "", ...(product.features ?? []), ...product.specifications.map((s) => `${s.label}: ${s.value}`), seo().description, getProductGalleryNote(SLUG) ?? ""].join("\n");
    expect(listing).not.toMatch(/confirmed in your (written )?quotation|sold on enquiry|not sold online/i);
    // No ₹ figure in the listing text: the one price is the buy box (commerce row), the cart and the JSON-LD.
    expect(listing).not.toContain("₹");
    expect(seo().description).toMatch(/buy online/i);
  });

  it("shows its real dispatch window again: the quote-only delivery note is gone", () => {
    expect(quoteOnlyDeliveryNote(SKU, isPurchasable(ID))).toBeUndefined();
    expect(skusWithQuoteOnlyDeliveryNote()).toEqual([]);
    expect(quoteOnlyDeliveryNote(undefined, false)).toBeUndefined();
  });

  it("is priced in the container-offices category table at the same GST-inclusive figure", () => {
    const model = containerOfficeModels(products).find((m) => m.id === ID)!;
    expect(model).toBeTruthy();
    expect({ price: model.price, size: model.size }).toEqual({ price: 254880, size: "20 ft × 10 ft (200 sq ft)" });
  });

  it("the product content switches every sale sentence on the purchasability flag, and keeps the price FAQ", () => {
    const source = readFileSync("src/components/products/MSContainerOfficeCabinContent.tsx", "utf8");
    expect(source).toContain('const sellsOnline = isPurchasable("20");');
    const m = source.match(/export const MSCO_PRICE_FAQ_QUESTION = "([^"]+)";/);
    expect(m).toBeTruthy();
    expect(source.split(`question: "${m![1]}"`).length - 1).toBe(1);
    // The price FAQ names what the price covers: the 20 ft × 10 ft cabin built to the page's specifications.
    expect(source).toContain("The price shown above is for the 20 ft × 10 ft cabin built to the specifications on this page");
  });
});
