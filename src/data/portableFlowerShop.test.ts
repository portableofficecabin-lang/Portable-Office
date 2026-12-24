import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable, offerProductIdFor } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, visibleImageCaption } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import {
  packagePriceGstBreakdown,
  packagePriceInclGst,
  packagePriceLine,
  packagePriceNote,
  quoteOnlyPackagePrice,
} from "./quoteOnlyPackagePrices";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill } from "./quoteOnlyAvailabilityPill";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { gstAmount, sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import { QuoteOnlyPackagePriceBox } from "@/components/products/QuoteOnlyPackagePriceBox";
import {
  FLOWER_SHOP_APPLICATIONS,
  FLOWER_SHOP_BENEFITS,
  FLOWER_SHOP_CONSTRUCTION,
  FLOWER_SHOP_FAQS,
  FLOWER_SHOP_INCLUDED,
  FLOWER_SHOP_INTERIOR_LAYOUT,
  FLOWER_SHOP_NOT_INCLUDED,
  FLOWER_SHOP_ORDER_PROCESS,
  FLOWER_SHOP_PRICE_BASIS,
  FLOWER_SHOP_PRICE_TABLE_ITEM,
  FLOWER_SHOP_TRANSPORT_NOTE,
  PortableFlowerShopContent,
  flowerShopPackagePrice,
} from "@/components/products/PortableFlowerShopContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Portable Flower Shop, 10 × 10 ft (id 84, POC-PFS-1010): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the "Product Overview", "Key Features", "Standard Interior
 *     Layout", "Construction and Material Specifications", the "Technical Specification Table", the "Standard
 *     Package Price" table with its price basis, "Included in the Price" and "Not Included in the Price",
 *     "Suitable Applications", "Benefits of a Portable Flower Shop", "Order and Delivery Process", nine FAQs,
 *     the "Image File Names and Alt Text" and the "SEO Keywords";
 *   - the copy's "Order and Delivery Process": an enquiry, then a quotation confirming the price, transport and
 *     delivery schedule: enquiry-only (kind "custom", priceConfirmed false, basePrice 0), never fed, with one
 *     display-only standard package price, which the copy shows with its GST breakdown;
 *   - the owner's four views, in the copy's order and under its file names;
 *   - no meta title or description in the copy: they are drawn from it, with no term another page owns (no
 *     keyword cannibalisation, owner rule 2026-11-05);
 *   - the owner's corrections of 2026-12-24, matching the specification to the four views: a fixed front canopy
 *     in place of the fold-out awning, no outdoor display shelf or rolling shutter in the standard package, the
 *     rear louvre ventilators kept, no manufacturing period (schedules confirmed in the written quotation), and
 *     transportation, unloading and positioning confirmed for the delivery PIN code. The price is unchanged.
 */

const ID = "84";
const SKU = "POC-PFS-1010";
const SLUG = "portable-flower-shop";
const NAME = "Portable Flower Shop – 10 × 10 ft";
const TITLE = "Portable Flower Shop – 10 × 10 ft | Wet Floor & Chiller Bay";

/** Perspective (front three-quarter), front, back, top: the copy's order and file names. */
const GALLERY = [
  "/images/products/portable-flower-shop/portable-flower-shop-10x10.webp",
  "/images/products/portable-flower-shop/portable-flower-shop-front-view.webp",
  "/images/products/portable-flower-shop/portable-flower-shop-back-view.webp",
  "/images/products/portable-flower-shop/portable-flower-shop-top-view.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (3), (1) and (4) as dropped). The served copies keep their VP8
 *  picture data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["730351afb80c5587", "9c98d0fa9aeb1b41", "de47f7187e2a9531", "7096fcb642a0f3dd"];

const OVERVIEW =
  "Start your flower business with a compact, attractive and fully functional Portable Flower Shop designed specifically for florists, bouquet makers, garland sellers and cut-flower businesses.\n\n" +
  "Our 10 × 10 ft prefabricated flower shop provides 100 sq. ft. of commercial space, combining a modern glass frontage with dedicated flower display areas, a bouquet preparation workstation and provisions for floral refrigeration.\n\n" +
  "The insulated structure features a washable, anti-skid tiled floor with integrated drainage, a stainless steel conditioning sink, a bucket-filling tap and a dedicated chiller bay.\n\n" +
  "Designed for installation near temples, hospitals, wedding halls, markets, residential developments and commercial streets, the unit provides a professional and relocatable alternative to temporary roadside stalls.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableFlowerShopContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Portable Flower Shop (POC-PFS-1010): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the portable cabins", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: NAME,
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Portable Glass Office Cabin (id 76), so every existing product keeps its position.
    // Relative, not "last": other new pages (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === "76")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "76"));
  });

  it("cannot be bought online and never enters the Merchant feed", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice }).toEqual({
      sku: SKU,
      kind: "custom",
      priceConfirmed: false,
      basePrice: 0,
    });
    expect(c.showIndicativePrice).toBeUndefined();
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((x) => x.id === ID || x.sku === SKU)).toBe(false);
    // No legacy catalogue price either: the figures on the page come from quoteOnlyPackagePrices.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
  });

  it("shows \"Available to Order\" as the availability pill every product shows", () => {
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
    expect(showsAvailabilityPill(SKU, isPurchasable(ID))).toBe(true);
  });

  it("uses the owner's H1, a title and description drawn from the copy, and the copy's overview", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(TITLE);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "10 × 10 ft portable flower shop with a glass front, front canopy, tiled wet floor, conditioning sink and chiller bay. ₹2,30,100 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "A 10 × 10 ft portable flower shop with a toughened glass front, fixed front canopy, tiled wet floor with drainage, stainless steel conditioning sink and chiller bay. Supplied on enquiry.",
    );
  });

  it("targets the copy's flower shop terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "portable flower shop",
      "florist cabin",
      "prefab flower shop",
      "portable florist unit",
      "flower stall cabin",
      "10 x 10 ft flower shop",
      "flower shop with chilled display",
      "ready-made flower shop",
      "roadside flower shop unit",
      "flower shop setup price india",
      "prefabricated flower shop manufacturer india",
    ]);
    // Terms other pages own: the Portable Shop Cabin's shop cabin, kiosk and retail terms (id 48), the retail
    // showroom (65), phone repair (71), bakery outlet (72), container cafe (47), coffee shop (77), the other new
    // shop-group pages and the broad portable / porta cabin, container and office terms.
    const OTHER =
      /kiosk|shop cabin|portable shop|retail|showroom|repair|bakery|outlet|caf[eé]|coffee|restaurant|kitchen|supermarket|juice|portable cabin|porta cabin|container|office|security/i;
    const OWN = /flower|florist/i;
    for (const k of keywords) {
      expect({ k, ownTerm: OWN.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no manufacturing, dispatch or delivery-time promise, and withholds the sheet-steel grade row", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("10 × 10 ft (100 sq ft)");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Portable Cabins");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    // The key-spec strip names no working-day window, and neither does the page: the manufacturing step leaves
    // the schedules to the written quotation, in the owner's words (2026-12-24).
    const chipsHtml = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce: c }));
    expect(chipsHtml).toContain("Confirmed in your written quotation");
    expect(chipsHtml).not.toMatch(/working days?/i);
    const TIME_PROMISE = /working days?|\d+\s?(?:–|-|to)\s?\d+\s?(?:days?|weeks?)|\bwithin \d|\d+\s?(?:days?|weeks?)\b/i;
    expect(ownSource).not.toMatch(TIME_PROMISE);
    expect(JSON.stringify({ p: product, n: c.note, d: c.deliveryDays, q: quoteOnlyPackagePrice(SKU, false) })).not.toMatch(TIME_PROMISE);
    expect(FLOWER_SHOP_ORDER_PROCESS[3]).toEqual({
      step: "Manufacturing:",
      text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
    });
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Florists, bouquet makers and garland businesses, and flower counters at temple and hospital entrances, wedding and function halls, nurseries, residential townships and markets",
    );
    // A small load: the copy's own row.
    expect(spec("Transportation")).toBe("Single light truck with suitable deck size");
  });

  it("states no certification, warranty, lifespan, free delivery or same-day promise, and names no other business or dispatch place", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|nationwide/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory/i);
  });
});

describe("Portable Flower Shop: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("is the copy's ₹1,95,000 + ₹35,100 GST = ₹2,30,100 including GST, from the site's one GST arithmetic", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(195_000);
    expect(gstAmount(price.basePrice)).toBe(35_100);
    expect(sellPrice(price.basePrice)).toBe(230_100);
    expect(packagePriceInclGst(price)).toBe("₹2,30,100");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹2,30,100 including 18% GST");
    expect(packagePriceGstBreakdown(price)).toBe("₹1,95,000 base price + ₹35,100 GST (18%)");
  });

  it("shows the copy's GST breakdown in the price box, with its price basis and transport sentence", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.gstBreakdown).toBe(true);
    expect(price.covers).toBe("Price basis: Ex-works, standard configuration.");
    expect(price.quotedSeparately).toBe(
      "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code.",
    );
    expect(packagePriceNote(price)).toBe(
      "Price basis: Ex-works, standard configuration. Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code.",
    );
    const box = renderToStaticMarkup(React.createElement(QuoteOnlyPackagePriceBox, { packagePrice: price, sku: SKU }));
    expect(box).toContain(">Standard package price<");
    expect(box).toContain(">₹2,30,100<");
    expect(box).toContain(">incl. GST<");
    expect(box).toContain(">₹1,95,000 base price + ₹35,100 GST (18%)<");
    expect(box.match(/₹[\d,]+/g)).toEqual(["₹2,30,100", "₹1,95,000", "₹35,100"]);
    expect(box).not.toMatch(/button|href=/i);
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the flower shop is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's price table reads the price box's own record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(view).toContain("const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);");
    // The page renders the component with no props: the one render-line form the page-branch auto-updater
    // accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES).
    expect(view).toContain('{slug === "portable-flower-shop" && <div className="mt-16"><PortableFlowerShopContent /></div>}');
    // The component makes the price box's call itself (no offer product stands in for this page), so the
    // figures are the same record.
    expect(offerProductIdFor(ID)).toBe(ID);
    expect(flowerShopPackagePrice()).toEqual(quoteOnlyPackagePrice(getCommerce(ID)!.sku, isPurchasable(ID)));
    expect(flowerShopPackagePrice()).toEqual(price);
    expect(ownSource).toContain("quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null");
    expect(ownSource.match(/quoteOnlyPackagePrice\(/g)).toHaveLength(1);
    expect(ownSource.match(/isPurchasable\(/g)).toHaveLength(1);
    // The component types no figure: the ones it shows are that record's amount, GST and total.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).not.toMatch(/sellPrice|\d{5,}|\d_\d{3}|\d,\d{2,3}\b/);
    expect(ownSource.match(/formatINR\(/g)).toEqual(["formatINR(", "formatINR("]);
    expect(ownSource).toContain("formatINR(packagePrice.basePrice)");
    expect(ownSource).toContain("formatINR(gstAmount(packagePrice.basePrice))");
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
    const html = renderToStaticMarkup(React.createElement(PortableFlowerShopContent));
    const table = html.slice(html.indexOf(`data-price-table="${SLUG}"`), html.indexOf("</table>", html.indexOf(`data-price-table="${SLUG}"`)));
    const cells = [...table.matchAll(/<(?:th|td)[^>]*>([^<]*)<\/(?:th|td)>/g)].map((m) => m[1]);
    expect(cells).toEqual([
      "Description",
      "Amount",
      "Portable Flower Shop – 10 × 10 ft",
      "₹1,95,000",
      "GST @ 18%",
      "₹35,100",
      "Total price including GST",
      "₹2,30,100",
    ]);
    // The only ₹ figures in the component are the table's three (the GST answer sits in the closed FAQ).
    for (const f of html.match(/₹[\d,]+/g) ?? []) expect({ f, known: ["₹1,95,000", "₹35,100", "₹2,30,100"].includes(f) }).toEqual({ f, known: true });
    expect((html.match(/₹[\d,]+/g) ?? []).slice(0, 3)).toEqual(["₹1,95,000", "₹35,100", "₹2,30,100"]);
    expect(html).toContain(">Does the price include GST?<");
    // Without a record (for example once the flower shop is sold online) the table and the GST answer are left
    // out, never a stale figure.
    const bare = renderToStaticMarkup(React.createElement(PortableFlowerShopContent, { packagePrice: null }));
    expect(bare).not.toContain("₹");
    expect(bare).not.toContain("data-price-table");
    expect(bare).not.toContain("Does the price include GST?");
    expect(bare).toContain(FLOWER_SHOP_PRICE_BASIS);
  });

  it("publishes no figure but the price, its GST and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored package price,
    // its GST, the published total and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["195_000", "195000", "1,95,000", "35,100", "35100", "35_100", "2,30,100", "230100", "230_100", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableFlowerShopContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PFS-1010"')[0].split("Portable Flower Shop, 10 × 10 ft (id 84)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "84", sku: "POC-PFS-1010"')[0].split("PORTABLE FLOWER SHOP")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "84",')[0].split("PORTABLE FLOWER SHOP")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"84": {')[0].split("Portable Flower Shop, 10 × 10 ft (id 84)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-flower-shop-10x10.webp"')[0].split("Portable Flower Shop, 10 × 10 ft (id 84")[1] ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    expect(sources.commerceRecordComment.length).toBeGreaterThan(100);
    expect(sources.productRecordComment.length).toBeGreaterThan(100);
    expect(sources.seoRecordComment.length).toBeGreaterThan(100);
    expect(sources.captionsComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Portable Flower Shop: the owner's copy", () => {
  it("has the copy's key features and technical specification table, word for word and in order", () => {
    expect(product.features).toEqual([
      "Compact 10 × 10 ft commercial structure.",
      "Modern toughened glass frontage.",
      "Decorative wooden exterior cladding.",
      "Insulated walls and roofing.",
      "Dedicated flower display shelving.",
      "Fixed front canopy.",
      "Anti-skid tiled flooring with drainage.",
      "Stainless steel flower conditioning sink.",
      "Dedicated floral chiller bay.",
      "Bouquet and garland preparation workstation.",
      "Daylight-tone display lighting.",
      "Billing and POS provision.",
      "Air-conditioning and ventilation provisions.",
      "Relocatable prefabricated construction.",
    ]);
    expect(product.specifications).toEqual([
      { label: "External Dimensions", value: "10 × 10 ft" },
      { label: "Floor Area", value: "100 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Frame", value: "Mild steel, painted" },
      { label: "Wall Insulation", value: "50 mm sandwich panel" },
      { label: "Roof Insulation", value: "50 mm sandwich panel" },
      { label: "Glass Frontage", value: "10 mm toughened glass" },
      { label: "Entrance Door", value: "Glass door with closer" },
      { label: "Front Canopy", value: "Fixed front canopy" },
      { label: "Floor Base", value: "18 mm cement board" },
      { label: "Flooring", value: "Anti-skid ceramic tile" },
      { label: "Drainage", value: "Sloped wet floor with strained floor trap" },
      { label: "Washing Station", value: "SS conditioning sink and bucket tap" },
      { label: "Chiller Provision", value: "4 ft bay, 16 A socket and condensate drain" },
      { label: "Work Bench", value: "4 ft laminate-finished bench" },
      { label: "Display Shelving", value: "Three-tier wall shelves" },
      { label: "Electrical Sockets", value: "Six power points" },
      { label: "Lighting", value: "LED panels and daylight-tone lamps" },
      { label: "Electrical Protection", value: "DB with earth leakage protection" },
      { label: "AC Provision", value: "One 1-ton split AC" },
      { label: "Ventilation", value: "Two louvres and exhaust fan point" },
      { label: "Approximate Weight", value: "1.6 tonnes" },
      { label: "Foundation", value: "Concrete support pads or level plinth" },
      { label: "Transportation", value: "Single light truck with suitable deck size" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("10 × 10 ft");
  });

  it("keeps the owner's sections below the specifications in order, with one quote button to the contact page", () => {
    const html = renderToStaticMarkup(React.createElement(PortableFlowerShopContent));
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Standard Interior Layout",
      "Construction and Material Specifications",
      "Standard Package Price",
      "Suitable Applications",
      "Benefits of a Portable Flower Shop",
      "Order and Delivery Process",
      "Frequently Asked Questions",
    ]);
    const h3 = [...html.matchAll(/<h3 class="font-display[^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]);
    expect(h3).toEqual([
      "Structural Framework",
      "Walls and Roofing",
      "Glass Frontage and Entrance",
      "Front Canopy",
      "Flooring and Drainage",
      "Plumbing System",
      "Electrical and Lighting",
      "Ventilation",
      "Included in the Price",
      "Not Included in the Price",
      "Quick Installation",
      "Professional Product Display",
      "Easy Cleaning",
      "Floral Refrigeration Provision",
      "Compact Business Space",
      "Relocatable Construction",
    ]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // The quote button closes the "Order and Delivery Process", whose first step is the enquiry.
    const at = ownSource.indexOf("ORDER_PROCESS.map");
    expect(ownSource.indexOf("Request a Quote <ChevronRight", at)).toBeGreaterThan(at);
    expect(ownSource.indexOf("Request a Quote <ChevronRight")).toBeLessThan(ownSource.indexOf("Frequently Asked Questions"));
    // Each order step shows its lead in bold, then its sentence.
    for (const s of FLOWER_SHOP_ORDER_PROCESS) expect(html).toContain(`<strong class="font-semibold text-foreground">${s.step}</strong> ${s.text}`);
    expect(html).toContain(`<strong class="font-semibold text-foreground">Price basis:</strong> ${FLOWER_SHOP_PRICE_BASIS}`);
    expect(html).toContain(FLOWER_SHOP_TRANSPORT_NOTE);
  });

  it("has the copy's interior layout and construction specifications, word for word", () => {
    expect(FLOWER_SHOP_INTERIOR_LAYOUT).toEqual([
      { area: "Total floor area", configuration: "100 sq. ft." },
      { area: "Glass entrance", configuration: "3 ft clear opening" },
      { area: "Front display", configuration: "Full-height glass frontage" },
      { area: "Front canopy", configuration: "Fixed, projection as per approved drawing" },
      { area: "Wet preparation area", configuration: "4 × 10 ft" },
      { area: "Washing station", configuration: "Stainless steel conditioning sink with pull-out spray" },
      { area: "Bucket filling", configuration: "Separate water tap" },
      { area: "Bucket storage", configuration: "Two-tier shelf" },
      { area: "Chiller bay", configuration: "4 ft with 16 A socket and condensate drain" },
      { area: "Workstation", configuration: "4 ft bouquet and garland preparation bench" },
      { area: "Wrapping station", configuration: "Ribbon rail and wrap-roll holder" },
      { area: "Wall displays", configuration: "Three shelf tiers along the front portion of both side walls" },
      { area: "Billing station", configuration: "Counter ledge with POS socket and cash drawer space" },
    ]);
    expect(FLOWER_SHOP_CONSTRUCTION).toEqual([
      {
        part: "Structural Framework",
        points: [
          "Mild steel structural frame.",
          "50 × 50 mm MS columns.",
          "50 × 50 mm roof members.",
          "Protective primer and exterior paint finish.",
          "Final structural sections as per approved manufacturing drawing.",
        ],
      },
      {
        part: "Walls and Roofing",
        points: [
          "50 mm insulated sandwich panels.",
          "Pre-painted steel finish on both sides.",
          "Weather-resistant exterior cladding.",
          "Insulated roofing system.",
          "Internal clear height of 8 ft 6 in.",
        ],
      },
      {
        part: "Glass Frontage and Entrance",
        points: [
          "10 mm toughened glass frontage.",
          "Powder-coated aluminium glazing frames.",
          "Glass entrance door with closer.",
          "Dedicated front signage fascia.",
        ],
      },
      {
        part: "Front Canopy",
        points: ["Galvanised steel canopy framework.", "Metal sheet canopy cover."],
      },
      {
        part: "Flooring and Drainage",
        points: [
          "18 mm cement board over steel floor joists.",
          "Anti-skid ceramic tile flooring.",
          "Wet-area floor slope of 1:100 towards the floor trap.",
          "Leaf and debris strainer.",
          "Washable flooring suitable for regular flower preparation activities.",
        ],
      },
      {
        part: "Plumbing System",
        points: [
          "Stainless steel conditioning sink.",
          "Pull-out spray fitting.",
          "Dedicated bucket-filling tap.",
          "Water inlet connection.",
          "UPVC drainage piping.",
          "Single external drainage outlet.",
        ],
      },
      {
        part: "Electrical and Lighting",
        points: [
          "Concealed electrical wiring.",
          "Two LED panel lights.",
          "Two daylight-tone display lamps.",
          "Six electrical power points.",
          "Dedicated 16 A chiller socket.",
          "Distribution board with earth leakage protection.",
          "Provision for one 1-ton split AC.",
        ],
      },
      {
        part: "Ventilation",
        points: ["Two high-level rear louvre ventilators.", "Exhaust fan electrical provision.", "Air-conditioning provision for temperature management."],
      },
    ]);
  });

  it("matches the four views as the owner decided on 2026-12-24: a fixed front canopy, the rear louvres kept, no outdoor display shelf or rolling shutter", () => {
    const c = getCommerce(ID)!;
    const html = renderToStaticMarkup(React.createElement(PortableFlowerShopContent));
    // Everything the page and its records say about the unit: catalogue text, SEO, commerce, the price box
    // record, the gallery note and the rendered section copy. The two optional items' own lines in "Not
    // Included in the Price" (and the commerce note that repeats them) are checked separately below.
    const OPTIONAL = ["Outdoor display shelf (optional, quoted separately).", "Rolling shutter (optional, quoted separately)."];
    const said = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductGalleryNote(SLUG) ?? "",
      GALLERY.map((src) => getImageAltText(src)).join(" "),
      OPTIONAL.reduce((h, line) => h.split(line).join(" "), html),
    ].join(" ");
    // The canopy is fixed: no fold-out awning, no opening mechanism, no folded position.
    expect(said).not.toMatch(/awning|fold-out|gas[- ]strut|folded position/i);
    expect(spec("Front Canopy")).toBe("Fixed front canopy");
    expect(FLOWER_SHOP_INTERIOR_LAYOUT.find((r) => r.area === "Front canopy")?.configuration).toBe("Fixed, projection as per approved drawing");
    expect(FLOWER_SHOP_CONSTRUCTION.find((p) => p.part === "Front Canopy")?.points).toEqual(["Galvanised steel canopy framework.", "Metal sheet canopy cover."]);
    expect(FLOWER_SHOP_INCLUDED).toContain("Fixed front canopy.");
    expect(product.features).toContain("Fixed front canopy.");
    // Not part of the standard package: the outdoor display shelf and the rolling shutter. The owner's final
    // decision (2026-12-24): both are optional and quoted separately, so each appears once, as its own line in
    // "Not Included in the Price", and nowhere else on the page or in the records (no spec row, feature,
    // inclusion, layout or construction line, and no figure).
    expect(said).not.toMatch(/rolling shutter|security shutter|\bshutter\b|outdoor display|outdoor (flower )?shelf/i);
    for (const line of OPTIONAL) {
      expect({ line, listed: FLOWER_SHOP_NOT_INCLUDED.filter((x) => x === line).length }).toEqual({ line, listed: 1 });
      expect({ line, rendered: html.split(line).length - 1 }).toEqual({ line, rendered: 1 });
    }
    expect(FLOWER_SHOP_NOT_INCLUDED.filter((x) => /shutter|outdoor/i.test(x))).toEqual(OPTIONAL);
    expect(c.note).toContain("the outdoor display shelf and rolling shutter are optional and quoted separately");
    // Kept, as the copy wrote them: the two high-level rear louvre ventilators (the note says they are not shown).
    expect(spec("Ventilation")).toBe("Two louvres and exhaust fan point");
    expect(FLOWER_SHOP_CONSTRUCTION.find((p) => p.part === "Ventilation")?.points[0]).toBe("Two high-level rear louvre ventilators.");
    expect(getProductGalleryNote(SLUG)).toContain("The two rear louvre ventilators are not shown.");
    // The price is unchanged by these corrections.
    expect(quoteOnlyPackagePrice(SKU, false)?.basePrice).toBe(195_000);
    expect(product.specifications).toHaveLength(24);
    expect(FLOWER_SHOP_INTERIOR_LAYOUT).toHaveLength(13);
    expect(FLOWER_SHOP_INCLUDED).toHaveLength(15);
  });

  it("has the copy's price lists, applications, benefits and order process, word for word", () => {
    expect(FLOWER_SHOP_PRICE_TABLE_ITEM).toBe(NAME);
    expect(FLOWER_SHOP_PRICE_BASIS).toBe("Ex-works, standard configuration.");
    expect(FLOWER_SHOP_INCLUDED).toEqual([
      "Complete prefabricated steel structure.",
      "Insulated walls and roof.",
      "Toughened glass frontage and entrance.",
      "Fixed front canopy.",
      "Anti-skid tiled flooring with drainage.",
      "Stainless steel conditioning sink.",
      "Bucket-filling water tap.",
      "Chiller bay with electrical and drainage provisions.",
      "Bouquet preparation workstation.",
      "Ribbon rail and wrap-roll holder.",
      "Flower display shelves.",
      "Internal electrical wiring and lighting.",
      "Plumbing arrangements.",
      "Air-conditioning provision.",
      "Exterior and interior finishing.",
    ]);
    expect(FLOWER_SHOP_NOT_INCLUDED).toEqual([
      "Floral display chiller.",
      "Air-conditioning unit.",
      "Flowers, plants and stock.",
      "Flower buckets and decorative accessories.",
      "POS machine and computer.",
      "Custom signage lettering.",
      "Outdoor display shelf (optional, quoted separately).",
      "Rolling shutter (optional, quoted separately).",
      "Civil foundation work.",
      "External utility connections.",
      "Transportation, unloading and positioning.",
    ]);
    expect(FLOWER_SHOP_TRANSPORT_NOTE).toBe(
      "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code.",
    );
    // The price box and the "Standard Package Price" section say the same thing about the basis and transport.
    expect(quoteOnlyPackagePrice(SKU, false)!.covers).toBe(`Price basis: ${FLOWER_SHOP_PRICE_BASIS}`);
    expect(quoteOnlyPackagePrice(SKU, false)!.quotedSeparately).toBe(FLOWER_SHOP_TRANSPORT_NOTE);
    expect(FLOWER_SHOP_APPLICATIONS).toEqual([
      "Independent flower businesses.",
      "Florists and bouquet makers.",
      "Garland preparation businesses.",
      "Pooja flower sellers.",
      "Temple entrance flower counters.",
      "Hospital entrance flower businesses.",
      "Wedding and function hall flower counters.",
      "Nursery and cut-flower sales points.",
      "Residential township flower businesses.",
      "Roadside and commercial market florists.",
    ]);
    expect(FLOWER_SHOP_BENEFITS).toEqual([
      {
        title: "Quick Installation",
        text: "Factory-built construction reduces the on-site work required to establish a permanent-looking flower business.",
      },
      {
        title: "Professional Product Display",
        text: "The glass frontage and dedicated display shelves provide visibility for flower arrangements, bouquets and potted plants.",
      },
      {
        title: "Easy Cleaning",
        text: "The tiled wet floor, drainage system and stainless steel sink simplify daily cleaning and flower preparation.",
      },
      {
        title: "Floral Refrigeration Provision",
        text: "The dedicated chiller bay allows customers to install suitable refrigeration equipment for their flower inventory.",
      },
      { title: "Compact Business Space", text: "The 100 sq. ft. layout makes efficient use of available commercial land." },
      {
        title: "Relocatable Construction",
        text: "The unit can be disconnected, transported and positioned at another suitable location if business requirements change.",
      },
    ]);
    expect(FLOWER_SHOP_ORDER_PROCESS).toEqual([
      { step: "Submit your enquiry:", text: "Share your delivery PIN code, site photographs and business requirements." },
      { step: "Quotation and layout confirmation:", text: "We confirm the package price, specifications, transportation costs and delivery schedule." },
      {
        step: "Site preparation:",
        text: "Prepare the required foundation, water connection, drainage and electrical supply according to the approved drawing.",
      },
      {
        step: "Manufacturing:",
        text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
      },
      { step: "Delivery and placement:", text: "The unit is transported to your site and positioned on the prepared foundation." },
      {
        step: "Handover:",
        text: "Complete the agreed installation and connection work before fitting your floral equipment and stocking the unit.",
      },
    ]);
  });

  it("has the owner's nine FAQs, word for word, the GST answer with the price box's own figure", () => {
    expect(FLOWER_SHOP_FAQS).toEqual([
      {
        q: "Why does the flower shop have tiled flooring and drainage?",
        a: "Flower preparation involves changing bucket water, cutting stems, watering plants and cleaning. The anti-skid ceramic flooring and integrated drain help maintain a clean and practical working environment.",
      },
      {
        q: "Is the floral display chiller included?",
        a: "No. A dedicated 4 ft chiller bay, 16 A power socket and condensate drain are included. Customers can purchase a suitable floral display chiller separately.",
      },
      {
        q: "Can flowers be stored during hot weather?",
        a: "The insulated walls and roof help reduce heat transfer. Air-conditioning and suitable floral refrigeration can be installed according to the type of flowers and storage requirements.",
      },
      {
        q: "Can I sell potted plants along with flowers?",
        a: "Yes. The internal lower shelves can accommodate suitable potted plants. Larger configurations can be manufactured according to your requirements.",
      },
      {
        q: "Is the workstation suitable for garland making?",
        a: "Yes. The 4 ft workstation includes a preparation surface, ribbon rail, wrapping material holder and storage space suitable for bouquet and garland preparation.",
      },
      {
        q: "Can the exterior colour be customised?",
        a: "Yes. Exterior colours, decorative cladding and signage designs can be customised before manufacturing.",
      },
      {
        q: "Can the Portable Flower Shop be relocated?",
        a: "Yes. After disconnecting water, drainage and electrical services, the unit can be lifted and transported to another suitable location.",
      },
      {
        q: "Is air conditioning included?",
        a: "No. Provision for a 1-ton split AC is included, but the air-conditioning equipment is excluded.",
      },
    ]);
    // The ninth answer is built from the record: "Yes. The standard package price of ₹2,30,100 includes 18% GST."
    expect(ownSource).toContain("a: `Yes. The standard package price of ${packagePriceInclGst(price)} includes ${GST_PERCENT_LABEL} GST.`");
    expect(`Yes. The standard package price of ${packagePriceInclGst(quoteOnlyPackagePrice(SKU, false)!)} includes 18% GST.`).toBe(
      "Yes. The standard package price of ₹2,30,100 includes 18% GST.",
    );
    const html = renderToStaticMarkup(React.createElement(PortableFlowerShopContent));
    const questions = [...html.matchAll(/<button[^>]*>([^<]*)<svg/g)].map((m) => m[1]);
    expect(questions).toEqual([...FLOWER_SHOP_FAQS.map((f) => f.q), "Does the price include GST?"]);
  });

  it("is rendered on this product's page only, in lines the page-branch auto-updater accepts", () => {
    expect(view.match(/<PortableFlowerShopContent /g)).toHaveLength(1);
    expect(view).toContain('import { PortableFlowerShopContent } from "@/components/products/PortableFlowerShopContent";');
    // The same patterns as scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES (import, one-line comment, render line).
    const lines = view.split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes("<PortableFlowerShopContent />"));
    expect(lines[i]).toMatch(/^\s*\{(?:cs === "[a-z0-9-]+" && )?slug === "[a-z0-9-]+" && <div className="[a-z0-9 -]+"><[A-Z][A-Za-z0-9]*Content \/><\/div>\}$/);
    expect(lines[i - 1]).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    expect(lines.find((l) => l.includes("import { PortableFlowerShopContent }"))).toMatch(
      /^import \{ [A-Z][A-Za-z0-9]*Content \} from "@\/components\/products\/[A-Z][A-Za-z0-9]*Content";$/,
    );
  });
});

describe("Portable Flower Shop: images", () => {
  it("shows the owner's four views in the copy's order, perspective first, whole in the gallery's 4:3 frame", () => {
    expect(product.images).toEqual(GALLERY);
    expect(GALLERY.map((src) => basename(src))).toEqual([
      "portable-flower-shop-10x10.webp",
      "portable-flower-shop-front-view.webp",
      "portable-flower-shop-back-view.webp",
      "portable-flower-shop-top-view.webp",
    ]);
    // The views are 16:9: "contain" shows them whole instead of trimming the shop's sides.
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const raw = readFileSync(file);
      const bytes = raw.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      // VP8X canvas: 1672 × 941, the 16:9 views as dropped.
      expect({ src, w: raw.readUIntLE(24, 3) + 1, h: raw.readUIntLE(27, 3) + 1 }).toEqual({ src, w: 1672, h: 941 });
      const served = describeServedWebp(raw);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|Ideogram|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
      expect({ src, sha: served.droppedSha256?.slice(0, 16) }).toEqual({ src, sha: GALLERY_SHA256_PREFIX[i] });
    });
  });

  it("uses the copy's alts, which match the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "10 × 10 ft portable flower shop with sage-green steel panels, glass frontage, wooden cladding and flower displays",
      "Front view of a portable flower shop with toughened glass entrance, colourful flower displays and billing counter",
      "Rear view of a 10 × 10 ft portable flower shop with sage-green corrugated steel panels and charcoal framing",
      "Overhead view of a portable flower shop with charcoal-grey profiled metal roofing and front canopy",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the one note of what is included, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    // The owner's words (2026-12-24) for what the views show but the package leaves out, and the one included
    // item the views do not show. The views are identified as generated in their file metadata only (owner:
    // "Hidden only", 2026-12-24), so the note carries no "illustrative" or "concept" wording.
    expect(note).toBe(
      "The flowers, plants, buckets, computers, refrigeration equipment, signage lettering and decorative accessories shown in the images are not included in the standard package. The two rear louvre ventilators are not shown.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Flower Shop: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "10 × 10 ft (100 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and a toughened glass front",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable Flower Shop: related rails", () => {
  /** The rule ProductDetailServer applies: the page's pinned row (merchantRelatedRails.ts) when it has one,
   *  otherwise the three products that follow it in its category, wrapping round, leaving out the products
   *  listed for that page in relatedRailExclusions.ts. */
  const railOf = (id: string, catalogue = products) => {
    const pinned = pinnedRelatedProducts(id, catalogue);
    if (pinned) return pinned.map((p) => p.id);
    const page = catalogue.find((p) => p.id === id)!;
    const excluded = relatedRailExclusionsFor(id);
    const siblings = catalogue.filter((p) => p.categorySlug === page.categorySlug);
    const i = siblings.findIndex((p) => p.id === id);
    return [...siblings.slice(i + 1), ...siblings.slice(0, i)]
      .filter((p) => p.id !== id && !excluded.includes(p.id))
      .slice(0, 3)
      .map((p) => p.id);
  };
  const withoutFlowerShop = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("leaves every pinned rail and every Merchant feed product's rail as it was, with no rail exclusion of its own", () => {
    for (const id of Object.keys(PINNED_RELATED_RAILS)) {
      if (!withoutFlowerShop.some((p) => p.id === id)) continue;
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutFlowerShop) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    for (const c of fed) {
      if (!withoutFlowerShop.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutFlowerShop) });
    }
    expect(Object.values(PINNED_RELATED_RAILS).some((ids) => ids.includes(ID))).toBe(false);
    expect(Object.values(RELATED_RAIL_EXCLUSIONS).some((ids) => ids.includes(ID))).toBe(false);
    expect(relatedRailExclusionsFor(ID)).toEqual([]);
  });

  it("gains a place only on rails of pages that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // Which pages gain the tile depends on which other new pages (each appended after id 76 on its own
    // branch) merged first, so the rule is asserted, not a fixed list of pages.
    const fedIds = new Set(feedEligible().map((c) => c.id));
    const gained = withoutFlowerShop.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    for (const id of gained) {
      expect({ id, fed: fedIds.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
