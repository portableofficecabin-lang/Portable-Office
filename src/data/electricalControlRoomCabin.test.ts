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
import { feedItem, feedItemBody, feedShipping } from "../test/merchantFeedItem";
import {
  ELECTRICAL_CONTROL_ROOM_DELIVERY,
  ELECTRICAL_CONTROL_ROOM_FAQS,
  ELECTRICAL_CONTROL_ROOM_LAYOUT,
  ELECTRICAL_CONTROL_ROOM_SIZE,
} from "@/components/products/ElectricalControlRoomCabinContent";

/**
 * Electrical Control Room Cabin, 20 × 10 ft (id 64, POC-ECR-2010): the owner's page copy and images,
 * 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: Office & Site, suggested id 64 and SKU POC-ECR-2010, the GST-inclusive
 *     display price, enquiry-only with "Request a Site Quote", never in the Merchant feed, and the focus
 *     terms electrical control room cabin, MCC panel room cabin and prefab switchgear room;
 *   - owner, 2026-12-19, "All 5: order 2, 3, 4, 5, 1": the front three-quarter view, the interior panel
 *     wall, the front, the back and the roof from above, with alt text that matches each image and no
 *     visible label (owner rule, 2026-12-15);
 *   - owner, 2026-12-19, "Match the pictures": one double equipment-entry door with a sliding window beside
 *     it and one high-level louvred vent; no second door, no operator's area, no trench or aisle mat as
 *     standard (the trench stays an option, with the copy's own FAQ answer);
 *   - owner, 2026-12-19, "Add the included-items note": the panels and split AC in the views are not part
 *     of the standard price;
 *   - owner, 2026-12-24: the price is for the panel-ready cabin. LT panels, MCC panels, distribution boards,
 *     specialised switchgear and split AC are not included and can be supplied separately on quotation, and
 *     the copy's panel count and the measurements production has not confirmed come off the page;
 *   - owner, later on 2026-12-24: the copy's unconfirmed door hardware (panic bar and external hasp) comes off
 *     too; the verified double outward-opening door stays, and specialised door hardware can be quoted
 *     separately.
 * Only the GST-inclusive price is published: the tax breakdown and the competitor benchmark stay internal.
 *
 * Sold online, one cabin per order, since the owner's brief of 2026-12-24 (the standard 20 × 10 ft cabins use
 * the site's existing PIN-zone freight, owner 2026-12-23): the display-only ₹3,50,460 became the commerce price, so the page,
 * buy box, cart, checkout, Razorpay order, JSON-LD and feed carry the one figure, and the page states the
 * shared buying terms (dispatch window, transport by PIN zone, optional installation for unloading).
 */

const ID = "64";
const SKU = "POC-ECR-2010";
const SLUG = "electrical-control-room-cabin";
const NAME = "Electrical Control Room Cabin, 20 × 10 ft";
const TITLE = "Electrical Control Room Cabin, 20 × 10 ft | Panel-Ready";

/** The owner's chosen order: front three-quarter (the cleaned -v2 copy since 2026-12-22), interior panel wall, front, back, roof. */
const GALLERY = [
  "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter-v2.webp",
  "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-interior-v2.webp",
  "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-front.webp",
  "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-rear.webp",
  "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-roof.webp",
];
/** The owner's interior before it was mirrored (2026-12-22); it stays on disk, unreferenced. */
const UNMIRRORED_INTERIOR = "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-interior.webp";
/** The unedited front three-quarter view: no longer shown, kept on disk so no link to it breaks. */
const UNEDITED_MAIN = "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter.webp";

const NOTE = "The electrical panels and split air conditioner shown are not part of the standard cabin price.";
/** What the price does not include (owner, 2026-12-24), in the words of the page's paragraph and first FAQ. */
const NOT_INCLUDED = "LT panels, MCC panels, distribution boards, specialised switchgear and split AC are not included";
/** The dispatch location the owner confirmed (2026-12-24): the one place the page names. */
const DISPATCH_FROM = "Dispatched from Bengaluru or Tamil Nadu, depending on the order.";

/**
 * The trench is an option only (matched to the pictures): the Options row and the FAQ that offers it. The
 * Options row leads with the panels, switchgear and split AC, on quotation (owner, 2026-12-24).
 */
const OPTIONS_ROW =
  "On quotation: LT panels, MCC panels, distribution boards, specialised switchgear and split AC to your electrical requirements; covered floor cable trench, rear cable tray, battery rack bay, alternate louvred opening or a 30 × 10 ft configuration";
/**
 * The Door row (owner, later on 2026-12-24): the verified double outward-opening equipment door. The copy's
 * unconfirmed panic bar and external hasp are gone; specialised door hardware is quoted separately.
 */
const DOOR_ROW = "Outward-opening double equipment-entry door. Specialised door hardware can be quoted separately to suit your requirements.";
const TRENCH_FAQ = {
  q: "Can a cable trench be added?",
  a: "Yes. A covered floor trench can be reviewed with a raised chassis. We can also coordinate a floor opening with a trench in the customer’s plinth.",
};

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ElectricalControlRoomCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Electrical Control Room Cabin (POC-ECR-2010): a listing sold online", () => {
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

  it("is sold online at ₹3,50,460 and enters the Merchant feed at that price, in stock, with the standard cabin shipping", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice, inStock: c.inStock }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: true,
      basePrice: 297_000,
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
    expect(item.price).toBe("350460.00 INR");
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
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(TITLE);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    // Now the Product JSON-LD description (the Offer carries the price).
    expect(seo.description).toBe(
      "20 × 10 ft prefab electrical control room with double doors for panel entry, earthing studs and louvred ventilation. Panels and split AC are not included.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    // The page's meta description is built from the commerce record, like every product sold online.
    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    expect(meta.description).toContain("₹3,50,460 (incl. GST)");
    expect(meta.description).toContain(`Delivery ${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days.`);
    expect([...String(meta.description)].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(
      "This 20 × 10 ft panel-ready cabin gives LT panels, motor control centres (MCCs) and distribution boards a dedicated room. The layout brings the panel wall and equipment-entry doors together. The panels, specialised switchgear and split AC are not included in the price and can be supplied separately to suit your electrical requirements, on quotation.",
    );
  });

  it("targets electrical, switchgear, MCC and panel room terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead.
    expect(keywords.slice(0, 3)).toEqual(["electrical control room cabin", "mcc panel room cabin", "prefab switchgear room"]);
    expect(keywords).toHaveLength(10);
    for (const k of keywords) {
      expect({ k, ownTerm: /electrical|switchgear|\bmcc\b|panel room/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own: the broad cabin, office and container terms, the project control rooms of
      // the Construction Site Portable Office (id 15), and the new pages built alongside this one
      // (Weighbridge Operator Cabin 63, Portable Retail Showroom 65, Portable Salon Cabin 66).
      expect({
        k,
        otherTerm:
          /portable cabin|porta cabin|container|site office|project control|weigh\s?bridge|showroom|salon|parlou?r|beauty|laundry|linen|toilet|canteen|\btool\b|driver|dispatch|courtyard/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    // Title and H1 too.
    expect(`${seo.title} ${seo.h1}`).not.toMatch(/weigh\s?bridge|showroom|salon|parlou?r|beauty|container|site office/i);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /electrical control room|switchgear|mcc panel|panel room/i.test(text) }).toEqual({ id: p.id, hit: false });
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
      "Electrical control rooms for LT panels, motor control centres (MCCs) and distribution boards",
    );
  });

  it("states no certification, warranty or lifespan, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|IEC|IEEE|CEA|fire-rated|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // Sold online, the price is no longer ex-works from a named yard, and no fabrication period competes with
    // the shared dispatch window. The one place named is the dispatch location the owner confirmed
    // (2026-12-24), once, after the online buying terms.
    expect(ownSource.split(DISPATCH_FROM)).toHaveLength(2);
    expect(content).toContain("<p data-dispatch-from={SKU}>{DISPATCH_FROM}</p>");
    expect(content.indexOf("{ONLINE_CABIN_BUYING_TERMS}")).toBeLessThan(content.indexOf("{DISPATCH_FROM}"));
    expect(own.split(DISPATCH_FROM).join(" ")).not.toMatch(/Bengaluru|Bangalore|Tamil Nadu|ex-works|\byard\b|3–4 weeks|indicative fabrication/i);
  });
});

describe("Electrical Control Room Cabin: the price (sold online)", () => {
  it("shows ONE GST-inclusive price, ₹3,50,460, the figure the page showed while enquiry-only", () => {
    const c = getCommerce(ID)!;
    expect(c.basePrice).toBe(297_000);
    expect(sellPrice(c.basePrice)).toBe(350_460);
    expect(fixedPriceText(ID)).toBe("₹3,50,460");
  });

  it("states what the price covers, what it does not (owner, 2026-12-24) and what the electrical contractor supplies", () => {
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.price).toBe(
      `The price covers the panel-ready cabin, earthing studs, ventilation and listed fit-out. ${NOT_INCLUDED}; they can be supplied separately to suit your electrical requirements, on quotation. Field cabling, earth pits and the incoming supply are supplied by your electrical contractor. Plinth work is not part of the price.`,
    );
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.price).not.toMatch(/proposed|trench|ex-works|quoted separately/i);
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.dispatchFrom).toBe(DISPATCH_FROM);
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
    expect(content).toContain("{price");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice|quoteOnlyPackagePrice/i);
    // The buy path is the template's (ProductActions: Buy Now and Add to Cart), not a second one in the copy.
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["297_000", "297000", "3,50,460", "350460", "350_460", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "ElectricalControlRoomCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "64", sku: "POC-ECR-2010"')[0].split("ELECTRICAL CONTROL ROOM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "64",')[0].split("ELECTRICAL CONTROL ROOM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"64": {')[0].split("Electrical Control Room Cabin (id 64)")[1] ?? "",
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

describe("Electrical Control Room Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and price",
      "External size",
      "Gross footprint",
      "Layout and included fit-out",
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
    expect(ELECTRICAL_CONTROL_ROOM_SIZE).toEqual({ externalSize: "20 × 10 ft", grossFootprint: "200 sq ft" });
  });

  it("lays out the cabin as the pictures show it: panel wall, one double door with a window, aisle and one louvred vent", () => {
    expect(ELECTRICAL_CONTROL_ROOM_LAYOUT).toEqual([
      { lead: "Panel wall", text: "A window-free long wall for equipment." },
      {
        lead: "Equipment access",
        text: "An outward-opening double door gives access for moving panels into the room. A sliding window sits beside the door.",
      },
      {
        lead: "Operating aisle",
        text: "The final drawing confirms available clearance once panel depths, door swings and access needs are known.",
      },
      {
        lead: "Ventilation and cabin wiring",
        text: "One high-level louvred vent with a weather hood in the end wall. The cabin has its own lighting circuit, with LED lights, emergency lighting at the door and socket outlets.",
      },
    ]);
    // The copy's site-quote paragraph, now for layout changes and options; its fabrication period gave way to
    // the shared dispatch window (ONLINE_CABIN_BUYING_TERMS).
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.siteQuote).toBe(
      "For a different layout or options, send your panel schedule with the number of panels, their widths and depths, the cable-entry side and the delivery PIN code. We’ll confirm the cable entry, doors and operating aisle on the layout before fabrication.",
    );
  });

  it("matches the pictures: no second door, operator's area, aisle mat or exhaust fans, and the trench only as an option", () => {
    expect(spec("Options")).toBe(OPTIONS_ROW);
    expect(ELECTRICAL_CONTROL_ROOM_FAQS[3]).toEqual(TRENCH_FAQ);
    expect({
      floor: spec("Floor"),
      door: spec("Door"),
      window: spec("Window"),
      ventilation: spec("Ventilation"),
      fittings: spec("Fittings"),
    }).toEqual({
      floor: "Steel chassis, cement fibre board and vinyl finish",
      door: DOOR_ROW,
      window: "One sliding window beside the door",
      ventilation: "One high-level louvred vent with a weather hood in the end wall",
      fittings: "Extinguisher and first-aid brackets, electrical danger board and shock-treatment chart",
    });
    // Everything a buyer reads. (The meta keywords are search terms, not a description of the cabin.)
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      JSON.stringify({ bestFor: c.bestFor, note: c.note }),
      JSON.stringify(ELECTRICAL_CONTROL_ROOM_DELIVERY),
      getProductApplication(product.categorySlug, SLUG),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /operator|second door|single steel door|both doors|rubber mat|aisle mat|exhaust fan|two (low-level )?(louvred )?inlets|insect mesh|gland plate|logbook|\bdesk\b|\bchair\b|control display/i,
    );
    // The trench appears only where it is offered: the Options row and its FAQ.
    const withoutOffers = pageText.split(OPTIONS_ROW).join(" ").split(TRENCH_FAQ.q).join(" ").split("A covered floor trench can be reviewed").join(" ").split("a trench in the customer’s plinth").join(" ");
    expect(withoutOffers).not.toMatch(/trench/i);
  });

  it("has the copy's specification rows, matched to the pictures, with the size row first", () => {
    expect(product.specifications.map((s) => s.label)).toEqual([
      "External Dimensions",
      "Gross Footprint",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Door",
      "Window",
      "Ventilation",
      "Electrical",
      "Fittings",
      "Options",
    ]);
    expect(spec("External Dimensions")).toBe("20 × 10 ft");
    expect(spec("Gross Footprint")).toBe("200 sq ft");
    expect(spec("Height")).toBe("9 ft 6 in external, approximately 8 ft 6 in internal clear height");
    expect(spec("Structure")).toBe(
      "Mild-steel tubular frame with primer and enamel finish, with two earthing studs bonded to the chassis",
    );
    expect(spec("Electrical")).toBe(
      "FRLS copper wiring in conduit, MCB board, LED and emergency lighting, four 6 A sockets, one 16 A socket and an AC point",
    );
  });

  it("has the panels question first (owner, 2026-12-24), then the copy's five FAQs, matched to the pictures", () => {
    expect(ELECTRICAL_CONTROL_ROOM_FAQS).toEqual([
      {
        q: "Are the electrical panels included?",
        a: `No. The price is for the panel-ready cabin. ${NOT_INCLUDED}; they can be supplied separately to suit your electrical requirements, on quotation.`,
      },
      {
        q: "How many panels fit?",
        a: "The count depends on the panel widths and depths, access requirements and door swings. Send your panel schedule for a layout check.",
      },
      {
        q: "How is the operating aisle confirmed?",
        a: "Your electrical contractor should confirm the required working clearances for the selected equipment. We use those dimensions in the final drawing and can quote a larger configuration if the equipment needs more room.",
      },
      TRENCH_FAQ,
      {
        q: "Is air conditioning included?",
        a: "The base package includes a louvred vent and a pre-wired AC point. Split AC is available by quotation.",
      },
      {
        q: "Can the panels be fitted before dispatch?",
        a: "We can review factory fitting with your panel contractor. The quotation will confirm the mounting, cabling, transport and commissioning scope.",
      },
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<ElectricalControlRoomCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><ElectricalControlRoomCabinContent /></div>}`);
  });
});

describe("Electrical Control Room Cabin: what the price includes (owner, 2026-12-24)", () => {
  it("says the panels, switchgear and split AC are not in the price wherever a buyer or Google reads it", async () => {
    const seo = getProductSEO(ID, product.name);
    // The page: the introduction, the delivery paragraph, the first FAQ, the Options row and the gallery note.
    expect(product.description).toContain(
      "The panels, specialised switchgear and split AC are not included in the price and can be supplied separately to suit your electrical requirements, on quotation.",
    );
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.price).toContain(NOT_INCLUDED);
    expect(ELECTRICAL_CONTROL_ROOM_FAQS[0]).toEqual({
      q: "Are the electrical panels included?",
      a: `No. The price is for the panel-ready cabin. ${NOT_INCLUDED}; they can be supplied separately to suit your electrical requirements, on quotation.`,
    });
    expect(spec("Options")).toBe(OPTIONS_ROW);
    expect(getProductGalleryNote(SLUG)).toBe(NOTE);
    // The Product JSON-LD description.
    expect(seo.description.endsWith(" Panels and split AC are not included.")).toBe(true);
    // The feed: the description is the whole introduction (no sentence dropped), and the Options detail.
    const xml = await merchantFeedGET().text();
    const body = feedItemBody(xml, SKU);
    expect(body.match(/<g:description>([\s\S]*?)<\/g:description>/)?.[1]).toBe(product.description);
    expect(body.match(/<g:attribute_name>Options<\/g:attribute_name>\s*<g:attribute_value>([\s\S]*?)<\/g:attribute_value>/)?.[1]).toBe(
      OPTIONS_ROW,
    );
    // The one price is unchanged.
    expect(feedItem(xml, SKU).price).toBe("350460.00 INR");
  });

  it("names no door hardware but the double door, and quotes specialised door hardware separately (owner, later on 2026-12-24)", async () => {
    expect(spec("Door")).toBe(DOOR_ROW);
    const body = feedItemBody(await merchantFeedGET().text(), SKU);
    // The feed submits the row whole: as a product detail, and as one of its six highlights, within Google's
    // 150 characters so it is never cut.
    expect(body.match(/<g:attribute_name>Door<\/g:attribute_name>\s*<g:attribute_value>([\s\S]*?)<\/g:attribute_value>/)?.[1]).toBe(
      DOOR_ROW,
    );
    expect(body).toContain(`<g:product_highlight>Door: ${DOOR_ROW}</g:product_highlight>`);
    expect(`Door: ${DOOR_ROW}`.length).toBeLessThanOrEqual(150);
  });

  it("carries no panel count, no door hardware and none of the measurements production has not confirmed", async () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    const text = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify({ title: seo.title, h1: seo.h1, description: seo.description }),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note, feedTitle: c.feedTitle }),
      JSON.stringify({
        size: ELECTRICAL_CONTROL_ROOM_SIZE,
        layout: ELECTRICAL_CONTROL_ROOM_LAYOUT,
        delivery: ELECTRICAL_CONTROL_ROOM_DELIVERY,
        faqs: ELECTRICAL_CONTROL_ROOM_FAQS,
      }),
      getProductApplication(product.categorySlug, SLUG),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
      feedItemBody(await merchantFeedGET().text(), SKU).replace(/<g:shipping>[\s\S]*?<\/g:shipping>/g, ""),
    ].join(" ");
    // Every measurement left is the cabin's size, the height and panel thickness of the 20 × 10 ft cabins already
    // fed (the CCTV Monitoring Room and the Resort Reception cabin state the same), a socket rating or the
    // 30 × 10 ft option.
    const MEASURE = /\d+(?:\s?×\s?\d+)?\s?(?:sq ft|mm|ft|in|A)\b/g;
    const allowed = new Set(["20 × 10 ft", "200 sq ft", "9 ft", "6 in", "8 ft", "50 mm", "6 A", "16 A", "30 × 10 ft"]);
    expect([...new Set(text.match(MEASURE) ?? [])].filter((m) => !allowed.has(m))).toEqual([]);
    // No panel count or width, aisle width, door size, trench depth or stud size, and no door hardware.
    expect(text).not.toMatch(/five to six|initial layout estimate|800 mm|6 ft clear|5 × 7|18 in\b|\bM1\d\b|panic|\bhasp\b|final hardware/i);
  });
});

describe("Electrical Control Room Cabin: images", () => {
  it("shows the owner's five views in the owner's order, whole (they are 16:9 and 2:1)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unmirrored interior, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNMIRRORED_INTERIOR);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNMIRRORED_INTERIOR)));
    expect(served.droppedSha256).toBe("cf78c8b51d383e89150120dbcb2146604f08cbc31fb69235848cdb8fc12cf2ba");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("no longer shows the unedited front three-quarter view, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNEDITED_MAIN);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(UNEDITED_MAIN);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNEDITED_MAIN)));
    expect(served.droppedSha256).toBe("177f0a84860c5d3992dda24d2a169969c59998b3d246813cdb37e2c5bcb7a8de");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the interior mirrored, the front three-quarter view as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    // The interior is the owner's view mirrored (2026-12-22): the exterior views put the double door, the
    // window and the louvre-and-AC end wall the other way round. It was encoded once from the owner's original
    // at the same size (1672 × 941).
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-front.webp": "4b4d6a65812cffb0e3fa5e588b0de408e50d176c4d353712e3cae86d08e796ad",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-interior-v2.webp": "a129da71a0cd82e2f0f54130352aa15815938456c0ea34761fcd80d2f012d099",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-rear.webp": "374c22c8b457c6f1e1cff30c4b180093205ea736075a99ea6d9d77c95e6002c8",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-roof.webp": "7d63b8f7970ca6c98d59ee6230cc450beaa4720d3a505f997e8fcff9072ac02a",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter-v2.webp": "629e836eb68afcfa3afa65bbc11a96785e34cb3fd8095f4737fc0b8b0a038e45",
    };
    expect(Object.keys(DROPPED_SHA256).sort()).toEqual([...GALLERY].sort());
    for (const src of GALLERY) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      expect({ src, webp: buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: DROPPED_SHA256[src] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    }
  });

  it("uses alt text that matches each image, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's own exterior alt, word for word.
      "20 × 10 ft electrical control room cabin with double equipment-entry doors",
      // The copy's panel-wall alt without the trench covers and aisle mat the picture does not show.
      "Interior panel wall with a row of electrical panels opposite the double equipment-entry doors",
      "Front of the electrical control room cabin with double equipment-entry doors and a sliding window",
      "Window-free back wall of the electrical control room cabin",
      "Roof of the 20 × 10 ft electrical control room cabin seen from above",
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
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Electrical Control Room Cabin: the portable cabin range card", () => {
  it("joins Office & Site with its online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: 350_460,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
