import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { categories, getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import {
  DESIGN_VISUALISATION_ALT_PREFIX,
  getImageAltText,
  getImageBadge,
  getImageLabel,
  getProductGalleryFit,
  getProductGalleryNote,
  imageTitleFromAlt,
  productImageAltText,
} from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, visibleImageCaption } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { rangeGroupOf } from "./portableCabinRange";
import { resolveCategoryLanding } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import {
  PORTABLE_COURTYARD_CLOSING,
  PORTABLE_COURTYARD_DELIVERY_STEPS,
  PORTABLE_COURTYARD_FAQS,
  PORTABLE_COURTYARD_LAYOUT,
  PORTABLE_COURTYARD_MODULE_A,
  PORTABLE_COURTYARD_MODULE_B,
  PORTABLE_COURTYARD_PRICE_TEXT,
  PORTABLE_COURTYARD_PROSE_NAME,
  PORTABLE_COURTYARD_ROOM_SIZES_NOTE,
  PORTABLE_COURTYARD_SITE_QUOTE,
  PORTABLE_COURTYARD_SIT_OUT,
  PORTABLE_COURTYARD_SIZE_ROW,
  PORTABLE_COURTYARD_WHERE_IT_FITS,
} from "@/components/products/PortableCourtyardHouseContent";

/**
 * Portable Courtyard House, Two 30 × 12 ft Modules (id 60, POC-PCH-2x3012): the owner's page copy and
 * images, 2026-12-18.
 *
 * What the page rests on:
 *   - the copy's publishing notes: Prefab Homes, product ID 60, SKU POC-PCH-2x3012, "Request a Site
 *     Quote", excluded from the Merchant feed (no cart, no JSON-LD offer, no feed item), and one link to
 *     the 1BHK House for buyers who want a single module;
 *   - the copy's ONE GST-inclusive base price, shown as page content only; the tax breakdown and the
 *     benchmark stay internal;
 *   - the owner's meta title and meta description, word for word (the description names the price);
 *   - fabrication "at our factory near Hosur", the one manufacturing facility named across the site
 *     (owner's correction, 2026-12-18);
 *   - the four views in the owner's gallery order (exterior perspective, front view, top view, living room
 *     and kitchen; a bedroom interior goes last once supplied), each identified as a design visualisation
 *     in its hidden alt text only, with no visible label and no such wording in its hover tooltip;
 *   - one included-items gallery note that agrees with the specifications: base kitchen cabinets and a
 *     wardrobe in each bedroom are included, upper kitchen cabinets and loose furniture are not (owner,
 *     2026-12-18).
 */

const ID = "60";
const SKU = "POC-PCH-2x3012";
const SLUG = "portable-courtyard-house";
const PREFAB_HOMES = "prefab-homes";
const NAME = "Portable Courtyard House, Two 30 × 12 ft Modules";

/** The owner's gallery order (2026-12-18): exterior perspective, front view, top view, living room and kitchen. */
const GALLERY = [
  "/images/products/portable-courtyard-house/portable-courtyard-house-front-corner.webp",
  "/images/products/portable-courtyard-house/portable-courtyard-house-front.webp",
  "/images/products/portable-courtyard-house/portable-courtyard-house-aerial.webp",
  "/images/products/portable-courtyard-house/portable-courtyard-house-living-kitchen.webp",
];

/**
 * sha256 of the files the owner dropped, in gallery order (cabin (1), (3), (4) and (2)): served byte for
 * byte, never re-encoded.
 */
// The served copies now add the IPTC AI source type: these pins are the files as dropped, rebuilt from the
// served picture data, which is unchanged byte for byte (src/test/webpAiSource.ts).
const DROPPED_SHA256 = [
  "0e36ad035b15c3b737775e8f527ec2b33ff8fb16e9c17962c51234754c3cc549",
  "5d8c2db2cce245eec19b51859048522d2e66bcafdb8249f4f840984b2fe116d7",
  "f410211c38930abb0ce54e1b26d27831e61c51e5d64103eabe8cb6bd6ad3c990",
  "b595a8196c95f454f85daa351d041d4963b3b94f4aca58142de2a54c86f85d39",
];

const INTRO =
  "One 30 × 12 ft module holds the living room and kitchen. The other holds two bedrooms and a bathroom. A covered sit-out connects the two, giving you 720 sq ft of enclosed space plus a shaded area for outdoor dining, morning tea or seating.";
const META_TITLE = "Portable Courtyard House | Two 30 × 12 ft Modules";
const META_DESCRIPTION =
  "Two 30 × 12 ft modules with 720 sq ft of enclosed space and a covered sit-out. Includes living, kitchen, two bedrooms and a bathroom. ₹12,85,020 incl. GST.";
const GALLERY_NOTE =
  "Loose furniture, curtains, appliances, upper kitchen cabinets and the sit-out paving and steps shown are not part of the base price.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableCourtyardHouseContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The JSX of the rendered component (from its `export const`), so headings can be checked in page order. */
const jsx = content.slice(content.indexOf("export const PortableCourtyardHouseContent"));

describe("Portable Courtyard House (POC-PCH-2x3012): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the prefab homes", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: NAME,
      category: PREFAB_HOMES,
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Driver Rest & Dispatch Cabin (id 56), so every existing product keeps its
    // position. Relative, not "last": ids 57 to 59 (on their own branches) may land before or after it.
    expect(products.findIndex((p) => p.id === "56")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "56"));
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

  it("uses one H1, the owner's meta title as its <title>, and the owner's first paragraph as its introduction", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 60 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(META_TITLE);
    expect([...seo.title].length).toBeLessThanOrEqual(60);
    expect(product.description).toBe(INTRO);
  });

  it("uses the owner's meta description word for word, its price read from the price record", () => {
    const seo = getProductSEO(ID, product.name);
    expect(seo.description).toBe(META_DESCRIPTION);
    expect([...seo.description].length).toBeLessThanOrEqual(160);
    const price = quoteOnlyPackagePrice(SKU, false)!;
    expect(seo.description.endsWith(` ${packagePriceInclGst(price)} incl. GST.`)).toBe(true);
    // Read from the record, never typed in productSEO.ts.
    const seoFile = read("src/data/productSEO.ts");
    expect(seoFile).toContain('const COURTYARD_HOUSE_PRICE = quoteOnlyPackagePrice("POC-PCH-2x3012", false);');
    expect(seoFile).not.toContain("12,85,020");
  });

  it("leaves the prefab home, 1BHK, 2BHK, villa, studio, farm stay and cottage terms to the pages that own them (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("portable courtyard house");
    expect(new Set(keywords).size).toBe(keywords.length);
    const otherTerms = /\b[123]\s?bhk\b|one[- ]bedroom|two[- ]bedroom|\bvilla\b|\bstudio\b|farm\s?stay|cottage|farmhouse|^prefab homes?$/i;
    for (const k of keywords) {
      expect({ k, own: /courtyard|sit-out/i.test(k) }).toEqual({ k, own: true });
      expect({ k, otherTerm: otherTerms.test(k) }).toEqual({ k, otherTerm: false });
    }
    // The sibling homes' guard tests check every other product's title, keywords and H1 for their terms.
    expect({ t: otherTerms.test(seo.title), h: otherTerms.test(seo.h1 ?? "") }).toEqual({ t: false, h: false });
    // No other product page targets a courtyard house or a covered sit-out.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /courtyard|sit-out/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("2 modules of 30 × 12 ft (720 sq ft)");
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
    // The Prefab Homes line (farmhouses, resorts, weekend homes, guest houses) already fits the house.
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(getProductApplication(PREFAB_HOMES, "family-prefab-home-2bhk"));
  });

  it("states only the owner's own place and timing claims, and no certification, warranty or lifespan", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      stripComments(content),
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life|years?)\b/i);
    // Standards codes in capitals only ("is 12 ft wide" is not a code).
    expect(own).not.toMatch(/\b(BIS|NBC|ISO|IS \d+)\b/);
    // The copy names one place, the factory near Hosur (owner's correction, 2026-12-18), and one indicative
    // build window.
    const distinct = (m: RegExpMatchArray | null) => [...new Set(m ?? [])];
    expect(distinct(own.match(/Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Hosur|Mysuru|Kerala|Karnataka|Tamil Nadu/gi))).toEqual(["Hosur"]);
    expect(own).toContain("Fabrication takes place at our factory near Hosur.");
    expect(own).not.toMatch(/\byard\b/i);
    expect(distinct(own.match(/\d+\s*(?:–|-|to)?\s*\d*\s*(?:days?|weeks?|months?)\b/gi))).toEqual(["6–8 weeks"]);
    expect(own).toContain("The indicative build window is 6–8 weeks, subject to the agreed specification and schedule.");
    // Nothing promises free delivery, a dispatch window, an installation time or a standard trailer load
    // (each module is 12 ft wide, so the route is confirmed with the transporter first).
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch|one[- ]day|one truck|standard trailer|installed in/i);
  });
});

describe("Portable Courtyard House: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹12,85,020", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(1_089_000);
    expect(sellPrice(price.basePrice)).toBe(1_285_020);
    expect(packagePriceInclGst(price)).toBe("₹12,85,020");
    expect(packagePriceLine(price)).toBe("Base price · ₹12,85,020 including 18% GST");
  });

  it("says what the price covers and what is quoted separately, in the owner's words, as the copy below says", () => {
    expect(price.label).toBe("Base price");
    expect(price.covers).toBe("The base price covers both fitted modules and the covered sit-out roof.");
    expect(price.quotedSeparately).toBe("Paving or decking, foundation work, freight and crane hire are quoted separately.");
    expect(price.covers).toBe(`The base price ${PORTABLE_COURTYARD_PRICE_TEXT.covers}`);
    expect(PORTABLE_COURTYARD_PRICE_TEXT.quotedSeparately).toBe(price.quotedSeparately);
  });

  it("is shown only while the house is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box, the size table and the price section with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // Twice in the copy: the size table and the "Base price and site quotation" sentence.
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(2);
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price and the GST rate, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["1_089_000", "1089000", "12,85,020", "1285020", "1_285_020", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableCourtyardHouseContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split(`"${SKU}": {`)[0].split("Portable Courtyard House (id 60)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split(`id: "60", sku: "${SKU}"`)[0].split("PORTABLE COURTYARD HOUSE")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "60",')[0].split("PORTABLE COURTYARD HOUSE")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"60": {')[0].split("Portable Courtyard House (id 60)")[1] ?? "",
      galleryNote: getProductGalleryNote(SLUG) ?? "",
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

describe("Portable Courtyard House: the owner's copy", () => {
  it("keeps the owner's sections in order, with the quote button in the price section", () => {
    const marks = [
      "Two modules with a covered sit-out between them",
      "<WithBold para={LAYOUT} />",
      "{packagePriceInclGst(price)}",
      "Module A · Living and kitchen",
      "Module B · Two bedrooms and bathroom",
      "{ROOM_SIZES_NOTE}",
      "The covered sit-out",
      "Base price and site quotation",
      "{QUOTED_SEPARATELY_NOTE}",
      "Request a Site Quote",
      "{SITE_QUOTE}",
      "Where it fits",
      "How delivery works",
      "Frequently asked questions",
      "{closing.before}",
    ];
    let at = -1;
    for (const s of marks) {
      const i = jsx.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
    expect(jsx.match(/<h2 /g)).toHaveLength(8);
    // The copy's specification table is the page's Specifications table (rendered by the template above
    // this component), so the component does not repeat it.
    expect(stripComments(jsx)).not.toMatch(/>\s*Specifications\s*</);
  });

  it("puts every row of the owner's specification table in the page's Specifications table, word for word", () => {
    const rows: [string, string][] = [
      ["External and internal height", "9 ft 6 in external, approximately 8 ft 6 in internal clear height"],
      ["Frame", "Mild-steel tubular frame with primer and enamel finish"],
      ["Walls and roof", "50 mm PUF-insulated sandwich panels"],
      ["Floor", "Steel chassis, cement fibre board and vinyl finish"],
      ["Doors", "Steel main door, glazed sit-out door per module and internal flush doors"],
      ["Windows", "UPVC sliding windows with mesh"],
      ["Electrical", "Concealed wiring, MCB distribution board in each module, fan and light points"],
      ["Plumbing", "CPVC supply and PVC drainage for the kitchen and bathroom, with site connection points"],
      // Base cabinets confirmed by the owner, 2026-12-18.
      ["Included fit-out", "Kitchen counter with base cabinets and sink, bathroom sanitaryware and wardrobes in both bedrooms"],
      ["Foundation", "Site-prepared plinth blocks or a concrete base, coordinated using the foundation drawing"],
    ];
    const specs = product.specifications ?? [];
    for (const [label, value] of rows) {
      const row = specs.find((s) => s.label.toLowerCase() === label.toLowerCase());
      expect({ label, value: row?.value }).toEqual({ label, value });
    }
    // The page's "Size:" line is the first dimensions/size/floor-area row.
    expect(specs[0]).toEqual({ label: "Dimensions", value: "Two modules, each 30 × 12 ft" });
    expect(specs.find((s) => s.label === "Enclosed Floor Area")?.value).toBe("720 sq ft");
  });

  it("has the owner's size table row: configuration, enclosed floor area, covered sit-out and base price including GST", () => {
    expect(PORTABLE_COURTYARD_SIZE_ROW).toEqual({
      configuration: "Two 30 × 12 ft modules",
      floorArea: "720 sq ft",
      sitOut: "Typically 10–12 ft wide, open at both ends",
    });
    expect(content).toContain("const PRICE_HEADING = `Base price including ${GST_PERCENT_LABEL} GST`;");
    const headers = [...jsx.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Configuration", "Enclosed floor area", "Covered sit-out", "{PRICE_HEADING}"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(jsx.match(/<thead className="hidden sm:table-header-group">/g)).toHaveLength(1);
    expect(jsx).toContain('<span className="sm:hidden text-muted-foreground">Enclosed floor area: </span>');
    // The configuration, floor area and price are bold, as in the owner's copy.
    expect(jsx).toContain("<strong className={STRONG}>{SIZE_ROW.floorArea}</strong>");
    expect(jsx).toContain("<strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(price)}</strong>");
  });

  it("has the owner's layout, module, sit-out and price text, word for word, with the owner's bold", () => {
    expect(PORTABLE_COURTYARD_LAYOUT).toEqual({
      text: "The layout separates the living and sleeping areas. The modules are transported separately, then positioned on the prepared base and joined by the sit-out roof on site. We plan the gap between the modules and the orientation of the openings around your plot.",
      bold: [],
    });
    expect(PORTABLE_COURTYARD_MODULE_A).toEqual([
      { text: "Open living and dining area, approximately 18 × 12 ft.", bold: ["18 × 12 ft"] },
      { text: "Kitchen area, approximately 12 × 12 ft, with a granite counter over base cabinets, sink, two-burner provision and exhaust fan.", bold: ["12 × 12 ft"] },
      { text: "Full-height glazed door opening onto the sit-out, with windows on the outer long wall for cross-ventilation.", bold: [] },
      { text: "Wiring for fans, lights, a refrigerator point and a 16 A kitchen point.", bold: [] },
    ]);
    expect(PORTABLE_COURTYARD_MODULE_B).toEqual([
      { text: "Two bedrooms, approximately 11 × 12 ft and 12 × 12 ft, each with a window and wardrobe.", bold: ["11 × 12 ft", "12 × 12 ft"] },
      { text: "Bathroom, approximately 7 × 5 ft, with a Western WC, wash basin, shower, geyser point and exhaust fan.", bold: ["7 × 5 ft"] },
      { text: "A short internal passage provides access to the bathroom. Bedroom doors open on the sit-out side.", bold: [] },
    ]);
    expect(PORTABLE_COURTYARD_ROOM_SIZES_NOTE).toBe(
      "Room dimensions are indicative. Your final drawing confirms room sizes, door positions and circulation.",
    );
    expect(PORTABLE_COURTYARD_SIT_OUT).toBe(
      "A steel-framed roof with insulated panels spans the gap between the two modules. Both ends are open, so you can orient the sit-out towards the garden or approach. Paving or decking can be quoted after reviewing the ground levels.",
    );
    // "The ₹12,85,020 GST-inclusive base price covers both fitted modules and the covered sit-out roof."
    expect(`The ${packagePriceInclGst(quoteOnlyPackagePrice(SKU, false)!)} ${PORTABLE_COURTYARD_PRICE_TEXT.boldAfterPrice} ${PORTABLE_COURTYARD_PRICE_TEXT.covers}`).toBe(
      "The ₹12,85,020 GST-inclusive base price covers both fitted modules and the covered sit-out roof.",
    );
    expect(jsx).toContain("<strong className={STRONG}>{`${packagePriceInclGst(price)} ${PRICE_BOLD_AFTER}`}</strong>");
    expect(PORTABLE_COURTYARD_PRICE_TEXT.transport).toEqual({
      text: "Each module is 12 ft wide, so we confirm the route, site access and delivery arrangements with the transporter before accepting the order.",
      bold: ["12 ft wide"],
    });
    expect(PORTABLE_COURTYARD_SITE_QUOTE).toBe(
      "Share your delivery PIN code, plot dimensions and a photo of the access road. We’ll confirm the layout, sit-out width, foundation drawing and site-specific charges in your written quotation.",
    );
    // Every bold phrase is in its paragraph, once.
    for (const p of [PORTABLE_COURTYARD_LAYOUT, ...PORTABLE_COURTYARD_MODULE_A, ...PORTABLE_COURTYARD_MODULE_B, PORTABLE_COURTYARD_PRICE_TEXT.transport]) {
      for (const b of p.bold) expect({ b, count: p.text.split(b).length - 1 }).toEqual({ b, count: 1 });
    }
  });

  it("has the owner's 'Where it fits' list and delivery steps, word for word", () => {
    expect(PORTABLE_COURTYARD_WHERE_IT_FITS).toEqual([
      "Weekend houses on farmhouse plots.",
      "Resort guest accommodation with a private outdoor seating area.",
      "On-site living during a main-house build, with later use as a guest house.",
      "Accommodation for an estate caretaker and family.",
    ]);
    expect(PORTABLE_COURTYARD_DELIVERY_STEPS.map((s) => `${s.lead} ${s.para.text}`)).toEqual([
      "Review the plot and access. Share the site dimensions and approach-road photos.",
      "Confirm the drawings. We provide the module layout, sit-out dimensions and foundation drawing.",
      "Build the modules. Fabrication takes place at our factory near Hosur. The indicative build window is 6–8 weeks, subject to the agreed specification and schedule.",
      "Place and connect. The modules arrive on separate trailers. Crane placement, roof-link assembly and utility connections follow the agreed site schedule.",
    ]);
    expect(PORTABLE_COURTYARD_DELIVERY_STEPS[2].para.bold).toEqual(["6–8 weeks"]);
    expect(jsx).toContain('<ol className="list-decimal');
  });

  it("has the owner's five FAQs, one quote button to the contact page, and no label wording", () => {
    expect(PORTABLE_COURTYARD_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can the modules be placed in an L-shape?",
        "Yes. We can redraw the roof link for an L-shaped layout. A link extending beyond 12 ft is priced in the revised quotation.",
      ],
      [
        "Can I order one module now and add the second later?",
        "Yes. Module A can be planned for standalone use with an added toilet. Tell us before fabrication so the wall panel and wiring can be prepared for the second module.",
      ],
      [
        "Can I add a second bathroom?",
        "Yes. A second bathroom can be planned at the kitchen end of Module A. Allow approximately 35 sq ft from the kitchen area, subject to the final layout.",
      ],
      [
        "Can the house be moved to another plot?",
        "The modules are designed to be lifted separately, and the roof link can be unbolted for relocation. The relocation quotation confirms access, transport, lifting and reconnection for the new plot.",
      ],
      [
        "Can I protect the sit-out from wind-driven rain?",
        "A 3 ft roof overhang on the exposed side or a sliding glass screen at one end can be quoted as an option.",
      ],
    ]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    // No image label wording (owner rule, 2026-12-15). The copy's own "photo of the access road" and
    // "approach-road photos" ask the buyer for pictures, so "photo" alone is not checked here.
    expect(stripComments(content)).not.toMatch(/concept|generated|render|reference image|product photo|illustrat|\bAI\b/i);
  });

  it("links the 1BHK House once, by its name without the size, and only while that listing is in the catalogue", () => {
    expect(PORTABLE_COURTYARD_PROSE_NAME("Portable 1BHK House, 40 × 12 ft")).toBe("Portable 1BHK House");
    const c = PORTABLE_COURTYARD_CLOSING("Portable 1BHK House");
    expect(`${c.before}${c.link}${c.after}`).toBe("Looking for a single module? See the Portable 1BHK House.");
    // The link reads id 58 from the catalogue (never a typed path), so it cannot point at a missing page.
    expect(content).toContain('const ONE_BHK = getProductById("58");');
    expect(content).toContain("{ONE_BHK && closing && (");
    expect(content).toContain("<Link href={getProductDetailPath(ONE_BHK)}");
    expect(content).not.toMatch(/\/products\/portable-1bhk/);
    const oneBhk = getProductById("58");
    if (oneBhk) {
      expect(oneBhk.categorySlug).toBe(PREFAB_HOMES);
      expect(PORTABLE_COURTYARD_PROSE_NAME(oneBhk.name)).toMatch(/1BHK/);
    }
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableCourtyardHouseContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableCourtyardHouseContent /></div>}`);
  });
});

describe("Portable Courtyard House: images", () => {
  it("shows the owner's four views in the owner's gallery order, whole (they are 16:9)", () => {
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
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: DROPPED_SHA256[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("identifies each view as a design visualisation in its hidden alt text, naming only what it shows, never a photo or a size", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Design visualisation of the house from a front corner: two single-storey modules with cream panelled walls, timber-look trims and dark standing-seam metal roofs, joined by a covered sit-out with a timber-look ceiling, two cane chairs and a side table on a tiled floor with steps, a wide glazed sliding window looking into a living room and kitchen, and a timber door and windows on the second module, standing on concrete blocks in a gravel yard among palm trees",
      "Design visualisation of the front of the house straight on: two single-storey modules with cream panelled walls, timber-look trims and dark metal roofs on either side of a covered sit-out with two cane chairs, a wide glazed sliding window into the living room on the left, a timber door and windows on the right, and tiled steps, on concrete blocks in a gravel yard among palm trees",
      "Design visualisation of the house from overhead: the dark standing-seam metal roofs of the two modules with the lower sit-out roof between them, tiled steps at the front, and a gravel yard among palm trees",
      "Design visualisation of the inside of the living and kitchen module: a sofa and coffee table, a round dining table with four chairs, a fridge, a kitchen with wood-finish upper and lower cabinets, a hob and a sink, and a wide glazed sliding door with curtains looking out onto the covered sit-out and a garden",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, opens: alt.startsWith(DESIGN_VISUALISATION_ALT_PREFIX) }).toEqual({ src, opens: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|\breal\b|generated|floor plan|bedroom/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("shows no visualisation wording on the page: the hover tooltips drop it and the gallery note never has it", () => {
    // The gallery's tooltips are built from the alt by imageTitleFromAlt (ProductDetailServer imageMetaFor).
    expect(view).toContain("return { alt: altText, title: imageTitleFromAlt(altText) };");
    expect(GALLERY.map((src) => imageTitleFromAlt(getImageAltText(src)!))).toEqual([
      "The house from a front corner: two single-storey modules with cream panelled walls, timber-look trims and dark standing-seam metal roofs, joined by a covered sit-out with a timber-look ceiling, two cane chairs and a side table on a tiled floor with steps, a wide glazed sliding window looking into a living room and kitchen, and a timber door and windows on the second module, standing on concrete blocks in a gravel yard among palm trees",
      "The front of the house straight on: two single-storey modules with cream panelled walls, timber-look trims and dark metal roofs on either side of a covered sit-out with two cane chairs, a wide glazed sliding window into the living room on the left, a timber door and windows on the right, and tiled steps, on concrete blocks in a gravel yard among palm trees",
      "The house from overhead: the dark standing-seam metal roofs of the two modules with the lower sit-out roof between them, tiled steps at the front, and a gravel yard among palm trees",
      "The inside of the living and kitchen module: a sofa and coffee table, a round dining table with four chairs, a fridge, a kitchen with wood-finish upper and lower cabinets, a hob and a sink, and a wide glazed sliding door with curtains looking out onto the covered sit-out and a garden",
    ]);
    for (const src of GALLERY) {
      const title = imageTitleFromAlt(getImageAltText(src)!);
      expect({ src, wording: /visuali[sz]|design view/i.test(title) }).toEqual({ src, wording: false });
      // OptimizedImage and the thumbnails pass the tooltip through visibleImageCaption(); it survives unchanged.
      expect({ src, shown: visibleImageCaption(title) }).toEqual({ src, shown: title });
    }
    // The tooltip rule touches only alts that open with the prefix (design visualisations the owner chose to
    // identify in hidden alt text: this page, and any other page given the same treatment). Every other alt
    // is its own tooltip, unchanged, so no other gallery changes.
    for (const [file, alt] of Object.entries(productImageAltText)) {
      if (alt.startsWith(DESIGN_VISUALISATION_ALT_PREFIX)) continue;
      expect({ file, title: imageTitleFromAlt(alt) }).toEqual({ file, title: alt });
    }
    expect(imageTitleFromAlt("Reference image of a cabin")).toBe("Reference image of a cabin");
  });

  it("carries one included-items note, shown unchanged, with no label wording", () => {
    expect(getProductGalleryNote(SLUG)).toBe(GALLERY_NOTE);
    // The visible gallery note goes through visibleImageCaption(); this sentence survives it word for word.
    expect(visibleImageCaption(GALLERY_NOTE)).toBe(GALLERY_NOTE);
    expect(GALLERY_NOTE).not.toMatch(/photo|concept|reference|illustrat|render|visuali[sz]|\bAI\b|\breal\b|generated/i);
  });

  it("says the same about what the base price includes in the note, the specifications, the features and the copy", () => {
    // Owner, 2026-12-18: base kitchen cabinets and a wardrobe in each bedroom are included; upper kitchen
    // cabinets are not. The note excludes LOOSE furniture, so it never contradicts the fitted wardrobes.
    const spec = (label: string) => product.specifications?.find((s) => s.label === label)?.value;
    expect(spec("Included Fit-out")).toBe("Kitchen counter with base cabinets and sink, bathroom sanitaryware and wardrobes in both bedrooms");
    expect(spec("Included in the Price")).toBe("Both fitted modules and the covered sit-out roof");
    expect(spec("Quoted Separately")).toBe("Paving or decking, foundation work, freight and crane hire");
    expect(product.features).toContain("Kitchen of approximately 12 × 12 ft with a granite counter over base cabinets, sink, two-burner provision and exhaust fan");
    expect(product.features).toContain("Two bedrooms, each with a window and wardrobe");
    expect(PORTABLE_COURTYARD_MODULE_A[1].text).toContain("granite counter over base cabinets");
    expect(PORTABLE_COURTYARD_MODULE_B[0].text).toContain("each with a window and wardrobe");
    expect(GALLERY_NOTE).toMatch(/^Loose furniture, /);
    expect(GALLERY_NOTE).toContain("upper kitchen cabinets");
    expect(GALLERY_NOTE).not.toMatch(/wardrobe|base cabinet|(?<!upper )kitchen cabinets/i);
    expect(GALLERY_NOTE).toContain("sit-out paving");
    expect(PORTABLE_COURTYARD_PRICE_TEXT.quotedSeparately).toBe("Paving or decking, foundation work, freight and crane hire are quoted separately.");
    // Nothing published says the upper cabinets are included (the interior view's alt only describes the picture).
    const published = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      stripComments(content),
    ].join(" ");
    expect(published).not.toMatch(/upper (kitchen )?cabinets|wall cabinets/i);
  });

  it("stays out of the portable cabin range (prefab homes are not part of it)", () => {
    expect(rangeGroupOf(product)).toBeUndefined();
  });
});

describe("Prefab Homes category: the courtyard house is listed as supplied on enquiry", () => {
  const landing = resolveCategoryLanding(PREFAB_HOMES, products, categories)!;
  // Other enquiry-only homes join the category on their own branches (the Studio, 1BHK and Farm Stay
  // homes, 2026-12-17), so the assertions follow every listing with no online price, not only this one,
  // and "without" drops them all.
  const quoted = landing.models.filter((m) => m.priceLabel === undefined);
  const quotedNames = quoted.map((m) => m.name);
  const quotedList =
    quotedNames.length <= 2 ? quotedNames.join(" and ") : `${quotedNames.slice(0, -1).join(", ")} and ${quotedNames[quotedNames.length - 1]}`;
  const withoutIt = resolveCategoryLanding(
    PREFAB_HOMES,
    products.filter((p) => !quoted.some((m) => m.id === p.id)),
    categories,
  )!;

  it("lists it in the comparison table with no online price, after every priced listing", () => {
    const rows = landing.models;
    const row = rows.find((m) => m.id === ID)!;
    expect(row).toBeDefined();
    expect({ name: row.name, price: row.priceLabel, size: row.size }).toEqual({
      name: NAME,
      price: undefined,
      size: "2 modules of 30 × 12 ft (720 sq ft)",
    });
    const lastPriced = rows.map((m) => m.priceLabel !== undefined).lastIndexOf(true);
    expect(rows.indexOf(row)).toBeGreaterThan(lastPriced);
  });

  it("names it in the intro without counting it as sold online", () => {
    expect(quotedNames).toContain(NAME);
    const intro = landing.intro.join(" ");
    expect(intro).toContain(
      "Two home designs are sold online at a fixed price that includes 18% GST for the configuration shown below. " +
        `The ${quotedList} ${quoted.length === 1 ? "is" : "are"} supplied on enquiry, with transport, placement and site connections itemised in a written quotation. ` +
        "The foundation and site services are prepared before installation,",
    );
    expect(intro).not.toMatch(/\b\d+ home designs\b|Three home designs/i);
  });

  it("without an enquiry-only listing the intro is word for word what it was", () => {
    expect(withoutIt.intro[1]).toBe(
      "Two home designs are sold online at a fixed price that includes 18% GST for the configuration shown below. " +
        "The foundation and site services are prepared before installation, and changes to the plan, finishes or size are priced in a written quotation. " +
        "If you would rather build a conventional RCC house on your plot, see our home construction services.",
    );
  });

  it("marks it as supplied on enquiry in the FAQ that compares the designs, and nowhere else changes", () => {
    const faq = (l: typeof landing) => l.faqs.find((f) => f.question === "What is the difference between the home designs listed here?")!.answer;
    expect(faq(landing)).toContain(`${NAME} is listed as 2 modules of 30 × 12 ft (720 sq ft), supplied on enquiry`);
    expect(faq(withoutIt)).not.toContain("supplied on enquiry");
    // Every other FAQ is word for word the same with and without the enquiry-only homes.
    const others = (l: typeof landing) => l.faqs.filter((f) => !f.question.startsWith("What is the difference")).map((f) => [f.question, f.answer]);
    expect(others(landing)).toEqual(others(withoutIt));
  });
});
