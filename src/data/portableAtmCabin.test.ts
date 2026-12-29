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
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote, imageTitleFromAlt } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, CONCEPT_VIEW_LABEL, SHOW_IMAGE_LABELS, visibleImageCaption, visibleImageLabel } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, packagePriceNote, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill } from "./quoteOnlyAvailabilityPill";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { MERCHANT_BATCH_SKUS } from "./merchantLiveOffers";
import { CONVERSION_CANDIDATES, isConversionCandidate, isConversionCandidateActive } from "@/lib/commerce/conversionActivation";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { ONE_PER_ORDER_TERMS } from "@/lib/pricing/singleUnitOffers";
import { sellPrice } from "@/lib/pricing/gst";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import {
  ATM_CABIN_APPLICATIONS,
  ATM_CABIN_FAQS,
  ATM_CABIN_INTERNAL_LAYOUT,
  ATM_CABIN_NOT_INCLUDED,
  ATM_CABIN_NOT_INCLUDED_NOTE,
  ATM_CABIN_PACKAGE_INCLUDES,
  ATM_CABIN_PACKAGE_INCLUDES_NOTE,
  ATM_CABIN_PRICE_AND_DELIVERY,
  ATM_CABIN_REQUEST_A_QUOTATION,
  ATM_CABIN_SITE_PREPARATION,
  ATM_CABIN_SPECIFICATIONS_NOTE,
  PortableAtmCabinContent,
  atmCabinPackagePrice,
} from "@/components/products/PortableAtmCabinContent";

// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the components
// rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

/**
 * Portable ATM Cabin, 8 × 8 ft (id 80, POC-ATM-0808): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive price, the overview, "Key Features",
 *     "Internal Layout", "Construction and Technical Specifications" with the sentence under it,
 *     "Standard Package Includes", "Items Not Included", "Price and Delivery", "Suitable Applications",
 *     "Site Preparation and Installation", six FAQs and "Request a Quotation";
 *   - the copy's "Available to Order | Request a Quote": the availability pill every product shows, and a
 *     quotation route (pricing, transportation and dispatch timelines confirmed in writing): enquiry-only
 *     (kind "custom", priceConfirmed false, basePrice 0), never fed, one display-only GST-inclusive price;
 *   - the owner's three views, the front three-quarter view first, then the front and the back;
 *   - no meta title, description or keywords in the copy: they are drawn from it, with no term another page
 *     owns (no keyword cannibalisation, owner rule 2026-11-05).
 * Only the GST-inclusive price is published.
 */

const ID = "80";
const SKU = "POC-ATM-0808";
const SLUG = "portable-atm-cabin";
const NAME = "Portable ATM Cabin, 8 × 8 ft, Glass Front with AC Provision";

/** Front three-quarter, front, back. */
const GALLERY = [
  "/images/products/portable-atm-cabin/portable-atm-cabin-front-corner.webp",
  "/images/products/portable-atm-cabin/portable-atm-cabin-front.webp",
  "/images/products/portable-atm-cabin/portable-atm-cabin-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (3) and (1) as dropped). The served copies keep their VP8 picture
 *  data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["02c31936c28f4784", "35d918c784c8a41e", "570baa82cef7c8a8"];

const OVERVIEW =
  "Our 8 × 8 ft Portable ATM Cabin provides a compact, prefabricated enclosure designed for banks, ATM operators, commercial establishments and public facilities.\n\n" +
  "The cabin features a reinforced ATM machine bay, toughened glass frontage, insulated walls and roof, anti-skid flooring, UPS cabinet space, CCTV wiring provisions and a provision for split air conditioning.\n\n" +
  "Its compact footprint makes it suitable for petrol pump forecourts, commercial properties, hospitals, colleges, factories and residential communities.\n\n" +
  "The cabin is supplied with the specified interior finishes and electrical fittings, ready for site placement and ATM equipment installation.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableAtmCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

/*
 * This file runs with no activation, as production does: the ATM Cabin is a Merchant conversion candidate
 * (src/lib/commerce/conversionActivation.ts, owner 2026-12-25) and is switched off, so every line here is the
 * enquiry-only release (#558). src/data/portableAtmCabinOnline.test.ts runs the same page switched on, as an
 * isolated test environment would.
 */
describe("Portable ATM Cabin (POC-ATM-0808): an enquiry-only listing", () => {
  it("is a Merchant conversion candidate, switched off here as in production, so it is its enquiry-only release", () => {
    // Its own entry in the shared registry (the shared switch test checks only rules every entry must meet).
    expect(CONVERSION_CANDIDATES[SKU]).toEqual({ productId: ID, name: "Portable ATM Cabin, 8 × 8 ft" });
    expect({ candidate: isConversionCandidate(SKU), active: isConversionCandidateActive(SKU) }).toEqual({ candidate: true, active: false });
    expect(MERCHANT_BATCH_SKUS.has(SKU)).toBe(false);
    expect(product.shortDescription).toBe(
      "An 8 × 8 ft portable ATM cabin with a reinforced machine bay, toughened glass front and entrance door, UPS cabinet space and split AC provision. Supplied on enquiry.",
    );
    // No sold-online wording reaches the page: no one-per-order sentence, no dispatch window, no checkout terms.
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    expect(html).not.toContain(ONE_PER_ORDER_TERMS);
    expect(html).not.toContain("data-one-per-order");
    expect(html).not.toMatch(/working days|at checkout|when the specifications are confirmed|Monday to Saturday/i);
  });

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

  it("rejects a direct backend purchase: the order calculation skips the cabin, so nothing is payable", () => {
    // The cart, checkout and Razorpay order route all price through computeTotals(); the order route refuses any
    // order with a skipped line. Moved here from the shared switch test, which holds no product's own checks.
    for (const quantity of [1, 2]) {
      const t = computeTotals({ items: [{ productId: ID, quantity }], pincode: "560058", wantsInstallation: true });
      expect({ quantity, payable: t.payable, lines: t.lines.length, skipped: t.skipped.map((s) => s.productId) }).toEqual({ quantity, payable: false, lines: 0, skipped: [ID] });
    }
  });

  it("shows the copy's \"Available to Order\" as the availability pill every product shows", () => {
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
    expect(showsAvailabilityPill(SKU, isPurchasable(ID))).toBe(true);
  });

  it("uses the owner's H1 as the title, a description drawn from the copy, and the copy's overview", () => {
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
      "8 × 8 ft portable ATM cabin with a reinforced machine bay, toughened glass front, UPS space and split AC provision. ₹1,19,180 incl. GST. Request a quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "An 8 × 8 ft portable ATM cabin with a reinforced machine bay, toughened glass front and entrance door, UPS cabinet space and split AC provision. Supplied on enquiry.",
    );
  });

  it("targets ATM cabin terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "portable atm cabin",
      "atm cabin",
      "prefab atm cabin",
      "atm cabin 8 x 8 ft",
      "readymade atm cabin",
      "atm room cabin",
      "portable atm enclosure",
      "atm cabin manufacturer india",
      "atm cabin price",
      "bank atm cabin",
    ]);
    // Terms other pages own: the security and guard cabins (ids 6, 26), the ticket counter (70), the kiosk and
    // shop cabins (48), the CCTV monitoring room (68), the glass-front office (76) and the broad portable /
    // porta cabin, container and office terms.
    const OTHER =
      /security|guard|toll|police|ticket|billing|kiosk|\bshop\b|showroom|retail|cctv|monitoring|camera|portable cabin|porta cabin|container|office/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /\batm\b/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    const OWN = /\batm\b/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: timelines are confirmed in the written quotation, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("8 × 8 ft (64 sq ft)");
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
      "Bank and white-label ATM installations at petrol pumps, hospitals, colleges, factories, commercial buildings, housing societies and bus terminals",
    );
    // A small load: the copy's own row.
    expect(spec("Transportation")).toBe("Proposed light commercial vehicle");
  });

  it("states no certification, warranty, lifespan, free delivery or fixed dispatch time, and names no other business or dispatch place", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO|RBI)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/working days?|\d+\s?°\s?C|same[- ]day/i);
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory/i);
  });
});

describe("Portable ATM Cabin: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹1,19,180", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(101_000);
    expect(sellPrice(price.basePrice)).toBe(119_180);
    expect(packagePriceInclGst(price)).toBe("₹1,19,180");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹1,19,180 including 18% GST");
  });

  it("says what the standard price leaves out (owner, 2026-12-24), then what is confirmed for the delivery PIN code, in the copy's words", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.covers).toBeUndefined();
    expect(price.quotedSeparately).toBe(
      "The standard package price does not include the ATM machine, UPS equipment, CCTV cameras, the split AC unit or bank branding. Transportation, unloading and placement charges are confirmed according to the delivery PIN code and site conditions.",
    );
    expect(packagePriceNote(price)).toBe(price.quotedSeparately);
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the ATM cabin is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's price line reads the price box's own record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(view).toContain("const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);");
    // The page renders the component with no props: the one render-line form the page-branch auto-updater
    // accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES).
    expect(view).toContain('{slug === "portable-atm-cabin" && <div className="mt-16"><PortableAtmCabinContent /></div>}');
    // The component makes the price box's call itself (no offer product stands in for this page), so the
    // two figures are the same record.
    expect(offerProductIdFor(ID)).toBe(ID);
    expect(atmCabinPackagePrice()).toEqual(quoteOnlyPackagePrice(getCommerce(ID)!.sku, isPurchasable(ID)));
    expect(atmCabinPackagePrice()).toEqual(price);
    expect(ownSource).toContain("quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null");
    expect(ownSource.match(/quoteOnlyPackagePrice\(/g)).toHaveLength(1);
    // Twice: the price box's record, and the switch to the sold-online lines, which is off here.
    expect(ownSource.match(/isPurchasable\(/g)).toHaveLength(2);
    expect(ownSource).toContain("const onlinePrice = isPurchasable(ID) ? fixedPriceText(ID) : undefined;");
    // The component types no figure: the one it shows is that record.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|basePrice/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    expect(html).toContain('<strong class="font-semibold text-foreground">Standard package price: ₹1,19,180 inclusive of GST.</strong>');
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹1,19,180"]);
    // Without a record (for example once the ATM cabin is sold online) the line is left out, never a stale figure.
    const bare = renderToStaticMarkup(React.createElement(PortableAtmCabinContent, { packagePrice: null }));
    expect(bare).not.toContain("₹");
    expect(bare).not.toContain("Standard package price");
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate and the machine bay's 1,200 kg load, which the owner confirmed (2026-12-24).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["101_000", "101000", "1,19,180", "119180", "119_180", "18%", "1,200"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableAtmCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-ATM-0808"')[0].split("Portable ATM Cabin, 8 × 8 ft (id 80)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "80", sku: "POC-ATM-0808"')[0].split("PORTABLE ATM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "80",')[0].split("PORTABLE ATM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"80": {')[0].split("Portable ATM Cabin, 8 × 8 ft (id 80)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-atm-cabin-front-corner.webp"')[0].split("Portable ATM Cabin, 8 × 8 ft (id 80")[1] ?? "",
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

describe("Portable ATM Cabin: the owner's copy", () => {
  it("has the copy's key features and construction and technical specifications, word for word and in order", () => {
    expect(product.features).toEqual([
      "Compact 64 sq ft prefabricated enclosure.",
      "Reinforced floor section for ATM machine installation.",
      "Toughened glass front and entrance door.",
      "Insulated sandwich panel walls and roof.",
      "Dedicated UPS cabinet space.",
      "Two CCTV wiring points.",
      "Illuminated front signage band.",
      "Split AC mounting and electrical provision.",
      "Anti-skid flooring.",
      "Relocatable cabin construction.",
    ]);
    expect(product.specifications).toEqual([
      { label: "External Dimensions", value: "8 × 8 ft" },
      { label: "Floor Area", value: "64 sq ft" },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Frame", value: "Painted mild steel framework" },
      { label: "Columns and Roof Members", value: "Proposed 50 × 50 mm steel sections" },
      { label: "Wall Panels", value: "50 mm insulated sandwich panels" },
      { label: "Roof Panels", value: "50 mm insulated sandwich panels" },
      { label: "Front Elevation", value: "10 mm toughened glass" },
      { label: "Entrance Door", value: "Toughened glass door; door hardware confirmed in your written quotation" },
      { label: "Door and Glass Frames", value: "Powder-coated aluminium" },
      { label: "Machine Bay", value: "Reinforced flooring with cable conduit and anchor provisions" },
      {
        label: "Machine Bay Load Capacity",
        value:
          "Reinforced floor section designed for a machine load of up to 1,200 kg, subject to the approved structural design, machine footprint, load distribution and anchoring requirements",
      },
      { label: "Floor Structure", value: "Steel joists with 18 mm cement board" },
      { label: "Floor Finish", value: "Anti-skid vinyl flooring" },
      { label: "Door Threshold", value: "Proposed 50 mm threshold ramp" },
      { label: "Lighting", value: "2 LED panel lights" },
      { label: "Electrical Points", value: "2 × 16 A and 2 × 6 A" },
      { label: "Distribution Board", value: "MCBs and earth leakage protection" },
      { label: "UPS Space", value: "2 ft cabinet space with dedicated circuit" },
      { label: "CCTV", value: "2 camera wiring provisions" },
      { label: "Signage", value: "Illuminated front signage band" },
      { label: "AC Provision", value: "Bracket, drain sleeve and power point" },
      { label: "Front Shutter", value: "If required, confirmed in your written quotation" },
      { label: "Estimated Cabin Weight", value: "Approximately 1.2 tonnes" },
      { label: "Transportation", value: "Proposed light commercial vehicle" },
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(product.specifications.find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label))?.value).toBe("8 × 8 ft");
  });

  it("keeps the owner's sections below the specifications in order, the table's closing sentence first, with one quote button to the contact page", () => {
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    // The sentence under the copy's specifications table opens the component, directly below the template's table.
    expect(html.startsWith(`<div class="space-y-16"><p data-specifications-note="${SLUG}" class="-mt-10 text-sm text-muted-foreground">${ATM_CABIN_SPECIFICATIONS_NOTE}</p>`)).toBe(true);
    expect(ATM_CABIN_SPECIFICATIONS_NOTE).toBe(
      "Final structural, electrical and equipment installation details are subject to the approved ATM machine model and site requirements.",
    );
    const h2 = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((m) => m[1]);
    expect(h2).toEqual([
      "Internal Layout",
      "Standard Package Includes",
      "Items Not Included",
      "Price and Delivery",
      "Suitable Applications",
      "Site Preparation and Installation",
      "Frequently Asked Questions",
      "Request a Quotation",
    ]);
    const h3 = [...html.matchAll(/<h3 class="font-display[^>]*>([^<]*)<\/h3>/g)].map((m) => m[1]);
    expect(h3).toEqual(["ATM Machine Bay", "Customer Lobby", "UPS Cabinet Space", "CCTV Provision", "Signage", "Air Conditioning Provision"]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // The button after the "Request a Quotation" heading carries the copy's "Request a Quote".
    const at = ownSource.indexOf("Request a Quotation");
    expect(ownSource.indexOf("Request a Quote <ChevronRight", at)).toBeGreaterThan(at);
    expect(html).toContain(ATM_CABIN_REQUEST_A_QUOTATION);
  });

  it("has the copy's internal layout, package lists, price and delivery, applications and site preparation, word for word", () => {
    expect(ATM_CABIN_INTERNAL_LAYOUT).toEqual([
      {
        area: "ATM Machine Bay",
        points: [
          "Proposed 3 ft deep machine bay along the rear wall.",
          "Reinforced floor section designed for a machine load of up to 1,200 kg, subject to the approved structural design, machine footprint, load distribution and anchoring requirements.",
          "Cable conduit and machine anchoring provisions.",
        ],
      },
      {
        area: "Customer Lobby",
        points: ["Approximately 5 × 8 ft customer area.", "Anti-skid vinyl flooring.", "Proposed 900 mm clear entrance width.", "LED ceiling lighting."],
      },
      {
        area: "UPS Cabinet Space",
        points: ["Approximately 2 ft wide cabinet space.", "Ventilated cabinet arrangement.", "Dedicated 16 A electrical point."],
      },
      {
        area: "CCTV Provision",
        points: ["Two camera installation points.", "Concealed conduit and junction box.", "Provision for monitoring the ATM machine and entrance."],
      },
      {
        area: "Signage",
        points: ["Illuminated front signage band.", "Approximately 1 ft 6 in high.", "Plain signage panel suitable for the customer's branding."],
      },
      {
        area: "Air Conditioning Provision",
        points: [
          "Mounting bracket for a 1-ton split AC.",
          "Drain sleeve and dedicated 16 A electrical point.",
          "AC unit available at an additional quoted price.",
        ],
      },
    ]);
    expect(ATM_CABIN_PACKAGE_INCLUDES).toEqual([
      "Complete prefabricated ATM cabin.",
      "Insulated walls and roof.",
      "Toughened glass frontage and entrance door.",
      "Reinforced ATM machine bay.",
      "Anti-skid flooring.",
      "Standard electrical wiring and lighting.",
      "Distribution board with electrical protection.",
      "UPS cabinet space.",
      "CCTV wiring provisions.",
      "Illuminated signage panel.",
      "AC mounting and electrical provision.",
    ]);
    expect(ATM_CABIN_PACKAGE_INCLUDES_NOTE).toBe("Door hardware, and a front rolling shutter if required, are confirmed in your written quotation.");
    expect(ATM_CABIN_NOT_INCLUDED).toEqual([
      "ATM machine.",
      "UPS equipment.",
      "CCTV cameras and recording equipment.",
      "Split air conditioning unit.",
      "Bank-specific branding and signage graphics.",
      "External power supply connection.",
      "Site foundation and earthing system.",
      "Transportation, unloading and placement charges.",
    ]);
    expect(ATM_CABIN_NOT_INCLUDED_NOTE).toBe("Additional equipment and services can be quoted separately.");
    expect(ATM_CABIN_PRICE_AND_DELIVERY).toEqual([
      "The standard package price does not include the ATM machine, UPS equipment, CCTV cameras, the split AC unit or bank branding.",
      "Transportation, unloading and placement charges are confirmed according to the delivery PIN code and site conditions.",
      "Manufacturing, dispatch and installation timelines are confirmed in your written quotation.",
    ]);
    expect(ATM_CABIN_APPLICATIONS).toEqual([
      "Bank ATM installations.",
      "White-label ATM operators.",
      "Petrol pumps and highway facilities.",
      "Hospitals and healthcare campuses.",
      "Colleges and educational institutions.",
      "Industrial factories.",
      "Commercial buildings.",
      "Apartment complexes and housing societies.",
      "Bus terminals and public facilities.",
    ]);
    expect(ATM_CABIN_SITE_PREPARATION).toEqual([
      "Share the delivery PIN code, site photographs and ATM machine model.",
      "Our team reviews the cabin layout and equipment installation requirements.",
      "We confirm pricing, transportation and dispatch timelines in writing.",
      "Prepare the foundation, electrical connection and earthing arrangements according to the approved drawings.",
      "The completed cabin is transported to the site for placement.",
      "The bank's authorized equipment installer installs and commissions the ATM machine, UPS and other equipment.",
    ]);
    expect(ATM_CABIN_REQUEST_A_QUOTATION).toBe(
      "Contact us with your ATM machine specification, required fittings and delivery location for a detailed quotation.",
    );
    // The price box and the "Price and Delivery" section say the same things: what the standard price leaves out, and transport.
    expect(quoteOnlyPackagePrice(SKU, false)!.quotedSeparately).toBe(`${ATM_CABIN_PRICE_AND_DELIVERY[0]} ${ATM_CABIN_PRICE_AND_DELIVERY[1]}`);
  });

  it("has the owner's six FAQs, word for word", () => {
    expect(ATM_CABIN_FAQS).toEqual([
      {
        q: "Can the cabin support an ATM machine?",
        a: "The cabin includes a reinforced machine bay: a reinforced floor section designed for a machine load of up to 1,200 kg, subject to the approved structural design, machine footprint, load distribution and anchoring requirements. This capacity applies to the machine bay only, not to the rest of the cabin floor.",
      },
      {
        q: "Is the cabin suitable for bank ATM installations?",
        a: "It is designed to accommodate common ATM installation requirements, including glass frontage, UPS space, electrical provisions, CCTV points and signage. Bank-specific requirements are reviewed before manufacturing.",
      },
      {
        q: "Is air conditioning included in the price?",
        a: "The standard package includes AC mounting, drainage and electrical provisions. The split AC unit can be supplied at an additional quoted price.",
      },
      {
        q: "Can two ATM machines fit inside this cabin?",
        a: "The 8 × 8 ft model is intended for one ATM machine. Larger 10 × 8 ft or 12 × 8 ft cabins can be quoted for multiple-machine arrangements.",
      },
      {
        q: "What security features are provided?",
        a: "The cabin includes toughened glass frontage and CCTV wiring provisions. A front rolling shutter and additional security equipment can be specified according to the bank's requirements and are confirmed in your written quotation.",
      },
      {
        q: "Can the ATM cabin be relocated?",
        a: "Yes. After the ATM equipment and service connections are safely removed, the cabin can be transported to another suitable location.",
      },
    ]);
  });

  it("promises no unconfirmed door hardware or shutter, says what the standard price leaves out, and states the 1,200 kg load for the machine bay only, with its conditions (owner, 2026-12-24)", () => {
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify(getCommerce(ID)),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductGalleryNote(SLUG) ?? "",
      html,
    ].join(" ");
    // No named door hardware is promised, and the shutter is never "lockable" or part of the package.
    expect(own).not.toMatch(/push[- ]?bar|panic bar|\bcloser\b|door closer|lockable/i);
    expect(ATM_CABIN_PACKAGE_INCLUDES.some((line) => /shutter|hardware|handle|lock/i.test(line))).toBe(false);
    expect(product.features.some((line) => /shutter|hardware|handle|lock/i.test(line))).toBe(false);
    expect(spec("Entrance Door")).toBe("Toughened glass door; door hardware confirmed in your written quotation");
    expect(spec("Front Shutter")).toBe("If required, confirmed in your written quotation");
    // Every sentence on the page that names the shutter or door hardware says it is confirmed in the written quotation.
    const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
    const named = text.split(/(?<=\.)\s/).filter((s) => /shutter|door hardware/i.test(s));
    expect(named.length).toBeGreaterThanOrEqual(2);
    for (const s of named) expect({ s, confirmed: s.includes("confirmed in your written quotation") }).toEqual({ s, confirmed: true });
    expect(html).toMatch(new RegExp(`Standard Package Includes[\\s\\S]*${ATM_CABIN_PACKAGE_INCLUDES_NOTE}[\\s\\S]*Items Not Included`));
    // The ATM machine, UPS equipment, CCTV cameras, AC unit and bank branding are out of the standard price: said
    // in the price box, directly after the price line and in "Items Not Included".
    const exclusion = "The standard package price does not include the ATM machine, UPS equipment, CCTV cameras, the split AC unit or bank branding.";
    expect(packagePriceNote(quoteOnlyPackagePrice(SKU, false)!).startsWith(exclusion)).toBe(true);
    expect(html).toContain(`Standard package price: ₹1,19,180 inclusive of GST.</strong></p><p>${exclusion}</p>`);
    for (const item of ["ATM machine.", "UPS equipment.", "CCTV cameras and recording equipment.", "Split air conditioning unit.", "Bank-specific branding and signage graphics."]) {
      expect(ATM_CABIN_NOT_INCLUDED).toContain(item);
    }
    // The machine bay's load (owner, 2026-12-24): designed for a machine load of up to 1,200 kg, always with the
    // owner's conditions, and stated for the reinforced machine bay only, never for the whole cabin floor.
    const conditions = "subject to the approved structural design, machine footprint, load distribution and anchoring requirements";
    const bay = `Reinforced floor section designed for a machine load of up to 1,200 kg, ${conditions}`;
    expect(spec("Machine Bay Load Capacity")).toBe(bay);
    expect(spec("Machine Load Capacity")).toBeUndefined();
    expect(product.specifications.filter((s) => /load|\bkg\b/i.test(`${s.label} ${s.value}`)).map((s) => s.label)).toEqual(["Machine Bay Load Capacity"]);
    expect(ATM_CABIN_INTERNAL_LAYOUT.find((a) => a.area === "ATM Machine Bay")?.points).toContain(`${bay}.`);
    expect(ATM_CABIN_INTERNAL_LAYOUT.filter((a) => a.points.some((p) => p.includes("1,200"))).map((a) => a.area)).toEqual(["ATM Machine Bay"]);
    expect(ATM_CABIN_FAQS[0].a).toBe(
      `The cabin includes a reinforced machine bay: a ${bay.charAt(0).toLowerCase()}${bay.slice(1)}. This capacity applies to the machine bay only, not to the rest of the cabin floor.`,
    );
    expect(ATM_CABIN_FAQS.slice(1).some((f) => /1,200|\bkg\b/i.test(`${f.q} ${f.a}`))).toBe(false);
    // The layout's "Reinforced floor construction." point repeated the bay's sentence; the owner had it removed (2026-12-24).
    expect(`${html} ${JSON.stringify(product)} ${JSON.stringify(ATM_CABIN_INTERNAL_LAYOUT)}`).not.toMatch(/reinforced floor construction/i);
    expect(ATM_CABIN_INTERNAL_LAYOUT.find((a) => a.area === "ATM Machine Bay")?.points).toEqual([
      "Proposed 3 ft deep machine bay along the rear wall.",
      `${bay}.`,
      "Cable conduit and machine anchoring provisions.",
    ]);
    // Every weight in kg is that figure, and every sentence stating it carries all of its conditions, names the
    // machine bay or its reinforced floor section, and never gives the figure to the cabin floor as a whole.
    const kg = own.match(/\d[\d,.]*\s?(?:kg|kilo\w*)/gi) ?? [];
    expect(kg).toEqual(["1,200 kg", "1,200 kg", "1,200 kg"]);
    expect((own.match(/1,?200/g) ?? []).length).toBe(kg.length);
    expect(`${content} ${JSON.stringify(product)}`).not.toMatch(/\b1200\b/);
    const record = product.specifications.map((s) => `${s.label}: ${s.value}.`).join(" ");
    const stated = `${text} ${record}`.split(/(?<=\.)\s/).filter((s) => s.includes("1,200"));
    expect(stated).toHaveLength(3);
    for (const s of stated) {
      expect({
        s,
        conditions: s.includes(conditions),
        bay: /machine bay|reinforced floor section/i.test(s),
        wholeFloor: /(?:cabin|whole|entire|total) floor|floor area|per (?:sq|square)/i.test(s),
      }).toEqual({ s, conditions: true, bay: true, wholeFloor: false });
    }
    // No manufacturing or delivery time is promised: timelines are confirmed in the written quotation.
    expect(own).not.toMatch(/\b\d+\s*(?:-|to|–)?\s*\d*\s*(?:working |business )?(?:days?|weeks?|months?)\b/i);
    expect(ATM_CABIN_PRICE_AND_DELIVERY).toContain("Manufacturing, dispatch and installation timelines are confirmed in your written quotation.");
  });

  it("is rendered on this product's page only, in lines the page-branch auto-updater accepts", () => {
    expect(view.match(/<PortableAtmCabinContent /g)).toHaveLength(1);
    expect(view).toContain('import { PortableAtmCabinContent } from "@/components/products/PortableAtmCabinContent";');
    // The same patterns as scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES (import, one-line comment, render line).
    const lines = view.split(/\r?\n/);
    const i = lines.findIndex((l) => l.includes("<PortableAtmCabinContent />"));
    expect(lines[i]).toMatch(/^\s*\{(?:cs === "[a-z0-9-]+" && )?slug === "[a-z0-9-]+" && <div className="[a-z0-9 -]+"><[A-Z][A-Za-z0-9]*Content \/><\/div>\}$/);
    expect(lines[i - 1]).toMatch(/^\s*\{\/\*[^*]*\*\/\}$/);
    expect(lines.find((l) => l.includes("import { PortableAtmCabinContent }"))).toMatch(
      /^import \{ [A-Z][A-Za-z0-9]*Content \} from "@\/components\/products\/[A-Z][A-Za-z0-9]*Content";$/,
    );
  });
});

describe("Portable ATM Cabin: images", () => {
  it("shows the owner's three views, front three-quarter first, in the gallery's own 4:3 frame", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBeUndefined();
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const raw = readFileSync(file);
      const bytes = raw.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      // VP8X canvas: 1448 × 1086, the 4:3 views as dropped.
      expect({ src, w: raw.readUIntLE(24, 3) + 1, h: raw.readUIntLE(27, 3) + 1 }).toEqual({ src, w: 1448, h: 1086 });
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

  it("classifies the renders as concept views, with alts matched to the pictures, never a photo, and no visible badge", () => {
    // Owner's final image display policy (2026-12-25): no badge, label or overlay on any image; keep the
    // classification and the C2PA / IPTC provenance; never call an AI image a photograph.
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Concept view of the 8 × 8 ft portable ATM cabin with a dark grey steel frame, white corrugated side walls, a toughened glass front and entrance door, and a blue signage band",
      "Concept view of the portable ATM cabin's front: a fixed toughened glass panel and a glass entrance door with a long pull handle, under the blue signage band",
      "Concept view of the portable ATM cabin's rear: a plain white corrugated wall in a dark grey steel frame, with the blue band along the top",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, conceptAlt: alt.startsWith("Concept view of the ") }).toEqual({ src, conceptAlt: true });
      expect({ src, otherWording: /photo|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation/i.test(alt) }).toEqual({ src, otherWording: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: true, card: false });
      expect(CONCEPT_VIEW_IMAGES[name]).toMatch(/OpenAI C2PA content credentials on the supplied original \(2026-12-24\); IPTC trainedAlgorithmicMedia/);
      // No label record of its own; the internal classification alone gives getImageBadge its value, and no
      // badge is ever shown (SHOW_IMAGE_LABELS stays false).
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src), visible: visibleImageLabel(getImageBadge(src)) })
        .toEqual({ src, label: undefined, badge: CONCEPT_VIEW_LABEL, visible: undefined });
      // The one place the alt wording could show: the hover tooltip. The gallery's title is
      // imageTitleFromAlt(alt), and OptimizedImage shows it through visibleImageCaption, which drops the opening.
      const tooltip = visibleImageCaption(imageTitleFromAlt(alt));
      expect({ src, tooltip }).toEqual({ src, tooltip: `T${alt.slice("Concept view of t".length)}` });
      expect({ src, tooltipLabel: /concept|reference|render|illustrat|photo/i.test(tooltip ?? "") }).toEqual({ src, tooltipLabel: false });
    }
    expect(SHOW_IMAGE_LABELS).toBe(false);
    expect(read("src/components/OptimizedImage.tsx")).toContain("const imgTitle = visibleImageCaption(title");
    expect(read("src/views/ProductDetailServer.tsx")).toContain("return { alt: altText, title: imageTitleFromAlt(altText) };");
  });

  it("carries the one note of what is included, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The ATM machine and the signage lettering shown are not part of the standard package.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable ATM Cabin: the portable cabin range card", () => {
  it("joins Shops, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "8 × 8 ft (64 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and a toughened glass front",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable ATM Cabin: related rails", () => {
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
  const withoutAtm = products.filter((p) => p.id !== ID);

  it("applies the template's rule: a pinned row first, otherwise the category rotation", () => {
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
  });

  it("leaves every pinned rail and every Merchant feed product's rail as it was, with no rail exclusion of its own", () => {
    for (const id of Object.keys(PINNED_RELATED_RAILS)) {
      if (!withoutAtm.some((p) => p.id === id)) continue;
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutAtm) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    for (const c of fed) {
      if (!withoutAtm.some((p) => p.id === c.id)) continue;
      expect({ id: c.id, rail: railOf(c.id) }).toEqual({ id: c.id, rail: railOf(c.id, withoutAtm) });
    }
    expect(Object.values(PINNED_RELATED_RAILS).some((ids) => ids.includes(ID))).toBe(false);
    expect(Object.values(RELATED_RAIL_EXCLUSIONS).some((ids) => ids.includes(ID))).toBe(false);
    expect(relatedRailExclusionsFor(ID)).toEqual([]);
  });

  it("keeps its own row pinned to the category rotation's own row, so the pin changes nothing on the page", () => {
    expect(PINNED_RELATED_RAILS[ID]).toEqual(["1", "7", "9"]);
    expect(railOf(ID)).toEqual(["1", "7", "9"]);
    const siblings = products.filter((p) => p.categorySlug === product.categorySlug);
    const i = siblings.findIndex((p) => p.id === ID);
    expect([...siblings.slice(i + 1), ...siblings.slice(0, i)].slice(0, 3).map((p) => p.id)).toEqual(["1", "7", "9"]);
  });

  it("gains a place only on rails of pages that are neither fed nor pinned, and is a hand-picked cross-sell nowhere", () => {
    // Which pages gain the tile depends on which other new pages (each appended after id 76 on its own
    // branch) merged first, so the rule is asserted, not a fixed list of pages.
    const fedIds = new Set(feedEligible().map((c) => c.id));
    const gained = withoutAtm.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id);
    expect(gained.length).toBeGreaterThan(0);
    for (const id of gained) {
      expect({ id, fed: fedIds.has(id), pinned: id in PINNED_RELATED_RAILS }).toEqual({ id, fed: false, pinned: false });
    }
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
