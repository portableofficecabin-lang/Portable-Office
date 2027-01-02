import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { isSingleStorey, optionAreaPerFloorSqFt, optionLabel, quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { portableCabinRangeModels } from "./portableCabinRange";
import { workmenSizeOptions } from "./workmenSizeSelector";
import { DINING_HALL_20X10_IMAGES, DINING_HALL_DEFAULT_SIZE_ID, DINING_HALL_SKU, diningHallSizeOptions } from "./workmenDiningHall";
import { primaryImageFor } from "@/lib/seo/productPageMeta";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import {
  PREFAB_WORKMEN_DINING_HALL_FAQS,
  PREFAB_WORKMEN_DINING_HALL_INCLUDED,
} from "@/components/products/PrefabWorkmenDiningHallContent";

/**
 * Portable Canteen Cabin for Workers (id 52, POC-WDH): the owner's page copy and images, 2026-12-17.
 *
 * What the page rests on, from the owner's copy:
 *   - two sizes, a 20 × 10 ft cabin and a 40 × 12 ft hall, as selectable options on one product page;
 *     changing the size updates the gallery, dimensions, layout summary and GST-inclusive price together,
 *     and the selected size goes with the "Request a Site Quote" enquiry;
 *   - the base prices including 18% GST, ₹1,71,100 and ₹3,88,220, ex-works, display only (enquiry-only:
 *     no cart, no JSON-LD offer, no feed item);
 *   - each size's exterior first, then its interior; no labels on the images.
 */

const ID = "52";
const SKU = "POC-WDH";
const SLUG = "prefab-workmen-dining-hall";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** The 40 × 12 ft hall's views, exterior first: three-quarter, entrance end, top view, interior. */
const GALLERY_40X12 = [
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-three-quarter.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-entrance.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-top.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-interior.webp",
];
/** The 20 × 10 ft cabin's views, exterior first: three-quarter, entrance end, rear end, interior. */
const GALLERY_20X10 = [
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-three-quarter.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-entrance.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-rear.webp",
  "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-20x10-interior.webp",
];
const ALL_IMAGES = [...GALLERY_40X12, ...GALLERY_20X10];

const INTRO =
  "A dedicated mess room for construction and industrial crews, with fixed bench seating, a serving counter, and handwash provision. Choose a 20 × 10 ft cabin for a smaller crew or a 40 × 12 ft hall for larger meal sittings.";
const FOOTNOTE =
  "Base prices are ex-works. Transport, unloading and placement, and site water and drain connections are quoted separately.";
const LAYOUT_20X10 = "Two bench tables, a serving counter at one end, and one handwash point near the entrance.";
const LAYOUT_40X12 = "Four bench tables with a central aisle, a longer serving counter with a hatch, and two handwash points.";

const product = products.find((p) => p.id === ID)!;
const priceOptions = quoteOnlyPriceOptions(SKU, isPurchasable(ID))!;
const sizes = diningHallSizeOptions({ sku: getCommerce(ID)?.sku, priceOptions, galleryImages: product.images as string[] })!;
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const content = read("src/components/products/PrefabWorkmenDiningHallContent.tsx");
const selectorSource = read("src/components/products/WorkmenSizeSelector.tsx");
const viewSource = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Portable Canteen Cabin for Workers (POC-WDH): a dedicated, enquiry-only page", () => {
  it("is its own catalogue product with a stable identity and URL", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Portable Canteen Cabin for Workers",
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
  });

  it("cannot be bought online and never enters the Merchant feed", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: false,
      basePrice: 0,
    });
    expect(c.showIndicativePrice).toBeUndefined();
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((x) => x.id === ID || x.sku === SKU)).toBe(false);
    // No legacy catalogue price either: every figure on the page comes from quoteOnlyPriceOptions.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
  });

  it("uses the owner's heading as its H1, a <title> that matches the commerce title, and the owner's introduction", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe("Portable Canteen Cabin for Workers");
    expect(seo.h1).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within the site inventory's 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Portable Canteen Cabin for Workers, 20 × 10 & 40 × 12 ft");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("claims only its own search intent (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    expect(seo.keywords.split(",")[0].trim()).toBe("portable canteen cabin for workers");
    expect(seo.keywords).not.toMatch(/bunk\s*house|hutment|accommodation|labour colony|labor colony|sleeping|workforce/i);
    // No other product page targets "dining hall" or "mess room".
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      expect({ id: p.id, hit: /dining hall|mess room|mess hall/i.test(`${other.title} ${other.keywords} ${other.h1 ?? ""}`) }).toEqual({
        id: p.id,
        hit: false,
      });
    }
  });

  it("describes its use, not the Portable Cabins office line", () => {
    expect(getProductApplication(product.categorySlug, SLUG)).toBe("Mess rooms for construction and industrial crews");
  });

  it("states no delivery window: the quotation confirms it", () => {
    expect(quoteOnlyDeliveryNote(SKU, isPurchasable(ID))).toBe("Dispatch and delivery estimates are confirmed in your quotation.");
  });
});

describe("Portable Canteen Cabin for Workers: the owner's size table and prices (display only)", () => {
  it("lists both sizes with the owner's floor areas, layouts and GST-inclusive base prices", () => {
    expect(isSingleStorey(priceOptions)).toBe(true);
    expect(
      priceOptions.options.map((o) => ({
        id: o.id,
        size: optionLabel(o),
        area: optionAreaPerFloorSqFt(o),
        price: o.basePrice === undefined ? null : formatINR(sellPrice(o.basePrice)),
        layout: o.layout,
      })),
    ).toEqual([
      { id: "20x10", size: "20 × 10 ft", area: 200, price: "₹1,71,100", layout: LAYOUT_20X10 },
      { id: "40x12", size: "40 × 12 ft", area: 480, price: "₹3,88,220", layout: LAYOUT_40X12 },
    ]);
    // Stored ex-GST in whole rupees, and exactly the owner's figures once 18% GST is added.
    expect(priceOptions.options.map((o) => o.basePrice)).toEqual([145_000, 329_000]);
    expect(priceOptions.options.map((o) => sellPrice(o.basePrice!))).toEqual([171_100, 388_220]);
  });

  it("carries the owner's heading, column names, footnote and inclusions, word for word", () => {
    expect(priceOptions.priceNote).toBe(FOOTNOTE);
    expect(priceOptions.includes).toBe(
      "Both sizes include fixed bench seating, a serving counter, handwash fittings, and the listed electrical fittings.",
    );
    expect(priceOptions.quotedSeparately).toBe("Your site team or caterer arranges cooking equipment separately.");
    expect(priceOptions.layoutLabel).toBe("Layout");
    // "## Choose your size" and the column "Base price incl. 18% GST" in the owner's table.
    expect(priceOptions.sizeLegend).toBe("Choose your size");
    expect(priceOptions.priceLabel).toBe("Base price incl. 18% GST");
    expect(JSON.stringify(priceOptions)).not.toMatch(/proposed|subject to approval|approx|starting|from ₹/i);
  });

  it("shows the prices only while the hall is not sold online", () => {
    expect(quoteOnlyPriceOptions(SKU, true)).toBeUndefined();
  });
});

describe("Portable Canteen Cabin for Workers: the size selector", () => {
  it("offers the two sizes in the owner's order, each with its dimensions, floor area, layout and price", () => {
    expect(
      sizes.map(({ id, label, footprint, floors, configuration, areaPerFloor, totalArea, layoutSummary, price }) => ({
        id,
        label,
        footprint,
        floors: floors ?? null,
        configuration: configuration ?? null,
        areaPerFloor,
        totalArea: totalArea ?? null,
        layoutSummary: layoutSummary ?? null,
        price: price ?? null,
      })),
    ).toEqual([
      { id: "20x10", label: "20 × 10 ft", footprint: "20 × 10 ft", floors: null, configuration: null, areaPerFloor: "200 sq ft", totalArea: null, layoutSummary: LAYOUT_20X10, price: "₹1,71,100" },
      { id: "40x12", label: "40 × 12 ft", footprint: "40 × 12 ft", floors: null, configuration: null, areaPerFloor: "480 sq ft", totalArea: null, layoutSummary: LAYOUT_40X12, price: "₹3,88,220" },
    ]);
    // The same keys and order as the price options, so the selector and the table cannot drift apart.
    expect(sizes.map((s) => s.id)).toEqual(priceOptions.options.map((o) => o.id));
  });

  it("gives each size its own images, exterior first where there is one, and never one image to both", () => {
    expect(Object.fromEntries(sizes.map((s) => [s.id, s.images]))).toEqual({
      "20x10": [...DINING_HALL_20X10_IMAGES],
      "40x12": [...product.images],
    });
    expect(DINING_HALL_20X10_IMAGES).toEqual(GALLERY_20X10);
    expect(product.images).toEqual(GALLERY_40X12);
    const all = sizes.flatMap((s) => s.images);
    expect(new Set(all).size).toBe(all.length);
  });

  it("selects the 40 × 12 ft hall on load, whose exterior is the gallery's first image, og:image and card image", () => {
    expect(DINING_HALL_DEFAULT_SIZE_ID).toBe("40x12");
    const first = sizes.find((s) => s.id === DINING_HALL_DEFAULT_SIZE_ID)!;
    expect(first.images).toEqual(product.images);
    expect(primaryImageFor(product)).toBe(GALLERY_40X12[0]);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY_40X12[0]);
  });

  it("is shown only on this page, only while it is enquiry-only, and never as the Workmen Accommodation selector", () => {
    expect(DINING_HALL_SKU).toBe(SKU);
    expect(diningHallSizeOptions({ sku: "POC-WA-G1", priceOptions, galleryImages: [] })).toBeUndefined();
    expect(diningHallSizeOptions({ sku: undefined, priceOptions, galleryImages: [] })).toBeUndefined();
    expect(diningHallSizeOptions({ sku: SKU, priceOptions: quoteOnlyPriceOptions(SKU, true), galleryImages: [] })).toBeUndefined();
    expect(workmenSizeOptions({ sku: SKU, priceOptions, galleryImages: [] })).toBeUndefined();
    // The page view: Workmen Accommodation's selector first, then this one, with its own radio group.
    expect(viewSource).toContain("const diningHallSizeViews: WorkmenSizeView[] | undefined = diningHallSizeOptions({");
    expect(viewSource).toContain(
      '? { sizes: diningHallSizeViews, defaultSizeId: DINING_HALL_DEFAULT_SIZE_ID, radioGroupName: "prefab-workmen-dining-hall-size" }',
    );
    expect(viewSource).toContain("radioGroupName={sizeSelector.radioGroupName}");
  });

  it("shows a single-storey size's dimensions, floor area and layout, and sends the size with the enquiry", () => {
    // A size without a total area takes the single-storey branch; the G+1 rows stay as they were.
    expect(selectorSource).toContain("{selected.totalArea !== undefined ? (");
    const single = selectorSource.slice(selectorSource.indexOf("A single-storey size (Portable Canteen Cabin for Workers)"));
    expect(single).toMatch(/<dt[^>]*>Dimensions<\/dt>\s*<dd[^>]*>\s*\{selected\.footprint\}\s*<\/dd>/);
    expect(single).toMatch(/<dt[^>]*>Floor area<\/dt>\s*<dd[^>]*>\s*\{selected\.areaPerFloor\}\s*<\/dd>/);
    expect(single).toMatch(/<dt[^>]*>Layout<\/dt>\s*<dd[^>]*>\s*\{selected\.layoutSummary\}\s*<\/dd>/);
    expect(single.indexOf("Layout")).toBeLessThan(single.indexOf("{priceLabel}"));
    // The owner's heading and price label reach the selector (and the table reads them from priceOptions).
    expect(viewSource).toContain("sizeLegend={priceOptions.sizeLegend}");
    expect(viewSource).toContain("priceLabel={priceOptions.priceLabel}");
    // Two sizes: two cards side by side; the card shows the floors only for a G+1 size.
    expect(selectorSource).toContain('const TWO_CARD_GRID = "grid grid-cols-2 gap-3";');
    expect(selectorSource).toContain("{size.floors && (");
    // The selected size goes with the enquiry, whichever page.
    expect(selectorSource).toContain("designOption={selected.label}");
  });

  it("hard-codes no price and offers no buy path", () => {
    const data = read("src/data/workmenDiningHall.ts");
    expect(data).not.toMatch(/₹|\b\d{1,2},\d{2},\d{3}\b|\b\d{6}\b|\b\d{3}_\d{3}\b/);
    expect(data).toContain("formatINR(sellPrice(option.basePrice))");
    expect(selectorSource).not.toMatch(/₹|addToCart|useCart|BuyNowCTA|razorpay|["'`]\/(?:cart|checkout)\b/i);
  });
});

describe("Portable Canteen Cabin for Workers: the owner's copy below the selector", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    // The page text, from the first heading on (the inclusions are the list under the first heading).
    const page = text.slice(text.indexOf("export const PrefabWorkmenDiningHallContent"));
    const sentences = [
      "What’s included",
      "INCLUDED.map(",
      "Serving and site setup",
      "The dining hall is designed to stand beside your existing food preparation area.",
      "The serving hatch on the 40 × 12 ft model allows meals to pass directly to the counter.",
      "Your site team or caterer arranges cooking equipment separately.",
      "For a site quote, share your delivery PIN code, crew headcount, number of meal sittings, and available space.",
      "We’ll confirm the layout and quote transport, placement, and connections for your site.",
      "FAQs",
      "FAQS.map(",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = page.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("has the owner's four inclusions and two FAQs, word for word", () => {
    expect([...PREFAB_WORKMEN_DINING_HALL_INCLUDED]).toEqual([
      "Factory-built mild steel frame, insulated sandwich panels, and a sloped sheet roof.",
      "Fixed bench seating, a stainless-steel serving counter, and washable floor and lower-wall finishes.",
      "Handwash fittings with taps, basins, and trapped drainage to a common outlet.",
      "Lights, fans, sockets, an MCB distribution board, and mesh-screened windows.",
    ]);
    expect(PREFAB_WORKMEN_DINING_HALL_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Does the base price include fixed seating?",
        "Yes. Both sizes include fixed bench seating, a serving counter, handwash fittings, and the listed electrical fittings.",
      ],
      [
        "How many workers can eat in one sitting?",
        "Seating capacity is confirmed with the final layout, including bench lengths and aisle clearance. Share your expected headcount per sitting so we can size the hall accordingly.",
      ],
    ]);
  });

  it("names the serving counter stainless steel, as both sizes’ interiors show it (owner, 2026-12-22)", () => {
    // Both interiors show a stainless-steel counter; the copy said "laminated" until the owner chose
    // "Text: stainless steel" on 2026-12-22. No price changed with it.
    for (const src of [GALLERY_20X10[3], GALLERY_40X12[3]]) {
      expect({ src, stainless: /stainless-steel (serving )?counter/i.test(getImageAltText(src) ?? "") }).toEqual({ src, stainless: true });
    }
    const own = JSON.stringify({ sp: product.specifications, f: product.features, d: product.description, s: product.shortDescription });
    // The component's own text, without its doc comments (which record the old wording).
    expect(`${own} ${content.replace(/\/\*[\s\S]*?\*\//g, "")}`).not.toMatch(/laminated/i);
    expect(product.specifications?.find((s) => s.label === "Seating & Counter")?.value).toBe("Fixed bench seating and a stainless-steel serving counter");
    expect(product.features).toContain("Stainless-steel serving counter, and washable floor and lower-wall finishes");
  });

  it("repeats no price, links nowhere else and offers no buy path", () => {
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA|<Link|href=/);
  });

  it("is rendered on this product's page only", () => {
    expect(viewSource.match(/<PrefabWorkmenDiningHallContent \/>/g)).toHaveLength(1);
    expect(viewSource).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PrefabWorkmenDiningHallContent /></div>}`);
  });
});

describe("Portable Canteen Cabin for Workers: images", () => {
  it("shows the views whole in the 4:3 frame (16:9, 3:2 and 3:1 views)", () => {
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(selectorSource).toMatch(/<ProductGallery[\s\S]*?fit="contain"/);
  });

  it("serves every view with the AI source type in its XMP: the 40 × 12 ft views byte for byte plus only that marker", () => {
    for (const src of ALL_IMAGES) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
    }
    // SHA-256 of the owner's dropped files. The served copies keep that VP8 picture data byte for byte and add
    // only the IPTC AI source type (src/test/webpAiSource.ts); the originals' provenance is kept privately.
    const DROPPED_SHA256: Record<string, string> = {
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-entrance.webp": "2bbea1f24a4f6452763ec4a03138e2ed19ed47a8e2b454e7ce2eeb1754bd6497",
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-interior.webp": "17d287f0dc70d666dbdb12954c5b6370832c6f604946769a59dcc18dc657ef71",
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-three-quarter.webp": "f3ea90f26309a8375b9d20e95c02bcbefc8f13a498342ede28a5c8990af5d19c",
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-top.webp": "6fb928fd0004dc5b851eef5c05e63d58466a25ba508bf416a1fbd4a4b69a193a",
    };
    expect(Object.keys(DROPPED_SHA256).sort()).toEqual([...GALLERY_40X12].sort());
    for (const src of GALLERY_40X12) {
      const buf = readFileSync(join(process.cwd(), "public", src));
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
    for (const src of GALLERY_20X10) {
      const bytes = readFileSync(join(process.cwd(), "public", src)).toString("latin1");
      expect({ src, ai: bytes.includes(AI_SOURCE), notPhoto: bytes.includes("AI-generated image, not a photograph.") }).toEqual({
        src,
        ai: true,
        notPhoto: true,
      });
    }
  });

  it("gives each view alt text that names only what it shows, never a photo, and no visible label or caption", () => {
    for (const src of ALL_IMAGES) {
      const alt = getImageAltText(src);
      expect({ src, hasAlt: typeof alt === "string" && alt.length > 40 }).toEqual({ src, hasAlt: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render/i.test(alt!) }).toEqual({ src, photoOrLabel: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    // The 40 × 12 ft views show more tables than the owner's "four bench tables"; their alts count none.
    for (const src of GALLERY_40X12) {
      expect({ src, count: /\b(two|three|four|five|six|seven|eight|\d+)\s+(?:[\w-]+\s+)?(?:bench\s+)?tables\b/i.test(getImageAltText(src)!) }).toEqual({
        src,
        count: false,
      });
    }
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });

  it("puts the hall in the portable cabin range under Worker Accommodation, with no price on its card", () => {
    const model = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(model).toBeDefined();
    expect({ group: model.group, price: model.price, name: model.name }).toEqual({
      group: "worker-accommodation",
      price: null,
      name: "Portable Canteen Cabin for Workers",
    });
  });
});
