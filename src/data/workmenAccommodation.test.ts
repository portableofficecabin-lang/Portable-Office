import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, categories, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { categoryModels, resolveCategoryLanding } from "./categoryLandings";
import { portableCabinRangeModels } from "./portableCabinRange";
import { getProductGalleryNote, productImageAltText } from "./productImageCaptions";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { sellPrice } from "@/lib/pricing/gst";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { getProductSEO } from "./productSEO";

/**
 * Workmen Accommodation (POC-WA-G1, id 39).
 *
 * Owner brief 2026-12-04: no document supports a BIS, NBC 2016, BOCW Act, EHS/ESG, wind-speed,
 * zinc-coating or seismic claim for this build, so none is made (still enforced below).
 *
 * Owner, 2026-12-09: SOLD ONLINE again as ONE priced configuration, a 60 ft × 24 ft G+1 block
 * (2,880 sq ft built-up) at ₹18,70,000 ex-GST (₹22,06,600 incl. 18% GST), priced a little under the
 * competitor's smallest labour-colony block the owner named. The room and bed layout, fittings and
 * installation scope (including crane and stacking) are still set out in the written quotation. It
 * was enquiry-only from 2026-12-08 (#431) while no record stated what the earlier price bought. From
 * 2026-12-10 it is IN the Merchant feed with its clean labelled render as the product image: the
 * owner withdrew the camera-photo requirement. Changing the price or the configuration means
 * changing this test on purpose, with the owner's decision.
 */
const ID = "39";
const SKU = "POC-WA-G1";
const BASE = 1870000;
const CONFIGURATION = "60 ft × 24 ft, Ground + 1 Floor (G+1) — 2,880 sq ft built-up";
const UNSUPPORTED_CLAIM = /\bBIS\b|\bNBC\b|\bBOCW\b|\bEHS\b|\bESG\b|\d\s*m\/s\b|\bgsm\b|[Ss]eismic/;
/** Cost-saving and coverage figures no record supports (owner, 2026-12-08): "20–40% lower than RCC", "20+ states". */
const UNSUPPORTED_FIGURE = /\d+\s*(?:[-–]\s*\d+\s*)?%\s*(?:cost|saving|lower|cheaper)|(?:cheaper|lower) than (?:conventional )?RCC|\d+\s*\+\s*(?:Indian\s+)?states/i;
const WORKER_RANGE = /50\s*(?:[-–]|to)\s*500/;
/** Enquiry-only wording that the record and page no longer carry for the block sold online. */
const ENQUIRY_ONLY = /supplied on enquiry|not sold online|dimensions, room and bed capacity, fittings and installation scope[^.]*are confirmed in your written quotation/i;

const product = products.find((p) => p.id === ID)!;
const commerce = getCommerce(ID)!;
const pageSource = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
/** The Product JSON-LD description (ProductDetailServer passes productSEO.description). */
const jsonLdDescription = getProductSEO(ID, product.name).description;
const meta = () => buildProductPageMetadata(product, getProductDetailPath(product));

describe("Workmen Accommodation (POC-WA-G1) is sold online as one 60 ft x 24 ft G+1 block", () => {
  it("keeps its static commerce identity, at the owner's price and configuration", () => {
    expect({ id: commerce.id, sku: commerce.sku, kind: commerce.kind, basePrice: commerce.basePrice }).toEqual({
      id: ID,
      sku: SKU,
      kind: "product",
      basePrice: BASE,
    });
    expect(sellPrice(commerce.basePrice)).toBe(2206600);
    expect(product.sku).toBe(SKU);
    expect(commerce.size).toBe("60 ft × 24 ft, Ground + 1 Floor (G+1)");
    expect(commerce.feedTitle).toMatch(/60 ft x 24 ft/);
  });

  it("can be bought online at that one price, passes the commerce gates, and is in the Merchant feed with its render", async () => {
    expect(commerce.priceConfirmed).toBe(true);
    expect(isPurchasable(ID)).toBe(true);
    expect(isOutrightSale(ID)).toBe(true);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(true);
    // The image hold was lifted on 2026-12-10 (owner's image rule).
    expect(feedExclusionFor(SKU)).toBeUndefined();
    expect(product.images).toEqual(["/images/products/workmen-accommodation-g1-main.webp"]);
    const xml = await merchantFeedGET().text();
    const item = xml.split("<item>").slice(1).map((c) => c.split("</item>")[0]).find((c) => c.includes(`<g:id>${SKU}</g:id>`));
    expect(item).toBeTruthy();
    expect(item).toContain("<g:price>2206600.00 INR</g:price>");
    expect(item).toContain("/images/products/workmen-accommodation-g1-main.webp");
  });

  it("the cart, checkout and Razorpay order route all charge it at the same price", () => {
    // Cart, Checkout and app/api/razorpay/order all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.skipped).toEqual([]);
    expect(alone.lines.map((l) => [l.productId, l.unitPrice])).toEqual([[ID, 2206600]]);
    expect(alone.payable).toBe(true);
  });

  it("its Product JSON-LD carries one offer at the GST-inclusive price, with the visible description", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: commerce.h1Title,
      description: jsonLdDescription,
      sku: product.sku,
      slug: getProductDetailPath(product).replace(/^\/products\//, ""),
      category: product.category,
    }) as Record<string, unknown>;
    const offers = (Array.isArray(ld.offers) ? ld.offers[0] : ld.offers) as Record<string, unknown>;
    expect(offers).toBeTruthy();
    expect(Number(offers.price)).toBe(2206600);
    expect(JSON.stringify(ld)).not.toMatch(/2360000|2000000/);
    // The JSON-LD description is the visible description, word for word.
    expect(jsonLdDescription).toBe(product.description);
  });

  it("states the priced configuration, and that the layout, fittings and installation come with the quotation", () => {
    const specs = Object.fromEntries((product.specifications ?? []).map((s) => [s.label, s.value]));
    expect((product.specifications ?? [])[0]?.label).toBe("Priced Configuration");
    expect(specs["Priced Configuration"]).toBe(CONFIGURATION);
    expect(specs["Dimensions"]).toBe("60 ft × 24 ft (2,880 sq ft built-up)");
    expect(specs["Floors"]).toBe("G+1 (ground + first floor)");
    expect(specs["Room & Bed Capacity"]).toBe("Layout and bed count set out in your written quotation");
    expect(specs["Fittings"]).toBe("Set out in your written quotation");
    expect(specs["Installation"]).toMatch(/written quotation, including crane and stacking/);
    expect(product.description).toMatch(/60 ft × 24 ft \(2,880 sq ft built-up\)/);
    expect(product.description).toMatch(/room and bed layout, fittings and installation scope, including crane and stacking, are set out in your written quotation/);
    expect(pageSource).toContain("This page lists a 60 ft × 24 ft (2,880 sq ft built-up) G+1 (two-storey) workmen accommodation block");
    expect(pageSource).toContain("at the fixed price shown above, inclusive of 18% GST");
    expect(pageSource).toContain("For the 60 ft × 24 ft G+1 block sold on this page, your written quotation sets out the room and bed layout, fittings and installation scope, including crane and stacking of the upper floor");
  });

  it("names no ₹ figure itself and no enquiry-only wording: the one price is the buy box, the cart and the JSON-LD", () => {
    const m = meta();
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      jsonLdDescription,
      metaTitle: String(m.title ?? ""),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, enquiry: text.match(ENQUIRY_ONLY)?.[0] ?? null, rupee: text.match(/₹\s*[\d,]+/)?.[0] ?? null }).toEqual({ where, enquiry: null, rupee: null });
    }
    // The meta description carries the commerce price, as for every product sold online.
    expect(String(m.description)).toContain("22,06,600");
    // No Buy Now / Add to Cart band in the content: the buy box above it renders the cart buttons.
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
    // Purchasable, so the meta description is the commerce line (use, price, delivery, CTA); the size
    // is shed because the full line would overrun 160 characters.
    expect(String(m.description)).toContain("Workmen Accommodation for Labour Camps. ₹22,06,600 (incl. GST). Delivery ");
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

  it("is listed with its fixed price on the G+1 category page and the cabin range, with nothing to confirm", () => {
    const model = categoryModels("g1-workmen-accommodation", products).find((x) => x.id === ID)!;
    expect(model.priceLabel).toContain("22,06,600");
    const card = portableCabinRangeModels(products).find((x) => x.sku === SKU)!;
    expect({ price: card.price, size: card.size, confirmConfiguration: card.confirmConfiguration }).toEqual({
      price: 2206600,
      size: commerce.size,
      confirmConfiguration: false,
    });

    const landing = resolveCategoryLanding("g1-workmen-accommodation", products, categories)!;
    const intro = landing.intro.join(" ");
    expect(intro).not.toContain("Workmen Accommodation is supplied on enquiry");
    const faq = landing.faqs.map((f) => f.answer).join(" ");
    expect(faq).toContain(`Workmen Accommodation is listed as ${commerce.size}`);
    expect(faq).not.toContain(`Workmen Accommodation is listed as ${commerce.size}, supplied on enquiry`);
  });
});
