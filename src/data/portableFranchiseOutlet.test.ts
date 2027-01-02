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
import { packagePriceInclGst, packagePriceLine, packagePriceNote, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import { FRANCHISE_OUTLET_COPY, PortableFranchiseOutletContent } from "@/components/products/PortableFranchiseOutletContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Portable Franchise Outlet, 20 × 10 ft (id 83, POC-PFO-2010): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive price, "Overview", "Key Features", "Internal
 *     Layout", "Customer Service Counter", "Back-of-House Preparation Area", "Delivery Collection Hatch",
 *     "Branding Fascia", "Construction and Technical Specifications", "Standard Package Includes", "Items Not
 *     Included", "Price and Delivery", "Suitable Applications", "Customization Options", "Order and
 *     Installation Process", six FAQs and "Request a Quotation";
 *   - a quotation route, as the copy describes it (transportation, installation scope and pricing confirmed
 *     in writing, timelines in the written quotation): enquiry-only (kind "custom", priceConfirmed false,
 *     basePrice 0), never fed, one display-only GST-inclusive standard package price;
 *   - the owner's three views, the front three-quarter view first, then the front and the back;
 *   - no meta description or keywords in the copy: they are drawn from it, with no term another page owns
 *     (no keyword cannibalisation, owner rule 2026-11-05).
 * Only the GST-inclusive price is published.
 *
 * The owner's instructions of 2026-12-24 (after the copy), held by the "owner's decisions" block below: the
 * fixed display price ₹4,11,820 incl. GST approved; strictly enquiry-only and out of Merchant Center; the
 * wood-finish front cladding of the views kept and included in that price; the food-franchise and non-food
 * franchise fit-outs shown as alternatives, with the shutter, menu-board rail, delivery hatch and
 * back-of-house area placed in their configuration and said to be out of view; the generated views
 * identified as product concepts; the owner's manufacturing and dispatch sentence; transport, unloading and
 * positioning confirmed separately by delivery PIN code and route.
 */

const ID = "83";
const SKU = "POC-PFO-2010";
const SLUG = "portable-franchise-outlet";
const NAME = "Portable Franchise Outlet, 20 × 10 ft, Brand Fit-Out Ready";

/** Front three-quarter, front, back. */
const GALLERY = [
  "/images/products/portable-franchise-outlet/portable-franchise-outlet-front-corner.webp",
  "/images/products/portable-franchise-outlet/portable-franchise-outlet-front.webp",
  "/images/products/portable-franchise-outlet/portable-franchise-outlet-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (3) and (1) as dropped). The served copies keep their VP8 picture
 *  data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["e34286b6489325fa", "1309160de0156900", "24761fbbd58d130a"];

const OVERVIEW =
  "Our 20 × 10 ft Portable Franchise Outlet provides a modern, prefabricated commercial space designed for franchise businesses, quick-service food brands and independent business operators.\n\n" +
  "The 200 sq ft unit features a toughened glass frontage, illuminated branding fascia, customer service counter and a dedicated back-of-house preparation area.\n\n" +
  "The cabin is supplied in a neutral finish, allowing franchise operators to install their own branding, menu displays, commercial equipment and other brand-specific fittings.\n\n" +
  "Its compact and relocatable construction makes it suitable for petrol pumps, highway facilities, commercial plots, residential communities and institutional campuses.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableFranchiseOutletContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Portable Franchise Outlet (POC-PFO-2010): an enquiry-only listing", () => {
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

  it("uses the owner's H1 as its title, a description drawn from the copy, and the copy's overview", () => {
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
      "20 × 10 ft portable franchise outlet with a glass front, lit fascia, 8 ft service counter and back-of-house prep area. ₹4,11,820 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "A 20 × 10 ft portable franchise outlet with a toughened glass frontage, illuminated branding fascia, 8 ft service counter and back-of-house preparation area. Supplied on enquiry.",
    );
  });

  it("targets franchise and brand outlet terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "portable franchise outlet",
      "franchise outlet cabin",
      "prefab franchise outlet",
      "modular franchise outlet",
      "20 x 10 ft franchise outlet",
      "ready-made franchise outlet",
      "portable brand outlet",
      "portable qsr outlet",
    ]);
    // Terms other pages own: the Container Cafe and Restaurant (id 47), the Portable Shop Cabin (id 48: shop
    // cabin, portable shop, container shop, kiosk, retail cabin), the Retail Showroom, Bakery Outlet, Salon,
    // Container Coffee Shop, restaurant, cloud kitchen, ATM, rooftop cafe and mini supermarket pages, the
    // pop-up store, and the broad portable / porta cabin and container terms.
    const OTHER =
      /caf[eé]|restaurant|dhaba|kiosk|kitchen|coffee|\bshop\b|retail|showroom|bakery|salon|supermarket|grocery|\batm\b|rooftop|pop-up|\bstore\b|canteen|dining|container|portable cabin|porta cabin/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /franchise outlet|brand outlet|qsr outlet/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    const OWN = /franchise outlet|brand outlet|qsr outlet/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: timelines are confirmed in the written quotation, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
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
    expect(chipsHtml).toContain("Confirmed in your written quotation");
    expect(chipsHtml).not.toMatch(/working days?/i);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Quick-service food, dessert, beverage, pharmacy, cosmetics and mobile accessories franchises at petrol pumps, highway facilities, campuses and residential communities",
    );
    // Transport is the copy's own proposed row, and the specifications close with the copy's own caveat.
    expect(spec("Transportation")).toBe("Proposed standard 20 ft flatbed truck");
    expect(FRANCHISE_OUTLET_COPY.specificationsNote).toBe(
      "Final structural, electrical, ventilation, fire safety and equipment arrangements are subject to approved drawings and the intended business operations.",
    );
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

describe("Portable Franchise Outlet: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹4,11,820", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(349_000);
    expect(sellPrice(price.basePrice)).toBe(411_820);
    expect(packagePriceInclGst(price)).toBe("₹4,11,820");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹4,11,820 including 18% GST");
  });

  it("states what the price covers and what is confirmed separately, in the copy's words", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.covers).toBe("Covers the standard package (food-franchise configuration) listed on this page.");
    expect(price.quotedSeparately).toBe(
      "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code, route and site conditions.",
    );
    expect(packagePriceNote(price)).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed|ex-works/i);
  });

  it("is shown only while the outlet is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's price line reads the same record, with no buy path", () => {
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
    const html = renderToStaticMarkup(React.createElement(PortableFranchiseOutletContent));
    expect(html).toContain(
      '<strong class="font-semibold text-foreground">Standard package price (food-franchise configuration): ₹4,11,820 inclusive of GST.</strong>',
    );
    // The same record twice: the Fit-Out Configurations price row and the Price and Delivery line.
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹4,11,820", "₹4,11,820"]);
    // Once the outlet is sold online there is no record, and the line is left out, never a stale figure.
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(ownSource).toContain("{packagePrice && (");
  });

  it("is rendered by a page-template line the page-branch auto-updater accepts", async () => {
    // update-page-branches.mjs refuses a page branch whose ProductDetailServer.tsx change has any line outside
    // DETAIL_SERVER_LINES (a content import, a JSX comment, a bare `<XContent />` render line, blank lines).
    const { checkDetailServerDiff } = (await import("../../scripts/ci/page-branch-rules.mjs")) as {
      checkDetailServerDiff: (diff: string) => string[];
    };
    const ours = view.split(/\r?\n/).filter((line) => /PortableFranchiseOutletContent|portable-franchise-outlet/.test(line));
    expect(ours.length).toBe(2);
    const commentIndex = view.split(/\r?\n/).findIndex((line) => line.includes('{slug === "portable-franchise-outlet"')) - 1;
    const comment = view.split(/\r?\n/)[commentIndex];
    expect(comment).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    const diff = ["@@ -1,0 +1,3 @@", ...ours.map((line) => `+${line}`), `+${comment}`].join("\n");
    expect(checkDetailServerDiff(diff)).toEqual([]);
    expect(view).toContain('{slug === "portable-franchise-outlet" && <div className="mt-16"><PortableFranchiseOutletContent /></div>}');
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["349_000", "349000", "4,11,820", "411820", "411_820", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableFranchiseOutletContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PFO-2010"')[0].split("Portable Franchise Outlet, 20 × 10 ft (id 83)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "83", sku: "POC-PFO-2010"')[0].split("PORTABLE FRANCHISE OUTLET")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "83",')[0].split("PORTABLE FRANCHISE OUTLET")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"83": {')[0].split("Portable Franchise Outlet, 20 × 10 ft (id 83)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-franchise-outlet-front-corner.webp"')[0].split("Portable Franchise Outlet, 20 × 10 ft (id 83")[1] ?? "",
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

describe("Portable Franchise Outlet: the owner's copy", () => {
  it("has the copy's key features and construction and technical specifications, word for word and in order", () => {
    expect(product.features).toEqual([
      "Compact 200 sq ft commercial layout.",
      "Modern toughened glass frontage.",
      "Illuminated front branding fascia.",
      "Wood-finish front cladding.",
      "Lockable rolling security shutter.",
      "8 ft customer service counter.",
      "POS and billing equipment provisions.",
      "Dedicated menu-board mounting rail.",
      "Stainless steel food preparation bench.",
      "Two-basin sink.",
      "Kitchen ventilation and equipment provisions.",
      "Dedicated refrigeration equipment area.",
      "Separate delivery collection hatch.",
      "Insulated walls and roof.",
      "Air conditioning provision.",
      "Customizable brand-neutral interior.",
    ]);
    expect(product.specifications).toEqual([
      { label: "Overall Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq ft" },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Framework", value: "Primed and painted mild steel" },
      { label: "Proposed Columns", value: "50 × 50 mm steel sections" },
      { label: "Proposed Roof Members", value: "75 × 40 mm steel sections" },
      { label: "Walls", value: "50 mm insulated sandwich panels" },
      { label: "Roof", value: "50 mm insulated sandwich panels" },
      { label: "Front Elevation", value: "10 mm toughened glass" },
      { label: "Glass Frames", value: "Powder-coated aluminium" },
      { label: "Entrance Door", value: "Toughened glass with floor spring and closer" },
      { label: "Security Shutter", value: "Lockable rolling shutter" },
      { label: "Branding Fascia", value: "3 ft illuminated ACP panel" },
      { label: "Front Cladding", value: "Wood-finish WPC slatted panels on both sides of the glass frontage" },
      { label: "Service Counter", value: "8 ft with neutral laminate finish" },
      { label: "Menu-Board Rail", value: "8 ft, proposed 7 ft mounting height" },
      { label: "Preparation Bench", value: "6 ft stainless steel" },
      { label: "Sink", value: "Two-basin stainless steel sink" },
      { label: "Hood Provision", value: "Proposed 4 ft opening with duct sleeve" },
      { label: "Cold Bay", value: "Refrigeration space with electrical provisions" },
      { label: "Back-of-House Lining", value: "Stainless steel sheet up to 4 ft, washable finish above" },
      { label: "Floor Structure", value: "Steel joists with 18 mm cement board" },
      { label: "Customer Area Flooring", value: "Anti-skid vinyl" },
      { label: "Preparation Area Flooring", value: "Anti-skid ceramic tiles with floor trap" },
      { label: "Lighting", value: "LED panel lights" },
      { label: "Electrical Points", value: "10 power points" },
      { label: "Distribution Board", value: "Proposed 63 A DB with MCBs and earth leakage protection" },
      { label: "Signage Electrical Supply", value: "Separate circuit" },
      { label: "Air Conditioning", value: "Provision for one 1.5-ton split AC" },
      { label: "Plumbing", value: "Water inlet and drainage provisions" },
      { label: "Wastewater", value: "Grease trap provision and suitable drain outlet" },
      { label: "Fire Safety Provision", value: "Fire extinguisher mounting bracket" },
      { label: "Estimated Cabin Weight", value: "Approximately 3 tonnes" },
      { label: "Transportation", value: "Proposed standard 20 ft flatbed truck" },
      { label: "Foundation", value: "Approved level plinth or concrete support pads" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("20 × 10 ft");
  });

  it("keeps the owner's sections below the gallery in order, with one quote button to the contact page", () => {
    const headings = [
      "Internal Layout",
      "Area",
      "Proposed dimensions",
      "Features",
      "Fit-Out Configurations",
      "Item",
      "Food-franchise configuration (standard package)",
      "Non-food franchise configuration (shown in the images)",
      "Customer Service Counter",
      "It includes:",
      "Back-of-House Preparation Area",
      "It includes:",
      "Delivery Collection Hatch",
      "The hatch includes:",
      "Branding Fascia",
      "Wood-Finish Front Cladding",
      "Standard Package Includes",
      "Items Not Included",
      "Price and Delivery",
      "Suitable Applications",
      "Customization Options",
      "Available options include:",
      "Order and Installation Process",
      "Frequently Asked Questions",
      "Request a Quotation",
    ];
    let at = -1;
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // The button after the "Request a Quotation" heading carries the copy's "Request a Quote".
    expect(ownSource.indexOf("Request a Quote <ChevronRight", at)).toBeGreaterThan(at);
    // The specifications' closing sentence comes first, directly under the template's Specifications table.
    const html = renderToStaticMarkup(React.createElement(PortableFranchiseOutletContent));
    expect(html.indexOf(FRANCHISE_OUTLET_COPY.specificationsNote)).toBeGreaterThan(-1);
    expect(html.indexOf(FRANCHISE_OUTLET_COPY.specificationsNote)).toBeLessThan(html.indexOf("Internal Layout"));
  });

  it("has the copy's layout, counter, back-of-house, hatch and fascia sections, word for word", () => {
    const c = FRANCHISE_OUTLET_COPY;
    expect(c.internalLayout).toEqual([
      { area: "Customer area", dimensions: "8 × 10 ft", features: "Glass frontage, entrance and standing ledge" },
      { area: "Service counter", dimensions: "8 ft long", features: "POS bay, sockets, cash drawer space and shelf" },
      { area: "Menu-board rail", dimensions: "8 ft long", features: "Mounting and concealed electrical provision" },
      { area: "Back-of-house", dimensions: "8 × 10 ft", features: "Food preparation and equipment space" },
      { area: "Preparation bench", dimensions: "6 ft long", features: "Stainless steel work surface" },
      { area: "Dry storage", dimensions: "3 × 3 ft", features: "Storage cupboard" },
      { area: "Delivery collection hatch", dimensions: "2 × 2 ft", features: "Service shelf and lockable shutter" },
      { area: "Front signage fascia", dimensions: "3 ft high", features: "Illuminated brand signage provision" },
      { area: "Hand-wash area", dimensions: "Integrated", features: "Wash basin" },
    ]);
    expect(c.layoutNote).toBe("The final layout can be adapted according to the approved franchise fit-out requirements.");
    expect(c.serviceCounterIntro).toBe(
      "The 8 ft service counter provides a dedicated area for customer ordering, billing and food collection.",
    );
    expect(c.serviceCounterIncludes).toEqual([
      "Neutral laminate countertop.",
      "POS equipment space.",
      "Cash drawer provision.",
      "Under-counter storage shelf.",
      "Two 6 A electrical points.",
      "Two 16 A electrical points.",
      "Menu-board mounting rail above the counter.",
      "Concealed electrical provision for menu displays.",
    ]);
    expect(c.backOfHouseIntro).toBe(
      "The proposed 8 × 10 ft preparation area provides space for the franchise operator's food preparation equipment.",
    );
    expect(c.backOfHouseIncludes).toEqual([
      "6 ft stainless steel preparation bench.",
      "Two-basin stainless steel sink.",
      "Proposed 4 ft hood opening.",
      "Ventilation duct sleeve provision.",
      "Provision for a separately designed fuel supply arrangement, if required.",
      "Cold storage equipment space.",
      "Two proposed 16 A refrigeration points.",
      "Dry storage cupboard.",
      "Separate hand-wash basin.",
      "Washable interior wall finishes.",
    ]);
    expect(c.backOfHouseNote).toBe(
      "Cooking appliances, extraction hood equipment, gas systems and refrigeration equipment are supplied separately according to the approved fit-out requirements.",
    );
    expect(c.hatchIntro).toBe("A dedicated 2 × 2 ft service hatch is provided for takeaway orders and delivery collection.");
    expect(c.hatchIncludes).toEqual(["External service shelf.", "Lockable shutter.", "Convenient access from the preparation area."]);
    expect(c.brandingFascia).toEqual([
      "The front elevation includes a proposed 3 ft high illuminated aluminium composite panel fascia.",
      "The fascia is supplied in a neutral finish, allowing the franchise operator to install its own brand name, graphics, menu signage and other visual identity elements.",
    ]);
  });

  it("has the copy's package lists, price and delivery, applications, options, process and request, word for word", () => {
    const c = FRANCHISE_OUTLET_COPY;
    expect(c.packageIncludes).toEqual([
      "Complete prefabricated franchise outlet cabin.",
      "Insulated walls and roof.",
      "Toughened glass frontage and entrance door.",
      "Rolling security shutter.",
      "Illuminated ACP branding fascia.",
      "Wood-finish front cladding.",
      "8 ft service counter.",
      "POS and electrical provisions.",
      "Menu-board mounting rail.",
      "Stainless steel preparation bench.",
      "Two-basin sink.",
      "Kitchen hood and ducting provisions.",
      "Fuel supply provision, subject to approved design.",
      "Refrigeration equipment space and electrical provisions.",
      "Dry storage cupboard.",
      "Hand-wash basin.",
      "Delivery collection hatch.",
      "LED interior lighting.",
      "Standard electrical wiring and distribution board.",
      "Air conditioning provision.",
      "Standard interior and flooring finishes.",
    ]);
    expect(c.notIncluded).toEqual([
      "Franchise-specific cooking equipment.",
      "Fryers, ovens, grills and beverage machines.",
      "Commercial extraction hood and exhaust equipment.",
      "LPG cylinders and gas supply equipment.",
      "Refrigerators and freezers.",
      "POS machines and billing systems.",
      "Digital menu displays.",
      "Air conditioning unit.",
      "Tables, chairs and additional furniture.",
      "Brand signage, logos and graphics.",
      "Fire extinguishers and additional fire protection equipment.",
      "External electrical, water and drainage connections.",
      "Site foundation work.",
      "Transportation, unloading and positioning.",
    ]);
    expect(c.notIncludedNote).toBe("Additional equipment and customized franchise fittings are available through separate quotations.");
    expect(c.priceAndDelivery).toEqual([
      "The non-food franchise configuration is priced in your written quotation.",
      "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code, route and site conditions.",
      "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
      "Installation timelines are also confirmed in your written quotation.",
    ]);
    expect(c.applications).toEqual([
      "Quick-service food franchises.",
      "Ice cream and dessert franchises.",
      "Tea and beverage brands.",
      "Juice and smoothie businesses.",
      "Pizza and takeaway food brands.",
      "Pharmacy franchises.",
      "Cosmetics and personal care brands.",
      "Mobile accessories franchises.",
      "Petrol pump commercial facilities.",
      "Highway commercial outlets.",
      "College and hospital campuses.",
      "Residential communities and townships.",
    ]);
    expect(c.customizationIntro).toBe("The Portable Franchise Outlet can be customized according to the approved brand requirements.");
    expect(c.customizationOptions).toEqual([
      "Custom front elevation.",
      "Brand-specific fascia design.",
      "Additional service counters.",
      "Display shelving.",
      "Customized electrical point positions.",
      "Specialized food preparation equipment.",
      "Additional refrigeration space.",
      "Alternative interior finishes.",
      "Additional storage units.",
      "Air conditioning installation.",
    ]);
    expect(c.customizationNote).toBe("Customized configurations and additional equipment are quoted separately.");
    expect(c.orderProcess).toEqual([
      "Share your delivery PIN code, site photographs and franchise fit-out requirements.",
      "Review the proposed counter layout, branding fascia and equipment provisions.",
      "Confirm transportation, installation scope and pricing in writing.",
      "Approve manufacturing drawings and arrange suitable site preparation.",
      "Manufacture the cabin according to the agreed design.",
      "Transport and position the cabin at the approved site.",
      "Complete the agreed electrical and plumbing connections.",
      "The franchise's authorized fit-out team installs its equipment, signage and branding.",
    ]);
    expect(c.requestAQuotation).toBe(
      "Share your franchise brand requirements, preferred layout and delivery location with our team for a detailed proposal.",
    );
  });

  it("has the owner's six FAQs, word for word", () => {
    expect(FRANCHISE_OUTLET_COPY.faqs).toEqual([
      {
        q: "Can the outlet match my franchise brand's requirements?",
        a: [
          "Yes. We can review the brand's fit-out drawings and customize the cabin layout, service counter, menu-board positions and equipment provisions. Any additional costs are confirmed before manufacturing.",
        ],
      },
      {
        q: "Is brand signage included?",
        a: [
          "The standard package includes a blank illuminated fascia. Brand-specific logos, lettering and graphics are supplied separately.",
        ],
      },
      {
        q: "Can the cabin be used for non-food franchises?",
        a: [
          "Yes. The preparation area can be redesigned with display shelving, storage units or additional service counters for non-food businesses. Revised configurations are quoted separately.",
        ],
      },
      {
        q: "Are cooking equipment and extraction systems included?",
        a: [
          "No. The standard package includes the specified preparation bench, sink and equipment provisions. Cooking appliances, complete extraction systems and fuel supply equipment are supplied separately.",
          "The final installation must be designed and approved for the selected appliances and business operations.",
        ],
      },
      {
        q: "Can I install the outlet on leased land?",
        a: ["Yes, subject to the property owner's permission, suitable site conditions and any applicable local approvals."],
      },
      {
        q: "Can the franchise outlet be relocated?",
        a: [
          "The cabin is designed for possible relocation after disconnecting utilities and removing loose equipment, following an approved lifting and transportation procedure.",
        ],
      },
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableFranchiseOutletContent /g)).toHaveLength(1);
    expect(view).toContain('import { PortableFranchiseOutletContent } from "@/components/products/PortableFranchiseOutletContent";');
  });
});

describe("Portable Franchise Outlet: the owner's decisions of 2026-12-24", () => {
  const c = FRANCHISE_OUTLET_COPY;
  const html = renderToStaticMarkup(React.createElement(PortableFranchiseOutletContent));
  const note = getProductGalleryNote(SLUG)!;
  const row = (item: string) => c.fitOutRows.find((r) => r.item === item);
  const OUT_OF_VIEW = ["rolling security shutter", "menu-board rail", "delivery collection hatch", "back-of-house preparation area"];

  it("keeps the approved fixed display price, enquiry-only and out of the feed", () => {
    expect(quoteOnlyPackagePrice(SKU, false)?.basePrice).toBe(349_000);
    expect(sellPrice(349_000) - 349_000).toBe(62_820);
    expect(packagePriceInclGst(quoteOnlyPackagePrice(SKU, false)!)).toBe("₹4,11,820");
    expect({ purchasable: isPurchasable(ID), fed: feedEligible().some((x) => x.id === ID) }).toEqual({ purchasable: false, fed: false });
  });

  it("includes the wood-finish front cladding of the views in the standard package, at the same price", () => {
    expect(spec("Front Cladding")).toBe("Wood-finish WPC slatted panels on both sides of the glass frontage");
    expect(product.features).toContain("Wood-finish front cladding.");
    expect(c.packageIncludes).toContain("Wood-finish front cladding.");
    expect(c.frontCladding).toEqual([
      "Wood-finish WPC slatted cladding panels frame the glass frontage on both sides, from the floor line up to the fascia, as shown in the images.",
      "The cladding is included in the standard package price and in both fit-out configurations.",
    ]);
    expect(row("Wood-finish front cladding")).toEqual({ item: "Wood-finish front cladding", food: "Included", nonFood: "Included" });
    expect(note).toContain("The wood-finish front cladding shown is included in the standard package.");
    // Never listed as excluded or optional.
    expect([...c.notIncluded, ...c.customizationOptions].some((line) => /cladding/i.test(line))).toBe(false);
  });

  it("shows the food-franchise and non-food franchise fit-outs as alternatives on the same cabin", () => {
    expect(c.internalLayoutLead).toBe("The layout below is the food-franchise configuration supplied in the standard package.");
    expect(c.fitOutIntro).toEqual([
      "The Portable Franchise Outlet is offered in two alternative fit-out configurations on the same 20 × 10 ft cabin.",
      "The food-franchise configuration is the standard package described on this page, at the standard package price.",
      "The non-food franchise configuration, shown in the images, uses the back-of-house area for stock and storage instead of food preparation. It is priced in your written quotation.",
    ]);
    expect(c.fitOutRows).toEqual([
      { item: "Cabin, insulated walls and roof, toughened glass frontage and entrance door", food: "Included", nonFood: "Included" },
      { item: "Rolling security shutter", food: "Included", nonFood: "Included" },
      { item: "Illuminated ACP branding fascia", food: "Included", nonFood: "Included" },
      { item: "Wood-finish front cladding", food: "Included", nonFood: "Included" },
      {
        item: "8 ft service counter with POS and electrical provisions",
        food: "Included, for ordering, billing and food collection",
        nonFood: "Included, as the billing counter",
      },
      { item: "Back-of-house area, 8 × 10 ft", food: "Food preparation area", nonFood: "Stock and storage area" },
      {
        item: "Preparation bench, two-basin sink, hand-wash basin, hood and duct provisions, fuel supply provision and refrigeration points",
        food: "Included",
        nonFood: "Kept or left out, as confirmed in your written quotation",
      },
      { item: "Menu-board mounting rail and delivery collection hatch", food: "Included", nonFood: "Kept or left out, as confirmed in your written quotation" },
      { item: "Dry storage cupboard", food: "Included", nonFood: "Included" },
      {
        item: "LED lighting, wiring and distribution board, air conditioning provision and standard finishes",
        food: "Included",
        nonFood: "Included",
      },
      { item: "Display shelving", food: "Optional, quoted separately", nonFood: "Optional, quoted separately" },
    ]);
    // No approved inclusion is silently dropped: every non-food cell says included, a use, optional or that the
    // quotation confirms it; none says "not included".
    for (const r of c.fitOutRows) expect({ item: r.item, dropped: /not included|removed|excluded/i.test(r.nonFood) }).toEqual({ item: r.item, dropped: false });
    // The food column is the standard package: what it marks included is on the copy's package list.
    for (const line of ["Rolling security shutter.", "Menu-board mounting rail.", "Delivery collection hatch.", "Hand-wash basin.", "Dry storage cupboard."]) {
      expect({ line, inPackage: c.packageIncludes.includes(line) }).toEqual({ line, inPackage: true });
    }
    expect(c.customizationOptions).toContain("Display shelving.");
    // The price row: the record's figure for the food-franchise configuration, the quotation for the non-food one.
    expect(html).toContain('data-fit-out-row="Price"');
    expect(html).toContain("Standard package price: ₹4,11,820 inclusive of GST</td>");
    expect(html.split('data-fit-out-row="Price"')[1].split("</tr>")[0]).toContain("Confirmed in your written quotation");
    // The copy's own non-food FAQ agrees: revised configurations are quoted separately.
    expect(c.faqs[2].a[0]).toContain("Revised configurations are quoted separately.");
    // The section sits after "Internal Layout" and before "Customer Service Counter"; cladding after the fascia.
    expect(html.indexOf("Fit-Out Configurations")).toBeGreaterThan(html.indexOf(c.layoutNote));
    expect(html.indexOf("Fit-Out Configurations")).toBeLessThan(html.indexOf("Customer Service Counter"));
    expect(html.indexOf("Wood-Finish Front Cladding")).toBeGreaterThan(html.indexOf("Branding Fascia"));
    expect(html.indexOf("Wood-Finish Front Cladding")).toBeLessThan(html.indexOf("Standard Package Includes"));
  });

  it("places the shutter, menu-board rail, delivery hatch and back-of-house area in their configuration and says they are out of view", () => {
    expect(c.fitOutNotes).toEqual([
      "The images show the non-food configuration. The rolling security shutter, included in both configurations, is not visible in them, and nor are the food-franchise configuration's menu-board rail, delivery collection hatch and back-of-house preparation area.",
      "The display shelving, stock, computer screen, planters and fascia lettering shown in the images are not included in either configuration. Display shelving is available as an optional fit-out, quoted separately; POS systems, brand signage and stock are supplied by the franchise operator.",
    ]);
    for (const item of OUT_OF_VIEW) {
      expect({ item, inNote: note.includes(item), inSection: c.fitOutNotes[0].includes(item) }).toEqual({ item, inNote: true, inSection: true });
    }
    // Each is still in the standard package (none silently removed).
    for (const line of ["Rolling security shutter.", "Menu-board mounting rail.", "Delivery collection hatch.", "Stainless steel preparation bench."]) {
      expect(c.packageIncludes).toContain(line);
    }
    // Illustrated extras are separated from inclusions, consistently with the copy's lists.
    for (const line of ["POS machines and billing systems.", "Brand signage, logos and graphics."]) {
      expect({ line, excluded: c.notIncluded.includes(line) }).toEqual({ line, excluded: true });
    }
  });

  it("identifies the generated views as product concepts in the gallery note and alts", () => {
    expect(note.startsWith("These images are product concepts shown for illustration and do not show an actual manufactured cabin.")).toBe(true);
    for (const src of GALLERY) expect(getImageAltText(src)!.startsWith("Product concept of the ")).toBe(true);
  });

  it("uses the owner's manufacturing and dispatch sentence, and confirms transport, unloading and positioning separately by PIN code and route", () => {
    const DISPATCH =
      "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.";
    expect(c.priceAndDelivery).toContain(DISPATCH);
    // The owner's sentence is the page copy's only manufacturing or dispatch timing statement.
    const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, " ");
    expect(text.match(/[^.]*\b(dispatch\w*|lead time|ready in|within \d+)\b[^.]*\./gi)?.map((s) => s.trim())).toEqual([DISPATCH]);
    expect(text).not.toMatch(/\b\d+\s*(?:-|–|to)?\s*\d*\s*(?:working\s+)?(?:days?|weeks?)\b/i);
    const TRANSPORT = "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code, route and site conditions.";
    expect(c.priceAndDelivery).toContain(TRANSPORT);
    expect(quoteOnlyPackagePrice(SKU, false)?.quotedSeparately).toBe(TRANSPORT);
    expect(c.notIncluded).toContain("Transportation, unloading and positioning.");
    expect(`${ownSource} ${JSON.stringify(quoteOnlyPackagePrice(SKU, false))} ${getCommerce(ID)?.note}`).not.toMatch(/placement/i);
  });
});

describe("Portable Franchise Outlet: images", () => {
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

  it("uses alts matched to the pictures that identify them as product concepts, never as photos, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Product concept of the 20 × 10 ft portable franchise outlet: a charcoal fascia and canopy, wood-finish slatted cladding beside a full-width glass frontage and glass double doors, and a teal corrugated side wall",
      "Product concept of the portable franchise outlet's front in its non-food configuration: display shelving behind the glass frontage, the service counter behind the glass double doors and wood-finish cladding at each end",
      "Product concept of the portable franchise outlet's rear: a plain teal corrugated steel wall on support pads",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      // Owner, 2026-12-24: identify the generated views as product concepts (page-specific).
      expect({ src, concept: alt.startsWith("Product concept of the ") }).toEqual({ src, concept: true });
      expect({ src, photoOrLabel: /photo|concept view|reference|Illustrative|render|\bAI\b|real\b|visuali[sz]ation|generated/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      // Its hover tooltip is the alt, which survives the label filter word for word.
      expect({ src, title: visibleImageCaption(alt) }).toEqual({ src, title: alt });
      // The alts use no term another page owns either.
      expect({ src, otherTerm: /\bshop\b|retail|showroom|kiosk|\bstore\b|caf[eé]|restaurant/i.test(alt) }).toEqual({ src, otherTerm: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries one gallery note that identifies the views as product concepts and separates what is included, shown in full", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "These images are product concepts shown for illustration and do not show an actual manufactured cabin. They show the non-food configuration; the rolling security shutter, menu-board rail, delivery collection hatch and back-of-house preparation area are not visible. The wood-finish front cladding shown is included in the standard package. The display shelving and stock, computer screen, planters and fascia lettering shown are not part of the standard package.",
    );
    // Every sentence survives the label filter (it drops "not a photograph" sentences and label words).
    expect(visibleImageCaption(note)).toBe(note);
    // No label word, and not the older "Illustrative" wording productImageCaptions.test bans site-wide.
    expect(note).not.toMatch(/photo|concept views?|reference|illustrative|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    // ("site photographs" in the copy's order process is the customer's own pictures of the site.)
    expect(ownSource).not.toMatch(/visuali[sz]ation|illustrative|not (?:a |any )?photograph/i);
  });
});

describe("Portable Franchise Outlet: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and 10 mm toughened glass front",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable Franchise Outlet: related rails", () => {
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
  const withoutOutlet = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("stays off the pinned rails of the Resort Reception and Electrical Control Room pages, with no rail exclusion of its own", () => {
    // Appended last in Portable Cabins, the outlet would follow 61 and 64 in the rotation; their rows are
    // pinned (merchantRelatedRails.ts), so they stay the rows they show on main.
    for (const id of ["61", "64"]) {
      expect({ id, pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, pinned: true });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: [...PINNED_RELATED_RAILS[id]] });
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutOutlet) });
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
      if (!withoutOutlet.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutOutlet) });
    }
  });

  it("gains a place only on rails that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // On main c723117c that is the Portable Glass Office Cabin (76) alone. Pages appended to Portable Cabins on
    // other branches (ids 77–82) may sit between it and the outlet once merged and gain the tile too, so the
    // rule checked is the one that must always hold: no Merchant feed page and no pinned page.
    const gained = withoutOutlet.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    const fed = new Set(feedEligible().map((c) => c.id));
    for (const id of gained) {
      expect({ id, fed: fed.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
      expect({ id, category: getProductById(id)?.categorySlug }).toEqual({ id, category: "portable-cabins" });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
