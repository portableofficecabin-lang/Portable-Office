import { describe, it, expect } from "vitest";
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
import { quoteOnlyPackagePrice, skusWithQuoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "./productBuyingFacts";
import { MERCHANT_BATCH_SKUS } from "./merchantLiveOffers";
import { DELIVERY_WORKING_DAYS } from "./shippingZones";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { sellPrice } from "@/lib/pricing/gst";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";
import { feedItem, feedShipping } from "../test/merchantFeedItem";
import {
  CCTV_MONITORING_ROOM_DELIVERY,
  CCTV_MONITORING_ROOM_FAQS,
  CCTV_MONITORING_ROOM_LAYOUT,
  CCTV_MONITORING_ROOM_SIZE_ROWS,
  CCTV_MONITORING_ROOM_WHERE_IT_FITS,
} from "@/components/products/PortableCctvMonitoringRoomCabinContent";

/**
 * Portable CCTV Monitoring Room Cabin, 20 × 10 ft (id 68, POC-CMR-2010): the owner's page copy and
 * images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: Office & Site, suggested id 68 and SKU POC-CMR-2010, the GST-inclusive
 *     price as the only customer-facing price, "Request a Site Quote", never in the Merchant feed, and the
 *     focus terms portable CCTV monitoring room, CCTV monitoring cabin and camera monitoring room cabin;
 *   - owner, 2026-12-19, "All 4: order 2, 3, 4, 1": the front three-quarter view, the interior with the
 *     console and monitor wall, the front and the back, with alt text matched to each image and no
 *     visible label (owner rule, 2026-12-15);
 *   - owner, 2026-12-19, "Match the pictures": a steel door with a viewing port in the front long wall
 *     beside one wide sliding window with a blackout blind (coat hook kept, no lobby strip), light
 *     wood-finish walls, the rack bay and a two-door cupboard in a corner beside the console, and a desk
 *     with no drawer pedestals;
 *   - owner, 2026-12-19, "Add the note": the monitors, computers, rack, split AC, dome camera, operator
 *     chairs and entrance steps in the views are not part of the standard price;
 *   - owner, 2026-12-21: the note also says the interior view shows the layout, the written specification
 *     lists the included fittings, and the split AC shown is optional.
 * Only the GST-inclusive price is published: the tax breakdown, the benchmark and the price comparison
 * stay internal.
 *
 * Sold online since the 20 × 10 ft Merchant batch (owner brief 2026-12-23: the standard 20 × 10 ft cabins use
 * the site's existing PIN-zone freight): the display-only ₹3,51,640 became the commerce price, so the page,
 * buy box, cart, checkout, Razorpay order, JSON-LD and feed carry the one figure, and the page states the
 * shared buying terms (dispatch window, transport by PIN zone, optional installation for unloading).
 */

const ID = "68";
const SKU = "POC-CMR-2010";
const SLUG = "portable-cctv-monitoring-room-cabin";
const NAME = "Portable CCTV Monitoring Room Cabin, 20 × 10 ft";
const TITLE = "Portable CCTV Monitoring Room Cabin, 20 × 10 ft, Two Seats";

/** The owner's chosen order: front three-quarter (the cleaned -v2 copy since 2026-12-22), interior, front, back. */
const GALLERY = [
  "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-three-quarter-v2.webp",
  "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-interior-v2.webp",
  "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-front.webp",
  "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-rear.webp",
];

/**
 * First 16 hex digits of the SHA-256 of each picture's plain VP8 file: the owner's dropped files (2), (4) and
 * (1), byte for byte, and in second place the owner's interior (3) mirrored (2026-12-21): both exterior views
 * put the door at one end of the front wall, hinged on the end-wall side, and the interior showed that wall
 * the other way round. The mirrored file was encoded once from the owner's original at the same size
 * (1672 × 941); the unmirrored file (2db6ffc0dbaa0ac0) stays in place, unreferenced. In first place since
 * 2026-12-22 is the cleaned front three-quarter view (version B), re-encoded once at the same size from the owner's
 * original; the unedited file (c5c1b83ddb5e334b) stays in place, unreferenced.
 */
const GALLERY_SHA = ["8f4f66225065190e", "42d351783ac86845", "0653be370f87d9ea", "4414b76574e818a9"];
const UNMIRRORED_INTERIOR = "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-interior.webp";
const UNEDITED_MAIN = "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-three-quarter.webp";

const NOTE =
  "The interior view shows the layout; the written specification lists the included fittings. The split AC shown is optional, and the monitors, computers, equipment rack, dome camera, operator chairs and entrance steps shown are not part of the standard cabin price.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableCctvMonitoringRoomCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Portable CCTV Monitoring Room Cabin (POC-CMR-2010): a listing sold online", () => {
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

  it("is sold online at ₹3,51,640 and enters the Merchant feed at that price, in stock, with the standard cabin shipping", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice, inStock: c.inStock }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: true,
      basePrice: 298_000,
      inStock: true,
    });
    expect(c.showIndicativePrice).toBeUndefined();
    expect(c.compareAtBasePrice).toBeUndefined();
    expect(c.priceBasis).toBeUndefined();
    expect(isPurchasable(ID)).toBe(true);
    expect(isOutrightSale(ID)).toBe(true);
    expect(feedEligible().filter((x) => x.id === ID || x.sku === SKU)).toHaveLength(1);
    expect(MERCHANT_BATCH_SKUS.has(SKU)).toBe(true);
    // No legacy catalogue price: the one figure is the commerce record's.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    const item = feedItem(xml, SKU);
    expect(item.price).toBe("351640.00 INR");
    expect(item.availability).toBe("in_stock");
    expect(item.title).toBe(TITLE);
    expect(item.link).toBe(`https://portableofficecabin.com/products/${SLUG}`);
    expect(item.imageLink).toBe(`https://portableofficecabin.com${GALLERY[0]}`);
    expect(item.handling).toEqual({ min: "7", max: "10" });
    // The same zone freight as every 20 × 10 ft cabin already fed (the Executive Portable Cabin, POC-PC-20EX).
    expect(feedShipping(xml, SKU)).toEqual(feedShipping(xml, "POC-PC-20EX"));
    expect(feedShipping(xml, SKU).length).toBeGreaterThan(0);
  });

  it("uses the owner's H1, meta title and meta description, and the introduction matched to the pictures", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(TITLE);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    // The owner's meta description, word for word, now the Product JSON-LD description (the Offer carries the price).
    expect(seo.description).toBe(
      "20 × 10 ft portable CCTV monitoring room with a two-seat console, monitor mounts, a rack bay, UPS shelf and cable ducts.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    // The page's meta description is built from the commerce record, like every product sold online.
    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    expect(meta.description).toContain("₹3,51,640 (incl. GST)");
    expect(meta.description).toContain(`Delivery ${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days.`);
    expect([...String(meta.description)].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(
      "Give your operators a dedicated room to watch camera feeds, log incidents and coordinate responses. This 20 × 10 ft CCTV monitoring cabin pairs a two-seat console with a monitor wall and an equipment corner beside it. A blackout blind and dimmable lights help reduce glare. Internal wiring and cable routes are fitted before delivery so your integrator can connect the equipment on site.",
    );
  });

  it("targets CCTV and camera room terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead.
    expect(keywords.slice(0, 3)).toEqual(["portable cctv monitoring room", "cctv monitoring cabin", "camera monitoring room cabin"]);
    expect(keywords).toHaveLength(10);
    expect(new Set(keywords).size).toBe(keywords.length);
    for (const k of keywords) {
      expect({ k, ownTerm: /cctv|camera/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own: the broad cabin, office, container and security-cabin terms, the project
      // control rooms of the Construction Site Portable Office (id 15), and the new pages built alongside
      // this one (63 Weighbridge, 64 Electrical Control Room, 65 Retail Showroom, 66 Salon, 67 First Aid,
      // 69 Maintenance Workshop, 70 Ticket Counter).
      expect({
        k,
        otherTerm:
          /portable cabin|porta cabin|container|site office|security cabin|control room|weigh\s?bridge|switchgear|\bmcc\b|panel room|showroom|salon|parlou?r|beauty|first[- ]aid|medical room|workshop|ticket (counter|booth|cabin)|billing counter|parking ticket|laundry|linen|toilet|canteen|\btool\b|driver|dispatch|courtyard/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    // Title and H1 too.
    expect(`${seo.title} ${seo.h1}`).not.toMatch(
      /control room|weigh\s?bridge|showroom|salon|first[- ]aid|medical room|workshop|ticket (counter|booth|cabin)|billing counter|parking ticket|container|site office|security cabin/i,
    );
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /cctv|monitoring room|camera monitoring/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("states the shared delivery terms of a cabin sold online: the delivery window, transport by PIN zone and the optional installation", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe(`${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days`);
    expect(c.size).toBe("20 × 10 ft (200 sq ft)");
    expect(c.material).toBe("Mild-steel frame with 50 mm PUF sandwich panels");
    // kind "product": the template shows its delivery line and the shipping-terms modal, as for every cabin sold online.
    expect(c.kind).not.toBe("custom");
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, true)).toBeUndefined();
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    // The page's own paragraph: the shared terms, with no ₹ figure typed (checkout shows the PIN code's charge).
    expect(ONLINE_CABIN_BUYING_TERMS).toMatch(/^Buy it online: the cabin is dispatched within 7–10 working days of your order/);
    expect(ONLINE_CABIN_BUYING_TERMS).not.toMatch(/₹|\d{2},\d{3}/);
    expect(content).toContain("{ONLINE_CABIN_BUYING_TERMS}");
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Portable Cabins");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Camera monitoring rooms for construction sites, factories, warehouses, logistics parks, townships and event venues",
    );
  });

  it("states no certification, warranty, lifespan, camera count or backup runtime, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|fire-rated|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are matched case-sensitively: /IS \d+/i would also match "period is 3".
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO|IEC|IEEE|CEA)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The copy leaves camera capacity, backup runtime, cooling and commissioning timing to the integrator.
    expect(own).not.toMatch(/\d+\s*(cameras|camera feeds|channels)\b|\d+\s*(hours?|hrs?|minutes?) (of )?(backup|runtime)|\d+\s*TR\b/i);
    // Sold online, the price is no longer ex-works from a named yard, and no fabrication period competes with
    // the shared dispatch window.
    expect(own).not.toMatch(/Bengaluru|Bangalore|ex-works|3–4 weeks|indicative fabrication/i);
  });
});

describe("Portable CCTV Monitoring Room Cabin: the price (sold online)", () => {
  it("shows ONE GST-inclusive price, ₹3,51,640, the figure the page showed while enquiry-only", () => {
    const c = getCommerce(ID)!;
    expect(c.basePrice).toBe(298_000);
    expect(sellPrice(c.basePrice)).toBe(351_640);
    expect(fixedPriceText(ID)).toBe("₹3,51,640");
  });

  it("states what the price covers and what the integrator supplies, in the copy's words", () => {
    expect(CCTV_MONITORING_ROOM_DELIVERY.price).toBe(
      "The price covers the cabin, fitted console, monitor mounts, rack bay, UPS shelf, cable ducts and internal wiring. Your integrator supplies the monitors, recorders, switches, rack, UPS and AC. The rack, UPS and AC can also be quoted as options. Plinth work is not part of the price.",
    );
    expect(CCTV_MONITORING_ROOM_DELIVERY.price).not.toMatch(/proposed|ex-works|quoted for your location/i);
  });

  it("is no longer a display-only price, and never a price option or layout", () => {
    expect(skusWithQuoteOnlyPackagePrice()).not.toContain(SKU);
    expect(quoteOnlyPackagePrice(SKU, false)).toBeUndefined();
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the size table from the commerce record, beside the template's buy box, and is typed nowhere in the copy", () => {
    expect(content.match(/fixedPriceText\(ID\)/g)).toHaveLength(1);
    expect(content).toContain("{price}");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice|quoteOnlyPackagePrice/i);
    // The buy path is the template's (ProductActions: Buy Now and Add to Cart), not a second one in the copy.
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown, benchmark and comparison).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["298_000", "298000", "3,51,640", "351640", "351_640", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableCctvMonitoringRoomCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "68", sku: "POC-CMR-2010"')[0].split("PORTABLE CCTV MONITORING ROOM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "68",')[0].split("PORTABLE CCTV MONITORING ROOM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"68": {')[0].split("Portable CCTV Monitoring Room Cabin (id 68)")[1] ?? "",
    };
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

describe("Portable CCTV Monitoring Room Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and price",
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
    expect(CCTV_MONITORING_ROOM_SIZE_ROWS).toEqual([
      { label: "External size", value: "20 × 10 ft" },
      { label: "Gross footprint", value: "200 sq ft" },
      { label: "Standard layout", value: "Two operator positions, monitor wall, equipment corner and supervisor’s desk" },
    ]);
    expect(CCTV_MONITORING_ROOM_WHERE_IT_FITS).toBe(
      "Use it to centralise camera monitoring at construction sites, factories, warehouses, logistics parks, townships or event venues. The console, monitor wall and cable entry can be coordinated with your integrator’s equipment plan.",
    );
  });

  it("lays out the room as the pictures show it: monitor wall, console, equipment corner, supervisor's area, front door and one window", () => {
    expect(CCTV_MONITORING_ROOM_LAYOUT).toEqual([
      {
        lead: "Monitor wall",
        text: "The 10 ft end wall has VESA mounts for up to six 32 in monitors in two rows or two 55 in screens, subject to screen dimensions and mounting compatibility. A concealed cable route and controller shelf sit behind and below the screens.",
      },
      {
        lead: "Operator console",
        text: "A 30 in-deep desk below the monitor wall provides two operator positions, with keyboard trays and cable grommets.",
      },
      {
        lead: "Equipment corner",
        text: "Beside the console, a rack bay provides space for one 19 in equipment rack, with a two-door cupboard holding a UPS shelf and a cable tray. A floor duct runs from the rear cable entry to the rack bay, with a gland plate sized for 50 mm conduits.",
      },
      {
        lead: "Supervisor’s area",
        text: "An approximately 4 × 10 ft space behind the console includes a desk, chair, incident register shelf, key cabinet and radio charging shelf.",
      },
      {
        lead: "Entrance and window",
        text: "A steel door with a viewing port opens in the front long wall, with a coat hook inside. One wide two-panel sliding window in the same wall has a blackout blind.",
      },
    ]);
    // The copy's site-quote paragraph, now for layout changes and options; its fabrication period gave way to
    // the shared dispatch window (ONLINE_CABIN_BUYING_TERMS).
    expect(CCTV_MONITORING_ROOM_DELIVERY.siteQuote).toBe(
      "For a different layout or options, share your delivery PIN code, camera count, screen sizes, rack dimensions and proposed cable-entry side. We’ll provide a layout showing the console, monitor wall, equipment corner and duct position.",
    );
  });

  it("matches the pictures: no rear entrance, lobby strip, small windows, mid-grey interior, side-wall bay or drawer pedestals", () => {
    expect({
      walls: spec("Walls and Roof"),
      door: spec("Door and Access Provision"),
      window: spec("Window"),
      cooling: spec("Cooling and Ventilation"),
    }).toEqual({
      walls: "50 mm PUF-insulated sandwich panels with a light wood-finish interior",
      door: "Steel door with lever lock, hasp and viewing port, plus conduit for an access-control reader",
      window: "One wide two-panel sliding window with a blackout blind",
      cooling: "AC connection point and an exhaust fan above the equipment corner. AC capacity is confirmed against the selected equipment’s heat load.",
    });
    // Everything a buyer reads. (The meta keywords are search terms, not a description of the cabin.)
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      JSON.stringify({ bestFor: c.bestFor, note: c.note }),
      JSON.stringify(CCTV_MONITORING_ROOM_DELIVERY),
      getProductApplication(product.categorySlug, SLUG),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /rear entrance|rear steel door|lobby|small windows|two windows|the windows|blackout blinds|mid-grey|grey interior|equipment bay|3 × 10 ft|drawer pedestal|10 ft-wide/i,
    );
  });

  it("has the copy's specification rows, matched to the pictures, with the size row first", () => {
    expect(product.specifications.map((s) => s.label)).toEqual([
      "External Dimensions",
      "Gross Footprint",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Lighting and Power",
      "Cooling and Ventilation",
      "Door and Access Provision",
      "Window",
      "Options",
    ]);
    expect(spec("External Dimensions")).toBe("20 × 10 ft");
    expect(spec("Gross Footprint")).toBe("200 sq ft");
    expect(spec("Height")).toBe("9 ft 6 in external, approximately 8 ft 6 in internal clear height");
    expect(spec("Structure")).toBe("Mild-steel tubular frame with primer and enamel finish");
    expect(spec("Floor")).toBe("Steel chassis, cement fibre board and anti-static vinyl, with a floor duct to the rack bay");
    expect(spec("Lighting and Power")).toBe(
      "MCB board, separate RCD-protected equipment circuit, twelve sockets, dimmable LED ceiling lights and a desk light strip",
    );
    expect(spec("Options")).toBe(
      "Split AC, 24U or 42U equipment rack, UPS, second rack bay, raised floor, toilet in place of the supervisor’s area or a 30 × 10 ft configuration",
    );
  });

  it("has the copy's five FAQs, the access-control answer matched to the pictures", () => {
    expect(CCTV_MONITORING_ROOM_FAQS).toEqual([
      {
        q: "How many cameras can the room support?",
        a: "Your integrator determines camera capacity based on the recorders, network and screen layout. Share the number of feeds and how many operators need to see at once so we can plan the console and monitor wall around them.",
      },
      {
        q: "Are the monitors, recorders and rack included?",
        a: "The cabin includes the monitor mounts, rack space, UPS shelf, sockets and ducts. Your integrator supplies and installs the monitors, recorders and network equipment. A rack and UPS can be quoted separately.",
      },
      {
        q: "What access-control provisions are included?",
        a: "The steel entrance door has a lever lock, hasp and viewing port. A conduit is provided for an access-control reader, and the window has a blackout blind.",
      },
      {
        q: "Can the room be set up for 24-hour monitoring?",
        a: "The equipment circuit is separate from the lighting circuit, with space allocated for a UPS and provision for air conditioning. Your integrator confirms backup runtime and cooling requirements for the installed equipment.",
      },
      {
        q: "Can the cabin be moved to another project?",
        a: "The cabin is designed to lift as one unit with the console, mounts and wiring in place. The relocation quotation confirms lifting and transport, and your integrator removes and reinstalls the electronic equipment.",
      },
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableCctvMonitoringRoomCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableCctvMonitoringRoomCabinContent /></div>}`);
  });
});

describe("Portable CCTV Monitoring Room Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 16:9)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unmirrored interior, which still carries the AI source type where it stays on disk", () => {
    expect(product.images).not.toContain(UNMIRRORED_INTERIOR);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNMIRRORED_INTERIOR)));
    expect(served.droppedSha256?.slice(0, 16)).toBe("2db6ffc0dbaa0ac0");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("no longer shows the unedited front three-quarter view, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNEDITED_MAIN);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(UNEDITED_MAIN);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNEDITED_MAIN)));
    expect(served.droppedSha256?.slice(0, 16)).toBe("c5c1b83ddb5e334b");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the interior mirrored, the front three-quarter view as the cleaned copy) with only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256?.slice(0, 16) }).toEqual({ src, dropped: GALLERY_SHA[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("uses alt text that matches each image, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's exterior alt with one wide sliding window in place of the "small windows".
      "20 × 10 ft portable CCTV monitoring room cabin with a steel entrance door and a wide sliding window",
      // The copy's console alt, word for word, plus the rack the picture shows beside the desk.
      "Two-seat operator console facing the monitor wall inside the CCTV monitoring cabin, with the equipment rack beside it",
      "Front of the CCTV monitoring room cabin with a wide sliding window and a steel door with a viewing port",
      "Window-free back wall of the CCTV monitoring room cabin",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation|floor plan/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the one included-items note the owner chose, shown in full, with no image label", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(NOTE);
    // The label filter keeps every word, so the whole sentence renders under the gallery.
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    // Owner, 2026-12-21: the picture shows the layout, the written specification lists the fittings, and
    // the AC is an option, matching the Options row.
    expect(note).toMatch(/^The interior view shows the layout; the written specification lists the included fittings\./);
    expect(note).toContain("The split AC shown is optional");
    expect(product.specifications?.find((s) => s.label === "Options")?.value).toMatch(/^Split AC\b/);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable CCTV Monitoring Room Cabin: the portable cabin range card", () => {
  it("joins Office & Site with its online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: 351_640,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
