import { describe, it, expect } from "vitest";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";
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
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { sellPrice } from "@/lib/pricing/gst";
import {
  PORTABLE_BAKERY_OUTLET_DELIVERY,
  PORTABLE_BAKERY_OUTLET_FAQS,
  PORTABLE_BAKERY_OUTLET_LAYOUT,
  PORTABLE_BAKERY_OUTLET_SIZE_ROWS,
  PORTABLE_BAKERY_OUTLET_WHERE_IT_FITS,
} from "@/components/products/PortableBakeryOutletCabinContent";

/**
 * Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter (id 72, POC-BKO-2010): the owner's page copy and
 * images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 72, SKU POC-BKO-2010, enquiry-only and outside the Merchant feed,
 *     "Request a Site Quote", focus terms portable bakery outlet cabin, prefab bakery outlet and bakery
 *     display cabin, alt text matched to the selected images, and no visible gallery label;
 *   - owner, 2026-12-19, "All 4: order 2, 1, 3, 4": the front corner, the interior, the front and the back;
 *   - owner, 2026-12-19, "Match the pictures + note": glazing along the 20 ft side under a canopy, a sliding
 *     window in the end wall, one straight display and billing counter with a customer aisle along the glass,
 *     the basin and preparation top kept, stock shelving at the far end in place of the rear stock room (a
 *     partitioned stock room becomes an option), and one gallery note naming what the views show that the
 *     standard price leaves out (chilled display unit, computer, receipt printer, baked goods);
 *   - owner, 2026-12-19, "Portable Cabins → Shops": the copy's "Commercial" does not exist on the site;
 *   - owner, 2026-12-22, version B as the main image: a cleaned copy of the front corner (dry display empty;
 *     the optional chilled unit, goods, computer, receipt printer and entrance steps removed), served as a new
 *     -v2 file with the same IPTC AI source type, page copy unchanged.
 * Only the GST-inclusive price is published: the tax breakdown, the benchmarks and the price comparison in
 * the copy's internal pricing note stay off the page.
 */

const ID = "72";
const SKU = "POC-BKO-2010";
const SLUG = "portable-bakery-outlet-cabin";
const NAME = "Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter";

/** The owner's order: front corner (the cleaned -v2 copy since 2026-12-22), interior, front, back. */
const GALLERY = [
  "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front-corner-v2.webp",
  "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-interior.webp",
  "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front.webp",
  "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-rear.webp",
];

/** The unedited front corner: no longer shown, kept on disk so no link to it breaks. */
const UNEDITED_FRONT_CORNER = "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front-corner.webp";

/** SHA-256 of the simple WebP rebuilt from each served file's VP8 data (src/test/webpAiSource.ts): the owner's dropped
 *  files (1), (3) and (4), byte for byte, and in first place the cleaned front corner (owner's choice, version B,
 *  2026-12-22), re-encoded once at the same size. Every served file adds only the IPTC AI source type. */
const UNEDITED_FRONT_CORNER_SHA256 = "c5eaf3f1e2d3fda4a271b60e8feab63831b5baae1dc1080ff885da3ed09405b8";
const GALLERY_SHA256 = [
  "241208a80760aa7ea34f1c81ac5a4c8b0e7613ca142f9eb0a917c9b3410ee28b",
  "36c7486c4b1b419c2f8d674b999efa00c20b0b6a1cc95ed13eb8af92b086fe6d",
  "cee30d2991e5771edbb4b9dafe01029e17a32e0ad190dd8339549c5650ab5fd8",
  "03865d9490b2847136d5da1724a6128d287306a1e53e34a5c775a29f8502a6a2",
];

const INTRO =
  "This 20 × 10 ft bakery outlet gives bakeries and central kitchens a dedicated retail counter for cakes, breads and savouries. The glass frontage along the long side puts the display in view from the street. Inside, one straight counter run brings chilled display provision, dry display, billing and packing together, with a hand-wash basin behind the counter and stock shelving at the far end.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableBakeryOutletCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

/** Everything a buyer reads about this cabin. */
const pageText = () => {
  const seo = getProductSEO(ID, product.name);
  return [
    ownSource,
    JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
    `${seo.title} ${seo.h1} ${seo.description}`,
    JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
    getProductGalleryNote(SLUG) ?? "",
    ...GALLERY.map((src) => getImageAltText(src) ?? ""),
  ].join(" ");
};

describe("Portable Bakery Outlet Cabin (POC-BKO-2010): an enquiry-only listing", () => {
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
    // Appended after the Laundry Room Cabin (62) and the Farm Stay Cottage (59), so every existing product
    // keeps its position. Relative, not "last": ids 63–71 (each on its own branch) may merge either side.
    for (const earlier of ["62", "59"]) {
      expect(products.findIndex((p) => p.id === earlier)).toBeGreaterThan(-1);
      expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === earlier));
    }
  });

  it("has its own SKU, which no catalogue product shares and which cannot be read as a size of the fed shop cabin", () => {
    expect(SKU.startsWith("POC-PSC")).toBe(false);
    expect(products.filter((p) => p.sku.startsWith("POC-BKO"))).toHaveLength(1);
    expect(getCommerce("48")?.sku).toBe("POC-PSC-1010");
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
    expect(xml).not.toMatch(/bakery/i);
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
    // The copy's meta description, with the stock shelving the pictures show in place of the stock room.
    expect(seo.description).toBe(
      "20 × 10 ft portable bakery outlet with a glass front, cake display bay, billing counter, hand-wash basin and stock shelving. ₹3,71,700 incl. GST.",
    );
    expect([...seo.description].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets bakery and cake terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead, in its order.
    expect(keywords.slice(0, 3)).toEqual(["portable bakery outlet cabin", "prefab bakery outlet", "bakery display cabin"]);
    expect(keywords).toHaveLength(10);
    expect(new Set(keywords).size).toBe(keywords.length);
    for (const k of keywords) {
      expect({ k, ownTerm: /\bbakery\b|\bcake\b/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own, including the other new pages being built beside this one (ids 63–71, the
      // Prefabricated Classroom, id 73, and the Portable Computer Lab, id 74).
      expect({
        k,
        otherTerm:
          /shop|kiosk|showroom|retail|portable cabin|porta cabin|container|office|cafe|restaurant|food|workshop|maintenance|salon|parlou?r|ticket|billing|weigh\s?bridge|cctv|monitoring|first[- ]aid|medical|electrical control|switchgear|panel room|repair|glass[- ]front|laundry|reception|classroom|modular school|computer lab|it lab|workstation lab/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /bakery|bakeries/i.test(text) }).toEqual({ id: p.id, hit: false });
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
      "Street-facing bakery counters, first outlets for home bakers, and township, petrol station and highway sales points",
    );
  });

  it("states no certification, warranty, lifespan or food-licence claim, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/\b(FSSAI|food[- ]grade|food[- ]safe|hygien\w*|licen[cs]e\w*|approved)\b/i);
    // Standards in capitals only: the copy's "period is 3–4 weeks" is not an Indian Standard.
    expect(own).not.toMatch(/\b(BIS|NBC|ISO|IS \d+)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|images\.openai/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The one place named is the owner's own yard, in the copy's price sentence (price box and delivery section).
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore", "Bangalore"]);
  });
});

describe("Portable Bakery Outlet Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹3,71,700", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(315_000);
    expect(sellPrice(price.basePrice)).toBe(371_700);
    expect(packagePriceInclGst(price)).toBe("₹3,71,700");
    expect(packagePriceLine(price)).toBe("Base price · ₹3,71,700 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words matched to the pictures", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including the glass front, canopy, counter run, dry display, preparation top, basin, stock shelving, internal plumbing and wiring. The chilled display unit, oven, coffee machine and AC can be customer-supplied or quoted separately.",
    );
    expect(price.quotedSeparately).toBe(
      "Transport, crane placement, plinth work and external water and drainage connections are quoted for your location.",
    );
    // The price box and the delivery section say the same thing.
    expect(PORTABLE_BAKERY_OUTLET_DELIVERY.delivery).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the cabin is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price, the GST rate and the lighting's colour temperature", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate, and the copy's 3,000 K lighting. An allowlist, so the test never has to
    // spell out a figure that must stay off the site (the owner's tax breakdown and benchmarks).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["315_000", "315000", "3,71,700", "371700", "371_700", "18%", "3,000"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableBakeryOutletCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-BKO-2010"')[0].split("Portable Bakery Outlet Cabin (id 72)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "72", sku: "POC-BKO-2010"')[0].split("PORTABLE BAKERY OUTLET CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "72",')[0].split("PORTABLE BAKERY OUTLET CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"72": {')[0].split("Portable Bakery Outlet Cabin (id 72)")[1] ?? "",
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

describe("Portable Bakery Outlet Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and base price",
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
  });

  it("has the copy's size table, with the pictured counter and stock shelving in the standard layout", () => {
    expect(PORTABLE_BAKERY_OUTLET_SIZE_ROWS).toEqual([
      { label: "External size", value: "20 × 10 ft" },
      { label: "Gross footprint", value: "200 sq ft" },
      { label: "Standard layout", value: "Glass frontage, display and billing counter, hand-wash station and stock shelving" },
    ]);
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Standard Layout")).toBe(PORTABLE_BAKERY_OUTLET_SIZE_ROWS[2].value);
    expect(spec("External Dimensions")).toBe("20 × 10 ft");
    expect(spec("Gross Footprint")).toBe("200 sq ft");
  });

  it("matches the pictures: glazing along the long side, one straight counter run and stock shelving at the far end", () => {
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT.map((a) => a.lead)).toEqual([
      "Glass front and customer aisle",
      "Display and billing counter",
      "Service side",
      "Stock shelving",
    ]);
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT[0].text).toBe(
      "Three fixed display panes and a glazed entrance door run along the 20 ft front, under a canopy with downlights. The fascia has power provision for signage, and the end wall beside the entrance has a sliding window. Inside, a customer aisle runs along the glass, with a menu board, a gift-box shelf and a bin recess.",
    );
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT[1].text).toBe(
      "One straight counter run faces the glass along the length of the cabin. From the far end, it has a 5 ft glass-fronted dry display for bread and biscuits, a 5 ft bay for a chilled cake display and a 4 ft billing counter near the entrance with a cash drawer, card-machine shelf and packing shelf. The dry display is included; the chilled display unit that stands in its bay is an option. Timber wall shelves behind the counter hold packed bread.",
    );
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT[3].text).toBe(
      "The far end of the cabin has shelving and a storage cupboard for trays and packaging, an apron rail and space for the electrical board. A partitioned stock room with a rear door for stock deliveries can be quoted as an option.",
    );
    // Everything a buyer reads: none of the copy's lines the pictures contradict survives. A stock room is
    // named only as the partitioned option.
    const text = pageText();
    expect(text).not.toMatch(/L-shaped|6 × 10 ft|4 × 10 ft|10 ft front|span the|rear stock room|white interior/i);
    for (const m of text.matchAll(/stock room/gi)) {
      expect(text.slice(Math.max(0, m.index! - 12), m.index)).toMatch(/partitioned $/);
    }
    expect(text).toMatch(/stock shelving/);
    expect(text).toMatch(/canopy/);
  });

  it("has the copy's service side, where-it-fits, site-quote text and specification rows, word for word", () => {
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT[2].text).toBe(
      "A stainless-steel preparation top provides space for slicing and packing. The hand-wash basin has a mixer tap, with brackets for sanitiser and paper towels.",
    );
    expect(PORTABLE_BAKERY_OUTLET_WHERE_IT_FITS).toEqual([
      "Use it as a street-facing counter for a bakery brand, a first retail outlet for a home baker, or a sales point at a township, petrol station or highway stop. The layout is designed for displaying, packing and selling products prepared at a separate kitchen.",
    ]);
    expect(PORTABLE_BAKERY_OUTLET_DELIVERY.siteQuote).toBe(
      "Share your delivery PIN code, road-facing side, display-unit dimensions and appliance requirements. We’ll confirm the counter layout, equipment connections and exterior colour before fabrication. The indicative fabrication period is 3–4 weeks, subject to the agreed fit-out and production schedule. Placement and utility connection timing are confirmed in the site quotation.",
    );
    // The specification table, row for row (the size table's three rows, then the copy's eight).
    expect(product.specifications.map((s) => s.label)).toEqual([
      "External Dimensions",
      "Gross Footprint",
      "Standard Layout",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Frontage",
      "Electrical and Ventilation",
      "Plumbing",
      "Options",
    ]);
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Height")).toBe("9 ft 6 in external, approximately 8 ft 6 in internal clear height");
    expect(spec("Structure")).toBe("Mild-steel tubular frame with primer and enamel finish");
    expect(spec("Floor")).toBe(
      "Steel chassis, cement fibre board and washable vinyl, with coved edges along the service side and a floor drain at the basin",
    );
    expect(spec("Electrical and Ventilation")).toBe(
      "MCB board with RCD protection, ten sockets including a display-counter circuit, warm 3,000 K LED lights, a 1.5-ton AC point and a mesh-screened exhaust fan",
    );
    expect(spec("Plumbing")).toBe("CPVC supply with isolation valve and a 40 mm drain to a single rear outlet");
    expect(spec("Options")).toBe(
      "Chilled display unit, split AC, roller shutter, two-seat window bench, coffee-machine point, brand-colour cladding, a partitioned stock room with a rear door or a 30 × 10 ft layout with seating",
    );
  });

  it("has the copy's five FAQs, word for word", () => {
    expect(PORTABLE_BAKERY_OUTLET_FAQS.map((f) => f.q)).toEqual([
      "Can we bake inside the cabin?",
      "Is the chilled cake display included?",
      "Can customers sit inside?",
      "Which surfaces are washable?",
      "Can the outlet be relocated?",
    ]);
    expect(PORTABLE_BAKERY_OUTLET_FAQS[1].a).toBe(
      "The base fit-out includes the 5 ft glass-fronted dry display at the far end of the counter and the 5 ft bay beside the billing counter. The chilled unit for that bay can be supplied as an option after we confirm its dimensions and power requirements.",
    );
  });

  it("says which pictured display case is included and which is the chilled option, the same way everywhere", () => {
    // The views show two cases side by side (2026-12-21): dry goods at the far end, cakes beside the billing
    // counter. Counter text, FAQ, features and gallery note all put the dry display at the far end (included)
    // and the chilled unit beside the billing counter (option); none calls the chilled unit included.
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT[1].text).toMatch(/From the far end, it has a 5 ft glass-fronted dry display .* a 5 ft bay for a chilled cake display and a 4 ft billing counter near the entrance/);
    expect(PORTABLE_BAKERY_OUTLET_LAYOUT[1].text).toMatch(/The dry display is included; the chilled display unit that stands in its bay is an option\./);
    expect(PORTABLE_BAKERY_OUTLET_FAQS[1].a).toMatch(/^The base fit-out includes the 5 ft glass-fronted dry display at the far end of the counter and the 5 ft bay beside the billing counter\. The chilled unit for that bay can be supplied as an option/);
    expect(product.features).toContain("Counter run with a 5 ft glass-fronted dry display, a 5 ft chilled-display bay and a 4 ft billing counter by the entrance");
    const note = getProductGalleryNote(SLUG) ?? "";
    expect(note).toMatch(/^The chilled display unit beside the billing counter, .* not part of the standard price; the glass dry display at the far end of the counter is included\.$/);
    expect(pageText()).not.toMatch(/chilled (cake )?display (unit )?(is|are) included|includes? (a|the) chilled (display )?unit/i);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableBakeryOutletCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableBakeryOutletCabinContent /></div>}`);
  });
});

describe("Portable Bakery Outlet Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 2:1)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNEDITED_FRONT_CORNER);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(UNEDITED_FRONT_CORNER);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNEDITED_FRONT_CORNER)));
    expect(served.droppedSha256).toBe(UNEDITED_FRONT_CORNER_SHA256);
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy) with only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: GALLERY_SHA256[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("uses alt text matched to each view, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's exterior alt, word for word.
      "20 × 10 ft portable bakery outlet cabin with a glass entrance and display frontage",
      // The copy's display-and-billing alt, without "L-shaped" (the pictured counter runs straight).
      "Bakery counter showing the cake display bay, dry display and billing point beside the customer aisle",
      "Front of the 20 × 10 ft portable bakery outlet cabin with three display panes, a glazed entrance door and a canopy",
      "Plain rear wall of the 20 × 10 ft portable bakery outlet cabin",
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

  it("carries one included-items note under the gallery, shown in full, with no label word", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The chilled display unit beside the billing counter, the computer, receipt printer and baked goods shown are not part of the standard price; the glass dry display at the far end of the counter is included.");
    // The label filter keeps every word, so the sentence renders under the gallery.
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Bakery Outlet Cabin: the portable cabin range card", () => {
  it("joins Shops (the owner's choice for the copy's 'Commercial') with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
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
