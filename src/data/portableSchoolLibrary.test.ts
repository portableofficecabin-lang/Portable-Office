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
  SCHOOL_LIBRARY_ACCESS,
  SCHOOL_LIBRARY_FAQS,
  SCHOOL_LIBRARY_LAYOUT,
  SCHOOL_LIBRARY_SITE_QUOTE,
  SCHOOL_LIBRARY_SIZE,
  SCHOOL_LIBRARY_WHERE_IT_FITS,
} from "@/components/products/PortableSchoolLibraryContent";

/**
 * Portable School Library, 30 × 12 ft (id 75, POC-PSL-3012): the owner's page copy and images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 75, SKU POC-PSL-3012, enquiry-only with "Request a Site Quote", never
 *     in the Merchant feed, the gallery free of visible labels, and the focus terms portable school library,
 *     prefab library cabin and portable reading room;
 *   - owner, 2026-12-19, "Approve, show ₹5,80,560": one display-only GST-inclusive base price;
 *   - owner, 2026-12-19, "All 4: order 2, 4, 3, 1": the front corner, the interior, the front and the back
 *     (no children's-corner view or floor plan was supplied);
 *   - owner, 2026-12-19, "Match pictures + note": sliding windows with security grilles (three in the front
 *     wall, one in each end wall), a steel door with a vision panel, closer, canopy and two steps, shelving
 *     along the windowless back wall with a bookcase at the far end, two tables with four chairs each (8
 *     seats, also in the meta description) and the librarian's desk at the far end; the capacity
 *     (approximately 2,500 books) and the fittings the views do not show stay, at the entrance end; one
 *     gallery note;
 *   - owner, 2026-12-19, "Portable Cabins → Office & Site": the category default (the copy's "Institutional"
 *     group does not exist).
 * Only the GST-inclusive price is published: the tax breakdown and the benchmark stay off the page.
 */

const ID = "75";
const SKU = "POC-PSL-3012";
const SLUG = "portable-school-library";
const NAME = "Portable School Library, 30 × 12 ft, Approx. 2,500 Books";

/** The order the owner chose: front corner, interior, front, back. */
const GALLERY = [
  "/images/products/portable-school-library/portable-school-library-front-corner.webp",
  "/images/products/portable-school-library/portable-school-library-interior.webp",
  "/images/products/portable-school-library/portable-school-library-front.webp",
  "/images/products/portable-school-library/portable-school-library-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (4), (3) and (1) as dropped). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["b40fc3df250a3a00", "6a9a88e41ae04029", "20c0a2589cb4bcb3", "ac628e8c7bf50fba"];

const INTRO =
  "This 30 × 12 ft fitted library gives schools a dedicated room for lending books, quiet reading and younger readers. It combines adjustable shelving for approximately 2,500 books, two reading tables with eight chairs, a librarian’s desk and issue counter, and a children’s corner with low picture-book shelves.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableSchoolLibraryContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Portable School Library (POC-PSL-3012): an enquiry-only listing", () => {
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
    // Appended after the Weighbridge Operator Cabin (id 63), so every existing product keeps its position.
    // Relative, not "last": other new pages (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === "63")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "63"));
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

  it("uses the owner's H1 and meta title, the meta description matched to the pictures, and the introduction as its description", () => {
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
      "30 × 12 ft portable school library with shelving for about 2,500 books, 8 reading seats, a librarian’s counter and a children’s corner. ₹5,80,560 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets library terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead.
    expect(keywords.slice(0, 3)).toEqual(["portable school library", "prefab library cabin", "portable reading room"]);
    expect(keywords).toHaveLength(8);
    for (const k of keywords) {
      expect({ k, ownTerm: /\blibrar(y|ies)\b|reading room/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own, including those claimed on other branches on 2026-12-19 (classroom 73,
      // computer lab 74, training room 55, and the shop and site cabins 63–72).
      expect({
        k,
        otherTerm:
          /security cabin|guard cabin|office cabin|site office|portable cabin|porta cabin|container|control room|classroom|modular school|computer lab|\bit lab|workstation lab|training room|induction|showroom|salon|bakery|weigh\s?bridge|first[- ]aid|cctv|workshop|ticket|repair/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    const own = `${seo.title} ${seo.h1 ?? ""}`;
    expect(own).not.toMatch(/classroom|modular school|computer lab|\bit lab|workstation lab|training room/i);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /\blibrar(y|ies)\b|reading room/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("30 × 12 ft (360 sq ft)");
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
      "School libraries, departmental reading rooms and community libraries for villages, residential developments and clubs",
    );
  });

  it("states no certification, warranty, lifespan or confirmed loads, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are upper case; case-sensitive, so "period is 4–5 weeks" is not read as an IS code.
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The copy asks that the shelving-zone floor load, the lighting target and an installation schedule be
    // confirmed before they are published: none of them is.
    expect(own).not.toMatch(/kg\s?\/\s?m|kg per|\blux\b|installation (period|schedule|time)|install(ed)? (in|within) \d/i);
    // The one place named is the owner's own yard, in the price sentence, as written.
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore"]);
  });
});

describe("Portable School Library: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹5,80,560", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(492_000);
    expect(sellPrice(price.basePrice)).toBe(580_560);
    expect(packagePriceInclGst(price)).toBe("₹5,80,560");
    expect(packagePriceLine(price)).toBe("Base price · ₹5,80,560 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted library ex-works from our Bangalore yard, including the shelving, reading furniture, librarian’s desk and counter, children’s fittings, windows, lighting and wiring. Books, catalogue equipment, AC and dehumidification equipment can be customer-supplied or quoted as options.",
    );
    expect(price.quotedSeparately).toBe("Transport, crane placement and plinth work are quoted separately.");
    expect(SCHOOL_LIBRARY_ACCESS).toBe("The transporter confirms route and site access for the 12 ft-wide unit before order acceptance.");
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the library is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    // The delivery section repeats the price record's own sentences, never a typed copy of them.
    expect(content).toContain("{price && <p>{`${price.covers} ${price.quotedSeparately} ${ACCESS}`}</p>}");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price, the GST rate and the copy's book counts", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate, and the copy's two book counts (which the money pattern also matches).
    // An allowlist, so the test never has to spell out a figure that must stay off the site (the owner's
    // tax breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["492_000", "492000", "5,80,560", "580560", "580_560", "18%", "2,500", "3,800"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableSchoolLibraryContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PSL-3012"')[0].split("Portable School Library (id 75)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "75", sku: "POC-PSL-3012"')[0].split("PORTABLE SCHOOL LIBRARY")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "75",')[0].split("PORTABLE SCHOOL LIBRARY")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"75": {')[0].split("Portable School Library (id 75)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-school-library-front-corner.webp"')[0].split("Portable School Library (id 75")[1] ?? "",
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

describe("Portable School Library: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and base price",
      "External size",
      "Gross footprint",
      "Standard layout",
      "Layout and included fit-out",
      "Where it fits",
      "Delivery and site quotation",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    expect(SCHOOL_LIBRARY_SIZE).toEqual({
      external: "30 × 12 ft",
      footprint: "360 sq ft",
      layout: "Approx. 2,500 books, 8 table seats, librarian’s station and children’s corner",
    });
    expect(SCHOOL_LIBRARY_WHERE_IT_FITS).toBe(
      "Use it as a school library, a departmental reading room, or a community library for a village, residential development or club. Share your current collection, expected growth and readers’ age groups so the layout can balance shelving, table seating and space for children.",
    );
  });

  it("matches the pictures: back-wall shelving, two tables of four, desk at the far end, grilled sliding windows, steel door", () => {
    expect(SCHOOL_LIBRARY_LAYOUT.map((f) => f.lead)).toEqual(["Book shelving", "Reading area", "Librarian’s station", "Children’s corner"]);
    expect(SCHOOL_LIBRARY_LAYOUT[0].text).toBe(
      "Adjustable shelving runs along the windowless back wall, with a further bookcase at the far end. Capacity depends on book thickness and shelf spacing.",
    );
    expect(SCHOOL_LIBRARY_LAYOUT[1].text).toBe(
      "Two reading tables with four chairs each sit in the central reading area, under the ceiling lights and beside the sliding windows.",
    );
    expect(SCHOOL_LIBRARY_LAYOUT[2].text).toBe(
      "A desk with drawers sits at the far end of the room. An issue counter with a returns slot, a scanner shelf and a small stand for new arrivals sit near the entrance.",
    );
    // The fittings no view shows stay, at the entrance end (the gallery note says it is not in view).
    expect(SCHOOL_LIBRARY_LAYOUT[3].text).toContain("at the entrance end");
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Windows")).toBe("Two-panel sliding windows with security grilles: three in the front wall and one in each end wall");
    expect(spec("Entrance")).toBe("Steel door with a vision panel and a closer, under a small canopy, with two steel steps");
    expect(spec("Reading Area")).toBe("Two reading tables with four chairs each");
    // The copy's electrical row and options stay as written.
    expect(spec("Electrical")).toBe(
      "MCB board, LED lighting, three ceiling fans, AC point, dehumidifier point, six sockets and a data point for the catalogue computer",
    );
    // Everything a buyer reads (and the alts) drops the copy's layout the pictures do not show: no
    // high-level or mesh-screened windows, no glazed entrance, no 20 ft + 12 ft runs or 32 ft of five-tier
    // shelving, no 6 ft tables, no six chairs a table or twelve seats. (The extra 20 ft run stays only as the
    // option the copy lists.)
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /high-level|mesh|glazed entrance|20 ft shelving run along|12 ft run|32 ft|five-tier|6 ft tables|six chairs|\b12 (chairs|reading seats|table seats|seats)\b|twelve/i,
    );
    expect(pageText).not.toMatch(/steel uprights/i);
  });

  it("has the copy's delivery paragraph and five FAQs, the first three matched to the pictures", () => {
    expect(SCHOOL_LIBRARY_SITE_QUOTE).toBe(
      "Share your delivery PIN code, plot sketch, book count and seating requirements. We’ll confirm the layout, shelving loads and plinth drawing before fabrication. The indicative fabrication period is 4–5 weeks, subject to the agreed fit-out and production schedule.",
    );
    expect(SCHOOL_LIBRARY_FAQS.map((f) => f.q)).toEqual([
      "How many books can it hold?",
      "How many students can read at once?",
      "How can we manage humidity during the monsoon?",
      "Can the layout be planned around our school board’s library requirements?",
      "Can the library be moved later?",
    ]);
    expect(SCHOOL_LIBRARY_FAQS[0].a).toBe(
      "The standard shelving is planned for approximately 2,500 books. Replacing the children’s corner with an additional shelving run can increase estimated capacity to around 3,800 books, depending on book sizes and shelf layout.",
    );
    expect(SCHOOL_LIBRARY_FAQS[1].a).toBe(
      "The standard layout includes eight chairs at two tables. The children’s corner can accommodate a small floor-reading group, with space confirmed on the final drawing. Ask about the 40 × 12 ft version if you need seating for 24 at tables.",
    );
    expect(SCHOOL_LIBRARY_FAQS[2].a).toBe(
      "The library has insulated panels, sliding windows and a power point for a dehumidifier. The equipment selection depends on the conditions at your site and the requirements of your collection.",
    );
    // The specification table is the page's Specifications table, row for row (13 rows with the layout rows).
    expect(product.specifications).toHaveLength(13);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "30 × 12 ft" });
    expect(product.specifications[1]).toEqual({ label: "Gross Footprint", value: "360 sq ft" });
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableSchoolLibraryContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableSchoolLibraryContent /></div>}`);
  });
});

describe("Portable School Library: images", () => {
  it("shows the owner's four views in the order the owner chose, whole", () => {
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
      expect({ src, sha: served.droppedSha256?.slice(0, 16) }).toEqual({ src, sha: GALLERY_SHA256_PREFIX[i] });
    });
  });

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "30 × 12 ft portable school library with grilled sliding windows and a steel entrance door under a small canopy, with entry steps",
      "Book shelving along the back wall and two reading tables with chairs inside the portable school library, with the librarian’s desk at the far end",
      "Front of the portable school library with three grilled sliding windows and a steel entrance door with two steps",
      "Plain back wall of the portable school library on steel feet and concrete pads",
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

  it("carries the one note the owner chose, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The books shown are not part of the standard price. The children’s corner and issue counter at the entrance end are not in view.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable School Library: the portable cabin range card", () => {
  it("joins Office & Site by the category default, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    expect(read("src/data/portableCabinRange.ts")).not.toContain(`"${ID}":`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "30 × 12 ft (360 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
