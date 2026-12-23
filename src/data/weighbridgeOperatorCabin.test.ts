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
  WEIGHBRIDGE_CABIN_FAQS,
  WEIGHBRIDGE_CABIN_FIT_OUT,
  WEIGHBRIDGE_CABIN_SITE_QUOTE,
  WEIGHBRIDGE_CABIN_SIZE,
} from "@/components/products/WeighbridgeOperatorCabinContent";

/**
 * Weighbridge Operator Cabin, 10 × 8 ft (id 63, POC-WOC-1008): the owner's page copy and images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 63, SKU POC-WOC-1008, Office & Site, enquiry-only with "Request a
 *     Site Quote", never in the Merchant feed, the gallery free of visible labels, and the focus terms
 *     weighbridge operator cabin, weighbridge cabin and weigh bridge cabin;
 *   - owner, 2026-12-19, "Approve, show ₹1,52,220": one display-only GST-inclusive base price, after the
 *     check the copy asked for against the security cabins in the Merchant feed;
 *   - owner, 2026-12-19, "All 5: order 2, 1, 3, 4, 5": the exterior from the front corner, the interior,
 *     the front, the back and the roof from above (no floor plan was supplied);
 *   - owner, 2026-12-19, "Match the pictures": the console desk along the back wall, the deck-facing
 *     sliding window in the side wall beside it, the steel door beside a wide sliding window in the front
 *     wall, and a three-drawer pedestal; the copy's fittings (document tray, printer shelf, UPS bay, cable
 *     ducts) stay as listed, and the alts follow the pictures (concrete blocks, not a steel stand);
 *   - owner, 2026-12-19, "Add one note": one gallery note naming what the views show that the standard
 *     price does not include (the computer, weighing indicator and office chair).
 * Only the GST-inclusive price is published: the tax breakdown and the benchmark stay off the page.
 */

const ID = "63";
const SKU = "POC-WOC-1008";
const SLUG = "weighbridge-operator-cabin";
const NAME = "Weighbridge Operator Cabin, 10 × 8 ft";

/** The order the owner chose: front corner (the cleaned -v2 copy since 2026-12-23), interior, front, back, roof from above. */
const GALLERY = [
  "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter-v2.webp",
  "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-interior.webp",
  "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-front.webp",
  "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-rear.webp",
  "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-roof.webp",
];

const INTRO =
  "This 10 × 8 ft fitted cabin puts the truck platform and weighing equipment in the operator’s line of sight. A full-width console desk runs along the back wall, a sliding window beside it overlooks the weighing deck, and a stainless-steel tray at that window lets the operator hand weighing slips to drivers.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/WeighbridgeOperatorCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Weighbridge Operator Cabin (POC-WOC-1008): an enquiry-only listing", () => {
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

  it("uses the owner's H1, meta title and meta description, and the introduction (matched to the pictures) as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Weighbridge Operator Cabin, 10 × 8 ft, with Console Desk");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "10 × 8 ft weighbridge operator cabin with a console desk, three-sided glazing, floor cable ducts and a document tray. ₹1,52,220 incl. GST.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets weighbridge terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead.
    expect(keywords.slice(0, 3)).toEqual(["weighbridge operator cabin", "weighbridge cabin", "weigh bridge cabin"]);
    expect(keywords).toHaveLength(8);
    for (const k of keywords) {
      expect({ k, ownTerm: /weigh\s?bridge/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own, including the ids 64–66 claimed on other branches on 2026-12-19
      // (electrical control room, retail showroom, salon).
      expect({
        k,
        otherTerm:
          /security cabin|guard cabin|office cabin|site office|portable cabin|porta cabin|container|control room|electrical control|switchgear|mcc panel|panel room|showroom|salon|parlou?r|beauty|driver rest|dispatch/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    const own = `${seo.title} ${seo.h1 ?? ""}`;
    expect(own).not.toMatch(/control room|electrical control|switchgear|mcc panel|panel room|showroom|salon|parlou?r|beauty/i);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /weigh\s?bridge/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("10 × 8 ft (80 sq ft)");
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
      "Operator cabins beside truck weighbridges, with the platform and weighing equipment in the operator’s line of sight",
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
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are upper case; case-sensitive, so "period is 2–3 weeks" is not read as an IS code.
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The one place named is the owner's own yard, in the price sentence, as written.
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore"]);
  });
});

describe("Weighbridge Operator Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹1,52,220", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(129_000);
    expect(sellPrice(price.basePrice)).toBe(152_220);
    expect(packagePriceInclGst(price)).toBe("₹1,52,220");
    expect(packagePriceLine(price)).toBe("Base price · ₹1,52,220 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words", () => {
    expect(price.covers).toBe(
      "The displayed base price covers the fitted cabin ex-works from our Bangalore yard. The weighbridge vendor supplies the indicator, PC, printer and UPS.",
    );
    expect(price.quotedSeparately).toBe("Transport, lifting, placement and the plinth or steel stand are quoted separately.");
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
    // The delivery section repeats the price record's own sentences, never a typed copy of them.
    expect(content).toContain("{price && <p>{`${price.covers} ${price.quotedSeparately}`}</p>}");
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
    const allowed = new Set(["129_000", "129000", "1,52,220", "152220", "152_220", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "WeighbridgeOperatorCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-WOC-1008"')[0].split("Weighbridge Operator Cabin (id 63)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "63", sku: "POC-WOC-1008"')[0].split("WEIGHBRIDGE OPERATOR CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "63",')[0].split("WEIGHBRIDGE OPERATOR CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"63": {')[0].split("Weighbridge Operator Cabin (id 63)")[1] ?? "",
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

describe("Weighbridge Operator Cabin: the owner's copy below the gallery", () => {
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
    expect(WEIGHBRIDGE_CABIN_SIZE).toEqual({ external: "10 × 8 ft", footprint: "80 sq ft" });
  });

  it("matches the pictures: console along the back wall, deck window beside it, door in the front wall, three-drawer pedestal", () => {
    expect(WEIGHBRIDGE_CABIN_FIT_OUT.map((f) => f.lead)).toEqual([
      "Operator console",
      "Deck-facing window",
      "Front and side visibility and access",
      "Cabin fittings",
      "Cable routing",
    ]);
    expect(WEIGHBRIDGE_CABIN_FIT_OUT[0].text).toBe(
      "A full-width, 30 in-deep desk along the back wall, with cable cut-outs, a printer shelf, a floor-level UPS bay and a three-drawer pedestal.",
    );
    expect(WEIGHBRIDGE_CABIN_FIT_OUT[1].text).toBe(
      "A toughened-glass, two-panel sliding window in the side wall beside the desk, overlooking the weighing deck, with a stainless-steel document tray for handing weighing slips to drivers.",
    );
    expect(WEIGHBRIDGE_CABIN_FIT_OUT[2].text).toBe(
      "A steel entrance door with a lever lock in the front wall, beside a wide two-panel sliding window, and a sliding window in the opposite side wall.",
    );
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Operator Desk")).toBe("Full-width, 30 in-deep console desk along the back wall, with a three-drawer pedestal");
    expect(spec("Entrance")).toBe("Steel door with a lever lock in the front wall");
    // Everything a buyer reads (and the alts) drops the copy's layout the pictures do not show: no rear
    // door, no console under a front window, no 8 ft front window with a 2 ft sliding section, no
    // two-drawer pedestal. The steel stand stays only as the option the copy lists (and its FAQ).
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(/rear (steel )?(entrance )?door|beneath the front window|under the front window|8 ft-wide|2 ft sliding section|two-drawer/i);
    for (const src of GALLERY) expect(getImageAltText(src)).not.toMatch(/steel stand/i);
  });

  it("has the copy's delivery paragraph and five FAQs, the first matched to the pictures", () => {
    expect(WEIGHBRIDGE_CABIN_SITE_QUOTE).toBe(
      "Share your delivery PIN code, cabin position, direction of truck travel and equipment layout. We’ll confirm the window orientation, console arrangement and cable entry positions in your written quotation. The indicative fabrication period is 2–3 weeks, subject to the agreed fit-out and production schedule.",
    );
    expect(WEIGHBRIDGE_CABIN_FAQS.map((f) => f.q)).toEqual([
      "Which way should the cabin face?",
      "Can the cabin sit at ground level?",
      "Does it include a toilet?",
      "Can two operators use the cabin?",
      "Can the cabin be relocated?",
    ]);
    expect(WEIGHBRIDGE_CABIN_FAQS[0].a).toBe(
      "The side window beside the desk should face the weighing deck. Share the traffic direction and the side on which you plan to hand slips to drivers so we can orient the document tray and mirror the layout if needed.",
    );
    // The specification table is the page's Specifications table, row for row (12 rows with the layout rows).
    expect(product.specifications).toHaveLength(12);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "10 × 8 ft" });
    expect(product.specifications[1]).toEqual({ label: "Gross Footprint", value: "80 sq ft" });
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<WeighbridgeOperatorCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><WeighbridgeOperatorCabinContent /></div>}`);
  });
});

describe("Weighbridge Operator Cabin: images", () => {
  it("shows the owner's five views in the order the owner chose, whole", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    const unedited = "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter.webp";
    expect(product.images).not.toContain(unedited);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(unedited);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", unedited)));
    expect(served.droppedSha256).toBe("a9f7461b5e2715a807f5eaaa2a420b0e3e193b54681461e3e0b3d788913d27ee");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-front.webp": "cbfe2f69924f92c99beec851a44792fd98b27b853b6be56bb4f2a84221626dca",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-interior.webp": "aeecb9e5fa4fd1cb6fc92ef73ae63e3a154f45349cb61674b1e1758f40b7d52a",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-rear.webp": "957426388cc7568829c4b068efd6bb60e20a70554767cb655b998f1338026270",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-roof.webp": "32a52743369add1e362c2aee74481f0d85142f3d5306ed12bb4836e5a9f8fdd9",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter-v2.webp": "9b1ee09b93b2c8e70ede7b67af1ce87a8aa2ede1a54a1697d23f3e3e44040263",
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

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "10 × 8 ft weighbridge operator cabin on concrete blocks beside a truck weighing platform",
      "Operator console along the back wall with weighing equipment, beside the side window overlooking the weighbridge approach",
      "Front of the weighbridge operator cabin with a steel entrance door and a wide sliding window, on concrete blocks beside the weighing platform",
      "Plain back wall of the weighbridge operator cabin on concrete blocks beside the weighing platform",
      "Weighbridge operator cabin seen from above, with a lifting lug at each roof corner, beside the weighing platform",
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

  it("carries the one included-items note the owner chose, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The computer, weighing indicator and office chair shown are not part of the standard cabin price.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Weighbridge Operator Cabin: the portable cabin range card", () => {
  it("joins Office & Site with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "10 × 8 ft (80 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
