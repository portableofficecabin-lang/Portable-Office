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
import { RELATED_RAIL_EXCLUSIONS, relatedRailExclusionsFor } from "./relatedRailExclusions";
import { CATEGORY_LINKS } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import {
  GLASS_OFFICE_FAQS,
  GLASS_OFFICE_FLOOR_PLAN,
  GLASS_OFFICE_STEPS,
  GLASS_OFFICE_WHERE_IT_FITS,
} from "@/components/products/PortableGlassOfficeCabinContent";

/**
 * Portable Glass Office Cabin, 40 × 10 ft (id 76, POC-PGO-4010): the owner's page copy and images,
 * 2026-12-23.
 *
 * What the page rests on:
 *   - the copy's catalogue setup: id 76, SKU POC-PGO-4010, slug portable-glass-office-cabin, Office & Site,
 *     enquiry-only (kind "custom", priceConfirmed false, basePrice 0), excluded from the Merchant feed,
 *     freight confirmed with the transporter per route, the CTA "Request a Site Quote", and the primary
 *     keyword portable glass office cabin with its seven supporting keywords;
 *   - owner, 2026-12-23, "Approve the price": one display-only GST-inclusive ex-works price;
 *   - owner, 2026-12-23, "Match the pictures" (layout): a meeting room and a private office either side of
 *     a central entrance lobby with the pantry, in place of the copy's open workspace for eight to ten
 *     desks; the pantry stays in the price, out of view;
 *   - owner, 2026-12-23, finalising the page: no room lengths until a measured plan confirms them; keep
 *     "LED lighting", the "Cabin Dimensions" row, the introduction beside the gallery and the gallery note
 *     that the furniture shown is priced separately;
 *   - owner, 2026-12-23, "Match the pictures" (front): floor-to-ceiling glass on the front only, a narrow
 *     band above it, solid end walls, a glazed double door in a recessed entrance between wood-finish slat
 *     panels, no front overhang;
 *   - owner, 2026-12-23, "2, 1, 4, 3": the front three-quarter view, the front, the view from above and the
 *     back (the copy's interior views were not supplied);
 *   - the copy's publishing notes: a gallery note for the furniture the views show, and no fixed 24 °C or
 *     same-day handover claim.
 * Only the GST-inclusive price is published.
 */

const ID = "76";
const SKU = "POC-PGO-4010";
const SLUG = "portable-glass-office-cabin";
const NAME = "Portable Glass Office Cabin, 40 × 10 ft";
const TITLE = "Portable Glass Office Cabin, 40 × 10 ft | Toughened Glass Front";

/** The order the owner chose: front three-quarter, front, from above, back. */
const GALLERY = [
  "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front-corner.webp",
  "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front.webp",
  "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-aerial.webp",
  "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-back.webp",
];

/** The owner's files, byte for byte (sha-256 of cabin (2), (1), (4) and (3) as dropped). The served copies keep their VP8 picture
 *  data byte for byte and add only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256_PREFIX = ["b617a7636adefb99", "40d82e2b376ae081", "4a4fab476cfb44df", "bdbc43fbfb6e5492"];

const INTRO =
  "This 40 × 10 ft portable glass office cabin gives you 400 sq ft of workspace with a floor-to-ceiling glazed front, a meeting room, a private office and a pantry. The glass brings daylight into both rooms, while the insulated rear wall provides privacy and has two sliding windows for ventilation.\n\n" +
  "The glazed double door opens into a central entrance lobby, with the meeting room on one side and the private office on the other, so visitors can be received without walking through either room. The pantry in the lobby has a counter, sink, water point and storage cupboard.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableGlassOfficeCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Portable Glass Office Cabin (POC-PGO-4010): an enquiry-only listing", () => {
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
    // Appended after the Electrical Control Room Cabin (id 64), so every existing product keeps its
    // position. Relative, not "last": other new pages (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === "64")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "64"));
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
    expect(seo.title).toBe(TITLE);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "40 × 10 ft portable glass office cabin with a toughened glass front, meeting room, private office and pantry. ₹7,61,100 incl. GST. Request a site quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
    expect(product.shortDescription).toBe(
      "A 40 × 10 ft portable glass office cabin with a floor-to-ceiling toughened glass front, a meeting room, a private office and a pantry. Supplied on enquiry.",
    );
  });

  it("targets glass-office terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's primary keyword, then its supporting keywords, in order.
    expect(keywords).toEqual([
      "portable glass office cabin",
      "glass office cabin",
      "40 ft glass office cabin",
      "toughened glass office cabin",
      "prefab glass office",
      "glass front office cabin",
      "portable office with glass wall",
      "40 x 10 ft glass office cabin",
    ]);
    // Terms other pages own: the Modern Container Office (id 3, "40ft glass container office"), the VIP and
    // executive cabins, the site offices, the Retail Showroom (65), the in-office "glass office partition"
    // (Office Cabins), the Marketing Offices (43, 44) and the broad portable / porta / office cabin terms.
    const OTHER = /container|executive|\bvip\b|luxury|site office|showroom|partition|marketing|sales office|portable office cabin|porta cabin|portable cabin|\bmodern\b/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /glass/i.test(k) && /office/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""} ${seo.description}`).not.toMatch(OTHER);
    const OWN = /glass office cabin|prefab glass office|toughened glass office|glass[- ]front office|office with glass wall/i;
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: OWN.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 10 ft (400 sq ft)");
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
      "Client-facing offices at project locations, workspaces beside factories and warehouses, consultants’ offices and college or hospital administration",
    );
    // Freight is confirmed per route (the copy's catalogue setup): the transport row plans the trailer and
    // leaves route and access to confirmation.
    expect(spec("Transport")).toBe("Planned for one 40 ft trailer, subject to route and access confirmation");
  });

  it("states no certification, lifespan, fixed temperature or same-day handover, and names no other business or place", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // The one warranty mention is the copy's: the terms are confirmed in the quotation.
    expect(own.match(/warrant\w*/gi)).toEqual(["warranty"]);
    expect(own).toContain("warranty terms are confirmed in the quotation");
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The copy's publishing notes leave these out of the customer copy.
    expect(own).not.toMatch(/\d+\s?°\s?C|same[- ]day/i);
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur|Chennai|Mumbai|Delhi/i);
  });
});

describe("Portable Glass Office Cabin: the ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹7,61,100", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(645_000);
    expect(sellPrice(price.basePrice)).toBe(761_100);
    expect(packagePriceInclGst(price)).toBe("₹7,61,100");
    expect(packagePriceLine(price)).toBe("Ex-works price · ₹7,61,100 including 18% GST");
  });

  it("states what the price covers and what is priced separately, in the copy's words", () => {
    expect(price.label).toBe("Ex-works price");
    expect(price.covers).toBe("Ex-works price for the cabin as specified.");
    expect(price.quotedSeparately).toBe(
      "Transport, unloading and placement are quoted for your delivery PIN code. Furniture, split AC units, blinds and the washroom option are priced separately.",
    );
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
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site.
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["645_000", "645000", "7,61,100", "761100", "761_100", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableGlassOfficeCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PGO-4010"')[0].split("Portable Glass Office Cabin (id 76)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "76", sku: "POC-PGO-4010"')[0].split("PORTABLE GLASS OFFICE CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "76",')[0].split("PORTABLE GLASS OFFICE CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"76": {')[0].split("Portable Glass Office Cabin (id 76)")[1] ?? "",
      captionsComment: read("src/data/productImageCaptions.ts").split('"portable-glass-office-cabin-front-corner.webp"')[0].split("Portable Glass Office Cabin (id 76")[1] ?? "",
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

describe("Portable Glass Office Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Floor plan",
      "Area",
      "What it includes",
      "Where it fits",
      "From enquiry to handover",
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
    expect(GLASS_OFFICE_WHERE_IT_FITS).toEqual([
      "Developers and contractors who need space to meet clients at a project location",
      "Companies setting up a workspace beside a factory or warehouse",
      "Architects and consultants who need a client-facing office on a plot",
      "Colleges and hospitals planning admissions or administration space",
    ]);
    expect(GLASS_OFFICE_STEPS.map((s) => `${s.lead} ${s.text}`)).toEqual([
      "Share your PIN code and a photo of the location. We review access for the trailer and crane.",
      "Receive a written quotation. It confirms the cabin, optional fittings, transport, placement and expected dispatch date.",
      "Prepare the base. Use the drawing we provide for the plinth or concrete pads.",
      "Factory fabrication and wiring. Allow an indicative 15–20 working days from receipt of advance, subject to the written dispatch commitment.",
      "Delivery and placement. Power and water connection responsibilities, handover documents and warranty terms are confirmed in the quotation.",
    ]);
  });

  it("matches the pictures: meeting room and private office either side of a central lobby with the pantry", () => {
    expect(GLASS_OFFICE_FLOOR_PLAN).toEqual([
      {
        area: "Meeting room",
        includes: "Floor-to-ceiling glass front, with a glass partition and door to the lobby; room for a table for eight",
      },
      {
        area: "Entrance lobby and pantry",
        includes: "Glazed double door, pantry counter, sink, water point and storage cupboard",
      },
      {
        area: "Private office",
        includes: "Floor-to-ceiling glass front, with a partition and door to the lobby; room for a desk and two visitor chairs",
      },
    ]);
  });

  it("gives no room length until a measured plan confirms it (owner, 2026-12-23)", () => {
    // The floor plan has no size column, and no area carries a length.
    expect(ownSource).not.toMatch(/>\s*Size\s*</);
    expect(ownSource).not.toMatch(/Size: |\.size\b|size:/);
    for (const row of GLASS_OFFICE_FLOOR_PLAN) {
      expect({ area: row.area, length: /\d\s?(?:ft|feet|m)\b|×|approx/i.test(`${row.area} ${row.includes}`) }).toEqual({
        area: row.area,
        length: false,
      });
    }
    // Everywhere a buyer reads (component, product text, SEO, alts, gallery note, and the record comments),
    // the only sizes left are the cabin's own 40 × 10 ft and the copy's optional 4 × 5 ft washroom; no
    // "approx." area survives.
    const seo = getProductSEO(ID, product.name);
    const productComment = read("src/data/products.ts").split('id: "76",')[0].split("PORTABLE GLASS OFFICE CABIN")[1] ?? "";
    expect(productComment.length).toBeGreaterThan(100);
    const text = [
      content,
      productComment,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    const sizes = new Set((text.match(/\d+(?:\.\d+)?\s?×\s?\d+(?:\.\d+)?\s?ft\b/g) ?? []).map((s) => s.replace(/\s+/g, " ")));
    expect([...sizes].sort()).toEqual(["4 × 5 ft", "40 × 10 ft"]);
    expect(text).not.toMatch(/approx\.?\s*\d/i);
    // The card's "Size:" line still reads the Cabin Dimensions row, which is the copy's own.
    expect(product.specifications[0]).toEqual({ label: "Cabin Dimensions", value: "40 × 10 ft, 400 sq ft, 9 ft clear internal height" });
  });

  it("matches the pictures at the front: floor-to-ceiling glass on the front only, double door, solid ends, no overhang", () => {
    expect(spec("Glazing")).toBe(
      "12 mm toughened glass, floor to ceiling, in powder-coated aluminium frames across the front, with two openable panels",
    );
    expect(spec("Entrance")).toBe("Glazed double door in a recessed entrance with downlights, between wood-finish slat panels");
    expect(spec("Upper Band")).toBe("Narrow insulated band above the glazing, with space to conceal AC pipework");
    expect(spec("Solid Walls")).toBe(
      "50 mm insulated sandwich panels with pre-painted steel on both faces, on the rear wall and both end walls",
    );
    expect(spec("Roof")).toBe("Profile-sheet roof over an insulated ceiling");
    expect(spec("Electrical")).toBe("Concealed wiring, LED lighting, 12 power points, six data points and a distribution board");
    // Everything a buyer reads (and the alts) drops the copy's layout and front the pictures do not show:
    // no open workspace or eight to ten desks, no 22 × 10 or 8 × 10 ft areas, no glazed end, no 2 ft band, no
    // 300 mm overhang, and no "container" or "executive" (terms other pages own).
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /open (work ?space|work area|area)|eight to ten|8[–-]10 desks|22 × 10|8 × 10 ft|meeting-room end|glazed end|2 ft|300 mm|overhang|LED panel/i,
    );
    expect(pageText).not.toMatch(/container|executive/i);
  });

  it("has the copy's specification table, row for row, and six FAQs, three matched to the pictures", () => {
    expect(product.specifications.map((s) => s.label)).toEqual([
      "Cabin Dimensions",
      "Frame",
      "Glazing",
      "Entrance",
      "Upper Band",
      "Solid Walls",
      "Rear Windows",
      "Roof",
      "Floor",
      "Electrical",
      "AC Provision",
      "Glass Finish",
      "Approximate Weight",
      "Site Base",
      "Transport",
    ]);
    expect(product.specifications[0]).toEqual({ label: "Cabin Dimensions", value: "40 × 10 ft, 400 sq ft, 9 ft clear internal height" });
    // The page's "Size:" line reads the first row whose label names dimensions (ProductDetailServer sizeSpec).
    expect(view).toContain("/dimension|^size|floor area|total area|sq ?ft|carpet area/i");
    expect(GLASS_OFFICE_FAQS.map((f) => f.q)).toEqual([
      "Will the glass front make the cabin hot?",
      "What type of glass is used?",
      "Can I change the room sizes?",
      "Can the cabin be moved later?",
      "Can I add a washroom?",
      "Are desks and chairs included?",
    ]);
    expect(GLASS_OFFICE_FAQS[0].a).toBe(
      "Sun film on the glass helps manage sunlight, and the recessed entrance shades the door. The cabin has provision for two split AC units. We can discuss orientation and cooling requirements when reviewing your site.",
    );
    expect(GLASS_OFFICE_FAQS[1].a).toBe("The front uses 12 mm toughened glass in powder-coated aluminium frames.");
    expect(GLASS_OFFICE_FAQS[5].a).toBe("Furniture is quoted separately. Ask for a furniture list for the meeting room and private office.");
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableGlassOfficeCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableGlassOfficeCabinContent /></div>}`);
  });
});

describe("Portable Glass Office Cabin: images", () => {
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
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|Ideogram|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
      expect({ src, sha: served.droppedSha256?.slice(0, 16) }).toEqual({ src, sha: GALLERY_SHA256_PREFIX[i] });
    });
  });

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "40 × 10 ft portable glass office cabin with full-width front glazing and a glazed entrance",
      "Front of the portable glass office cabin, with the meeting room on one side of the glazed double door and the private office on the other",
      "Portable glass office cabin seen from above, with its profile-sheet roof and glazed front",
      "Rear of a portable glass office cabin with a solid insulated wall and two sliding windows",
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

  it("carries the one note of what is included, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The furniture, wall screen, lamps and plants shown are not part of the standard price. The pantry in the entrance lobby is not in view.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Glass Office Cabin: the portable cabin range card", () => {
  it("joins Office & Site by the category default, with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    expect(read("src/data/portableCabinRange.ts")).not.toContain(`"${ID}":`);
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "40 × 10 ft (400 sq ft)",
      construction: "Mild-steel frame, 50 mm sandwich panels and 12 mm toughened glass",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});

describe("Portable Glass Office Cabin: related rails (owner, 2026-12-23)", () => {
  /** The rule ProductDetailServer applies: the three products that follow a page in its category, wrapping
   *  round, leaving out the products listed for that page in relatedRailExclusions.ts. */
  const railOf = (id: string, catalogue = products) => {
    const page = catalogue.find((p) => p.id === id)!;
    const excluded = relatedRailExclusionsFor(id);
    const siblings = catalogue.filter((p) => p.categorySlug === page.categorySlug);
    const i = siblings.findIndex((p) => p.id === id);
    return [...siblings.slice(i + 1), ...siblings.slice(0, i)]
      .filter((p) => p.id !== id && !excluded.includes(p.id))
      .slice(0, 3)
      .map((p) => p.id);
  };
  const withoutGlassOffice = products.filter((p) => p.id !== ID);

  it("keeps the tile off the Resort Reception and Electrical Control Room pages, whose rails stay as they were", () => {
    // Only 61 and 64 have exclusions, and both keep this tile off (the Container Coffee Shop, id 77, added its
    // own tile to the same two lists on 2026-12-24).
    expect(Object.keys(RELATED_RAIL_EXCLUSIONS).sort()).toEqual(["61", "64"]);
    expect({ "61": RELATED_RAIL_EXCLUSIONS["61"].includes(ID), "64": RELATED_RAIL_EXCLUSIONS["64"].includes(ID) }).toEqual({ "61": true, "64": true });
    expect(getProductById("61")?.slug).toBe("resort-reception-cabin");
    expect(getProductById("64")?.slug).toBe("electrical-control-room-cabin");
    for (const id of ["61", "64"]) {
      expect({ id, rail: railOf(id) }).toEqual({ id, rail: railOf(id, withoutGlassOffice) });
      expect({ id, hasTile: railOf(id).includes(ID) }).toEqual({ id, hasTile: false });
    }
  });

  it("changes no other rail except the Retail Showroom's, which gains the tile", () => {
    for (const p of withoutGlassOffice) {
      if (p.id === "61" || p.id === "64") continue;
      expect({ id: p.id, excluded: relatedRailExclusionsFor(p.id) }).toEqual({ id: p.id, excluded: [] });
    }
    expect(withoutGlassOffice.filter((p) => railOf(p.id).includes(ID)).map((p) => p.id)).toEqual(["65"]);
    // Nor is it a hand-picked cross-sell anywhere.
    expect(Object.values(CATEGORY_LINKS).filter((c) => c.crossSellProductIds.includes(ID))).toEqual([]);
  });

  it("is applied by the page template to both the category rail and the cross-sell fill", () => {
    expect(view).toContain("const railExclusions = relatedRailExclusionsFor(product.id);");
    expect(view).toContain("return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);");
    expect(view.split("!railExclusions.includes(p.id)")).toHaveLength(3);
  });
});
