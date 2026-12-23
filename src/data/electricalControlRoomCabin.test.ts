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
 *     of the standard price.
 * Only the GST-inclusive price is published: the tax breakdown and the competitor benchmark stay internal.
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

/** The trench is an option only (matched to the pictures): the Options row and the FAQ that offers it. */
const OPTIONS_ROW =
  "Split AC, covered floor cable trench, rear cable tray, battery rack bay, alternate louvred opening or a 30 × 10 ft configuration";
const TRENCH_FAQ = {
  q: "Can a cable trench be added?",
  a: "Yes. A covered floor trench of up to 18 in deep can be reviewed with a raised chassis. We can also coordinate a floor opening with a trench in the customer’s plinth.",
};

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ElectricalControlRoomCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Electrical Control Room Cabin (POC-ECR-2010): an enquiry-only listing", () => {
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
      "20 × 10 ft prefab electrical control room with double doors for panel entry, earthing studs and louvred ventilation. ₹3,50,460 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(
      "This 20 × 10 ft panel-ready cabin gives LT panels, motor control centres (MCCs) and distribution boards a dedicated room. The layout brings the panel wall and equipment-entry doors together.",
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

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("20 × 10 ft (200 sq ft)");
    expect(c.material).toBe("Mild-steel frame with 50 mm PUF sandwich panels");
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
      "Electrical control rooms for LT panels, motor control centres (MCCs) and distribution boards",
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
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|IEC|IEEE|CEA|fire-rated|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The one place named is the owner's own yard, in the price record and the delivery paragraph, as written.
    expect([...new Set(own.match(/Bengaluru|Bangalore/g))]).toEqual(["Bangalore"]);
  });
});

describe("Electrical Control Room Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹3,50,460", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(297_000);
    expect(sellPrice(price.basePrice)).toBe(350_460);
    expect(packagePriceInclGst(price)).toBe("₹3,50,460");
    expect(packagePriceLine(price)).toBe("Base price · ₹3,50,460 including 18% GST");
  });

  it("states what the price covers and what others supply or is quoted separately, in the copy's words", () => {
    expect(price.covers).toBe(
      "The displayed base price covers the cabin, earthing studs, ventilation and listed fit-out ex-works from our Bangalore yard.",
    );
    expect(price.quotedSeparately).toBe(
      "Switchgear, field cabling, earth pits and the incoming supply are supplied by your electrical contractor. Transport, crane placement and plinth work are quoted separately.",
    );
    // The price box and the delivery paragraph say the same thing.
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.price).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(JSON.stringify(price)).not.toMatch(/proposed|trench/i);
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
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-ECR-2010"')[0].split("Electrical Control Room Cabin (id 64)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "64", sku: "POC-ECR-2010"')[0].split("ELECTRICAL CONTROL ROOM CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "64",')[0].split("ELECTRICAL CONTROL ROOM CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"64": {')[0].split("Electrical Control Room Cabin (id 64)")[1] ?? "",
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

describe("Electrical Control Room Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and base price",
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
        text: "An outward-opening 5 × 7 ft double door gives access for moving panels into the room. A sliding window sits beside the door.",
      },
      {
        lead: "Operating aisle",
        text: "The proposed layout allows for a 6 ft clear aisle. The final drawing confirms available clearance once panel depths, door swings and access needs are known.",
      },
      {
        lead: "Ventilation and cabin wiring",
        text: "One high-level louvred vent with a weather hood in the end wall. The cabin has its own lighting circuit, with LED lights, emergency lighting at the door and socket outlets.",
      },
    ]);
    expect(ELECTRICAL_CONTROL_ROOM_DELIVERY.siteQuote).toBe(
      "Send your panel schedule with the number of panels, their widths and depths, the cable-entry side and the delivery PIN code. We’ll confirm the cable entry, doors and operating aisle on the layout before fabrication. The indicative fabrication period is 3–4 weeks, subject to the agreed specification and production schedule.",
    );
  });

  it("matches the pictures: no second door, operator's area, aisle mat or exhaust fans, and the trench only as an option", () => {
    expect(spec("Options")).toBe(OPTIONS_ROW);
    expect(ELECTRICAL_CONTROL_ROOM_FAQS[2]).toEqual(TRENCH_FAQ);
    expect({
      floor: spec("Floor"),
      door: spec("Door"),
      window: spec("Window"),
      ventilation: spec("Ventilation"),
      fittings: spec("Fittings"),
    }).toEqual({
      floor: "Steel chassis, cement fibre board and vinyl finish",
      door: "Outward-opening 5 × 7 ft double equipment-entry door with panic bar and external hasp. Final hardware follows the agreed access and exit layout.",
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
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductApplication(product.categorySlug, SLUG),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /operator|second door|single steel door|both doors|rubber mat|aisle mat|exhaust fan|two (low-level )?(louvred )?inlets|insect mesh|gland plate|logbook|\bdesk\b|\bchair\b|control display/i,
    );
    // The trench appears only where it is offered: the Options row and its FAQ.
    const withoutOffers = pageText.split(OPTIONS_ROW).join(" ").split(TRENCH_FAQ.q).join(" ").split("A covered floor trench of up to ").join(" ").split("a trench in the customer’s plinth").join(" ");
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
      "Mild-steel tubular frame with primer and enamel finish, with two M12 earthing studs bonded to the chassis",
    );
    expect(spec("Electrical")).toBe(
      "FRLS copper wiring in conduit, MCB board, LED and emergency lighting, four 6 A sockets, one 16 A socket and an AC point",
    );
  });

  it("has the copy's five FAQs, matched to the pictures", () => {
    expect(ELECTRICAL_CONTROL_ROOM_FAQS).toEqual([
      {
        q: "How many panels fit?",
        a: "Five to six 800 mm-wide panels are an initial layout estimate. The final count depends on panel depth, access requirements and door swings.",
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
  it("joins Office & Site with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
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
