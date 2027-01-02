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
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, getImageSourceLabel, visibleImageCaption, visibleImageLabel } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, packagePriceNote, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { MODEL_CARD_ALTS, portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import {
  COFFEE_SHOP_APPLICATIONS,
  COFFEE_SHOP_FAQS,
  COFFEE_SHOP_INTERIOR_LAYOUT,
  COFFEE_SHOP_NOT_INCLUDED,
  COFFEE_SHOP_ORDERING_PROCESS,
  COFFEE_SHOP_PACKAGE_INCLUDES,
  COFFEE_SHOP_PRICING_AND_DELIVERY,
  COFFEE_SHOP_REQUEST_A_QUOTE,
  ContainerCoffeeShopContent,
} from "@/components/products/ContainerCoffeeShopContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Container Coffee Shop, 20 × 10 ft (id 77, POC-CCS-2010): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive price, the introduction, "Key Features",
 *     "Interior Layout", "Technical Specifications", "Standard Package Includes", "Items Not Included",
 *     "Applications", "Pricing and Delivery", "Ordering Process", eight FAQs and "Request a Quote";
 *   - a quotation route, as the copy describes it (the quotation carries the transportation charges, then
 *     an advance payment): enquiry-only (kind "custom", priceConfirmed false, basePrice 0), never fed, one
 *     display-only GST-inclusive ex-works price;
 *   - the owner's three views, the front three-quarter view first, then the front and the back;
 *   - no meta title, description or keywords in the copy: they are drawn from it, with no term another page
 *     owns (no keyword cannibalisation, owner rule 2026-11-05).
 * Only the GST-inclusive price is published.
 */

const ID = "77";
const SKU = "POC-CCS-2010";
const SLUG = "container-coffee-shop";
const NAME = "Container Coffee Shop – 20 × 10 ft";
const TITLE = "Container Coffee Shop – 20 × 10 ft | Takeaway Hatch & Seating";

/** Front three-quarter, front, back. */
const GALLERY = [
  "/images/products/container-coffee-shop/container-coffee-shop-front-corner.webp",
  "/images/products/container-coffee-shop/container-coffee-shop-front.webp",
  "/images/products/container-coffee-shop/container-coffee-shop-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (3) and (1) as dropped). The served copies keep their VP8 picture
 *  data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["e718a4a62fde78f7", "ac8e7f6e029db315", "fbdee9dafd2f3d12"];

const INTRO =
  "Establish your own coffee outlet with our premium 20 × 10 ft Container Coffee Shop, designed for quick installation, takeaway service and comfortable customer seating.\n\n" +
  "Manufactured with a durable mild steel framework, insulated walls, attractive exterior cladding and modern interiors, this portable coffee shop provides a practical solution for independent businesses, coffee brands, commercial properties and high-footfall locations.\n\n" +
  "The cabin includes a dedicated service counter, espresso preparation bench, takeaway serving hatch, plumbing provisions, electrical fittings and seating for up to eight customers, subject to the approved layout.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ContainerCoffeeShopContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Container Coffee Shop (POC-CCS-2010): an enquiry-only listing", () => {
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

  it("uses the owner's H1, a meta title and description drawn from the copy, and the copy's introduction", () => {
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
      "20 × 10 ft container coffee shop with a service counter, espresso bench, takeaway hatch and seating for up to eight. ₹4,22,440 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
    expect(product.shortDescription).toBe(
      "A 20 × 10 ft container coffee shop with a service counter, espresso bench, takeaway serving hatch and seating for up to eight customers. Supplied on enquiry.",
    );
  });

  it("targets coffee-shop terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "container coffee shop",
      "coffee shop container",
      "shipping container coffee shop",
      "portable coffee shop",
      "prefab coffee shop",
      "20 x 10 ft coffee shop",
      "takeaway coffee shop",
      "modular coffee shop",
    ]);
    // Terms other pages own: the Container Cafe and Restaurant (id 47: cafe, restaurant, container kitchen,
    // container coffee kiosk), the Portable Shop Cabin (id 48: shop cabin, portable shop, container shop,
    // kiosk cabin, retail cabin), the Retail Showroom, Bakery Outlet and Salon pages, and the broad portable /
    // porta cabin and container office terms.
    const OTHER =
      /caf[eé]|restaurant|kiosk|kitchen|shop cabin|portable shop\b|container shop|retail|showroom|bakery|salon|portable cabin|porta cabin|container office|canteen/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /coffee shop/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    const OWN = /coffee shop/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: schedules are confirmed at the time of order, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed at the time of order");
    expect(c.size).toBe("20 × 10 ft (200 sq ft)");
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
    expect(chipsHtml).toContain("Confirmed at the time of order");
    expect(chipsHtml).not.toMatch(/working days?/i);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Independent and franchise coffee shops and takeaway coffee outlets at petrol stations, campuses, shopping complexes, hospitals, resorts and highway properties",
    );
    // Transport is subject to route confirmation (the copy's own row).
    expect(spec("Transportation")).toBe("Suitable flatbed truck, subject to route confirmation");
  });

  it("states no certification, warranty, lifespan, free delivery or fixed dispatch time, and names no other business or place", () => {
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
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|yard|factory/i);
  });
});

describe("Container Coffee Shop: the ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹4,22,440", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(358_000);
    expect(sellPrice(price.basePrice)).toBe(422_440);
    expect(packagePriceInclGst(price)).toBe("₹4,22,440");
    expect(packagePriceLine(price)).toBe("Ex-works price · ₹4,22,440 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words", () => {
    expect(price.label).toBe("Ex-works price");
    expect(price.covers).toBe("Ex-works price for the standard 20 × 10 ft Container Coffee Shop.");
    expect(price.quotedSeparately).toBe(
      "Transportation, unloading, positioning and any additional customisation will be quoted separately based on the delivery location and site requirements.",
    );
    expect(packagePriceNote(price)).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the coffee shop is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's pricing sentence reads the same record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // The page template's price-box record: quoteOnlyPackagePrice(commerce?.sku, buyable), where buyable is
    // isPurchasable of the page's offer product. This page is its own offer, so the component's own call
    // (quoteOnlyPackagePrice(SKU, isPurchasable(ID))) is that same call and returns that same record.
    expect(view).toContain("const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);");
    expect(offerProductIdFor(ID)).toBe(ID);
    expect(getCommerce(ID)?.sku).toBe(SKU);
    expect(quoteOnlyPackagePrice(getCommerce(ID)?.sku, isPurchasable(offerProductIdFor(ID)))).toBe(price);
    expect(ownSource).toContain(`const ID = "${ID}";`);
    expect(ownSource).toContain(`const SKU = "${SKU}";`);
    const code = ownSource.replace(/^\s*\/\/.*$/gm, ""); // without its line comments too
    expect(code.match(/quoteOnlyPackagePrice\(/g)).toEqual(["quoteOnlyPackagePrice("]);
    expect(ownSource).toContain("const packagePrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID));");
    // The component types no figure and has no buy path: isPurchasable is only read, to fetch the record.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|basePrice/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
    expect(code.match(/isPurchasable/g)).toEqual(["isPurchasable", "isPurchasable"]); // the import and the one call
    const html = renderToStaticMarkup(React.createElement(ContainerCoffeeShopContent));
    expect(html).toContain(
      "The standard 20 × 10 ft Container Coffee Shop is available at <strong class=\"font-semibold text-foreground\">₹4,22,440 inclusive of GST</strong>, ex-works.",
    );
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹4,22,440"]);
    // Once the coffee shop is sold online there is no record, and the sentence is left out, never a stale figure.
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(ownSource).toContain("{packagePrice && (");
  });

  it("is rendered by a page-template line the page-branch auto-updater accepts", async () => {
    // update-page-branches.mjs refuses a page branch whose ProductDetailServer.tsx change has any line outside
    // DETAIL_SERVER_LINES (a content import, a JSX comment, a bare `<XContent />` render line, blank lines).
    const { checkDetailServerDiff } = (await import("../../scripts/ci/page-branch-rules.mjs")) as {
      checkDetailServerDiff: (diff: string) => string[];
    };
    const ours = view.split(/\r?\n/).filter((line) => /ContainerCoffeeShopContent|container-coffee-shop/.test(line));
    expect(ours.length).toBe(2);
    const commentIndex = view.split(/\r?\n/).findIndex((line) => line.includes('{slug === "container-coffee-shop"')) - 1;
    const comment = view.split(/\r?\n/)[commentIndex];
    expect(comment).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    const diff = ["@@ -1,0 +1,3 @@", ...ours.map((line) => `+${line}`), `+${comment}`].join("\n");
    expect(checkDetailServerDiff(diff)).toEqual([]);
    expect(view).toContain('{slug === "container-coffee-shop" && <div className="mt-16"><ContainerCoffeeShopContent /></div>}');
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["358_000", "358000", "4,22,440", "422440", "422_440", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "ContainerCoffeeShopContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-CCS-2010"')[0].split("Container Coffee Shop, 20 × 10 ft (id 77)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "77", sku: "POC-CCS-2010"')[0].split("CONTAINER COFFEE SHOP")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "77",')[0].split("CONTAINER COFFEE SHOP")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"77": {')[0].split("Container Coffee Shop, 20 × 10 ft (id 77)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"container-coffee-shop-front-corner.webp"')[0].split("Container Coffee Shop, 20 × 10 ft (id 77")[1] ?? "",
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

describe("Container Coffee Shop: the owner's copy", () => {
  it("has the copy's key features and technical specifications, word for word and in order", () => {
    expect(product.features).toEqual([
      "200 sq. ft. of floor area",
      "Premium corrugated steel exterior",
      "Decorative wood-finish front cladding",
      "Insulated walls and ceiling",
      "Glass entrance door and window",
      "Dedicated coffee service counter",
      "Takeaway serving hatch with protective canopy",
      "Espresso preparation bench",
      "Two-basin wash sink",
      "Customer seating for up to eight people",
      "Electrical and plumbing provisions",
      "Air-conditioning provision",
      "Customisable exterior colour and signage",
    ]);
    expect(product.specifications).toEqual([
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Framework", value: "Mild steel, primed and painted" },
      { label: "MS Columns", value: "50 × 50 mm, subject to structural design" },
      { label: "Roof Members", value: "75 × 40 mm, subject to structural design" },
      { label: "Wall Insulation", value: "50 mm insulated sandwich panels" },
      { label: "Exterior Finish", value: "Pre-painted steel with decorative cladding" },
      { label: "Roofing", value: "Profiled metal sheet with insulated ceiling" },
      { label: "Flooring", value: "18 mm cement board with anti-skid vinyl finish" },
      { label: "Window", value: "10 mm toughened glass with powder-coated frame" },
      { label: "Entrance", value: "Full-height glass door" },
      { label: "Serving Canopy", value: "Metal canopy above takeaway counter" },
      { label: "Electrical Wiring", value: "Concealed wiring" },
      { label: "Power Points", value: "8 Nos., including two 16 A sockets" },
      { label: "Lighting", value: "LED lighting and pendant light points" },
      { label: "Distribution Board", value: "MCB-protected electrical DB" },
      { label: "Plumbing", value: "CPVC water inlet and UPVC drainage" },
      { label: "Signage", value: "Customisable front signage band" },
      { label: "Approximate Weight", value: "3 tonnes, subject to final configuration" },
      { label: "Transportation", value: "Suitable flatbed truck, subject to route confirmation" },
      { label: "Foundation", value: "Level concrete plinth or approved support pads" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("20 × 10 ft");
  });

  it("keeps the owner's sections below the gallery in order, with one quote button to the contact page", () => {
    const headings = [
      "Interior Layout",
      "Component",
      "Specification",
      "Standard Package Includes",
      "Items Not Included",
      "Applications",
      "Suitable for:",
      "Pricing and Delivery",
      "Ordering Process",
      "Frequently Asked Questions",
      "Request a Quote",
    ];
    let at = -1;
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // The button after the "Request a Quote" heading carries the copy's own words.
    expect(ownSource.indexOf("Request a Quote <ChevronRight", at)).toBeGreaterThan(at);
  });

  it("has the copy's interior layout, package lists, applications, pricing, ordering process and request, word for word", () => {
    expect(COFFEE_SHOP_INTERIOR_LAYOUT).toEqual([
      { component: "Service counter", specification: "7 ft laminate-finish counter with glass display box" },
      { component: "Espresso bench", specification: "6 ft preparation bench" },
      { component: "Takeaway hatch", specification: "Lockable serving hatch with external shelf" },
      { component: "Seating", specification: "Two tables and eight chairs" },
      { component: "Storage", specification: "3 × 3 ft storage cupboard" },
      { component: "Washing area", specification: "Two-basin sink" },
      { component: "Exhaust", specification: "Provision for a 6-inch exhaust duct" },
      { component: "Air conditioning", specification: "Provision for one 1.5-ton split AC" },
    ]);
    expect(COFFEE_SHOP_PACKAGE_INCLUDES).toEqual([
      "Complete prefabricated steel cabin",
      "Insulated walls and roofing",
      "Decorative exterior cladding",
      "Glass entrance door and window",
      "Coffee service counter",
      "Glass display box",
      "Espresso preparation bench",
      "Takeaway serving hatch and shelf",
      "Two-basin sink",
      "Storage cupboard",
      "Two tables and eight chairs",
      "Standard electrical fittings",
      "LED lighting",
      "Internal plumbing provisions",
      "Exhaust and air-conditioning provisions",
    ]);
    expect(COFFEE_SHOP_NOT_INCLUDED).toEqual([
      "Espresso coffee machine",
      "Coffee grinder",
      "Refrigerator and freezer",
      "Commercial cooking appliances",
      "Air-conditioning unit",
      "Exhaust fan equipment",
      "Custom signage lettering",
      "Civil foundation work",
      "Transportation, unloading and positioning",
      "External utility connections",
    ]);
    expect(COFFEE_SHOP_APPLICATIONS).toEqual([
      "Independent coffee shops",
      "Coffee franchise outlets",
      "Petrol stations",
      "IT parks and corporate campuses",
      "Shopping complexes",
      "Colleges and universities",
      "Hospitals",
      "Resorts and farm stays",
      "Highway commercial properties",
      "Takeaway coffee outlets",
      "Industrial and commercial parks",
    ]);
    expect(COFFEE_SHOP_PRICING_AND_DELIVERY).toEqual([
      "Transportation, unloading, positioning and any additional customisation will be quoted separately based on the delivery location and site requirements.",
      "Manufacturing and dispatch schedules will be confirmed at the time of order.",
    ]);
    expect(COFFEE_SHOP_ORDERING_PROCESS).toEqual([
      "Submit your requirement and delivery PIN code.",
      "Confirm the interior layout, exterior colour and specifications.",
      "Receive the quotation with applicable transportation charges.",
      "Approve the design and release the advance payment.",
      "Begin manufacturing according to the approved configuration.",
      "Arrange delivery and positioning at the prepared site.",
      "Complete applicable utility connections and handover.",
    ]);
    expect(COFFEE_SHOP_REQUEST_A_QUOTE).toBe(
      "Contact Portable Office Cabin for a customised Container Coffee Shop with specifications, transportation and delivery details according to your project location.",
    );
  });

  it("has the owner's eight FAQs, word for word", () => {
    expect(COFFEE_SHOP_FAQS).toEqual([
      {
        q: "Can the coffee shop be customised?",
        a: "Yes. Counter arrangements, exterior colours, signage, electrical provisions and seating layouts can be customised before manufacturing.",
      },
      {
        q: "How many customers can it accommodate?",
        a: "The proposed standard layout accommodates up to eight seated customers, subject to final layout approval.",
      },
      {
        q: "Is the coffee machine included?",
        a: "No. The espresso machine, grinder, refrigerator and other commercial appliances are not included in the standard package.",
      },
      {
        q: "Can I serve takeaway coffee?",
        a: "Yes. The dedicated serving hatch allows customers to order and collect beverages from outside the cabin.",
      },
      {
        q: "Can I serve light food?",
        a: "The unit can accommodate selected light-food preparation equipment, subject to electrical load, ventilation and equipment requirements.",
      },
      {
        q: "Can the coffee shop be relocated?",
        a: "Yes. It is designed as a portable structure that can be relocated after disconnecting utilities and arranging suitable lifting and transportation.",
      },
      {
        q: "Do I need business licences?",
        a: "Applicable food-business registrations, local permissions and safety requirements should be confirmed with the relevant authorities before commencing operations.",
      },
      {
        q: "Is air conditioning included?",
        a: "No. Electrical and installation provisions for one 1.5-ton split AC are included, but the AC unit is excluded.",
      },
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<ContainerCoffeeShopContent /g)).toHaveLength(1);
    expect(view).toContain('import { ContainerCoffeeShopContent } from "@/components/products/ContainerCoffeeShopContent";');
  });
});

describe("Container Coffee Shop: images", () => {
  it("shows the owner's three views, front three-quarter first, whole", () => {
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

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "20 × 10 ft container coffee shop with an olive-green corrugated exterior, wood-finish front cladding and a takeaway serving hatch under a lift-up canopy",
      "Front of the container coffee shop, with the serving hatch and its external shelf between a glass window and the full-height glass entrance door",
      "Rear of the container coffee shop: a plain olive-green corrugated steel wall",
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
    expect(note).toBe(
      "The espresso machine, grinder, bar stools, planters and signage lettering shown are not part of the standard package.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Container Coffee Shop: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and corrugated steel exterior",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });

  it("describes its card picture in the alt text (owner, 2026-12-24: this range card only)", () => {
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    // The range's one mechanism for a card alt written for one model (MODEL_CARD_ALTS, shared with the other new
    // pages), keyed to this card's picture.
    expect(MODEL_CARD_ALTS[ID]?.[0]).toBe(basename(GALLERY[0]));
    // The model's name, then the gallery's own description of the same picture: nothing new is claimed.
    const galleryAlt = getImageAltText(GALLERY[0])!;
    expect(galleryAlt.startsWith("20 × 10 ft container coffee shop with ")).toBe(true);
    expect(card.imageAlt).toBe(`${NAME}: ${galleryAlt.slice("20 × 10 ft container coffee shop with ".length)}`);
    expect(card.imageAlt).toBe(
      "Container Coffee Shop – 20 × 10 ft: an olive-green corrugated exterior, wood-finish front cladding and a takeaway serving hatch under a lift-up canopy",
    );
    expect(card.imageAlt).not.toMatch(/Concept view|Reference image|Photograph|photo|Illustrative|render|AI\b|generated/i);
    expect(card.imageAlt).not.toMatch(/caf[eé]|restaurant|kiosk|kitchen|container shop|portable shop/i);
    // The badge is unchanged (and is not shown while labels are off).
    expect(card.imageLabel).toBe(getImageSourceLabel(GALLERY[0]));
    expect(visibleImageLabel(card.imageLabel)).toBeUndefined();
    // Every badged card without a MODEL_CARD_ALTS entry keeps the default "<badge> for the <name>" alt (whatever
    // the order the new pages merge in).
    const own = portableCabinRangeModels(products)
      .filter((m) => m.imageLabel && !m.imageAlt.startsWith(`${m.imageLabel} for the `))
      .map((m) => m.id)
      .sort();
    expect(own).toEqual(Object.keys(MODEL_CARD_ALTS).sort());
    expect(own).toContain(ID);
  });
});

describe("Container Coffee Shop: related rails", () => {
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
  const withoutCoffeeShop = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("stays off the pinned rails of the Resort Reception and Electrical Control Room pages, with no rail exclusion of its own", () => {
    // Appended last in Portable Cabins, the coffee shop would follow 61 and 64 in the rotation; their rows are
    // pinned (merchantRelatedRails.ts), so they stay the rows they show on main.
    for (const id of ["61", "64"]) {
      expect({ id, pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, pinned: true });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: [...PINNED_RELATED_RAILS[id]] });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutCoffeeShop) });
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
      if (!withoutCoffeeShop.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutCoffeeShop) });
    }
  });

  it("gains a place only on rails that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // On main 1c649b69 that is the Portable Glass Office Cabin (76) alone. Pages appended to Portable Cabins on
    // other branches (ids 78, 79) may sit between it and the coffee shop once merged and gain the tile too, so the
    // rule checked is the one that must always hold: no Merchant feed page and no pinned page.
    const gained = withoutCoffeeShop.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    const fed = new Set(feedEligible().map((c) => c.id));
    for (const id of gained) {
      expect({ id, fed: fed.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
      expect({ id, category: getProductById(id)?.categorySlug }).toEqual({ id, category: "portable-cabins" });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
