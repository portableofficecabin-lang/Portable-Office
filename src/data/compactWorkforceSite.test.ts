import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import {
  packagePriceInclGst,
  packagePriceLine,
  quoteOnlyPackagePrice,
  skusWithQuoteOnlyPackagePrice,
} from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels } from "./portableCabinRange";
import { sellPrice } from "@/lib/pricing/gst";
import {
  COMPACT_WORKFORCE_SITE_BUILDINGS,
  COMPACT_WORKFORCE_SITE_FAQS,
} from "@/components/products/CompactWorkforceSiteContent";

/**
 * Prefab Workers’ Camp Package (id 50, POC-CWS): the owner's page copy and three images, 2026-12-15.
 *
 * Owner decisions the page rests on:
 *   - a package of three prefabricated buildings: a 60 × 24 ft G+1 sleeping block (linked to the Workmen
 *     Accommodation page), a 30 × 10 ft dining unit and a 24 × 12 ft washroom unit;
 *   - enquiry-only, with "Request a Site Quote" (no cart, no JSON-LD offer, no feed item);
 *   - "Approve, show ₹29,94,840": ONE GST-inclusive base package price, display only, without the draft's
 *     word "Proposed";
 *   - "All 3, no note": the three AI views with alt text only, no label, caption or gallery note.
 * Only the approved package total is published.
 */

const ID = "50";
const SKU = "POC-CWS";
const SLUG = "compact-workforce-site";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** The owner's numbering: aerial, the sleeping block's rear wall, ground-level view of all three. */
const GALLERY = [
  "/images/products/compact-workforce-site/compact-workforce-site-aerial.webp",
  "/images/products/compact-workforce-site/compact-workforce-site-sleeping-block-rear.webp",
  "/images/products/compact-workforce-site/compact-workforce-site-front.webp",
];

const INTRO =
  "Bring sleeping rooms, dining and washrooms together in three prefabricated buildings planned around one site layout. The package suits projects setting up accommodation for their first crew, with the building positions, pedestrian routes and utility connections planned before delivery.";

const SCOPE =
  "The base package covers the three buildings, including their specified internal wiring, plumbing and fittings. Foundations, water tanks, septic or sewer connections, external water, drainage and power connections, kitchen appliances, loose furniture, transport, unloading and installation are quoted separately.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/CompactWorkforceSiteContent.tsx");
const priceBox = read("src/components/products/QuoteOnlyPackagePriceBox.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Prefab Workers’ Camp Package (POC-CWS): a dedicated, enquiry-only package page", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the sleeping block it is built around", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Prefab Workers’ Camp Package",
      category: "g1-workmen-accommodation",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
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
    expect(c.h1Title).toBe("Prefab Workers’ Camp Package");
    expect(seo.h1).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within the site inventory's 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Prefab Workers’ Camp Package: Block, Canteen, Toilets");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("claims only its own search intent (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    expect(seo.keywords.split(",")[0].trim()).toBe("prefab workers camp package");
    expect(seo.keywords).not.toMatch(/workmen|g\+1|labou?r colony|labou?r camp|hutment|bunk\s*house|portable toilet/i);
    // No other product page targets "workforce site".
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      expect({ id: p.id, hit: /workforce site/i.test(`${other.title} ${other.keywords} ${other.h1 ?? ""}`) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.bestFor).toBe("A project’s first crew");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    expect(getKeySpecs(c).map((s) => s.label)).toContain("Delivery");
  });
});

describe("Prefab Workers’ Camp Package: the owner-approved package price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive base package price, ₹29,94,840, without the draft's 'Proposed'", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(2_538_000);
    expect(sellPrice(price.basePrice)).toBe(2_994_840);
    expect(packagePriceInclGst(price)).toBe("₹29,94,840");
    expect(packagePriceLine(price)).toBe("Base package price · ₹29,94,840 including 18% GST");
    expect(JSON.stringify(price)).not.toMatch(/proposed|subject to approval/i);
  });

  it("states what the price covers and what is quoted separately, in the owner's words, as the copy below says", () => {
    expect(`${price.covers} ${price.quotedSeparately}`).toBe(SCOPE);
    expect(prose(content)).toContain(SCOPE);
  });

  it("is shown only while the package is not sold online, and only for this SKU", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    // Other enquiry-only pages share quoteOnlyPackagePrices.ts; each page's own test guards its record, and
    // quoteOnlyDisplayRules.test.ts holds every record to the enquiry-only rule. So this list is not pinned
    // here: a new page with a display price never has to edit this file (2026-12-17).
    expect(skusWithQuoteOnlyPackagePrice()).toContain(SKU);
    // Never also a set of per-size price options.
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
  });

  it("renders in the price box with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);");
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(priceBox).not.toMatch(/addToCart|useCart|BuyNowCTA|<Button|<Link|href=/);
    expect(content).toContain("packagePriceLine(packagePrice)");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the approved package total, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in the package's own files and records must be one of these: the total before and
    // including GST, the GST rate and the site area. An allowlist, so the test never has to spell out a
    // figure that must stay off the site.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["25,38,000", "2_538_000", "2538000", "29,94,840", "2994840", "6,000", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    // In the shared price file, only this package's record plus the module's own header and code: every other
    // record there is checked by its own page test with the same allowlist rule, so a new page's price never
    // has to be added to this allowlist (2026-12-17).
    const pricesFile = read("src/data/quoteOnlyPackagePrices.ts");
    const key = pricesFile.indexOf(`"${SKU}": {`);
    const recordStart = pricesFile.lastIndexOf("/*", key);
    const recordEnd = pricesFile.indexOf("},", key) + 2;
    const objectStart = pricesFile.indexOf("const QUOTE_ONLY_PACKAGE_PRICES");
    const objectEnd = pricesFile.indexOf("\n};", key);
    expect([key, recordStart, objectStart, objectEnd].every((i) => i > 0) && recordStart > objectStart && recordEnd < objectEnd).toBe(true);
    const ownRecord = pricesFile.slice(recordStart, recordEnd);
    expect(ownRecord).toContain("2_538_000");
    const sources = {
      "quoteOnlyPackagePrices.ts (header and code)": pricesFile.slice(0, objectStart) + pricesFile.slice(objectEnd),
      "quoteOnlyPackagePrices.ts (this record)": ownRecord,
      "CompactWorkforceSiteContent.tsx": content,
      "QuoteOnlyPackagePriceBox.tsx": priceBox,
      // This product's records in the shared catalogue, SEO and commerce files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      packagePrice: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
    };
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Prefab Workers’ Camp Package: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Package at a glance",
      "How the three buildings fit together",
      "A pedestrian path connects the sleeping block’s staircase to the washroom and dining units.",
      "Workers can reach the washrooms without passing through the dining area, and the site plan can keep pedestrian routes clear of vehicle access and unloading areas.",
      "Allow around 6,000 sq ft of level ground for initial planning.",
      "The final footprint depends on the plot shape, access and space needed between buildings.",
      "The layout supplied with your quotation shows the three building footprints, staircase position, pedestrian route, utility connection points and unloading side.",
      "Your site team can use it to coordinate bases and external services before delivery.",
      "If your workforce grows, the layout can allow for a second sleeping block.",
      "We’ll review whether the dining and washroom facilities need to expand with it.",
      "Package price and scope",
      SCOPE,
      "Share your delivery PIN code, peak crew headcount and a plot sketch.",
      "We’ll confirm the site layout, building specifications and delivery and installation costs in your written quotation.",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("lists the three buildings of the owner's table", () => {
    expect(COMPACT_WORKFORCE_SITE_BUILDINGS.map((b) => [b.name, b.size, b.purpose])).toEqual([
      ["G+1 sleeping block", "60 × 24 ft", "Two-storey accommodation from the Workmen Accommodation range"],
      ["Dining unit", "30 × 10 ft", "Separate dining space with a serving hatch, wash points and a floor drain"],
      ["Washroom unit", "24 × 12 ft", "WCs, bathing points and urinals with internal plumbing and grouped connection points"],
    ]);
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Building", "Size", "Purpose"]);
    // On phones the header row is hidden and each building stacks, so the table never scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
  });

  it("has the owner's two FAQs", () => {
    expect(COMPACT_WORKFORCE_SITE_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can I get a quote for just one of the buildings?",
        "Yes. Tell us which building you need, and we’ll prepare a separate quotation. The complete package includes a coordinated layout for all three buildings and their connections.",
      ],
      [
        "Does the package include water tanks and the septic or sewer connection?",
        "The washroom unit includes its specified internal plumbing. Water tanks and the external septic or sewer connection are quoted separately based on your site and existing services.",
      ],
    ]);
  });

  it("links the sleeping block's name once to the Workmen Accommodation page, and the quote button to the contact page", () => {
    expect(content.match(/getProductDetailPath\(WORKMEN_ACCOMMODATION\)/g)).toHaveLength(1);
    expect(content).toContain('getProductById("39")');
    expect(getProductDetailPath(getProductById("39")!)).toBe("/products/workmen-accommodation");
    expect(content).toMatch(/building\.id === "sleeping-block" && WORKMEN_ACCOMMODATION/);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<CompactWorkforceSiteContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><CompactWorkforceSiteContent /></div>}`);
  });
});

describe("Prefab Workers’ Camp Package: images", () => {
  it("shows the owner's three views in the owner's order, whole (wider than the 4:3 frame)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves each view with the AI source type in its XMP", () => {
    for (const src of GALLERY) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const bytes = readFileSync(file).toString("latin1");
      expect({ src, ai: bytes.includes(AI_SOURCE) }).toEqual({ src, ai: true });
      expect({ src, notPhoto: bytes.includes("AI-generated image, not a photograph.") }).toEqual({ src, notPhoto: true });
    }
  });

  it("gives each view alt text that names only what it shows, never a photo, with no label, caption or note", () => {
    expect(getImageAltText(GALLERY[0])).toBe(
      "Aerial view of a two-storey sleeping block, a separate dining unit and a washroom unit linked by a paved pedestrian path",
    );
    for (const src of GALLERY) {
      const alt = getImageAltText(src);
      expect({ src, hasAlt: typeof alt === "string" && alt.length > 40 }).toEqual({ src, hasAlt: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render/i.test(alt!) }).toEqual({ src, photoOrLabel: false });
      // The views do not show the buildings' sizes (the dining unit reads wider than 30 × 10 ft), so no alt states one.
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt!) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    // Owner: "All 3, no note".
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });

  it("puts the package in the portable cabin range under Worker Accommodation, with no price on its card", () => {
    const model = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(model).toBeDefined();
    expect({ group: model.group, price: model.price, name: model.name, construction: model.construction }).toEqual({
      group: "worker-accommodation",
      price: null,
      name: "Prefab Workers’ Camp Package",
      construction: "Prefabricated buildings",
    });
  });
});
