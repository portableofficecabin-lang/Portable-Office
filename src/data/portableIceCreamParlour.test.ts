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
import { enquiryCardPrice, enquiryCardPriceNote } from "./enquiryCardPrices";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill } from "./quoteOnlyAvailabilityPill";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { gstAmount, sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import {
  ICE_CREAM_PARLOUR_APPLICATIONS,
  ICE_CREAM_PARLOUR_BENEFITS,
  ICE_CREAM_PARLOUR_CONSTRUCTION,
  ICE_CREAM_PARLOUR_FAQS,
  ICE_CREAM_PARLOUR_GST_FAQ_QUESTION,
  ICE_CREAM_PARLOUR_INCLUDED,
  ICE_CREAM_PARLOUR_INTERIOR_LAYOUT,
  ICE_CREAM_PARLOUR_NOT_INCLUDED,
  ICE_CREAM_PARLOUR_ORDER_PROCESS,
  ICE_CREAM_PARLOUR_PRICE_BASIS,
  ICE_CREAM_PARLOUR_PRICE_TABLE_ITEM,
  ICE_CREAM_PARLOUR_TRANSPORT_NOTE,
  PortableIceCreamParlourContent,
} from "@/components/products/PortableIceCreamParlourContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Portable Ice Cream Parlour, 20 × 10 ft (id 86, POC-ICP-2010): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the overview, "Key Features", "Standard Interior Layout",
 *     "Construction and Material Specifications", "Technical Specifications", "Standard Package Price" with
 *     its table, price basis, "Included in the Price" and "Not Included in the Price", "Suitable Business
 *     Applications", "Benefits of a Portable Ice Cream Parlour", "Order and Delivery Process", ten FAQs, the
 *     image file names and alt texts and the SEO keywords;
 *   - the copy's "Order and Delivery Process" (an enquiry, then layout and quotation approval): enquiry-only
 *     (kind "custom", priceConfirmed false, basePrice 0), never fed, one display-only standard package price
 *     whose before-GST, GST and total rows all come from one record;
 *   - the owner's four views, in the copy's image-table order: perspective, front, back, top;
 *   - no meta title or description in the copy: they are drawn from it, with no term another page owns (no
 *     keyword cannibalisation, owner rule 2026-11-05).
 */

const ID = "86";
const SKU = "POC-ICP-2010";
const SLUG = "portable-ice-cream-parlour";
const NAME = "Portable Ice Cream Parlour – 20 × 10 ft";
const TITLE = "Portable Ice Cream Parlour – 20 × 10 ft | Freezer Bay & Seating";

/** Perspective, front, back, top: the copy's image table, with its file names. */
const GALLERY = [
  "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-20x10.webp",
  "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-front-view.webp",
  "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-back-view.webp",
  "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-top-view.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (3), (4) and (1) as dropped). The served copies keep their VP8 picture
 *  data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["597cae3ffb3edd13", "398cad46487f5d05", "deec610819cc3a1f", "12ab7b81a3b41b8c"];

const OVERVIEW =
  "Establish a premium ice cream and frozen dessert business with our modern, factory-built Portable Ice Cream Parlour.\n\n" +
  "Designed specifically for ice cream brands, gelato businesses, dessert sellers and independent entrepreneurs, this 20 × 10 ft prefabricated unit provides 200 sq. ft. of commercial space with dedicated serving, refrigeration, preparation and customer seating areas.\n\n" +
  "The modern exterior features panoramic toughened glass frontage, decorative wooden cladding, a separate glass entrance door and an illuminated signage fascia for customised business branding.\n\n" +
  "Inside, the unit includes a dedicated freezer bay, a customer service counter, a topping station, soft-serve machine provisions, washing facilities and a comfortable customer seating area.\n\n" +
  "The insulated structure incorporates dedicated electrical circuits and air-conditioning provisions to support commercial refrigeration equipment and indoor customer comfort.\n\n" +
  "Its relocatable construction makes it suitable for commercial plots, resorts, parks, tourist destinations, petrol stations, highway plazas and residential developments.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableIceCreamParlourContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
const render = (props?: Record<string, unknown>) => renderToStaticMarkup(React.createElement(PortableIceCreamParlourContent, props));

describe("Portable Ice Cream Parlour (POC-ICP-2010): an enquiry-only listing", () => {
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
      "20 × 10 ft portable ice cream parlour with an 8 ft freezer bay, topping station, soft-serve provision and indoor seating. ₹4,27,160 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "A 20 × 10 ft portable ice cream parlour with a toughened glass frontage, an 8 ft freezer bay, a topping station, soft-serve provisions and indoor seating. Supplied on enquiry.",
    );
  });

  it("targets the copy's ice cream, dessert and gelato parlour keywords only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's "SEO Keywords", word for word and in order.
    expect(keywords).toEqual([
      "portable ice cream parlour",
      "ice cream parlour unit",
      "prefab ice cream parlour",
      "ice cream parlour setup 20 x 10 ft",
      "ice cream outlet cabin",
      "portable dessert parlour",
      "readymade ice cream parlour",
      "ice cream parlour container",
      "portable gelato parlour",
      "ice cream parlour price India",
      "prefabricated ice cream parlour manufacturer India",
    ]);
    // Terms other pages own: the salon's "parlour cabin" and "beauty parlour" (id 66), the cafe, restaurant
    // and kiosk terms (47), the coffee shop (77), the restaurant and cloud kitchen cabins, the juice bar, the
    // bakery (72), the franchise outlet, the shop and kiosk cabins (48), the showroom (65), the supermarket,
    // the flower shop, the ATM cabin and the broad portable / porta cabin and office terms.
    const OTHER =
      /parlou?r cabin|beauty|salon|caf[eé]|restaurant|kitchen|kiosk|coffee|espresso|juice|smoothie|milkshake|bakery|franchise outlet|brand outlet|\bshop\b|showroom|retail|supermarket|grocer|flower|\batm\b|portable cabin|porta cabin|office/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /ice cream|dessert|gelato/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    // Every "parlour" on this listing's SEO text is an ice cream, dessert or gelato parlour, never the salon's.
    const seoText = `${seo.title} ${seo.h1 ?? ""} ${seo.description} ${seo.keywords}`;
    expect(seoText.replace(/\b(?:ice cream|dessert|gelato) parlou?r\b/gi, "")).not.toMatch(/parlou?r/i);
    // No other product page targets an ice cream, gelato or dessert parlour.
    const OWN = /ice[- ]?cream|gelato|dessert parlou?r/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation approval confirms the schedule, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed at quotation approval");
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
    expect(chipsHtml).toContain("Confirmed at quotation approval");
    expect(chipsHtml).not.toMatch(/working days?/i);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Ice cream, gelato and frozen dessert businesses at resorts, parks, tourist destinations, petrol stations, highway premises, shopping complexes and residential townships",
    );
    expect(spec("Transportation")).toBe("Suitable flatbed truck, subject to route requirements");
    // Owner, 2026-12-24: manufacturing and dispatch wording stays quotation-based, with no unconfirmed delivery
    // commitment. The copy's "15–20 working days" estimate became the live Flower Shop page's quotation
    // sentence, and no page, SEO, commerce or price text names a day window.
    expect(ICE_CREAM_PARLOUR_ORDER_PROCESS[3]).toEqual({
      step: "Factory manufacturing:",
      text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
    });
    const noDayWindow = /working days?|\d+\s?[–-]\s?\d+\s?(?:working\s)?(?:days|weeks)|within \d+ (?:days|weeks)/i;
    expect(ownSource).not.toMatch(noDayWindow);
    expect(render()).not.toMatch(noDayWindow);
    const records = JSON.stringify({ seo: getProductSEO(ID, product.name), c, price: quoteOnlyPackagePrice(SKU, false), p: product });
    expect(records).not.toMatch(noDayWindow);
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
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO|FSSAI)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory/i);
  });
});

describe("Portable Ice Cream Parlour: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("is ₹3,62,000 before GST, ₹65,160 GST at 18% and ₹4,27,160 including GST, the copy's table", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(362_000);
    expect(gstAmount(price.basePrice)).toBe(65_160);
    expect(sellPrice(price.basePrice)).toBe(427_160);
    expect(packagePriceInclGst(price)).toBe("₹4,27,160");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹4,27,160 including 18% GST");
  });

  it("says the copy's price basis and transport sentence in the price box, word for word", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.covers).toBe("Price basis: Ex-works, standard configuration.");
    expect(price.quotedSeparately).toBe("Transportation and unloading charges are confirmed separately according to the delivery location.");
    expect(packagePriceNote(price)).toBe(
      "Price basis: Ex-works, standard configuration. Transportation and unloading charges are confirmed separately according to the delivery location.",
    );
    // The price box shows the one GST-inclusive figure; the breakdown is the copy's own table, below.
    expect(price.gstBreakdown).toBeUndefined();
    expect(price.covers).toBe(`Price basis: ${ICE_CREAM_PARLOUR_PRICE_BASIS}`);
    expect(price.quotedSeparately).toBe(ICE_CREAM_PARLOUR_TRANSPORT_NOTE);
  });

  it("is shown only while the parlour is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's table and GST answer read the price box's own record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(view).toContain("const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);");
    // The page renders the component with no props: the one render-line form the page-branch auto-updater
    // accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES).
    expect(view).toContain('{slug === "portable-ice-cream-parlour" && <div className="mt-16"><PortableIceCreamParlourContent /></div>}');
    // The component makes the price box's call itself, as its default `packagePrice` (no offer product stands
    // in for this page), so the figures are the same record: rendering with that record passed in gives the
    // same page as rendering with nothing passed.
    expect(offerProductIdFor(ID)).toBe(ID);
    expect(quoteOnlyPackagePrice(getCommerce(ID)!.sku, isPurchasable(ID))).toEqual(price);
    expect(render()).toBe(render({ packagePrice: price }));
    expect(ownSource).toContain("packagePrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null,");
    expect(ownSource.match(/quoteOnlyPackagePrice\(/g)).toHaveLength(1);
    expect(ownSource.match(/isPurchasable\(/g)).toHaveLength(1);
    // The component types no figure: every one it shows is computed from that record.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|\d{2},\d{3}|\d_\d{3}/i);
    expect(ownSource).not.toMatch(/sellPrice|basePrice:/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|href=/);
    const html = render();
    const table = html.match(new RegExp(`<div data-price-table="${SLUG}"[\\s\\S]*?</table>`))![0];
    const cells = [...table.matchAll(/<t[hd][^>]*>([^<]*)<\/t[hd]>/g)].map((m) => m[1]);
    expect(cells).toEqual([
      "Description",
      "Amount",
      ICE_CREAM_PARLOUR_PRICE_TABLE_ITEM,
      "₹3,62,000",
      "GST @ 18%",
      "₹65,160",
      "Total price including GST",
      "₹4,27,160",
    ]);
    expect(ICE_CREAM_PARLOUR_PRICE_TABLE_ITEM).toBe(NAME);
    expect(html).toContain(`<p data-price-basis="${SLUG}" class="mt-4 text-muted-foreground"><strong class="font-semibold text-foreground">Price basis:</strong> Ex-works, standard configuration.</p>`);
    // Every ₹ figure on the component is one of the table's three.
    for (const figure of html.match(/₹[\d,]+/g) ?? []) expect(["₹3,62,000", "₹65,160", "₹4,27,160"]).toContain(figure);
    // Without a record (for example once the parlour is sold online) the table and the GST answer are left
    // out, never a stale figure.
    const bare = render({ packagePrice: null });
    expect(bare).not.toContain("₹");
    expect(bare).not.toContain("data-price-table");
    expect(bare).not.toContain(ICE_CREAM_PARLOUR_GST_FAQ_QUESTION);
    expect(bare).toContain("Price basis:");
  });

  it("publishes no figure but the copy's three price rows and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored price before
    // GST, the GST, the GST-inclusive total and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["362_000", "362000", "3,62,000", "65,160", "65160", "65_160", "4,27,160", "427160", "427_160", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableIceCreamParlourContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      // The rendered text (the markup's tags carry the icons' SVG namespace URL, which is not page text).
      html: render().replace(/<[^>]+>/g, " "),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-ICP-2010": {')[0].split("Portable Ice Cream Parlour, 20 × 10 ft (id 86)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "86", sku: "POC-ICP-2010"')[0].split("PORTABLE ICE CREAM PARLOUR")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "86",')[0].split("PORTABLE ICE CREAM PARLOUR")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"86": {')[0].split("Portable Ice Cream Parlour, 20 × 10 ft (id 86)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-ice-cream-parlour-20x10.webp"')[0].split("Portable Ice Cream Parlour, 20 × 10 ft (id 86")[1] ?? "",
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

describe("Portable Ice Cream Parlour: the owner's copy", () => {
  it("has the copy's key features and technical specifications, word for word and in order", () => {
    expect(product.features).toEqual([
      "Spacious 20 × 10 ft prefabricated structure.",
      "200 sq. ft. commercial floor area.",
      "Modern mint-green and ivory exterior.",
      "Charcoal-grey structural framework.",
      "Decorative wooden cladding.",
      "Panoramic toughened glass frontage.",
      "Illuminated signage fascia.",
      "Dedicated 8 ft freezer bay.",
      "Customer service and billing counter.",
      "Ice cream topping station.",
      "Dedicated soft-serve machine provision.",
      "Dip-well sink and washing facilities.",
      "Separate customer hand-wash basin.",
      "Dedicated refrigeration circuits.",
      "Provision for two split air-conditioning units.",
      "Anti-skid tiled flooring with drainage.",
      "Indoor customer seating.",
      "Relocatable construction.",
    ]);
    // The copy's labels, in Title Case like every other page; the values word for word.
    expect(product.specifications).toEqual([
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Total Floor Area", value: "200 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Frame", value: "Mild steel, primed and painted" },
      { label: "Wall Insulation", value: "50 mm sandwich panels" },
      { label: "Roofing", value: "50 mm insulated roofing panels with a charcoal-grey pre-painted profiled steel outer sheet" },
      { label: "Glass Frontage", value: "10 mm toughened glass" },
      { label: "Entrance", value: "Glass door with closer" },
      { label: "Security", value: "Lockable rolling shutter" },
      { label: "Signage Fascia", value: "2 ft illuminated ACP fascia" },
      { label: "Freezer Bay", value: "8 ft with condensate channel" },
      { label: "Refrigeration Circuits", value: "Four 16 A sockets with separate breakers" },
      { label: "Main Counter", value: "8 ft laminate-finished counter" },
      { label: "Topping Station", value: "4 ft with six-bin provision" },
      { label: "Soft-Serve Point", value: "Dedicated 20 A socket, water inlet and drain" },
      { label: "Dip-Well Sink", value: "One with running-water tap" },
      { label: "Washing Sink", value: "Two-basin SS sink with drain-board" },
      { label: "Hand-Wash Basin", value: "One separate basin" },
      { label: "Seating Package", value: "Two tables and four chairs, subject to final layout" },
      { label: "Flooring", value: "Anti-skid ceramic tiles" },
      { label: "Wet-Area Lining", value: "Stainless steel up to 4 ft" },
      { label: "Floor Drainage", value: "Floor trap and condensate channel" },
      { label: "Electrical Power Points", value: "12" },
      { label: "Distribution Board", value: "Proposed 63 A DB with protective breakers" },
      { label: "Lighting", value: "LED panels and display lights" },
      { label: "AC Provision", value: "Two 1.5-ton split AC units" },
      { label: "Ventilation", value: "Two louvres, extract grille and exhaust fan point" },
      { label: "Fire Safety Provision", value: "Fire extinguisher mounting bracket" },
      { label: "Approximate Weight", value: "3.2 tonnes" },
      { label: "Foundation", value: "Concrete support pads or level plinth" },
      { label: "Transportation", value: "Suitable flatbed truck, subject to route requirements" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("20 × 10 ft");
  });

  it("keeps the owner's sections below the specifications in the copy's order", () => {
    const html = render();
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Standard Interior Layout",
      "Construction and Material Specifications",
      "Standard Package Price",
      "Suitable Business Applications",
      "Benefits of a Portable Ice Cream Parlour",
      "Order and Delivery Process",
      "Frequently Asked Questions",
    ]);
    const h3 = [...html.matchAll(/<h3 class="font-display[^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]);
    expect(h3).toEqual([
      ...ICE_CREAM_PARLOUR_CONSTRUCTION.map((b) => b.heading),
      "Included in the Price",
      "Not Included in the Price",
      ...ICE_CREAM_PARLOUR_BENEFITS.map((b) => b.heading),
    ]);
    // The included and excluded lists come after the price table and before the transport sentence.
    expect(html).toMatch(
      new RegExp(`data-price-table[\\s\\S]*Price basis:[\\s\\S]*Included in the Price[\\s\\S]*Not Included in the Price[\\s\\S]*${ICE_CREAM_PARLOUR_TRANSPORT_NOTE}[\\s\\S]*Suitable Business Applications`),
    );
    // Each process step keeps the copy's bold lead.
    for (const s of ICE_CREAM_PARLOUR_ORDER_PROCESS) {
      expect(html).toContain(`<strong class="font-semibold text-foreground">${s.step}</strong> ${s.text}`);
    }
  });

  it("has the copy's interior layout and construction and material specifications, word for word", () => {
    expect(ICE_CREAM_PARLOUR_INTERIOR_LAYOUT).toEqual([
      { area: "Total floor area", configuration: "200 sq. ft." },
      { area: "Entrance", configuration: "Glass door with 3 ft clear opening" },
      { area: "Frontage", configuration: "Panoramic toughened glass" },
      { area: "Freezer bay", configuration: "8 ft with condensate drainage channel" },
      { area: "Serving counter", configuration: "8 ft long" },
      { area: "Billing station", configuration: "POS socket and cash drawer space" },
      { area: "Topping station", configuration: "4 ft" },
      { area: "Soft-serve provision", configuration: "Dedicated 20 A socket, water inlet and drain" },
      { area: "Scoop washing", configuration: "Dip-well sink with running-water tap" },
      { area: "Washing station", configuration: "Two-basin stainless steel sink" },
      { area: "Hand-wash station", configuration: "Separate basin" },
      { area: "Customer seating area", configuration: "Proposed 10 × 10 ft" },
      { area: "Furniture package", configuration: "Two tables and four chairs, subject to approved layout" },
      { area: "Storage", configuration: "Cup, cone and dry-stock shelves and cupboard" },
      { area: "Menu-board rail", configuration: "8 ft with concealed power point" },
    ]);
    expect(ICE_CREAM_PARLOUR_CONSTRUCTION.map((b) => [b.heading, b.points.length])).toEqual([
      ["Structural Framework", 5],
      ["Walls and Roofing", 6],
      ["Exterior and Glass Frontage", 7],
      ["Refrigeration Bay", 7],
      ["Customer Service Counter", 6],
      ["Topping Station", 5],
      ["Soft-Serve Machine Provision", 4],
      ["Washing and Plumbing", 6],
      ["Flooring and Wet-Area Finish", 6],
      ["Electrical System", 10],
      ["Air Conditioning and Ventilation", 6],
      ["Customer Seating", 6],
    ]);
    const points = (heading: string) => ICE_CREAM_PARLOUR_CONSTRUCTION.find((b) => b.heading === heading)!.points;
    expect(points("Structural Framework")).toEqual([
      "Mild steel structural framework.",
      "50 × 50 mm MS columns.",
      "75 × 40 mm roof members.",
      "Protective primer and exterior paint finish.",
      "Final structural member sizes as per approved manufacturing drawings.",
    ]);
    expect(points("Walls and Roofing")).toEqual([
      "50 mm insulated sandwich panels.",
      "Pre-painted steel finish on both sides.",
      "Weather-resistant exterior cladding.",
      "50 mm insulated roofing panels.",
      "Charcoal-grey pre-painted profiled steel outer sheet, as specified in the standard package.",
      "Internal clear height of 8 ft 6 in.",
    ]);
    expect(points("Exterior and Glass Frontage")).toEqual([
      "10 mm toughened glass frontage.",
      "Powder-coated aluminium glazing frames.",
      "Glass entrance door with floor spring and closer.",
      "Solar-control film on glazing.",
      "Lockable rolling shutter.",
      "2 ft high illuminated aluminium composite signage fascia.",
      "Decorative wooden cladding.",
    ]);
    expect(points("Refrigeration Bay")).toEqual([
      "Dedicated 8 ft freezer installation area.",
      "Anti-skid tiled floor.",
      "Integrated condensate drainage channel.",
      "Four dedicated 16 A refrigeration sockets.",
      "Individual circuit protection.",
      "Low-level ventilation provision behind equipment.",
      "Final freezer quantity according to equipment dimensions and required clearances.",
    ]);
    expect(points("Customer Service Counter")).toEqual([
      "8 ft laminate-finished service counter.",
      "Dedicated POS power point.",
      "Cash drawer provision.",
      "Scoop-rinse facility.",
      "Under-counter cup storage.",
      "Commercial serving and preparation space.",
    ]);
    expect(points("Topping Station")).toEqual([
      "4 ft dedicated preparation workstation.",
      "Six-bin topping well cut-out.",
      "Cone and cup storage shelves.",
      "Sauce pump shelf.",
      "Waffle-cone machine electrical provision.",
    ]);
    expect(points("Soft-Serve Machine Provision")).toEqual([
      "Dedicated 20 A electrical socket with separate circuit protection.",
      "Water inlet connection.",
      "Floor drain connection.",
      "Equipment placement as per approved layout.",
    ]);
    expect(points("Washing and Plumbing")).toEqual([
      "Dip-well sink with running-water tap.",
      "Two-basin stainless steel wash sink with drain-board.",
      "Separate hand-wash basin.",
      "Water inlet provisions.",
      "UPVC drainage piping.",
      "Single external drainage outlet.",
    ]);
    expect(points("Flooring and Wet-Area Finish")).toEqual([
      "18 mm cement board over steel floor joists.",
      "Anti-skid ceramic tile flooring.",
      "Sloped wet-area flooring towards the floor trap.",
      "Condensate drainage channel along the freezer bay.",
      "Stainless steel wall lining up to 4 ft behind the counter and sinks.",
      "Washable laminate finish above the stainless steel lining.",
    ]);
    expect(points("Electrical System")).toEqual([
      "Concealed electrical wiring in conduits.",
      "12 electrical power points.",
      "Four dedicated 16 A refrigeration sockets.",
      "One dedicated 20 A soft-serve socket.",
      "Individual equipment circuit protection.",
      "LED panel lights in the customer seating area.",
      "LED display lighting over the freezer bay.",
      "Separate signage circuit.",
      "Proposed 63 A distribution board with MCBs and earth leakage protection.",
      "Final electrical capacity according to connected equipment loads.",
    ]);
    expect(points("Air Conditioning and Ventilation")).toEqual([
      "Provision for two 1.5-ton split AC units.",
      "AC mounting brackets.",
      "Condensate drain sleeves.",
      "Two high-level louvre ventilators.",
      "Low-level extract grille near the freezer bay.",
      "Exhaust fan provision.",
    ]);
    expect(points("Customer Seating")).toEqual([
      "Dedicated indoor dining area.",
      "Two tables and four chairs in the proposed furniture package.",
      "Final furniture placement subject to approved circulation and equipment layout.",
      "Sliding-glass window provision as per final design.",
      "Neutral interior wall finishes.",
      "Warm customer-area lighting.",
    ]);
  });

  it("has the copy's package lists, applications, benefits and order process, word for word", () => {
    expect(ICE_CREAM_PARLOUR_INCLUDED).toEqual([
      "Complete prefabricated steel structure.",
      "Insulated walls and roofing.",
      "Toughened glass frontage and entrance.",
      "Lockable rolling shutter.",
      "Illuminated signage fascia.",
      "Dedicated freezer installation bay.",
      "Refrigeration socket and drainage provisions.",
      "8 ft service counter.",
      "4 ft topping station.",
      "Soft-serve equipment provisions.",
      "Dip-well sink.",
      "Two-basin stainless steel wash sink.",
      "Separate hand-wash basin.",
      "Storage shelves and cupboard.",
      "Menu-board mounting rail.",
      "Anti-skid tiled flooring.",
      "Two tables and four chairs, subject to layout approval.",
      "Internal electrical wiring and lighting.",
      "Internal plumbing and drainage.",
      "Provision for two split AC units.",
      "Interior and exterior finishing.",
    ]);
    expect(ICE_CREAM_PARLOUR_NOT_INCLUDED).toEqual([
      "Ice cream display freezers.",
      "Dipping cabinets.",
      "Chest freezers.",
      "Soft-serve machine.",
      "Waffle and dessert preparation equipment.",
      "Air-conditioning units.",
      "POS machine and computer.",
      "Commercial equipment and utensils.",
      "Ice cream, toppings and consumable stock.",
      "Brand signage lettering and graphics.",
      "Civil foundation work.",
      "External utility connections.",
      "Transportation, unloading and placement.",
    ]);
    expect(ICE_CREAM_PARLOUR_TRANSPORT_NOTE).toBe("Transportation and unloading charges are confirmed separately according to the delivery location.");
    expect(ICE_CREAM_PARLOUR_APPLICATIONS).toEqual([
      "Ice cream brands and franchises.",
      "Independent ice cream businesses.",
      "Gelato businesses.",
      "Frozen dessert businesses.",
      "Soft-serve ice cream counters.",
      "Dessert and takeaway businesses.",
      "Resorts and holiday destinations.",
      "Parks and recreational spaces.",
      "Highway commercial premises.",
      "Petrol stations.",
      "Tourist destinations.",
      "Shopping complexes.",
      "Residential townships.",
    ]);
    expect(ICE_CREAM_PARLOUR_BENEFITS).toEqual([
      {
        heading: "Refrigeration-Ready Design",
        text: "Dedicated electrical circuits and condensate drainage provisions support the installation of commercial refrigeration equipment.",
      },
      {
        heading: "Professional Customer Experience",
        text: "The premium glass frontage, serving counter and comfortable seating area create an attractive commercial environment.",
      },
      {
        heading: "Hygienic Preparation Areas",
        text: "Stainless steel-lined wet areas, washing facilities and drained tiled flooring simplify routine cleaning and maintenance.",
      },
      {
        heading: "Customisable Interior",
        text: "Freezer placement, furniture, equipment positions and signage can be adjusted according to business and franchise requirements before production.",
      },
      {
        heading: "Insulated Construction",
        text: "Insulated walls and roofing help reduce heat transfer, while dedicated air-conditioning provisions support indoor climate management.",
      },
      {
        heading: "Relocatable Commercial Space",
        text: "The structure can be relocated to another suitable site after disconnecting its external utility services.",
      },
    ]);
    expect(ICE_CREAM_PARLOUR_ORDER_PROCESS).toEqual([
      { step: "Submit your enquiry:", text: "Share your delivery PIN code, site photographs and proposed equipment requirements." },
      {
        step: "Layout and quotation approval:",
        text: "We confirm the specifications, freezer arrangement, equipment circuits, furniture layout, transportation costs and manufacturing schedule.",
      },
      {
        step: "Site preparation:",
        text: "Prepare the foundation, water inlet, drainage and appropriate electrical supply according to the approved drawing.",
      },
      {
        step: "Factory manufacturing:",
        text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
      },
      { step: "Transportation and placement:", text: "The completed unit is transported and positioned on the prepared foundation." },
      {
        step: "Handover:",
        text: "Complete the agreed installation and utility connections before installing and commissioning the refrigeration equipment.",
      },
    ]);
    // The excluded equipment the pictures show is excluded in the copy's own list too.
    for (const item of ["Ice cream display freezers.", "Soft-serve machine.", "POS machine and computer.", "Brand signage lettering and graphics."]) {
      expect(ICE_CREAM_PARLOUR_NOT_INCLUDED).toContain(item);
    }
  });

  it("has the owner's ten FAQs, word for word, the price in the last one read from the record", () => {
    expect(ICE_CREAM_PARLOUR_FAQS).toEqual([
      {
        q: "Are the ice cream freezers included in the price?",
        a: "No. The package includes the freezer bay, electrical connections and condensate drainage provisions. Customers can choose suitable commercial freezers separately.",
      },
      {
        q: "Why are separate refrigeration circuits provided?",
        a: "Commercial refrigeration equipment has specific electrical loads, including compressor starting currents. Individual circuit protection helps isolate equipment faults and supports appropriate electrical load management.",
      },
      {
        q: "How many freezers can be installed?",
        a: "The standard package provides an 8 ft freezer bay. The final number depends on the width, ventilation requirements and servicing clearances of the selected equipment.",
      },
      {
        q: "Are two air-conditioning units necessary?",
        a: "The package provides connections for two 1.5-ton split AC units. The actual cooling capacity should be selected according to the local climate, glazing, refrigeration equipment and customer occupancy.",
      },
      {
        q: "Can the design be customised for a franchise brand?",
        a: "Yes. The exterior colour, signage fascia, freezer arrangement, service counter and interior layout can be customised according to the franchise brand's approved requirements.",
      },
      {
        q: "Can a waffle or dessert preparation station be added?",
        a: "Yes. Additional equipment points, preparation surfaces and ventilation can be configured according to the equipment requirements and quoted separately where necessary.",
      },
      {
        q: "Is customer seating included?",
        a: "The proposed package includes two tables and four chairs, subject to the final approved interior layout.",
      },
      {
        q: "Does the flooring accommodate melted ice cream and spills?",
        a: "The anti-skid tiled flooring and integrated drainage are designed to support regular cleaning and management of spills.",
      },
      {
        q: "Can the unit be relocated?",
        a: "Yes. After disconnecting the external utility connections and preparing the equipment for transport, the unit can be moved to another suitable location.",
      },
    ]);
    expect(ICE_CREAM_PARLOUR_GST_FAQ_QUESTION).toBe("Is the price inclusive of GST?");
    // The tenth answer: the copy's sentence with the price box's own figure and the site's one GST rate.
    expect(ownSource).toContain("`Yes. The approved standard package price of ${packagePriceInclGst(price)} includes ${GST_PERCENT_LABEL} GST.`");
    const html = render();
    const triggers = [...html.matchAll(/<button[^>]*>([^<]*)<svg/g)].map((m) => m[1]);
    expect(triggers).toEqual([...ICE_CREAM_PARLOUR_FAQS.map((f) => f.q), ICE_CREAM_PARLOUR_GST_FAQ_QUESTION]);
  });

  it("matches its views and the owner's approved roof: charcoal-grey profiled outer sheet, two tables and four chairs, approved GST wording (owner, 25 Dec)", () => {
    // Owner, 2026-12-25: "Match the roof finish with the reference images", "Ensure the furniture specification and
    // reference images are consistent" and "Remove the word \"proposed\" from the GST FAQ and use \"approved standard
    // package price\"". The views show a charcoal grey profiled steel roof, two tables and four chairs; the package
    // price already covered three tables and 12 chairs, so the smaller set fits it unchanged.
    const html = render();
    const recordText = JSON.stringify(product);
    for (const text of [html, recordText, ownSource]) {
      expect(text).not.toMatch(/cool[- ]roof|white roof/i);
      expect(text).not.toMatch(/three tables|12 chairs|twelve chairs/i);
    }
    expect(spec("Roofing")).toBe("50 mm insulated roofing panels with a charcoal-grey pre-painted profiled steel outer sheet");
    expect(spec("Seating Package")).toBe("Two tables and four chairs, subject to final layout");
    // The owner's approved standard roof specification (2026-12-25): "50 mm insulated roofing panels.
    // Charcoal-grey pre-painted profiled steel outer sheet. No separate white cool-roof coating."
    expect(html).toContain("50 mm insulated roofing panels.");
    expect(html).toContain("Charcoal-grey pre-painted profiled steel outer sheet, as specified in the standard package.");
    expect(html.match(/[Tt]wo tables and four chairs/g)).toHaveLength(4);
    expect(html).toContain("Yes. The approved standard package price of ₹4,27,160 includes 18% GST.");
    expect(html).not.toMatch(/proposed standard package price/i);
    // The price itself is unchanged: ₹3,62,000 before GST, ₹4,27,160 with it.
    expect(quoteOnlyPackagePrice(SKU, false)?.basePrice).toBe(362_000);
  });

  it("shows its approved ₹4,27,160 incl. GST on its catalogue card, however the card rule finds it (owner, 25 Dec)", () => {
    // Owner, 2026-12-25: "Display ₹4,27,160 inclusive of GST on the product page and applicable catalogue cards",
    // and (catalogue card-price fix) "Retain a regression test for its approved price". This holds whether the
    // card reads an entry for this SKU or the general catalogue rule that prices every enquiry-only listing
    // from its product page's price record: only the public card functions are used.
    expect(enquiryCardPrice(ID)).toBe("₹4,27,160");
    expect(enquiryCardPriceNote(ID)).toBe("Incl. GST · ex-works");
    expect(enquiryCardPrice(ID)).toBe(packagePriceInclGst(quoteOnlyPackagePrice(SKU, false)!));
    // Display only: the card price never makes it purchasable.
    expect(isPurchasable(ID)).toBe(false);
  });

  it("is rendered on this product's page only, in lines the page-branch auto-updater accepts", () => {
    expect(view.match(/<PortableIceCreamParlourContent /g)).toHaveLength(1);
    expect(view).toContain('import { PortableIceCreamParlourContent } from "@/components/products/PortableIceCreamParlourContent";');
    // The same patterns as scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES (import, one-line comment, render line).
    const lines = view.split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes("<PortableIceCreamParlourContent />"));
    expect(lines[i]).toMatch(/^\s*\{(?:cs === "[a-z0-9-]+" && )?slug === "[a-z0-9-]+" && <div className="[a-z0-9 -]+"><[A-Z][A-Za-z0-9]*Content \/><\/div>\}$/);
    expect(lines[i - 1]).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    expect(lines.find((l) => l.includes("import { PortableIceCreamParlourContent }"))).toMatch(
      /^import \{ [A-Z][A-Za-z0-9]*Content \} from "@\/components\/products\/[A-Z][A-Za-z0-9]*Content";$/,
    );
  });
});

describe("Portable Ice Cream Parlour: images", () => {
  it("shows the owner's four views in the copy's order, each whole in the gallery's frame", () => {
    expect(product.images).toEqual(GALLERY);
    // The views are 16:9; "cover" would trim the parlour's ends and the roof in the 4:3 frame.
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte under the copy's file names, plus only the IPTC AI source type Google Merchant Center requires", () => {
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

  it("uses the copy's alt texts, word for word, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "20 × 10 ft portable ice cream parlour with mint-green exterior, glass frontage, wooden cladding and illuminated signage",
      "Front view of a portable ice cream parlour with panoramic glass windows, display freezer and customer seating",
      "Rear view of a 20 ft portable ice cream parlour with mint-green corrugated steel panels and charcoal structural framework",
      "Overhead view of a portable ice cream parlour with profiled steel roofing, front canopy and glass entrance",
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
    expect(note).toBe("The display freezer, billing terminal, counter machine and signage lettering shown are not part of the standard package.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Ice Cream Parlour: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and a toughened glass front",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable Ice Cream Parlour: related rails", () => {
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
  const withoutParlour = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("leaves every pinned rail and every Merchant feed product's rail as it was, with no rail exclusion of its own", () => {
    for (const id of Object.keys(PINNED_RELATED_RAILS)) {
      if (!withoutParlour.some((p) => p.id === id)) continue;
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutParlour) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    for (const c of fed) {
      if (!withoutParlour.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutParlour) });
    }
    expect(Object.values(PINNED_RELATED_RAILS).some((ids) => ids.includes(ID))).toBe(false);
    expect(Object.values(RELATED_RAIL_EXCLUSIONS).some((ids) => ids.includes(ID))).toBe(false);
    expect(relatedRailExclusionsFor(ID)).toEqual([]);
  });

  it("gains a place only on rails of pages that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // Which pages gain the tile depends on which other new pages (each appended after id 76 on its own
    // branch) merged first, so the rule is asserted, not a fixed list of pages.
    const fedIds = new Set(feedEligible().map((c) => c.id));
    const gained = withoutParlour.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    for (const id of gained) {
      expect({ id, fed: fedIds.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
