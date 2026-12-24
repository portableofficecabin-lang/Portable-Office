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
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { OFF_FEED_PRODUCT_PAGE_META } from "./offFeedProductPageMeta";
import { sellPrice } from "@/lib/pricing/gst";
import {
  DRIVER_REST_DISPATCH_FAQS,
  DRIVER_REST_DISPATCH_ROOMS,
  DRIVER_REST_DISPATCH_SIZE_ROW,
} from "@/components/products/DriverRestDispatchCabinContent";

/**
 * Driver Rest Room Cabin for Warehouses (id 56, POC-DRDC-2010): the owner's page copy and images, 2026-12-17.
 *
 * Owner decisions the page rests on (2026-12-17):
 *   - "Approve, show ₹3,39,840": enquiry-only with "Request a Site Quote" (no cart, no JSON-LD offer, no
 *     feed item), showing ONE GST-inclusive ex-works price as page content only, with the fit-out as
 *     written (the cabin and the specified dispatch fit-out; transport, unloading, placement and the
 *     cooler's external water connection quoted separately). The draft's word "Proposed" is not shown;
 *   - "All 3: order 3, 1, 2": the outside from a front corner, the waiting room inside and the end door,
 *     with alt text only (no label, caption or note). No floor plan was supplied;
 *   - "Keep my copy as written" (2026-12-17), replaced on 2026-12-22 by "Text to match pictures": the copy
 *     now names only what the three views show (one room, a perforated steel bench, a charging shelf,
 *     two barred sliding windows, a ceiling fan and tube light, a counter across the far end, an end-wall
 *     door under a small canopy with steel steps). The separate dispatch room, internal window, seating on
 *     two walls, notice board, water-cooler point and outdoor bench are gone. The price was kept as
 *     approved, for the owner to confirm against the fit-out as now described.
 * Only the GST-inclusive price is published.
 */

const ID = "56";
const SKU = "POC-DRDC-2010";
const SLUG = "driver-rest-dispatch-cabin";

/** The owner's order: outside from a front corner, waiting room inside, end door. */
const GALLERY = [
  "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-three-quarter.webp",
  "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-interior.webp",
  "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-entrance.webp",
];

const INTRO =
  "Give drivers a shaded place to wait, charge their phones and collect paperwork while their vehicle is called forward. This 20 × 10 ft insulated cabin is one room, with a steel bench and charging points for drivers and a dispatch counter for the clerk at the far end. It suits warehouses, transport yards, depots and freight terminals.";

/** Things the copy once claimed that none of the three views shows (owner, 2026-12-22: "Text to match pictures"). */
const UNSEEN =
  /outdoor bench|outdoor waiting|roof extension|dispatch room|internal (sliding )?window|two walls|notice board|cooler|document rack|lockable cupboard|yard-facing|service windows/i;

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/DriverRestDispatchCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");
/** The component's own text, without its doc comments. */
const ownProse = prose(content.replace(/\/\*[\s\S]*?\*\//g, ""));

describe("Driver Rest Room Cabin for Warehouses (POC-DRDC-2010): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the portable cabins", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Driver Rest Room Cabin for Warehouses",
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Prefab Toilet & Bathroom Block for Labour Camps (id 53), so every existing product keeps
    // its position. Relative, not "last": ids 54 and 55 (each on its own branch) may merge either side.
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
    expect(c.h1Title).toBe("Driver Rest Room Cabin for Warehouses");
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Driver Rest Room Cabin, 20 × 10 ft, with Dispatch Counter");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("targets driver and dispatch terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("driver rest room cabin");
    for (const k of keywords) {
      expect({ k, ownTerm: /\bdriver\b|\bdispatch\b/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: /portable cabin|porta cabin|security cabin|gate cabin|site office|container office/i.test(k) }).toEqual({
        k,
        otherTerm: false,
      });
    }
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /driver rest|driver waiting|dispatch cabin|dispatch room/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("20 × 10 ft (200 sq ft)");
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
      "Driver waiting rooms with a dispatch counter, for warehouses, transport yards, depots and freight terminals",
    );
  });

  it("names nothing the three views do not show, anywhere in its own text (owner, 2026-12-22)", () => {
    const sources = {
      product: JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      meta: JSON.stringify(OFF_FEED_PRODUCT_PAGE_META[SKU]),
      application: getProductApplication(product.categorySlug, SLUG) ?? "",
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      copy: ownProse,
    };
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unseen: text.match(UNSEEN)?.[0] ?? null }).toEqual({ source, unseen: null });
    }
    // One room: the counter is in the same room as the bench, and the computer on it is not part of the package.
    expect(ownProse).toContain("A counter across the far end of the same room");
    expect(ownProse).toContain("Computer equipment is not included.");
    // The one fan and one light the interior shows, not "fans" and "lights".
    expect(`${sources.product} ${ownProse}`).not.toMatch(/\b(fans|lights)\b/i);
  });

  it("states no city, certification, warranty, lifespan, seat count or delivery window in its own text", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      ownProse,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|warrant\w*|guarantee\w*|lifespan|life span|service life|years?)\b/i);
    expect(own).not.toMatch(
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i,
    );
    // Nothing promises free delivery or a delivery window ("dispatch" here names the room, not a delivery).
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch(ed)? (in|within)\b|\d+\s*(working )?days/i);
    // The seat count stays a planning estimate until a floor plan confirms it: no number of seats is stated.
    expect(own).not.toMatch(/\bseats\b|\bseater\b/i);
    // The owner approved the price, so the draft's "Proposed" is not shown.
    expect(own).not.toMatch(/proposed/i);
  });
});

describe("Driver Rest Room Cabin for Warehouses: the owner-approved ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹3,39,840", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(288_000);
    expect(sellPrice(price.basePrice)).toBe(339_840);
    expect(packagePriceInclGst(price)).toBe("₹3,39,840");
    expect(packagePriceLine(price)).toBe("Ex-works base price · ₹3,39,840 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, as the copy below says", () => {
    expect(price.covers).toBe(
      "The ex-works package includes the cabin and its fit-out: the steel bench, the charging shelf with sockets and USB points, the dispatch counter, the barred sliding windows, the ceiling fan, the tube light, and the entrance steps and canopy.",
    );
    expect(price.quotedSeparately).toBe("Transport, unloading and placement are quoted separately.");
    expect(ownProse).toContain(price.covers);
    expect(ownProse).toContain(price.quotedSeparately);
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
    const allowed = new Set(["288_000", "288000", "3,39,840", "339840", "339_840", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "DriverRestDispatchCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-DRDC-2010"')[0].split("Driver Rest Room Cabin for Warehouses (id 56)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "56", sku: "POC-DRDC-2010"')[0].split("DRIVER REST & DISPATCH CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "56",')[0].split("DRIVER REST & DISPATCH CABIN")[1] ?? "",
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

describe("Driver Rest Room Cabin for Warehouses: the owner's copy below the gallery", () => {
  it("keeps the owner's sections, in order, with the layout text matched to the views", () => {
    const sentences = [
      "Size and price",
      "How the cabin is arranged",
      "The cabin uses a mild-steel frame, insulated sandwich panels and a sloped sheet roof.",
      "It arrives wired with a tube light, a ceiling fan, sockets with USB points and an MCB distribution board.",
      "The final site layout confirms which way the door and windows face.",
      "Package and site quotation",
      "The ex-works package includes the cabin and its fit-out: the steel bench, the charging shelf with sockets and USB points, the dispatch counter, the barred sliding windows, the ceiling fan, the tube light, and the entrance steps and canopy.",
      "Transport, unloading and placement are quoted separately.",
      "Share your delivery PIN code, peak number of waiting drivers and a sketch of the vehicle queue.",
      "We’ll confirm the seating, the counter position and placement requirements in your written quotation.",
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

  it("has the one room's three parts under \"How the cabin is arranged\", as the views show them", () => {
    expect(DRIVER_REST_DISPATCH_ROOMS.map((r) => [r.title, r.text])).toEqual([
      [
        "Driver waiting area.",
        "A perforated steel bench gives drivers a place to sit. A wall shelf below sockets with USB points keeps phones charging within reach, and two barred sliding windows on the long wall look out on the yard. A ceiling fan and a tube light serve the room.",
      ],
      [
        "Dispatch counter.",
        "A counter across the far end of the same room gives the clerk space for a computer and paperwork, so drivers collect gate passes, keys and signed challans without leaving the cabin. Computer equipment is not included.",
      ],
      [
        "Entrance.",
        "A door in the end wall opens under a small sheet canopy on steel brackets, with chequer-plate steel steps down to the yard.",
      ],
    ]);
    // Rendered as a list, before the build paragraph.
    expect(ownProse.indexOf("{ROOMS.map(")).toBeGreaterThan(ownProse.indexOf("How the cabin is arranged"));
    expect(ownProse.indexOf("{ROOMS.map(")).toBeLessThan(ownProse.indexOf("The cabin uses a mild-steel frame"));
  });

  it("has the owner's size table row: size, floor area, base price including GST", () => {
    expect(DRIVER_REST_DISPATCH_SIZE_ROW).toEqual({
      size: "20 × 10 ft",
      floorArea: "200 sq ft inside",
      floorAreaNote: "in one room",
    });
    expect(content).toContain("const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Floor area", "{PRICE_HEADING}"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
    expect(content).toContain('<span className="sm:hidden">Floor area: </span>');
  });

  it("has two FAQs and one quote button to the contact page", () => {
    expect(DRIVER_REST_DISPATCH_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can the dispatch counter be in a separate room?",
        "Yes. The standard cabin is one room, with the counter across the far end. A partition with a service window, or a second door for the clerk, can be quoted on request.",
      ],
      [
        "Can the cabin be air-conditioned?",
        "Yes. The standard build is insulated and fan-cooled. Air conditioning can be quoted for the whole cabin.",
      ],
    ]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<DriverRestDispatchCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><DriverRestDispatchCabinContent /></div>}`);
  });
});

describe("Driver Rest Room Cabin for Warehouses: images", () => {
  it("shows the owner's three views in the owner's order, whole (they are 16:9, 2:1 and 3:2)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-entrance.webp": "7d897cc76f960328855497944c0ccc7c45f0f877d5bacbda86d428ad5fb6454e",
      "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-interior.webp": "1ccf84a425d84be4832774584f84a338214daff94816984093cbebd2a94e52b9",
      "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-three-quarter.webp": "5946592accfbb276f5f373a8d8d3de0173968d5fd5adf9806529d5c928b8e39e",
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

  it("gives each view alt text that names only what it shows, never a photo or a size, with no label or note", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Green corrugated cabin in a grey steel frame, seen from a front corner in a warehouse yard, with two barred sliding windows along the long side and an open door in the end wall under a small sheet awning, with steel steps and a steel bench visible inside",
      "Inside a cabin with wood-finish wall panels: a perforated steel bench, a wall shelf below socket and USB outlets, barred sliding windows looking out on a truck in a warehouse yard, a ceiling fan, a tube light, and a desk with a computer monitor at the far end",
      "End wall of a green corrugated cabin straight on, with an open door under a small sheet awning, steel chequer-plate steps and a steel bench against a wood-finish wall inside, in a warehouse yard",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real/i.test(alt) }).toEqual({ src, photoOrLabel: false });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b/.test(alt) }).toEqual({ src, size: false });
      // The views show no outdoor bench and no separate dispatch room, so no alt claims them.
      expect({ src, unseen: /outdoor|dispatch|roof extension|partition|notice board/i.test(alt) }).toEqual({ src, unseen: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });
});

describe("Driver Rest Room Cabin for Warehouses: the portable cabin range card", () => {
  it("joins Office & Site with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: "Driver Rest Room Cabin for Warehouses",
      size: "20 × 10 ft (200 sq ft)",
      construction: "Mild-steel frame with insulated sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
