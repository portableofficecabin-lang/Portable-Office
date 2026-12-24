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
  PORTABLE_SALON_DELIVERY,
  PORTABLE_SALON_FAQS,
  PORTABLE_SALON_LAYOUT,
  PORTABLE_SALON_SIZE_ROWS,
  PORTABLE_SALON_WHERE_IT_FITS,
} from "@/components/products/PortableSalonCabinContent";

/**
 * Portable Salon Cabin, 20 × 10 ft, Two Styling Stations (id 66, POC-SLN-2010): the owner's page copy and
 * images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 66, enquiry-only and outside the Merchant feed, focus terms portable
 *     salon cabin, prefab salon cabin, modular salon unit and prefab parlour cabin, alt text matched to the
 *     selected images, and no visible gallery label;
 *   - owner, 2026-12-19, "All 4: order 2, 3, 4, 1": the front corner, the front, the back and the roof;
 *   - owner, 2026-12-19, "Match the pictures + note": the reception counter the pictures show replaces the
 *     copy's waiting bench, the mirrors are backlit with no size, and one gallery note names what the views
 *     show that the standard price leaves out (salon chairs, split AC unit, plants, hair products);
 *   - owner, 2026-12-19, "Portable Cabins → Shops": the copy's "Commercial" does not exist on the site;
 *   - owner, 2026-12-19, SKU POC-SLN-2010 rather than the copy's POC-PSC-2010, because POC-PSC-1010 is the
 *     Portable Shop Cabin, which is in the Merchant feed.
 * Only the GST-inclusive price is published: the tax breakdown, the area benchmark and the price comparison
 * in the copy's internal pricing note stay off the page.
 */

const ID = "66";
const SKU = "POC-SLN-2010";
const SLUG = "portable-salon-cabin";
const NAME = "Portable Salon Cabin, 20 × 10 ft, Two Styling Stations";

/** The owner's order: front corner (the cleaned -v2 copy since 2026-12-22), front, back, roof. */
const GALLERY = [
  "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner-v2.webp",
  "/images/products/portable-salon-cabin/portable-salon-cabin-front.webp",
  "/images/products/portable-salon-cabin/portable-salon-cabin-rear.webp",
  "/images/products/portable-salon-cabin/portable-salon-cabin-roof.webp",
];
/** The unedited front corner: no longer shown, kept on disk so no link to it breaks. */
const UNEDITED_MAIN = "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner.webp";

const INTRO =
  "This 20 × 10 ft fitted salon cabin brings two styling stations, a shampoo area and a reception counter into one unit. The glazed front brings daylight into the salon and makes the styling area visible from the approach. The cabin comes with internal wiring and plumbing for connection to your site services.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableSalonCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Portable Salon Cabin (POC-SLN-2010): an enquiry-only listing", () => {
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
    // Appended after the Laundry Room Cabin (62) and the Farm Stay Cottage (59), so every existing product
    // keeps its position. Relative, not "last": ids 63–65 (each on its own branch) may merge either side.
    for (const earlier of ["62", "59"]) {
      expect(products.findIndex((p) => p.id === earlier)).toBeGreaterThan(-1);
      expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === earlier));
    }
  });

  it("has its own SKU, which no catalogue product shares and which cannot be read as a size of the fed shop cabin", () => {
    // Owner, 2026-12-19: POC-SLN-2010, not POC-PSC-2010 (POC-PSC-1010 is the Portable Shop Cabin, in the feed).
    expect(SKU.startsWith("POC-PSC")).toBe(false);
    expect(products.filter((p) => p.sku.startsWith("POC-SLN"))).toHaveLength(1);
    expect(getCommerce("48")?.sku).toBe("POC-PSC-1010");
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
    expect(xml).not.toMatch(/salon/i);
  });

  it("uses the owner's H1 and meta title, the meta description matched to the pictures, and the introduction as its description", () => {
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
      "20 × 10 ft portable salon cabin with two styling stations, a shampoo basin, a reception counter and a glass front. ₹3,83,500 incl. GST. Request a site quote.",
    );
    expect([...seo.description].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets salon and parlour terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's four focus terms lead, in its order.
    expect(keywords.slice(0, 4)).toEqual(["portable salon cabin", "prefab salon cabin", "modular salon unit", "prefab parlour cabin"]);
    expect(keywords).toHaveLength(10);
    for (const k of keywords) {
      expect({ k, ownTerm: /\bsalon\b|\bparlour\b/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own, including the three other new pages being built beside this one.
      expect({
        k,
        otherTerm:
          /shop|showroom|kiosk|retail|portable cabin|porta cabin|container|office|laundry|reception|weigh\s?bridge|electrical control|control room|switchgear|mcc panel|panel room/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      // "Ice cream parlour", "dessert parlour" and "gelato parlour" (the Portable Ice Cream Parlour, id 86,
      // owner's copy 2026-12-24) name a different trade; any other "parlour", such as "parlour cabin" or
      // "beauty parlour", stays this page's term.
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`.replace(/\b(?:ice cream|dessert|gelato) parlou?r\b/gi, "");
      expect({ id: p.id, hit: /salon|parlou?r/i.test(text) }).toEqual({ id: p.id, hit: false });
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
      "First salons, neighbourhood grooming outlets, resort and club salons, and township services",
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
    // Standards in capitals only: the copy's "period is 3–4 weeks" is not an Indian Standard.
    expect(own).not.toMatch(/\b(BIS|NBC|ISO|IS \d+)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|images\.openai/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The one place named is the owner's own yard, in the copy's price sentence (price box and delivery section).
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore", "Bangalore"]);
  });
});

describe("Portable Salon Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹3,83,500", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(325_000);
    expect(sellPrice(price.basePrice)).toBe(383_500);
    expect(packagePriceInclGst(price)).toBe("₹3,83,500");
    expect(packagePriceLine(price)).toBe("Base price · ₹3,83,500 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including both styling stations, the shampoo basin, reception counter, internal plumbing and wiring. Salon chairs, the geyser and split AC units can be quoted as options or supplied by you.",
    );
    expect(price.quotedSeparately).toBe(
      "Freight, crane placement, plinth work and external water, drainage and power connections are quoted separately.",
    );
    // The price box and the delivery section say the same thing.
    expect(PORTABLE_SALON_DELIVERY.delivery).toBe(`${price.covers} ${price.quotedSeparately}`);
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

  it("publishes no figure but the price, the GST rate and the lighting's colour temperature", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate, and the copy's 4,000 K lighting. An allowlist, so the test never has to
    // spell out a figure that must stay off the site (the owner's tax breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["325_000", "325000", "3,83,500", "383500", "383_500", "18%", "4,000"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableSalonCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-SLN-2010"')[0].split("Portable Salon Cabin (id 66)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "66", sku: "POC-SLN-2010"')[0].split("PORTABLE SALON CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "66",')[0].split("PORTABLE SALON CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"66": {')[0].split("Portable Salon Cabin (id 66)")[1] ?? "",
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

describe("Portable Salon Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and base price",
      "Layout and included fit-out",
      "Where it fits",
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
  });

  it("has the copy's size table, with the reception counter in the standard layout", () => {
    expect(PORTABLE_SALON_SIZE_ROWS).toEqual([
      { label: "External size", value: "20 × 10 ft" },
      { label: "Gross footprint", value: "200 sq ft" },
      { label: "Standard layout", value: "Two styling stations, one shampoo basin and a reception counter" },
    ]);
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Standard Layout")).toBe(PORTABLE_SALON_SIZE_ROWS[2].value);
    expect(spec("External Dimensions")).toBe("20 × 10 ft");
    expect(spec("Gross Footprint")).toBe("200 sq ft");
  });

  it("matches the pictures: a reception counter instead of the waiting bench, and backlit mirrors with no size", () => {
    expect(PORTABLE_SALON_LAYOUT.map((a) => a.lead)).toEqual([
      "Glass front and reception counter",
      "Two styling stations",
      "Shampoo area",
      "Utility corner",
    ]);
    expect(PORTABLE_SALON_LAYOUT[0].text).toBe(
      "A glazed entrance and fixed display pane sit below a fascia with power provision for signage. Inside the entrance are a curved reception counter, retail display shelving and coat hooks.",
    );
    expect(PORTABLE_SALON_LAYOUT[1].text).toBe(
      "Each station has a backlit mirror mounted on plywood backing and a dryer socket. The two stations share one styling counter, with a drawer unit between them.",
    );
    expect(PORTABLE_SALON_FAQS[0]).toEqual({
      q: "Can I have three styling stations?",
      a: "Yes. A third station can replace the reception counter, with space for a single waiting chair near the entrance. The 30 × 10 ft configuration can accommodate a separate waiting area alongside three stations, subject to the final layout.",
    });
    // Everything a buyer reads: none of the copy's lines the pictures do not show survives.
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(/bench|magazine|trolley|guest seating|2 × 5 ft|waiting area\b(?! alongside)/i);
    expect(pageText).toMatch(/reception counter/);
  });

  it("has the copy's shampoo area, utility corner, where-it-fits and delivery text, word for word", () => {
    expect(PORTABLE_SALON_LAYOUT[2].text).toBe(
      "A backwash basin has a hot-and-cold mixer, drain trap, geyser point and towel shelf. The wet area has waterproof vinyl with coved edges, a floor drain and an exhaust fan.",
    );
    expect(PORTABLE_SALON_LAYOUT[3].text).toBe(
      "A cupboard holds products and towels, with space for a laundry bin and the electrical board.",
    );
    expect(PORTABLE_SALON_WHERE_IT_FITS).toEqual([
      "Use it as a first salon, a neighbourhood grooming outlet, a resort or club salon, or a convenience service in a township. The entrance, signage fascia and window orientation can be planned around how customers approach your plot.",
    ]);
    expect(PORTABLE_SALON_DELIVERY.siteQuote).toBe(
      "Share your delivery PIN code, a plot sketch showing the road-facing side and the locations of your water, drainage and power connections. We’ll confirm the layout, exterior colour and site requirements in your written quotation. The indicative fabrication period is 3–4 weeks, subject to the agreed fit-out and production schedule.",
    );
    // The specification table, row for row (the size table's three rows, then the copy's eight).
    expect(product.specifications.map((s) => s.label)).toEqual([
      "External Dimensions",
      "Gross Footprint",
      "Standard Layout",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Frontage",
      "Electrical",
      "Plumbing",
      "Options",
    ]);
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Electrical")).toBe(
      "MCB board with RCD, 4,000 K ceiling and station lighting, eight sockets, a dedicated 16 A styling circuit, two AC points and an exhaust fan",
    );
    expect(spec("Plumbing")).toBe("CPVC supply with an isolation valve and a single 50 mm rear drainage outlet");
  });

  it("has the copy's five FAQs", () => {
    expect(PORTABLE_SALON_FAQS.map((f) => f.q)).toEqual([
      "Can I have three styling stations?",
      "Can I add a toilet?",
      "Can I add a facial or massage bed?",
      "Where does the shampoo water drain?",
      "Can the salon be relocated?",
    ]);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableSalonCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableSalonCabinContent /></div>}`);
  });
});

describe("Portable Salon Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 3:2 and 2:1)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNEDITED_MAIN);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(UNEDITED_MAIN);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNEDITED_MAIN)));
    expect(served.droppedSha256).toBe("67f8ca66dca8798486a3e04df02c7eaa25d201643f04805e1b737767ab125124");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    // The front corner is the cleaned copy (2026-12-22), re-encoded once at the same size from the owner's original.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner-v2.webp": "05c84464741c6d04524aa284c08f727debecf08eabcf91ffddf917c0a6d6c58c",
      "/images/products/portable-salon-cabin/portable-salon-cabin-front.webp": "6d461e5541d9f78b4872d77f13079a4e1ecc554ec4be578f9106a0f50455b091",
      "/images/products/portable-salon-cabin/portable-salon-cabin-rear.webp": "9c0f55ef44b4b642fd39d543df56b88590a4d4b1c05095dd4e2de51e825549f0",
      "/images/products/portable-salon-cabin/portable-salon-cabin-roof.webp": "206b4d302e371839dc28b2b487fea1d2047c39f794b59a879e82d7caa6ca552f",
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

  it("uses alt text matched to each view, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's exterior alt, word for word.
      "20 × 10 ft portable salon cabin with a glazed entrance and display window",
      // The copy's styling-area alt: the stations show through the display window.
      "Two styling stations with mirrors and station lighting inside the salon cabin, seen through its display window",
      "Plain rear wall of the 20 × 10 ft portable salon cabin",
      "Roof of the 20 × 10 ft portable salon cabin seen from above",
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

  it("carries one included-items note under the gallery, shown in full, with no label word", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The salon chairs, split AC unit, plants and hair products shown are not part of the standard price.");
    // The label filter keeps every word, so the sentence renders under the gallery.
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Salon Cabin: the portable cabin range card", () => {
  it("joins Shops (the owner's choice for the copy's 'Commercial') with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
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
