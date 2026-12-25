import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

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
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill, skusWithoutAvailabilityPill } from "./quoteOnlyAvailabilityPill";
import { sellPrice } from "@/lib/pricing/gst";
import {
  RESTAURANT_CABIN_APPLICATIONS,
  RESTAURANT_CABIN_FAQS,
  RESTAURANT_CABIN_LAYOUT,
  RESTAURANT_CABIN_LAYOUT_NOTE,
  RESTAURANT_CABIN_MANUFACTURING,
  RESTAURANT_CABIN_NOT_INCLUDED,
  RESTAURANT_CABIN_OPTIONAL,
  RESTAURANT_CABIN_PACKAGE,
  RESTAURANT_CABIN_PACKAGE_SCOPE,
  RESTAURANT_CABIN_QUOTE,
  RESTAURANT_CABIN_STEPS,
} from "@/components/products/PortableRestaurantCabinContent";

/**
 * Portable Restaurant Cabin – 40 × 12 ft (id 78, POC-PRC-4012): the owner's page copy and images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive ex-works price, the introduction, Key
 *     Features, Proposed Interior Layout, Technical Specifications, Standard Package Includes, Items Not
 *     Included, Optional Customisation, Applications, Pricing, Manufacturing and Delivery, Ordering
 *     Process, ten FAQs and Request a Quote;
 *   - enquiry-only ("Request a Quote"; transport quoted for the delivery PIN code; freight for a 40 ft,
 *     12 ft-wide unit not yet confirmed): kind "custom", priceConfirmed false, basePrice 0, never fed;
 *   - owner, 2026-12-24, "Copy + one note": the copy stays as written, the alts name only what each view
 *     shows, and one gallery note says what the standard package includes;
 *   - owner, 2026-12-24, "2, 1, 3, 4": the front three-quarter view, the front, the dining interior and the
 *     rear wall;
 *   - id 78 (77 is the Container Coffee Shop's, on its own branch), filed with the portable cabins and
 *     shown in the Shops group of the portable cabin range, beside the Container Cafe and Restaurant (47);
 *   - owner, 2026-12-24, confirming ₹9,26,300 incl. GST as the display price: enquiry-only with "Available
 *     to Order" and the existing enquiry buttons; one sentence sets the included fittings and furniture
 *     apart from what the pictures only show; transportation and placement confirmed separately; no
 *     unconfirmed manufacturing, dispatch or delivery commitment; the 29 fed entries unchanged;
 *   - owner, PR #555: that sentence approved; the copy's proposed manufacturing time replaced by "Manufacturing
 *     and dispatch schedules will be confirmed in your written quotation, …"; transportation, unloading and
 *     placement quoted for the delivery PIN code and the transportation route.
 * Only the GST-inclusive price is published.
 */

const ID = "78";
const SKU = "POC-PRC-4012";
const SLUG = "portable-restaurant-cabin";
const NAME = "Portable Restaurant Cabin – 40 × 12 ft";
const TITLE = "Portable Restaurant Cabin – 40 × 12 ft | Kitchen and 24 Seats";

/** The order the owner chose: front three-quarter, front, dining interior, rear. */
const GALLERY = [
  "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front-corner.webp",
  "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front.webp",
  "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-interior.webp",
  "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-rear.webp",
];

/** The owner's dropped files, byte for byte (cabin (2), (1), (3) and (4)). */
const GALLERY_SHA256 = [
  "2ef81e7dbcb4367330fa17644250cda6d37e5c265dadcc20dfdd5d1f471cd486",
  "9a09b62418c531eb4eb3a889d63392d5e5c33d7bbd0c130568e661abde735b8d",
  "9ba385a45309d93ef375adfff97dda96123d85717476abe261dca9870f5ba21d",
  "b63d3dc35845af371c3aa9ced5a09e979a72e0146336d2b0fcfc60a844ef89e1",
];

const INTRO =
  "Establish your restaurant with our premium 40 × 12 ft Portable Restaurant Cabin, designed with a dedicated kitchen, modern dining area and comfortable seating for up to 24 customers.\n\n" +
  "Manufactured with a durable mild steel structure, insulated walls, panoramic glass windows and attractive exterior finishes, this prefabricated restaurant provides a practical alternative to conventional construction.\n\n" +
  "The 480 sq. ft. restaurant cabin features a dedicated cooking and food preparation area, stainless steel exhaust hood, service counter, hand-wash station and customer dining area. It is suitable for commercial properties, highway restaurants, resorts, industrial facilities and independent food businesses.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableRestaurantCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const ownText = () =>
  [
    JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
    JSON.stringify(getProductSEO(ID, product.name)),
    JSON.stringify({ size: getCommerce(ID)!.size, material: getCommerce(ID)!.material, bestFor: getCommerce(ID)!.bestFor, note: getCommerce(ID)!.note }),
    JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
    getProductGalleryNote(SLUG) ?? "",
    ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ownSource,
  ].join(" ");

describe("Portable Restaurant Cabin (POC-PRC-4012): an enquiry-only listing", () => {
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

  it("reads Available to Order, like every product, while staying enquiry-only (owner, 2026-12-24)", () => {
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
    // The pill on the gallery's main image needs inStock; the one beside the delivery line needs the SKU
    // off the no-pill list. Neither makes the cabin purchasable.
    expect(getCommerce(ID)!.inStock).toBe(true);
    expect(skusWithoutAvailabilityPill()).not.toContain(SKU);
    expect(showsAvailabilityPill(SKU, isPurchasable(ID))).toBe(true);
    // The enquiry route stays: the custom kind keeps the WhatsApp and Call buttons, and the copy's own
    // Request a Quote button goes to the contact page.
    expect(content).toContain('href="/contact"');
    expect(content).toContain('aria-label="Request a Quote for the Portable Restaurant Cabin"');
  });

  it("uses the owner's H1 and introduction, with a meta title and description drawn from the copy", () => {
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
      "A 40 × 12 ft portable restaurant cabin with a 12 × 12 ft kitchen, exhaust hood, six tables and 24 chairs, and panoramic glass windows. ₹9,26,300 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
    expect(product.shortDescription).toBe(
      "A 40 × 12 ft portable restaurant cabin with a dedicated 12 × 12 ft kitchen, seating for 24 customers and panoramic glass windows. Supplied on enquiry.",
    );
    expect(product.shortDescription).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });

  it("targets restaurant-cabin terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "portable restaurant cabin",
      "portable restaurant",
      "restaurant cabin",
      "prefab restaurant cabin",
      "prefabricated restaurant",
      "40 x 12 ft restaurant cabin",
      "480 sq ft restaurant cabin",
      "highway restaurant cabin",
      "portable dhaba cabin",
    ]);
    // Terms other pages own: the Container Cafe and Restaurant (id 47: container restaurant, modular
    // restaurant, container kitchen, cafe, kiosk), the Container Coffee Shop (77), the Portable Canteen Cabin
    // for Workers (52: canteen, mess, dining hall), the Bakery Outlet (72), the shop cabins and the broad
    // portable / porta cabin terms.
    const OTHER = /container|modular|kitchen|caf[eé]|coffee|kiosk|canteen|\bmess\b|dining|bakery|\bshop\b|porta cabin|portable cabin|office/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /restaurant|dhaba/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    // The title names the kitchen as a feature; the H1 and the title never name another page's term.
    expect(`${seo.title} ${seo.h1 ?? ""}`).not.toMatch(/container|modular|caf[eé]|coffee|kiosk|canteen|\bmess\b|dining hall/i);
    const OWN = /restaurant cabin|portable restaurant|prefab(?:ricated)? restaurant|dhaba/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 12 ft (480 sq ft)");
    expect(c.material).toBe("Mild-steel frame with 50 mm insulated sandwich panels");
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
      "Highway restaurants and dhabas, family restaurants, resorts and farm stays, food franchise outlets and catering businesses",
    );
  });

  it("states no certification, lifespan, warranty, fixed temperature, free delivery or place, and uses no term another page owns", () => {
    const own = ownText();
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|FSSAI|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    // No dispatch location (owner decision T8, 2026-12-24: pending) and no other place.
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Tamil Nadu|Mumbai|Delhi|yard|factory in/i);
    // Container Cafe and Restaurant (47), Container Coffee Shop (77) and Canteen (52) terms stay theirs.
    expect(own).not.toMatch(/container|modular|caf[eé]|coffee|kiosk|canteen|\bmess\b|dining hall/i);
  });
});

describe("Portable Restaurant Cabin: the ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹9,26,300", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(785_000);
    expect(sellPrice(price.basePrice)).toBe(926_300);
    expect(packagePriceInclGst(price)).toBe("₹9,26,300");
    expect(packagePriceLine(price)).toBe("Ex-works price · ₹9,26,300 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words plus the owner's transportation route", () => {
    expect(price.label).toBe("Ex-works price");
    expect(price.covers).toBe(
      "The standard package includes the cabin structure, dining furniture, kitchen counters, sinks, exhaust hood, service pass, internal electrical fittings and plumbing provisions as specified.",
    );
    // The copy's Pricing sentence, with "transportation route" added (owner's condition on PR #555).
    expect(price.quotedSeparately).toBe(
      "Transportation, unloading, positioning and additional customisations are quoted separately according to the delivery PIN code, transportation route and project requirements.",
    );
    expect(packagePriceNote(price)).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the cabin is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box only, with no buy path, and is typed nowhere in the copy below the gallery", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    // The code (not its doc comment, which names the price file) reads no price at all.
    expect(ownSource).not.toMatch(/formatINR|sellPrice|quoteOnlyPackagePrice|packagePrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|isPurchasable/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["785_000", "785000", "9,26,300", "926300", "926_300", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableRestaurantCabinContent.tsx": content,
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PRC-4012"')[0].split("Portable Restaurant Cabin (id 78)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "78", sku: "POC-PRC-4012"')[0].split("PORTABLE RESTAURANT CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "78",')[0].split("PORTABLE RESTAURANT CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"78": {')[0].split("Portable Restaurant Cabin (id 78)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-restaurant-cabin-front-corner.webp"')[0].split("Portable Restaurant Cabin (id 78")[1] ?? "",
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

describe("Portable Restaurant Cabin: the owner's copy, word for word", () => {
  it("keeps the owner's sections below the gallery in order, with one quote button to the contact page", () => {
    const headings = [
      "Proposed Interior Layout",
      "Section",
      "Size / Configuration",
      "Standard Package Includes",
      "Items Not Included",
      "Optional Customisation",
      "Applications",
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
  });

  it("has the copy's Key Features, in order", () => {
    expect(product.features).toEqual([
      "480 sq. ft. of floor area",
      "Heavy-duty mild steel framework",
      "Premium corrugated steel exterior",
      "Decorative wooden entrance cladding",
      "Insulated walls and roofing",
      "Large panoramic toughened glass windows",
      "Double glass entrance doors",
      "Entrance canopy",
      "Customer seating for up to 24 people",
      "Dedicated 12 × 12 ft kitchen",
      "Stainless steel exhaust hood",
      "Food preparation counters",
      "Customer hand-wash station",
      "Electrical and plumbing provisions",
      "Air-conditioning provisions",
      "Customisable interior and exterior finishes",
    ]);
  });

  it("has the copy's Proposed Interior Layout, row for row, with its note: 24 seats at six tables and a 12 × 12 ft kitchen", () => {
    expect(RESTAURANT_CABIN_LAYOUT.map((r) => `${r.section}: ${r.size}`)).toEqual([
      "Total cabin: 40 × 12 ft",
      "Dining room: 24 × 12 ft",
      "Kitchen: 12 × 12 ft",
      "Entrance and circulation: Remaining 4 ft length",
      "Seating: Six tables with four chairs each",
      "Total seating capacity: 24 persons",
      "Storage cupboard: 4 × 4 ft within kitchen",
      "Kitchen service pass: 4 ft counter",
      "Exhaust hood: 8 ft stainless steel hood",
      "Preparation counters: Two 8 ft counters",
      "Washing area: Two deep sinks and wash bay",
      "Hand-wash station: Basin with mirror",
    ]);
    expect(RESTAURANT_CABIN_LAYOUT_NOTE).toBe("Final room dimensions and seating arrangements are subject to the approved floor plan.");
  });

  it("has the copy's Technical Specifications table, row for row", () => {
    expect(product.specifications.map((s) => `${s.label}: ${s.value}`)).toEqual([
      "External Dimensions: 40 × 12 ft",
      "Total Floor Area: 480 sq. ft.",
      "Internal Clear Height: 9 ft",
      "Structural Framework: Mild steel, primed and painted",
      "Proposed MS Columns: 50 × 50 mm, subject to structural design",
      "Proposed Roof Members: 75 × 40 mm, subject to structural design",
      "Wall Insulation: 50 mm insulated sandwich panels",
      "Exterior Cladding: Pre-painted corrugated steel sheets",
      "Entrance Cladding: Decorative wood-finish panels",
      "Kitchen Wall Lining: Stainless steel lining up to 4 ft, washable finish above",
      "Roofing: Profiled metal sheets with insulated ceiling",
      "Glass Windows: 10 mm toughened glass in powder-coated aluminium frames",
      "Main Entrance: Double glass entrance doors",
      "Kitchen Service Door: Separate rear service door provision",
      "Entrance Canopy: 450 mm projection",
      "Floor Base: 18 mm cement board on steel joists",
      "Dining Flooring: Anti-skid vinyl",
      "Kitchen Flooring: Anti-skid ceramic tiles with floor trap",
      "Service Pass: 4 ft counter with shelf",
      "Kitchen Exhaust: 8 ft stainless steel exhaust hood with duct provision",
      "Electrical Wiring: Concealed wiring",
      "Power Points: 14 Nos., including four 16 A sockets",
      "Distribution Board: Proposed 63 A DB, subject to load assessment",
      "Lighting: LED panels and decorative lighting points",
      "Air Conditioning: Provision for two 1.5-ton split AC units",
      "Plumbing: Water inlet and drainage provisions",
      "Grease Trap: Kitchen drainage grease trap chamber",
      "Fire Safety: Two extinguisher mounting provisions",
      "Approximate Weight: 6.5 tonnes, subject to final design",
      "Transportation: Suitable trailer, subject to route and load confirmation",
      "Foundation: Concrete plinth or approved concrete support pads",
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
  });

  it("has the copy's Standard Package Includes, Items Not Included and Optional Customisation lists", () => {
    expect(RESTAURANT_CABIN_PACKAGE.map((g) => g.heading)).toEqual(["Dining Area", "Kitchen Area", "Additional Facilities"]);
    expect(RESTAURANT_CABIN_PACKAGE.map((g) => g.items.length)).toEqual([9, 13, 6]);
    expect(RESTAURANT_CABIN_PACKAGE[0].items.slice(0, 2)).toEqual(["Six dining tables", "24 dining chairs"]);
    expect(RESTAURANT_CABIN_PACKAGE[1].items).toContain("Grease trap chamber");
    expect(RESTAURANT_CABIN_PACKAGE[2].items).toContain("Front signage mounting area");
    expect(RESTAURANT_CABIN_NOT_INCLUDED).toEqual([
      "Commercial gas stove and cooking appliances",
      "Gas cylinders and external gas supply system",
      "Refrigerator and freezer",
      "Air-conditioning units",
      "Crockery and cutlery",
      "Fire extinguishers",
      "Custom signage lettering",
      "External civil foundation work",
      "External utility connections",
      "Transportation, unloading and positioning",
      "Guest toilet, unless separately ordered",
    ]);
    expect(RESTAURANT_CABIN_OPTIONAL).toEqual([
      "Additional dining furniture",
      "Separate billing counter",
      "Guest toilet",
      "Additional kitchen equipment provisions",
      "Customised stainless steel preparation counters",
      "Additional ventilation and exhaust equipment",
      "Sun-control glass film",
      "Customised exterior colours",
      "Extended outdoor seating canopy",
      "Customer-specific branding and signage",
    ]);
  });

  it("sets the included fittings and furniture apart from what the pictures only show (owner, 2026-12-24)", () => {
    expect(RESTAURANT_CABIN_PACKAGE_SCOPE).toBe(
      "The standard package includes only the fittings and furniture listed below. Other furniture, appliances and equipment seen in the pictures, such as the additional tables and chairs, the split AC units and the tabletop items, are shown for illustration and are not included.",
    );
    // Shown once, straight under the "Standard Package Includes" heading and above its three lists.
    expect(ownSource.match(/\{PACKAGE_SCOPE\}/g)).toHaveLength(1);
    expect(ownSource).toMatch(/Standard Package Includes\s*<\/h2>\s*<p data-package-scope className="[^"]*">\s*\{PACKAGE_SCOPE\}\s*<\/p>\s*<div className="grid/);
    // It agrees with the copy: the six tables and 24 chairs are included, so only ADDITIONAL tables and
    // chairs are pictured only; AC units, crockery and cutlery are on the copy's not-included list.
    expect(RESTAURANT_CABIN_PACKAGE[0].items.slice(0, 2)).toEqual(["Six dining tables", "24 dining chairs"]);
    expect(RESTAURANT_CABIN_PACKAGE_SCOPE).toContain("the additional tables and chairs");
    expect(RESTAURANT_CABIN_NOT_INCLUDED).toContain("Air-conditioning units");
    expect(RESTAURANT_CABIN_NOT_INCLUDED).toContain("Crockery and cutlery");
    // No image label wording (owner, 2026-12-15), and the approved gallery note is left as it was.
    expect(RESTAURANT_CABIN_PACKAGE_SCOPE).not.toMatch(/photo|concept|reference|render|\bAI\b|real\b|generated|illustrative/i);
    expect(getProductGalleryNote(SLUG)).toBe(
      "The standard package seats 24 at six tables and includes a separate 12 × 12 ft kitchen. Split AC units and sign lettering are not included.",
    );
  });

  it("confirms transportation, unloading and placement separately and promises no manufacturing, dispatch or delivery time (owner, PR #555)", () => {
    // Transportation, unloading and positioning (placement): quoted separately in the price box for the
    // delivery PIN code and the transportation route, listed as not included and arranged in the ordering steps.
    const sep = quoteOnlyPackagePrice(SKU, false)!.quotedSeparately;
    expect(sep).toBe(
      "Transportation, unloading, positioning and additional customisations are quoted separately according to the delivery PIN code, transportation route and project requirements.",
    );
    expect(sep).toMatch(/quoted separately according to the delivery PIN code, transportation route/);
    expect(RESTAURANT_CABIN_NOT_INCLUDED).toContain("Transportation, unloading and positioning");
    expect(RESTAURANT_CABIN_STEPS).toContain("Receive the final quotation with transportation details.");
    expect(RESTAURANT_CABIN_STEPS).toContain("Arrange transportation, unloading and positioning.");
    expect(RESTAURANT_CABIN_MANUFACTURING[1]).toContain("applicable route restrictions");
    // The owner's sentence replaces the copy's proposed manufacturing time: the written quotation confirms
    // the manufacturing and dispatch schedules, and delivery too.
    expect(RESTAURANT_CABIN_MANUFACTURING[0]).toBe(
      "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
    );
    expect(getCommerce(ID)!.deliveryDays).toBe("Confirmed in your written quotation");
    // No time at all: no days, weeks or months, and no dispatch or delivery promise, anywhere in this listing.
    const own = ownText();
    expect(own).not.toMatch(/15\s?[–-]\s?20|working[- ]days?/i);
    expect(own.match(/\d+\s?(?:[–-]\s?\d+\s?)?(?:working\s+)?(?:days?|weeks?|months?)\b/gi)).toBeNull();
    expect(own).not.toMatch(/dispatch(ed)? (within|in|from)|deliver(ed|y)? (within|in) \d|ready to (ship|dispatch)|in stock/i);
  });

  it("has the copy's Applications, Manufacturing and Delivery, Ordering Process and Request a Quote text", () => {
    expect(RESTAURANT_CABIN_APPLICATIONS).toHaveLength(11);
    expect(RESTAURANT_CABIN_APPLICATIONS[0]).toBe("Highway restaurants and dhabas");
    expect(RESTAURANT_CABIN_APPLICATIONS[10]).toBe("Cloud-kitchen businesses with dine-in requirements");
    expect(RESTAURANT_CABIN_MANUFACTURING).toEqual([
      "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
      "Transportation arrangements depend on the delivery location, site accessibility, trailer requirements and applicable route restrictions.",
    ]);
    expect(RESTAURANT_CABIN_STEPS).toHaveLength(8);
    expect(RESTAURANT_CABIN_STEPS[0]).toBe("Submit your requirements, delivery PIN code and site photographs.");
    expect(RESTAURANT_CABIN_STEPS[7]).toBe("Complete the applicable service connections and handover.");
    expect(RESTAURANT_CABIN_QUOTE).toEqual([
      "Contact Portable Office Cabin for your customised 40 × 12 ft Portable Restaurant Cabin, including technical specifications, layout drawings, transportation charges and delivery arrangements.",
      "Manufactured according to your approved project requirements.",
    ]);
  });

  it("has the copy's ten FAQs, in order", () => {
    expect(RESTAURANT_CABIN_FAQS.map((f) => f.q)).toEqual([
      "How many customers can this restaurant accommodate?",
      "Is the kitchen included?",
      "Are commercial cooking appliances included?",
      "Can I add a customer toilet?",
      "Can I customise the restaurant?",
      "Can I use a tandoor or commercial cooking range?",
      "Does the restaurant comply with food-business requirements?",
      "Is air conditioning included?",
      "Can the restaurant cabin be relocated?",
      "Can I add outdoor seating?",
    ]);
    expect(RESTAURANT_CABIN_FAQS[7].a).toBe(
      "The cabin includes provisions for two split air-conditioning units. The AC units themselves are not included.",
    );
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableRestaurantCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableRestaurantCabinContent /></div>}`);
  });
});

describe("Portable Restaurant Cabin: images", () => {
  it("shows the owner's four views in the order the owner chose, whole", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the files exactly as the owner dropped them, with no embedded metadata", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      expect({ src, sha256: createHash("sha256").update(buf).digest("hex") }).toEqual({ src, sha256: GALLERY_SHA256[i] });
      // No supplied original carries content credentials, so the site adds no source claim of any kind.
      expect({ src, sourceClaim: /DigitalSourceType|x:xmpmeta|c2pa/i.test(bytes) }).toEqual({ src, sourceClaim: false });
    });
  });

  it("uses alts that name only what each view shows, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "40 × 12 ft portable restaurant cabin with panoramic glass windows and double glass entrance doors in a wood-finish surround under an entrance canopy",
      "Front of the portable restaurant cabin straight on, with three panoramic window bays and the double glass entrance doors",
      "Dining area inside the portable restaurant cabin, with wooden tables and chairs, wood-finish flooring, recessed ceiling lights and panoramic windows along one wall",
      "Rear wall of the portable restaurant cabin in corrugated steel cladding, with three sliding windows",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      // The alts claim nothing the package leaves out (seat counts, AC units, sign lettering).
      expect({ src, excluded: /\b\d+ (tables|chairs|seats)|air[- ]condition|\bAC\b|sign|lettering|kitchen/i.test(alt) }).toEqual({
        src,
        excluded: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the one note of what the standard package includes (owner, 2026-12-24), shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The standard package seats 24 at six tables and includes a separate 12 × 12 ft kitchen. Split AC units and sign lettering are not included.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Restaurant Cabin: the portable cabin range card", () => {
  it("joins Shops beside the Container Cafe and Restaurant, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(rangeGroupOf(getProductById("47")!)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "40 × 12 ft (480 sq ft)",
      construction: "Mild-steel frame with 50 mm insulated sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable Restaurant Cabin: related rails", () => {
  /** The rule ProductDetailServer applies: a pinned row (merchantRelatedRails.ts) first; otherwise the three
   *  products that follow the page in its category, wrapping round, less relatedRailExclusions.ts. */
  const railOf = (id: string) => {
    const pinned = pinnedRelatedProducts(id, products);
    if (pinned) return pinned.map((p) => p.id);
    const page = products.find((p) => p.id === id)!;
    const excluded = relatedRailExclusionsFor(id);
    const siblings = products.filter((p) => p.categorySlug === page.categorySlug);
    const i = siblings.findIndex((p) => p.id === id);
    return [...siblings.slice(i + 1), ...siblings.slice(0, i)]
      .filter((p) => p.id !== id && !excluded.includes(p.id))
      .slice(0, 3)
      .map((p) => p.id);
  };

  it("never puts the tile on a page that sells online or is in the Merchant feed, nor on a pinned row", () => {
    expect(view).toContain("pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
    const withTile = products.filter((p) => p.id !== ID && railOf(p.id).includes(ID)).map((p) => p.id);
    expect(withTile.length).toBeGreaterThan(0);
    const fed = new Set(feedEligible().map((c) => c.id));
    for (const id of withTile) {
      expect({ id, pinned: id in PINNED_RELATED_RAILS, sold: isPurchasable(id), fed: fed.has(id) }).toEqual({
        id,
        pinned: false,
        sold: false,
        fed: false,
      });
    }
    for (const [id, row] of Object.entries(PINNED_RELATED_RAILS)) {
      expect({ id, row: railOf(id) }).toEqual({ id, row: [...row] });
    }
    // Nor is it a hand-picked cross-sell anywhere.
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });
});
