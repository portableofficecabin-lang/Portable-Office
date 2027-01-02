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
import { DISPATCH_BUSINESS_DAYS_FEED, DISPATCH_WORKING_DAYS } from "./shippingZones";
import { sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import { QuoteOnlyPackagePriceBox } from "@/components/products/QuoteOnlyPackagePriceBox";
import {
  ContainerJuiceBarContent,
  JUICE_BAR_APPLICATIONS,
  JUICE_BAR_BENEFITS,
  JUICE_BAR_CONSTRUCTION,
  JUICE_BAR_EXCLUSIONS,
  JUICE_BAR_FAQS,
  JUICE_BAR_INCLUDED,
  JUICE_BAR_INTERIOR_LAYOUT,
  JUICE_BAR_NOT_INCLUDED,
  JUICE_BAR_OPTIONAL_EXTRA,
  JUICE_BAR_ORDER_PROCESS,
  JUICE_BAR_PRICE_BASIS,
  JUICE_BAR_TRANSPORT_NOTE,
  juiceBarGstFaq,
  juiceBarPackagePrice,
} from "@/components/products/ContainerJuiceBarContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Container Juice Bar, 10 × 10 ft (id 85, POC-CJB-1010): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the product overview, "Key Features", "Standard Interior
 *     Layout", "Construction and Material Specifications", "Technical Specifications", "Standard Package
 *     Price" with its price basis, "Included in the Price" and "Not Included in the Price", "Suitable
 *     Applications", "Benefits of a Container Juice Bar", "Order and Delivery Process" and ten FAQs;
 *   - the copy's process, which starts with an enquiry and a quotation approval: enquiry-only (kind
 *     "custom", priceConfirmed false, basePrice 0), never fed, one display-only GST-inclusive price;
 *   - the owner's views under the copy's file names, the perspective view first, then the front and the back:
 *     the revised perspective and front views of 2026-12-25 (no lettering, appliances, fruit or drinks) and
 *     the original back view; the copy's alt texts, except the front's, which names what the revised view
 *     shows (the copy's interior view is "when available" and was not supplied);
 *   - the copy's SEO keywords, word for word; the copy has no meta title or description, so they are drawn
 *     from it, with no term another page owns (no keyword cannibalisation, owner rule 2026-11-05);
 *   - the owner's corrections of 2026-12-24: the rolling shutter is an optional extra priced in the written
 *     quotation, not a standard inclusion; no production estimate (timelines are confirmed in the written
 *     quotation); the price line and the price box say what the standard package leaves out; and the process
 *     ends with "Request a Quote", the site's enquiry form;
 *   - the owner's instruction of 2026-12-25: the manufacturing step gives the approved dispatch period (7–10
 *     working days, Monday to Saturday, subject to confirmed production feasibility), read from
 *     shippingZones.ts; the delivery window stays with the written quotation; no visible image label.
 * Only the GST-inclusive price is published.
 */

const ID = "85";
const SKU = "POC-CJB-1010";
const SLUG = "container-juice-bar";
const NAME = "Container Juice Bar – 10 × 10 ft";
const TITLE = "Container Juice Bar – 10 × 10 ft | Serving Hatch & Juicer Bench";
/** The manufacturing step's text (owner, 2026-12-25): the approved dispatch period, then the owner's sentence of 2026-12-24. */
const DISPATCH_TEXT = `Dispatch is within ${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days (Monday to Saturday) of order confirmation, subject to confirmed production feasibility. Manufacturing, dispatch and delivery timelines are confirmed in your written quotation.`;

/** Perspective, front, back: the copy's own file names. */
const GALLERY = [
  "/images/products/container-juice-bar/container-juice-bar-10x10.webp",
  "/images/products/container-juice-bar/container-juice-bar-front-view.webp",
  "/images/products/container-juice-bar/container-juice-bar-back-view.webp",
];

/** The pictures, as sha-256 of the simple WebP each served copy is built from. The perspective and front views are the
 *  owner's revised PNG originals of 2026-12-25, each encoded once to WebP (quality 80); the back view is the owner's
 *  dropped file of 2026-12-24 (cabin (1)), byte for byte. The served copies keep that VP8 picture data byte for byte
 *  and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["1c527b99eb41973f", "120665eecb6414f1", "fbf45daeef84f9c5"];

const OVERVIEW =
  "Establish a modern juice and beverage business with our compact, factory-built Container Juice Bar.\n\n" +
  "Designed specifically for fresh juice, smoothies, milkshakes and fruit-based beverage businesses, this 10 × 10 ft prefabricated unit provides 100 sq. ft. of functional commercial space with dedicated preparation, washing, refrigeration and customer service areas.\n\n" +
  "The modern exterior features a wide serving hatch, a stainless steel service ledge, a separate glass entrance door and an illuminated fascia for customised business branding.\n\n" +
  "Inside, the unit includes a dedicated stainless steel blender and juicer workstation, fruit display shelving, a two-basin wash sink, a separate hand-wash basin and electrical and drainage provisions for refrigeration equipment.\n\n" +
  "Its insulated, relocatable construction makes it suitable for parks, gyms, shopping complexes, hospitals, colleges, tech parks, highway stops and tourist destinations.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ContainerJuiceBarContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Container Juice Bar (POC-CJB-1010): an enquiry-only listing", () => {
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

  it("uses the owner's H1, a title and description drawn from the copy, and the copy's overview", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(TITLE);
    expect(seo.title.startsWith(NAME)).toBe(true);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "10 × 10 ft container juice bar with a serving hatch, stainless steel juicer bench, fruit display, two-basin sink and chiller bay. ₹2,32,460 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "A 10 × 10 ft container juice bar with a serving hatch, a stainless steel juicer and blender workstation, a two-basin wash sink and a refrigeration bay. Supplied on enquiry.",
    );
  });

  it("targets the copy's juice bar keywords only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's "SEO Keywords", word for word and in order.
    expect(keywords).toEqual([
      "container juice bar",
      "portable juice bar",
      "juice bar cabin",
      "juice centre cabin",
      "prefab juice bar",
      "10 x 10 ft juice bar",
      "portable juice counter",
      "readymade juice bar",
      "portable fruit juice stall",
      "juice bar container price India",
      "prefabricated juice bar manufacturer India",
    ]);
    // Terms other pages own: the shop and kiosk cabins (48), the container cafe and restaurant (47), the coffee
    // shop, restaurant, cloud kitchen, rooftop cafe, mini supermarket, franchise outlet, flower shop and ATM pages,
    // the bakery (72), the ticket counter (70), the canteen and dining hall (52), the retail showroom (65) and
    // the broad portable / porta cabin and office terms.
    const OTHER =
      /kiosk|\bshop\b|showroom|retail|caf[eé]|restaurant|kitchen|coffee|bakery|cake|ticket|billing|canteen|dining|mess\b|supermarket|grocery|franchise|flower|\batm\b|portable cabin|porta cabin|office/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /\bjuice\b/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    const OWN = /\bjuice\b|smoothie|milkshake/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("keeps the delivery window with the quotation (buy box and key-spec strip), and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your quotation");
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
    // The key-spec strip names no working-day window: transportation is confirmed according to the delivery location.
    const chipsHtml = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce: c }));
    expect(chipsHtml).toContain("Confirmed in your quotation");
    expect(chipsHtml).not.toMatch(/working days?/i);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Fresh juice, smoothie, milkshake and sugarcane juice businesses at gyms, parks, colleges, hospitals, tech parks, highway premises and tourist destinations",
    );
    // A small load: the copy's own row.
    expect(spec("Transportation")).toBe("Single light truck with suitable deck size");
  });

  it("states no certification, warranty, lifespan, free delivery or licence, names no other business or dispatch place, and gives no time but the approved dispatch period", () => {
    const c = getCommerce(ID)!;
    const records = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, deliveryDays: c.deliveryDays, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
    ].join(" ");
    const own = `${records} ${ownSource}`;
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory/i);
    // The copy's FSSAI answer claims nothing: the licence stays the operator's responsibility.
    expect(JUICE_BAR_FAQS.find((f) => /FSSAI/.test(f.q))?.a.startsWith("No.")).toBe(true);
    // Owner, 2026-12-25: the only time is the approved dispatch period in the manufacturing step, read from
    // shippingZones.ts (the fed cabins' value, counted Monday to Saturday) and subject to confirmed production
    // feasibility. The copy's production estimate is not used anywhere.
    expect({ dispatch: DISPATCH_WORKING_DAYS, days: DISPATCH_BUSINESS_DAYS_FEED }).toEqual({
      dispatch: { min: 7, max: 10 },
      days: "Monday-Saturday",
    });
    const html = renderToStaticMarkup(React.createElement(ContainerJuiceBarContent));
    const NO_TIME = /working days?|\b\d+\s?(?:[–-]\s?\d+\s?)?(?:days?|weeks?|months?)\b|production period/i;
    const DISPATCH_SOURCE_LINE = "const DISPATCH = `${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days`;";
    expect(ownSource).toContain(DISPATCH_SOURCE_LINE);
    const without = (s: string) => s.split(DISPATCH_TEXT).join("").split(DISPATCH_SOURCE_LINE).join("");
    expect(without(own)).not.toMatch(NO_TIME);
    expect(without(html)).not.toMatch(NO_TIME);
    expect(html).toContain(DISPATCH_TEXT);
    expect(own).not.toMatch(/15\s?[–-]\s?20/);
    expect(JUICE_BAR_ORDER_PROCESS[3]).toEqual({ step: "Factory manufacturing:", text: DISPATCH_TEXT });
  });
});

describe("Container Juice Bar: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹2,32,460", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(197_000);
    expect(sellPrice(price.basePrice)).toBe(232_460);
    expect(packagePriceInclGst(price)).toBe("₹2,32,460");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹2,32,460 including 18% GST");
  });

  it("states the price basis, what the standard package leaves out and what is confirmed for the delivery location", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.covers).toBe("Price basis: Ex-works, standard configuration.");
    expect(price.covers).toBe(JUICE_BAR_PRICE_BASIS);
    // What the standard package leaves out (owner, 2026-12-24), then the copy's transport sentence, word for word.
    expect(JUICE_BAR_EXCLUSIONS).toBe(
      "The standard package price does not include juicers, blenders, refrigeration equipment, fruit, drinks or brand signage. The illuminated fascia is included without brand lettering or graphics.",
    );
    expect(JUICE_BAR_TRANSPORT_NOTE).toBe(
      "Transportation and unloading charges will be confirmed separately according to the delivery location.",
    );
    expect(price.quotedSeparately).toBe(`${JUICE_BAR_EXCLUSIONS} ${JUICE_BAR_TRANSPORT_NOTE}`);
    // The price box beside the gallery shows them, under its one figure.
    const box = renderToStaticMarkup(React.createElement(QuoteOnlyPackagePriceBox, { packagePrice: price, sku: SKU }));
    expect(box).toContain(JUICE_BAR_EXCLUSIONS);
    expect(box.match(/₹[\d,]+/g)).toEqual(["₹2,32,460"]);
    expect(box.indexOf(JUICE_BAR_EXCLUSIONS)).toBeGreaterThan(box.indexOf("₹2,32,460"));
    expect(packagePriceNote(price)).toBe(`${price.covers} ${price.quotedSeparately}`);
    // The copy's pre-GST and GST rows stay off the page, as on every other enquiry-only page.
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the juice bar is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's price line and GST answer read the price box's own record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(view).toContain("const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);");
    // The page renders the component with no props: the one render-line form the page-branch auto-updater
    // accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES).
    expect(view).toContain('{slug === "container-juice-bar" && <div className="mt-16"><ContainerJuiceBarContent /></div>}');
    // The component makes the price box's call itself (no offer product stands in for this page), so the
    // figures are the same record.
    expect(offerProductIdFor(ID)).toBe(ID);
    expect(juiceBarPackagePrice()).toEqual(quoteOnlyPackagePrice(getCommerce(ID)!.sku, isPurchasable(ID)));
    expect(juiceBarPackagePrice()).toEqual(price);
    expect(ownSource).toContain("quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null");
    expect(ownSource.match(/quoteOnlyPackagePrice\(/g)).toHaveLength(1);
    expect(ownSource.match(/isPurchasable\(/g)).toHaveLength(1);
    // The component types no figure: the one it shows is that record.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|\d+\s?%/i);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|basePrice/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
    const html = renderToStaticMarkup(React.createElement(ContainerJuiceBarContent));
    expect(html).toContain('<strong class="font-semibold text-foreground">Total price including GST: ₹2,32,460</strong>');
    expect(html).toContain("Yes. The standard package price of ₹2,32,460 includes 18% GST.");
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹2,32,460", "₹2,32,460"]);
    expect(html).toContain(JUICE_BAR_PRICE_BASIS);
    expect(html).toContain(JUICE_BAR_TRANSPORT_NOTE);
    // What the package leaves out follows the price line directly, before the price basis.
    expect(html).toContain(`<p data-package-exclusions="container-juice-bar">${JUICE_BAR_EXCLUSIONS}</p>`);
    expect(html.indexOf(JUICE_BAR_EXCLUSIONS)).toBeGreaterThan(html.indexOf("Total price including GST: ₹2,32,460"));
    expect(html.indexOf(JUICE_BAR_PRICE_BASIS)).toBeGreaterThan(html.indexOf(JUICE_BAR_EXCLUSIONS));
    // Without a record (for example once the juice bar is sold online) the figure is left out, never stale.
    const bare = renderToStaticMarkup(React.createElement(ContainerJuiceBarContent, { packagePrice: null }));
    expect(bare).not.toContain("₹");
    expect(bare).not.toContain("Total price including GST");
    expect(bare).toContain("Yes. The standard package price includes 18% GST.");
    expect(bare).toContain(JUICE_BAR_EXCLUSIONS);
    expect(juiceBarGstFaq(null)).toEqual({ q: "Is the price inclusive of GST?", a: "Yes. The standard package price includes 18% GST." });
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be the stored or published price or the
    // GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["197_000", "197000", "2,32,460", "232460", "232_460", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "ContainerJuiceBarContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-CJB-1010"')[0].split("Container Juice Bar, 10 × 10 ft (id 85)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "85", sku: "POC-CJB-1010"')[0].split("CONTAINER JUICE BAR")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "85",')[0].split("CONTAINER JUICE BAR")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"85": {')[0].split("Container Juice Bar, 10 × 10 ft (id 85)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"container-juice-bar-10x10.webp"')[0].split("Container Juice Bar, 10 × 10 ft (id 85")[1] ?? "",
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

describe("Container Juice Bar: the owner's copy", () => {
  it("has the copy's key features and technical specifications, word for word and in order, with the rolling shutter as an optional extra", () => {
    expect(product.features).toEqual([
      "Compact 10 × 10 ft prefabricated structure.",
      "Modern corrugated steel exterior.",
      "Insulated walls and roofing.",
      "Dedicated customer serving hatch.",
      "Stainless steel serving ledge.",
      "Separate glass entrance door.",
      "Customisable illuminated signage fascia.",
      "Stainless steel juicer and blender workstation.",
      "Four dedicated 16 A bench sockets.",
      "Three-tier fruit display arrangement.",
      "Two-basin stainless steel washing sink.",
      "Separate hand-wash basin.",
      "Dedicated refrigeration bay.",
      "Anti-skid tiled flooring with drainage.",
      "Integrated electrical and plumbing provisions.",
      "Relocatable construction.",
    ]);
    expect(product.specifications).toEqual([
      { label: "External Dimensions", value: "10 × 10 ft" },
      { label: "Total Floor Area", value: "100 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Frame", value: "Mild steel, primed and painted" },
      { label: "Wall Insulation", value: "50 mm sandwich panels" },
      { label: "Roof Insulation", value: "50 mm sandwich panels" },
      { label: "Front Glazing", value: "10 mm toughened glass" },
      { label: "Entrance", value: "Glass door with closer" },
      { label: "Serving Hatch", value: "4 × 2 ft" },
      { label: "Rolling Shutter", value: "Optional extra, priced in your written quotation" },
      { label: "Signage Fascia", value: "2 ft illuminated ACP band" },
      { label: "Service Counter", value: "6 ft with POS provision" },
      { label: "Preparation Bench", value: "5 ft stainless steel" },
      { label: "Heavy-Duty Sockets", value: "Four 16 A sockets at workstation" },
      { label: "Fruit Display", value: "Three-tier SS display trays" },
      { label: "Washing Sink", value: "Two-basin SS sink with drain-board" },
      { label: "Hand-Wash Basin", value: "One separate basin" },
      { label: "Refrigeration Bay", value: "4 ft with socket and drainage" },
      { label: "Floor Base", value: "18 mm cement board" },
      { label: "Flooring", value: "Anti-skid ceramic tile" },
      { label: "Floor Drainage", value: "Sloped flooring with strained trap" },
      { label: "Wet-Area Lining", value: "Stainless steel up to 4 ft" },
      { label: "Electrical Power Points", value: "Eight" },
      { label: "Lighting", value: "LED panels and daylight-tone lamps" },
      { label: "Electrical Protection", value: "DB with MCBs and earth leakage protection" },
      { label: "AC Provision", value: "One 1-ton split AC" },
      { label: "Ventilation", value: "Two louvres and exhaust fan point" },
      { label: "Approximate Weight", value: "1.7 tonnes" },
      { label: "Foundation", value: "Concrete support pads or level plinth" },
      { label: "Transportation", value: "Single light truck with suitable deck size" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("10 × 10 ft");
  });

  it("keeps the owner's sections below the specifications in order, and ends the process with Request a Quote, the site's enquiry form", () => {
    const html = renderToStaticMarkup(React.createElement(ContainerJuiceBarContent));
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Standard Interior Layout",
      "Construction and Material Specifications",
      "Standard Package Price",
      "Suitable Applications",
      "Benefits of a Container Juice Bar",
      "Order and Delivery Process",
      "Frequently Asked Questions",
    ]);
    const h3 = [...html.matchAll(/<h3 class="font-display[^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]);
    expect(h3).toEqual([
      ...JUICE_BAR_CONSTRUCTION.map((b) => b.part),
      "Included in the Price",
      "Not Included in the Price",
      ...JUICE_BAR_BENEFITS.map((b) => b.title),
    ]);
    // The interior layout table: one row per area, each a row header and its configuration.
    expect(html.match(/data-interior-layout-row=/g)).toHaveLength(JUICE_BAR_INTERIOR_LAYOUT.length);
    // Owner, 2026-12-24: "Request a Quote" through the site's existing enquiry form (/contact), the link the other
    // enquiry-only pages use, at the end of the process. The buy box keeps WhatsApp Us and Call Us.
    expect(content.match(/href=/g)).toHaveLength(1);
    const links = [...html.matchAll(/<a ([^>]*)>([\s\S]*?)<\/a>/g)];
    expect(links).toHaveLength(1);
    expect(links[0][1]).toContain('href="/contact"');
    expect(links[0][1]).toContain('aria-label="Request a Quote for the Container Juice Bar"');
    expect(links[0][1]).toContain('data-site-quote="container-juice-bar"');
    expect(links[0][2]).toMatch(/^Request a Quote </);
    const quoteAt = html.indexOf(">Request a Quote ");
    expect(quoteAt).toBeGreaterThan(html.indexOf('id="order-and-delivery-process-heading"'));
    expect(quoteAt).toBeLessThan(html.indexOf('id="container-juice-bar-faq-heading"'));
    expect(existsSync(join(process.cwd(), "app/(site)/contact/page.tsx"))).toBe(true);
    const actions = read("src/components/products/ProductActions.tsx");
    expect(actions).toContain("WhatsApp Us");
    expect(actions).toContain("Call Us");
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|EnquiryModal/);
    // Every FAQ answer is in the server HTML (the accordion force-mounts its content).
    for (const faq of [...JUICE_BAR_FAQS, juiceBarGstFaq(juiceBarPackagePrice())]) {
      expect({ q: faq.q, inHtml: html.includes(faq.a.replace(/'/g, "&#x27;")) }).toEqual({ q: faq.q, inHtml: true });
    }
  });

  it("has the copy's interior layout and construction specifications, word for word", () => {
    expect(JUICE_BAR_INTERIOR_LAYOUT).toEqual([
      { area: "Total floor area", configuration: "100 sq. ft." },
      { area: "Entrance door", configuration: "3 ft clear opening" },
      { area: "Serving hatch", configuration: "4 × 2 ft" },
      { area: "Serving counter", configuration: "6 ft long" },
      { area: "Blender and juicer bench", configuration: "5 ft stainless steel workstation" },
      { area: "Equipment sockets", configuration: "Four 16 A sockets" },
      { area: "Fruit display", configuration: "Three-tier stainless steel trays" },
      { area: "Washing station", configuration: "Two-basin stainless steel sink with drain-board" },
      { area: "Hand-wash station", configuration: "Separate hand-wash basin" },
      { area: "Chiller bay", configuration: "4 ft" },
      { area: "Storage shelf", configuration: "3 ft" },
      { area: "Menu-board rail", configuration: "6 ft" },
      { area: "Billing station", configuration: "POS socket and cash drawer provision" },
      { area: "Wet floor", configuration: "Anti-skid ceramic tiles with floor trap" },
    ]);
    expect(JUICE_BAR_CONSTRUCTION.map((b) => [b.part, b.points.length])).toEqual([
      ["Structural Framework", 5],
      ["Walls and Roofing", 5],
      ["Front Elevation", 7],
      ["Serving Counter", 6],
      ["Juice Preparation Workstation", 5],
      ["Fruit Display", 4],
      ["Washing and Plumbing", 7],
      ["Flooring and Wet-Area Finish", 6],
      ["Electrical System", 9],
      ["Ventilation and Refrigeration", 5],
    ]);
    expect(JUICE_BAR_CONSTRUCTION.find((b) => b.part === "Front Elevation")?.points).toEqual([
      "10 mm toughened glass.",
      "Powder-coated aluminium glazing frames.",
      "Separate glass entrance door with closer.",
      "Dedicated customer serving hatch.",
      "External serving shelf.",
      "Optional lockable rolling shutter, priced in your written quotation.",
      "2 ft high illuminated aluminium composite signage fascia.",
    ]);
    expect(JUICE_BAR_CONSTRUCTION.find((b) => b.part === "Flooring and Wet-Area Finish")?.points).toEqual([
      "18 mm cement board over steel floor joists.",
      "Anti-skid ceramic tile flooring.",
      "Floor slope of 1:100 towards the floor trap.",
      "Pulp strainer for fruit debris and waste.",
      "Stainless steel wall lining up to 4 ft in wet preparation areas.",
      "Washable laminate finish above the stainless steel lining.",
    ]);
    expect(JUICE_BAR_CONSTRUCTION.find((b) => b.part === "Electrical System")?.points).toEqual([
      "Concealed electrical wiring.",
      "Two LED panel lights.",
      "One daylight-tone display lamp.",
      "Eight electrical power points.",
      "Four 16 A sockets at the equipment bench.",
      "One dedicated 16 A refrigeration socket.",
      "Distribution board with MCBs and earth leakage protection.",
      "Dedicated menu-board power provision.",
      "Provision for one 1-ton split AC.",
    ]);
  });

  it("has the copy's package lists, applications, benefits and process, word for word, with the rolling shutter as an optional extra", () => {
    // The copy's 21 inclusions less the rolling shutter: an optional extra until production confirms it (owner, 2026-12-24).
    expect(JUICE_BAR_INCLUDED).toHaveLength(20);
    expect(JUICE_BAR_INCLUDED[0]).toBe("Complete prefabricated steel structure.");
    expect(JUICE_BAR_INCLUDED[4]).toBe("Customer serving hatch and shelf.");
    expect(JUICE_BAR_INCLUDED[5]).toBe("Illuminated signage fascia.");
    expect(JUICE_BAR_INCLUDED[19]).toBe("Exterior and interior finishing.");
    expect(JUICE_BAR_OPTIONAL_EXTRA).toBe("Optional extra: a lockable rolling shutter can be added and is priced in your written quotation.");
    // Every mention of the shutter says it is optional and priced in the quotation.
    const shutterLines = [
      ...JUICE_BAR_CONSTRUCTION.flatMap((b) => b.points),
      ...JUICE_BAR_INCLUDED,
      ...JUICE_BAR_NOT_INCLUDED,
      JUICE_BAR_OPTIONAL_EXTRA,
      ...JUICE_BAR_FAQS.map((f) => `${f.q} ${f.a}`),
      ...product.features,
      ...product.specifications.map((s) => `${s.label}: ${s.value}`),
    ].filter((line) => /shutter/i.test(line));
    expect(shutterLines).toEqual([
      "Optional lockable rolling shutter, priced in your written quotation.",
      "Optional extra: a lockable rolling shutter can be added and is priced in your written quotation.",
      "Rolling Shutter: Optional extra, priced in your written quotation",
    ]);
    const elsewhere = JSON.stringify({
      d: product.description,
      s: product.shortDescription,
      seo: getProductSEO(ID, product.name),
      note: getCommerce(ID)!.note,
      gallery: getProductGalleryNote(SLUG),
      price: quoteOnlyPackagePrice(SKU, false),
    });
    expect(elsewhere).not.toMatch(/shutter/i);
    const html = renderToStaticMarkup(React.createElement(ContainerJuiceBarContent));
    expect(html).toContain(`<p class="mt-4 text-muted-foreground" data-optional-extra="container-juice-bar">${JUICE_BAR_OPTIONAL_EXTRA}</p>`);
    expect(JUICE_BAR_NOT_INCLUDED).toEqual([
      "Commercial juicers.",
      "Blenders and mixers.",
      "Sugarcane crushing machines.",
      "Refrigerators and display chillers.",
      "Ice machines and freezers.",
      "Air-conditioning unit.",
      "POS machine and computer.",
      "Fruits, beverages and consumable stock.",
      "Furniture and customer seating.",
      "Brand lettering and graphics.",
      "Civil foundation work.",
      "External utility connections.",
      "Transportation, unloading and placement.",
    ]);
    expect(JUICE_BAR_APPLICATIONS).toHaveLength(13);
    expect(JUICE_BAR_APPLICATIONS[0]).toBe("Fresh fruit juice businesses.");
    expect(JUICE_BAR_APPLICATIONS[12]).toBe("Tourist destinations and beachside businesses.");
    expect(JUICE_BAR_BENEFITS.map((b) => b.title)).toEqual([
      "Compact Commercial Footprint",
      "Walk-Up Customer Service",
      "Easy Cleaning and Maintenance",
      "Equipment-Ready Construction",
      "Customisable Branding",
      "Relocatable Design",
    ]);
    expect(JUICE_BAR_ORDER_PROCESS.map((s) => s.step)).toEqual([
      "Submit your enquiry:",
      "Layout and quotation approval:",
      "Site preparation:",
      "Factory manufacturing:",
      "Transportation and placement:",
      "Handover:",
    ]);
  });

  it("has the owner's ten FAQs, word for word, the tenth with the price box's figure", () => {
    expect(JUICE_BAR_FAQS.map((f) => f.q)).toEqual([
      "Are juicers and blenders included in the price?",
      "Why are four 16 A sockets provided?",
      "Can customers order without entering the unit?",
      "Can a sugarcane juice machine be installed?",
      "Is refrigeration equipment included?",
      "Can I sell milkshakes and smoothies?",
      "Does the unit include an FSSAI licence?",
      "Is air conditioning included?",
      "Can the Juice Bar be relocated later?",
    ]);
    expect(JUICE_BAR_FAQS[6].a).toBe(
      "No. The cabin includes features intended to support hygienic beverage preparation. Applicable registrations, licences and local authority approvals remain the operator's responsibility.",
    );
    expect(juiceBarGstFaq(juiceBarPackagePrice())).toEqual({
      q: "Is the price inclusive of GST?",
      a: "Yes. The standard package price of ₹2,32,460 includes 18% GST.",
    });
  });

  it("is rendered on this product's page only, in lines the page-branch auto-updater accepts", () => {
    expect(view.match(/<ContainerJuiceBarContent /g)).toHaveLength(1);
    expect(view).toContain('import { ContainerJuiceBarContent } from "@/components/products/ContainerJuiceBarContent";');
    // The same patterns as scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES (import, one-line comment, render line).
    const lines = view.split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes("<ContainerJuiceBarContent />"));
    expect(lines[i]).toMatch(/^\s*\{(?:cs === "[a-z0-9-]+" && )?slug === "[a-z0-9-]+" && <div className="[a-z0-9 -]+"><[A-Z][A-Za-z0-9]*Content \/><\/div>\}$/);
    expect(lines[i - 1]).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    expect(lines.find((l) => l.includes("import { ContainerJuiceBarContent }"))).toMatch(
      /^import \{ [A-Z][A-Za-z0-9]*Content \} from "@\/components\/products\/[A-Z][A-Za-z0-9]*Content";$/,
    );
  });
});

describe("Container Juice Bar: images", () => {
  it("shows the owner's three views, perspective first, whole in the gallery's 4:3 frame", () => {
    expect(product.images).toEqual(GALLERY);
    // The views are 16:9: "contain" shows them whole instead of trimming the unit's ends.
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's views with their picture data unchanged, plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const raw = readFileSync(file);
      const bytes = raw.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      // VP8X canvas: 1672 × 941, the owner's 16:9 size.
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

  it("uses the copy's alt texts (the front's names the revised view), never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "10 × 10 ft container juice bar with yellow corrugated steel panels, charcoal frame, serving hatch and glass entrance",
      "Front view of a container juice bar with open serving hatch, stainless steel serving counter, two-basin sink and empty refrigeration bay",
      "Rear view of a 10 ft container juice bar with yellow corrugated panels and charcoal-grey structural frame",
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
      "The refrigeration bay is supplied empty. Refrigeration equipment and civil foundation work, such as the concrete support blocks shown, are not part of the standard package.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
    // Each item the note leaves out is one the copy lists under "Not Included in the Price". The revised views
    // (owner, 2026-12-25) show none of the equipment, stock or lettering the old note named. The rolling shutter,
    // not in view, is an optional extra (owner, 2026-12-24), so the note leaves it out.
    expect(note).not.toMatch(/juicer|blender|chiller|fruit|drink|signage|lettering/i);
    for (const item of ["Refrigerators and display chillers.", "Civil foundation work."]) {
      expect({ item, excluded: JUICE_BAR_NOT_INCLUDED.includes(item) }).toEqual({ item, excluded: true });
    }
    expect(note).not.toMatch(/shutter/i);
  });
});

describe("Container Juice Bar: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "10 × 10 ft (100 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and a corrugated steel exterior",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Container Juice Bar: related rails", () => {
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
  const withoutJuiceBar = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("leaves every pinned rail and every Merchant feed product's rail as it was, with no rail exclusion of its own", () => {
    for (const id of Object.keys(PINNED_RELATED_RAILS)) {
      if (!withoutJuiceBar.some((p) => p.id === id)) continue;
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutJuiceBar) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    for (const c of fed) {
      if (!withoutJuiceBar.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutJuiceBar) });
    }
    expect(Object.values(PINNED_RELATED_RAILS).some((ids) => ids.includes(ID))).toBe(false);
    expect(Object.values(RELATED_RAIL_EXCLUSIONS).some((ids) => ids.includes(ID))).toBe(false);
    expect(relatedRailExclusionsFor(ID)).toEqual([]);
  });

  it("gains a place only on rails of pages that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // Which pages gain the tile depends on which other new pages (each appended after id 76 on its own
    // branch) merged first, so the rule is asserted, not a fixed list of pages.
    const fedIds = new Set(feedEligible().map((c) => c.id));
    const gained = withoutJuiceBar.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    for (const id of gained) {
      expect({ id, fed: fedIds.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
