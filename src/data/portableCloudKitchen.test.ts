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
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, visibleImageCaption } from "./productImageDisclosure";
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
  CLOUD_KITCHEN_APPLICATIONS,
  CLOUD_KITCHEN_APPLICATIONS_LEAD,
  CLOUD_KITCHEN_FAQS,
  CLOUD_KITCHEN_INTERIOR_LAYOUT,
  CLOUD_KITCHEN_LAYOUT_NOTE,
  CLOUD_KITCHEN_MANUFACTURING_AND_DELIVERY,
  CLOUD_KITCHEN_NOT_INCLUDED,
  CLOUD_KITCHEN_OPTIONAL_CUSTOMISATION,
  CLOUD_KITCHEN_ORDERING_PROCESS,
  CLOUD_KITCHEN_PACKAGE_INCLUDES,
  CLOUD_KITCHEN_PRICING,
  CLOUD_KITCHEN_REQUEST_A_QUOTE,
  PortableCloudKitchenContent,
} from "@/components/products/PortableCloudKitchenContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Portable Cloud Kitchen, 20 × 10 ft (id 79, POC-PCK-2010): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive price, the introduction, "Key Features",
 *     "Proposed Interior Layout", "Technical Specifications", "Standard Package Includes" (five groups),
 *     "Items Not Included", "Optional Customisation", "Applications", "Pricing", "Manufacturing and
 *     Delivery", "Ordering Process", nine FAQs and "Request a Quote";
 *   - a quotation route, as the copy describes it (the quotation carries the transportation charges, then
 *     drawing approval and an advance payment): enquiry-only (kind "custom", priceConfirmed false,
 *     basePrice 0), never fed, one display-only GST-inclusive ex-works price;
 *   - the owner's four views, the front three-quarter view first, then the front, the roof and the back;
 *   - no meta title, description or keywords in the copy: they are drawn from it, with no term another page
 *     owns (no keyword cannibalisation, owner rule 2026-11-05).
 * Only the GST-inclusive price is published.
 */

const ID = "79";
const SKU = "POC-PCK-2010";
const SLUG = "portable-cloud-kitchen";
const NAME = "Portable Cloud Kitchen – 20 × 10 ft";
const TITLE = "Portable Cloud Kitchen – 20 × 10 ft | Exhaust Hood & Rider Hatch";

/** Front three-quarter, front, roof from above, back. */
const GALLERY = [
  "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front-corner.webp",
  "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front.webp",
  "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-aerial.webp",
  "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (1), (3) and (4) as dropped). The served copies keep their VP8
 *  picture data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["0077477f53f5104c", "4f455911af329053", "aba1b4fb357f29ab", "21cbe5ce4758465f"];

const INTRO =
  "Establish your food delivery business with our fully fitted 20 × 10 ft Portable Cloud Kitchen, designed for commercial food preparation, takeaway services and delivery-only restaurant operations.\n\n" +
  "Manufactured with a durable mild steel structure, insulated walls, stainless steel kitchen lining and dedicated cooking facilities, this 200 sq. ft. portable kitchen provides a practical alternative to conventional commercial kitchen construction.\n\n" +
  "The cabin features a dedicated cooking line, stainless steel exhaust hood with extraction fan, preparation counter, washing facilities, cold-storage provision and a separate food dispatch hatch for delivery partners.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableCloudKitchenContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
/** The range card's alt, written for this model (owner, 2026-12-24: descriptive and product-specific). */
const CARD_ALT =
  "Portable Cloud Kitchen – 20 × 10 ft: a light-grey corrugated steel cabin with a staff entrance door, a lift-up rider dispatch hatch with a stainless steel shelf, a sliding window and a roof exhaust duct";

describe("Portable Cloud Kitchen (POC-PCK-2010): an enquiry-only listing", () => {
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
      "20 × 10 ft portable cloud kitchen with a 10 ft cooking line, 8 ft exhaust hood, stainless steel lining and rider hatch. ₹5,25,100 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
    expect(product.shortDescription).toBe(
      "A 20 × 10 ft portable cloud kitchen with a 10 ft cooking line, stainless steel exhaust hood, preparation and washing areas and a rider dispatch hatch. Supplied on enquiry.",
    );
  });

  it("targets cloud-kitchen terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "portable cloud kitchen",
      "cloud kitchen cabin",
      "prefab cloud kitchen",
      "modular cloud kitchen",
      "20 x 10 ft cloud kitchen",
      "cloud kitchen setup",
      "ready-made cloud kitchen",
      "cloud kitchen unit",
    ]);
    // Terms other pages own: the Container Cafe and Restaurant (id 47: cafe, restaurant, container kitchen,
    // container coffee kiosk, modular restaurant), the Portable Shop Cabin (id 48: shop cabin, portable shop,
    // container shop, kiosk cabin), the Canteen Cabin (id 52: canteen, dining, mess), the Bakery Outlet,
    // Retail Showroom and Salon pages, and the broad portable / porta cabin and container office terms.
    const OTHER =
      /caf[eé]|restaurant|kiosk|container|coffee|\bshop\b|retail|showroom|bakery|salon|portable cabin|porta cabin|canteen|dining|\bmess\b|dhaba/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /cloud kitchen/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    const OWN = /cloud[- ]kitchen/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the manufacturing period is subject to confirmation, and the sheet-steel grade row is withheld", () => {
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
      "Cloud kitchen and delivery-only food businesses, catering and tiffin services, central food preparation units, food franchises and corporate or industrial meal preparation",
    );
    // The copy's one working-day figure is its proposed manufacturing period, subject to confirmation.
    const all = JSON.stringify(CLOUD_KITCHEN_MANUFACTURING_AND_DELIVERY);
    expect(`${ownSource} ${JSON.stringify(product)}`.match(/working days?/gi)).toEqual(["working days"]);
    expect(all).toContain("15–20 working days from advance payment and drawing approval, subject to confirmation at the time of order");
    expect(spec("Transportation")).toBe("Suitable flatbed truck");
  });

  it("states no certification, warranty, lifespan, free delivery or compliance claim, and names no other business or place", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life|approved by)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    // FSSAI appears once, in the owner's FAQ question; its answer claims no compliance, it says what must be confirmed.
    expect(own.match(/FSSAI/g)).toEqual(["FSSAI"]);
    expect(own.match(/\bcompl(?:y|ies|iant|iance)\b/gi)).toEqual(["comply", "compliance"]);
    const fssai = CLOUD_KITCHEN_FAQS.find((f) => f.q.includes("FSSAI"))!;
    expect(fssai.a).toContain("must be confirmed for the actual equipment, operations and installation location");
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    // "our factory" is the owner's sentence and names no place (dispatch location pending owner confirmation).
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|Kamandoddi|Krishnagiri|yard/i);
    expect(own.match(/factory/gi)).toEqual(["factory"]);
  });
});

describe("Portable Cloud Kitchen: the ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹5,25,100", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(445_000);
    expect(sellPrice(price.basePrice)).toBe(525_100);
    expect(packagePriceInclGst(price)).toBe("₹5,25,100");
    expect(packagePriceLine(price)).toBe("Ex-works price · ₹5,25,100 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words", () => {
    expect(price.label).toBe("Ex-works price");
    expect(price.covers).toBe("Ex-works price for the standard 20 × 10 ft Portable Cloud Kitchen.");
    expect(price.quotedSeparately).toBe(
      "Transportation, unloading, positioning and additional customisation charges will be quoted separately according to the delivery location and project requirements.",
    );
    expect(price.quotedSeparately).toBe(CLOUD_KITCHEN_PRICING[1]);
    expect(packagePriceNote(price)).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the cloud kitchen is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's pricing sentence reads the same record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // No props: the one render-line form the page-branch auto-updater accepts (DETAIL_SERVER_LINES).
    expect(view).toContain('{slug === "portable-cloud-kitchen" && <div className="mt-16"><PortableCloudKitchenContent /></div>}');
    expect(view).not.toMatch(/<PortableCloudKitchenContent [a-zA-Z]/);
    // The component types no figure: it reads the price box's own record, by the same call the page makes.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|basePrice/);
    expect(ownSource).toContain(`const ID = "${ID}";`);
    expect(ownSource).toContain(`const SKU = "${SKU}";`);
    expect(ownSource.match(/quoteOnlyPackagePrice\(/g)).toEqual(["quoteOnlyPackagePrice("]);
    expect(ownSource.match(/isPurchasable\(/g)).toEqual(["isPurchasable("]);
    expect(ownSource).toContain("quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null");
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|"use client"/);
    const html = renderToStaticMarkup(React.createElement(PortableCloudKitchenContent, { packagePrice: price }));
    // Rendered with no props, as the page renders it, it shows the same sentence.
    expect(renderToStaticMarkup(React.createElement(PortableCloudKitchenContent))).toBe(html);
    expect(html).toContain(
      "The standard 20 × 10 ft Portable Cloud Kitchen is available at <strong class=\"font-semibold text-foreground\">₹5,25,100 inclusive of GST</strong>, ex-works.",
    );
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹5,25,100"]);
    // Without a record (for example once the cloud kitchen is sold online) the sentence is left out, never a stale figure.
    const bare = renderToStaticMarkup(React.createElement(PortableCloudKitchenContent, { packagePrice: null }));
    expect(bare).not.toContain("₹");
    expect(bare).not.toContain("is available at");
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["445_000", "445000", "5,25,100", "525100", "525_100", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableCloudKitchenContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PCK-2010"')[0].split("Portable Cloud Kitchen, 20 × 10 ft (id 79)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "79", sku: "POC-PCK-2010"')[0].split("PORTABLE CLOUD KITCHEN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "79",')[0].split("PORTABLE CLOUD KITCHEN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"79": {')[0].split("Portable Cloud Kitchen, 20 × 10 ft (id 79)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-cloud-kitchen-front-corner.webp"')[0].split("Portable Cloud Kitchen, 20 × 10 ft (id 79")[1] ?? "",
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

describe("Portable Cloud Kitchen: the owner's copy", () => {
  it("has the copy's key features and technical specifications, word for word and in order", () => {
    expect(product.features).toEqual([
      "200 sq. ft. commercial kitchen area",
      "Heavy-duty mild steel framework",
      "Premium corrugated steel exterior",
      "Insulated walls and roofing",
      "Stainless steel internal kitchen lining",
      "Dedicated 10 ft cooking platform",
      "8 ft stainless steel exhaust hood",
      "Commercial extraction fan and roof duct",
      "Stainless steel food preparation counter",
      "Separate pot-wash and hand-wash facilities",
      "Food packing and dispatch counter",
      "Lockable delivery rider hatch",
      "External gas cylinder cage provision",
      "Cold-storage equipment provision",
      "Electrical and plumbing fittings",
      "Anti-skid kitchen flooring",
      "Grease trap and floor drainage",
    ]);
    expect(product.specifications).toEqual([
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Framework", value: "Mild steel, primed and painted" },
      { label: "Proposed MS Columns", value: "50 × 50 mm, subject to structural design" },
      { label: "Proposed Roof Members", value: "75 × 40 mm, subject to structural design" },
      { label: "Wall Insulation", value: "50 mm insulated sandwich panels" },
      { label: "External Finish", value: "Pre-painted corrugated steel" },
      { label: "Internal Lining", value: "Stainless steel and washable laminate" },
      { label: "Cooking Wall", value: "Full-height stainless steel lining" },
      { label: "Other Internal Walls", value: "Stainless steel lining up to 4 ft" },
      { label: "Roof", value: "Insulated metal roofing system" },
      { label: "Floor Base", value: "18 mm cement board on steel joists" },
      { label: "Flooring Finish", value: "Anti-skid ceramic tiles" },
      { label: "Floor Drainage", value: "Two floor traps with grease trap chamber" },
      { label: "Entry Door", value: "Insulated steel door with vision panel and closer" },
      { label: "Window", value: "Aluminium sliding window with mesh" },
      { label: "Ventilation", value: "Louvre ventilators and fresh-air provision" },
      { label: "Exhaust Hood", value: "8 ft stainless steel hood" },
      { label: "Exhaust Duct", value: "Proposed 12-inch roof duct with extraction fan, subject to ventilation design" },
      { label: "Cooking Platform", value: "10 ft commercial cooking line" },
      { label: "Preparation Counter", value: "8 ft stainless steel counter with under-shelf" },
      { label: "Packing Counter", value: "4 ft with order shelf" },
      { label: "Electrical Wiring", value: "Concealed wiring in conduit" },
      { label: "Power Points", value: "10 Nos., including six 16 A sockets" },
      { label: "Distribution Board", value: "Proposed 63 A DB with MCB and earth leakage protection, subject to load assessment" },
      { label: "Lighting", value: "LED batten lights" },
      { label: "Plumbing", value: "CPVC water lines and UPVC drainage" },
      { label: "Gas Provision", value: "Wall sleeve and external cylinder cage" },
      { label: "Fire Safety Provisions", value: "Extinguisher bracket and fire blanket hook" },
      { label: "Approximate Weight", value: "3.2 tonnes, subject to final configuration" },
      { label: "Transportation", value: "Suitable flatbed truck" },
      { label: "Foundation", value: "Level concrete plinth or approved support pads" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("20 × 10 ft");
  });

  it("keeps the owner's sections below the gallery in order, with one quote button to the contact page", () => {
    const headings = [
      "Proposed Interior Layout",
      "Component",
      "Specification",
      "Standard Package Includes",
      "Items Not Included",
      "Optional Customisation",
      "Applications",
      "Pricing",
      "Manufacturing and Delivery",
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
    // The rendered order matches too, with the five package groups as sub-headings.
    const html = renderToStaticMarkup(React.createElement(PortableCloudKitchenContent, {}));
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Proposed Interior Layout",
      "Standard Package Includes",
      "Items Not Included",
      "Optional Customisation",
      "Applications",
      "Pricing",
      "Manufacturing and Delivery",
      "Ordering Process",
      "Frequently Asked Questions",
      "Request a Quote",
    ]);
    const h3 = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1]);
    expect(h3.slice(0, 5)).toEqual(["Cabin Structure", "Cooking Area", "Preparation and Washing Area", "Packing and Dispatch Area", "Electrical Fittings"]);
  });

  it("has the copy's interior layout, package groups, lists, applications, pricing, delivery, ordering process and request, word for word", () => {
    expect(CLOUD_KITCHEN_INTERIOR_LAYOUT).toEqual([
      { component: "Total cabin", specification: "20 × 10 ft" },
      { component: "Cooking line", specification: "10 ft" },
      { component: "Exhaust hood", specification: "8 ft" },
      { component: "Preparation counter", specification: "8 ft" },
      { component: "Pot-wash sink", specification: "600 × 600 mm with drainboard" },
      { component: "Hand-wash basin", specification: "1 No." },
      { component: "Cold-storage bay", specification: "4 ft" },
      { component: "Dry storage rack", specification: "3 ft wide, four tiers" },
      { component: "Packing counter", specification: "4 ft" },
      { component: "Dispatch hatch", specification: "Lockable hatch with external shelf" },
      { component: "External cylinder cage", specification: "Provision for two commercial cylinders" },
      { component: "Staff entrance", specification: "Insulated steel door" },
    ]);
    expect(CLOUD_KITCHEN_LAYOUT_NOTE).toBe("The final equipment arrangement will be manufactured according to the approved kitchen layout.");
    expect(CLOUD_KITCHEN_PACKAGE_INCLUDES).toEqual([
      {
        group: "Cabin Structure",
        items: [
          "Complete prefabricated steel cabin",
          "Insulated walls and roof",
          "Stainless steel kitchen wall lining",
          "Washable interior finishes",
          "Anti-skid ceramic tile flooring",
          "Insulated staff entrance door",
          "Sliding glass window",
          "Ventilation provisions",
        ],
      },
      {
        group: "Cooking Area",
        items: [
          "10 ft cooking platform",
          "8 ft stainless steel exhaust hood",
          "Extraction fan",
          "Roof exhaust duct",
          "Stainless steel splashback",
          "External cylinder cage",
          "Gas line sleeve provision",
        ],
      },
      {
        group: "Preparation and Washing Area",
        items: [
          "8 ft stainless steel preparation counter",
          "Under-counter storage shelf",
          "Pot-wash sink with drainboard",
          "Separate hand-wash basin",
          "Dry storage rack",
          "Internal water supply provisions",
          "Grease trap and floor drainage",
        ],
      },
      {
        group: "Packing and Dispatch Area",
        items: ["4 ft packing counter", "Order storage shelf", "Lockable rider dispatch hatch", "External stainless steel serving shelf"],
      },
      {
        group: "Electrical Fittings",
        items: [
          "Internal concealed electrical wiring",
          "LED lighting",
          "10 electrical power points",
          "Electrical distribution board",
          "MCB and earth leakage protection",
          "Refrigerator and freezer power provisions",
        ],
      },
    ]);
    expect(CLOUD_KITCHEN_NOT_INCLUDED).toEqual([
      "Commercial cooking stove",
      "Gas cylinders and external gas supply installation",
      "Griddle, fryer and oven",
      "Refrigerator and freezer",
      "Cooking utensils and equipment",
      "Fire extinguisher and fire blanket",
      "Food storage ingredients",
      "Custom branding and signage lettering",
      "External civil foundation work",
      "External utility connections",
      "Transportation, unloading and positioning",
    ]);
    expect(CLOUD_KITCHEN_OPTIONAL_CUSTOMISATION).toEqual([
      "Additional stainless steel preparation counters",
      "Additional cooking equipment provisions",
      "Second food dispatch hatch",
      "Additional sinks and washing facilities",
      "Custom electrical connections",
      "Additional ventilation and filtration",
      "Separate cold-room module",
      "Additional dry storage racks",
      "Custom exterior colour and branding",
      "Modified kitchen layout for specific menus",
    ]);
    expect(CLOUD_KITCHEN_APPLICATIONS_LEAD).toBe("Our portable cloud kitchens are suitable for:");
    expect(CLOUD_KITCHEN_APPLICATIONS).toEqual([
      "Independent cloud kitchen businesses",
      "Delivery-only restaurants",
      "Online food delivery businesses",
      "Catering companies",
      "Tiffin service operators",
      "Central food preparation units",
      "Food franchise businesses",
      "Corporate meal preparation facilities",
      "Industrial food service operators",
      "Commercial takeaway outlets",
      "Multi-brand delivery kitchens",
    ]);
    expect(CLOUD_KITCHEN_PRICING).toEqual([
      "The standard package includes the cabin structure, stainless steel kitchen lining, exhaust hood and fan, cooking platform, preparation counters, washing facilities, external cylinder cage, grease trap, storage rack and food dispatch hatch.",
      "Transportation, unloading, positioning and additional customisation charges will be quoted separately according to the delivery location and project requirements.",
    ]);
    expect(CLOUD_KITCHEN_MANUFACTURING_AND_DELIVERY).toEqual([
      "The proposed manufacturing period is 15–20 working days from advance payment and drawing approval, subject to confirmation at the time of order.",
      "The cabin is manufactured in our factory and transported to the customer’s prepared location.",
    ]);
    expect(CLOUD_KITCHEN_ORDERING_PROCESS).toEqual([
      "Submit your kitchen requirements, delivery PIN code and site photographs.",
      "Confirm the cooking equipment requirements and internal layout.",
      "Receive the quotation with transportation and additional customisation charges.",
      "Approve the technical drawings and release the advance payment.",
      "Manufacturing begins according to the approved configuration.",
      "Prepare the foundation and required utility connections.",
      "Arrange delivery, unloading and positioning.",
      "Complete service connections, equipment installation and applicable safety inspections.",
    ]);
    expect(CLOUD_KITCHEN_REQUEST_A_QUOTE).toEqual([
      "Contact Portable Office Cabin for your customised 20 × 10 ft Portable Cloud Kitchen, including technical specifications, kitchen layout, manufacturing details, transportation charges and optional equipment provisions.",
      "Manufactured according to your approved project requirements.",
    ]);
  });

  it("has the owner's nine FAQs, word for word", () => {
    expect(CLOUD_KITCHEN_FAQS).toEqual([
      {
        q: "Does the cloud kitchen include commercial cooking appliances?",
        a: "No. The cabin includes the cooking platform, exhaust hood, extraction fan, preparation counters and other specified fittings. Cooking appliances, refrigerators and freezers are excluded.",
      },
      {
        q: "Can I operate multiple food brands from the same kitchen?",
        a: "Yes, subject to the approved kitchen layout, available equipment, staffing and operational requirements.",
      },
      {
        q: "How many food orders can it handle per day?",
        a: "Order capacity depends on the menu, cooking equipment, staffing, preparation workflow and operating hours.",
      },
      {
        q: "Is the kitchen suitable for online food delivery businesses?",
        a: "Yes. The dedicated packing counter and rider dispatch hatch are designed to allow food collection without delivery personnel entering the main cooking area.",
      },
      {
        q: "Does the cloud kitchen comply with FSSAI requirements?",
        a: "The proposed design includes washable surfaces, separate hand-wash facilities, drainage, kitchen ventilation and grease management provisions. Applicable food-business licences and compliance requirements must be confirmed for the actual equipment, operations and installation location.",
      },
      {
        q: "Can I add a cold room?",
        a: "Yes. A separate cold-room module can be supplied as an additional customised option.",
      },
      {
        q: "Can the exhaust system be customised?",
        a: "Yes. The extraction system can be designed according to cooking equipment, ventilation load, operating conditions and site requirements.",
      },
      {
        q: "Can the cloud kitchen be relocated?",
        a: "Yes. The portable structure can be relocated after safely disconnecting utilities and arranging suitable lifting and transportation.",
      },
      {
        q: "Can I customise the cabin colour and branding?",
        a: "Yes. External colours, signage, dispatch hatch arrangements and interior layouts can be customised before manufacturing.",
      },
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableCloudKitchenContent /g)).toHaveLength(1);
    expect(view).toContain('import { PortableCloudKitchenContent } from "@/components/products/PortableCloudKitchenContent";');
  });
});

describe("Portable Cloud Kitchen: images", () => {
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

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "20 × 10 ft portable cloud kitchen with a light-grey corrugated exterior, a yellow fascia band, a lift-up rider dispatch hatch with an external shelf and a roof exhaust duct",
      "Front of the portable cloud kitchen: the insulated steel door with its vision panel and closer, the dispatch hatch with its stainless steel shelf and the sliding window",
      "Portable cloud kitchen seen from above, with its corrugated metal roof, the exhaust duct and cowl at one end and the dispatch hatch canopy at the front",
      "Rear of the portable cloud kitchen: a plain light-grey corrugated steel wall, with the exhaust duct rising above the roof",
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
    expect(note).toBe("The signage lettering, utensils, equipment and food packaging shown are not part of the standard package.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Cloud Kitchen: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and stainless steel kitchen lining",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });

  it("has its own descriptive alt, naming only what the card image shows of the standard cabin", () => {
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(MODEL_CARD_ALTS[ID]).toEqual([basename(GALLERY[0]), CARD_ALT]);
    expect(card.imageAlt).toBe(CARD_ALT);
    expect(card.imageAlt.startsWith(`${NAME}: `)).toBe(true);
    // Never a label or a claim about the picture ...
    expect(card.imageAlt).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    // ... and nothing the standard package leaves out: the sign, food packaging, utensils, equipment, fascia colour.
    expect(card.imageAlt).not.toMatch(/sign|letter|brand|logo|yellow|bag|packag|utensil|stove|griddle|fryer|oven|cylinder|refrigerator|freezer/i);
    // Every feature it names is in the standard package.
    const included = CLOUD_KITCHEN_PACKAGE_INCLUDES.flatMap((g) => g.items).join(" | ");
    for (const part of ["staff entrance door", "rider dispatch hatch", "stainless steel", "sliding", "roof exhaust duct"]) {
      expect({ part, included: included.toLowerCase().includes(part) }).toEqual({ part, included: true });
    }
  });

  it("changes no other card: the range with the cloud kitchen is the range without it, plus its card", () => {
    const before = portableCabinRangeModels(products.filter((p) => p.id !== ID));
    const after = portableCabinRangeModels(products);
    expect(after.filter((m) => m.id !== ID)).toEqual(before);
    expect(after.length).toBe(before.length + 1);
  });
});

describe("Portable Cloud Kitchen: the standard package, kept apart from what the views show", () => {
  const included = CLOUD_KITCHEN_PACKAGE_INCLUDES.flatMap((g) => g.items);

  it("lists cooking equipment, utensils, branding and signage as not included, and none of them as included", () => {
    for (const item of [
      "Commercial cooking stove",
      "Griddle, fryer and oven",
      "Refrigerator and freezer",
      "Cooking utensils and equipment",
      "Custom branding and signage lettering",
    ]) {
      expect({ item, notIncluded: CLOUD_KITCHEN_NOT_INCLUDED.includes(item) }).toEqual({ item, notIncluded: true });
    }
    for (const item of CLOUD_KITCHEN_NOT_INCLUDED) expect({ item, alsoIncluded: included.includes(item) }).toEqual({ item, alsoIncluded: false });
    // The package's own items name no appliance, utensil, branding or packaging (the refrigerator and
    // freezer are power provisions only).
    for (const item of included) {
      expect({ item, illustrative: /stove|griddle|fryer|oven|utensil|brand|sign|letter|packag|cylinders?(?! cage)/i.test(item) }).toEqual({
        item,
        illustrative: false,
      });
    }
    expect(included.filter((i) => /refrigerator|freezer/i.test(i))).toEqual(["Refrigerator and freezer power provisions"]);
  });

  it("shows the package and the exclusions as separate sections, and the gallery note under the views", () => {
    const html = renderToStaticMarkup(React.createElement(PortableCloudKitchenContent, { packagePrice: null }));
    const inc = html.indexOf(">Standard Package Includes</h2>");
    const exc = html.indexOf(">Items Not Included</h2>");
    expect(inc).toBeGreaterThan(-1);
    expect(exc).toBeGreaterThan(inc);
    expect(html.slice(inc, exc)).not.toContain("Cooking utensils and equipment");
    expect(html.slice(exc)).toContain("Cooking utensils and equipment");
    expect(getProductGalleryNote(SLUG)).toBe("The signage lettering, utensils, equipment and food packaging shown are not part of the standard package.");
  });

  it("keeps upgraded kitchen equipment to a separate quotation, with no second price on the page", () => {
    expect(CLOUD_KITCHEN_OPTIONAL_CUSTOMISATION).toContain("Additional cooking equipment provisions");
    expect(CLOUD_KITCHEN_OPTIONAL_CUSTOMISATION).toContain("Modified kitchen layout for specific menus");
    expect(CLOUD_KITCHEN_PRICING[1]).toContain("additional customisation charges will be quoted separately");
    const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;
    expect(price.quotedSeparately).toContain("additional customisation charges will be quoted separately");
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
    const html = renderToStaticMarkup(React.createElement(PortableCloudKitchenContent));
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹5,25,100"]);
  });

  it("makes no manufacturing or delivery commitment beyond the copy's proposed period, subject to confirmation", () => {
    expect(CLOUD_KITCHEN_MANUFACTURING_AND_DELIVERY[0]).toBe(
      "The proposed manufacturing period is 15–20 working days from advance payment and drawing approval, subject to confirmation at the time of order.",
    );
    expect(getCommerce(ID)!.deliveryDays).toBe("Confirmed at the time of order");
    const records = [ownSource, JSON.stringify(product), JSON.stringify(getCommerce(ID)), JSON.stringify(getProductSEO(ID, product.name))].join(" ");
    expect(records).not.toMatch(/guarantee|assured|ready stock|in stock now|same[- ]day|next[- ]day|express delivery|free (delivery|shipping|installation)|dispatch(ed)? (with)?in \d/i);
    expect(records.match(/working days/g)).toEqual(["working days"]);
  });
});

describe("Portable Cloud Kitchen: related rails", () => {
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
  const withoutCloudKitchen = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("stays off the pinned rails of the Resort Reception and Electrical Control Room pages, with no rail exclusion of its own", () => {
    // Appended last in Portable Cabins, the cloud kitchen would follow 61 and 64 in the rotation; their rows are
    // pinned (merchantRelatedRails.ts), so they stay the rows they show on main.
    for (const id of ["61", "64"]) {
      expect({ id, pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, pinned: true });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: [...PINNED_RELATED_RAILS[id]] });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutCloudKitchen) });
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
      if (!withoutCloudKitchen.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutCloudKitchen) });
    }
  });

  it("gains a place only on the rails of pages that are not sold online, and is a hand-picked cross-sell nowhere", () => {
    // On main 1c649b69 that is the Portable Glass Office Cabin (76) alone. Other new enquiry-only pages appended
    // before it (on their own branches) may take that place instead; none of them is sold online either.
    const gainers = withoutCloudKitchen.filter((p) => railOf(p.id).includes(ID));
    expect(gainers.length).toBeGreaterThan(0);
    for (const p of gainers) {
      expect({ id: p.id, purchasable: isPurchasable(p.id), fed: feedEligible().some((c) => c.id === p.id) }).toEqual({
        id: p.id,
        purchasable: false,
        fed: false,
      });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
