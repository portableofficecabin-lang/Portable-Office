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
  MAINTENANCE_WORKSHOP_APPLICATIONS,
  MAINTENANCE_WORKSHOP_FAQS,
  MAINTENANCE_WORKSHOP_INCLUDED,
  MAINTENANCE_WORKSHOP_INTRO,
  MAINTENANCE_WORKSHOP_LAYOUT,
  MAINTENANCE_WORKSHOP_LAYOUT_NOTE,
  MAINTENANCE_WORKSHOP_OPTIONAL,
  MAINTENANCE_WORKSHOP_PROSE_NAME,
  MAINTENANCE_WORKSHOP_STEPS,
  MAINTENANCE_WORKSHOP_TOOL_STORAGE_ID,
} from "@/components/products/PortableMaintenanceWorkshopContent";

/**
 * Portable Maintenance Workshop, 40 × 12 ft, Double Doors (id 69, POC-PMW-4012): the owner's page copy and
 * images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's registration table and publication instructions: id 69, SKU POC-PMW-4012, URL
 *     /products/portable-maintenance-workshop, Office & Site, enquiry-only with "Request a Quote", never in
 *     the Merchant feed, ONE GST-inclusive price (₹7,65,820), no Buy Now or Add to Cart, freight confirmed
 *     with the transporter per route, the primary keyword "portable maintenance workshop", no tool-store,
 *     tool-crib, issue-counter, container or site-office targets, and a link to the Tool Crib & Issue
 *     Counter Container for smaller tool storage;
 *   - owner, 2026-12-19, "Match pictures: double doors": the pictures show hinged double steel doors with
 *     a chequer-plate ramp, not the copy's 10 ft roller shutter, so the name, H1, meta title and
 *     description say "Double Doors", and the roller shutter is an option;
 *   - owner, 2026-12-19, "Match the pictures": an open-shelved spare parts bay (a mesh enclosure is an
 *     option), two sliding windows with security grilles and hardwood-top benches on steel frames; the
 *     copy's other fittings stay as listed;
 *   - owner, 2026-12-19, "All 4: order 2, 4, 3, 1": front three-quarter, interior, front, back;
 *   - owner, 2026-12-19, "Add one note": one gallery note naming what the views show that the standard
 *     price does not include.
 * Only the GST-inclusive price is published: the tax breakdown and the price comparison stay off the page.
 */

const ID = "69";
const SKU = "POC-PMW-4012";
const SLUG = "portable-maintenance-workshop";
const NAME = "Portable Maintenance Workshop, 40 × 12 ft, Double Doors";

/** The order the owner chose: front three-quarter, interior, front straight on, back. */
const GALLERY = [
  "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-three-quarter.webp",
  "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-interior.webp",
  "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-front.webp",
  "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-rear.webp",
];

/** The owner's dropped files, byte for byte (cabin (2), (4), (3) and (1)). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256 = [
  "933942d9cce2089c15c7aeaad7aef57894223e17e95f9402df9f6eabdb62e069",
  "6e49ac4e73ee7777a245122005fb292e743d27faa4c3c82956ce575a8c800fb6",
  "148f434690ac0fca491fbe9434380ce702670790f72abdcba5af11d3a82cab89",
  "9e39cff2e39b185b17fa24abd727dd5f5c04c7982847a7d83d3d61b9762e26ca",
];

const DESCRIPTION =
  "A purpose-built, prefabricated maintenance workshop designed for industrial facilities, construction projects, mining operations and infrastructure sites. This 480 sq ft workshop provides a dedicated enclosed workspace for equipment servicing, mechanical repairs and routine maintenance. Wide double steel doors with a chequer-plate ramp allow suitable machinery and components to be brought inside, while two heavy-duty workbenches with vices provide organised working areas for maintenance personnel.";

/** What the pictures do not show and the owner moved to options (owner, 2026-12-19: "Match the pictures"). */
const NOT_STANDARD = /roller shutter|shutter bay|mesh[- ]enclos|high-level window|steel-top/i;

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableMaintenanceWorkshopContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Portable Maintenance Workshop (POC-PMW-4012): an enquiry-only listing", () => {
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
    // Appended after the Prefab Farm Stay Cottage (id 59), so every existing product keeps its position.
    // Relative, not "last": other new pages (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === "59")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "59"));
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

  it("uses the owner's H1, meta title and meta description, matched to the pictures, and the introduction as its description", () => {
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
      "A 40 × 12 ft portable maintenance workshop with double doors and a ramp, two workbenches with vices, a parts bay and a supervisor’s desk. ₹7,65,820 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(DESCRIPTION);
  });

  it("targets workshop terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's primary keyword leads, then its secondary keywords in order (less the roller-shutter one).
    expect(keywords).toEqual([
      "portable maintenance workshop",
      "prefab maintenance workshop",
      "portable workshop cabin",
      "portable workshop container",
      "site maintenance workshop",
      "mobile maintenance workshop",
      "40 x 12 ft workshop",
      "prefab repair workshop",
      "plant maintenance workshop cabin",
      "industrial portable workshop",
    ]);
    // Terms other pages own: the copy's avoid list, and the ids 63–68 and 70 claimed on other branches on
    // 2026-12-19 (weighbridge, electrical control room, retail showroom, salon, first aid, CCTV monitoring,
    // ticket counter).
    const OTHER =
      /tool store|tool crib|issue counter|storage container|shipping container|cargo container|site office|container office|weigh\s?bridge|control room|switchgear|showroom|salon|parlou?r|beauty|first[- ]aid|medical room|cctv|monitoring room|camera monitoring|ticket (counter|booth|cabin)|billing counter|parking ticket/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /workshop/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""}`).not.toMatch(OTHER);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /maintenance workshop|portable workshop/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("40 × 12 ft (480 sq ft)");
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
      "Equipment servicing, mechanical repairs and routine maintenance at industrial facilities, construction projects, mining operations and infrastructure sites",
    );
  });

  it("states no certification, warranty or lifespan, names no other business or place, and claims no free transport", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are upper case; case-sensitive, so "period is 5–6 weeks" is not read as an IS code.
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|comparison/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|nationwide/i);
    expect(own).not.toMatch(/Bengaluru|Bangalore|Hosur/);
  });
});

describe("Portable Maintenance Workshop: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹7,65,820", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(649_000);
    expect(sellPrice(price.basePrice)).toBe(765_820);
    expect(packagePriceInclGst(price)).toBe("₹7,65,820");
    expect(packagePriceLine(price)).toBe("Base price · ₹7,65,820 including 18% GST");
  });

  it("states what the price covers and what is not included, in the copy's words", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted workshop in the base configuration listed on this page. Machine tools, compressor, chain block and additional optional equipment are quoted separately.",
    );
    expect(price.quotedSeparately).toBe(
      "Transportation, crane unloading, placement and foundation work are not included. Freight charges are confirmed with the transporter according to the delivery location and approved transport route before order confirmation.",
    );
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the workshop is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the price section with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    // The price section repeats the price record's own sentences, never a typed copy of them.
    expect(content).toContain("<p>{price.covers}</p>");
    expect(content).toContain("<p>{price.quotedSeparately}</p>");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|Buy Now|Add to Cart/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown and price comparison).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["649_000", "649000", "7,65,820", "765820", "765_820", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableMaintenanceWorkshopContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce, price and caption files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      galleryNote: getProductGalleryNote(SLUG) ?? "",
      alts: GALLERY.map((src) => getImageAltText(src) ?? "").join(" "),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PMW-4012": {')[0].split("Portable Maintenance Workshop (id 69)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "69", sku: "POC-PMW-4012"')[0].split("PORTABLE MAINTENANCE WORKSHOP")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "69",')[0].split("PORTABLE MAINTENANCE WORKSHOP")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"69": {')[0].split("Portable Maintenance Workshop (id 69)")[1] ?? "",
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

describe("Portable Maintenance Workshop: matched to the pictures", () => {
  const seo = getProductSEO(ID, product.name);
  const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

  it("has double steel doors with a ramp as standard, and the roller shutter only as an option", () => {
    expect(spec("Main Entrance")).toBe(
      "Wide hinged double steel doors with a chequer-plate access ramp; opening width confirmed in the approved layout",
    );
    expect(product.specifications.some((s) => /shutter/i.test(`${s.label} ${s.value}`))).toBe(false);
    expect(product.features[1]).toBe("Wide hinged double steel doors with a chequer-plate access ramp");
    expect(MAINTENANCE_WORKSHOP_INCLUDED[1]).toBe("Wide double steel doors with a chequer-plate access ramp");
    expect(MAINTENANCE_WORKSHOP_LAYOUT[0].section).toBe("Double-door equipment bay");
    expect(MAINTENANCE_WORKSHOP_OPTIONAL[0]).toBe(
      "10 ft-wide galvanised roller shutter in place of the double doors, manually or electrically operated",
    );
    expect(MAINTENANCE_WORKSHOP_STEPS[3].text).toBe(
      "Inspect the structure, electrical installation, door operation and specified fittings before dispatch.",
    );
    expect(MAINTENANCE_WORKSHOP_FAQS[0].a).toBe(
      "The standard configuration has wide hinged double steel doors with a chequer-plate ramp for bringing suitable machinery and components inside. For small vehicles, a 10 ft-wide roller shutter can be fitted in place of the doors as an option; entry remains subject to the vehicle’s dimensions, weight and required clearances. A larger 40 × 14 ft version with a 12 ft shutter can also be discussed.",
    );
  });

  it("has an open-shelved parts bay, sliding windows with grilles and hardwood-top benches; the mesh enclosure is an option", () => {
    expect(spec("Spare Parts Store")).toBe("8 × 12 ft bay with heavy-duty open shelving");
    expect(spec("Windows")).toBe("Two sliding windows with security grilles");
    expect(spec("Workbenches")).toBe("2 nos., each 8 ft long and 34 in high, with hardwood tops on steel frames");
    expect(MAINTENANCE_WORKSHOP_OPTIONAL).toContain("Mesh enclosure for the spare parts bay");
    expect(MAINTENANCE_WORKSHOP_INTRO).toBe(
      "The workshop includes a spare parts bay with heavy-duty open shelving, a supervisor’s workstation, industrial flooring, electrical provisions, compressed air pipework and a designated welding area, subject to the approved technical design.",
    );
  });

  it("says nothing the pictures contradict, except where the copy offers it as an option", () => {
    // Everything a buyer reads as the standard workshop (and the alts) drops the shutter, the mesh-enclosed
    // store, the high-level windows and the steel-top benches; only the options list and the vehicle FAQ
    // may name the roller shutter or the mesh enclosure.
    const standardText = [
      MAINTENANCE_WORKSHOP_INTRO,
      JSON.stringify(MAINTENANCE_WORKSHOP_LAYOUT),
      JSON.stringify(MAINTENANCE_WORKSHOP_INCLUDED),
      JSON.stringify(MAINTENANCE_WORKSHOP_STEPS),
      JSON.stringify(MAINTENANCE_WORKSHOP_FAQS.slice(1)),
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description} ${seo.keywords}`,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(standardText).not.toMatch(NOT_STANDARD);
    // The options that carry them say "in place of the double doors" / "for the spare parts bay".
    expect(MAINTENANCE_WORKSHOP_OPTIONAL.filter((o) => NOT_STANDARD.test(o))).toEqual([
      "10 ft-wide galvanised roller shutter in place of the double doors, manually or electrically operated",
      "Mesh enclosure for the spare parts bay",
    ]);
  });
});

describe("Portable Maintenance Workshop: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "About the Portable Maintenance Workshop",
      "Workshop layout – 480 sq ft",
      "Optional customisation",
      "Price and inclusions",
      "Included in the base configuration",
      "Request a Quote",
      "Applications",
      "Manufacturing and delivery process",
      "Frequently asked questions",
      "For smaller, dedicated tool storage",
    ];
    let at = -1;
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    expect(ownSource).not.toMatch(/Request a Site Quote/);
  });

  it("has the copy's layout table, options, inclusions, applications, steps and seven FAQs", () => {
    expect(MAINTENANCE_WORKSHOP_LAYOUT.map((r) => [r.section, r.size])).toEqual([
      ["Double-door equipment bay", "Approx. 12 × 12 ft"],
      ["Workbench area", "Approx. 20 ft along the wall"],
      ["Spare parts bay", "Approx. 8 × 12 ft"],
      ["Supervisor’s area", "Approx. 6 × 12 ft"],
      ["Welding corner", "Within the equipment bay"],
      ["Access and ventilation", "As per approved layout"],
    ]);
    expect(MAINTENANCE_WORKSHOP_LAYOUT_NOTE).toBe("Final internal dimensions and circulation areas will be confirmed in the approved layout.");
    expect(MAINTENANCE_WORKSHOP_OPTIONAL).toHaveLength(12);
    expect(MAINTENANCE_WORKSHOP_INCLUDED).toHaveLength(9);
    expect(MAINTENANCE_WORKSHOP_APPLICATIONS).toHaveLength(10);
    expect(MAINTENANCE_WORKSHOP_STEPS.map((s) => s.lead)).toEqual([
      "Requirement discussion",
      "Layout approval",
      "Manufacturing",
      "Quality inspection",
      "Transportation",
      "Installation",
    ]);
    expect(MAINTENANCE_WORKSHOP_STEPS[2].text).toContain("5–6 weeks, subject to scope");
    expect(MAINTENANCE_WORKSHOP_FAQS.map((f) => f.q)).toEqual([
      "Can a vehicle enter the workshop?",
      "What is the floor load capacity?",
      "Can the lifting beam capacity be increased?",
      "Can welding be carried out inside the workshop?",
      "Are machinery and tools included?",
      "Can the workshop be relocated?",
      "Is transportation included in the price?",
    ]);
    // The copy's specification table is the page's Specifications table (27 rows, matched to the pictures),
    // and its 14 key features are the page's Key Features.
    expect(product.specifications).toHaveLength(27);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "40 × 12 ft" });
    expect(product.specifications[1]).toEqual({ label: "Floor Area", value: "480 sq ft" });
    expect(product.features).toHaveLength(14);
  });

  it("keeps the copy's qualified (unverified) ratings qualified", () => {
    expect(spec("Proposed Floor Loading")).toBe("500 kg/m² UDL, subject to structural verification");
    expect(spec("Lifting Beam")).toBe("Proposed 1-ton rated runway beam, subject to engineering and load testing");
    // The feature line names the rated beam, not a chain block: the FAQ and the price note make the chain
    // block optional equipment (2026-12-22).
    expect(product.features).toContain("Proposed 1-ton rated runway beam; the chain block is optional");
    expect(product.features.join(" ")).not.toMatch(/chain-block runway beam/i);
  });

  it("links the Tool Crib & Issue Counter Container for smaller tool storage, under its current name", () => {
    expect(MAINTENANCE_WORKSHOP_TOOL_STORAGE_ID).toBe("54");
    const toolStorage = getProductById("54")!;
    expect(toolStorage).toBeDefined();
    expect(getProductDetailPath(toolStorage)).toBe("/products/tool-crib-issue-counter-container");
    expect(MAINTENANCE_WORKSHOP_PROSE_NAME("Tool Crib & Issue Counter Container")).toBe("Tool Crib & Issue Counter Container");
    expect(MAINTENANCE_WORKSHOP_PROSE_NAME("Weighbridge Operator Cabin, 10 × 8 ft")).toBe("Weighbridge Operator Cabin");
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableMaintenanceWorkshopContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableMaintenanceWorkshopContent /></div>}`);
  });

  function spec(label: string) {
    return product.specifications.find((s) => s.label === label)?.value;
  }
});

describe("Portable Maintenance Workshop: images", () => {
  it("shows the owner's four views in the order the owner chose, whole", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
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
      "40 × 12 ft portable maintenance workshop with double steel doors open onto a chequer-plate ramp in an industrial yard",
      "Portable maintenance workshop interior with workbenches and vices, a wall tool board, open parts shelving and chequer-plate flooring",
      "Front of the portable maintenance workshop with open double doors and a ramp, two sliding windows with grilles and a personnel door",
      "Plain back wall of the 40 × 12 ft portable maintenance workshop in an industrial yard",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation|generated/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the one included-items note the owner chose, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The hand tools, tool boxes, tool trolley and spare parts shown are not part of the standard workshop price.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Maintenance Workshop: the portable cabin range card", () => {
  it("joins Office & Site with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "40 × 12 ft (480 sq ft)",
      construction: "Heavy-duty MS steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
