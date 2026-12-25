// FIRST: makes this test process an isolated Merchant test environment with the ATM Cabin switched on
// (fixture values only), before anything below loads the catalogue.
import "@/test/switchOnAtmConversion";
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable, offerProductIdFor } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getProductGalleryNote } from "./productImageCaptions";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { quoteOnlyPackagePrice, skusWithQuoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill } from "./quoteOnlyAvailabilityPill";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS } from "./merchantLiveOffers";
import { DELIVERY_SENTENCES, DISPATCH_WINDOW_TEXT, INSTALLATION_NAME, fixedPriceText } from "./productBuyingFacts";
import { DELIVERY_WORKING_DAYS, DISPATCH_WORKING_DAYS } from "./shippingZones";
import { gstAmount, sellPrice } from "@/lib/pricing/gst";
import { ONE_PER_ORDER_TERMS, isSingleUnitOfferSku } from "@/lib/pricing/singleUnitOffers";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { isConversionCandidate, isConversionCandidateActive } from "@/lib/commerce/conversionActivation";
import { cleanEnvWith } from "@/test/conversionFixtures";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import {
  ATM_CABIN_APPLICATIONS,
  ATM_CABIN_FAQS,
  ATM_CABIN_INTERNAL_LAYOUT,
  ATM_CABIN_NOT_INCLUDED,
  ATM_CABIN_NOT_INCLUDED_NOTE,
  ATM_CABIN_ONLINE_FAQS,
  ATM_CABIN_ONLINE_PACKAGE_INCLUDES_NOTE,
  ATM_CABIN_ONLINE_PRICE_AND_DELIVERY,
  ATM_CABIN_ONLINE_REQUEST_A_QUOTATION,
  ATM_CABIN_ONLINE_SITE_PREPARATION,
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
 * Portable ATM Cabin, 8 × 8 ft (id 80, POC-ATM-0808): the owner's page copy and images, 2026-12-24, SOLD
 * ONLINE, as an isolated test environment that passes every activation check sees it (owner, 2026-12-25: "APPROVAL
 * — TEST-ONLY MERCHANT CONVERSION SAFEGUARD"; src/lib/commerce/conversionActivation.ts). Production, and every
 * other process, has the enquiry-only release instead (portableAtmCabin.test.ts), until the separate production
 * activation. The images are the same in both and are tested there.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive price, the overview, "Key Features",
 *     "Internal Layout", "Construction and Technical Specifications" with the sentence under it,
 *     "Standard Package Includes", "Items Not Included", "Price and Delivery", "Suitable Applications",
 *     "Site Preparation and Installation", six FAQs and "Request a Quotation";
 *   - SOLD ONLINE on the owner's final approval (2026-12-25, with "I approve changing the protected Merchant
 *     purchase flow." for this SKU only; enquiry-only from launch): kind "product", priceConfirmed true,
 *     basePrice 101000, so ₹1,19,180 incl. 18% GST is the one figure of the buy box, cart, checkout, Razorpay
 *     order, JSON-LD Offer and Merchant feed, where it is appended as exactly one new item;
 *   - one cabin per order (singleUnitOffers.ts): two or more, or the cabin with other products, go to a
 *     quotation, on the page, in the cart and checkout and in the order route;
 *   - the shared dispatch window (7–10 working days, Monday to Saturday, from the required advance payment and
 *     confirmation of specifications; transit additional) and the shared PIN-zone transport, unchanged;
 *   - the copy's "Request a Quote": the quotation route for what is not sold online;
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

describe("Portable ATM Cabin (POC-ATM-0808): sold online, one cabin per order (switched on, as in an isolated test environment)", () => {
  it("is switched on in this process only through the full isolated-test configuration", () => {
    expect({ candidate: isConversionCandidate(SKU), active: isConversionCandidateActive(SKU) }).toEqual({ candidate: true, active: true });
    expect(process.env.MERCHANT_CONVERSION_TEST_ENVIRONMENT).toBe("isolated-merchant-test");
    expect(process.env.RAZORPAY_KEY_ID?.startsWith(["rzp", "test", ""].join("_"))).toBe(true);
    expect(process.env.NEXT_PUBLIC_SUPABASE_URL).not.toContain("qsrlfsjtuymuhvwnsegq");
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

  it("is sold online at the owner's one approved price, ₹1,19,180 incl. GST (owner, 2026-12-25)", () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice, inStock: c.inStock }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: true,
      basePrice: 101_000,
      inStock: true,
    });
    // Basic ₹1,01,000, GST 18% ₹18,180, final ₹1,19,180 inclusive of GST (owner, 2026-12-25).
    expect(gstAmount(c.basePrice)).toBe(18_180);
    expect(sellPrice(c.basePrice)).toBe(119_180);
    expect(fixedPriceText(ID)).toBe("₹1,19,180");
    // One price: no indicative, struck-through, rental or second figure.
    expect(c.showIndicativePrice).toBeUndefined();
    expect(c.compareAtBasePrice).toBeUndefined();
    expect(c.priceBasis ?? "outright").toBe("outright");
    expect(isPurchasable(ID)).toBe(true);
    expect(isOutrightSale(ID)).toBe(true);
    // No legacy catalogue price either: the one figure comes from productCommerce.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    expect(offerProductIdFor(ID)).toBe(ID);
  });

  it("joins the Merchant feed as exactly one new item, after every offer already in it, at the same price", async () => {
    expect(feedEligible().filter((x) => x.id === ID || x.sku === SKU)).toHaveLength(1);
    // The 27 frozen offers are untouched; the ATM cabin joins the new offers beside them.
    expect(MERCHANT_LIVE_SKUS.has(SKU)).toBe(false);
    expect(MERCHANT_BATCH_SKUS.has(SKU)).toBe(true);
    const xml = await merchantFeedGET().text();
    const items = xml.split("<item>").slice(1);
    const ids = items.map((item) => item.match(/<g:id>([^<]+)<\/g:id>/)?.[1]);
    expect(ids.filter((id) => id === SKU)).toHaveLength(1);
    const at = ids.indexOf(SKU);
    for (const other of [...MERCHANT_LIVE_SKUS, ...MERCHANT_BATCH_SKUS].filter((s) => s !== SKU)) {
      expect({ other, before: ids.indexOf(other) > -1 && ids.indexOf(other) < at }).toEqual({ other, before: true });
    }
    const item = items[at];
    expect(item).toContain(`<g:title>${NAME}</g:title>`);
    expect(item).toContain(`<g:link>https://portableofficecabin.com/products/${SLUG}</g:link>`);
    expect(item).toContain(`<g:image_link>https://portableofficecabin.com${GALLERY[0]}</g:image_link>`);
    expect(item).toContain("<g:availability>in_stock</g:availability>");
    expect(item).toContain("<g:price>119180.00 INR</g:price>");
    expect(item).not.toMatch(/<g:sale_price>/);
    // The handling time is the shared dispatch window (7–10 working days), as the page states.
    expect(item).toContain(`<g:min_handling_time>${DISPATCH_WORKING_DAYS.min}</g:min_handling_time>`);
    expect(item).toContain(`<g:max_handling_time>${DISPATCH_WORKING_DAYS.max}</g:max_handling_time>`);
    // No second figure: the item's text names no ₹ amount (the price is <g:price> alone).
    expect(item).not.toMatch(/₹|\bRs\.?\s?\d|lakh/i);
  });

  it("adds exactly that one item: every other item, and the feed's head and tail, are byte for byte the switched-off feed", async () => {
    // The switched-off feed (production's state), from a fresh process with no activation-related variable.
    // GET() logs its summary line to stdout first, so the child marks where the feed itself starts.
    const offOutput = execFileSync(
      process.execPath,
      ["--import", "tsx", "--import", "./scripts/asset-stub-register.mjs", "--input-type=module", "-e",
        'const r = await import("./app/api/merchant-feed/route.ts"); const xml = await r.GET().text(); process.stdout.write("\\n@@FEED@@\\n" + xml);'],
      { cwd: process.cwd(), env: cleanEnvWith(process.env, {}) as NodeJS.ProcessEnv, encoding: "utf8", timeout: 120_000, maxBuffer: 64 * 1024 * 1024 },
    );
    const marker = "\n@@FEED@@\n";
    expect(offOutput.split(marker)).toHaveLength(2);
    const off = offOutput.slice(offOutput.indexOf(marker) + marker.length);
    expect(off.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    const on = await merchantFeedGET().text();
    const parts = (xml: string) => {
      const items = [...xml.matchAll(/<item>[\s\S]*?<\/item>/g)].map((m) => m[0]);
      return { head: xml.slice(0, xml.indexOf("<item>")), tail: xml.slice(xml.lastIndexOf("</item>") + "</item>".length), items };
    };
    const a = parts(off);
    const b = parts(on);
    expect(a.items).toHaveLength(30);
    expect(a.items.some((i) => i.includes(`<g:id>${SKU}</g:id>`))).toBe(false);
    expect(b.items).toHaveLength(31);
    expect(b.items.slice(0, 30)).toEqual(a.items);
    expect(b.items[30]).toContain(`<g:id>${SKU}</g:id>`);
    expect({ head: b.head === a.head, tail: b.tail === a.tail }).toEqual({ head: true, tail: true });
  });

  it("is sold one cabin per order: the rule covers it, and the page says so", () => {
    expect(isSingleUnitOfferSku(SKU)).toBe(true);
    expect(content).toContain("{online && isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}");
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    expect(html).toContain(`<p data-one-per-order="${SKU}">${ONE_PER_ORDER_TERMS}</p>`);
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
      "8 × 8 ft portable ATM cabin with a reinforced machine bay, toughened glass front, UPS space and split AC provision. ATM machine and AC not included.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    // Like the other cabins sold online one per order, the description types no ₹ figure and offers no quote.
    expect(seo.description).not.toMatch(/₹|request a quote/i);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "An 8 × 8 ft portable ATM cabin with a reinforced machine bay, toughened glass front and entrance door, UPS cabinet space and split AC provision. One cabin per online order.",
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

  it("states the shared delivery window, the one the feed's handling time and the template's dispatch line use (owner, 2026-12-25)", () => {
    const c = getCommerce(ID)!;
    // Dispatch within 7–10 working days (Monday to Saturday), plus transit: the shared windows, unchanged.
    expect(DISPATCH_WORKING_DAYS).toEqual({ min: 7, max: 10 });
    expect(DISPATCH_WINDOW_TEXT).toBe("7–10 working days");
    expect(c.deliveryDays).toBe(`${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days`);
    expect(c.size).toBe("8 × 8 ft (64 sq ft)");
    // No longer built to brief: the template's dispatch line and shipping terms are the shared ones of every
    // cabin sold online, read from shippingZones.ts.
    expect(c.kind).not.toBe("custom");
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    expect(quoteOnlyDeliveryNote(SKU, true)).toBeUndefined();
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Portable Cabins");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    // The key-spec strip shows the shared delivery window, never "written quotation".
    const chipsHtml = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce: c }));
    expect(chipsHtml).toContain(c.deliveryDays!);
    expect(chipsHtml).not.toMatch(/written quotation/i);
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Bank and white-label ATM installations at petrol pumps, hospitals, colleges, factories, commercial buildings, housing societies and bus terminals",
    );
    // A small load: the copy's own row.
    expect(spec("Transportation")).toBe("Proposed light commercial vehicle");
  });

  it("states no certification, warranty or lifespan, types no delivery term of its own, and names no other business or dispatch place", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO|RBI)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    // Free delivery, the transport zones and the dispatch window are the shared facts (productBuyingFacts.ts),
    // read at render, never typed here.
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/working days?|\d+\s?°\s?C|same[- ]day/i);
    // The dispatch place is not yet confirmed (owner, 2026-12-25: "Confirm the actual dispatch location before
    // Merchant activation"), so the page names none.
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi|Tamil Nadu|Karnataka|\byard\b|our factory/i);
  });
});

describe("Portable ATM Cabin: the price, one figure from the commerce record", () => {
  it("shows no display-only price: the enquiry-only release's record is not used while it is sold online", () => {
    // The record stays for the enquiry-only release (everywhere else); a purchasable SKU never gets it.
    expect(skusWithQuoteOnlyPackagePrice()).toContain(SKU);
    expect(quoteOnlyPackagePrice(SKU, isPurchasable(ID))).toBeUndefined();
    // The same figure as the online price, so neither state can ever show another one.
    expect(sellPrice(quoteOnlyPackagePrice(SKU, false)!.basePrice)).toBe(sellPrice(getCommerce(ID)!.basePrice));
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("the copy's price line reads the buy box's own figure, and the component itself has no buy path", () => {
    // The buy box prints sellPrice(commerce.basePrice) (ProductDetailServer), the figure fixedPriceText reads.
    expect(view).toContain("{formatINR(sellPrice(commerce.basePrice))}");
    // The page renders the component with no props: the one render-line form the page-branch auto-updater
    // accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES).
    expect(view).toContain('{slug === "portable-atm-cabin" && <div className="mt-16"><PortableAtmCabinContent /></div>}');
    expect(atmCabinPackagePrice()).toBeNull();
    expect(ownSource).toContain("const onlinePrice = isPurchasable(ID) ? fixedPriceText(ID) : undefined;");
    expect(ownSource.match(/fixedPriceText\(/g)).toHaveLength(1);
    // The component types no figure: the one it shows is the commerce record's.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|basePrice/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    expect(html).toContain(`<strong class="font-semibold text-foreground">Standard package price: ${fixedPriceText(ID)} inclusive of GST.</strong>`);
    expect(html.match(/₹[\d,]+/g)).toEqual(["₹1,19,180"]);
    // The test-only prop for the enquiry-only record changes nothing while the cabin is sold online.
    expect(renderToStaticMarkup(React.createElement(PortableAtmCabinContent, { packagePrice: null }))).toBe(html);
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
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "80", sku: "POC-ATM-0808"')[0].split("PORTABLE ATM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "80",')[0].split("PORTABLE ATM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"80": {')[0].split("Portable ATM Cabin, 8 × 8 ft (id 80)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-atm-cabin-front-corner.webp"')[0].split("Portable ATM Cabin, 8 × 8 ft (id 80")[1] ?? "",
    };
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
      { label: "Entrance Door", value: "Toughened glass door; door hardware confirmed with the specifications, before manufacturing" },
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
      { label: "Front Shutter", value: "If required, confirmed with the specifications, before manufacturing" },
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
    // Sold online, the section is the route for what is not sold online: two or more, or with other products.
    expect(html).toContain(ATM_CABIN_ONLINE_REQUEST_A_QUOTATION);
    expect(html).not.toContain(`>${ATM_CABIN_REQUEST_A_QUOTATION}<`);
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
  });

  it("sold online, replaces only the quotation-only lines: what the price covers, dispatch, transport and the quote route (owner, 2026-12-25)", () => {
    expect(ATM_CABIN_ONLINE_PACKAGE_INCLUDES_NOTE).toBe(
      "Door hardware, and a front rolling shutter if required, are confirmed with you when the specifications are confirmed, before manufacturing.",
    );
    expect(ATM_CABIN_ONLINE_PRICE_AND_DELIVERY).toEqual([
      "The price covers the standard cabin enclosure and the standard fittings listed above. It does not include the ATM machine, banking equipment, UPS equipment, CCTV cameras, the split AC unit, bank branding and signage, specialised security equipment or bank-specific customisations.",
      "Dispatched within 7–10 working days (Monday to Saturday), counted from receipt of the required advance payment and confirmation of specifications. Transit time to your PIN code is additional.",
      `${DELIVERY_SENTENCES} Unloading is not part of the transport charge: add the optional ${INSTALLATION_NAME} at checkout, which includes a crane or hydra for a standard single-unit placement, or arrange unloading at your site.`,
    ]);
    // Every exclusion the owner listed (2026-12-25) is named.
    for (const item of ["ATM machine", "banking equipment", "bank branding and signage", "specialised security equipment", "bank-specific customisations"]) {
      expect({ item, named: ATM_CABIN_ONLINE_PRICE_AND_DELIVERY[0].includes(item) }).toEqual({ item, named: true });
    }
    // The transport facts are checkout's own (zone 1 free, the other zones charged by delivery zone at checkout).
    expect(DELIVERY_SENTENCES).toMatch(/^Free delivery to PIN codes beginning /);
    expect(ATM_CABIN_ONLINE_SITE_PREPARATION).toEqual(
      ATM_CABIN_SITE_PREPARATION.map((step, i) => (i === 2 ? "We confirm the specifications with you; the cabin is dispatched within 7–10 working days (Monday to Saturday)." : step)),
    );
    expect(ATM_CABIN_ONLINE_REQUEST_A_QUOTATION).toBe(
      "For two or more cabins, other products in the same order, or bank-specific fittings, contact us with your ATM machine specification, required fittings and delivery location for a detailed quotation.",
    );
    // The rendered page uses them, in place of the quotation-only lines, and never says "written quotation".
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent)).replace(/&amp;/g, "&");
    for (const line of [ATM_CABIN_ONLINE_PACKAGE_INCLUDES_NOTE, ...ATM_CABIN_ONLINE_PRICE_AND_DELIVERY, ...ATM_CABIN_ONLINE_SITE_PREPARATION.map((s) => s.replace(/'/g, "&#x27;"))]) {
      expect({ line, shown: html.includes(line) }).toEqual({ line, shown: true });
    }
    for (const line of [ATM_CABIN_PACKAGE_INCLUDES_NOTE, ...ATM_CABIN_PRICE_AND_DELIVERY, ATM_CABIN_SITE_PREPARATION[2]]) {
      expect({ line, shown: html.includes(line) }).toEqual({ line, shown: false });
    }
    expect(html).not.toMatch(/written quotation|in writing/i);
    expect(JSON.stringify(product)).not.toMatch(/written quotation|in writing|on enquiry/i);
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
    // Sold online, only the security answer changes: no written quotation, and specialised security equipment excluded.
    expect(ATM_CABIN_ONLINE_FAQS.map((f) => f.q)).toEqual(ATM_CABIN_FAQS.map((f) => f.q));
    expect(ATM_CABIN_ONLINE_FAQS.filter((f, i) => f.a !== ATM_CABIN_FAQS[i].a)).toEqual([
      {
        q: "What security features are provided?",
        a: "The cabin includes toughened glass frontage and CCTV wiring provisions. A front rolling shutter, if required, is confirmed with you when the specifications are confirmed, before manufacturing. Specialised security equipment is not included and can be quoted separately.",
      },
    ]);
  });

  it("promises no unconfirmed door hardware or shutter, says what the price leaves out, and states the 1,200 kg load for the machine bay only, with its conditions (owner, 2026-12-24)", () => {
    const html = renderToStaticMarkup(React.createElement(PortableAtmCabinContent));
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify(getCommerce(ID)),
      getProductGalleryNote(SLUG) ?? "",
      html,
    ].join(" ");
    // No named door hardware is promised, and the shutter is never "lockable" or part of the package.
    expect(own).not.toMatch(/push[- ]?bar|panic bar|\bcloser\b|door closer|lockable/i);
    expect(ATM_CABIN_PACKAGE_INCLUDES.some((line) => /shutter|hardware|handle|lock/i.test(line))).toBe(false);
    expect(product.features.some((line) => /shutter|hardware|handle|lock/i.test(line))).toBe(false);
    expect(spec("Entrance Door")).toBe("Toughened glass door; door hardware confirmed with the specifications, before manufacturing");
    expect(spec("Front Shutter")).toBe("If required, confirmed with the specifications, before manufacturing");
    // Every sentence on the page that names the shutter or door hardware says it is confirmed in the written quotation.
    const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
    const named = text.split(/(?<=\.)\s/).filter((s) => /shutter|door hardware/i.test(s));
    expect(named.length).toBeGreaterThanOrEqual(2);
    // Every sentence on the page naming the shutter or door hardware has it confirmed with the specifications, before manufacturing.
    for (const s of named) expect({ s, confirmed: /confirmed with (?:you when )?the specifications(?: are confirmed)?, before manufacturing/.test(s) }).toEqual({ s, confirmed: true });
    expect(html).toMatch(new RegExp(`Standard Package Includes[\\s\\S]*${ATM_CABIN_ONLINE_PACKAGE_INCLUDES_NOTE}[\\s\\S]*Items Not Included`));
    // What the price leaves out (owner, 2026-12-25) is said directly after the price line and in "Items Not Included".
    const exclusion = ATM_CABIN_ONLINE_PRICE_AND_DELIVERY[0];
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
    // The only times stated are the shared ones: the 7–10 working-day dispatch window (twice on the page) and the
    // key-spec delivery window it adds transit to (the commerce record). No other manufacturing or delivery time.
    const times = own.match(/\b\d+\s*(?:-|to|–)?\s*\d*\s*(?:working |business )?(?:days?|weeks?|months?)\b/gi) ?? [];
    expect([...times].sort()).toEqual(
      [`${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days`, DISPATCH_WINDOW_TEXT, DISPATCH_WINDOW_TEXT].sort(),
    );
    expect(text).toContain(`Dispatched within ${DISPATCH_WINDOW_TEXT} (Monday to Saturday), counted from receipt of the required advance payment and confirmation of specifications. Transit time to your PIN code is additional.`);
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

describe("Portable ATM Cabin: one cabin per order, in the cart, checkout and order route (moved here from singleUnitOffers.test.ts)", () => {
  const ZONES = ["560058", "636001", "682001", "400001"];
  const item = (productId: string, quantity = 1) => ({ productId, quantity, name: getProductById(productId)?.name });
  const idOfSku = (sku: string) => products.find((p) => getCommerce(p.id)?.sku === sku)!.id;
  const EXISTING = products.find((p) => MERCHANT_LIVE_SKUS.has(getCommerce(p.id)?.sku ?? ""))!.id;
  const QUOTE_ONLY = products.find((p) => !!getCommerce(p.id) && !isPurchasable(p.id))!.id;

  it("×1 on its own is payable in every zone, with or without installation, at ₹1,19,180", () => {
    for (const pincode of ZONES) for (const wantsInstallation of [false, true]) {
      const t = computeTotals({ items: [item(ID)], pincode, wantsInstallation });
      expect({ pincode, wantsInstallation, quotationRequired: t.quotationRequired, payable: t.payable }).toEqual({ pincode, wantsInstallation, quotationRequired: null, payable: true });
      expect(t.itemsSubtotal).toBe(119_180);
    }
  });

  it("×2 or ×3 goes to a quotation, with the figures unchanged", () => {
    for (const quantity of [2, 3]) {
      const t = computeTotals({ items: [item(ID, quantity)], pincode: "560058" });
      expect(t.payable).toBe(false);
      expect(t.quotationRequired).toBe(`${NAME} is sold online one cabin per order. For ${quantity} cabins, please request a quotation.`);
      expect(t.lines[0].lineTotal).toBe(119_180 * quantity);
    }
  });

  it("with an existing Merchant product, a quote-only product or another one-per-order cabin goes to a quotation", () => {
    for (const other of [EXISTING, QUOTE_ONLY, idOfSku("POC-CMR-2010"), idOfSku("POC-RRC-2010"), idOfSku("POC-ECR-2010")]) {
      for (const items of [[item(ID), item(other)], [item(other), item(ID)]]) {
        const t = computeTotals({ items, pincode: "636001" });
        expect({ other, payable: t.payable }).toEqual({ other, payable: false });
        expect(t.quotationRequired).toMatch(/is sold online on its own, one cabin per order\. For this combination, please request a quotation\.$/);
      }
    }
  });
});

describe("Portable ATM Cabin: the portable cabin range card", () => {
  it("joins Shops at its one online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "8 × 8 ft (64 sq ft)",
      construction: "Mild-steel frame, 50 mm insulated sandwich panels and a toughened glass front",
      price: 119_180,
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

  it("keeps its own row pinned to the row it shows on main, as the other cabins sold online do (owner, 2026-12-25)", () => {
    expect(PINNED_RELATED_RAILS[ID]).toEqual(["1", "7", "9"]);
    expect(railOf(ID)).toEqual(["1", "7", "9"]);
    // The row it pins is the category rotation's own row, so pinning it changed nothing on the page.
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
