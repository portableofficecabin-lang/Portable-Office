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
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels } from "./portableCabinRange";
import { sellPrice } from "@/lib/pricing/gst";
import {
  LABOUR_COLONY_120X24_G2_FAQS,
  LABOUR_COLONY_120X24_G2_SIZE_ROW,
} from "@/components/products/LabourColony120x24G2Content";

/**
 * 120 × 24 ft G+2 Labour Colony (id 51, POC-LC-120G2): the owner's listing copy and images, 2026-12-16.
 *
 * Owner decisions the page rests on (2026-12-16):
 *   - "Approve both": a separate listing, enquiry-only with "Request a Site Quote" (no cart, no JSON-LD
 *     offer, no feed item), showing ONE GST-inclusive listed price, ₹67,24,820, as page content only;
 *   - "Rear + room now": the first copy stated three staircases (one at each end and one in the middle),
 *     but the front, three-quarter and aerial views show only the two end staircases, so the gallery was
 *     the rear elevation and a sleeping room, with alt text only (no label, caption or note). On
 *     2026-12-17 the owner chose "Add all 3, fix text": all five views, exteriors first, and the copy
 *     now states two external staircases, one at each end;
 *   - "80 ft + 120 ft rows": the Labour Colony page (id 40, Merchant-fed) gets a size table naming both
 *     blocks without a price, the 120 ft row linking here; its own 80 × 24 ft G+2 offer is untouched;
 *   - "Keep as written": "our largest proposed three-storey Labour Colony block".
 * Only the GST-inclusive listed price is published.
 */

const ID = "51";
const SKU = "POC-LC-120G2";
const SLUG = "labour-colony-120x24-g2";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** All five of the owner's views (2026-12-17): the exteriors (three-quarter first), then a sleeping room. */
const GALLERY = [
  "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-three-quarter.webp",
  "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-front.webp",
  "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-rear.webp",
  "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-aerial.webp",
  "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-room.webp",
];

const INTRO =
  "The 120 × 24 ft G+2 is our largest proposed three-storey Labour Colony block. It provides 8,640 sq ft across three floors on a 2,880 sq ft building footprint. It suits projects such as metro depots, ports, refineries and township developments where workforce accommodation must fit alongside plant, storage and other site operations.";

const QUOTATION =
  "Your written site quotation confirms the room and bed count, fittings, base drawing, installation scope, crane and stacking requirements, and transport charges.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/LabourColony120x24G2Content.tsx");
const labourColonyContent = read("src/components/products/LabourColonyContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("120 × 24 ft G+2 Labour Colony (POC-LC-120G2): a separate, enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the Labour Colony", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "120 × 24 ft G+2 Labour Colony",
      category: getProductById("40")!.categorySlug,
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after every product that existed before it (the last was id 50), so each kept its position.
    // Later products are appended after it (id 52, the Portable Canteen Cabin for Workers; id 53, the 40 × 10 ft
    // Prefab Toilet & Bathroom Block for Labour Camps).
    expect(products.findIndex((p) => p.id === ID)).toBe(products.findIndex((p) => p.id === "50") + 1);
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
    expect(c.h1Title).toBe("120 × 24 ft G+2 Labour Colony");
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: the owner's heading, no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("120 × 24 ft G+2 Labour Colony for Sites with Limited Ground Space");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("claims only its own size (no keyword cannibalisation with the Labour Colony page)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("120 × 24 ft G+2 labour colony");
    for (const k of keywords) expect({ k, namesSize: /\b120\b/.test(k) }).toEqual({ k, namesSize: true });
    // The Labour Colony page keeps the general terms and its own 80 ft block; it never claims 120 ft.
    const lc = getProductSEO("40", getProductById("40")!.name);
    expect(`${lc.title} ${lc.keywords} ${lc.h1 ?? ""}`).not.toMatch(/\b120\b/);
    // No other product page targets a 120 ft G+2 block.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /\b120\b[^,]*G\+2|G\+2[^,]*\b120\b/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("120 × 24 ft, G+2 (three-storey)");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    expect(getKeySpecs(c).map((s) => s.label)).toContain("Delivery");
    // The "Range" chip says Labour Colony, not the G+1 category name ("Labour Colony" and "G+2" throughout).
    expect(getKeySpecs(c).find((s) => s.label === "Range")?.value).toBe("Labour Colony");
  });

  it("states no city, wind, seismic, certification or lifespan claim in its own text (owner's note)", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      prose(content.replace(/\/\*[\s\S]*?\*\//g, "")),
    ].join(" ");
    expect(own).not.toMatch(
      /\b(wind|seismic|earthquake|cyclone|certif\w*|BIS|NBC|IS \d+|ISO|lifespan|life span|service life|years?)\b/i,
    );
    expect(own).not.toMatch(
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Kanpur|Thane|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i,
    );
    // "Labour Colony" and "G+2" throughout; never "labour camp" or "workmen accommodation" as its name.
    expect(`${product.name} ${c.feedTitle} ${c.h1Title}`).not.toMatch(/camp|workmen|G\+1/i);
  });
});

describe("120 × 24 ft G+2 Labour Colony: the owner-approved listed price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive listed price, ₹67,24,820", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(5_699_000);
    expect(sellPrice(price.basePrice)).toBe(6_724_820);
    expect(packagePriceInclGst(price)).toBe("₹67,24,820");
    expect(packagePriceLine(price)).toBe("Listed price · ₹67,24,820 including 18% GST");
  });

  it("states what the price is for and what the site quotation confirms, as the copy below says", () => {
    expect(price.covers).toBe("The listed price is for the specified block.");
    expect(price.quotedSeparately).toBe(QUOTATION);
    expect(prose(content)).toContain(QUOTATION);
  });

  it("is shown only while the block is not sold online, and never also as per-size price options", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the copy with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content).toContain("packagePriceInclGst(listedPrice)");
    expect(content).toContain("${PACKAGE_PRICE_GST_NOTE}");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the approved listed price and the owner's floor areas, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate and the owner's floor areas. An allowlist, so the test never has to
    // spell out a figure that must stay off the site (the owner's price breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["5_699_000", "5699000", "67,24,820", "6724820", "6_724_820", "18%", "2,880", "8,640", "11,520"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "LabourColony120x24G2Content.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      listedPrice: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-LC-120G2"')[0].split("120 × 24 ft G+2 Labour Colony (id 51)")[1] ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("120 × 24 ft G+2 Labour Colony: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("states two staircases, one at each end, everywhere it names them (owner, 2026-12-17)", () => {
    const spec = product.specifications.find((s) => s.label === "Staircases & Walkways")!;
    expect(spec.value.startsWith("Two external steel staircases, one at each end, with covered walkways on both upper floors")).toBe(true);
    expect(product.features).toContain("Two external steel staircases, one at each end, with covered walkways on both upper floors");
    const everywhere = [text, product.description, product.shortDescription, ...product.features, ...product.specifications.map((s) => s.value)];
    for (const t of everywhere) {
      expect({ t, three: /three (external )?(steel )?staircases|in the middle|centre staircase|center staircase/i.test(t) }).toEqual({ t, three: false });
    }
  });

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Size and price",
      "Floor layout and access",
      "The frame, columns and base are designed for the three-storey configuration before fabrication.",
      // Owner, 2026-12-17 ("Add all 3, fix text"): two staircases, as every exterior view shows (was three).
      "The proposed layout includes two external steel staircases, one at each end, with covered walkways on both upper floors.",
      "Final stair positions, access routes and room layouts are confirmed on the project drawing.",
      "The ground floor can be configured for sleeping rooms or can incorporate a dining area, stores and a supervisor’s office.",
      "Room and bed counts are agreed when the layout is finalised.",
      "Factory fabrication and on-site installation",
      "We fabricate the block in modules and fit the windows, doors, fans, lights and wiring at our factory.",
      "On site, the ground-floor modules are positioned on the prepared base, the two upper floors are stacked by crane, and the staircases and walkways are fitted last.",
      "The modules retain their lifting lugs for dismantling and relocation to another site.",
      "Price and site quotation",
      "The listed price is",
      "for the specified block.",
      QUOTATION,
      "Share your plot dimensions, peak workforce headcount and ground conditions so we can prepare a layout and written site quotation.",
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

  it("has the owner's dedicated listing size table: size, floor area, price including GST, what it is for", () => {
    expect(LABOUR_COLONY_120X24_G2_SIZE_ROW).toEqual({
      size: "120 × 24 ft, G+2",
      floorArea: "2,880 sq ft per floor · 8,640 sq ft total",
      purpose: "One engineered three-storey block for sites with limited ground space and a large workforce.",
    });
    expect(content).toContain("const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Floor area", "{PRICE_HEADING}", "What it is for"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
    expect(content).toContain('<span className="sm:hidden text-muted-foreground">Floor area: </span>');
  });

  it("has the owner's two FAQs, the second linking once to the Labour Colony page", () => {
    expect(LABOUR_COLONY_120X24_G2_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "How much ground does the 120 × 24 ft G+2 Labour Colony need?",
        "Allow an indicative level strip of approximately 125 × 28 ft for initial planning, with additional room for stair access, crane setup and lifting operations. The final space requirements and base drawing depend on your site conditions.",
      ],
      [
        "How does the 120 ft G+2 compare with two 80 ft G+2 blocks?",
        "The 120 ft option provides 8,640 sq ft in one building with a shared base and services run. Two 80 × 24 ft G+2 blocks provide 11,520 sq ft combined and require space for two buildings. If the available plot cannot accommodate the 120 ft block, review the 80 × 24 ft G+2 option on the Labour Colony page.",
      ],
    ]);
    const linked = LABOUR_COLONY_120X24_G2_FAQS.filter((f) => f.link);
    expect(linked).toHaveLength(1);
    expect(linked[0].a.split(linked[0].link!.text)).toHaveLength(2);
    expect(linked[0].link).toEqual({ text: "Labour Colony page", to: "labour-colony" });
    expect(content.match(/getProductDetailPath\(LABOUR_COLONY\)/g)).toHaveLength(1);
    expect(content).toContain('getProductById("40")');
    expect(getProductDetailPath(getProductById("40")!)).toBe("/products/labour-colony");
    // The quote button goes to the contact page, once.
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<LabourColony120x24G2Content \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><LabourColony120x24G2Content /></div>}`);
  });
});

describe("120 × 24 ft G+2 Labour Colony: images", () => {
  it("shows all five of the owner's views, exteriors first, whole (the front and rear views are 3:1)", () => {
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

  it("gives each view alt text that names only what it shows, never a photo or a size, with no label or note", () => {
    expect(getImageAltText(GALLERY[0])).toBe(
      "Three-storey prefabricated block seen from a front corner, with white wall panels in a dark steel frame, a door and a grilled window for each room on every floor, railed walkways along both upper floors under the roof and an external steel staircase with yellow treads at each end",
    );
    expect(getImageAltText(GALLERY[1])).toBe(
      "Front of a three-storey prefabricated block in white wall panels within a dark steel frame, with a door and a grilled window for each room on every floor, railed walkways along both upper floors and an external steel staircase with yellow treads at each end",
    );
    expect(getImageAltText(GALLERY[2])).toBe(
      "Rear wall of a three-storey prefabricated block in white wall panels within a dark steel frame, with a row of grilled windows on each floor and an external steel staircase at each end",
    );
    expect(getImageAltText(GALLERY[3])).toBe(
      "Overhead view of a long prefabricated block with a corrugated metal roof on a concrete base, with a row of steel columns along one long side and an external steel staircase at each end",
    );
    expect(getImageAltText(GALLERY[4])).toBe(
      "Sleeping room with two steel double bunks, folded blankets, a grilled sliding window, a grey steel locker and a tube light on the panelled ceiling",
    );
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render/i.test(alt) }).toEqual({ src, photoOrLabel: false });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt) }).toEqual({ src, size: false });
      // The served file's XMP description repeats the alt.
      expect({ src, xmpAlt: readFileSync(join(process.cwd(), "public", src)).toString("utf8").includes(alt) }).toEqual({ src, xmpAlt: true });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });

  it("joins the portable cabin range under Worker Accommodation, with no price on its card", () => {
    const model = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(model).toBeDefined();
    expect({ group: model.group, price: model.price, name: model.name, construction: model.construction }).toEqual({
      group: "worker-accommodation",
      price: null,
      name: "120 × 24 ft G+2 Labour Colony",
      construction: "Prefabricated modules",
    });
  });
});

describe("Labour Colony page (id 40): the size table names the 120 ft block without a price", () => {
  it("keeps the Labour Colony's 80 × 24 ft G+2 Merchant offer exactly as it was", () => {
    const c = getCommerce("40")!;
    expect({ sku: c.sku, basePrice: c.basePrice, priceConfirmed: c.priceConfirmed, kind: c.kind, size: c.size }).toEqual({
      sku: "POC-LC-PREFAB",
      basePrice: 4200000,
      priceConfirmed: true,
      kind: "product",
      size: "80 ft × 24 ft, Ground + 2 Floors (G+2)",
    });
    expect(isPurchasable("40")).toBe(true);
    expect(feedEligible().some((x) => x.id === "40")).toBe(true);
  });

  it("adds a 'Labour Colony Sizes' table with the 80 ft and 120 ft rows in the owner's words, and no ₹ figure", () => {
    const section = labourColonyContent.slice(
      labourColonyContent.indexOf('<section id="labour-colony-sizes"'),
      labourColonyContent.indexOf("</section>", labourColonyContent.indexOf('<section id="labour-colony-sizes"')),
    );
    expect(section).toContain(">Labour Colony Sizes</h2>");
    const rows = labourColonyContent.slice(labourColonyContent.indexOf("const sizeRows = ["), labourColonyContent.indexOf("] as const;"));
    for (const s of [
      'size: "80 × 24 ft, G+2"',
      'floorArea: "1,920 sq ft per floor · 5,760 sq ft total"',
      '"The configuration listed on this page, available to buy online."',
      'size: "120 × 24 ft, G+2"',
      'floorArea: "2,880 sq ft per floor · 8,640 sq ft total"',
      '"Our largest proposed three-storey Labour Colony block, designed for projects that need to house a large workforce on a compact footprint."',
      'text: "View the dedicated listing for pricing."',
    ]) {
      expect({ s, found: rows.includes(s) }).toEqual({ s, found: true });
    }
    expect(`${rows}${section}`).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice|listedPrice|packagePrice/i);
    // The 120 ft row links to the new listing through the catalogue, once.
    expect(labourColonyContent).toContain('const LARGE_BLOCK = getProductById("51");');
    expect(labourColonyContent.match(/getProductDetailPath\(LARGE_BLOCK\)/g)).toHaveLength(1);
  });
});
