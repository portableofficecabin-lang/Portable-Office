import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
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
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { sellPrice } from "@/lib/pricing/gst";
import {
  PREFAB_LAUNDRY_APPLICATIONS,
  PREFAB_LAUNDRY_AREA_TOTAL,
  PREFAB_LAUNDRY_AREAS,
  PREFAB_LAUNDRY_FAQS,
  PREFAB_LAUNDRY_FOLDING_AREA,
  PREFAB_LAUNDRY_INCLUSIONS,
  PREFAB_LAUNDRY_INTRO,
  PREFAB_LAUNDRY_LAYOUT_NOTE,
  PREFAB_LAUNDRY_LINEN_AREA,
  PREFAB_LAUNDRY_PROSE_NAME,
  PREFAB_LAUNDRY_RELATED_IDS,
  PREFAB_LAUNDRY_STEPS,
  PREFAB_LAUNDRY_WET_AREA,
  PREFAB_LAUNDRY_WET_OPERATIONS,
} from "@/components/products/PrefabLaundryRoomCabinContent";

/**
 * Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store (id 62, POC-PLR-2010): the owner's page copy
 * and images, 2026-12-18.
 *
 * What the page rests on:
 *   - the copy's development instructions: id 62, SKU POC-PLR-2010, slug prefab-laundry-room-cabin,
 *     Office & Site, enquiry-only with "Request a Site Quote" (online checkout disabled, never in the
 *     Merchant feed, in the sitemap), and its pricing rule: display ONE GST-inclusive price only;
 *   - owner, 2026-12-18, "Match the pictures": the copy's enclosed linen room with its own door becomes
 *     open linen shelving beside the folding area, as the three pictures show;
 *   - owner, 2026-12-18, "Note matched to pictures": one gallery note naming what the views show that the
 *     standard price does not include (washing machines, a stainless-steel table and linen);
 *   - the copy's gallery order (main exterior, front, back), with its own alt text; no interior view or
 *     floor plan was supplied, and no visible label (owner rule, 2026-12-15);
 *   - owner's final corrections, 2026-12-18: publish with the three views (an interior goes fourth once
 *     supplied); nothing on the images, and the views identified as design visualisations in the gallery
 *     note (a page-specific exception the owner chose); the enclosed linen room listed as an optional
 *     customisation; the door ("Wide steel door") and windows ("2 nos.") kept as the copy wrote them.
 * Only the GST-inclusive price is published: the draft's "Proposed", the tax breakdown, the rate per
 * square foot and the competitor benchmark stay off the page.
 */

const ID = "62";
const SKU = "POC-PLR-2010";
const SLUG = "prefab-laundry-room-cabin";
const NAME = "Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store";
/** The enclosed linen room, offered as an optional customisation (owner's final corrections, 2026-12-18). */
const ENCLOSED_OPTION = "Enclosed linen room with its own door, in place of the open shelving area.";

/** The copy's gallery order: main exterior (front corner, the cleaned -v2 copy since 2026-12-23), front, back. */
const GALLERY = [
  "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter-v2.webp",
  "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-front.webp",
  "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-rear.webp",
];

const INTRO_FIRST =
  "The 20 × 10 ft Prefab Laundry Room Cabin provides a dedicated space for washing, drying, folding, ironing and storing linen within a single 200 sq ft prefabricated structure.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PrefabLaundryRoomCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Prefab Laundry Room Cabin (POC-PLR-2010): an enquiry-only listing", () => {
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
    // Appended after the Portable Courtyard House (id 60), so every existing product keeps its position.
    // Relative, not "last": ids 59 and 61 (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "60"));
    expect(products.findIndex((p) => p.id === "60")).toBeGreaterThan(-1);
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

  it("uses the owner's H1, meta title and meta description, and the introduction's first paragraph as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Prefab Laundry Room Cabin, 20 × 10 ft, with Linen Store");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "A 20 × 10 ft prefab laundry room with two washer connections, a dryer point, a folding counter and a shelved linen store. ₹3,76,420 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO_FIRST);
  });

  it("targets laundry and linen room terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("prefab laundry room cabin");
    expect(keywords).toHaveLength(11);
    for (const k of keywords) {
      expect({ k, ownTerm: /\blaundry\b|\blinen\b/i.test(k) }).toEqual({ k, ownTerm: true });
      // The copy's reserved terms for other pages.
      expect({
        k,
        otherTerm:
          /toilet|washroom|shower block|bathroom block|canteen|store container|storage container|tool store|workmen accommodation|labour camp|hostel cabin|portable cabin|porta cabin|container/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /laundry|linen room|linen store/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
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
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Laundry and linen rooms for resorts, hostels, workforce accommodation sites and healthcare facilities",
    );
  });

  it("states no certification, warranty or lifespan, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/saman|competitor|images\.openai|nattika|amrutvahini|taimur/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The one place named is the owner's own facility, in the manufacturing step, as written.
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bengaluru"]);
  });
});

describe("Prefab Laundry Room Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹3,76,420", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(319_000);
    expect(sellPrice(price.basePrice)).toBe(376_420);
    expect(packagePriceInclGst(price)).toBe("₹3,76,420");
    expect(packagePriceLine(price)).toBe("Base price · ₹3,76,420 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words", () => {
    expect(price.covers).toBe(
      "Includes cabin, plumbing, electrical provisions, folding counter and linen storage. Washing machines and dryer are optional.",
    );
    expect(price.quotedSeparately).toBe(
      "Transportation, crane hire and placement, the civil foundation, and the external water supply, drainage and electrical connections are quoted separately.",
    );
    // The sentence names every item of the copy's "Quoted separately" list.
    expect(PREFAB_LAUNDRY_INCLUSIONS.quotedSeparately).toHaveLength(6);
    for (const term of ["Transportation", "crane hire and placement", "civil foundation", "water supply", "drainage", "electrical connections"]) {
      expect({ term, inSentence: price.quotedSeparately.includes(term) }).toEqual({ term, inSentence: true });
    }
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the cabin is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the price section with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown, rate per square foot and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["319_000", "319000", "3,76,420", "376420", "376_420", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PrefabLaundryRoomCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PLR-2010"')[0].split("Prefab Laundry Room Cabin (id 62)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "62", sku: "POC-PLR-2010"')[0].split("PREFAB LAUNDRY ROOM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "62",')[0].split("PREFAB LAUNDRY ROOM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"62": {')[0].split("Prefab Laundry Room Cabin (id 62)")[1] ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    expect(sources.commerceRecordComment.length).toBeGreaterThan(100);
    expect(sources.productRecordComment.length).toBeGreaterThan(100);
    expect(sources.seoRecordComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Prefab Laundry Room Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Interior layout – 200 sq ft",
      "Wet laundry area",
      "Folding and ironing area",
      "Linen shelving area",
      "Designed for wet-area operations",
      "Price and inclusions",
      "Included in the price",
      "Optional accessories and customisations",
      "Quoted separately",
      "Request a Site Quote",
      "Suitable applications",
      "Manufacturing, delivery and installation",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("has the introduction's other two paragraphs, with the linen line matched to the pictures", () => {
    expect(PREFAB_LAUNDRY_INTRO).toEqual([
      "Designed for resorts, hospitality properties and workforce accommodation facilities, the cabin combines washer connections, a dryer provision, a utility sink, a folding counter and dedicated linen shelving.",
      "The unit is manufactured with insulated wall panels, moisture-resistant flooring, plumbing connections, electrical provisions and ventilation systems, ready for connection to site utilities.",
    ]);
  });

  it("lays out three areas that add up to the 20 × 10 ft, 200 sq ft cabin", () => {
    expect(PREFAB_LAUNDRY_AREAS.map((a) => [a.name, a.size, a.floorArea])).toEqual([
      ["Wet laundry area", "8 × 10 ft", "80 sq ft"],
      ["Folding and ironing area", "7 × 10 ft", "70 sq ft"],
      ["Linen shelving area", "5 × 10 ft", "50 sq ft"],
    ]);
    expect(PREFAB_LAUNDRY_AREA_TOTAL).toEqual({ size: "20 × 10 ft", floorArea: "200 sq ft" });
    expect(PREFAB_LAUNDRY_AREAS.reduce((n, a) => n + a.lengthFt, 0)).toBe(20);
    expect(PREFAB_LAUNDRY_AREAS.reduce((n, a) => n + Number.parseInt(a.floorArea, 10), 0)).toBe(200);
    for (const a of PREFAB_LAUNDRY_AREAS) expect(a.size).toBe(`${a.lengthFt} × 10 ft`);
    expect(PREFAB_LAUNDRY_LAYOUT_NOTE).toBe(
      "Proposed conceptual layout. Final dimensions and machine clearances are subject to drawing approval.",
    );
  });

  it("matches the pictures: open linen shelving as standard, with the enclosed linen room only as an option", () => {
    expect(PREFAB_LAUNDRY_LINEN_AREA).toEqual([
      "Dedicated 5 × 10 ft linen shelving area, open to the folding area.",
      "Four-tier slatted shelving on both walls.",
      "Storage for clean bedsheets, towels, uniforms and other linen.",
    ]);
    const linenFaq = PREFAB_LAUNDRY_FAQS.find((f) => /linen/i.test(f.q))!;
    expect(linenFaq).toEqual({
      q: "Can the linen storage area be enlarged?",
      a: "Yes. The internal layout can be modified to increase linen storage capacity, or the shelving area can be enclosed as a separate linen room. An additional dedicated linen cabin can also be supplied.",
    });
    expect(PREFAB_LAUNDRY_INCLUSIONS.included).toContain("Linen shelving area and racks.");
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Linen Storage")).toBe("5 × 10 ft open shelving area beside the folding counter");
    expect(spec("Configuration")).toBe("Washing area, folding and ironing area, and linen shelving");
    // Owner's final corrections: the enclosed room is an optional customisation, never the standard build.
    expect(PREFAB_LAUNDRY_INCLUSIONS.optional.at(-1)).toBe(ENCLOSED_OPTION);
    expect(PREFAB_LAUNDRY_INCLUSIONS.included.join(" ")).not.toMatch(/enclosed/i);
    // Everything a buyer reads, except the FAQ and the optional item that offer enclosure. (The meta
    // keywords are search terms, not a description of the cabin, so they are not part of this check.)
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource.replace(linenFaq.a, "").replace(ENCLOSED_OPTION, ""),
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(/enclosed|separate access door|separate linen|linen (storage )?room\b(?! cabin)|storage room/i);
  });

  it("has the copy's area lists, wet-area provisions and inclusions, word for word", () => {
    expect(PREFAB_LAUNDRY_WET_AREA).toHaveLength(8);
    expect(PREFAB_LAUNDRY_WET_AREA[0]).toBe("Two washing machine bays.");
    expect(PREFAB_LAUNDRY_WET_AREA[7]).toBe("Wide steel entrance door for equipment movement.");
    // Owner confirmed on 2026-12-18 (final corrections): keep the copy's door and window count as written.
    const specValue = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect({ door: specValue("Main Door"), windows: specValue("Windows") }).toEqual({ door: "Wide steel door", windows: "2 nos." });
    expect(PREFAB_LAUNDRY_FOLDING_AREA).toEqual([
      "6 ft laminate folding counter.",
      "Counter height of approximately 36 inches.",
      "Electrical ironing point.",
      "Shelf for ironing equipment.",
      "Hanging rail for pressed clothes and uniforms.",
      "Adequate lighting and ventilation.",
    ]);
    expect(PREFAB_LAUNDRY_WET_OPERATIONS.items).toHaveLength(10);
    expect(PREFAB_LAUNDRY_WET_OPERATIONS.specNote).toBe(
      "Final electrical and plumbing specifications should be confirmed against the selected machine models and site requirements.",
    );
    expect(PREFAB_LAUNDRY_INCLUSIONS.included).toHaveLength(13);
    expect(PREFAB_LAUNDRY_INCLUSIONS.optional).toEqual([
      "Washing machines and dryer.",
      "Additional washing machine bay.",
      "Stainless steel folding counter.",
      "Split air conditioner.",
      "Geyser.",
      "Additional storage racks.",
      "Commercial laundry equipment connections.",
      ENCLOSED_OPTION,
    ]);
    expect(PREFAB_LAUNDRY_INCLUSIONS.quotedSeparately).toEqual([
      "Transportation.",
      "Crane hire and placement.",
      "Civil foundation.",
      "External water supply connection.",
      "External drainage connection.",
      "External electrical connection.",
    ]);
    // The technical specification table is the page's Specifications table, row for row (31 rows with the layout row).
    expect(product.specifications).toHaveLength(31);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "20 × 10 ft" });
  });

  it("has the copy's four applications, five steps and six FAQs", () => {
    expect(PREFAB_LAUNDRY_APPLICATIONS.map((a) => a.title)).toEqual([
      "Resorts and hospitality properties",
      "Hostels and PG accommodation",
      "Workforce accommodation sites",
      "Healthcare facilities",
    ]);
    expect(PREFAB_LAUNDRY_STEPS.map((s) => s.lead)).toEqual([
      "Requirement confirmation",
      "Layout approval",
      "Factory manufacturing",
      "Transportation and placement",
      "Utility connections",
    ]);
    expect(PREFAB_LAUNDRY_FAQS.map((f) => f.q)).toEqual([
      "How many beds can one laundry cabin serve?",
      "Are washing machines and dryers included in the price?",
      "Can commercial washing machines be installed?",
      "Where does the wastewater go?",
      "Can the linen storage area be enlarged?",
      "Does the cabin require a foundation?",
    ]);
  });

  it("links the copy's three related listings, each only while it is in the catalogue, by name without its size", () => {
    expect(PREFAB_LAUNDRY_RELATED_IDS).toEqual(["50", "59", "61"]);
    expect(content).toContain("RELATED_IDS.map((id) => getProductById(id)).filter(");
    expect(content).toContain("{related.length > 0 && (");
    expect(content).toContain("<Link href={getProductDetailPath(p)}");
    expect(PREFAB_LAUNDRY_PROSE_NAME("Resort Reception Cabin, 20 × 10 ft, with Check-in Counter")).toBe("Resort Reception Cabin");
    expect(PREFAB_LAUNDRY_PROSE_NAME("Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store")).toBe("Prefab Laundry Room Cabin");
    expect(PREFAB_LAUNDRY_PROSE_NAME("Prefab Farm Stay Cottage")).toBe("Prefab Farm Stay Cottage");
    // The Workers' Camp Package (id 50) is on main, so at least that link always renders.
    expect(getProductById("50")).toBeDefined();
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PrefabLaundryRoomCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PrefabLaundryRoomCabinContent /></div>}`);
  });
});

describe("Prefab Laundry Room Cabin: images", () => {
  it("shows the owner's three views in the copy's order, whole (they are 16:9)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    const unedited = "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter.webp";
    expect(product.images).not.toContain(unedited);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(unedited);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", unedited)));
    expect(served.droppedSha256).toBe("d559300bc0395e3c65e62c76c2c3ceaf11b9b2fe207ad49b88772625f4b0f441");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-front.webp": "57edb90caa9482daf542ababbbe2ec7e3bfd16b794cecc1dfe39edf7e145fdae",
      "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-rear.webp": "6be3e90a1f9a9696dc7f3d3c3340a67d13582beeee7d06cd46309e7c03ca1489",
      "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter-v2.webp": "929864e13885617746801672e493d8bd28181a4c0ae33e0bcd392acd982f9883",
    };
    expect(Object.keys(DROPPED_SHA256).sort()).toEqual([...GALLERY].sort());
    for (const src of GALLERY) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      expect({ src, webp: buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: DROPPED_SHA256[src] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    }
  });

  it("uses the owner's alt text, never calls a view a photo, and shows no label", () => {
    // The rear alt no longer names the external water connection, which is quoted separately (2026-12-22).
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "20 × 10 ft prefab laundry and linen room cabin with steel framework and insulated wall panels",
      "Front view of prefab laundry cabin with steel entrance door and glazed window",
      "Rear view of insulated laundry room cabin",
    ]);
    expect(GALLERY.map((src) => getImageAltText(src)).join(" ")).not.toMatch(/external water/i);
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

  it("identifies the views as design visualisations in a separate gallery note, shown in full, and keeps the included-items note", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "These images are design visualisations of the cabin. The washing machines, stainless-steel table and linen shown are not part of the standard cabin price.",
    );
    // The label filter keeps every word, so both sentences render under the gallery.
    expect(visibleImageCaption(note)).toBe(note);
    // Said once, in the note: no alt, label, badge or page text repeats it, and no other provenance word appears.
    expect(note!.match(/visualisation/gi)).toHaveLength(1);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });

  it("shows the three views until an interior is supplied (owner, 2026-12-18: publish with three)", () => {
    expect(GALLERY).toHaveLength(3);
    expect(GALLERY.map((src) => basename(src))).toEqual([
      "prefab-laundry-room-cabin-three-quarter-v2.webp",
      "prefab-laundry-room-cabin-front.webp",
      "prefab-laundry-room-cabin-rear.webp",
    ]);
  });
});

describe("Prefab Laundry Room Cabin: the portable cabin range card", () => {
  it("joins Office & Site with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
