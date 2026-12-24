import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { categories, getProductById, getProductDetailPath, products } from "./products";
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
import { portableCabinRangeModels } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS, resolveCategoryLanding } from "./categoryLandings";
import { ENQUIRY_CARD_PRICE_NOTE, enquiryCardPrice, enquiryCardPriceNote } from "./enquiryCardPrices";
import { gstAmount, sellPrice } from "@/lib/pricing/gst";
import { categoryServiceLinks } from "@/lib/site-navigation";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import { QuoteOnlyPackagePriceBox } from "@/components/products/QuoteOnlyPackagePriceBox";
import {
  ContainerHotelSuiteContent,
  HOTEL_SUITE_APPLICATIONS,
  HOTEL_SUITE_BENEFITS,
  HOTEL_SUITE_CONSTRUCTION,
  HOTEL_SUITE_FAQS,
  HOTEL_SUITE_INCLUDED,
  HOTEL_SUITE_LAYOUT,
  HOTEL_SUITE_LAYOUT_NOTE,
  HOTEL_SUITE_NOT_INCLUDED,
  HOTEL_SUITE_ORDER_PROCESS,
  HOTEL_SUITE_PRICE_BASIS,
  HOTEL_SUITE_PRICE_TABLE_ITEM,
  HOTEL_SUITE_ROOMS,
  HOTEL_SUITE_TRANSPORT_NOTE,
  hotelSuitePackagePrice,
} from "@/components/products/ContainerHotelSuiteContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Container Hotel Suite – 40 × 12 ft (id 87, POC-CHS-4012): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the "Product Overview", "Key Features", "Proposed Interior
 *     Layout" with its note, the seven room and deck sections, "Construction and Material Specifications", the
 *     "Technical Specifications" table, the "Standard Package Price" table with its price basis, "Included in
 *     the Price" and "Not Included in the Price", "Suitable Applications", "Benefits of a Container Hotel
 *     Suite", "Order and Delivery Process", eleven FAQs, the "SEO Image File Names and Alt Text" and the "SEO
 *     Keywords"; except that the owner (2026-12-24) replaced the manufacturing step's "15–20 working days" estimate
 *     with the standard sentence "Manufacturing and dispatch schedules will be confirmed in your written quotation,
 *     based on the approved specifications and production availability.";
 *   - the copy's "Order and Delivery Process": an enquiry, then a quotation confirming the layout, finishes,
 *     package price and transportation: enquiry-only (kind "custom", priceConfirmed false, basePrice 0), never
 *     fed, with one display-only standard package price, which the copy shows with its GST breakdown;
 *     transportation for the over-width unit is confirmed separately for the delivery route;
 *   - owner, 2026-12-24 ("Prefab Homes"): filed under Prefab Homes, beside the Prefab Farm Stay Cottage and the
 *     portable houses, with a line under Prefab Homes in the Products menu like theirs;
 *   - the owner's four views, in the copy's order and under its file names, matching AI-generated originals;
 *   - no meta title or description in the copy: they are drawn from it, with no term another page owns (no
 *     keyword cannibalisation, owner rule 2026-11-05).
 */

const ID = "87";
const SKU = "POC-CHS-4012";
const SLUG = "container-hotel-suite";
const NAME = "Container Hotel Suite – 40 × 12 ft";
const TITLE = "Container Hotel Suite – 40 × 12 ft | Ensuite, Lounge and Deck";
const PREFAB_HOMES = "prefab-homes";

/** Perspective (front three-quarter), front, back, interior: the copy's order and file names. */
const GALLERY = [
  "/images/products/container-hotel-suite/container-hotel-suite-40x12.webp",
  "/images/products/container-hotel-suite/container-hotel-suite-front-view.webp",
  "/images/products/container-hotel-suite/container-hotel-suite-back-view.webp",
  "/images/products/container-hotel-suite/container-hotel-suite-interior.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (1), (4) and (3) as dropped). The served copies keep their VP8
 *  picture data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["e88c917b9e6efbdf", "15fb6fb67c123ad9", "b59b146bf639bc88", "0159ec11910d990a"];

const OVERVIEW =
  "Create an elegant boutique hospitality experience with our factory-built Container Hotel Suite.\n\n" +
  "Designed for hotel operators, resorts, hospitality developers and accommodation businesses, this 40 × 12 ft prefabricated suite provides 480 sq. ft. of enclosed accommodation with a proposed 80 sq. ft. private outdoor deck.\n\n" +
  "The contemporary exterior combines taupe corrugated steel panels, charcoal-grey structural framing, decorative teak-finish cladding, panoramic glazing and warm architectural lighting.\n\n" +
  "Inside, the suite features a king-size bedroom, a separate furnished lounge, an ensuite shower room, a dressing area, built-in storage, a mini-bar provision and a private outdoor seating deck.\n\n" +
  "The insulated construction, timber-finish flooring, premium interior finishes and hotel-oriented facilities create a comfortable accommodation space that can be installed at suitable commercial and hospitality locations.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ContainerHotelSuiteContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Container Hotel Suite (POC-CHS-4012): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed under Prefab Homes", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug, categoryName: product.category }).toEqual({
      sku: SKU,
      name: NAME,
      category: PREFAB_HOMES,
      categoryName: "Prefab Homes",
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
    // Catalogue card (owner, 2026-12-24: show the approved GST-inclusive price on applicable catalogue listings). The
    // generic rule in enquiryCardPrices.ts (catalogue card prices session) reads this page's own price record, so this
    // listing adds nothing there. Until that rule is on main the card has no figure ("Request a quote"); once it is,
    // the card shows this record's GST-inclusive figure and nothing else, and it is still not a buy path.
    const card = enquiryCardPrice(ID);
    expect({ card, known: card === undefined || card === "₹9,38,100" }).toEqual({ card, known: true });
    if (card !== undefined) expect(enquiryCardPriceNote(ID)).toBe(ENQUIRY_CARD_PRICE_NOTE);
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
  });

  it('shows "Available to Order" as the availability pill every product shows', () => {
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
    expect(getCommerce(ID)!.inStock).toBe(true);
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
      "40 × 12 ft container hotel suite with a king-size bedroom, separate lounge, ensuite shower room and private deck. ₹9,38,100 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "A 40 × 12 ft container hotel suite with a king-size bedroom, a separate lounge, an ensuite shower room, a dressing area and a private outdoor deck. Supplied on enquiry.",
    );
    expect(product.shortDescription).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });

  it("targets the copy's hotel suite terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "container hotel suite",
      "container hotel room",
      "portable hotel room",
      "prefab hotel room",
      "container hotel room 40 x 12 ft",
      "boutique hotel room unit",
      "prefab hotel suite",
      "glamping suite container",
      "hotel room module India",
      "container hotel price India",
      "prefabricated hotel suite manufacturer India",
    ]);
    // Terms other pages own: luxury and premium (the VIP Container Office and the Luxury Prefab Villa), villa,
    // the Prefab Farm Stay Cottage (cottage, farm stay, homestay, guest room), the Portable Studio, 1BHK and
    // Courtyard houses, the Resort Reception Cabin, the Prefab Laundry Room Cabin, the container office and
    // shop pages, and the broad portable / porta cabin, home and house terms.
    const OTHER =
      /luxury|premium|villa|cottage|farm\s?stay|homestay|guest room|studio|\b1\s?bhk\b|courtyard|sit-out|resort reception|reception cabin|laundry|office|\bshop\b|kiosk|caf[eé]|portable cabin|porta cabin|\bhome\b|\bhouse\b/i;
    const OWN = /hotel|glamping/i;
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

  it("makes no fixed manufacturing, dispatch or delivery promise, and withholds the sheet-steel grade row", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 12 ft (480 sq ft)");
    expect(c.material).toBe("Mild-steel frame with 50 mm PUF insulated sandwich panels");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Prefab Homes");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    // No time window anywhere: the owner (2026-12-24) replaced the copy's "15–20 working days" manufacturing estimate with
    // the standard sentence that manufacturing and dispatch schedules are confirmed in the written quotation.
    const chipsHtml = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce: c }));
    expect(chipsHtml).toContain("Confirmed in your written quotation");
    const WINDOW = /working days?|\b\d+\s*(?:[–-]\s*\d+\s*)?(?:days?|weeks?|months?)\b|15–20|lead time|ready to (?:ship|dispatch)|same[- ]day/i;
    expect(chipsHtml).not.toMatch(WINDOW);
    expect(ownSource).not.toMatch(WINDOW);
    expect(
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features, seo: getProductSEO(ID, product.name), note: c.note, price: quoteOnlyPackagePrice(SKU, false) }),
    ).not.toMatch(WINDOW);
    expect(renderToStaticMarkup(React.createElement(ContainerHotelSuiteContent))).not.toMatch(WINDOW);
    expect(HOTEL_SUITE_ORDER_PROCESS[3]).toEqual({
      step: "Factory manufacturing:",
      text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
    });
    // The only manufacturing or dispatch schedule wording on the page is that sentence.
    expect(ownSource.match(/schedules?/gi)).toEqual(["schedules"]);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Boutique hotels, hill, lakeside and beachside resorts, wildlife and nature resorts, glamping developments, holiday rental properties and multi-unit hotel projects",
    );
    // An over-width load whose freight is confirmed per route: the copy's own row, transport sentence and list.
    expect(spec("Transportation")).toBe("Over-width flatbed trailer, subject to route confirmation");
    expect(HOTEL_SUITE_NOT_INCLUDED).toContain("Transportation, unloading and crane placement.");
  });

  it("states no certification, warranty, lifespan, free delivery or same-day promise, and names no dispatch place", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|nationwide/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day|in stock|ready to (ship|dispatch)/i);
    // No dispatch location (owner decision T8, 2026-12-24: pending) and no other place. The overview's own "our
    // factory-built Container Hotel Suite" says how it is made, not where.
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory(?!-built)/i);
  });
});

describe("Container Hotel Suite: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("is the copy's ₹7,95,000 + ₹1,43,100 GST = ₹9,38,100 including GST, from the site's one GST arithmetic", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(795_000);
    expect(gstAmount(price.basePrice)).toBe(143_100);
    expect(sellPrice(price.basePrice)).toBe(938_100);
    expect(packagePriceInclGst(price)).toBe("₹9,38,100");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹9,38,100 including 18% GST");
    expect(packagePriceGstBreakdown(price)).toBe("₹7,95,000 base price + ₹1,43,100 GST (18%)");
  });

  it("shows the copy's GST breakdown in the price box, with its price basis and transport sentence", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.gstBreakdown).toBe(true);
    expect(price.covers).toBe("Price basis: Ex-works, standard configuration.");
    expect(price.quotedSeparately).toBe(
      "Transportation charges for the 40 × 12 ft over-width unit will be confirmed separately with the transporter according to the delivery route.",
    );
    expect(packagePriceNote(price)).toBe(
      "Price basis: Ex-works, standard configuration. Transportation charges for the 40 × 12 ft over-width unit will be confirmed separately with the transporter according to the delivery route.",
    );
    const box = renderToStaticMarkup(React.createElement(QuoteOnlyPackagePriceBox, { packagePrice: price, sku: SKU }));
    expect(box).toContain(">Standard package price<");
    expect(box).toContain(">₹9,38,100<");
    expect(box).toContain(">incl. GST<");
    expect(box).toContain(">₹7,95,000 base price + ₹1,43,100 GST (18%)<");
    expect(box.match(/₹[\d,]+/g)).toEqual(["₹9,38,100", "₹7,95,000", "₹1,43,100"]);
    expect(box).not.toMatch(/button|href=/i);
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the suite is not sold online, and never also as price options or layouts", () => {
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
    expect(view).toContain('{slug === "container-hotel-suite" && <div className="mt-16"><ContainerHotelSuiteContent /></div>}');
    // The component makes the price box's call itself (no offer product stands in for this page), so the
    // figures are the same record.
    expect(offerProductIdFor(ID)).toBe(ID);
    expect(hotelSuitePackagePrice()).toEqual(quoteOnlyPackagePrice(getCommerce(ID)!.sku, isPurchasable(ID)));
    expect(hotelSuitePackagePrice()).toEqual(price);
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
    const html = renderToStaticMarkup(React.createElement(ContainerHotelSuiteContent));
    const at = html.indexOf(`data-price-table="${SLUG}"`);
    const table = html.slice(at, html.indexOf("</table>", at));
    const cells = [...table.matchAll(/<(?:th|td)[^>]*>([^<]*)<\/(?:th|td)>/g)].map((m) => m[1]);
    expect(cells).toEqual([
      "Description",
      "Amount",
      "Container Hotel Suite – 40 × 12 ft",
      "₹7,95,000",
      "GST @ 18%",
      "₹1,43,100",
      "Total price including GST",
      "₹9,38,100",
    ]);
    // The only ₹ figures in the component are the table's three and the GST answer's total.
    for (const f of html.match(/₹[\d,]+/g) ?? []) expect({ f, known: ["₹7,95,000", "₹1,43,100", "₹9,38,100"].includes(f) }).toEqual({ f, known: true });
    expect((html.match(/₹[\d,]+/g) ?? []).slice(0, 3)).toEqual(["₹7,95,000", "₹1,43,100", "₹9,38,100"]);
    expect(html).toContain(">Is GST included in the package price?<");
    // Without a record (for example once the suite is sold online) the table and the GST answer are left
    // out, never a stale figure.
    const bare = renderToStaticMarkup(React.createElement(ContainerHotelSuiteContent, { packagePrice: null }));
    expect(bare).not.toContain("₹");
    expect(bare).not.toContain("data-price-table");
    expect(bare).not.toContain("Is GST included in the package price?");
    expect(bare).toContain(HOTEL_SUITE_PRICE_BASIS);
  });

  it("publishes no figure but the price, its GST and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored package price,
    // its GST, the published total and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["795_000", "795000", "7,95,000", "1,43,100", "143100", "143_100", "9,38,100", "938100", "938_100", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "ContainerHotelSuiteContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-CHS-4012"')[0].split("Container Hotel Suite – 40 × 12 ft (id 87)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "87", sku: "POC-CHS-4012"')[0].split("CONTAINER HOTEL SUITE")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "87",')[0].split("CONTAINER HOTEL SUITE")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"87": {')[0].split("Container Hotel Suite – 40 × 12 ft (id 87)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"container-hotel-suite-40x12.webp"')[0].split("Container Hotel Suite – 40 × 12 ft (id 87")[1] ?? "",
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

describe("Container Hotel Suite: the owner's copy", () => {
  it("has the copy's key features and technical specifications table, word for word and in order", () => {
    expect(product.features).toEqual([
      "Spacious 40 × 12 ft prefabricated structure.",
      "480 sq. ft. enclosed accommodation area.",
      "Proposed 80 sq. ft. private outdoor deck.",
      "Modern taupe and charcoal-grey exterior.",
      "Decorative teak-finish cladding.",
      "King-size bedroom.",
      "Separate guest lounge.",
      "Panoramic bedroom window.",
      "Full-height sliding glass lounge entrance.",
      "Ensuite shower room.",
      "Dedicated dressing area.",
      "Built-in wardrobes and luggage bench.",
      "Mini-bar and beverage station provisions.",
      "Timber-finish interior flooring.",
      "Cove lighting and recessed LED lights.",
      "Provision for two air-conditioning units.",
      "Key-card lock preparation.",
      "Relocatable construction.",
    ]);
    expect(product.specifications.map((s) => `${s.label}: ${s.value}`)).toEqual([
      "Cabin Dimensions: 40 × 12 ft",
      "Enclosed Floor Area: 480 sq. ft.",
      "External Deck: Proposed 10 × 8 ft",
      "Total Area Including Deck: 560 sq. ft.",
      "Internal Clear Height: Proposed 9 ft",
      "Structural Frame: Mild steel, primed and painted",
      "Wall Insulation: 50 mm PUF sandwich panels",
      "Roof Insulation: 50 mm PUF sandwich panels",
      "Roof Finish: Cool-roof coating",
      "Exterior Cladding: Corrugated steel and timber-finish decorative panels",
      "Bedroom: Proposed 18 × 12 ft",
      "Lounge: Proposed 10 × 12 ft",
      "Ensuite Bathroom: Proposed 8 × 6 ft",
      "Dressing Area: Proposed 8 × 6 ft",
      "Entry Vestibule: Proposed 4 × 12 ft",
      "Bed: King-size bed frame",
      "Bathroom Fixtures: WC, wash basin, shower and glass screen",
      "Main Glazing: Black-framed sliding glass entrance",
      "Bedroom Glazing: Panoramic picture window",
      "Entry Door: Key-card-ready door provision",
      "Flooring: Laminate timber-finish flooring",
      "Bathroom Flooring: Anti-skid ceramic tiles",
      "Ceiling: Gypsum false ceiling with cove lighting",
      "Electrical Sockets: 14 power points",
      "AC Provision: Two split AC points",
      "Electrical Protection: Proposed 32 A DB with earth leakage protection",
      "Plumbing: Hot and cold water lines with drainage",
      "Deck Construction: Composite boards on steel frame",
      "Approximate Weight: 6.5 tonnes",
      "Foundation: Engineered concrete support pads or level plinth",
      "Transportation: Over-width flatbed trailer, subject to route confirmation",
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("40 × 12 ft");
  });

  it("keeps the owner's sections below the specifications in order, with one quote button to the contact page", () => {
    const html = renderToStaticMarkup(React.createElement(ContainerHotelSuiteContent));
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Proposed Interior Layout",
      "Bedroom Configuration",
      "Guest Lounge",
      "Ensuite Bathroom",
      "Dressing Area and Storage",
      "Entry Vestibule",
      "Mini-Bar and Beverage Station",
      "Private Outdoor Deck",
      "Construction and Material Specifications",
      "Standard Package Price",
      "Suitable Applications",
      "Benefits of a Container Hotel Suite",
      "Order and Delivery Process",
      "Frequently Asked Questions",
    ]);
    const h3 = [...html.matchAll(/<h3 class="font-display[^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]);
    expect(h3).toEqual([
      "Structural Framework",
      "Walls and Roofing",
      "Glass and Window Systems",
      "Flooring",
      "Ceiling and Interior Finishing",
      "Electrical System",
      "Plumbing System",
      "Included in the Price",
      "Not Included in the Price",
      "Hotel-Oriented Interior Design",
      "Private Outdoor Space",
      "Factory-Built Construction",
      "Insulated Accommodation",
      "Expandable Hospitality Projects",
      "Customisable Finishes",
      "Relocatable Construction",
    ]);
    // Every section id is unique on the page.
    const ids = [...html.matchAll(/<section id="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // The quote button closes the "Order and Delivery Process", whose first step is the enquiry.
    const at = ownSource.indexOf("ORDER_PROCESS.map");
    expect(ownSource.indexOf("Request a Quote <ChevronRight", at)).toBeGreaterThan(at);
    expect(ownSource.indexOf("Request a Quote <ChevronRight")).toBeLessThan(ownSource.indexOf("Frequently Asked Questions"));
    expect(html).toContain('aria-label="Request a Quote for the Container Hotel Suite"');
    // Each order step shows its lead in bold, then its text.
    for (const s of HOTEL_SUITE_ORDER_PROCESS) expect(html).toContain(`<strong class="font-semibold text-foreground">${s.step}</strong> ${s.text}`);
    expect(html).toContain(`<strong class="font-semibold text-foreground">Price basis:</strong> ${HOTEL_SUITE_PRICE_BASIS}`);
    expect(html).toContain(HOTEL_SUITE_TRANSPORT_NOTE);
    expect(html).toContain(HOTEL_SUITE_LAYOUT_NOTE);
  });

  it("has the copy's proposed interior layout, row for row, with the two totals in bold and its note", () => {
    expect(HOTEL_SUITE_LAYOUT.map((r) => [r.zone, r.dimensions, r.area, r.total === true])).toEqual([
      ["Entry vestibule", "4 × 12 ft", "48 sq. ft.", false],
      ["Guest lounge", "10 × 12 ft", "120 sq. ft.", false],
      ["King-size bedroom", "18 × 12 ft", "216 sq. ft.", false],
      ["Ensuite shower room", "8 × 6 ft", "48 sq. ft.", false],
      ["Dressing area", "8 × 6 ft", "48 sq. ft.", false],
      ["Total enclosed area", "40 × 12 ft", "480 sq. ft.", true],
      ["External private deck", "10 × 8 ft", "80 sq. ft.", false],
      ["Total area including deck", "", "560 sq. ft.", true],
    ]);
    // The zones add up to the enclosed area, and the deck to the total including it.
    const sq = (a: string) => Number(a.replace(/ sq\. ft\.$/, ""));
    const zones = HOTEL_SUITE_LAYOUT.filter((r) => !r.total && r.zone !== "External private deck");
    expect(zones.reduce((n, r) => n + sq(r.area), 0)).toBe(480);
    expect(480 + sq(HOTEL_SUITE_LAYOUT[6].area)).toBe(560);
    expect(HOTEL_SUITE_LAYOUT_NOTE).toBe(
      "Room dimensions are indicative planning zones within the overall footprint. Actual usable internal dimensions depend on wall thickness, partitions and approved circulation requirements.",
    );
    const html = renderToStaticMarkup(React.createElement(ContainerHotelSuiteContent));
    expect(html).toContain('<th scope="row" class="block sm:table-cell sm:py-4 sm:pr-4 sm:align-top font-bold text-foreground">Total enclosed area</th>');
    expect(html).toContain('<th scope="row" class="block sm:table-cell sm:py-4 sm:pr-4 sm:align-top font-bold text-foreground">Total area including deck</th>');
  });

  it("has the copy's seven room and deck sections, word for word", () => {
    expect(HOTEL_SUITE_ROOMS.map((r) => [r.heading, r.items.length])).toEqual([
      ["Bedroom Configuration", 11],
      ["Guest Lounge", 7],
      ["Ensuite Bathroom", 13],
      ["Dressing Area and Storage", 6],
      ["Entry Vestibule", 6],
      ["Mini-Bar and Beverage Station", 5],
      ["Private Outdoor Deck", 9],
    ]);
    expect(HOTEL_SUITE_ROOMS[0].items).toEqual([
      "King-size bed frame.",
      "Decorative timber-look headboard feature wall.",
      "Bedside ledges.",
      "Reading-light provisions.",
      "Bedside USB charging sockets.",
      "Panoramic bedroom window.",
      "Blackout curtain track.",
      "TV mounting wall with concealed wiring.",
      "Dedicated work ledge.",
      "Air-conditioning provision.",
      "Warm interior lighting.",
    ]);
    expect(HOTEL_SUITE_ROOMS[1].items).toEqual([
      "Comfortable upholstered lounge seating.",
      "Dedicated relaxation area.",
      "Neutral interior wall finishes.",
      "Full-height black-framed sliding glass entrance.",
      "Direct access to the private outdoor deck.",
      "Warm ambient lighting.",
      "Space for a coffee table and decorative accessories.",
    ]);
    expect(HOTEL_SUITE_ROOMS[2].items).toEqual([
      "Proposed 8 × 6 ft bathroom layout.",
      "Walk-in shower.",
      "Toughened glass shower screen.",
      "Wall-hung western WC.",
      "Wash basin.",
      "Mirror cabinet.",
      "Hot and cold water connections.",
      "Geyser electrical provision.",
      "Exhaust fan.",
      "Anti-skid ceramic tile flooring.",
      "Floor trap and drainage.",
      "Towel rail and robe hooks.",
      "Obscure-glass window provision as per approved design.",
    ]);
    expect(HOTEL_SUITE_ROOMS[3].items).toEqual([
      "Proposed 8 × 6 ft dressing area.",
      "Built-in wardrobe.",
      "Full-length dressing mirror.",
      "Safe storage shelf with electrical socket.",
      "Iron and ironing-board niche.",
      "Dedicated storage for personal belongings.",
    ]);
    expect(HOTEL_SUITE_ROOMS[4].items).toEqual([
      "Key-card-ready insulated entry door, as per approved layout.",
      "Door closer and peephole.",
      "Built-in wardrobe.",
      "Luggage bench.",
      "Shoe storage shelf.",
      "Master electrical switch.",
    ]);
    expect(HOTEL_SUITE_ROOMS[5].items).toEqual([
      "Dedicated mini-bar refrigerator bay.",
      "16 A electrical socket.",
      "Beverage preparation ledge.",
      "Kettle power point.",
      "Cup and accessory storage provision.",
    ]);
    expect(HOTEL_SUITE_ROOMS[6].items).toEqual([
      "Proposed 10 × 8 ft deck.",
      "Galvanised steel supporting framework.",
      "Composite timber-finish decking boards.",
      "Adjustable support feet.",
      "Outdoor seating space for two guests.",
      "Entrance steps.",
      "Protective railing as per approved design.",
      "Warm overhead lighting.",
      "Access through the lounge sliding glass entrance.",
    ]);
  });

  it("has the copy's construction and material specifications, word for word", () => {
    expect(HOTEL_SUITE_CONSTRUCTION).toEqual([
      {
        part: "Structural Framework",
        points: [
          "Mild steel structural framework.",
          "Proposed 50 × 50 mm MS columns.",
          "Proposed 75 × 40 mm roof members.",
          "Protective primer and exterior paint finish.",
          "Structural members and lifting arrangements as per approved engineering drawings.",
        ],
      },
      {
        part: "Walls and Roofing",
        points: [
          "50 mm PUF insulated sandwich panels.",
          "Pre-painted steel finish on both sides.",
          "Weather-resistant exterior cladding.",
          "Decorative teak-finish exterior accents.",
          "White cool-roof coating as specified.",
          "Protective roof overhang on the deck side.",
          "Proposed 9 ft internal clear height.",
        ],
      },
      {
        part: "Glass and Window Systems",
        points: [
          "8 ft sliding glass entrance.",
          "Powder-coated aluminium glazing frames.",
          "Toughened glass glazing.",
          "Large bedroom picture window.",
          "Additional windows as per approved layout.",
          "Blackout curtain tracks.",
          "Insect mesh provisions for suitable opening windows.",
        ],
      },
      {
        part: "Flooring",
        points: [
          "18 mm cement board over steel floor joists.",
          "Premium laminate timber-finish flooring in dry areas.",
          "Anti-skid ceramic tiles in the ensuite bathroom.",
          "Integrated bathroom drainage system.",
        ],
      },
      {
        part: "Ceiling and Interior Finishing",
        points: [
          "Gypsum false ceiling.",
          "Concealed cove-lighting channel.",
          "Recessed LED downlights.",
          "Textured interior wall finish.",
          "Timber-look bedroom feature wall.",
          "Neutral hotel-oriented colour scheme.",
          "Ceiling fan provision.",
        ],
      },
      {
        part: "Electrical System",
        points: [
          "Concealed electrical wiring.",
          "14 electrical power points.",
          "Bedside USB charging provisions.",
          "Dedicated 16 A mini-bar socket.",
          "Television and communication provisions.",
          "Geyser electrical point.",
          "Provision for two split AC units.",
          "Master electrical switch near the entrance.",
          "Proposed 32 A distribution board with earth leakage protection.",
          "Final electrical capacity according to connected equipment loads.",
        ],
      },
      {
        part: "Plumbing System",
        points: [
          "Hot and cold CPVC water supply lines.",
          "Wash basin and shower connections.",
          "WC plumbing.",
          "Geyser water connections.",
          "UPVC drainage piping.",
          "Single external drainage outlet.",
          "Bathroom floor trap.",
        ],
      },
    ]);
  });

  it("has the copy's price lists, applications, benefits and order process, word for word", () => {
    expect(HOTEL_SUITE_PRICE_TABLE_ITEM).toBe(NAME);
    expect(HOTEL_SUITE_PRICE_BASIS).toBe("Ex-works, standard configuration.");
    expect(HOTEL_SUITE_INCLUDED).toEqual([
      "Complete prefabricated steel structure.",
      "Insulated walls and roofing.",
      "Exterior decorative cladding.",
      "Glass entrance and windows.",
      "King-size bed frame.",
      "Lounge seating.",
      "Built-in wardrobes.",
      "Luggage bench.",
      "Work and dressing ledges.",
      "Ensuite bathroom fixtures.",
      "Glass shower screen.",
      "False ceiling.",
      "Cove lighting and LED downlights.",
      "Laminate timber-finish flooring.",
      "Bathroom ceramic tile flooring.",
      "Private outdoor composite deck.",
      "Internal electrical wiring.",
      "Internal plumbing and drainage.",
      "Air-conditioning provisions.",
      "Mini-bar and TV provisions.",
      "Key-card lock preparation.",
      "Interior and exterior finishing.",
    ]);
    expect(HOTEL_SUITE_NOT_INCLUDED).toEqual([
      "Mattress and bedding.",
      "Curtains and soft furnishings.",
      "Air-conditioning units.",
      "Water geyser.",
      "Television.",
      "Mini-bar refrigerator.",
      "Electronic key-card lock equipment.",
      "Loose decorative furniture and accessories.",
      "Outdoor chairs and table unless separately agreed.",
      "Civil foundation work.",
      "External landscaping.",
      "External utility connections.",
      "Transportation, unloading and crane placement.",
    ]);
    expect(HOTEL_SUITE_TRANSPORT_NOTE).toBe(
      "Transportation charges for the 40 × 12 ft over-width unit will be confirmed separately with the transporter according to the delivery route.",
    );
    // The price box and the "Standard Package Price" section say the same thing about the basis and transport.
    expect(quoteOnlyPackagePrice(SKU, false)!.covers).toBe(`Price basis: ${HOTEL_SUITE_PRICE_BASIS}`);
    expect(quoteOnlyPackagePrice(SKU, false)!.quotedSeparately).toBe(HOTEL_SUITE_TRANSPORT_NOTE);
    expect(HOTEL_SUITE_APPLICATIONS).toEqual([
      "Boutique hotels.",
      "Hill resorts.",
      "Lakeside resorts.",
      "Beachside resorts.",
      "Estate accommodation projects.",
      "Wildlife and nature resorts.",
      "Glamping developments.",
      "Campsite accommodation upgrades.",
      "Holiday rental properties.",
      "Hospitality developments.",
      "Private retreat accommodation.",
      "Multi-unit hotel projects.",
    ]);
    expect(HOTEL_SUITE_BENEFITS).toEqual([
      {
        title: "Hotel-Oriented Interior Design",
        text: "Dedicated sleeping, relaxation, dressing and bathroom areas create a comfortable accommodation experience.",
      },
      { title: "Private Outdoor Space", text: "The external deck provides a dedicated relaxation area overlooking the surrounding landscape." },
      {
        title: "Factory-Built Construction",
        text: "The majority of fabrication and interior finishing is completed in a controlled factory environment, reducing on-site construction requirements.",
      },
      {
        title: "Insulated Accommodation",
        text: "PUF-insulated walls and roofing help reduce heat transfer and support indoor temperature management.",
      },
      {
        title: "Expandable Hospitality Projects",
        text: "Additional suites can be manufactured using a repeatable approved design as accommodation requirements grow.",
      },
      {
        title: "Customisable Finishes",
        text: "Exterior colours, interior finishes, furniture specifications, deck arrangements and branding can be customised before production.",
      },
      {
        title: "Relocatable Construction",
        text: "The suite can be disconnected, lifted and transported to another suitable property, subject to site and transportation requirements.",
      },
    ]);
    expect(HOTEL_SUITE_ORDER_PROCESS).toEqual([
      { step: "Submit your enquiry:", text: "Share your delivery PIN code, property photographs and approach-road details." },
      {
        step: "Design and quotation approval:",
        text: "We confirm your preferred bedroom layout, interior finishes, deck arrangement, package price and transportation requirements.",
      },
      {
        step: "Site preparation:",
        text: "Prepare the foundation, electrical supply, water inlet and drainage connections according to the approved drawings.",
      },
      {
        step: "Factory manufacturing:",
        text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
      },
      {
        step: "Transportation and placement:",
        text: "The completed suite is transported on a suitable trailer and positioned using appropriate lifting equipment. The deck is assembled according to the agreed installation scope.",
      },
      {
        step: "Handover:",
        text: "Complete the agreed installation work and prepare the suite for final equipment installation and hospitality operations.",
      },
    ]);
  });

  it("has the owner's eleven FAQs, word for word, the GST answer with the price box's own figure", () => {
    expect(HOTEL_SUITE_FAQS.map((f) => f.q)).toEqual([
      "Does the suite have a separate lounge and bedroom?",
      "Is the private deck included in the price?",
      "Does the suite include an attached bathroom?",
      "Is the king-size bed included?",
      "Is air conditioning included?",
      "How effective is the insulation?",
      "Can several hotel suites be installed together?",
      "Can a bathtub or outdoor shower be added?",
      "Can the suite be relocated?",
      "Are transportation charges included?",
    ]);
    expect(HOTEL_SUITE_FAQS.map((f) => f.a)).toEqual([
      "Yes. The proposed configuration includes a king-size bedroom and a separate lounge with sliding glass access to the outdoor deck. The exact partition arrangement is confirmed before manufacturing.",
      "Yes. The proposed standard package includes a 10 × 8 ft composite timber-finish deck on a steel framework.",
      "Yes. The ensuite includes a western WC, wash basin, walk-in shower, glass shower screen, plumbing and drainage provisions.",
      "The king-size bed frame is included. Mattress, pillows, linen and other soft furnishings are excluded.",
      "No. The package includes electrical and installation provisions for two split AC units. Customers can select the appropriate equipment separately.",
      "The walls and roof incorporate 50 mm PUF insulated sandwich panels to help reduce heat transfer. Acoustic performance and indoor cooling depend on glazing, seals, equipment and installation conditions.",
      "Yes. Multiple suites can be installed as part of a hospitality development. Spacing, fire access, privacy, drainage and utility arrangements should be established through an approved site layout.",
      "Yes. These can be considered as customised options, subject to available space, structural requirements and plumbing arrangements.",
      "Yes. External services and removable deck components can be disconnected before transporting the suite to another suitable property.",
      "No. Transportation, unloading and placement are quoted separately based on the delivery route and site access.",
    ]);
    // The eleventh answer is built from the record: "Yes. The proposed package price of ₹9,38,100 includes 18% GST."
    expect(ownSource).toContain("a: `Yes. The proposed package price of ${packagePriceInclGst(price)} includes ${GST_PERCENT_LABEL} GST.`");
    expect(`Yes. The proposed package price of ${packagePriceInclGst(quoteOnlyPackagePrice(SKU, false)!)} includes 18% GST.`).toBe(
      "Yes. The proposed package price of ₹9,38,100 includes 18% GST.",
    );
    const html = renderToStaticMarkup(React.createElement(ContainerHotelSuiteContent));
    const questions = [...html.matchAll(/<button[^>]*>([^<]*)<svg/g)].map((m) => m[1]);
    expect(questions).toEqual([...HOTEL_SUITE_FAQS.map((f) => f.q), "Is GST included in the package price?"]);
  });

  it("is rendered on this product's page only, in lines the page-branch auto-updater accepts", () => {
    expect(view.match(/<ContainerHotelSuiteContent /g)).toHaveLength(1);
    expect(view).toContain('import { ContainerHotelSuiteContent } from "@/components/products/ContainerHotelSuiteContent";');
    // The same patterns as scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES (import, one-line comment, render line).
    const lines = view.split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes("<ContainerHotelSuiteContent />"));
    expect(lines[i]).toMatch(/^\s*\{(?:cs === "[a-z0-9-]+" && )?slug === "[a-z0-9-]+" && <div className="[a-z0-9 -]+"><[A-Z][A-Za-z0-9]*Content \/><\/div>\}$/);
    expect(lines[i - 1]).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    expect(lines.find((l) => l.includes("import { ContainerHotelSuiteContent }"))).toMatch(
      /^import \{ [A-Z][A-Za-z0-9]*Content \} from "@\/components\/products\/[A-Z][A-Za-z0-9]*Content";$/,
    );
  });
});

describe("Container Hotel Suite: images", () => {
  it("shows the owner's four views in the copy's order, perspective first, whole in the gallery's 4:3 frame", () => {
    expect(product.images).toEqual(GALLERY);
    expect(GALLERY.map((src) => basename(src))).toEqual([
      "container-hotel-suite-40x12.webp",
      "container-hotel-suite-front-view.webp",
      "container-hotel-suite-back-view.webp",
      "container-hotel-suite-interior.webp",
    ]);
    // The views are 16:9: "contain" shows them whole instead of trimming the suite's ends and the deck.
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
      "40 × 12 ft container hotel suite with taupe steel exterior, teak-finish cladding, panoramic glazing and private wooden deck",
      "Front view of a container hotel suite with sliding glass lounge entrance, large bedroom window and outdoor seating deck",
      "Rear view of a 40 ft container hotel suite with taupe corrugated steel panels and charcoal structural framework",
      "Interior of a container hotel suite with king-size bed, beige lounge seating, timber flooring and glass openings overlooking the garden",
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

  it("carries the one note of what is included, drawn from the copy's not-included list, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The mattress, bedding, curtains, rugs, lamps, artwork, coffee table, plants and other decorative accessories, and the outdoor chairs and table shown are not part of the standard package.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
    // Each thing the note leaves out is on the copy's "Not Included in the Price" list; the lounge seating and
    // the bed frame it does not name are on the "Included in the Price" list.
    for (const item of [
      "Mattress and bedding.",
      "Curtains and soft furnishings.",
      "Loose decorative furniture and accessories.",
      "Outdoor chairs and table unless separately agreed.",
    ]) {
      expect({ item, notIncluded: HOTEL_SUITE_NOT_INCLUDED.includes(item) }).toEqual({ item, notIncluded: true });
    }
    for (const item of ["King-size bed frame.", "Lounge seating."]) {
      expect({ item, included: HOTEL_SUITE_INCLUDED.includes(item) }).toEqual({ item, included: true });
    }
    expect(note).not.toMatch(/sofa|lounge seating|bed frame/i);
  });
});

describe("Container Hotel Suite: Prefab Homes (owner, 2026-12-24)", () => {
  const landing = resolveCategoryLanding(PREFAB_HOMES, products, categories)!;
  const withoutIt = resolveCategoryLanding(
    PREFAB_HOMES,
    products.filter((p) => p.id !== ID),
    categories,
  )!;

  it("is listed in the Prefab Homes comparison with no online price, after every priced listing", () => {
    const row = landing.models.find((m) => m.id === ID)!;
    expect(row).toBeDefined();
    expect({ name: row.name, price: row.priceLabel, size: row.size }).toEqual({ name: NAME, price: undefined, size: "40 × 12 ft (480 sq ft)" });
    // With the catalogue card-price rule on main, the row also shows the record's figure, marked as on enquiry; before
    // it, nothing. Never another figure, and never an online price (priceLabel stays undefined).
    const enquiry = (row as { enquiryPriceLabel?: string }).enquiryPriceLabel;
    expect({ enquiry, known: enquiry === undefined || enquiry === "₹9,38,100" }).toEqual({ enquiry, known: true });
    const lastPriced = landing.models.map((m) => m.priceLabel !== undefined).lastIndexOf(true);
    expect(landing.models.indexOf(row)).toBeGreaterThan(lastPriced);
  });

  it("is named as supplied on enquiry in the intro and the design FAQ, and changes nothing else on the category page", () => {
    expect(landing.intro.join(" ")).toContain(`${NAME} are supplied on enquiry, with transport, placement and site connections itemised in a written quotation.`);
    expect(landing.intro[0]).toBe(withoutIt.intro[0]);
    const faq = (l: typeof landing) => l.faqs.find((f) => f.question === "What is the difference between the home designs listed here?")!.answer;
    expect(faq(landing)).toContain(`${NAME} is listed as 40 × 12 ft (480 sq ft), supplied on enquiry`);
    expect(faq(withoutIt)).not.toContain(NAME);
    const others = (l: typeof landing) => l.faqs.filter((f) => !f.question.startsWith("What is the difference")).map((f) => [f.question, f.answer]);
    expect(others(landing)).toEqual(others(withoutIt));
  });

  it("has its own line under Prefab Homes in the Products menu, with no price", () => {
    const links = categoryServiceLinks.filter((l) => l.parentSlug === PREFAB_HOMES);
    expect(links.map((l) => l.name)).toEqual([
      "Prefab Farm Stay Cottage",
      "Portable Studio House",
      "Portable 1BHK House",
      "Portable Courtyard House",
      "Container Hotel Suite",
    ]);
    const line = links.find((l) => l.href === `/products/${SLUG}`)!;
    expect({ name: line.name, description: line.description }).toEqual({
      name: "Container Hotel Suite",
      description: "40 × 12 ft suite with an ensuite and private deck",
    });
    expect(product.name.startsWith(line.name)).toBe(true);
    expect(line.description).not.toMatch(/₹|\bRs\.?\s?\d|\blakh\b|\d{1,2},\d{2},\d{3}/i);
  });

  it("is not part of the portable cabin range, which leaves Prefab Homes out", () => {
    expect(portableCabinRangeModels(products).some((m) => m.id === ID)).toBe(false);
    expect(read("src/data/portableCabinRange.ts")).not.toContain(`"${ID}":`);
  });
});

describe("Container Hotel Suite: related rails", () => {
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
  const withoutIt = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("leaves every pinned rail and every Merchant feed product's rail as it was, with no rail exclusion of its own", () => {
    for (const id of Object.keys(PINNED_RELATED_RAILS)) {
      if (!withoutIt.some((p) => p.id === id)) continue;
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutIt) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    for (const c of fed) {
      if (!withoutIt.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutIt) });
    }
    expect(Object.values(PINNED_RELATED_RAILS).some((ids) => ids.includes(ID))).toBe(false);
    expect(Object.values(RELATED_RAIL_EXCLUSIONS).some((ids) => ids.includes(ID))).toBe(false);
    expect(relatedRailExclusionsFor(ID)).toEqual([]);
  });

  it("gains a place only on rails of pages that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    const fedIds = new Set(feedEligible().map((c) => c.id));
    const gained = withoutIt.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    for (const id of gained) {
      expect({ id, fed: fedIds.has(id), pinned: id in PINNED_RELATED_RAILS, category: getProductById(id)!.categorySlug }).toEqual({
        id,
        fed: false,
        pinned: false,
        category: PREFAB_HOMES,
      });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
