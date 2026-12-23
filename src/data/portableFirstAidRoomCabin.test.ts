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
import { quoteOnlyPackagePrice, skusWithQuoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "./productBuyingFacts";
import { MERCHANT_BATCH_SKUS } from "./merchantLiveOffers";
import { DELIVERY_WORKING_DAYS } from "./shippingZones";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { sellPrice } from "@/lib/pricing/gst";
import {
  PORTABLE_FIRST_AID_DELIVERY,
  PORTABLE_FIRST_AID_FAQS,
  PORTABLE_FIRST_AID_LAYOUT,
  PORTABLE_FIRST_AID_SIZE_ROWS,
  PORTABLE_FIRST_AID_WHERE_IT_FITS,
} from "@/components/products/PortableFirstAidRoomCabinContent";
import { feedItem, feedShipping } from "../test/merchantFeedItem";

/**
 * Portable First Aid Room Cabin, 20 × 10 ft (id 67, POC-FAR-2010): the owner's page copy and images,
 * 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 67 and SKU POC-FAR-2010, listed under Office & Site, "Request a Site
 *     Quote", enquiry-only and outside the Merchant feed, focus terms portable first aid room cabin, prefab
 *     medical room and site first aid room, alt text matched to the selected images, and no visible
 *     gallery label;
 *   - owner, 2026-12-19, "Match the pictures": a stainless-steel dressing trolley instead of the dressing
 *     counter, a visitor chair at the attendant's desk instead of the two-seat waiting bench and the stool,
 *     two sliding windows with frosted lower panes on the entrance side instead of one window at each end,
 *     and a door with a frosted vision panel; the meta description says "attendant’s desk" instead of
 *     "waiting bench";
 *   - owner, 2026-12-19, "All 4: order 2, 3, 4, 1": the front corner, the interior, the front and the back;
 *   - owner, 2026-12-19, "Note incl. steps": one gallery note naming the split AC unit, the entrance steps
 *     and the medical supplies the views show, which the standard price leaves out;
 *   - owner, 2026-12-23: the outdoor light above the entrance and the green cross on the door are included,
 *     so the specifications and the price sentence name them, and the cleaned main image (-v2) keeps both
 *     while the split-AC outdoor unit and the entrance steps come off it.
 * Only the GST-inclusive price is published: the tax breakdown and the two benchmarks in the copy's
 * internal pricing note stay off the page.
 *
 * Sold online since the 20 × 10 ft Merchant batch (owner brief 2026-12-23: the standard 20 × 10 ft cabins use
 * the site's existing PIN-zone freight): the display-only ₹3,68,160 became the commerce price, so the page,
 * buy box, cart, checkout, Razorpay order, JSON-LD and feed carry the one figure, and the page states the
 * shared buying terms (dispatch window, transport by PIN zone, optional installation for unloading).
 */

const ID = "67";
const SKU = "POC-FAR-2010";
const SLUG = "portable-first-aid-room-cabin";
const NAME = "Portable First Aid Room Cabin, 20 × 10 ft";
const TITLE = "Portable First Aid Room Cabin, 20 × 10 ft | Medical Room";

/** The owner's order: front corner (the cleaned -v2 copy since 2026-12-23), interior, front, back. */
const GALLERY = [
  "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front-corner-v2.webp",
  "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-interior-v2.webp",
  "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front.webp",
  "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-rear.webp",
];
/** SHA-256 of the owner's dropped files (cabin (2), (4) and (1)), and in second place the owner's interior (3)
 *  mirrored (2026-12-22): both exterior views put the door at the end of the front wall, hinged on the
 *  end-wall side, with the AC beside it, and the interior showed that wall the other way round. The mirrored
 *  file was encoded once from the owner's original at the same size (1672 × 941). The served copies keep
 *  their VP8 picture data and add only the IPTC AI source type (src/test/webpAiSource.ts). In first place
 *  since 2026-12-23: the cleaned front corner (-v2), encoded once from the owner's original at the same
 *  size, with the split-AC outdoor unit and the steps removed. */
const GALLERY_SHA256 = [
  "f48d8dcbc28b9c40231ffe2fcf95ff57937a57683243ffeb1f0734b5309d3415",
  "96f1e86f8e3d400e1e27d390b75025d315d3acb7f7d3ab608f2bb45d1f4743aa",
  "67fb82372d9b19ffb13e319a7387114b61f57b95ee1e15d435e09f4667827fc9",
  "b36daba28e2c887afb22610edb8a6484068860a2a0c8b3ae2c28ab8fa1acca29",
];
const UNMIRRORED_INTERIOR = "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-interior.webp";
const UNMIRRORED_INTERIOR_SHA256 = "385e32ddbfd0f246519d98c5d302cbeb29eef7b04abe2fb18b7017adb38cd55c";
/** The owner's front corner as dropped (cabin (2)), no longer the main image since 2026-12-23. */
const UNEDITED_FRONT_CORNER = "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front-corner.webp";
const UNEDITED_FRONT_CORNER_SHA256 = "d629861df2c466764b95bc0b24db01e1716d65ae0bb7ecd88d5c62323b9ad26a";

const INTRO =
  "This 20 × 10 ft fitted first aid room gives site teams a dedicated space to assess an injury, provide first aid and record the incident. It includes an examination bed with provision for a privacy curtain, a stainless-steel dressing trolley, a hand-wash basin and an attendant’s desk with a visitor chair. The cabin arrives with internal plumbing and wiring ready for connection to site services.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableFirstAidRoomCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Portable First Aid Room Cabin (POC-FAR-2010): a listing sold online", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the portable cabins", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: NAME,
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.sku.startsWith("POC-FAR"))).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Laundry Room Cabin (62) and the Farm Stay Cottage (59), so every existing product
    // keeps its position. Relative, not "last": ids 63–66 (each on its own branch) may merge either side.
    for (const earlier of ["62", "59"]) {
      expect(products.findIndex((p) => p.id === earlier)).toBeGreaterThan(-1);
      expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === earlier));
    }
  });

  it("is sold online at ₹3,68,160 and enters the Merchant feed at that price, in stock, with the standard cabin shipping", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice, inStock: c.inStock }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: true,
      basePrice: 312_000,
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
    expect(item.price).toBe("368160.00 INR");
    expect(item.availability).toBe("in_stock");
    expect(item.title).toBe(TITLE);
    expect(item.link).toBe(`https://portableofficecabin.com/products/${SLUG}`);
    expect(item.imageLink).toBe(`https://portableofficecabin.com${GALLERY[0]}`);
    expect(item.handling).toEqual({ min: "7", max: "10" });
    // The same zone freight as every 20 × 10 ft cabin already fed (the Executive Portable Cabin, POC-PC-20EX).
    expect(feedShipping(xml, SKU)).toEqual(feedShipping(xml, "POC-PC-20EX"));
    expect(feedShipping(xml, SKU).length).toBeGreaterThan(0);
  });

  it("uses the owner's H1 and meta title, the meta description matched to the pictures, and the introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: the owner's meta title, no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(TITLE);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    // The owner's meta description, now the Product JSON-LD description (the Offer carries the price).
    expect(seo.description).toBe(
      "20 × 10 ft portable first aid room with an examination bed, hand-wash basin, lockable medicine cabinet and attendant’s desk.",
    );
    expect([...seo.description].length).toBeLessThanOrEqual(160);
    // The page's meta description is built from the commerce record, like every product sold online.
    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    expect(meta.description).toContain("₹3,68,160 (incl. GST)");
    expect(meta.description).toContain(`Delivery ${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days.`);
    expect([...String(meta.description)].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets first aid and medical room terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead, in its order.
    expect(keywords.slice(0, 3)).toEqual(["portable first aid room cabin", "prefab medical room", "site first aid room"]);
    expect(keywords).toHaveLength(10);
    expect(new Set(keywords).size).toBe(keywords.length);
    for (const k of keywords) {
      expect({ k, ownTerm: /\bfirst aid\b|\bmedical room\b/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own, including the other new pages being built beside this one.
      expect({
        k,
        otherTerm:
          /portable cabin|porta cabin|container|office|clinic|toilet|washroom|shop|showroom|kiosk|laundry|reception|salon|parlou?r|weigh\s?bridge|electrical control|control room|switchgear|mcc panel|panel room|cctv|monitoring room|camera monitoring|security|canteen|training|sick bay/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    // No other product's title, H1 or keywords (the search targets) uses this page's terms. Body copy and
    // specification rows elsewhere may still mention a first-aid box or bracket as a fitting.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${getCommerce(p.id)?.h1Title ?? ""} ${getCommerce(p.id)?.feedTitle ?? ""}`;
      expect({ id: p.id, hit: /first[- ]aid|medical room/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("states the shared delivery terms of a cabin sold online: the delivery window, transport by PIN zone and the optional installation", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe(`${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days`);
    expect(c.size).toBe("20 × 10 ft (200 sq ft)");
    // kind "product": the template shows its delivery line and the shipping-terms modal, as for every cabin sold online.
    expect(c.kind).not.toBe("custom");
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, true)).toBeUndefined();
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    // The page's own paragraph: the shared terms, with no ₹ figure typed (checkout shows the PIN code's charge).
    expect(ONLINE_CABIN_BUYING_TERMS).toBe(
      "Buy it online: the cabin is dispatched within 7–10 working days of your order, plus transit to your PIN code. Free delivery to PIN codes beginning 560, 562, 563 or 635. Other PIN codes: transport is charged by delivery zone and shown at checkout before you pay. Unloading is not part of the transport charge: add the optional on-site installation & positioning at checkout, which includes a crane or hydra for a standard single-unit placement, or arrange unloading at your site.",
    );
    expect(content).toContain("{ONLINE_CABIN_BUYING_TERMS}");
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Portable Cabins");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "First aid rooms for construction sites, factories, warehouses, quarries and plantations, and sick rooms for schools, hostels and event venues",
    );
  });

  it("states no certification, compliance, warranty or lifespan, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // The copy leaves statutory suitability to the customer's safety officer: no compliance or medical-grade claim.
    expect(own).not.toMatch(/\b(complian\w*|complies|compliant|statutory|approved by|hospital[- ]grade|sterile|infection[- ]proof)\b/i);
    expect(own).not.toMatch(/factories act|bocw|\bNABH\b/i);
    expect(own).not.toMatch(/\b(BIS|NBC|ISO|IS \d+)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|images\.openai/i);
    // Free delivery is stated only by the shared terms, for the free PIN codes checkout charges nothing for.
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // Sold online, the price is no longer ex-works from a named yard, and no fabrication period competes with
    // the shared dispatch window.
    expect(own).not.toMatch(/Bengaluru|Bangalore|ex-works|3–4 weeks|indicative fabrication/i);
  });
});

describe("Portable First Aid Room Cabin: the price (sold online)", () => {
  it("shows ONE GST-inclusive price, ₹3,68,160, the figure the page showed while enquiry-only", () => {
    const c = getCommerce(ID)!;
    expect(c.basePrice).toBe(312_000);
    expect(sellPrice(c.basePrice)).toBe(368_160);
    expect(fixedPriceText(ID)).toBe("₹3,68,160");
  });

  it("states what the price covers and what is not part of it, in the copy's words matched to the pictures", () => {
    expect(PORTABLE_FIRST_AID_DELIVERY.delivery).toBe(
      "The price covers the fitted cabin, including the examination bed, dressing trolley, medicine cabinet, hand-wash basin, outdoor light above the entrance, green cross on the door, internal plumbing and wiring. Medicines, consumables and the oxygen set are customer-supplied or separately quoted. Split AC and geyser are optional. Plinth work and external utility connections are not part of the price.",
    );
    expect(PORTABLE_FIRST_AID_DELIVERY.delivery).not.toMatch(/proposed|ex-works|quoted for your location/i);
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

  it("publishes no figure but the price, the GST rate and the lighting's colour temperature", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate, and the copy's 4,000 K lighting. An allowlist, so the test never has to
    // spell out a figure that must stay off the site (the owner's tax breakdown and benchmarks).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["312_000", "312000", "3,68,160", "368160", "368_160", "18%", "4,000"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableFirstAidRoomCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce, price and image files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      commerceRecordComment:
        read("src/data/productCommerce.ts").split('id: "67", sku: "POC-FAR-2010"')[0].split("PORTABLE FIRST AID ROOM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "67",')[0].split("PORTABLE FIRST AID ROOM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"67": {')[0].split("Portable First Aid Room Cabin (id 67)")[1] ?? "",
      captionComments:
        read("src/data/productImageCaptions.ts")
          .split("\n")
          .filter((line) => /first aid room cabin \(id 67|portable-first-aid-room-cabin|first aid/i.test(line))
          .join("\n"),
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

describe("Portable First Aid Room Cabin: the owner's copy below the gallery", () => {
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
  });

  it("has the copy's size table, with the visitor chair in the standard layout", () => {
    expect(PORTABLE_FIRST_AID_SIZE_ROWS).toEqual([
      { label: "External size", value: "20 × 10 ft" },
      { label: "Gross footprint", value: "200 sq ft" },
      { label: "Standard layout", value: "Treatment area, hand-wash station, attendant’s desk, visitor chair and storage" },
    ]);
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Standard Layout")).toBe(PORTABLE_FIRST_AID_SIZE_ROWS[2].value);
    expect(spec("External Dimensions")).toBe("20 × 10 ft");
    expect(spec("Gross Footprint")).toBe("200 sq ft");
  });

  it("matches the pictures: a dressing trolley, a visitor chair, two front windows and a vision-panel door", () => {
    expect(PORTABLE_FIRST_AID_LAYOUT.map((a) => a.lead)).toEqual([
      "Treatment area",
      "Hand-wash station",
      "Attendant’s desk",
      "Equipment storage",
    ]);
    expect(PORTABLE_FIRST_AID_LAYOUT[0].text).toBe(
      "An approximately 12 × 10 ft area with a steel examination bed, wipe-clean mattress, privacy curtain rail, stainless-steel dressing trolley and lockable medicine cabinet. A bracket is provided for an examination light.",
    );
    expect(PORTABLE_FIRST_AID_LAYOUT[2].text).toBe(
      "An approximately 5 × 10 ft area near the entrance with a desk, the attendant’s chair, a visitor chair, a register shelf and a notice board for emergency contacts.",
    );
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Door and Windows")).toBe(
      "3 ft 6 in steel entrance door with a lever lock, a frosted vision panel and a green first aid cross, and two sliding windows with frosted lower panes on the entrance side",
    );
    // Everything a buyer reads: none of the copy's lines the pictures do not show survives.
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      PORTABLE_FIRST_AID_DELIVERY.delivery,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(/bench|stool|dressing counter|counter with drawers|at each end|waiting area/i);
    expect(pageText).toMatch(/dressing trolley/);
    expect(pageText).toMatch(/visitor chair/);
  });

  it("has the copy's hand-wash, storage, where-it-fits and site-quote text, word for word", () => {
    expect(PORTABLE_FIRST_AID_LAYOUT[1].text).toBe(
      "A stainless-steel basin with an elbow-operated tap, soap and sanitiser brackets, paper towel holder and foot-operated bin.",
    );
    expect(PORTABLE_FIRST_AID_LAYOUT[3].text).toBe(
      "An approximately 3 × 10 ft rear area with shelving, stretcher hooks and an oxygen cylinder bracket. Mounting provisions are also provided for a first-aid box, fire extinguisher and eyewash bottle station.",
    );
    expect(PORTABLE_FIRST_AID_WHERE_IT_FITS).toEqual([
      "Use it as a first aid room at a construction site, factory, warehouse, quarry or plantation, or as a sick room at a school, hostel or event venue. Share the workforce or visitor headcount and how the room will be staffed so the layout and equipment list can be planned for your site.",
    ]);
    // The copy's site-quote paragraph, now for layout changes and options; its fabrication period gave way to
    // the shared dispatch window (ONLINE_CABIN_BUYING_TERMS).
    expect(PORTABLE_FIRST_AID_DELIVERY.siteQuote).toBe(
      "For a different layout or options, share your delivery PIN code, expected headcount, proposed cabin location and available utility connections. We’ll provide a layout showing the bed, basin and storage, along with a fittings list for your safety team.",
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
      "Door and Windows",
      "Electrical",
      "Plumbing",
      "Options",
    ]);
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Electrical")).toBe(
      "MCB board, 4,000 K LED panels, an outdoor light above the entrance, exhaust fan, six sockets, provision for a 1.5-ton split AC and a geyser point",
    );
    expect(spec("Plumbing")).toBe("CPVC water supply with an isolation valve and a 40 mm drain to a single rear outlet");
    expect(spec("Options")).toBe(
      "Split AC, geyser, second examination bed, attached toilet or a 30 × 10 ft layout with a separate consultation room",
    );
  });

  it("has the copy's five FAQs, and the stretcher answer names the specified door width", () => {
    expect(PORTABLE_FIRST_AID_FAQS.map((f) => f.q)).toEqual([
      "How do I check whether the room meets my site’s first aid requirements?",
      "Can I add a toilet?",
      "Can a visiting doctor use the room?",
      "Can a stretcher reach the examination bed?",
      "Can the room be moved to another site?",
    ]);
    expect(PORTABLE_FIRST_AID_FAQS[3].a).toContain("3 ft 6 in entrance door");
    expect(product.specifications.find((s) => s.label === "Door and Windows")?.value).toContain("3 ft 6 in steel entrance door");
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableFirstAidRoomCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableFirstAidRoomCabinContent /></div>}`);
  });
});

describe("Portable First Aid Room Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 16:9)", () => {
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

  it("names the included outdoor light and green door cross that the cleaned main image keeps (owner, 2026-12-23)", () => {
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value ?? "";
    expect(spec("Electrical")).toContain("an outdoor light above the entrance");
    expect(spec("Door and Windows")).toContain("a green first aid cross");
    expect(PORTABLE_FIRST_AID_DELIVERY.delivery).toContain("outdoor light above the entrance, green cross on the door");
    // Still out of the price, and still named by the gallery note: the split AC and the steps.
    expect(getProductGalleryNote(SLUG)).toMatch(/split AC unit, entrance steps/);
  });

  it("no longer shows the unmirrored interior, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNMIRRORED_INTERIOR);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNMIRRORED_INTERIOR)));
    expect(served.droppedSha256).toBe(UNMIRRORED_INTERIOR_SHA256);
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the interior mirrored), plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buffer = readFileSync(file);
      const bytes = buffer.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buffer);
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

  it("uses alt text matched to each view, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's exterior alt, word for word.
      "20 × 10 ft portable first aid room cabin with a wide entrance door",
      // The copy's treatment-area and hand-wash alts as one, with the trolley the picture shows.
      "Examination bed, dressing trolley, hand-wash basin, medicine cabinet and attendant’s desk inside the first aid cabin",
      "Front of the 20 × 10 ft portable first aid room cabin with two sliding windows and the entrance door",
      "Plain rear wall of the 20 × 10 ft portable first aid room cabin",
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
    expect(note).toBe("The split AC unit, entrance steps and medical supplies shown are not part of the standard price.");
    // The label filter keeps every word, so the sentence renders under the gallery.
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable First Aid Room Cabin: the portable cabin range card", () => {
  it("joins Office & Site (the copy's listing) at its online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: 368_160,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
