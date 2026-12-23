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
  TICKET_COUNTER_FAQS,
  TICKET_COUNTER_LAYOUT,
  TICKET_COUNTER_SITE_QUOTE,
  TICKET_COUNTER_SIZE_ROWS,
  TICKET_COUNTER_WHERE_IT_FITS,
} from "@/components/products/PortableTicketCounterCabinContent";

/**
 * Portable Ticket Counter Cabin, 10 × 8 ft (id 70, POC-TCC-1008): the owner's page copy and images,
 * 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 70, SKU POC-TCC-1008, enquiry-only with "Request a Site Quote",
 *     never in the Merchant feed, the gallery free of visible labels, and the focus terms portable ticket
 *     counter cabin, ticket booth, billing counter cabin and parking ticket cabin;
 *   - owner, 2026-12-19, "Approve, show ₹1,49,860": one display-only GST-inclusive base price, after the
 *     check the copy asked for against the security cabins in the Merchant feed;
 *   - owner, 2026-12-19, "Match the pictures": one wide sliding service window with a canopy above and a
 *     stainless-steel ledge below, one staff position at a counter with a drawer-and-cupboard pedestal,
 *     and the steel door with a louvred window in the end wall; "Two Windows" leaves the H1, title and
 *     meta description, a second service window becomes an option, the copy's other fittings stay, and
 *     one gallery note names the computer, receipt printer and cash box the price leaves out;
 *   - owner, 2026-12-19, "All 4: order 2, 4, 3, 1": the front corner, the interior, the front and the back
 *     (no "shutters closed" view or floor plan was supplied);
 *   - owner, 2026-12-19, "Portable Cabins → Shops": the copy's "Commercial" is not a range group.
 * Only the GST-inclusive price is published: the tax breakdown and the comparisons stay off the page.
 */

const ID = "70";
const SKU = "POC-TCC-1008";
const SLUG = "portable-ticket-counter-cabin";
const NAME = "Portable Ticket Counter Cabin, 10 × 8 ft";

/** The order the owner chose: front corner (the cleaned -v2 copy since 2026-12-23), interior, front, back. */
const GALLERY = [
  "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front-corner-v2.webp",
  "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-interior.webp",
  "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front.webp",
  "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-back.webp",
];

/** SHA-256 of the simple WebP rebuilt from each served file's VP8 data (src/test/webpAiSource.ts): the owner's dropped
 *  files (4), (3) and (1), byte for byte, and in first place the cleaned front corner (2026-12-23), re-encoded once at
 *  the same size from the owner's original (2). Every served file adds only the IPTC AI source type. */
const GALLERY_SHA256 = [
  "330ae4f6c046ae0a7f913eccfce240ce6c56997f9c9fb310ea786347a45ce4b6",
  "6e30e4e8bf3978fd6dc935c08123b1a794291c323f4fbb3c43868acbff046e1c",
  "6f655f7e1debd82580c65ee1ac4b5a7629209f13f4a9d5bae69f1966d4ebc57b",
  "5928f18e2cf5bd28bda09e7c8f70137d2aa293d594554a46471586513752a1b6",
];

const INTRO =
  "Take payments and issue tickets or receipts from a 10 × 8 ft fitted ticket and billing cabin. A wide sliding service window in the front wall faces the queue, with a canopy above and a stainless-steel ledge below. A door in the end wall lets staff enter away from the queue, and a night shutter closes over the service window after hours.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableTicketCounterCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Portable Ticket Counter Cabin (POC-TCC-1008): an enquiry-only listing", () => {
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
    // Appended after the Prefab Laundry Room Cabin (id 62), so every existing product keeps its position.
    // Relative, not "last": other new pages (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === "62")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "62"));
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

  it("uses the owner's H1, meta title and meta description without 'Two Windows', and the introduction as its description", () => {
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
      "10 × 8 ft portable ticket counter cabin with a wide service window, billing counter, lockable cash drawer and night shutter. ₹1,49,860 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets ticket and billing counter terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's four focus terms lead.
    expect(keywords.slice(0, 4)).toEqual(["portable ticket counter cabin", "ticket booth", "billing counter cabin", "parking ticket cabin"]);
    expect(keywords).toHaveLength(8);
    // Terms other pages own, including the ids 63–69 claimed on other branches on 2026-12-19 (weighbridge,
    // electrical control room, retail showroom, salon, first aid room, CCTV monitoring room, maintenance
    // workshop), and the security, shop and office terms of the live pages.
    const OTHER =
      /security|guard|toll|police|office cabin|site office|portable cabin|porta cabin|container|\bshop\b|kiosk|showroom|salon|parlou?r|beauty|weigh\s?bridge|control room|switchgear|mcc panel|panel room|cctv|monitoring room|camera monitoring|first[- ]aid|medical room|maintenance workshop|portable workshop|driver rest|dispatch|reception|check-in|issue counter|tool crib/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /ticket|billing counter/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""}`).not.toMatch(OTHER);
    // No other product page names these terms in its title, meta keywords or H1. (Body copy and
    // descriptions may mention a ticket or billing counter as a use: that is not a target.)
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /ticket (counter|booth|cabin)|billing counter|parking ticket/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("10 × 8 ft (80 sq ft)");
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
      "Ticket sales at parks, resorts and visitor attractions, and payment collection at car parks, exhibitions and event entrances",
    );
  });

  it("states no certification, warranty or lifespan, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are upper case; case-sensitive, so "period is 2–3 weeks" is not read as an IS code.
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The one place named is the owner's own yard, in the price sentence, as written.
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore"]);
  });
});

describe("Portable Ticket Counter Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹1,49,860", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(127_000);
    expect(sellPrice(price.basePrice)).toBe(149_860);
    expect(packagePriceInclGst(price)).toBe("₹1,49,860");
    expect(packagePriceLine(price)).toBe("Base price · ₹1,49,860 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words for one service window", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including the counter, service window, night shutter and listed fittings. POS equipment, split AC and signage artwork are customer-supplied or quoted as options.",
    );
    expect(price.quotedSeparately).toBe("Transport, placement and plinth work are quoted for your location.");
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
    // The delivery section repeats the price record's own sentences, never a typed copy of them.
    expect(content).toContain("{price && <p>{`${price.covers} ${price.quotedSeparately}`}</p>}");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown and comparisons).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["127_000", "127000", "1,49,860", "149860", "149_860", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableTicketCounterCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-TCC-1008"')[0].split("Portable Ticket Counter Cabin (id 70)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "70", sku: "POC-TCC-1008"')[0].split("PORTABLE TICKET COUNTER CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "70",')[0].split("PORTABLE TICKET COUNTER CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"70": {')[0].split("Portable Ticket Counter Cabin (id 70)")[1] ?? "",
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

describe("Portable Ticket Counter Cabin: the owner's copy below the gallery", () => {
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
    expect(TICKET_COUNTER_SIZE_ROWS).toEqual([
      { label: "External size", value: "10 × 8 ft" },
      { label: "Gross footprint", value: "80 sq ft" },
      { label: "Standard layout", value: "One wide service window, one staff position, fitted counter and lockable storage" },
    ]);
  });

  it("matches the pictures: one wide service window, one staff position, the door in the end wall", () => {
    expect(TICKET_COUNTER_LAYOUT.map((f) => f.lead)).toEqual([
      "Service window",
      "Full-width billing counter",
      "Staff area and storage",
      "Shutter and signage",
    ]);
    expect(TICKET_COUNTER_LAYOUT[0].text).toBe(
      "A wide two-panel sliding window in the front wall sits at a 42 in sill height, with a speech grille, a canopy above and a full-width stainless-steel ledge below for documents, cash and a QR-code stand. A rate-board bracket sits beside the window.",
    );
    expect(TICKET_COUNTER_LAYOUT[1].text).toBe(
      "A 24 in-deep laminate counter runs the width of the cabin under the window. A drawer-and-cupboard pedestal holds a lockable cash drawer, the counter has room for a card machine and receipt printer, and a lockable drop box sits below.",
    );
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Service Window")).toBe(
      "Wide two-panel sliding window in the front wall at a 42 in sill height, with a canopy above and a stainless-steel ledge below",
    );
    expect(spec("Staff Access and Ventilation")).toBe("Steel door with a lever lock and a louvred window in the end wall");
    expect(spec("Options")).toContain("a second service window and staff position");
    // Everything a buyer reads (and the alts) drops the copy's layout the pictures do not show: no two
    // service windows or staff positions, no two stools or cash drawers, no rear door or rear cabinet, no
    // stainless-steel counter edge, and no "Two Windows" in the name.
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description} ${seo.keywords}`,
      getProductGalleryNote(SLUG) ?? "",
      getProductApplication(product.categorySlug, SLUG),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /two (service )?windows|two staff|two stools|two (independently )?lockable|two card-machine|both (service )?windows|each staff member|serve two customers|\brear\b|stainless-steel edge|service windows|night shutters/i,
    );
  });

  it("has the copy's 'Where it fits', delivery paragraph and five FAQs, matched to one service window", () => {
    expect(TICKET_COUNTER_WHERE_IT_FITS).toEqual([
      "Use it for ticket sales at parks, resorts and visitor attractions, or for payment collection at car parks, exhibitions and event entrances. The service window, door and fascia can be planned around the queue and staff access.",
    ]);
    expect(TICKET_COUNTER_SITE_QUOTE).toBe(
      "Share your delivery PIN code, entrance layout, queue direction and peak staffing requirement. We’ll confirm the window position, staff access and site connections in the quotation. The indicative fabrication period is 2–3 weeks, subject to the agreed fit-out and production schedule.",
    );
    expect(TICKET_COUNTER_FAQS.map((f) => f.q)).toEqual([
      "Can I add a second window, such as a drive-up window?",
      "Can I add a toilet?",
      "Can the service window use upgraded glazing?",
      "What cash-storage fittings are included?",
      "Can the cabin be moved later?",
    ]);
    expect(TICKET_COUNTER_FAQS[3].a).toBe(
      "A lockable cash drawer, an under-counter drop box and a lockable cabinet on the back wall are included. The cabin also has a night shutter and conduit for a CCTV camera above the service window.",
    );
    // The specification table is the page's Specifications table, row for row (11 rows with the layout rows).
    expect(product.specifications).toHaveLength(11);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "10 × 8 ft" });
    expect(product.specifications[1]).toEqual({ label: "Gross Footprint", value: "80 sq ft" });
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableTicketCounterCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableTicketCounterCabinContent /></div>}`);
  });
});

describe("Portable Ticket Counter Cabin: images", () => {
  it("shows the owner's four views in the order the owner chose, whole", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    const unedited = "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front-corner.webp";
    expect(product.images).not.toContain(unedited);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(unedited);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", unedited)));
    expect(served.droppedSha256).toBe("703ad537b0dab4f58937eaa7c7aac9955a370000068876bee3e6ad94dec19946");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: GALLERY_SHA256[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "10 × 8 ft portable ticket counter cabin with a wide sliding service window under a canopy and a steel door in the end wall",
      "Fitted billing counter under the sliding service window, with a drawer-and-cupboard pedestal and a staff chair, beside the steel door and louvred window",
      "Front of the ticket counter cabin straight on, with the sliding service window, the canopy above it and the stainless-steel ledge below",
      "Plain back wall of the ticket counter cabin in a green steel frame, standing on steel feet",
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

  it("carries the one included-items note, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The computer, receipt printer and cash box shown are not part of the standard cabin price.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Ticket Counter Cabin: the portable cabin range card", () => {
  it("joins Shops (the owner's choice for the copy's 'Commercial') with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "10 × 8 ft (80 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
