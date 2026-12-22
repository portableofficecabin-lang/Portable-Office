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
  PORTABLE_RETAIL_SHOWROOM_DELIVERY,
  PORTABLE_RETAIL_SHOWROOM_FAQS,
  PORTABLE_RETAIL_SHOWROOM_LAYOUT,
  PORTABLE_RETAIL_SHOWROOM_SITE_QUOTE,
  PORTABLE_RETAIL_SHOWROOM_SIZE,
  PORTABLE_RETAIL_SHOWROOM_WHERE_IT_FITS,
} from "@/components/products/PortableRetailShowroomContent";

/**
 * Portable Retail Showroom, 30 × 12 ft, Glass Front (id 65, POC-PRS-3012): the owner's page copy and
 * images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 65, SKU POC-PRS-3012, enquiry-only and outside the Merchant feed,
 *     "Request a Site Quote", focus terms portable retail showroom, glass-front showroom and prefab
 *     display showroom, and ONE GST-inclusive base price;
 *   - owner, 2026-12-19, "Match the pictures": the glazing along the 30 ft side with a central double
 *     door, the counter on the back wall facing the entrance, the stock room and its service door at one
 *     end (the pictures' rear wall is plain), and the 12 ft glass end offered in the first FAQ;
 *   - owner, 2026-12-19, "Match the pictures' fittings": garment rails, open display shelving and three
 *     plinths, with one gallery note on the stock, computer equipment, plants and entrance ramp shown;
 *   - owner, 2026-12-19, "All 4: order 1, 4, 3, 2", with alts naming what each picture shows and no
 *     visible label (owner rule, 2026-12-15);
 *   - owner, 2026-12-19: the copy's "Commercial" listing is the portable cabin range's Shops group.
 * Only the GST-inclusive price is published: the tax breakdown and the area-based benchmark stay off the
 * page, and no floor-load figure is published until the owner confirms the rating.
 */

const ID = "65";
const SKU = "POC-PRS-3012";
const SLUG = "portable-retail-showroom";
const NAME = "Portable Retail Showroom, 30 × 12 ft, Glass Front";

/** The owner's order: front corner, front, rear wall, roof from above. */
const GALLERY = [
  "/images/products/portable-retail-showroom/portable-retail-showroom-three-quarter.webp",
  "/images/products/portable-retail-showroom/portable-retail-showroom-front.webp",
  "/images/products/portable-retail-showroom/portable-retail-showroom-rear.webp",
  "/images/products/portable-retail-showroom/portable-retail-showroom-roof.webp",
];
/** SHA-256 of the owner's dropped files cabin (1), (4), (3) and (2). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256 = [
  "2db2569f8cbc7b0370d52d771ab48f9cdb3f402c20dcb756862a3d7dabe5f0e4",
  "53d5382cae34739a3b2d35a653a7cc40661946c5e193014e57cdf3876126b946",
  "4ec717726bd1fe645db447af7ca3be57f83f5c3efced93f7fd9691d18531ec9b",
  "ed1cd4676185ea02491cb104e40c341b6869ecda7e921ffc9d2a065413f83b53",
];

const INTRO =
  "This 30 × 12 ft showroom gives customers a clear view of your products from the road. A full-height glazed frontage along the 30 ft side opens onto the display floor, with a billing counter facing the entrance and a separate stock room at one end. A service door in the stock room's end wall lets staff bring in stock without taking deliveries through the customer entrance.";

/** Terms other pages reserve: the shop cabin, café and kiosk pages, the broad cabin terms, and the peer pages 63, 64 and 66. */
const OTHER_PAGES_TERMS =
  /shop cabin|caf[eé]|kiosk|portable cabin|porta cabin|container|weigh\s?bridge|electrical control room|switchgear|mcc panel|panel room|salon|parlou?r|beauty/i;

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableRetailShowroomContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Portable Retail Showroom (POC-PRS-3012): an enquiry-only listing", () => {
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
    // Relative, not "last": ids 63, 64 and 66 (each on its own branch) may merge either side.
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
      "30 × 12 ft portable retail showroom with a glass frontage, track lighting, billing counter and separate stock room. ₹5,84,100 incl. GST. Request a site quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets showroom terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms come first.
    expect(keywords.slice(0, 3)).toEqual(["portable retail showroom", "glass-front showroom", "prefab display showroom"]);
    expect(keywords).toHaveLength(8);
    for (const k of keywords) {
      expect({ k, ownTerm: /\bshowroom\b/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER_PAGES_TERMS.test(k) }).toEqual({ k, otherTerm: false });
    }
    // The title and H1 stay off the peer pages' terms too.
    expect(`${seo.title} ${seo.h1}`).not.toMatch(OTHER_PAGES_TERMS);
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /showroom/i.test(text) }).toEqual({ id: p.id, hit: false });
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
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Portable Cabins");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Roadside showrooms for tiles and sanitaryware, two-wheeler and EV displays, furniture and appliance outlets, and site sales galleries",
    );
  });

  it("states no certification, warranty, lifespan or floor-load figure, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards codes are matched case-sensitively: the copy's "period is 4–5 weeks" is not an IS code.
    expect(own).not.toMatch(/\b(BIS|NBC|ISO|IS \d+)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|estimate/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // No numerical floor capacity until the owner confirms the rating (the copy's publishing note).
    expect(own).not.toMatch(/\d\s?(kg|kN|tonnes?)\s?(\/|per)\s?(sq|m)/i);
    // The one place named is the owner's own yard, in "Delivery and site quotation", as written.
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore"]);
  });
});

describe("Portable Retail Showroom: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹5,84,100", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(495_000);
    expect(sellPrice(price.basePrice)).toBe(584_100);
    expect(packagePriceInclGst(price)).toBe("₹5,84,100");
    expect(packagePriceLine(price)).toBe("Base price · ₹5,84,100 including 18% GST");
  });

  it("states what the price covers and what is quoted for the location, as the copy does", () => {
    expect(price.covers).toBe(
      "The base price is ex-works and covers the fitted showroom, including the glass frontage, display fittings, billing counter and stock room. The roller shutter, AC units and signage artwork are quoted as options.",
    );
    expect(price.quotedSeparately).toBe("Freight, crane placement and plinth work are quoted for your location.");
    // The price box and the section say the same about options and freight.
    const delivery = PORTABLE_RETAIL_SHOWROOM_DELIVERY.join(" ");
    expect(delivery).toContain("The roller shutter, AC units and signage artwork are quoted as options.");
    expect(delivery).toContain(price.quotedSeparately);
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the showroom is not sold online, and never also as price options or layouts", () => {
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
    const allowed = new Set(["495_000", "495000", "5,84,100", "584100", "584_100", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableRetailShowroomContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PRS-3012"')[0].split("Portable Retail Showroom (id 65)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "65", sku: "POC-PRS-3012"')[0].split("PORTABLE RETAIL SHOWROOM")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "65",')[0].split("PORTABLE RETAIL SHOWROOM")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"65": {')[0].split("Portable Retail Showroom (id 65)")[1] ?? "",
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

describe("Portable Retail Showroom: the owner's copy below the gallery", () => {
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

  it("has the owner's size table: 30 × 12 ft, 360 sq ft", () => {
    expect(PORTABLE_RETAIL_SHOWROOM_SIZE).toEqual({ externalSize: "30 × 12 ft", grossFootprint: "360 sq ft" });
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("External Dimensions")).toBe("30 × 12 ft");
    expect(spec("Gross Footprint")).toBe("360 sq ft");
  });

  it("matches the pictures: glazing on the 30 ft side, counter facing the entrance, stock room and service door at one end", () => {
    expect(PORTABLE_RETAIL_SHOWROOM_LAYOUT).toEqual([
      {
        lead: "Glass frontage",
        text: "An aluminium-framed frontage along the 30 ft side with toughened glass: four fixed display panes and a central glazed double door. The fascia above has a power point for an illuminated sign.",
      },
      {
        lead: "Display floor",
        text: "An approximately 24 × 12 ft sales area with garment rails, open display shelving and three display plinths by the windows. Two track-lighting circuits let you light the window display independently.",
      },
      {
        lead: "Billing counter",
        text: "A 5 ft counter on the back wall, facing the entrance, with a drawer, a card-machine shelf and two nearby sockets.",
      },
      {
        lead: "Stock room",
        text: "An approximately 6 × 12 ft room at one end with three-tier shelving, an internal door and a service door in the end wall for deliveries.",
      },
    ]);
    // The display floor and stock room fill the 30 ft length.
    expect(product.specifications.find((s) => s.label === "Display Floor")?.value).toBe("Approx. 24 × 12 ft");
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Glass Frontage")).toBe("Along the 30 ft side: four fixed toughened-glass display panes and a central glazed double door");
    expect(spec("Stock Room")).toBe("Approx. 6 × 12 ft at one end, with an internal door and a service door");
    // The 12 ft glass end is the option now (first FAQ).
    expect(PORTABLE_RETAIL_SHOWROOM_FAQS[0]).toEqual({
      q: "Can the glass front go on the 12 ft end?",
      a: "Yes. For a narrow plot, the glazed frontage and entrance can go on a 12 ft end wall, with the display floor behind it and the stock room at the far end.",
    });
    // Nothing a buyer reads still describes the copy's first layout or fittings (the FAQ that offers the
    // 12 ft end is left out of the check).
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource.replace(PORTABLE_RETAIL_SHOWROOM_FAQS[0].a, ""),
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      getProductGalleryNote(SLUG) ?? "",
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /slatwall|transom|shelf run|two (display )?plinths|10 in\b|near the entrance|rear service door|rear room|stock room at the rear|12 ft-wide (aluminium|frontage)|20 ft glazed/i,
    );
  });

  it("has the copy's other sections and FAQs, word for word", () => {
    expect(PORTABLE_RETAIL_SHOWROOM_WHERE_IT_FITS).toEqual([
      "Use it for a roadside tile or sanitaryware display, a two-wheeler or EV display beside a service yard, a furniture or appliance outlet, or a sales gallery on a development site. The display fittings can be planned around the products you sell and the way customers approach the plot.",
    ]);
    expect(PORTABLE_RETAIL_SHOWROOM_DELIVERY).toEqual([
      "The base price covers the fitted showroom ex-works from our Bangalore yard, including the glass frontage, display fittings, billing counter and stock room. The roller shutter, AC units and signage artwork are quoted as options. Freight, crane placement and plinth work are quoted for your location. The transporter confirms route and access for the 12 ft-wide unit before we accept the order.",
    ]);
    expect(PORTABLE_RETAIL_SHOWROOM_SITE_QUOTE).toEqual([
      "Share your delivery PIN code, a plot sketch showing the road-facing side and the products you plan to display. We’ll confirm the frontage, counter, display layout and site requirements in your written quotation. The indicative fabrication period is 4–5 weeks, subject to the agreed fit-out and production schedule.",
    ]);
    expect(PORTABLE_RETAIL_SHOWROOM_FAQS.map((f) => f.q)).toEqual([
      "Can the glass front go on the 12 ft end?",
      "Can I add a toilet?",
      "Can I display heavy products such as tiles or a two-wheeler?",
      "How can I secure the showroom overnight?",
      "Can the showroom be relocated?",
    ]);
    expect(PORTABLE_RETAIL_SHOWROOM_FAQS[2].a).toBe(
      "Share the item weights, the loaded shelving weights and where each will sit. We’ll confirm the floor specification and any reinforcement in the quotation.",
    );
    // The specification table, row for row, with the layout rows matched to the pictures (14 rows).
    expect(product.specifications).toHaveLength(14);
    expect(product.specifications.map((s) => s.label)).toEqual([
      "External Dimensions",
      "Gross Footprint",
      "Configuration",
      "Glass Frontage",
      "Display Floor",
      "Stock Room",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Electrical",
      "Low-voltage Provision",
      "Front Shutter Provision",
      "Options",
    ]);
    expect(product.specifications.find((s) => s.label === "Options")?.value).toBe(
      "Roller shutter, split AC units, changing cubicle, pantry corner, entrance ramp, brand-colour cladding or a 40 × 12 ft configuration",
    );
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableRetailShowroomContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableRetailShowroomContent /></div>}`);
  });
});

describe("Portable Retail Showroom: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 3:2 and 2:1)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buffer = readFileSync(file);
      const bytes = buffer.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buffer);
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

  it("uses alt text that names what each view shows, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's exterior alt, word for word.
      "30 × 12 ft portable retail showroom with a full glass front and signage fascia",
      "Front of a portable retail showroom straight on, with two glass display panes either side of a central glazed double door, and garment rails, open shelving, display plinths, track lighting and a billing counter facing the entrance inside",
      "Plain rear wall of a portable retail showroom with cream insulated panels in a dark steel frame and no openings, standing on concrete blocks",
      "Portable retail showroom seen from above, with cream roof panels in a dark steel frame and the entrance ramp at the middle of the long side",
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

  it("carries one included-items note, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The stock, computer equipment, plants and entrance ramp shown are not part of the standard price.");
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    // The ramp is an option, as the specification table says.
    expect(product.specifications.find((s) => s.label === "Options")?.value).toContain("entrance ramp");
  });
});

describe("Portable Retail Showroom: the portable cabin range card", () => {
  it("joins Shops with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "30 × 12 ft (360 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
