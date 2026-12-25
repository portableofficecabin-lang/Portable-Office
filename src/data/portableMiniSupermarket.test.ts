import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote, imageTitleFromAlt } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, CONCEPT_VIEW_LABEL, SHOW_IMAGE_LABELS, visibleImageCaption, visibleImageLabel } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, packagePriceNote, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import {
  MINI_SUPERMARKET_APPLICATIONS,
  MINI_SUPERMARKET_BILLING_COUNTERS,
  MINI_SUPERMARKET_CHILLER_BAY,
  MINI_SUPERMARKET_FAQS,
  MINI_SUPERMARKET_INTERNAL_LAYOUT,
  MINI_SUPERMARKET_INTERNAL_LAYOUT_NOTE,
  MINI_SUPERMARKET_NOT_INCLUDED,
  MINI_SUPERMARKET_NOT_INCLUDED_NOTE,
  MINI_SUPERMARKET_ORDER_PROCESS,
  MINI_SUPERMARKET_PACKAGE_INCLUDES,
  MINI_SUPERMARKET_PRICE_AND_DELIVERY,
  MINI_SUPERMARKET_SALES_FLOOR,
  MINI_SUPERMARKET_SITE_QUOTATION,
  MINI_SUPERMARKET_SPECIFICATIONS_NOTE,
  MINI_SUPERMARKET_STOCK_ROOM,
  PortableMiniSupermarketContent,
} from "@/components/products/PortableMiniSupermarketContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Portable Mini Supermarket, 40 × 12 ft, Fitted Shelving (id 82, POC-PMS-4012): the owner's page copy and
 * images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy: the H1, the GST-inclusive standard package price, the overview, "Key Features",
 *     "Internal Layout", "Sales Floor and Shelving", "Billing Counter Area", "Chiller and Freezer
 *     Provision", "Stock Room", "Construction and Technical Specifications", "Standard Package Includes",
 *     "Items Not Included", "Price and Delivery", "Suitable Applications", "Order and Installation
 *     Process", seven FAQs and "Request a Site Quotation";
 *   - matched to the pictures (owner, 2026-12-24: "Match the pictures"): the glass frontage and entrance
 *     are on the 40 ft side, so the lines that named a rear stock room, a rear service entrance or shelving
 *     on both long walls now name the stock room at one end, its service entrance in that end wall and
 *     shelving on the back wall and the far end wall; every other line is word for word;
 *   - a quotation route, as the copy describes it (transport confirmed with the transporter for the
 *     route): enquiry-only (kind "custom", priceConfirmed false, basePrice 0), never fed, one display-only
 *     GST-inclusive price, approved by the owner the same day ("Approve ₹7,77,620");
 *   - the owner's four views, the front three-quarter view first, then the front, the interior and the back;
 *   - no meta description or keywords in the copy: they are drawn from it, with no term another page owns
 *     (no keyword cannibalisation, owner rule 2026-11-05).
 * Only the GST-inclusive price is published.
 */

const ID = "82";
const SKU = "POC-PMS-4012";
const SLUG = "portable-mini-supermarket";
const NAME = "Portable Mini Supermarket, 40 × 12 ft, Fitted Shelving";

/** Front three-quarter, front, interior, back. */
const GALLERY = [
  "/images/products/portable-mini-supermarket/portable-mini-supermarket-front-corner.webp",
  "/images/products/portable-mini-supermarket/portable-mini-supermarket-front.webp",
  "/images/products/portable-mini-supermarket/portable-mini-supermarket-interior.webp",
  "/images/products/portable-mini-supermarket/portable-mini-supermarket-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (3), (1) and (4) as dropped). The served copies keep their VP8
 *  picture data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["97962a437348629a", "2d15d5bf700766a7", "8f4e2585ae6e232b", "68e552c3e9f82551"];

const INTRO =
  "Our 40 × 12 ft Portable Mini Supermarket provides a complete prefabricated commercial space designed for grocery businesses, convenience stores, residential communities and industrial campuses.\n\n" +
  "With 480 sq ft of floor space, the supermarket features a modern toughened glass frontage, double sliding entrance doors, fitted merchandise shelving, two billing counters, a dedicated chiller area and a stock room at one end.\n\n" +
  "The unit is manufactured with insulated walls and roof panels, standard electrical fittings and interior shelving, allowing business owners to set up their operations without constructing a conventional commercial building.\n\n" +
  "Its relocatable design makes it suitable for permanent and temporary commercial locations.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableMiniSupermarketContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
const render = () => renderToStaticMarkup(React.createElement(PortableMiniSupermarketContent));

/** Every line of this page's own copy: the record's text and every list the component renders. */
const pageCopy = (): string[] => [
  product.description,
  product.shortDescription ?? "",
  ...product.features,
  ...product.specifications.map((s) => `${s.label}: ${s.value}`),
  MINI_SUPERMARKET_SPECIFICATIONS_NOTE,
  ...MINI_SUPERMARKET_INTERNAL_LAYOUT.map((r) => `${r.area} ${r.dimensions} ${r.features}`),
  MINI_SUPERMARKET_INTERNAL_LAYOUT_NOTE,
  ...[MINI_SUPERMARKET_SALES_FLOOR, MINI_SUPERMARKET_BILLING_COUNTERS, MINI_SUPERMARKET_CHILLER_BAY, MINI_SUPERMARKET_STOCK_ROOM].flatMap(
    (b) => [b.intro, b.lead, ...b.items, "closing" in b ? b.closing : ""],
  ),
  ...MINI_SUPERMARKET_PACKAGE_INCLUDES,
  ...MINI_SUPERMARKET_NOT_INCLUDED,
  MINI_SUPERMARKET_NOT_INCLUDED_NOTE,
  ...MINI_SUPERMARKET_PRICE_AND_DELIVERY,
  ...MINI_SUPERMARKET_APPLICATIONS,
  ...MINI_SUPERMARKET_ORDER_PROCESS,
  ...MINI_SUPERMARKET_FAQS.flatMap((f) => [f.q, f.a]),
  MINI_SUPERMARKET_SITE_QUOTATION,
];

describe("Portable Mini Supermarket (POC-PMS-4012): an enquiry-only listing", () => {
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
    // No legacy catalogue price either: the one figure on the page comes from quoteOnlyPackagePrices.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
  });

  it("uses the owner's H1 as the title, a meta description drawn from the copy, and the copy's overview", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(NAME);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "40 × 12 ft portable mini supermarket: glass front, fitted shelving, two billing counters, chiller bay and stock room. ₹7,77,620 incl. GST. Request a site quote.",
    );
    expect([...seo.description].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
    expect(product.shortDescription).toBe(
      "A 40 × 12 ft portable mini supermarket with a glass frontage, fitted shelving, two billing counters, a chiller bay and a stock room. Supplied on enquiry.",
    );
  });

  it("targets supermarket and grocery terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "portable mini supermarket",
      "mini supermarket cabin",
      "prefab supermarket",
      "portable grocery store",
      "prefab grocery store 40 x 12 ft",
      "convenience store cabin",
      "departmental store cabin",
      "ready-made mini supermarket",
      "supermarket cabin price india",
    ]);
    // Terms other pages own: the Portable Shop Cabin (id 48: shop cabin, portable shop, container shop, kiosk,
    // retail cabin), the Container Cafe and Restaurant (47), the coffee shop, rooftop cafe, restaurant, cloud
    // kitchen and ATM pages being built beside this one, the Retail Showroom, Bakery Outlet, Salon and
    // Ticket Counter pages, the tool store room (54), the "mini mart" of the Hoskote portable shop page, and the
    // broad portable / porta cabin and container office terms.
    const OTHER =
      /caf[eé]|restaurant|kiosk|kitchen|\bshops?\b|retail|showroom|bakery|salon|coffee|rooftop|terrace|\batm\b|ticket|mini ?marts?|store ?room|portable cabin|porta cabin|container office|canteen/i;
    const OWN = /supermarket|grocery|convenience store|departmental store/i;
    for (const k of keywords) {
      expect({ k, ownTerm: OWN.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    // The Ticket Counter page (id 70) owns "billing counter" in titles, H1s and keywords.
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.keywords}`).not.toMatch(/billing counter/i);
    const OWN_ANYWHERE = /supermarket|grocer(y|ies)|convenience store|departmental store/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN_ANYWHERE.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: timelines are confirmed in the written quotation, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 12 ft (480 sq ft)");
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
    // The key-spec strip names no working-day window.
    const chipsHtml = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce: c }));
    expect(chipsHtml).toContain("Confirmed in your written quotation");
    expect(chipsHtml).not.toMatch(/working days?/i);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Township, gated-community and campus supermarkets, grocery and convenience stores, factory staff welfare stores and grocery chain franchises",
    );
    // A 12 ft-wide, 40 ft unit: freight is subject to route confirmation (the copy's own row and sentence).
    expect(spec("Transportation")).toBe("40 ft trailer, over-width load subject to route confirmation");
    expect(MINI_SUPERMARKET_PRICE_AND_DELIVERY[0]).toContain("transportation charges are confirmed with the transporter");
  });

  it("states no certification, warranty, lifespan, free delivery or fixed dispatch time, and names no place or dispatch location", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO|FSSAI)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/working days?|\d+\s?°\s?C|same[- ]day/i);
    // Dispatch location stays unnamed until the owner confirms it (owner T8, 2026-12-24); "Factory-fitted"
    // and "factory campus" describe the shelving and the customer's site, not a dispatch point.
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory|ex-works/i);
  });
});

describe("Portable Mini Supermarket: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹7,77,620", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(659_000);
    expect(sellPrice(price.basePrice)).toBe(777_620);
    expect(packagePriceInclGst(price)).toBe("₹7,77,620");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹7,77,620 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, from the copy's words", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.covers).toBe("Covers the standard package for the 40 × 12 ft Portable Mini Supermarket.");
    expect(price.quotedSeparately).toBe(
      "Transportation is confirmed with the transporter for your delivery route. Unloading, crane placement and installation are quoted separately.",
    );
    expect(packagePriceNote(price)).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the supermarket is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's price sentence reads the same record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // The render line takes no props (the page-branch auto-updater accepts only `<XContent />`).
    expect(view).toContain('{slug === "portable-mini-supermarket" && <div className="mt-16"><PortableMiniSupermarketContent /></div>}');
    // The component reads the record the price box shows, with the same call, and types no figure.
    expect(ownSource).toContain("quoteOnlyPackagePrice(SKU, isPurchasable(ID))");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|basePrice/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
    const html = render();
    expect(html).toContain(
      '<strong class="font-semibold text-foreground">Standard package price: ₹7,77,620 inclusive of GST.</strong>',
    );
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹7,77,620"]);
    // Once sold online the record is withheld, so the sentence is left out rather than show a stale figure.
    expect(ownSource).toContain("{price && (");
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["659_000", "659000", "7,77,620", "777620", "777_620", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableMiniSupermarketContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PMS-4012": {')[0].split("Portable Mini Supermarket, 40 × 12 ft (id 82)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "82", sku: "POC-PMS-4012"')[0].split("PORTABLE MINI SUPERMARKET")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "82",')[0].split("PORTABLE MINI SUPERMARKET")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"82": {')[0].split("Portable Mini Supermarket, 40 × 12 ft (id 82)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-mini-supermarket-front-corner.webp"')[0].split("Portable Mini Supermarket, 40 × 12 ft (id 82")[1] ?? "",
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

describe("Portable Mini Supermarket: the owner's copy", () => {
  it("has the copy's key features and construction specifications, in order", () => {
    expect(product.features).toEqual([
      "Spacious 480 sq ft supermarket layout.",
      "Modern toughened glass frontage.",
      "Double sliding glass entrance doors.",
      "Lockable rolling shutter.",
      "Factory-fitted wall shelving.",
      "Double-sided central gondola shelving.",
      "Two dedicated billing counters.",
      "Provision for commercial coolers and freezers.",
      "Separate stock room with storage racks.",
      "Service entrance for stock deliveries.",
      "Four CCTV wiring points.",
      "Illuminated front signage band.",
      "Air conditioning provisions.",
      "Insulated walls and roof.",
    ]);
    expect(product.specifications).toEqual([
      { label: "Overall Dimensions", value: "40 × 12 ft" },
      { label: "Total Floor Area", value: "480 sq ft" },
      { label: "Internal Clear Height", value: "9 ft" },
      { label: "Structural Framework", value: "Primed and painted mild steel" },
      { label: "Proposed Columns", value: "50 × 50 mm steel sections" },
      { label: "Proposed Roof Members", value: "75 × 40 mm steel sections" },
      { label: "Walls", value: "50 mm insulated sandwich panels" },
      { label: "Roof", value: "50 mm insulated sandwich panels" },
      { label: "Front Elevation", value: "10 mm toughened glass" },
      { label: "Glazing Frames", value: "Powder-coated aluminium" },
      { label: "Main Entrance", value: "Double sliding glass door" },
      { label: "Front Security Shutter", value: "Lockable rolling shutter" },
      { label: "Floor Structure", value: "Steel joists with 18 mm cement board" },
      { label: "Proposed Joist Spacing", value: "400 mm centres" },
      { label: "Floor Finish", value: "Anti-skid vinyl" },
      { label: "Wall Shelving", value: "Adjustable powder-coated steel units" },
      { label: "Central Shelving", value: "20 ft double-sided gondola" },
      { label: "Billing Counters", value: "Two 5 ft counters" },
      { label: "Chiller Bay", value: "8 ft, with three 16 A electrical provisions" },
      { label: "Stock Room", value: "6 × 12 ft with storage racking" },
      { label: "Lighting", value: "LED panel lights" },
      { label: "Proposed Lighting Target", value: "600 lux over sales floor" },
      { label: "Electrical Points", value: "16 power points" },
      { label: "Distribution Board", value: "Proposed 63 A DB with earth leakage protection" },
      { label: "CCTV", value: "Four camera wiring provisions" },
      { label: "Air Conditioning", value: "Provision for two 1.5-ton split ACs" },
      { label: "Signage", value: "2 ft illuminated front panel" },
      { label: "Stock Room Ventilation", value: "Two sliding windows with mesh" },
      { label: "Estimated Cabin Weight", value: "Approximately 6 tonnes" },
      { label: "Transportation", value: "40 ft trailer, over-width load subject to route confirmation" },
      { label: "Foundation", value: "Approved level plinth or concrete support pads" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("40 × 12 ft");
  });

  it("is matched to the pictures: no rear stock room, rear service entrance or shelving on both long walls", () => {
    const copy = pageCopy().join("\n");
    expect(copy).not.toMatch(/\brear\b/i);
    expect(copy).not.toMatch(/both long walls/i);
    expect(MINI_SUPERMARKET_INTERNAL_LAYOUT.find((r) => r.area === "Entrance")?.features).toBe(
      "Double sliding glass door in the glass frontage on the 40 ft side",
    );
    expect(MINI_SUPERMARKET_INTERNAL_LAYOUT.find((r) => r.area === "Stock room")?.features).toBe(
      "Storage racks and a service entrance in the end wall",
    );
    expect(MINI_SUPERMARKET_SALES_FLOOR.items[0]).toBe("Wall-mounted shelving along the back wall and the far end wall.");
    expect(MINI_SUPERMARKET_STOCK_ROOM.intro).toBe(
      "The 6 × 12 ft stock room at one end of the cabin provides a separate area for inventory management and incoming deliveries.",
    );
  });

  it("keeps the owner's sections below the gallery in order, with one quote button to the contact page", () => {
    const headings = [
      "data-specifications-note",
      "Internal Layout",
      "Area",
      "Dimensions",
      "Features",
      "Sales Floor and Shelving",
      "Billing Counter Area",
      "Chiller and Freezer Provision",
      "Stock Room",
      "Standard Package Includes",
      "Items Not Included",
      "Price and Delivery",
      "Suitable Applications",
      "Order and Installation Process",
      "Frequently Asked Questions",
      "Request a Site Quotation",
    ];
    const body = ownSource.slice(ownSource.indexOf("export const PortableMiniSupermarketContent"));
    let at = -1;
    for (const h of headings) {
      const i = body.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // The button after the "Request a Site Quotation" heading carries the copy's "Request a Site Quote".
    expect(body.indexOf("Request a Site Quote <ChevronRight", at)).toBeGreaterThan(at);
    // Rendered: every section heading once, in order.
    const html = render();
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Internal Layout",
      "Sales Floor and Shelving",
      "Billing Counter Area",
      "Chiller and Freezer Provision",
      "Stock Room",
      "Standard Package Includes",
      "Items Not Included",
      "Price and Delivery",
      "Suitable Applications",
      "Order and Installation Process",
      "Frequently Asked Questions",
      "Request a Site Quotation",
    ]);
  });

  it("has the copy's layout, sections, package lists, price lines, applications, process and request", () => {
    expect(MINI_SUPERMARKET_SPECIFICATIONS_NOTE).toBe(
      "Structural sections, flooring loads, electrical capacities, foundation arrangements and final layouts are subject to approved technical drawings and site requirements.",
    );
    expect(MINI_SUPERMARKET_INTERNAL_LAYOUT).toEqual([
      { area: "Entrance", dimensions: "6 ft proposed clear opening", features: "Double sliding glass door in the glass frontage on the 40 ft side" },
      { area: "Billing area", dimensions: "Two 5 ft counters", features: "POS provisions, cash drawer space and bag shelves" },
      { area: "Sales floor", dimensions: "28 × 12 ft", features: "Wall shelving and central gondola" },
      { area: "Central gondola", dimensions: "20 ft long", features: "Double-sided adjustable shelving" },
      { area: "Chiller bay", dimensions: "8 ft long", features: "Electrical and condensate drainage provisions" },
      { area: "Stock room", dimensions: "6 × 12 ft", features: "Storage racks and a service entrance in the end wall" },
      { area: "Signage band", dimensions: "2 ft high", features: "Illuminated front signage panel" },
    ]);
    expect(MINI_SUPERMARKET_INTERNAL_LAYOUT_NOTE).toBe(
      "Final aisle widths, shelving capacity and counter positions are confirmed through the approved floor layout.",
    );
    expect(MINI_SUPERMARKET_SALES_FLOOR).toEqual({
      intro: "The supermarket's sales area is arranged for convenient product display and customer movement.",
      lead: "Standard shelving includes:",
      items: [
        "Wall-mounted shelving along the back wall and the far end wall.",
        "Proposed 5 ft high wall shelving with five adjustable tiers.",
        "20 ft long double-sided central gondola.",
        "Proposed 4 ft 6 in gondola height.",
        "Powder-coated steel construction.",
        "Adjustable merchandise display tiers.",
        "Factory-fitted shelving and anchoring arrangements.",
        "Proposed 3 ft customer aisles, subject to the final layout.",
      ],
      closing:
        "The shelving is suitable for displaying packaged groceries, toiletries, household goods and everyday consumer products, within the approved loading capacity.",
    });
    expect(MINI_SUPERMARKET_BILLING_COUNTERS).toEqual({
      intro: "Two 5 ft billing counters are positioned near the main entrance.",
      lead: "Each counter includes:",
      items: ["Billing countertop.", "Bag storage shelf.", "Cash drawer space.", "Electrical provision for POS equipment.", "Barcode scanner provision."],
      closing: "POS machines, computers, printers and barcode scanners are not included in the standard package.",
    });
    expect(MINI_SUPERMARKET_CHILLER_BAY).toEqual({
      intro: "An 8 ft dedicated chiller bay is provided along the sales floor.",
      lead: "The area includes:",
      items: ["Three proposed 16 A electrical points.", "Condensate drain sleeve.", "Space for upright commercial coolers.", "Provision for a deep freezer."],
      closing:
        "Coolers and freezers are supplied separately according to customer requirements. Electrical capacity is confirmed against the selected equipment.",
    });
    expect(MINI_SUPERMARKET_STOCK_ROOM).toEqual({
      intro: "The 6 × 12 ft stock room at one end of the cabin provides a separate area for inventory management and incoming deliveries.",
      lead: "It includes:",
      items: [
        "Storage racking along two walls.",
        "Service entrance in the end wall.",
        "Internal access from the sales floor.",
        "Sliding ventilation windows with mesh.",
        "Exhaust fan provision.",
      ],
    });
    expect(MINI_SUPERMARKET_PACKAGE_INCLUDES).toEqual([
      "Complete 40 × 12 ft prefabricated supermarket cabin.",
      "Insulated wall and roof panels.",
      "Toughened glass frontage.",
      "Double sliding glass entrance door.",
      "Lockable front rolling shutter.",
      "Wall-mounted merchandise shelving.",
      "Double-sided central gondola shelving.",
      "Two billing counters.",
      "Stock room with steel storage racks.",
      "Chiller bay wiring and drainage provisions.",
      "LED interior lighting.",
      "Standard electrical wiring and distribution board.",
      "Four CCTV wiring provisions.",
      "Air conditioning mounting and electrical provisions.",
      "Illuminated front signage panel.",
      "Stock room service entrance.",
      "Standard internal flooring and finishes.",
    ]);
    expect(MINI_SUPERMARKET_NOT_INCLUDED).toEqual([
      "Commercial coolers and refrigerators.",
      "Deep freezers.",
      "Air conditioning units.",
      "POS machines and billing equipment.",
      "Barcode scanners.",
      "CCTV cameras and recording equipment.",
      "Grocery stock and merchandise.",
      "Business branding and signage lettering.",
      "External power connections.",
      "Site foundation work.",
      "Transportation, unloading and placement.",
    ]);
    expect(MINI_SUPERMARKET_NOT_INCLUDED_NOTE).toBe("Additional equipment and services can be quoted separately.");
    expect(MINI_SUPERMARKET_PRICE_AND_DELIVERY).toEqual([
      "As this is a 12 ft wide cabin, transportation charges are confirmed with the transporter according to the delivery route, vehicle requirements and applicable permissions.",
      "Unloading, crane placement and installation are quoted separately.",
      "Manufacturing, dispatch and delivery timelines are confirmed in your written quotation.",
    ]);
    expect(MINI_SUPERMARKET_APPLICATIONS).toEqual([
      "Township and residential community supermarkets.",
      "Grocery businesses.",
      "Convenience stores.",
      "Industrial campus grocery facilities.",
      "Factory staff welfare stores.",
      "Gated community stores.",
      "Commercial developments.",
      "Grocery chain franchises.",
      "Educational and institutional campuses.",
      "Highway commercial facilities.",
      "Temporary grocery outlets on leased land.",
    ]);
    expect(MINI_SUPERMARKET_ORDER_PROCESS).toEqual([
      "Share your delivery PIN code, site photographs and available installation space.",
      "Confirm the desired shelving layout, billing counters and refrigeration requirements.",
      "Review transportation access, site preparation and electrical supply requirements.",
      "Approve the quotation and manufacturing drawings.",
      "Prepare the foundation or support pads according to the approved design.",
      "Manufacture and fit the supermarket cabin.",
      "Transport, unload and position the unit at the prepared site.",
      "Complete the agreed connections and hand over the cabin for equipment installation and stocking.",
    ]);
    expect(MINI_SUPERMARKET_SITE_QUOTATION).toBe(
      "Contact us with your preferred supermarket layout, equipment requirements and delivery location for a detailed quotation.",
    );
  });

  it("has the owner's seven FAQs", () => {
    expect(MINI_SUPERMARKET_FAQS).toEqual([
      {
        q: "How much merchandise can the supermarket accommodate?",
        a: "The cabin includes wall shelving, double-sided central gondola shelving and separate stock-room racking. Final merchandise capacity depends on the approved shelving dimensions and load ratings.",
      },
      {
        q: "Can I customize the shelving layout?",
        a: "Yes. Shelving arrangements, billing counter positions, chiller space and stock-room fittings can be customized before manufacturing.",
      },
      {
        q: "Can the floor support loaded shelving and commercial freezers?",
        a: "The floor structure is designed according to the approved shelving and equipment requirements. Final load capacities are confirmed against the selected merchandise and refrigeration equipment.",
      },
      {
        q: "Are refrigerators and freezers included in the price?",
        a: "No. The standard package includes the electrical and drainage provisions. Refrigeration equipment is quoted separately.",
      },
      {
        q: "Does the supermarket have security features?",
        a: "The cabin includes a lockable rolling shutter, a stock-room service door and four CCTV wiring provisions. Additional security equipment can be supplied on request.",
      },
      {
        q: "Can it be installed in a residential community or factory campus?",
        a: "Yes, subject to suitable site access, foundation arrangements, electrical supply and applicable property permissions.",
      },
      {
        q: "Can the supermarket be relocated?",
        a: "The unit is designed for possible relocation following an approved lifting and transportation procedure. Merchandise and loose equipment must be removed before transportation.",
      },
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableMiniSupermarketContent /g)).toHaveLength(1);
    expect(view).toContain('import { PortableMiniSupermarketContent } from "@/components/products/PortableMiniSupermarketContent";');
  });
});

describe("Portable Mini Supermarket: images", () => {
  it("shows the owner's four views, front three-quarter first, whole", () => {
    expect(product.images).toEqual(GALLERY);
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

  it("classifies all four views as AI-generated concept views internally, shows no badge, and never calls a view a photo", () => {
    // Owner, 2026-12-25: all four images are AI-generated concept views. They are classified in the shared
    // CONCEPT_VIEW_IMAGES register (with its evidence) and their hidden alt says so, but the owner's final image
    // display policy (2026-12-25) keeps every gallery, card and tooltip clean: no visible badge, label or overlay.
    expect(SHOW_IMAGE_LABELS).toBe(false);
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Concept view of a 40 × 12 ft portable mini supermarket with a glazed frontage along its long side, a double glass door under a small canopy and a green signage board",
      "Concept view of the front of the portable mini supermarket: five fixed glass panes and a double glass entrance door along the 40 ft side, with stocked shelving inside",
      "Concept view of the inside of the portable mini supermarket: a central shelving gondola, wall shelving and a billing counter beside the full-length glass frontage",
      "Concept view of the rear of the portable mini supermarket: a plain light-grey corrugated wall on a dark steel frame",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      // After the "Concept view of" prefix, the alt describes the view only: never a photo or another label.
      const rest = alt.replace(/^Concept view of /, "");
      expect({ src, prefixed: alt.startsWith("Concept view of ") }).toEqual({ src, prefixed: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation/i.test(rest) }).toEqual({
        src,
        photoOrLabel: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: true, card: false });
      // The register records the evidence: the originals' OpenAI C2PA credentials and the file's IPTC marker.
      expect({ name, evidence: /C2PA/.test(CONCEPT_VIEW_IMAGES[name]) && /trainedAlgorithmicMedia/.test(CONCEPT_VIEW_IMAGES[name]) }).toEqual({
        name,
        evidence: true,
      });
      // The classification comes from the shared register alone (no page-specific gallery label), and it is never
      // shown: the badge resolves internally to "Concept view" but no gallery, tile or card displays it.
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: CONCEPT_VIEW_LABEL });
      expect({ src, shown: visibleImageLabel(getImageBadge(src)), shownOutside: visibleImageLabel(getImageBadge(`${src}?v=2`)) }).toEqual({
        src,
        shown: undefined,
        shownOutside: undefined,
      });
      // The hover tooltip (built from the alt, then cleaned on the picture) carries no label wording either.
      const tooltip = visibleImageCaption(imageTitleFromAlt(alt)) ?? "";
      expect({ src, tooltipLabel: /concept view|reference image|AI-generated|illustrative render|computer-generated|3D render/i.test(tooltip) }).toEqual({
        src,
        tooltipLabel: false,
      });
      expect({ src, tooltip: tooltip.length > 40 }).toEqual({ src, tooltip: true });
    }
  });

  it("carries the one note of what is included and what is not in view, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The groceries, billing computer and printer, split AC, wall fan and signage lettering shown are not part of the standard package. The stock room with its service door and windows, the second billing counter and the rolling shutter are not in view.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Mini Supermarket: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "40 × 12 ft (480 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and a 10 mm toughened glass front",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable Mini Supermarket: related rails", () => {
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
  const withoutSupermarket = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("stays off the pinned rails of the Resort Reception and Electrical Control Room pages, with no rail exclusion of its own", () => {
    for (const id of ["61", "64"]) {
      expect({ id, pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, pinned: true });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: [...PINNED_RELATED_RAILS[id]] });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutSupermarket) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
    expect(Object.values(PINNED_RELATED_RAILS).some((ids) => ids.includes(ID))).toBe(false);
    expect(Object.values(RELATED_RAIL_EXCLUSIONS).some((ids) => ids.includes(ID))).toBe(false);
    expect(relatedRailExclusionsFor(ID)).toEqual([]);
  });

  it("leaves every Merchant feed product's rail as it was", () => {
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    for (const c of fed) {
      if (!withoutSupermarket.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutSupermarket) });
    }
  });

  it("gains a place only on rails that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // On main c723117c that is the Portable Glass Office Cabin (76) alone. Pages appended to Portable Cabins on
    // other branches (ids 77–81) may sit between it and the supermarket once merged and gain the tile too, so
    // the rule checked is the one that must always hold: no Merchant feed page and no pinned page.
    const gained = withoutSupermarket.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    const fed = new Set(feedEligible().map((c) => c.id));
    for (const id of gained) {
      expect({ id, fed: fed.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
      expect({ id, category: getProductById(id)?.categorySlug }).toEqual({ id, category: "portable-cabins" });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
