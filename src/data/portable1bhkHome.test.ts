import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { categories, getProductById, getProductDetailPath, products } from "./products";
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
import { rangeGroupOf } from "./portableCabinRange";
import { resolveCategoryLanding } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import {
  PORTABLE_1BHK_CLOSING,
  PORTABLE_1BHK_FAQS,
  PORTABLE_1BHK_FIT_OUT,
  PORTABLE_1BHK_INSIDE,
  PORTABLE_1BHK_NOTES,
  PORTABLE_1BHK_SITE_PREPARATION,
  PORTABLE_1BHK_SIZE_ROW,
  PORTABLE_1BHK_UPGRADES,
  PORTABLE_1BHK_UPGRADES_NOTE,
} from "@/components/products/Portable1BhkHomeContent";

/**
 * Portable 1BHK House, 40 × 12 ft (id 58, POC-P1BHK-4012): the owner's page copy and images, 2026-12-17.
 * Listed as "Portable 1BHK Home" until the owner approved its keyword-led name, title and lead keyword
 * the same day (slug unchanged).
 *
 * Owner decisions the page rests on (2026-12-17):
 *   - "Approve, show ₹8,36,620": enquiry-only with "Request a Site Quote" (no cart, no JSON-LD offer, no
 *     feed item), showing ONE GST-inclusive ex-works base price and the standard fit-out as page content
 *     only; transport, unloading and placement, the foundation, site utility connections and optional
 *     upgrades are quoted separately;
 *   - "All 4: order 2, 3, 1, 4": the front corner, the living room toward the kitchenette, the front
 *     straight on and the plain back wall, with alt text and no label;
 *   - "One note covering all": one gallery sentence saying the furniture, appliances, kitchen cabinets
 *     and front deck in the views are not part of the standard price, and the copy's deck sentence says
 *     "exterior pictures" (no image label wording);
 *   - "Match the picture": the kitchenette is "along one long wall" (the copy said "the far wall").
 * Filed under Prefab Homes beside the Family Prefab Home 2BHK. Only the GST-inclusive price is published.
 */

const ID = "58";
const SKU = "POC-P1BHK-4012";
const SLUG = "portable-1bhk-home";
const PREFAB_HOMES = "prefab-homes";

/** The owner's order: front corner, living room toward the kitchenette, front straight on, plain back wall. */
const GALLERY = [
  "/images/products/portable-1bhk-home/portable-1bhk-home-front-corner.webp",
  "/images/products/portable-1bhk-home/portable-1bhk-home-living-kitchenette.webp",
  "/images/products/portable-1bhk-home/portable-1bhk-home-front.webp",
  "/images/products/portable-1bhk-home/portable-1bhk-home-back.webp",
];

/** sha256 of the files the owner dropped (cabin (2), (3), (1), (4)). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const DROPPED_SHA256 = [
  "f28a644c48d75a0b5f8bbb67102c740d98bea919315ebd333599afbc00c957e9",
  "4335b561308f71eeeec1d0d17a47d9866a48e39f60f6d9fa0f93647db442bc13",
  "4a10a6b063827e85f97eb2ed2a557605b94fe34bda0fdc5069da501b9dcedf32",
  "147eeace6525c8d67ccefef6a7df813e8a753f7694b5cb2a14d2c3f600a1dba4",
];

const INTRO =
  "A 40 × 12 ft portable home with a private bedroom, a separate living room, a kitchenette, and a bathroom. With 480 sq ft of floor area, it suits extended farmhouse stays, homestay guests, or a private living space on a family plot.";
const INTRO_FIRST_SENTENCE =
  "A 40 × 12 ft portable home with a private bedroom, a separate living room, a kitchenette, and a bathroom.";
const GALLERY_NOTE = "Furniture, appliances, kitchen cabinets and the front deck shown are not part of the standard price.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/Portable1BhkHomeContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The JSX of the rendered component (from its `export const`), so headings can be checked in page order. */
const jsx = content.slice(content.indexOf("export const Portable1BhkHomeContent"));

describe("Portable 1BHK House (POC-P1BHK-4012): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the prefab homes", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Portable 1BHK House, 40 × 12 ft",
      category: PREFAB_HOMES,
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Driver Rest & Dispatch Cabin (id 56), so every existing product keeps its
    // position. Relative, not "last": id 57 and later pages (on their own branches) may land before it.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "56"));
    expect(products.findIndex((p) => p.id === "56")).toBeGreaterThan(-1);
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

  it("uses one H1, a <title> that matches the commerce title, and the owner's introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe("Portable 1BHK House, 40 × 12 ft");
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 60 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Portable 1BHK House 40 × 12 ft, Ready to Move");
    expect(seo.title.length).toBeLessThanOrEqual(60);
    expect(product.description).toBe(INTRO);
    // The meta and JSON-LD description: the introduction's first sentence, word for word, within the snippet.
    expect(INTRO.startsWith(INTRO_FIRST_SENTENCE)).toBe(true);
    expect(seo.description).toBe(INTRO_FIRST_SENTENCE);
    expect(seo.description.length).toBeLessThanOrEqual(160);
  });

  it("leaves the prefab home, 2BHK, villa, farmhouse prefab, studio, farm stay, cottage and courtyard terms to the pages that own them (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("portable 1bhk house");
    expect(new Set(keywords).size).toBe(keywords.length);
    // The sibling homes own these: the Family Prefab Home 2BHK, the Luxury Prefab Villa, the Portable
    // Studio House, the Prefab Farm Stay Cottage and the Portable Courtyard House (two-bedroom, sit-out).
    const otherTerms = /\b[23]\s?bhk\b|two[- ]bedroom|\bvilla\b|\bstudio\b|farm\s?stay|cottage|courtyard|sit-out|farmhouse prefab|^prefab homes?$/i;
    for (const k of keywords) {
      expect({ k, oneBhk: /\b1\s?bhk\b/i.test(k) }).toEqual({ k, oneBhk: true });
      expect({ k, otherTerm: otherTerms.test(k) }).toEqual({ k, otherTerm: false });
    }
    // The title and H1 target only the 1BHK House too.
    expect({ t: otherTerms.test(seo.title), h: otherTerms.test(seo.h1 ?? "") }).toEqual({ t: false, h: false });
    // Owner, 2026-12-17: every place the page names the listing says "House" ("the Portable 1BHK House");
    // generic words such as "home" in the owner's prose stay, and so do the search variants "portable 1 bhk
    // home" and "1bhk portable home" in the keywords (not checked here).
    const named = [
      JSON.stringify({ n: product.name, d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify({ t: seo.title, h: seo.h1, d: seo.description }),
      JSON.stringify(getCommerce(ID)),
      content.replace(/\/\*[\s\S]*?\*\//g, ""),
    ].join(" ");
    expect(named).not.toMatch(/1\s?BHK Home/i);
    expect(content).toContain("the Portable 1BHK House");
    // No other product page targets a 1BHK house. The guard reads only the fields a page ranks for (its
    // <title>, meta keywords and H1): descriptions, body copy and internal links may still name and link
    // the 1BHK House to compare the homes (the Courtyard House's "See the Portable 1BHK House" link, the
    // Farm Stay FAQ), and that is not cannibalisation.
    const targetsOneBhk = (seoData: ReturnType<typeof getProductSEO>) =>
      /\b1\s?bhk\b|one[- ]bedroom/i.test(`${seoData.title} ${seoData.keywords} ${seoData.h1 ?? ""}`);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      expect({ id: p.id, hit: targetsOneBhk(other) }).toEqual({ id: p.id, hit: false });
      // A comparison in a sibling's description or copy does not trip the guard.
      expect(targetsOneBhk({ ...other, description: "Looking for a single module? See the Portable 1BHK House." })).toBe(false);
    }
    expect(targetsOneBhk(getProductSEO(ID, product.name))).toBe(true);
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 12 ft (480 sq ft)");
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
    // The Prefab Homes line (farmhouses, resorts, weekend homes, guest houses) already fits the home.
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(getProductApplication(PREFAB_HOMES, "family-prefab-home-2bhk"));
  });

  it("states no city, certification, warranty, lifespan or delivery-time claim in its own text", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      content.replace(/\/\*[\s\S]*?\*\//g, ""),
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|warrant\w*|guarantee\w*|lifespan|life span|service life|years?)\b/i);
    expect(own).not.toMatch(
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i,
    );
    // Nothing promises free delivery, a delivery window, an installation time or a one-truck delivery
    // (40 ft freight is unconfirmed; the owner's copy confirms the placement method per site).
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch|one[- ]day|one[- ]week|\d+\s*(days?|weeks?)\b|one truck/i);
  });
});

describe("Portable 1BHK House: the owner-approved base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹8,36,620", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(709_000);
    expect(sellPrice(price.basePrice)).toBe(836_620);
    expect(packagePriceInclGst(price)).toBe("₹8,36,620");
    expect(packagePriceLine(price)).toBe("Base price · ₹8,36,620 including 18% GST");
  });

  it("states that the price is ex-works and what is quoted separately, in the owner's words, as the copy below says", () => {
    expect(price.covers).toBe("The base price is ex-works.");
    expect(price.quotedSeparately).toBe(
      "Transport, unloading and placement, foundation, site utility connections, and optional upgrades are quoted separately.",
    );
    expect(PORTABLE_1BHK_NOTES).toEqual({ exWorks: price.covers, quotedSeparately: price.quotedSeparately });
    // The ex-works sentence is shown only beside the price.
    expect(jsx).toContain("{price && <>{EX_WORKS_NOTE} </>}");
  });

  it("is shown only while the home is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // Once, in the size table.
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the approved price and the GST rate, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's price breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["709_000", "709000", "8,36,620", "836620", "836_620", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "Portable1BhkHomeContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split(`"${SKU}"`)[0].split("Portable 1BHK House (id 58)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split(`id: "58", sku: "${SKU}"`)[0].split("PORTABLE 1BHK HOUSE")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "58",')[0].split("PORTABLE 1BHK HOUSE")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"58": {')[0].split("Portable 1BHK House (id 58)")[1] ?? "",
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

describe("Portable 1BHK House: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with the quote button and the ex-works note after the size table", () => {
    const marks = [
      "Size and price",
      "{packagePriceInclGst(price)}",
      "Request a Site Quote",
      "{QUOTED_SEPARATELY_NOTE}",
      "Inside the home",
      "Standard fit-out",
      "Optional upgrades",
      "<WithBold para={UPGRADES_NOTE} />",
      "Delivery and site preparation",
      "<WithBold para={SITE_PREPARATION} />",
      "FAQs",
      "{CLOSING.before}",
    ];
    let at = -1;
    for (const s of marks) {
      const i = jsx.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
    expect(jsx.match(/<h2 /g)).toHaveLength(6);
  });

  it("has the owner's size table row: size, floor area, layout and base price including GST", () => {
    expect(PORTABLE_1BHK_SIZE_ROW).toEqual({
      size: "40 × 12 ft",
      floorArea: "480 sq ft",
      layout: "1 private bedroom, living room, kitchenette, and bathroom",
    });
    expect(content).toContain("const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...jsx.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Floor area", "Layout", "{PRICE_HEADING}", "Upgrade", "What can be added"]);
    // On phones the header rows are hidden and each row stacks with its own labels, so nothing scrolls sideways.
    expect(jsx.match(/<thead className="hidden sm:table-header-group">/g)).toHaveLength(2);
    expect(jsx).toContain('<span className="sm:hidden text-muted-foreground">Floor area: </span>');
    // The floor area and price are bold, as in the owner's copy.
    expect(jsx).toContain("<strong className={STRONG}>{SIZE_ROW.floorArea}</strong>");
    expect(jsx).toContain("<strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(price)}</strong>");
  });

  it("has the owner's 'Inside the home' text word for word, with the kitchenette along one long wall (owner, 2026-12-17)", () => {
    expect(PORTABLE_1BHK_INSIDE).toEqual([
      {
        text: "The entrance opens into a living room approximately 16 ft long, with a kitchenette along one long wall. The kitchenette includes a counter, sink, hob provision, and countertop sockets. A short passage leads to a tiled bathroom with a WC, shower, and washbasin.",
        bold: ["16 ft long"],
      },
      {
        text: "The bedroom is approximately 12 × 11 ft and has its own door. Windows on two walls provide cross-ventilation, and the room has space for a double bed and wardrobe. Final room dimensions are confirmed on the approved layout.",
        bold: ["12 × 11 ft"],
      },
    ]);
    // The header comment records the copy's old wording; the rendered text must not use it.
    expect(content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")).not.toContain("the far wall");
  });

  it("has the owner's standard fit-out, upgrades and site-preparation text, word for word", () => {
    expect(PORTABLE_1BHK_FIT_OUT).toEqual([
      "Insulated sandwich-panel walls and roof, with finished flooring over a cement-board deck.",
      "Lockable entrance door and windows with mesh screens and grilles.",
      "Kitchenette counter with sink, hob provision, and countertop sockets.",
      "Tiled bathroom with WC, shower, washbasin, and internal plumbing.",
      "Lights, fans, switches, and sockets wired to an MCB distribution board, plus an AC provision in the bedroom.",
    ]);
    // Quoted on request: none carries a price.
    expect(PORTABLE_1BHK_UPGRADES).toEqual([
      { upgrade: "Kitchen cabinetry", adds: "Wall and base cabinets around the kitchenette counter" },
      { upgrade: "Bedroom AC", adds: "Air-conditioning equipment for the bedroom" },
      { upgrade: "Furniture package", adds: "Bed, wardrobe, sofa, table, and chairs" },
      { upgrade: "Front deck", adds: "A verandah with steps and railing" },
    ]);
    // "exterior pictures", not the copy's "exterior concept" (no image label wording, owner 2026-12-15/17).
    expect(PORTABLE_1BHK_UPGRADES_NOTE).toEqual({
      text: "All upgrades are quoted on request. The deck shown in the exterior pictures is optional.",
      bold: ["quoted on request"],
    });
    expect(content).not.toMatch(/concept|generated/i);
    expect(PORTABLE_1BHK_SITE_PREPARATION).toEqual({
      text: "The home needs a prepared level base, water supply, a drain or septic connection, and single-phase power. Share your delivery PIN code, plot dimensions, and vehicle access details so we can confirm the layout, placement method, and site requirements. We provide the base and utility connection drawing with the quotation.",
      bold: ["delivery PIN code, plot dimensions, and vehicle access details"],
    });
    // Every bold phrase is in its paragraph, once.
    for (const p of [...PORTABLE_1BHK_INSIDE, PORTABLE_1BHK_UPGRADES_NOTE, PORTABLE_1BHK_SITE_PREPARATION]) {
      for (const b of p.bold) expect({ b, count: p.text.split(b).length - 1 }).toEqual({ b, count: 1 });
    }
  });

  it("has the owner's two FAQs, the 2BHK linked once in the closing line, and one quote button to the contact page", () => {
    expect(PORTABLE_1BHK_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can I make the bedroom larger or the living room smaller?",
        "Yes. We can adjust the room proportions within the 40 ft length, subject to the bathroom and kitchenette service positions. The final layout is agreed at the quotation stage.",
      ],
      [
        "Does it come furnished?",
        "Furniture is available as an optional factory-fitted package. The base price includes the standard fit-out listed above.",
      ],
    ]);
    expect(`${PORTABLE_1BHK_CLOSING.before}${PORTABLE_1BHK_CLOSING.link}${PORTABLE_1BHK_CLOSING.after}`).toBe(
      "Need a second bedroom? See our Family Prefab Home 2BHK.",
    );
    // The link words are the live 2BHK page's name, and point at it.
    const twoBhk = getProductById("4")!;
    expect(PORTABLE_1BHK_CLOSING.link).toBe(twoBhk.name);
    expect(content).toContain(`const TWO_BHK_PATH = "${getProductDetailPath(twoBhk)}";`);
    expect(content.match(/family-prefab-home-2bhk/g)).toHaveLength(1);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<Portable1BhkHomeContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><Portable1BhkHomeContent /></div>}`);
  });
});

describe("Portable 1BHK House: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 3:1 and 2:1)", () => {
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

  it("gives each view alt text that names only what it shows, never a photo or a size, with no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Single-storey home seen from a front corner, with slate-blue vertical profiled-sheet walls, a dark metal roof with gutters, a covered front deck with two rattan chairs and potted plants, a timber-clad entrance door with a wall light, timber-faced steps, a wide sliding window looking into a living room and a smaller curtained window, standing on concrete blocks in a gravel yard among palm trees",
      "Inside a home with wood-finish walls: a beige sofa, an oval coffee table on a jute rug, a ceiling fan, a dining table with two chairs beside a wide sliding window, a fridge and a kitchenette along one long wall with upper and lower cabinets and a sink, a door on the right, and a bed seen through a doorway at the far end",
      "Front of a single-storey home straight on, with slate-blue vertical profiled-sheet walls, a covered deck with two rattan chairs at one end, a timber-clad entrance door, a wide sliding window looking into a living room, a smaller curtained window and a wall-mounted utility box, on concrete blocks in a gravel yard",
      "Plain long wall of a single-storey home with slate-blue vertical profiled-sheet cladding, a dark metal roof and downpipes at both ends, and no openings, standing on concrete blocks in a gravel yard among palm trees",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|\breal\b|generated/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the owner's one included-items note, shown unchanged, with no label wording", () => {
    expect(getProductGalleryNote(SLUG)).toBe(GALLERY_NOTE);
    // The visible gallery note goes through visibleImageCaption(); this sentence survives it word for word.
    expect(visibleImageCaption(GALLERY_NOTE)).toBe(GALLERY_NOTE);
    expect(GALLERY_NOTE).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|\breal\b|generated/i);
  });

  it("stays out of the portable cabin range (prefab homes are not part of it)", () => {
    expect(rangeGroupOf(product)).toBeUndefined();
  });
});

describe("Prefab Homes category: the 1BHK is listed as supplied on enquiry", () => {
  const landing = resolveCategoryLanding(PREFAB_HOMES, products, categories)!;
  // Other enquiry-only homes join the category on their own branches (the 30 × 12 ft Portable Studio Home
  // and a Portable Farm Stay Room, 2026-12-17), so the assertions follow every listing with no online
  // price, not only this one, and "without" drops them all.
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
      name: "Portable 1BHK House, 40 × 12 ft",
      price: undefined,
      size: "40 × 12 ft (480 sq ft)",
    });
    const lastPriced = rows.map((m) => m.priceLabel !== undefined).lastIndexOf(true);
    expect(rows.indexOf(row)).toBeGreaterThan(lastPriced);
  });

  it("names it in the intro without counting it as sold online", () => {
    expect(quotedNames).toContain("Portable 1BHK House, 40 × 12 ft");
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
    expect(faq(landing)).toContain("Portable 1BHK House, 40 × 12 ft is listed as 40 × 12 ft (480 sq ft), supplied on enquiry");
    expect(faq(withoutIt)).not.toContain("supplied on enquiry");
    // Every other FAQ is word for word the same with and without the enquiry-only homes.
    const others = (l: typeof landing) => l.faqs.filter((f) => !f.question.startsWith("What is the difference")).map((f) => [f.question, f.answer]);
    expect(others(landing)).toEqual(others(withoutIt));
  });
});
