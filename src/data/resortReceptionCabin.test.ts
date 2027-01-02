import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products, type Product } from "./products";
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
import { feedItem, feedShipping } from "../test/merchantFeedItem";
import {
  RELATED_GUEST_UNIT_IDS,
  RESORT_RECEPTION_FAQS,
  RESORT_RECEPTION_LAYOUT,
  RESORT_RECEPTION_SIZE_ROW,
  RESORT_RECEPTION_WHERE_IT_FITS,
  relatedGuestUnits,
} from "@/components/products/ResortReceptionCabinContent";

/**
 * Resort Reception Cabin, 20 × 10 ft, with Check-in Counter (id 61, POC-RRC-2010): the owner's page copy
 * and images, 2026-12-18.
 *
 * What the copy itself sets: the meta title (also the H1), the meta description, one GST-inclusive base
 * price for display only, enquiry-only with "Request a Site Quote", never in the Merchant feed, filed under
 * Office & Site, related links to the Studio House, 1BHK House and Farm Stay Cottage, and the search focus.
 *
 * Owner decisions (2026-12-18):
 *   - "All 4: order 2, 3, 1, 4": front corner, reception inside, front straight on, back wall, with alt
 *     text only (no label or caption). No storeroom view or floor plan was supplied;
 *   - "Match the pictures": two armchairs and a side table in the waiting area (no bench, brochure shelf
 *     or notice board), and a glazed door between two wide front windows;
 *   - "Two guests everywhere": the intro, the meta description and the size table seat two guests;
 *   - "Keep the storeroom": the storeroom part and its two FAQs stay as written;
 *   - "Add one note": one included-items sentence under the gallery;
 *   - owner, 2026-12-23: the outdoor light above the entrance is included, so the specifications and the
 *     features name it, and the cleaned main image (-v2) keeps it.
 * Only the GST-inclusive price is published; the owner's GST split and benchmark stay off the site.
 *
 * Sold online since the 20 × 10 ft Merchant batch (owner brief 2026-12-23: the standard 20 × 10 ft cabins use
 * the site's existing PIN-zone freight): the display-only ₹3,52,820 became the commerce price, so the page,
 * buy box, cart, checkout, Razorpay order, JSON-LD and feed carry the one figure, and the page states the
 * shared buying terms (dispatch window, transport by PIN zone, optional installation for unloading).
 */

const ID = "61";
const SKU = "POC-RRC-2010";
const SLUG = "resort-reception-cabin";
const NAME = "Resort Reception Cabin, 20 × 10 ft, with Check-in Counter";

/** The owner's order: front corner (the cleaned -v2 copy since 2026-12-23), reception inside, front straight on, back wall. */
const GALLERY = [
  "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter-v2.webp",
  "/images/products/resort-reception-cabin/resort-reception-cabin-interior.webp",
  "/images/products/resort-reception-cabin/resort-reception-cabin-front.webp",
  "/images/products/resort-reception-cabin/resort-reception-cabin-back.webp",
];

const INTRO =
  "Give arriving guests a dedicated place to check in, collect keys and wait. This 20 × 10 ft Resort Reception Cabin combines a fitted front desk, seating for two guests and a lockable storeroom. It suits resorts, farm stays, campsites and visitor sites with a shared arrival point.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ResortReceptionCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");
/** The component's own text, without its doc comments. */
const ownProse = prose(content.replace(/\/\*[\s\S]*?\*\//g, ""));

describe("Resort Reception Cabin (POC-RRC-2010): a listing sold online", () => {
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
    // Appended after the Driver Rest & Dispatch Cabin (id 56), so every existing product keeps its
    // position. Relative, not "last": ids 57–60 (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "56"));
    expect(products.findIndex((p) => p.id === "56")).toBeGreaterThan(-1);
  });

  it("is sold online at ₹3,52,820 and enters the Merchant feed at that price, in stock, with the standard cabin shipping", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice, inStock: c.inStock }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: true,
      basePrice: 299_000,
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
    expect(item.price).toBe("352820.00 INR");
    expect(item.availability).toBe("in_stock");
    expect(item.title).toBe(NAME);
    expect(item.link).toBe(`https://portableofficecabin.com/products/${SLUG}`);
    expect(item.imageLink).toBe(`https://portableofficecabin.com${GALLERY[0]}`);
    expect(item.handling).toEqual({ min: "7", max: "10" });
    // The same zone freight as every 20 × 10 ft cabin already fed (the Executive Portable Cabin, POC-PC-20EX).
    expect(feedShipping(xml, SKU)).toEqual(feedShipping(xml, "POC-PC-20EX"));
    expect(feedShipping(xml, SKU).length).toBeGreaterThan(0);
  });

  it("uses the owner's meta title as both <title> and H1, and the owner's meta description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(NAME);
    expect(product.name).toBe(NAME);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(NAME);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    // The JSON-LD description: the owner's, seating two guests (owner, 2026-12-18). Sold online, the Offer
    // carries the price, and the page's meta description is built from the commerce record.
    expect(seo.description).toBe(
      "20 × 10 ft resort reception cabin with a fitted check-in counter, seating for two guests and lockable storage.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    expect(meta.description).toBe(
      `${NAME}. ₹3,52,820 (incl. GST). Delivery ${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days. Buy online with UPI, cards or net banking.`,
    );
    expect([...String(meta.description)].length).toBeLessThanOrEqual(160);
    expect(read("src/data/productSEO.ts")).not.toContain("3,52,820");
    expect(product.description).toBe(INTRO);
  });

  it("seats two guests everywhere, as the pictures show (owner: \"Two guests everywhere\")", () => {
    const seo = getProductSEO(ID, product.name);
    expect(RESORT_RECEPTION_SIZE_ROW.seating).toBe("Two guests");
    expect(product.description).toContain("seating for two guests");
    expect(seo.description).toContain("seating for two guests");
    const own = [JSON.stringify(product), JSON.stringify(seo), ownProse].join(" ");
    expect(own).not.toMatch(/four guests|two-seat bench|brochure shelf|notice board|6 ft-wide fixed display window|a wide front window brings/i);
  });

  it("targets reception and check-in terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("resort reception cabin");
    // The copy's search focus, every phrase of it.
    for (const focus of ["resort reception cabin", "check-in cabin", "reception cabin with counter", "campsite reception cabin", "farm stay reception cabin"]) {
      expect({ focus, listed: keywords.includes(focus) }).toEqual({ focus, listed: true });
    }
    for (const k of keywords) {
      expect({ k, ownTerm: /\breception\b|\bcheck-in\b/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other listings own: the portable cabin listings and city pages, the Studio House, the 1BHK
      // House, the Farm Stay Cottage, the Courtyard House and the Driver Rest & Dispatch Cabin.
      expect({
        k,
        otherTerm: /portable cabin|porta cabin|security cabin|site office|container office|studio|\b[12]\s?bhk\b|cottage|courtyard|sit-out|driver|dispatch|villa/i.test(k),
      }).toEqual({ k, otherTerm: false });
    }
    // The title and H1 carry no other listing's term, and no "farm stay" at all.
    expect(`${seo.title} ${seo.h1}`).not.toMatch(/farm\s?stay|cottage|studio|bhk|courtyard|sit-out/i);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /resort reception|reception cabin|check-in cabin|check-in counter/i.test(text) }).toEqual({ id: p.id, hit: false });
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
      "Guest check-in and arrival points for resorts, farm stays, campsites and visitor sites",
    );
  });

  it("shows a size on the page's Size line, from the owner's specifications", () => {
    const sizeSpec = (product.specifications ?? []).find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label));
    expect(sizeSpec).toEqual({ label: "Dimensions", value: "20 × 10 ft footprint (200 sq ft)" });
    expect((product.specifications ?? []).map((s) => s.label)).toEqual([
      "Dimensions",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Front Elevation",
      "Electrical",
      "Network Provision",
      "Optional Fit-out",
    ]);
    expect(product.specifications?.find((s) => s.label === "Front Elevation")?.value).toBe(
      "Glazed aluminium entrance door between two wide fixed windows",
    );
  });

  it("names the included outdoor light above the entrance, which the cleaned main image keeps (owner, 2026-12-23)", () => {
    expect(product.specifications?.find((s) => s.label === "Electrical")?.value).toBe(
      "Concealed wiring, MCB board, LED lights, an outdoor light above the entrance, two fans, six sockets and one AC point",
    );
    expect(product.features).toContain(
      "50 mm PUF-insulated sandwich panels on a mild-steel tubular frame, with concealed wiring, LED lights, an outdoor light above the entrance, two fans and an AC point",
    );
  });

  it("states no certification, warranty, lifespan, other city or free delivery in its own text", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownProse,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|NBC|warrant\w*|guarantee\w*|lifespan|life span|service life|years?)\b/i);
    // Standards in capitals only: a phrase such as "period is 3" is not an IS code.
    expect(own).not.toMatch(/\b(BIS|ISO|IS ?\d+)\b/);
    // Sold online, the price is no longer ex-works from a named yard, no fabrication period competes with the
    // shared dispatch window, and no place is named.
    expect(own).not.toMatch(/Bangalore|ex-works|3–4 weeks|indicative fabrication/i);
    expect(own).not.toMatch(/Bengaluru|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|\d+\s*(working )?days/i);
    // The price is the owner's, not a draft: no "Proposed" price. ("Proposed cabin position" is the copy's
    // request for the buyer's site details.)
    expect(own).not.toMatch(/\bproposed\b(?! cabin position)/i);
  });
});

describe("Resort Reception Cabin: the price (sold online)", () => {
  it("shows ONE GST-inclusive price, ₹3,52,820, the figure the page showed while enquiry-only", () => {
    const c = getCommerce(ID)!;
    expect(c.basePrice).toBe(299_000);
    expect(sellPrice(c.basePrice)).toBe(352_820);
    expect(fixedPriceText(ID)).toBe("₹3,52,820");
  });

  it("states what the price covers, as the copy below says", () => {
    expect(ownProse).toContain("The price covers the fitted cabin listed above. Plinth work is not part of the price.");
    expect(ownProse).not.toMatch(/displayed base price|quoted separately for your location|crane placement/i);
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

  it("publishes no figure but the approved price and the GST rate, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's GST split and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["299_000", "299000", "3,52,820", "352820", "352_820", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "ResortReceptionCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "61", sku: "POC-RRC-2010"')[0].split("RESORT RECEPTION CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "61",')[0].split("RESORT RECEPTION CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"61": {')[0].split("Resort Reception Cabin, 20 × 10 ft, with Check-in Counter (id 61)")[1] ?? "",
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

describe("Resort Reception Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections, in order", () => {
    const sentences = [
      "Size and price",
      "Layout and included fit-out",
      "Where it fits",
      "Delivery and site quotation",
      "The price covers the fitted cabin listed above.",
      "Plinth work is not part of the price.",
      "Delivery can be coordinated with your guest units if they are ordered together.",
      "{ONLINE_CABIN_BUYING_TERMS}",
      "For a different layout or options, share your delivery PIN code, proposed cabin position and guest arrival direction.",
      "We’ll confirm the layout, vehicle access, placement and utility connection points in your written quotation.",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = ownProse.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("has the owner's four layout parts, matched to the pictures, with the storeroom kept as written", () => {
    expect(RESORT_RECEPTION_LAYOUT.map((p) => [p.title, p.text])).toEqual([
      [
        "Entrance and waiting area.",
        "The glazed entrance opens into an approximately 10 × 8 ft waiting area with two armchairs and a side table.",
      ],
      [
        "Check-in counter.",
        "The 6 ft laminate counter is approximately 42 in high. It has a lower work surface, two storage drawers and a lockable cash drawer. A desk return provides space for a printer and key cabinet.",
      ],
      [
        "Arrival view.",
        "Two wide front windows, one on each side of the entrance, bring daylight into the room and give staff a view of the approach. The layout can be oriented to face the entrance road or car park.",
      ],
      [
        "Lockable storeroom.",
        "An approximately 5 × 6 ft room behind the counter has a steel door, three shelves and a hanging rail for luggage, linen or supplies.",
      ],
    ]);
    expect(RESORT_RECEPTION_WHERE_IT_FITS).toBe(
      "Use it as the check-in desk for a new resort, a shared arrival point for a group of homestays or a reception near a campsite car park. If you later build a permanent reception, the unit can be relocated for use as an activity desk, spa reception or second check-in point.",
    );
  });

  it("has the owner's size table row: size, gross footprint, guest seating, price including GST", () => {
    expect(RESORT_RECEPTION_SIZE_ROW).toEqual({ size: "20 × 10 ft", footprint: "200 sq ft", seating: "Two guests" });
    expect(content).toContain("const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Gross footprint", "Guest seating", "{PRICE_HEADING}"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
    expect(content).toContain('<span className="sm:hidden">Gross footprint: </span>');
    expect(content).toContain('<span className="sm:hidden">Guest seating: </span>');
  });

  it("has the owner's five FAQs (the storeroom ones as written) and one quote button to the contact page", () => {
    expect(RESORT_RECEPTION_FAQS.map((f) => [f.q, f.a])).toEqual([
      ["Can the exterior match our guest units?", "Yes. Timber-look or stone-look cladding and a coordinated roof colour can be quoted as options."],
      [
        "Can we add a toilet?",
        "Yes. A compact WC and basin can be planned in part of the storeroom. The revised drawing confirms the toilet dimensions and remaining storage.",
      ],
      [
        "Is there room for a second staff member?",
        "The check-in counter can accommodate two staff members. If you need a separate administrative area, ask for a 30 × 10 ft configuration or an adjoining 20 × 10 ft unit.",
      ],
      [
        "How can we secure cash and keys overnight?",
        "The cabin includes a lockable cash drawer, a steel storeroom door with a lever lock and a padlock hasp on the main door. Conduit with a pull wire is provided for CCTV cabling.",
      ],
      [
        "Can the cabin be moved later?",
        "Yes. The cabin is designed to be lifted as one unit with its fitted joinery in place. The relocation quote confirms transport, lifting and reconnection for the new position.",
      ],
    ]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("links the related guest units only while each is in the catalogue, under its current name", () => {
    expect(RELATED_GUEST_UNIT_IDS).toEqual(["57", "58", "59"]);
    // Today's catalogue: exactly the related listings that exist, in the copy's order.
    expect(relatedGuestUnits().map((u) => u.href)).toEqual(
      RELATED_GUEST_UNIT_IDS.map((id) => getProductById(id)).filter((p): p is Product => !!p).map(getProductDetailPath),
    );
    // With all three listed, all three link to their own pages by name; with none, nothing is shown.
    // Stand-ins built on a real catalogue record, with only the id, name and URL changed.
    const fake = (id: string, name: string, slug: string): Product => ({ ...getProductById("56")!, id, sku: `SKU-${id}`, name, slug });
    const catalogue: Record<string, Product> = {
      "57": fake("57", "Studio House", "studio"),
      "58": fake("58", "1BHK House", "one-bhk"),
      "59": fake("59", "Farm Stay Cottage", "farm-stay"),
    };
    expect(relatedGuestUnits((id) => catalogue[id])).toEqual([
      { name: "Studio House", href: "/products/studio" },
      { name: "1BHK House", href: "/products/one-bhk" },
      { name: "Farm Stay Cottage", href: "/products/farm-stay" },
    ]);
    expect(relatedGuestUnits((id) => (id === "58" ? catalogue[id] : undefined))).toEqual([{ name: "1BHK House", href: "/products/one-bhk" }]);
    expect(relatedGuestUnits(() => undefined)).toEqual([]);
    expect(content).toContain("{related.length > 0 && (");
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<ResortReceptionCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><ResortReceptionCabinContent /></div>}`);
  });
});

describe("Resort Reception Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 3:2 and 2:1)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    const unedited = "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter.webp";
    expect(product.images).not.toContain(unedited);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(unedited);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", unedited)));
    expect(served.droppedSha256).toBe("aadaa9dab3d17a656abb267f03bc014256ad5e92ea1a8d330275cd6feb69d4f5");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    // The chunks are read from the RIFF headers, not by scanning the bytes: the compressed image data of the
    // front view happens to contain the four bytes "C2PA", which is not metadata.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/resort-reception-cabin/resort-reception-cabin-back.webp": "8d84d338adaef7b39adb461886c644c72981725eb579434a08ca1dcc6fbe4d6e",
      "/images/products/resort-reception-cabin/resort-reception-cabin-front.webp": "f9721372729b90610606efc7de34f154ac08bc715d48ada5377a8ab352c220ac",
      "/images/products/resort-reception-cabin/resort-reception-cabin-interior.webp": "84d355e1db486bc4f51fa1a7cf5228d5a99aef736c9bebef8b25d56a865bef96",
      "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter-v2.webp": "405a6879c9a39392edf9a879eb9fecd8c4ca40d1ce123e8d2ff8c540372f0d52",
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

  it("gives each view alt text that matches it, never a photo, with no label or badge", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "20 × 10 ft resort reception cabin with a glazed entrance and wide front windows, seen from a front corner",
      "Check-in counter and guest waiting seats inside the reception cabin",
      "Front of the reception cabin straight on, with a glazed entrance door between two wide windows, timber-look cladding at each end, wooden steps and two potted plants",
      "Plain back wall of the reception cabin with cream panels and no openings, standing on concrete blocks on gravel",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real/i.test(alt) }).toEqual({ src, photoOrLabel: false });
      // No picture shows the storeroom, a bench or a notice board, so no alt claims them.
      expect({ src, unseen: /storeroom|bench|brochure|notice board|floor plan/i.test(alt) }).toEqual({ src, unseen: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("has one included-items note under the gallery, shown unchanged and naming no label", () => {
    const note = "The timber-look cladding, entrance steps, plants and computer equipment shown are not part of the standard price.";
    expect(getProductGalleryNote(SLUG)).toBe(note);
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real/i);
  });
});

describe("Resort Reception Cabin: the portable cabin range card", () => {
  it("joins Office & Site with its online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF-insulated sandwich panels",
      price: 352_820,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
