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
import { packagePriceInclGst, packagePriceLine, packagePriceNote, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { relatedRailExclusionsFor } from "./relatedRailExclusions";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";
import { CATEGORY_LINKS } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import {
  ROOFTOP_CAFE_APPLICATIONS,
  ROOFTOP_CAFE_COUNTER,
  ROOFTOP_CAFE_FAQS,
  ROOFTOP_CAFE_INSTALLATION,
  ROOFTOP_CAFE_KITCHEN,
  ROOFTOP_CAFE_KITCHEN_NOTE,
  ROOFTOP_CAFE_LAYOUT,
  ROOFTOP_CAFE_LAYOUT_NOTE,
  ROOFTOP_CAFE_NOT_INCLUDED,
  ROOFTOP_CAFE_PACKAGE,
  ROOFTOP_CAFE_PRICE_AND_TRANSPORT,
  ROOFTOP_CAFE_QUOTE,
  ROOFTOP_CAFE_SEATING,
  ROOFTOP_CAFE_SPEC_NOTE,
  ROOFTOP_CAFE_STEPS,
} from "@/components/products/RooftopCafeCabinContent";

/**
 * Rooftop Cafe Cabin, 40 × 10 ft, Built for Terraces (id 81, POC-RTC-4010): the owner's page copy and
 * images, 2026-12-24.
 *
 * What the page rests on:
 *   - the owner's copy, word for word: the H1, the GST-inclusive standard package price, the Overview, Key
 *     Features, Internal Layout, Construction and Technical Specifications, Service Counter and Kitchen,
 *     Indoor Seating and Terrace Access, Standard Package Includes, Items Not Included, Rooftop
 *     Installation Requirements, Price and Transportation, Suitable Applications, Order and Installation
 *     Process, six FAQs and Request a Site Quotation;
 *   - enquiry-only ("Request a Site Quote"; a structural engineer approves the terrace before manufacturing;
 *     transportation, crane lifting and rooftop placement quoted per building): kind "custom",
 *     priceConfirmed false, basePrice 0, never fed;
 *   - the owner's four views: the front three-quarter view, the front, the seating interior and the view
 *     from above, served with the owner's VP8 data byte for byte plus only the IPTC AI source type (the
 *     supplied originals carry content credentials recording AI generation; provenance kept privately);
 *     the views show a roof deck and other items the package does not include, so one gallery note says
 *     what it includes;
 *   - id 81 (77–80 are the coffee shop, restaurant, cloud kitchen and ATM cabin pages, each on its own
 *     branch), filed with the portable cabins and shown in the Shops group of the portable cabin range.
 * Only the GST-inclusive price is published.
 */

const ID = "81";
const SKU = "POC-RTC-4010";
const SLUG = "rooftop-cafe-cabin";
const NAME = "Rooftop Cafe Cabin, 40 × 10 ft, Built for Terraces";
const TITLE = "Rooftop Cafe Cabin, 40 × 10 ft | Built for Terraces, Seats 18";

/** Front three-quarter, front, seating interior, overhead. */
const GALLERY = [
  "/images/products/rooftop-cafe-cabin/rooftop-cafe-cabin-front-corner.webp",
  "/images/products/rooftop-cafe-cabin/rooftop-cafe-cabin-front.webp",
  "/images/products/rooftop-cafe-cabin/rooftop-cafe-cabin-interior.webp",
  "/images/products/rooftop-cafe-cabin/rooftop-cafe-cabin-aerial.webp",
];

/** SHA-256 of the owner's dropped files, cabin (2), (3), (1) and (4): the served VP8 data must rebuild them. */
const DROPPED_SHA256 = [
  "978f8532c208b30f8963b070159a72c1178ec11c3365dd26d7b1259a491b4bd9",
  "d84bf755db1a1b075119284c9ecc4e8fc4679d8d365e3f33f74d3016ae81d60c",
  "2b5faf5579c324e56ef2e2a753dddff0060e133a0db4fe0dda5169499c224bd2",
  "443cc116849a055037b56406ad1b2054be060e276318bc33393a42913970c5c0",
];

const OVERVIEW =
  "Transform an unused terrace into a modern and functional rooftop cafe with our 40 × 10 ft prefabricated Rooftop Cafe Cabin.\n\n" +
  "Designed specifically for terrace installations, the cabin consists of two 20 × 10 ft modules that can be transported separately, lifted onto the building and assembled at the site following structural and installation approval.\n\n" +
  "The interior includes a service counter, a light food preparation area, indoor seating for 18 people and large sliding glass doors that connect the indoor space with the outdoor terrace.\n\n" +
  "An adjustable steel pedestal system is designed to accommodate rooftop installation requirements while maintaining suitable drainage clearance.\n\n" +
  "This model is suitable for hotels, commercial buildings, educational institutions, hospitality businesses and property owners looking to develop an existing terrace.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/RooftopCafeCabinContent.tsx");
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

describe("Rooftop Cafe Cabin (POC-RTC-4010): an enquiry-only listing", () => {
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

  it("uses the owner's H1 and Overview, with a meta title and description drawn from the copy", () => {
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
      "40 × 10 ft rooftop cafe cabin in two modules for terraces, with a service counter, light kitchen, seating for 18 and sliding glass doors. ₹8,01,220 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(OVERVIEW);
    expect(product.shortDescription).toBe(
      "A 40 × 10 ft rooftop cafe cabin in two modules for an approved terrace, with a service counter, a light kitchen and indoor seating for 18 people. Supplied on enquiry.",
    );
    expect(product.shortDescription).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });

  it("targets rooftop and terrace cafe terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords).toEqual([
      "rooftop cafe cabin",
      "rooftop cafe",
      "terrace cafe cabin",
      "prefab rooftop cafe",
      "portable rooftop cafe",
      "rooftop cafe setup",
      "terrace cafe unit",
      "40 x 10 ft rooftop cafe",
    ]);
    // Terms other pages own: the Container Cafe and Restaurant (id 47: container cafe, container kitchen,
    // coffee kiosk, modular restaurant), the restaurant cabin, coffee shop and cloud kitchen pages, the
    // canteen (52), the kiosk and shop cabins (48), the bakery (72), the "terrace cabin" and "rooftop cabin"
    // of the Kaggadasapura city page, and the broad portable / porta cabin terms.
    const OTHER =
      /container|modular|kitchen|coffee|kiosk|restaurant|dhaba|canteen|\bmess\b|dining|bakery|\bshop\b|porta cabin|portable cabin|terrace cabin|rooftop cabin|office/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /(rooftop|terrace) cafe/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    // The H1 and the title never name another page's term.
    expect(`${seo.title} ${seo.h1 ?? ""}`).not.toMatch(/container|modular|coffee|kiosk|restaurant|canteen|\bmess\b|dining hall|cloud kitchen/i);
    expect(seo.description).not.toMatch(/container|modular|coffee|kiosk|restaurant|canteen|cloud kitchen/i);
    // And no other product page targets a rooftop or terrace cafe.
    const OWN = /(rooftop|terrace) caf[eé]/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${other.description}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms the timelines, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 10 ft (400 sq ft)");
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
      "Hotel rooftop cafes, commercial building and corporate office terraces, college and university campuses, hospitals, and hostel and PG terraces",
    );
  });

  it("states no certification, lifespan, warranty, free delivery or place, and never uses the word container", () => {
    const own = ownText();
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|warrant\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|FSSAI|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport|installation)|pan-india/i);
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    // No dispatch location (owner decision T8, 2026-12-24: pending) and no other place.
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Tamil Nadu|Mumbai|Delhi|yard|factory in/i);
    // "Container cafe" is the Container Cafe and Restaurant page's term (id 47); the cloud kitchen,
    // restaurant cabin and coffee shop terms stay theirs.
    expect(own).not.toMatch(/container|cloud kitchen|restaurant|coffee shop|kiosk|canteen/i);
  });
});

describe("Rooftop Cafe Cabin: the standard package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹8,01,220", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(679_000);
    expect(sellPrice(price.basePrice)).toBe(801_220);
    expect(packagePriceInclGst(price)).toBe("₹8,01,220");
    expect(packagePriceLine(price)).toBe("Standard package price · ₹8,01,220 including 18% GST");
  });

  it("states what is quoted separately, in the words of the copy's Price and Transportation section", () => {
    expect(price.label).toBe("Standard package price");
    expect(price.covers).toBeUndefined();
    expect(price.quotedSeparately).toBe(
      "Transportation, crane lifting, rooftop placement and site-specific installation are quoted separately according to the building height, access conditions and approved installation requirements.",
    );
    expect(packagePriceNote(price)).toBe(price.quotedSeparately);
    expect(price.gstBreakdown).toBeUndefined();
    expect(JSON.stringify(price)).not.toMatch(/proposed|approximate|starting|from ₹/i);
  });

  it("is shown only while the cabin is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, and the copy's price sentence below reads the same record, with no buy path", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(view).toContain(
      `{slug === "${SLUG}" && <div className="mt-6"><RooftopCafeCabinContent packagePrice={packagePrice} /></div>}`,
    );
    // No figure is typed in the component: its one price sentence formats the record it is given.
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    expect(ownSource).toContain("{`Standard package price: ${packagePriceInclGst(packagePrice)} inclusive of GST.`}");
    expect(ownSource.match(/packagePriceInclGst\(/g)).toHaveLength(1);
    expect(ownSource).not.toMatch(/formatINR|sellPrice|quoteOnlyPackagePrice\(/);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|isPurchasable/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["679_000", "679000", "8,01,220", "801220", "801_220", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "RooftopCafeCabinContent.tsx": content,
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-RTC-4010"')[0].split("Rooftop Cafe Cabin, 40 × 10 ft (id 81)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "81", sku: "POC-RTC-4010"')[0].split("ROOFTOP CAFE CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "81",')[0].split("ROOFTOP CAFE CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"81": {')[0].split("Rooftop Cafe Cabin, 40 × 10 ft (id 81)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"rooftop-cafe-cabin-front-corner.webp"')[0].split("Rooftop Cafe Cabin, 40 × 10 ft (id 81")[1] ?? "",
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

describe("Rooftop Cafe Cabin: the owner's copy, word for word", () => {
  it("keeps the owner's sections below the gallery in order, with one quote button to the contact page", () => {
    const headings = [
      "Internal Layout",
      "Area",
      "Proposed dimensions",
      "Features",
      "Service Counter and Kitchen",
      "Indoor Seating and Terrace Access",
      "Standard Package Includes",
      "Items Not Included",
      "Rooftop Installation Requirements",
      "Price and Transportation",
      "Suitable Applications",
      "Order and Installation Process",
      "Frequently Asked Questions",
      "Request a Site Quotation",
      "Request a Site Quote",
    ];
    let at = ownSource.indexOf("{SPEC_NOTE}");
    expect(at).toBeGreaterThan(-1);
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("has the copy's Key Features, in order", () => {
    expect(product.features).toEqual([
      "400 sq ft enclosed floor area",
      "Two-module prefabricated construction",
      "Indoor seating for 18 people",
      "10 ft service counter with glass display box",
      "Dedicated light food preparation area",
      "Large sliding toughened glass doors",
      "Insulated walls and roof",
      "Adjustable steel pedestal base",
      "Site-specific anchoring and wind-restraint arrangement",
      "Plumbing and electrical provisions",
      "Air conditioning provisions",
      "Relocatable modular construction",
    ]);
  });

  it("has the copy's Internal Layout, row for row, with its note: seating for 18 beside an 8 × 10 ft light kitchen", () => {
    expect(ROOFTOP_CAFE_LAYOUT.map((r) => `${r.area}: ${r.dimensions}: ${r.features}`)).toEqual([
      "Service counter: 10 ft long: Glass display box, espresso bench and crockery shelf",
      "Light kitchen: 8 × 10 ft: Prep counter, sink, hood and extraction fan",
      "Seating area: 22 × 10 ft: Tables and chairs for 18 people",
      "Dry storage: 3 × 3 ft: Storage for dry ingredients and supplies",
      "Hand-wash area: Integrated: Wash basin and mirror",
      "Staff storage: Integrated: Staff cupboard",
      "Terrace access: 16 ft glazing section: Sliding glass doors",
      "Service hatch: End wall: Food service access to outdoor tables",
    ]);
    expect(ROOFTOP_CAFE_LAYOUT_NOTE).toBe("The detailed layout can be adjusted according to the approved site and customer requirements.");
  });

  it("has the copy's Construction and Technical Specifications table, row for row, with its note", () => {
    expect(product.specifications.map((s) => `${s.label}: ${s.value}`)).toEqual([
      "Overall Dimensions: 40 × 10 ft",
      "Floor Area: 400 sq ft",
      "Module Configuration: 2 × 20 × 10 ft",
      "Internal Clear Height: 8 ft 6 in",
      "Estimated Cabin Weight: Approximately 4.2 tonnes",
      "Structural Frame: Primed and painted mild steel",
      "Proposed Columns: 50 × 50 mm steel sections",
      "Proposed Roof Members: 75 × 40 mm steel sections",
      "Module Connection: Bolted joint with flashing and weather sealing",
      "Base Arrangement: Adjustable steel pedestals with protective rubber pads",
      "Proposed Drainage Clearance: 150 mm",
      "Wind Restraint: Site-specific engineered tie-down arrangement",
      "Walls: 50 mm insulated sandwich panels",
      "Roof: Insulated panels with cool-roof coating",
      "Roof Overhang: Proposed 600 mm on the terrace side",
      "Glazing: 10 mm toughened glass",
      "Glass Frames: Powder-coated aluminium",
      "Sliding Glass Doors: Approximately 16 ft combined width",
      "Floor Structure: Steel joists with 18 mm cement board",
      "Seating Floor Finish: Anti-skid vinyl",
      "Kitchen Floor Finish: Anti-skid tiles with floor trap",
      "Electrical Points: 12 power points, including four 16 A points",
      "Lighting: LED pendant lights",
      "Distribution Board: Proposed 63 A DB with earth leakage protection",
      "Air Conditioning: Provision for two 1.5-ton split AC units",
      "Plumbing: Water inlet and drainage provisions",
      "Wastewater: Grease trap and suitable wastewater outlet",
      "Transportation: Subject to transporter and module-loading confirmation",
      "Rooftop Placement: Crane lifting, quoted according to site requirements",
    ]);
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(ROOFTOP_CAFE_SPEC_NOTE).toBe(
      "All structural sections, connection details, electrical capacities, anchoring arrangements and pedestal positions are subject to the final approved engineering drawings and site assessment.",
    );
    // The note opens the section the template renders directly under the Specifications table.
    expect(ownSource.indexOf("{SPEC_NOTE}")).toBeLessThan(ownSource.indexOf("Internal Layout"));
  });

  it("has the copy's Service Counter and Kitchen, and Indoor Seating and Terrace Access", () => {
    expect(ROOFTOP_CAFE_COUNTER).toEqual([
      "Laminate countertop",
      "Glass display box",
      "Espresso preparation bench",
      "Water and drainage connections",
      "Dedicated electrical points",
      "Cup and crockery shelving",
    ]);
    expect(ROOFTOP_CAFE_KITCHEN).toEqual([
      "4 ft stainless steel extraction hood",
      "Wall-mounted extraction fan",
      "Food preparation counter",
      "Two-basin sink",
      "Provision for compact cooking appliances",
      "Space for under-counter refrigerators",
      "Dry storage area",
    ]);
    expect(ROOFTOP_CAFE_KITCHEN_NOTE).toBe(
      "The kitchen is intended for a light cafe menu. The final ventilation and equipment arrangement must suit the selected cooking appliances.",
    );
    expect(ROOFTOP_CAFE_SEATING).toEqual([
      "The seating area accommodates approximately 18 people using a combination of two-seater and four-seater tables.",
      "Large sliding glass doors provide access to the terrace, allowing customers to combine the enclosed cafe with separately arranged outdoor seating.",
    ]);
  });

  it("has the copy's Standard Package Includes and Items Not Included lists", () => {
    expect(ROOFTOP_CAFE_PACKAGE).toHaveLength(17);
    expect(ROOFTOP_CAFE_PACKAGE[0]).toBe("Two prefabricated 20 × 10 ft cabin modules");
    expect(ROOFTOP_CAFE_PACKAGE).toContain("Proposed tie-down kit, subject to approved design");
    expect(ROOFTOP_CAFE_PACKAGE).toContain("Tables and chairs for 18 people");
    expect(ROOFTOP_CAFE_PACKAGE[16]).toBe("Split AC installation provisions");
    expect(ROOFTOP_CAFE_NOT_INCLUDED).toEqual([
      "Espresso and coffee machines",
      "Cooking grills and ovens",
      "Refrigerators and freezers",
      "Air conditioning units",
      "Branding and signage lettering",
      "Outdoor terrace furniture",
      "External electrical and plumbing connections",
      "Building structural strengthening, if required",
      "Transportation, crane lifting and rooftop placement",
      "Site permissions and statutory approvals",
    ]);
    expect(ownSource).toContain('const NOT_INCLUDED_CLOSING = "Additional requirements can be quoted separately.";');
  });

  it("has the copy's Rooftop Installation Requirements: a structural engineer approves the terrace first", () => {
    expect(ownSource).toContain(
      'const INSTALLATION_LEAD = "Before manufacturing, the proposed terrace must be assessed by a qualified structural engineer.";',
    );
    expect(ROOFTOP_CAFE_INSTALLATION).toHaveLength(9);
    expect(ROOFTOP_CAFE_INSTALLATION[0]).toBe("Existing building drawings and structural capacity");
    expect(ROOFTOP_CAFE_INSTALLATION[8]).toBe("Safe access, emergency exits and applicable permissions");
    expect(ownSource).toContain(
      'const INSTALLATION_CLOSING = "Installation proceeds only after the building and proposed structural arrangements have been approved.";',
    );
  });

  it("has the copy's Price and Transportation, Suitable Applications, process and Request a Site Quotation text", () => {
    expect(ROOFTOP_CAFE_PRICE_AND_TRANSPORT).toEqual([
      "Transportation, crane lifting, rooftop placement and site-specific installation are quoted separately according to the building height, access conditions and approved installation requirements.",
      "Manufacturing, dispatch and installation timelines are confirmed in your written quotation.",
    ]);
    // The price box and the section carry the same quoted-separately sentence, from the copy.
    expect(ROOFTOP_CAFE_PRICE_AND_TRANSPORT[0]).toBe(quoteOnlyPackagePrice(SKU, false)!.quotedSeparately);
    expect(ROOFTOP_CAFE_APPLICATIONS).toEqual([
      "Hotel rooftop cafes",
      "Commercial building terraces",
      "Hospitality establishments",
      "College and university campuses",
      "Corporate office buildings and technology parks",
      "Hospitals and institutional facilities",
      "Hostel and PG accommodation terraces",
      "Terrace hospitality and leisure development",
    ]);
    expect(ROOFTOP_CAFE_STEPS).toHaveLength(8);
    expect(ROOFTOP_CAFE_STEPS[0]).toBe("Share terrace photographs, location, building height and available structural drawings.");
    expect(ROOFTOP_CAFE_STEPS[7]).toBe("Complete the agreed electrical and plumbing connections and final handover.");
    expect(ROOFTOP_CAFE_QUOTE).toBe(
      "Share your terrace details, delivery location, building height and preferred cafe layout with our team for a detailed proposal.",
    );
  });

  it("has the copy's six FAQs, in order", () => {
    expect(ROOFTOP_CAFE_FAQS.map((f) => f.q)).toEqual([
      "Can an existing roof support the cabin?",
      "How is the cabin lifted onto the terrace?",
      "Will it obstruct rooftop drainage?",
      "How is the cabin secured against wind?",
      "Can I operate a full commercial kitchen inside the cabin?",
      "Can the cabin be relocated later?",
    ]);
    expect(ROOFTOP_CAFE_FAQS[0].a).toBe(
      "Roof suitability depends on the building's design, condition, load capacity and proposed pedestal arrangement. A qualified structural engineer must approve the installation before manufacturing.",
    );
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<RooftopCafeCabinContent /g)).toHaveLength(1);
  });
});

describe("Rooftop Cafe Cabin: images", () => {
  it("shows the owner's four views, whole", () => {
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
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
      expect({ src, sha: served.droppedSha256 }).toEqual({ src, sha: DROPPED_SHA256[i] });
    });
  });

  it("uses alts that name only what each view shows, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "40 × 10 ft rooftop cafe cabin in two modules with an olive-green corrugated exterior, wood-finish cladding, a serving hatch under a lift-up canopy and a glass entrance door",
      "Front of the rooftop cafe cabin straight on, with a glazed window bay either side of the wood-clad serving hatch and a glass entrance door at one end",
      "Seating area inside the rooftop cafe cabin, with wooden tables and metal chairs along large windows, pendant lights and a wood-slat serving counter at the hatch",
      "Rooftop cafe cabin seen from above, with tables, chairs and umbrellas on a railed roof deck reached by an external staircase",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      // The alts claim nothing the package leaves out as included (seat counts, AC units, machines, lettering).
      expect({ src, excluded: /\b\d+ (tables|chairs|seats|people)|air[- ]condition|\bAC\b|espresso|coffee|sign|lettering|container/i.test(alt) }).toEqual({
        src,
        excluded: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the one note of what the standard package includes, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The roof deck, railing, staircase, umbrellas, outdoor furniture, espresso machine and signage lettering shown are not part of the standard package. The standard package is installed on an approved terrace on adjustable steel pedestals, with sliding glass doors to the terrace.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Rooftop Cafe Cabin: the portable cabin range card", () => {
  it("joins Shops beside the Container Cafe and Restaurant, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    expect(rangeGroupOf(getProductById("47")!)).toBe("shops");
    expect(read("src/data/portableCabinRange.ts")).toContain(`"${ID}": "shops",`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "40 × 10 ft (400 sq ft)",
      construction: "Mild-steel frame with 50 mm insulated sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Rooftop Cafe Cabin: related rails", () => {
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
