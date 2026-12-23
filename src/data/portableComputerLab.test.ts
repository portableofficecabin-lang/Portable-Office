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
  COMPUTER_LAB_FAQS,
  COMPUTER_LAB_LAYOUT,
  COMPUTER_LAB_OPTIONS,
  COMPUTER_LAB_SITE_QUOTE,
  COMPUTER_LAB_SIZE_ROWS,
} from "@/components/products/PortableComputerLabContent";

/**
 * Portable Computer Lab, 40 × 12 ft, 20 Workstations (id 74, POC-PCL-4012): the owner's page copy and
 * images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: suggested id 74 and SKU POC-PCL-4012, ONE customer-facing price
 *     (₹7,72,900 including GST), "Request a Site Quote", the enquiry-only listing kept out of the Merchant
 *     feed, no visible gallery labels, and the focus terms portable computer lab, prefab computer lab,
 *     portable IT lab and 20-workstation computer lab;
 *   - owner, 2026-12-19, "Match the pictures": four sliding windows with security grilles in the front
 *     long wall only (not high-level windows with mesh over both runs), one 3 ft steel entrance door with
 *     a vision panel, a door closer and steel steps (a second door is an option), a panelled ceiling with
 *     LED batten lights (not a grid false ceiling with LED panels), light wood-grain walls, and keyboards
 *     on the counter (keyboard shelves are an option); the teacher's station, whiteboard, rack and UPS
 *     bay, trunking and specifications stay as written; one note says the computers, chairs, cupboard and
 *     AC units shown are not in the price;
 *   - owner, 2026-12-19, "Approve, show ₹7,72,900": display only, never cart, JSON-LD offer or feed;
 *   - owner, 2026-12-19, "All 4: order 2, 4, 1, 3": front three-quarter, interior, front, back;
 *   - owner, 2026-12-19, "Office & Site": the copy's "Institutional" group does not exist.
 * Only the GST-inclusive price is published: the tax breakdown and the price benchmark stay off the page.
 */

const ID = "74";
const SKU = "POC-PCL-4012";
const SLUG = "portable-computer-lab";
const NAME = "Portable Computer Lab, 40 × 12 ft, 20 Workstations";

/** The order the owner chose: front three-quarter (the cleaned -v2 copy since 2026-12-23), interior, front straight on, back. */
const GALLERY = [
  "/images/products/portable-computer-lab/portable-computer-lab-front-corner-v2.webp",
  "/images/products/portable-computer-lab/portable-computer-lab-interior-v2.webp",
  "/images/products/portable-computer-lab/portable-computer-lab-front.webp",
  "/images/products/portable-computer-lab/portable-computer-lab-rear.webp",
];

/** The owner's dropped files, byte for byte (cabin (2), (1) and (3)), and in second place the owner's interior (4)
 *  mirrored (2026-12-22): the exterior views put the door at the end of the window wall, hinged on the end-wall
 *  side, and the interior showed that wall on the other side. The mirrored file was encoded once from the
 *  owner's original at the same size (2172 × 724). The served copies keep their VP8 picture data and add only
 *  the IPTC AI source type (src/test/webpAiSource.ts). In first place since 2026-12-23 is the cleaned front
 *  three-quarter view, re-encoded once at the same size from the owner's original (2); the unedited file stays
 *  in place, unreferenced. */
const GALLERY_SHA256 = [
  "cd50b62c117f70f5c6510c386098b963e12b816da66b355a6171c33e6b4fd7aa",
  "b8f1984183a6bc98a23f8ea535117fc2d0d55dd113d9657e55096961972f89a8",
  "e4f7879d9ff0702885753056028c8fe3608fd884b9f03d770570ef87debc19b5",
  "b2cddcefcda3466408ade04ddcd5706f67f59a5518f4e5eed5b60f5d84d3bc2c",
];

const DESCRIPTION =
  "This 40 × 12 ft portable computer lab gives schools, colleges and skill centres a fitted space for 20 workstations. Desks run along both long walls, leaving a central aisle for the teacher to reach each student. Separate power and data trunking keeps cables off the floor, and a dedicated bay beside the teacher’s station provides space for network equipment and a UPS.";

/** What the pictures do not show and the owner dropped or moved to options (owner, 2026-12-19: "Match the pictures"). */
const NOT_STANDARD =
  /high-level|\bmesh\b|false ceiling|grid ceiling|LED panel|keyboard shel|second (3 ft )?door|two doors|door at (each|the far) end|each end|teacher’s end|teacher's end/i;

/** Terms this page owns: no other product page may target them (no keyword cannibalisation). */
const OWN_TERMS = /computer lab|\bit lab\b|workstation lab/i;

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableComputerLabContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Portable Computer Lab (POC-PCL-4012): an enquiry-only listing", () => {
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

  it("uses the owner's H1, meta title and meta description, and the introduction as its description", () => {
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
      "40 × 12 ft portable computer lab with 20 desks, power and data points, a UPS bay and a teacher’s station. ₹7,72,900 incl. GST. Request a site quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(DESCRIPTION);
  });

  it("targets computer-lab terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's four focus terms lead, in order.
    expect(keywords.slice(0, 4)).toEqual([
      "portable computer lab",
      "prefab computer lab",
      "portable IT lab",
      "20-workstation computer lab",
    ]);
    // Terms other pages own, including those claimed on other branches on 2026-12-19: the classroom (73),
    // the school library (75), the training room cabin (55), the maintenance workshop (69), the ticket
    // counter (70), the mobile repair shop (71) and the bakery outlet (72).
    const OTHER =
      /classroom|modular school|\blibrar(y|ies)\b|reading room|training room|induction|maintenance workshop|portable workshop|ticket (counter|booth|cabin)|billing counter|\b(mobile|phone|electronics) (phone )?repair\b|bakery|bakeries|site office|container office|shipping container|showroom|salon|first[- ]aid|cctv|monitoring room|control room|weigh\s?bridge/i;
    for (const k of keywords) {
      expect({ k, ownTerm: OWN_TERMS.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""}`).not.toMatch(OTHER);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: OWN_TERMS.test(text) }).toEqual({ id: p.id, hit: false });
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
      "Fitted computer labs with 20 workstations for schools, colleges and skill centres",
    );
  });

  it("states no certification, warranty or lifespan, names no other business, and claims no free transport", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are upper case; case-sensitive, so "UPS" or "RJ45" is not read as one.
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|comparison/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|nationwide/i);
    // The one place named is the ex-works yard, in the copy's price sentence only.
    expect(own.match(/Bengaluru|Bangalore|Hosur/g)).toEqual(["Bangalore"]);
    expect(quoteOnlyPackagePrice(SKU, false)!.covers).toContain("ex-works from our Bangalore yard");
  });
});

describe("Portable Computer Lab: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹7,72,900", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(655_000);
    expect(sellPrice(price.basePrice)).toBe(772_900);
    expect(packagePriceInclGst(price)).toBe("₹7,72,900");
    expect(packagePriceLine(price)).toBe("Base price · ₹7,72,900 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words (with the pictured ceiling)", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted lab ex-works from our Bangalore yard, including workstation counters, trunking, sockets, network points, the rack and UPS provisions, the teacher’s station, panelled ceiling and lighting. Computers, active network equipment, UPS, projector and AC units are customer-supplied or quoted separately.",
    );
    expect(price.quotedSeparately).toBe(
      "Freight, crane placement and plinth work are quoted for your location. We confirm transport and site access for the 40 ft-long, 12 ft-wide unit with the transporter before accepting the order.",
    );
    expect(JSON.stringify(price)).not.toMatch(/proposed|false ceiling/i);
  });

  it("is shown only while the lab is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    // The delivery section repeats the price record's own sentences, never a typed copy of them.
    expect(content).toContain("<p>{price.covers}</p>");
    expect(content).toContain("<p>{price.quotedSeparately}</p>");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|Buy Now|Add to Cart/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown and price benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["655_000", "655000", "7,72,900", "772900", "772_900", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableComputerLabContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce, price and caption files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      galleryNote: getProductGalleryNote(SLUG) ?? "",
      alts: GALLERY.map((src) => getImageAltText(src) ?? "").join(" "),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PCL-4012": {')[0].split("Portable Computer Lab (id 74)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "74", sku: "POC-PCL-4012"')[0].split("PORTABLE COMPUTER LAB")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "74",')[0].split("PORTABLE COMPUTER LAB")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"74": {')[0].split("Portable Computer Lab (id 74)")[1] ?? "",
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

describe("Portable Computer Lab: matched to the pictures", () => {
  const seo = getProductSEO(ID, product.name);

  it("has one steel entrance door and four grilled sliding windows in the front wall as standard", () => {
    expect(spec("Entrance")).toBe("One 3 ft steel door with a vision panel and door closer, with steel steps");
    expect(spec("Windows")).toBe("Four sliding windows with security grilles along the front long wall; the back long wall is solid");
    expect(COMPUTER_LAB_LAYOUT[4]).toEqual({
      lead: "Door and windows",
      text: "A 3 ft steel entrance door with a vision panel and a door closer, reached by steel steps. Four sliding windows with security grilles along the front long wall bring daylight in over one workstation run; the back long wall is solid.",
    });
    expect(product.features).toContain("Four sliding windows with security grilles");
    expect(product.features).toContain("Steel entrance door with a vision panel, door closer and steel steps");
  });

  it("has the pictured panelled ceiling, LED batten lights and wood-grain finish, and no keyboard shelf as standard", () => {
    expect(spec("Walls and Roof")).toBe(
      "50 mm PUF-insulated sandwich panels with a light wood-grain interior finish and a white panelled ceiling",
    );
    expect(spec("Height")).toBe(
      "10 ft external, approximately 9 ft internal before the panelled ceiling, with a finished ceiling height of approximately 8 ft 6 in",
    );
    expect(spec("Electrical")).toBe(
      "Distribution board, four RCD-protected student circuits, LED batten lighting and provision for two 2-ton split AC units",
    );
    expect(COMPUTER_LAB_LAYOUT[0].text).toBe(
      "Ten positions along each long wall, with approximately 2 × 2 ft of desk space per position. Each has a CPU bay, one socket pair and one RJ45 point. The continuous counters are 29 in high.",
    );
  });

  it("keeps the copy's teacher's station, rack and UPS bay, trunking and circuits as written", () => {
    expect(spec("Teacher’s Station")).toBe(
      "Desk with space for a monitor, a whiteboard, a projector power point and master switches for the student socket circuits",
    );
    expect(spec("Network and UPS Bay")).toBe(
      "Provision for a wall-mounted 9U rack and a shelf for the proposed 10 kVA UPS, with a dedicated 32 A feed",
    );
    expect(spec("Cable Management")).toBe(
      "Separate power and data compartments in the wall trunking, with 20 socket pairs and 20 RJ45 points routed to the rack bay",
    );
    expect(COMPUTER_LAB_LAYOUT[3].text).toBe(
      "Provision for a wall-mounted 9U rack and a shelf for the proposed 10 kVA UPS, with a dedicated 32 A feed. Confirm equipment dimensions, weight and electrical requirements before fabrication.",
    );
  });

  it("says nothing the pictures contradict, except where it is offered as an option", () => {
    // Everything a buyer reads as the standard lab (and the alts) drops the high-level mesh windows, the
    // second door, the grid false ceiling with LED panels and the keyboard shelves; only the options list
    // may name the second door or keyboard shelves.
    const standardText = [
      JSON.stringify(COMPUTER_LAB_SIZE_ROWS),
      JSON.stringify(COMPUTER_LAB_LAYOUT),
      COMPUTER_LAB_SITE_QUOTE,
      JSON.stringify(COMPUTER_LAB_FAQS),
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description} ${seo.keywords}`,
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductApplication(product.categorySlug, SLUG),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(standardText).not.toMatch(NOT_STANDARD);
    expect(COMPUTER_LAB_OPTIONS.filter((o) => NOT_STANDARD.test(o))).toEqual([
      "A second 3 ft door at the far end",
      "Keyboard shelves at the workstation positions",
    ]);
  });
});

describe("Portable Computer Lab: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one Site Quote button to the contact page", () => {
    const headings = [
      "Size and base price",
      "Layout and included fit-out",
      "Options",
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
    expect(ownSource).not.toMatch(/Request a Quote/);
  });

  it("has the copy's size table, fit-out items, options, delivery paragraph and five FAQs", () => {
    expect(COMPUTER_LAB_SIZE_ROWS).toEqual([
      { label: "External size", value: "40 × 12 ft" },
      { label: "Gross footprint", value: "480 sq ft" },
      { label: "Standard layout", value: "20 workstation positions, teacher’s station, network rack provision and UPS bay" },
    ]);
    expect(COMPUTER_LAB_LAYOUT.map((f) => f.lead)).toEqual([
      "Two workstation runs",
      "Central aisle",
      "Teacher’s station",
      "Network and UPS bay",
      "Door and windows",
    ]);
    expect(COMPUTER_LAB_OPTIONS).toEqual([
      "Split AC units",
      "UPS",
      "Network switch and patching",
      "Projector and screen",
      "Smart board",
      "A revised 24-workstation layout",
      "A 40 × 14 ft version with a centre island",
      "A second 3 ft door at the far end",
      "Keyboard shelves at the workstation positions",
    ]);
    expect(COMPUTER_LAB_SITE_QUOTE).toBe(
      "Share your delivery PIN code, workstation count, computer specifications and incoming power location. We’ll confirm the layout, cable-entry points and electrical load schedule. Allow an indicative 5–6 weeks for fabrication, subject to the agreed fit-out and production schedule. Placement, utility connections and IT commissioning are scheduled for your site.",
    );
    expect(COMPUTER_LAB_FAQS.map((f) => f.q)).toEqual([
      "How many students can use the lab?",
      "What power supply does it need?",
      "Are the computers and networking equipment included?",
      "How is air conditioning selected?",
      "Can the lab be moved to another campus?",
    ]);
    // The specification table is the page's Specifications table (15 rows with the size and layout rows),
    // and the included fit-out is the page's 13 Key Features.
    expect(product.specifications).toHaveLength(15);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "40 × 12 ft" });
    expect(product.specifications[1]).toEqual({ label: "Gross Footprint", value: "480 sq ft" });
    expect(product.features).toHaveLength(13);
  });

  it("keeps the copy's qualified (unconfirmed) figures qualified", () => {
    expect(spec("Central Aisle")).toBe("Proposed 5 ft clear aisle, confirmed in the final drawing with the selected chairs and equipment");
    expect(COMPUTER_LAB_LAYOUT[1].text).toContain("The final drawing confirms the aisle");
    expect(COMPUTER_LAB_FAQS[3].a).toContain("Confirm the final cooling capacity");
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableComputerLabContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableComputerLabContent /></div>}`);
  });
});

describe("Portable Computer Lab: images", () => {
  it("shows the owner's four views in the order the owner chose, whole", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unmirrored interior, which stays on disk with the AI source type", () => {
    const unmirrored = "/images/products/portable-computer-lab/portable-computer-lab-interior.webp";
    expect(product.images).not.toContain(unmirrored);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", unmirrored)));
    expect(served.droppedSha256).toBe("92120595e4a6bb05182b06e0dd3250b29e05c07ab73701a9cd00bd85d8c7cd34");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("no longer shows the unedited front three-quarter view, which stays on disk with the AI source type", () => {
    const unedited = "/images/products/portable-computer-lab/portable-computer-lab-front-corner.webp";
    expect(product.images).not.toContain(unedited);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(unedited);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", unedited)));
    expect(served.droppedSha256).toBe("bb9491711bbb15db493d68821fe0163a3a956be603a245d5f3175f10a0e097b5");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the interior mirrored, the front three-quarter view as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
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
      "40 × 12 ft portable computer lab with four sliding windows with grilles and a steel entrance door with steps",
      "Two rows of workstation desks along the walls of the computer lab with a central aisle and a teacher’s desk at the far end",
      "Front of the portable computer lab with four sliding windows with grilles and a steel entrance door with steps",
      "Plain back wall of the 40 × 12 ft portable computer lab",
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
    expect(note).toBe("The computers, chairs, cupboard and AC units shown are not part of the standard price.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Computer Lab: the portable cabin range card", () => {
  it("joins Office & Site with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "40 × 12 ft (480 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
