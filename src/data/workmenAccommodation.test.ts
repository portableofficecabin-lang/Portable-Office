import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { products, categories, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { categoryModels, resolveCategoryLanding } from "./categoryLandings";
import { portableCabinRangeModels } from "./portableCabinRange";
import { getProductGalleryNote, productImageAltText } from "./productImageCaptions";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { getProductSEO } from "./productSEO";

/**
 * Workmen Accommodation (POC-WA-G1, id 39).
 *
 * Owner brief 2026-12-04: no quotation, floor plan, job card or production record states what the
 * ₹23,60,000 price bought, and no document supports a BIS, NBC 2016, BOCW Act, EHS/ESG, wind-speed,
 * zinc-coating or seismic claim for this build.
 *
 * Owner, 2026-12-08 (#431): so it is ENQUIRY-ONLY. Nothing may sell it online, emit a price offer for
 * it, or send it to Merchant Center; the page states that the dimensions, room and bed capacity,
 * fittings and installation scope (including crane and stacking) are confirmed in the written
 * quotation. Restoring the sale means changing this test on purpose, together with the verified package.
 */
const ID = "39";
const SKU = "POC-WA-G1";
const UNSUPPORTED_CLAIM = /\bBIS\b|\bNBC\b|\bBOCW\b|\bEHS\b|\bESG\b|\d\s*m\/s\b|\bgsm\b|[Ss]eismic/;
/** Cost-saving and coverage figures no record supports (owner, 2026-12-08): "20–40% lower than RCC", "20+ states". */
const UNSUPPORTED_FIGURE = /\d+\s*(?:[-–]\s*\d+\s*)?%\s*(?:cost|saving|lower|cheaper)|(?:cheaper|lower) than (?:conventional )?RCC|\d+\s*\+\s*(?:Indian\s+)?states/i;
const WORKER_RANGE = /50\s*(?:[-–]|to)\s*500/;
/** Wording that offers an online purchase or a price the buyer could pay. */
const SALE_WORDING = /buy (?:it |the [^.]* )?online|order online|add to cart|buy now|secure payment|fixed (?:online |GST-inclusive )?price|before you order/i;

const product = products.find((p) => p.id === ID)!;
const commerce = getCommerce(ID)!;
const pageSource = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
/** The Product JSON-LD description (ProductDetailServer passes productSEO.description). */
const jsonLdDescription = getProductSEO(ID, product.name).description;
const meta = () => buildProductPageMetadata(product, getProductDetailPath(product));

describe("Workmen Accommodation (POC-WA-G1) is enquiry-only", () => {
  it("keeps its static commerce identity and price record", () => {
    expect({ id: commerce.id, sku: commerce.sku, kind: commerce.kind, basePrice: commerce.basePrice }).toEqual({
      id: ID,
      sku: SKU,
      kind: "product",
      // Kept unchanged so the sale can be restored by one flag, with the verified package.
      basePrice: 2000000,
    });
    expect(product.sku).toBe(SKU);
  });

  it("cannot be bought online, priced as a sale, or sent to Merchant Center", () => {
    expect(commerce.priceConfirmed).toBe(false);
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(false);
    // The explicit feed exclusion stays as a second layer.
    expect(feedExclusionFor(SKU)).toBeDefined();
  });

  it("a stale cart line is never charged: the cart, checkout and Razorpay order route all refuse it", () => {
    // Cart, Checkout and app/api/razorpay/order all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.lines).toEqual([]);
    expect(alone.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(alone.payable).toBe(false);
    // Beside a purchasable product the whole order is refused, not silently charged without it.
    const mixed = computeTotals({ items: [{ productId: "48", quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual(["48"]);
    expect(mixed.payable).toBe(false);
  });

  it("its Product JSON-LD carries no offer, price or availability", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: commerce.h1Title,
      description: jsonLdDescription,
      sku: product.sku,
      slug: getProductDetailPath(product).replace(/^\/products\//, ""),
      category: product.category,
    }) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    const text = JSON.stringify(ld);
    expect(text).not.toMatch(/"price"|InStock|"priceCurrency"|2360000|2000000/);
  });

  it("states that dimensions, room and bed capacity, fittings and installation (crane, stacking) come with the quotation", () => {
    expect(product.description).toMatch(/dimensions, room and bed capacity, fittings and installation scope, including crane and stacking, are confirmed in your written quotation/);
    const specs = Object.fromEntries((product.specifications ?? []).map((s) => [s.label, s.value]));
    expect(specs["Dimensions"]).toBe("Confirmed in your written quotation");
    expect(specs["Room & Bed Capacity"]).toBe("Confirmed in your written quotation");
    expect(specs["Fittings"]).toBe("Confirmed in your written quotation");
    expect(specs["Installation"]).toMatch(/written quotation, including crane and stacking/);
    // The page says it twice: in the opening paragraph and in the closing quotation band.
    expect(pageSource.split("including crane and stacking of the upper floor, are confirmed in your written quotation").length - 1).toBe(1);
    expect(pageSource).toContain("Your written quotation confirms the dimensions, room and bed capacity, fittings and installation scope, including crane and stacking of the upper floor.");
  });

  it("offers no online purchase or price anywhere on its page, record or metadata", () => {
    const m = meta();
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      jsonLdDescription,
      metaTitle: String(m.title ?? ""),
      metaDescription: String(m.description ?? ""),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, sale: text.match(SALE_WORDING)?.[0] ?? null, rupee: text.match(/₹\s*[\d,]+/)?.[0] ?? null }).toEqual({ where, sale: null, rupee: null });
    }
    // No Buy Now / Add to Cart band in the content (the buy box switches to WhatsApp + Call by itself).
    expect(pageSource).not.toMatch(/BuyNowCTA|addToCart|useCart/);
  });

  it("makes no unsupported compliance, engineering, cost-saving or coverage claim in its record, page or metadata", () => {
    const m = meta();
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      feedTitle: commerce.feedTitle,
      size: commerce.size ?? "",
      jsonLdDescription,
      metaTitle: String(m.title ?? ""),
      metaDescription: String(m.description ?? ""),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, claim: text.match(UNSUPPORTED_CLAIM)?.[0] ?? null }).toEqual({ where, claim: null });
      expect({ where, figure: text.match(UNSUPPORTED_FIGURE)?.[0] ?? null }).toEqual({ where, figure: null });
    }
  });

  it("shows no worker range in its chips, record, metadata or the text its JSON-LD reads", () => {
    const m = meta();
    const chips = getKeySpecs(commerce).map((c) => `${c.label}: ${c.value}`).join(" | ");
    const texts: Record<string, string> = {
      keySpecs: chips,
      feedTitle: commerce.feedTitle,
      description: product.description,
      jsonLdDescription,
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      metaTitle: String(m.title ?? ""),
      metaDescription: String(m.description ?? ""),
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, range: WORKER_RANGE.test(text) }).toEqual({ where, range: false });
    }
    // The JSON-LD description (and, for this quote-only SKU, the meta description) is the visible description.
    expect(jsonLdDescription).toBe(product.description);
    expect(String(m.description)).toBe(product.description);
  });

  it("puts worker ranges and turnkey camp contents only in the quoted-separately section", () => {
    const start = pageSource.indexOf('id="custom-camps"');
    expect(start).toBeGreaterThan(-1);
    // The data arrays that section renders, and the FAQ answers, are the only other places allowed.
    const jsx = pageSource.slice(pageSource.indexOf("return ("));
    const customSection = jsx.slice(jsx.indexOf('id="custom-camps"'), jsx.indexOf("</section>", jsx.indexOf('id="custom-camps"')));
    expect(customSection).toContain("Quoted Separately");
    expect(customSection).toContain("customCampFeatures.map");
    expect(customSection).toContain("accommodationTypes.map");
    const outside = jsx.replace(customSection, "");
    expect({ rangeOutsideCustomSection: WORKER_RANGE.test(outside) }).toEqual({ rangeOutsideCustomSection: false });
  });

  // Badge rule (owner, 2026-12-08): no source file or AI record is on file for these renders, so they
  // are "Reference image" (not "Concept view", and no longer "Illustrative render").
  it("labels its renders as reference images (alts and gallery note)", () => {
    expect(productImageAltText["workmen-accommodation-g1-main.webp"]).toMatch(/^Reference image of /);
    expect(getProductGalleryNote("workmen-accommodation")).toMatch(/reference images/);
    const alts = [...pageSource.matchAll(/alt="([^"]+)"/g)].map((x) => x[1]);
    expect(alts.length).toBe(4);
    for (const alt of alts) expect(alt).toMatch(/^Reference image of /);
  });

  it("is listed without a price on the G+1 category page and the cabin range, and the category copy says so", () => {
    const model = categoryModels("g1-workmen-accommodation", products).find((x) => x.id === ID)!;
    expect(model.priceLabel).toBeUndefined();
    const card = portableCabinRangeModels(products).find((x) => x.sku === SKU)!;
    expect({ price: card.price, confirmConfiguration: card.confirmConfiguration }).toEqual({ price: null, confirmConfiguration: false });

    const landing = resolveCategoryLanding("g1-workmen-accommodation", products, categories)!;
    const intro = landing.intro.join(" ");
    expect(intro).toContain("Workmen Accommodation is supplied on enquiry");
    expect(intro).not.toMatch(/Both listings are/);
    const faq = landing.faqs.map((f) => f.answer).join(" ");
    expect(faq).toContain("Workmen Accommodation is listed as G+1 (two-storey), supplied on enquiry");
  });
});
