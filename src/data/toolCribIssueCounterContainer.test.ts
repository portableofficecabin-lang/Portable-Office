import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { categories, getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import {
  DESIGN_VISUALISATION_ALT_PREFIX,
  getImageAltText,
  getImageBadge,
  getImageLabel,
  getProductGalleryFit,
  getProductGalleryNote,
  imageTitleFromAlt,
} from "./productImageCaptions";
import { showsAvailabilityPill } from "./quoteOnlyAvailabilityPill";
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
  TOOL_CRIB_FAQS,
  TOOL_CRIB_SIZE_ROW,
  TOOL_CRIB_TOPICS,
} from "@/components/products/ToolCribIssueCounterContainerContent";

/**
 * Tool Store Container with Issue Counter (id 54, POC-TCIC-2008): the owner's page copy and images, 2026-12-17.
 *
 * Owner decisions the page rests on (2026-12-17):
 *   - "Approve, show ₹2,93,820": enquiry-only with "Request a Site Quote" (no cart, no JSON-LD offer, no
 *     feed item), showing ONE GST-inclusive ex-works price as page content only, with the fit-out as
 *     written (container, shelving, cages, counter, shutter, electricals; transport and placement quoted
 *     separately);
 *   - "All 4: order 2, 3, 4, 1": the three-quarter view, the straight-on view, the roof and the plain wall,
 *     with alt text only (no label, caption or note);
 *   - "Keep my copy as written": the laminated counter and the two cages at the far end stay in the copy,
 *     although the views show a steel counter and one cage mid-room.
 * Only the GST-inclusive price is published.
 *
 * Owner's final verification (2026-12-18): no "Made to Order" pill on this page (quoteOnlyAvailabilityPill.ts,
 * every other page unchanged); the four views are identified as design visualisations in their hidden alt
 * text, with no visible label or logo; the price, enquiry-only status, ID, SKU and URL are unchanged.
 * Owner's approval of #498 (2026-12-18): the copy's specification stays (laminated counter, two separately
 * lockable mesh cages, two high-level ventilators; the images are to be replaced later), and one discreet
 * gallery-level disclosure sits under the thumbnails, outside the images, with nothing overlaid on them.
 */

const ID = "54";
const SKU = "POC-TCIC-2008";
const SLUG = "tool-crib-issue-counter-container";
const CARGO = "cargo-storage-shipping-containers";

/** The owner's order: three-quarter, straight-on, roof, plain wall. */
const GALLERY = [
  "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-three-quarter.webp",
  "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-front.webp",
  "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-roof.webp",
  "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-back.webp",
];

const INTRO =
  "A lockable steel tool room with five-tier shelving, two separately lockable mesh cages and a shuttered counter for issuing and returning tools. Designed for factory maintenance teams and construction sites.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/ToolCribIssueCounterContainerContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Tool Store Container with Issue Counter (POC-TCIC-2008): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the cargo and storage containers", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Tool Store Container with Issue Counter",
      category: CARGO,
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Prefab Toilet & Bathroom Block for Labour Camps (id 53), so every existing product keeps
    // its position. Relative, not "last": id 52 (on its own branch) is placed before 53 when it merges.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "53"));
    expect(products.findIndex((p) => p.id === "53")).toBeGreaterThan(-1);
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
    expect(c.h1Title).toBe("Tool Store Container with Issue Counter");
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Tool Store Container, 20 × 8 ft, with Issue Counter");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("leaves the container terms to the container listings (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("tool store container");
    for (const k of keywords) {
      expect({ k, toolTerm: /\btool\b/i.test(k) }).toEqual({ k, toolTerm: true });
      expect({ k, containerTerm: /shipping container|storage container|cargo container/i.test(k) }).toEqual({ k, containerTerm: false });
    }
    // No other product page targets a tool crib or a tool room.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /tool crib|tool room|issue counter/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("20 × 8 ft (160 sq ft)");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Cargo Storage & Shipping Containers");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Tool rooms for factory maintenance teams and construction sites, for issuing, returning and securing tools",
    );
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
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i,
    );
    // Nothing promises free delivery or a delivery window.
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch/i);
  });
});

describe("Tool Store Container with Issue Counter: the owner-approved ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹2,93,820", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(249_000);
    expect(sellPrice(price.basePrice)).toBe(293_820);
    expect(packagePriceInclGst(price)).toBe("₹2,93,820");
    expect(packagePriceLine(price)).toBe("Ex-works price · ₹2,93,820 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, as the copy below says", () => {
    expect(price.covers).toBe("The price covers the container, shelving, cages, counter, shutter and electrical fit-out.");
    expect(price.quotedSeparately).toBe("Transport and placement are quoted separately.");
    expect(prose(content)).toContain("is ex-works and covers the container, shelving, cages, counter, shutter and electrical fit-out.");
    expect(prose(content)).toContain(price.quotedSeparately);
  });

  it("is shown only while the container is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the copy with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(2);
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
    const allowed = new Set(["249_000", "249000", "2,93,820", "293820", "293_820", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "ToolCribIssueCounterContainerContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-TCIC-2008"')[0].split("Tool Store Container with Issue Counter (id 54)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "54", sku: "POC-TCIC-2008"')[0].split("TOOL CRIB & ISSUE COUNTER CONTAINER")[1] ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    expect(sources.commerceRecordComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Tool Store Container with Issue Counter: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Size and price",
      "Issue, return and secure tools from one counter",
      "Set up a dedicated point for signing out power tools, checking returns and keeping frequently used items within reach.",
      "The storekeeper works inside the container while workers collect and return equipment through the shuttered service window.",
      "Price and scope.",
      "The displayed price of",
      "including GST",
      "is ex-works and covers the container, shelving, cages, counter, shutter and electrical fit-out.",
      "Transport and placement are quoted separately.",
      "Share your tool inventory so we can confirm the shelving and cage layout with your quote.",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("has the owner's four topics before \"Price and scope\", word for word", () => {
    expect(TOOL_CRIB_TOPICS.map((t) => [t.title, t.text])).toEqual([
      [
        "Shelving and secure storage.",
        "Heavy-duty, five-tier boltless steel shelving runs along both long walls for power tools, fixings and boxed consumables. Two mesh cages sit at the far end, one on each side of the aisle. Each cage locks separately from the room, so access to survey instruments, breakers and hired equipment can be controlled independently.",
      ],
      [
        "Shuttered issue counter.",
        "A rolling shutter in the long wall opens onto a waist-height laminated counter near the personnel door. A shelf below holds the issue register or tablet, and a pegboard behind the counter keeps frequently requested tools within reach.",
      ],
      [
        "Steel shell and electrical fit-out.",
        "The new 20 × 8 ft steel container includes a lockable personnel door, two high-level ventilators, LED lighting, sockets along the counter wall and an MCB distribution board. The steel plate floor has a slip-resistant finish and can be swept clean.",
      ],
      [
        "Placement and relocation.",
        "Install it beside a factory maintenance bay, near a construction site gate or next to the site office. The container arrives with the shelving, cages and counter fitted. It can be placed on a prepared level base or suitable support blocks and lifted by a Hydra crane for relocation.",
      ],
    ]);
  });

  it("has the owner's size table row: size, floor area, price including GST, what it is for", () => {
    expect(TOOL_CRIB_SIZE_ROW).toEqual({
      size: "20 × 8 ft",
      floorArea: "160 sq ft",
      purpose: "A staffed tool room with shelving on both long walls, two lockable mesh cages and a shuttered issue counter.",
    });
    expect(content).toContain("const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Floor area", "{PRICE_HEADING}", "What it is for"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
    expect(content).toContain('<span className="sm:hidden text-muted-foreground">Floor area: </span>');
  });

  it("has the owner's two FAQs and one quote button to the contact page", () => {
    expect(TOOL_CRIB_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can the shelving and cage layout be changed?",
        "Yes. The standard layout has shelving on both long walls and two cages at the far end. If you mainly store boxed consumables, we can quote a layout with four shelving runs and one cage. The shutter and counter stay near the personnel door.",
      ],
      [
        "Does the standard unit include insulation or air conditioning?",
        "The standard unit has two high-level ventilators. If you store electronics or instruments that need temperature control, we can quote an insulated version with air conditioning.",
      ],
    ]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<ToolCribIssueCounterContainerContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><ToolCribIssueCounterContainerContent /></div>}`);
  });
});

describe("Tool Store Container with Issue Counter: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 16:9 to 5:2)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-back.webp": "a1b45c85e40f8efd4d99dbaaa5f82a00a13f10a7f4085e401fe86cd2555e4fc4",
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-front.webp": "4be8e30c394038ac6e6b5fcf7eca1a612e3c46cb67f2245b450676ca5382be5a",
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-roof.webp": "967267b6eebee5abf9a1a4616ca927bd00483fb2991041464eb4d8a8840671b5",
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-three-quarter.webp": "fae42c98cfa89f60a9c8a55b8838cea0b71b96de652408a644fed2883c17d16c",
    };
    expect(Object.keys(DROPPED_SHA256).sort()).toEqual([...GALLERY].sort());
    for (const src of GALLERY) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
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

  it("gives each view alt text that names only what it shows, never a photo or a size, with no label or note", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Design visualisation of a grey steel container seen from a front corner, with a rolling shutter raised along the long side over a steel counter on brackets, steel shelving with hand tools on a pegboard and a padlocked mesh cage inside, and a steel door in the end wall",
      "Design visualisation of the long side of a grey steel container with its rolling shutter raised over a steel counter on brackets, showing steel shelving with tool boxes, a pegboard of spanners and screwdrivers, a padlocked mesh cage and more shelving under tube lights",
      "Design visualisation of a grey corrugated steel container roof from overhead, with a steel counter projecting along one long side, on a concrete pad in a gravel yard",
      "Design visualisation of the plain corrugated long wall of a grey steel container with no openings, standing on concrete blocks in a gravel yard",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      // Identified as a design visualisation in the hidden alt only; the hover tooltip drops the words.
      expect({ src, visualisation: alt.startsWith(DESIGN_VISUALISATION_ALT_PREFIX) }).toEqual({ src, visualisation: true });
      const title = imageTitleFromAlt(alt);
      expect({ src, titleWording: /visuali[sz]ation/i.test(title), capital: /^[A-Z]/.test(title) }).toEqual({ src, titleWording: false, capital: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real/i.test(alt) }).toEqual({ src, photoOrLabel: false });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    // The one visible disclosure is a discreet gallery-level note under the thumbnails, outside the images
    // (owner, 2026-12-18), shown word for word: nothing overlaid on a picture, no badge or caption label.
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("Images are design visualisations and may differ in detail from the specifications on this page.");
    expect(visibleImageCaption(note)).toBe(note);
  });

  it("shows no Made to Order pill on its own page (owner, 2026-12-18), and stays enquiry-only", () => {
    expect(isPurchasable(ID)).toBe(false);
    expect(showsAvailabilityPill(SKU, isPurchasable(ID))).toBe(false);
  });

  it("stays out of the portable cabin range (cargo containers are not part of it)", () => {
    expect(rangeGroupOf(product)).toBeUndefined();
  });
});

describe("Cargo Storage & Shipping Containers category: the tool crib is listed as supplied on enquiry", () => {
  const landing = resolveCategoryLanding(CARGO, products, categories)!;

  it("lists it in the comparison table with no online price, after every priced listing", () => {
    const rows = landing.models;
    const row = rows.find((m) => m.id === ID)!;
    expect(row).toBeDefined();
    expect({ name: row.name, price: row.priceLabel, size: row.size }).toEqual({
      name: "Tool Store Container with Issue Counter",
      price: undefined,
      size: "20 × 8 ft (160 sq ft)",
    });
    const lastPriced = rows.map((m) => m.priceLabel !== undefined).lastIndexOf(true);
    expect(rows.indexOf(row)).toBeGreaterThan(lastPriced);
  });

  it("names it in the intro without changing the count of listings sold online", () => {
    const intro = landing.intro.join(" ");
    // One sentence names every enquiry-only listing in the category: since 2026-12-21 the Used 20 ft As-Is
    // container (POC-SC-KRMG, id 29) is enquiry-only too, and the four used and refurbished containers ids 30-33
    // (owner C6 option A) as well. The enquiry-only rental (id 18) has its own sentence.
    expect(intro).toContain(
      "The Used 20 ft Shipping Container (As-Is Grade), Refurbished 20 ft Shipping Container (Premium), Refurbished 20 ft Shipping Container (Industrial), Used 20 ft Shipping Container (Wind & Water Tight), Refurbished 20 ft Shipping Container and Tool Store Container with Issue Counter are supplied on enquiry, with transport and placement quoted for your site.",
    );
    // The outright-sale count follows isOutrightSale(), so the tool crib is not counted as sold online:
    // the count is the same with and without it.
    const withoutIt = resolveCategoryLanding(CARGO, products.filter((p) => p.id !== ID), categories)!;
    const count = (s: string) => s.match(/All (\d+) outright-sale listings have one fixed price/)?.[1];
    expect(count(intro)).toBeDefined();
    expect(count(intro)).toBe(count(withoutIt.intro.join(" ")));
    // Never called a buying guide.
    expect(intro).not.toMatch(/Tool Crib[^.]*buying guide/);
  });

  it("without an enquiry-only listing the intro is word for word what it was", () => {
    // Every enquiry-only listing left out: the tool crib and the containers ids 29-33.
    const enquiryOnly = new Set([ID, "29", "30", "31", "32", "33"]);
    const withoutIt = resolveCategoryLanding(CARGO, products.filter((p) => !enquiryOnly.has(p.id)), categories)!;
    expect(withoutIt.intro.join(" ")).not.toContain("supplied on enquiry");
    expect(withoutIt.intro.join(" ")).toContain(
      "Cargo Storage Containers and Cargo Containers are buying guides with no single price: they compare sizes and grades, and link to the priced listings. Containers converted into offices, homes or cafés are priced by quotation.",
    );
  });
});
