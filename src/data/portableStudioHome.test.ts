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
  PORTABLE_STUDIO_FAQS,
  PORTABLE_STUDIO_LAYOUT,
  PORTABLE_STUDIO_SITE_PREPARATION,
  PORTABLE_STUDIO_SIZE_ROW,
  PORTABLE_STUDIO_UPGRADES,
} from "@/components/products/PortableStudioHomeContent";

/**
 * Portable Studio House, 30 × 12 ft (id 57, POC-PSH-3012): the owner's page copy and images, 2026-12-17.
 * Listed as "30 × 12 ft Portable Studio Home" until the owner approved its keyword-led name, title and lead
 * keyword the same day (slug unchanged).
 *
 * Owner decisions the page rests on (2026-12-17):
 *   - "Approve, show ₹6,31,300": enquiry-only with "Request a Site Quote" (no cart, no JSON-LD offer, no
 *     feed item), showing ONE GST-inclusive ex-works price as page content only; the standard studio is
 *     covered ex-works, and transport, unloading, placement, the base, utility connections and upgrades
 *     are itemised in the written quotation;
 *   - "All 4: order 1, 2, 4, 3": the front corner, the living area toward the kitchen, the front straight
 *     on and the plain back wall, with alt text and no label;
 *   - "Add one included-items note": one gallery sentence saying the furniture, appliances and upper
 *     kitchen cabinets in the views are not part of the standard price;
 *   - "Prefab Homes": filed beside the Family Prefab Home 2BHK, with the category intro counting only
 *     the designs sold online.
 * Only the GST-inclusive price is published.
 */

const ID = "57";
const SKU = "POC-PSH-3012";
const SLUG = "portable-studio-home-30x12";
const PREFAB_HOMES = "prefab-homes";

/** The owner's order: front corner, living area toward the kitchen, front straight on, plain back wall. */
const GALLERY = [
  "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front-corner.webp",
  "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-living-kitchenette.webp",
  "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front.webp",
  "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-back.webp",
];

/** sha256 of the files the owner dropped (cabin (1), (2), (4), (3)). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const DROPPED_SHA256 = [
  "e0ed5f99ed2410c9e8cf627586fb836cf798244ea9587833268b559a02efae6f",
  "91d3959c32928a5424203fb7bfd7fe75611b7cf228aa124626d09e120241dcab",
  "c7b724f5ee20411a059a9a84eeb32617abeef5dc8a88d67f06e86a8572e31db7",
  "b7265fc344386ce4e23999f4f367bb094183b5ca83aede7340e30fa7c713064f",
];

const INTRO =
  "The 30 × 12 ft Portable Studio House gives you a place to stay on your own plot, with an open living and sleeping area, a kitchenette and a separate bathroom. It suits overnight stays on a farm, a guest room beside the family home, or a first unit for a resort property. We finish it at our factory and deliver it as one module.";
const INTRO_FIRST_SENTENCE =
  "The 30 × 12 ft Portable Studio House gives you a place to stay on your own plot, with an open living and sleeping area, a kitchenette and a separate bathroom.";
const GALLERY_NOTE = "Furniture, appliances and upper kitchen cabinets shown are not part of the standard price.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableStudioHomeContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Portable Studio House, 30 × 12 ft (POC-PSH-3012): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the prefab homes", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Portable Studio House, 30 × 12 ft",
      category: PREFAB_HOMES,
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Tool Crib & Issue Counter Container (id 54), so every existing product keeps its
    // position. Relative, not "last": ids 55 and 56 (on their own branches) may land before it.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "54"));
    expect(products.findIndex((p) => p.id === "54")).toBeGreaterThan(-1);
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
    expect(c.h1Title).toBe("Portable Studio House, 30 × 12 ft");
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 60 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Portable Studio House 30 × 12 ft, Kitchenette & Bathroom");
    expect(seo.title.length).toBeLessThanOrEqual(60);
    expect(product.description).toBe(INTRO);
    // The meta and JSON-LD description: the introduction's first sentence, word for word, within the snippet.
    expect(INTRO.startsWith(INTRO_FIRST_SENTENCE)).toBe(true);
    expect(seo.description).toBe(INTRO_FIRST_SENTENCE);
    expect(seo.description.length).toBeLessThanOrEqual(160);
  });

  it("leaves the prefab home, 1BHK, 2BHK, villa, farm stay and cottage terms to the pages that own them (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    expect(keywords[0]).toBe("portable studio house");
    for (const k of keywords) {
      expect({ k, studio: /\bstudio\b/i.test(k) }).toEqual({ k, studio: true });
      expect({ k, otherTerm: /\b2\s?bhk\b|\b1\s?bhk\b|\bvilla\b|farm ?stay|cottage|^prefab (homes?|houses?)$/i.test(k) }).toEqual({ k, otherTerm: false });
    }
    // "Farm stay" is left to the Portable Farm Stay Room listing (its own branch, 2026-12-17): the owner's
    // copy names farm stays in the body, but the title, H1 and meta description do not target them.
    expect(`${seo.title} ${seo.h1} ${seo.description}`).not.toMatch(/farm/i);
    // Owner, 2026-12-17: every place the page names the listing says "House" (keyword-led name); the
    // search variant "portable studio home" stays in the keywords (not checked here).
    const named = [
      JSON.stringify({ n: product.name, d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify({ t: seo.title, h: seo.h1, d: seo.description }),
      JSON.stringify(getCommerce(ID)),
      content.replace(/\/\*[\s\S]*?\*\//g, ""),
    ].join(" ");
    expect(named).not.toMatch(/studio\s+home/i);
    expect(prose(content)).toContain("Portable Studio House — 360 sq ft, factory-finished");
    // No other product page targets a studio house or home.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /studio home|studio house|portable studio|prefab studio|studio cabin/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("30 × 12 ft (360 sq ft)");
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
    // The Prefab Homes line (farmhouses, resorts, weekend homes, guest houses) already fits the studio.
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
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i,
    );
    // Nothing promises free delivery, a delivery window or an installation time.
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch|one[- ]day|one[- ]week|\d+\s*(days?|weeks?)\b/i);
  });
});

describe("Portable Studio House, 30 × 12 ft: the owner-approved ex-works price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹6,31,300", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(535_000);
    expect(sellPrice(price.basePrice)).toBe(631_300);
    expect(packagePriceInclGst(price)).toBe("₹6,31,300");
    expect(packagePriceLine(price)).toBe("Ex-works price · ₹6,31,300 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, as the copy below says", () => {
    expect(price.covers).toBe("The displayed price covers the standard studio ex-works.");
    expect(price.quotedSeparately).toBe(
      "Your written quotation itemises transport to your PIN code, unloading and placement, the base, utility connections and any upgrades you choose.",
    );
    expect(prose(content)).toContain(price.covers);
    expect(prose(content)).toContain(price.quotedSeparately);
  });

  it("is shown only while the studio is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    // Once, in the size table: the copy's price sentence names no figure ("The displayed price covers …").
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
    const allowed = new Set(["535_000", "535000", "6,31,300", "631300", "631_300", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableStudioHomeContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PSH-3012"')[0].split("Portable Studio House, 30 × 12 ft (id 57)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "57", sku: "POC-PSH-3012"')[0].split("PORTABLE STUDIO HOUSE, 30 × 12 FT")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "57",')[0].split("PORTABLE STUDIO HOUSE, 30 × 12 FT")[1] ?? "",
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

describe("Portable Studio House, 30 × 12 ft: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Size and price",
      "Portable Studio House — 360 sq ft, factory-finished",
      "Layout and standard fit-out",
      "Optional upgrades",
      "Delivery and site preparation",
      "The displayed price covers the standard studio ex-works.",
      "Your written quotation itemises transport to your PIN code, unloading and placement, the base, utility connections and any upgrades you choose.",
      "Share your site PIN code, plot dimensions and intended use to receive the layout and an itemised quotation.",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
    // "ex-works" is bold, as in the owner's copy.
    expect(content).toContain('data-listed-price-line={SKU}>ex-works</strong>');
  });

  it("has the owner's layout, upgrades and site-preparation text, word for word", () => {
    expect(PORTABLE_STUDIO_LAYOUT).toEqual([
      "The bathroom sits at one end and comes tiled and plumbed, with a WC, shower and washbasin. Beside it, the kitchenette includes a counter, sink, hob provision, countertop sockets and a window above the counter. The remaining open area gives you room to arrange a bed, sofa, table and wardrobe.",
      "The standard finish includes insulated sandwich-panel walls and roof, finished flooring over a cement-board deck, windows with mesh screens and grilles, and a lockable entrance door. Lights, fans, switches and sockets come fitted and wired to an MCB distribution board.",
    ]);
    // Quoted on request: none carries a price.
    expect(PORTABLE_STUDIO_UPGRADES).toEqual([
      "Upper and lower kitchen cabinets",
      "Air-conditioning unit, with an AC sleeve and power point provided",
      "Furniture package with a bed, wardrobe, table and chairs",
      "Timber or composite front deck with a step and railing",
    ]);
    expect(PORTABLE_STUDIO_SITE_PREPARATION).toBe(
      "The studio needs a level prepared base, a water supply, a drain or septic connection and single-phase power. We provide a base and service connection drawing with the quotation. The module travels on one truck and is lifted into place. We confirm the placement and connection schedule after reviewing access for the truck and lifting equipment, the base and utility readiness.",
    );
  });

  it("has the owner's size table row: size, floor area, price including GST, best suited for", () => {
    expect(PORTABLE_STUDIO_SIZE_ROW).toEqual({
      size: "30 × 12 ft",
      floorArea: "360 sq ft",
      bestFor:
        "Farm stays, guest accommodation and weekend use. Includes an open living and sleeping area, a kitchenette and a separate bathroom.",
    });
    expect(content).toContain("const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Floor area", "{PRICE_HEADING}", "Best suited for"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
    expect(content).toContain('<span className="sm:hidden text-muted-foreground">Floor area: </span>');
  });

  it("has the owner's two FAQs, the 2BHK linked once in the second, and one quote button to the contact page", () => {
    expect(PORTABLE_STUDIO_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Does the studio need building approval?",
        "Approval requirements depend on the plot, land use and local authority. Check the requirements for your site before placement. We can provide the drawings and specifications for your application.",
      ],
      [
        "Can I place two studios together?",
        "Two studios can be arranged side by side or end to end, each with its own entrance, bathroom and kitchenette. For a single connected two-bedroom layout, see the Family Prefab Home 2BHK.",
      ],
    ]);
    const links = PORTABLE_STUDIO_FAQS.filter((f) => f.link);
    expect(links).toHaveLength(1);
    const link = links[0].link!;
    // The link words appear once in the answer, and point at the live 2BHK page.
    expect(links[0].a.split(link.text)).toHaveLength(2);
    expect(link.text).toBe(getProductById("4")!.name);
    expect(link.href).toBe(getProductDetailPath(getProductById("4")!));
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
    expect(content.match(/family-prefab-home-2bhk/g)).toHaveLength(1);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableStudioHomeContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableStudioHomeContent /></div>}`);
  });
});

describe("Portable Studio House, 30 × 12 ft: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 2:1)", () => {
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
      "Single-storey studio module seen from a front corner, with cream profiled-sheet walls in a dark frame, a dark metal roof, a wide sliding window with a curtain, a dark entrance door in a timber-clad surround under a small awning, concrete steps and a smaller window, standing on concrete blocks in a gravel yard",
      "Inside a studio module: a grey sofa, coffee table and floor lamp beside a wide sliding window, a ceiling fan, a galley kitchen along the opposite wall with upper and lower cabinets, a sink and a fridge, and a corridor leading to a bed at the far end",
      "Front of a studio module straight on, with a wide sliding window, a dark entrance door in a timber-clad surround under a small awning, concrete steps and a smaller window, on concrete blocks in a gravel yard",
      "Plain long wall of a studio module with cream profiled-sheet cladding in a dark frame and no openings, standing on concrete blocks in a gravel yard",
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

describe("Prefab Homes category: the studio is listed as supplied on enquiry", () => {
  const landing = resolveCategoryLanding(PREFAB_HOMES, products, categories)!;
  // Other enquiry-only homes may join the category (the Portable 1BHK House, 40 × 12 ft is being prepared on
  // its own branch, 2026-12-17), so the assertions follow every listing with no online price, not only
  // this one, and "without" drops them all.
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
      name: "Portable Studio House, 30 × 12 ft",
      price: undefined,
      size: "30 × 12 ft (360 sq ft)",
    });
    const lastPriced = rows.map((m) => m.priceLabel !== undefined).lastIndexOf(true);
    expect(rows.indexOf(row)).toBeGreaterThan(lastPriced);
  });

  it("names it in the intro without counting it as sold online", () => {
    expect(quotedNames).toContain("Portable Studio House, 30 × 12 ft");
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
    expect(faq(landing)).toContain("Portable Studio House, 30 × 12 ft is listed as 30 × 12 ft (360 sq ft), supplied on enquiry");
    expect(faq(withoutIt)).not.toContain("supplied on enquiry");
    // Every other FAQ is word for word the same with and without the studio.
    const others = (l: typeof landing) => l.faqs.filter((f) => !f.question.startsWith("What is the difference")).map((f) => [f.question, f.answer]);
    expect(others(landing)).toEqual(others(withoutIt));
  });
});
