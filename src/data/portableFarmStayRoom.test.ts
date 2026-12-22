import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { categories, getProductById, getProductDetailPath, products } from "./products";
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
import { rangeGroupOf } from "./portableCabinRange";
import { resolveCategoryLanding } from "./categoryLandings";
import { sellPrice } from "@/lib/pricing/gst";
import {
  PORTABLE_FARM_STAY_FAQS,
  PORTABLE_FARM_STAY_FIT_OUT,
  PORTABLE_FARM_STAY_INSIDE,
  PORTABLE_FARM_STAY_ONE_BHK_SENTENCE,
  PORTABLE_FARM_STAY_PROSE_NAME,
  PORTABLE_FARM_STAY_SITE_SETUP,
  PORTABLE_FARM_STAY_SIZE_ROW,
  PORTABLE_FARM_STAY_UPGRADES,
} from "@/components/products/PortableFarmStayRoomContent";

/**
 * Prefab Farm Stay Cottage (id 59, POC-PFSR-2012): the owner's page copy and images, 2026-12-17. Drafted as
 * "Portable Farm Stay Room"; the keyword-led name, H1 and title were approved the same day ("Apply the
 * names"), and the slug keeps the draft's words.
 *
 * Owner decisions the page rests on (2026-12-17):
 *   - "Approve, show ₹4,23,620": enquiry-only with "Request a Site Quote" (no cart, no JSON-LD offer, no
 *     feed item), showing ONE GST-inclusive ex-works base price per unit as page content only; transport,
 *     unloading and placement, the foundation and site utility connections are quoted separately, and the
 *     three upgrades are quoted on request;
 *   - "All 4: order 2, 1, 3, 4": the front corner with the sit-out, the guest room from the entrance, the
 *     front straight on and the plain back wall, with alt text and no label;
 *   - "Add one included-items note": one gallery sentence saying the covered sit-out, furniture and
 *     furnishings in the views are optional upgrades, not part of the standard price;
 *   - "Prefab Homes": filed beside the Portable Studio Home and the Portable 1BHK Home.
 * Only the GST-inclusive price is published.
 */

const ID = "59";
const SKU = "POC-PFSR-2012";
const SLUG = "portable-farm-stay-room";
const PREFAB_HOMES = "prefab-homes";
const NAME = "Prefab Farm Stay Cottage";

/** The owner's order: front corner with the sit-out, guest room from the entrance, front straight on, plain back wall. */
const GALLERY = [
  "/images/products/portable-farm-stay-room/portable-farm-stay-room-front-corner.webp",
  "/images/products/portable-farm-stay-room/portable-farm-stay-room-bedroom.webp",
  "/images/products/portable-farm-stay-room/portable-farm-stay-room-front.webp",
  "/images/products/portable-farm-stay-room/portable-farm-stay-room-back.webp",
];

/** sha256 of the files the owner dropped (cabin (2), (1), (3), (4)). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const DROPPED_SHA256 = [
  "99416c66bad7de8be644a11135658e64ffbde9d7b233f8f649dda4a1fdd68891",
  "394368fcb9f3bb686016df70c6dbb1aa29cfd28121a45aed0217d673e64be0c4",
  "3a3465ecb3fdc753b3a462c7921b5d21402eae33ba36808fba914a145c95b19e",
  "fd0fa044205ae543af7bb1d060b6f64d240c810aeb9b112f930ce4a7b90f46fc",
];

const INTRO =
  "A private 20 × 12 ft guest room with an attached bathroom, designed for farm stays, homestays, and small resorts. Order one room to start or plan several matching units with the same exterior finish, doors, and windows.";
const INTRO_FIRST_SENTENCE =
  "A private 20 × 12 ft guest room with an attached bathroom, designed for farm stays, homestays, and small resorts.";
const GALLERY_NOTE = "The covered sit-out, furniture and furnishings shown are optional upgrades, not part of the standard price.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableFarmStayRoomContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Prefab Farm Stay Cottage (POC-PFSR-2012): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the prefab homes", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: NAME,
      category: PREFAB_HOMES,
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Driver Rest & Dispatch Cabin (id 56), so every existing product keeps its
    // position. Relative, not "last": ids 55, 57 and 58 (on their own branches) may land around it.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "56"));
    expect(products.findIndex((p) => p.id === "56")).toBeGreaterThan(-1);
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

  it("uses one H1, a <title> that matches the commerce title, and the owner's introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Prefab Farm Stay Cottage, 20 × 12 ft, Attached Bathroom");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    // The meta and JSON-LD description: the introduction's first sentence, word for word, within the snippet.
    expect(INTRO.startsWith(INTRO_FIRST_SENTENCE)).toBe(true);
    expect(seo.description).toBe(INTRO_FIRST_SENTENCE);
    expect(seo.description.length).toBeLessThanOrEqual(160);
  });

  it("leaves the studio, 1BHK, 2BHK, villa and prefab home terms to the pages that own them (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe(NAME.toLowerCase());
    for (const k of keywords) {
      expect({ k, own: /farm stay|cottage|homestay|guest room/i.test(k) }).toEqual({ k, own: true });
      expect({ k, otherTerm: /\bstudio\b|\b[12]\s?bhk\b|one[- ]bedroom|\bvilla\b|^prefab homes?$/i.test(k) }).toEqual({ k, otherTerm: false });
    }
    for (const text of [seo.title, seo.h1 ?? ""]) {
      expect({ text, otherTerm: /\bstudio\b|\b[12]\s?bhk\b|one[- ]bedroom|\bvilla\b/i.test(text) }).toEqual({ text, otherTerm: false });
    }
    // No other product page targets a farm stay or a cottage. A farm stay's reception or check-in building
    // is a different search intent (the Resort Reception Cabin, id 61, on its own branch, targets "farm stay
    // reception cabin"), so "farm stay reception" is left to it.
    const OWN_TERMS = /farm\s?stay(?!\s+reception)|cottage/i;
    expect(OWN_TERMS.test("farm stay reception cabin")).toBe(false);
    expect(OWN_TERMS.test("farm stay room")).toBe(true);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: OWN_TERMS.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("20 × 12 ft (240 sq ft)");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Prefab Homes");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    // The Prefab Homes line (farmhouses, resorts, weekend homes, guest houses) already fits the room.
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(getProductApplication(PREFAB_HOMES, "family-prefab-home-2bhk"));
  });

  it("states no city, certification, warranty or lifespan claim in its own text", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      prose(content.replace(/\/\*[\s\S]*?\*\//g, "")),
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|warrant\w*|guarantee\w*|lifespan|life span|service life|years?)\b/i);
    expect(own).not.toMatch(
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu|Coorg|Goa/i,
    );
    // Nothing promises free delivery, a delivery window or an installation time.
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch|one[- ]day|one[- ]week|\d+\s*(days?|weeks?)\b/i);
  });
});

describe("Prefab Farm Stay Cottage: the owner-approved ex-works base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price per unit, ₹4,23,620", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(359_000);
    expect(sellPrice(price.basePrice)).toBe(423_620);
    expect(packagePriceInclGst(price)).toBe("₹4,23,620");
    expect(packagePriceLine(price)).toBe("Base price per unit · ₹4,23,620 including 18% GST");
  });

  it("states that the price is ex-works and what is quoted separately, as the copy below says", () => {
    expect(price.covers).toBe("The base price is ex-works.");
    expect(price.quotedSeparately).toBe(
      "Transport, unloading and placement, the foundation, and site utility connections are quoted separately.",
    );
    expect(prose(content)).toContain(price.quotedSeparately);
    // The copy's sentence is shown only with the price (the "{price && …}" guard).
    expect(content).toContain(`{price && <>${price.covers} </>}`);
  });

  it("is shown only while the room is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // Once, in the size table, "per unit" as in the copy; the ex-works sentence names no figure.
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    expect(content).toContain("{`${packagePriceInclGst(price)} per unit`}");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the approved price and the GST rate, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's price breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["359_000", "359000", "4,23,620", "423620", "423_620", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableFarmStayRoomContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PFSR-2012"')[0].split("Prefab Farm Stay Cottage (id 59)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "59", sku: "POC-PFSR-2012"')[0].split("PREFAB FARM STAY COTTAGE")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "59",')[0].split("PREFAB FARM STAY COTTAGE")[1] ?? "",
      galleryNote: getProductGalleryNote(SLUG) ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    expect(sources.commerceRecordComment.length).toBeGreaterThan(100);
    expect(sources.productRecordComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Prefab Farm Stay Cottage: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Size and price",
      "Request a Site Quote",
      "The base price is ex-works.",
      "Transport, unloading and placement, the foundation, and site utility connections are quoted separately.",
      "Inside the guest room",
      "Standard fit-out",
      "Optional upgrades",
      "Upgrade",
      "What can be added",
      "Upgrades are quoted on request. The covered sit-out shown in the exterior views is optional.",
      "Site setup and multiple units",
      "Share your",
      ". We’ll confirm the layout, delivery, placement, and utility requirements in your quote.",
      "FAQs",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
    // The copy's bold words stay bold.
    expect(content).toContain('const SHARE_BOLD = "delivery PIN code, starting room count, plot dimensions, and site access details";');
    expect(content).toContain("Share your <strong className={STRONG}>{SHARE_BOLD}</strong>.");
    expect(content).toContain("Upgrades are <strong className={STRONG}>quoted on request</strong>.");
    expect(content).toContain('const INSIDE_BOLD = "14 × 12 ft";');
    // No label wording: the copy's "exterior concept" reads "exterior views" (owner rule, 2026-12-15 and 2026-12-17).
    expect(prose(content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""))).not.toMatch(
      /concept|reference image|photo|render|illustrat|\bAI\b/i,
    );
  });

  it("has the owner's guest-room, fit-out, upgrades and site-setup text, word for word", () => {
    expect(PORTABLE_FARM_STAY_INSIDE).toEqual([
      "The sleeping area is approximately 14 × 12 ft, with space for a double bed, bedside tables, a wardrobe, and a luggage bench. A large window faces the view, with a smaller opposite window for cross-ventilation. The attached bathroom includes a WC, shower, washbasin, frosted window, and exhaust fan.",
      "The layout is designed for properties that serve meals in a shared dining area. Room dimensions and window positions are confirmed on the final drawing.",
    ]);
    expect(PORTABLE_FARM_STAY_FIT_OUT).toEqual([
      "Insulated sandwich-panel walls and roof, finished flooring, and a lockable entrance door.",
      "Windows with mesh screens and grilles, plus a room-number plate holder beside the entrance.",
      "Tiled bathroom with factory-fitted plumbing and designated water inlet and waste outlet.",
      "Lights, fan, switches, sockets, and an MCB distribution board, with provision for AC.",
    ]);
    // Quoted on request: none carries a price.
    expect(PORTABLE_FARM_STAY_UPGRADES).toEqual([
      { name: "Covered sit-out", adds: "An approximately 6 ft deep front deck with steps and a railing" },
      { name: "Air conditioning", adds: "AC equipment for the guest room" },
      { name: "Furniture package", adds: "Bed, wardrobe, luggage bench, and chairs" },
    ]);
    expect(PORTABLE_FARM_STAY_SITE_SETUP).toBe(
      "Each room needs a prepared level base, a water supply, a drain or septic connection, and single-phase power. For multiple rooms, we can prepare a site layout showing unit spacing, pedestrian paths, and shared utility routes where the plot allows.",
    );
  });

  it("has the owner's size table row: size, floor area, layout, base price per unit including GST", () => {
    expect(PORTABLE_FARM_STAY_SIZE_ROW).toEqual({
      size: "20 × 12 ft",
      floorArea: "240 sq ft",
      layout: "Private guest room with attached bathroom",
    });
    expect(content).toContain("const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Floor area", "Layout", "{PRICE_HEADING}", "Upgrade", "What can be added"]);
    // On phones the header rows are hidden and each row stacks with its own labels, so nothing scrolls sideways.
    expect(content.match(/<thead className="hidden sm:table-header-group">/g)).toHaveLength(2);
    expect(content).toContain('<span className="sm:hidden text-muted-foreground">Floor area: </span>');
  });

  it("has the owner's two FAQs; the Portable 1BHK Home sentence and its one link appear only while that page is listed", () => {
    const oneBhk = getProductById("58");
    // Body copy names the 1BHK listing without a trailing size: the owner's keyword-led name (2026-12-17)
    // "Portable 1BHK House, 40 × 12 ft" reads "Portable 1BHK House"; the draft name "Portable 1BHK Home" as is.
    const oneBhkName = oneBhk ? PORTABLE_FARM_STAY_PROSE_NAME(oneBhk.name) : undefined;
    expect(PORTABLE_FARM_STAY_PROSE_NAME("Portable 1BHK House, 40 × 12 ft")).toBe("Portable 1BHK House");
    expect(PORTABLE_FARM_STAY_PROSE_NAME("Portable 1BHK Home")).toBe("Portable 1BHK Home");
    const first =
      "Yes. Two rooms can be placed side by side with a shared sit-out, while each keeps its own entrance and bathroom.";
    expect(PORTABLE_FARM_STAY_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can two rooms share a sit-out for a family booking?",
        oneBhkName ? first + PORTABLE_FARM_STAY_ONE_BHK_SENTENCE(oneBhkName) : first,
      ],
      [
        "How are multiple rooms quoted?",
        "The base price is per room. For a multi-unit order, we provide a combined quote showing the rooms, selected upgrades, transport, and placement.",
      ],
    ]);
    // The owner's sentence, word for word, once the Portable 1BHK Home (id 58) is in the catalogue.
    expect(PORTABLE_FARM_STAY_ONE_BHK_SENTENCE("Portable 1BHK Home")).toBe(
      " For guests who need a separate living room and kitchenette, see the Portable 1BHK Home.",
    );
    const links = PORTABLE_FARM_STAY_FAQS.filter((f) => f.link);
    if (oneBhk) {
      expect(oneBhkName).toMatch(/^Portable 1BHK (Home|House)$/);
      expect(links).toHaveLength(1);
      const link = links[0].link!;
      // The link words appear once in the answer, and point at the 1BHK page.
      expect(links[0].a.split(link.text)).toHaveLength(2);
      expect(link).toEqual({ text: oneBhkName, href: getProductDetailPath(oneBhk) });
    } else {
      expect(links).toHaveLength(0);
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableFarmStayRoomContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableFarmStayRoomContent /></div>}`);
  });
});

describe("Prefab Farm Stay Cottage: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are about 5:3 and 16:9)", () => {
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
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: DROPPED_SHA256[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("gives each view alt text that names only what it shows, never a photo or a size, with no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Single-storey guest room seen from a front corner, with terracotta profiled-sheet walls in a dark steel frame, a sheet roof running over a timber-decked sit-out with a railing, two cane chairs and a wall light beside a glazed entrance door, a wide sliding window with curtains, a small high window on the side wall and timber steps, standing on concrete blocks beside a gravel path among palm trees",
      "Inside a guest room from the entrance: a double bed with white linen, a bedside table, a slatted luggage bench with a bag, a wide sliding window with curtains looking out on green trees, light timber-finish wall panels, a grey tiled floor, and an open door to a bathroom with a washbasin, towel ring and frosted window",
      "Front of a guest room straight on, with a covered timber-decked sit-out with a railing, two cane chairs and a wall light beside a glazed entrance door, a wide sliding window with curtains in terracotta profiled-sheet walls, and timber steps, on concrete blocks",
      "Plain long wall of a guest room with terracotta profiled-sheet cladding in a dark steel frame and no openings, under a sheet roof, standing on concrete blocks on a gravel base among palm trees",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real/i.test(alt) }).toEqual({ src, photoOrLabel: false });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries the owner's one included-items note, shown unchanged, with no label wording", () => {
    expect(getProductGalleryNote(SLUG)).toBe(GALLERY_NOTE);
    // The visible gallery note goes through visibleImageCaption(); this sentence survives it word for word.
    expect(visibleImageCaption(GALLERY_NOTE)).toBe(GALLERY_NOTE);
    expect(GALLERY_NOTE).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real/i);
  });

  it("stays out of the portable cabin range (prefab homes are not part of it)", () => {
    expect(rangeGroupOf(product)).toBeUndefined();
  });
});

describe("Prefab Homes category: the farm stay cottage is listed as supplied on enquiry", () => {
  const landing = resolveCategoryLanding(PREFAB_HOMES, products, categories)!;
  // Other enquiry-only homes may join the category (the Portable Studio Home and the Portable 1BHK Home
  // are on their own branches, 2026-12-17), so the assertions follow every listing with no online price,
  // not only this one, and "without" drops them all.
  const quoted = landing.models.filter((m) => m.priceLabel === undefined);
  const quotedNames = quoted.map((m) => m.name);
  const quotedList =
    quotedNames.length <= 2 ? quotedNames.join(" and ") : `${quotedNames.slice(0, -1).join(", ")} and ${quotedNames[quotedNames.length - 1]}`;
  const withoutIt = resolveCategoryLanding(
    PREFAB_HOMES,
    products.filter((p) => !quoted.some((m) => m.id === p.id)),
    categories,
  )!;

  it("lists it in the comparison table with no online price, after every priced listing", () => {
    const rows = landing.models;
    const row = rows.find((m) => m.id === ID)!;
    expect(row).toBeDefined();
    expect({ name: row.name, price: row.priceLabel, size: row.size }).toEqual({
      name: NAME,
      price: undefined,
      size: "20 × 12 ft (240 sq ft)",
    });
    const lastPriced = rows.map((m) => m.priceLabel !== undefined).lastIndexOf(true);
    expect(rows.indexOf(row)).toBeGreaterThan(lastPriced);
  });

  it("names it in the intro without counting it as sold online", () => {
    expect(quotedNames).toContain(NAME);
    const intro = landing.intro.join(" ");
    expect(intro).toContain(
      "Two home designs are sold online at a fixed price that includes 18% GST for the configuration shown below. " +
        `The ${quotedList} ${quoted.length === 1 ? "is" : "are"} supplied on enquiry, with transport, placement and site connections itemised in a written quotation. ` +
        "The foundation and site services are prepared before installation,",
    );
    expect(intro).not.toMatch(/\b\d+ home designs\b|Three home designs/i);
  });

  it("without an enquiry-only listing the intro is word for word what it was", () => {
    expect(withoutIt.intro[1]).toBe(
      "Two home designs are sold online at a fixed price that includes 18% GST for the configuration shown below. " +
        "The foundation and site services are prepared before installation, and changes to the plan, finishes or size are priced in a written quotation. " +
        "If you would rather build a conventional RCC house on your plot, see our home construction services.",
    );
  });

  it("marks it as supplied on enquiry in the FAQ that compares the designs, and nowhere else changes", () => {
    const faq = (l: typeof landing) => l.faqs.find((f) => f.question === "What is the difference between the home designs listed here?")!.answer;
    expect(faq(landing)).toContain("Prefab Farm Stay Cottage is listed as 20 × 12 ft (240 sq ft), supplied on enquiry");
    expect(faq(withoutIt)).not.toContain("supplied on enquiry");
    // Every other FAQ is word for word the same with and without the enquiry-only listings.
    const others = (l: typeof landing) => l.faqs.filter((f) => !f.question.startsWith("What is the difference")).map((f) => [f.question, f.answer]);
    expect(others(landing)).toEqual(others(withoutIt));
  });
});
