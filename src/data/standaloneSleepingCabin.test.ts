import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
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
import { diningHallSizeOptions } from "./workmenDiningHall";
import {
  SLEEPING_CABIN_30X10_IMAGES,
  SLEEPING_CABIN_DEFAULT_SIZE_ID,
  SLEEPING_CABIN_RADIO_GROUP,
  SLEEPING_CABIN_SKU,
  sleepingCabinSizeOptions,
} from "./standaloneSleepingCabinSizes";
import { primaryImageFor } from "@/lib/seo/productPageMeta";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { STANDALONE_SLEEPING_CABIN_FAQS } from "@/components/products/StandaloneSleepingCabinContent";

/**
 * Portable Worker Sleeping Cabin (id 49, POC-SSC): the owner's page copy and images of 2026-12-15
 * (live since #478), replaced by the owner's copy of 2026-12-17.
 *
 * Owner decisions the page rests on:
 *   - a dedicated page, titled "Portable Worker Sleeping Cabin"; the Labour Hutments range is linked
 *     once for larger crews; the URL is unchanged;
 *   - enquiry-only: "Request a Site Quote" (no cart, no JSON-LD offer, no feed item);
 *   - both sizes are furnished packages, one approved GST-inclusive price per size (2026-12-17, "Approve
 *     both"): 20 × 10 ft ₹1,99,420 for six people and 30 × 10 ft ₹2,53,700 for eight, display only, with
 *     the note "Prices cover the furnished cabin. Transport and placement are quoted separately for your
 *     site.";
 *   - changing the size updates the gallery, dimensions, furnishing package and price together, and the
 *     selected size goes with the enquiry;
 *   - images with alt text and no visible caption or label; the owner let us decide which images show
 *     which size, and asked for one interior per size, the shorter room with the smaller cabin;
 *   - "Hide interior for 20×10" (2026-12-22): the 20 × 10 ft cabin shows its two exterior views only,
 *     because its interior (four double bunks, four lockers, no table) is not the furnished package
 *     (three bunks, six lockers, a folding table). Text, package and price are unchanged; the 30 × 10 ft
 *     cabin keeps its own interior.
 * The owner's internal pricing comparison is not published anywhere.
 */

const ID = "49";
const SKU = "POC-SSC";
const SLUG = "standalone-sleeping-cabin";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';
const NOTE = "Prices cover the furnished cabin. Transport and placement are quoted separately for your site.";

/** The 20 × 10 ft cabin's views (live since #478): front corner and full side. No interior (owner, 2026-12-22). */
const GALLERY_20X10 = [
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-front-corner.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-side.webp",
];
/** The 20 × 10 ft interior, hidden on 2026-12-22: the file stays in public/ but no gallery shows it. */
const HIDDEN_20X10_INTERIOR = "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-interior.webp";
/** The 30 × 10 ft cabin's views (owner's drop of 2026-12-17): front, corner along the full side, interior. */
const GALLERY_30X10 = [
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-30x10-front.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-30x10-side.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-30x10-interior.webp",
];

const FURNISHINGS_20X10 = ["3 two-tier steel bunk beds", "6 mattresses", "6 steel lockers", "1 wall-mounted folding table", "1 hook per berth"];
const FURNISHINGS_30X10 = ["4 two-tier steel bunk beds", "8 mattresses", "8 steel lockers", "1 folding table with 2 stools", "1 hook per berth"];

const INTRO =
  "A furnished, single-room cabin for small crews that need sleeping space on site. Choose the 20 × 10 ft cabin for six people or the 30 × 10 ft cabin for eight people. Both sizes include steel bunk beds, mattresses, individual lockers, and basic electrical fittings.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const priceOptions = quoteOnlyPriceOptions(SKU, isPurchasable(ID))!;
const sizes = sleepingCabinSizeOptions({ sku: getCommerce(ID)?.sku, priceOptions, galleryImages: product.images as string[] })!;
const content = read("src/components/products/StandaloneSleepingCabinContent.tsx");
const singleTable = read("src/components/products/SingleStoreyPriceOptionsTable.tsx");
const selectorSource = read("src/components/products/WorkmenSizeSelector.tsx");
const viewSource = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Portable Worker Sleeping Cabin (POC-SSC): a dedicated, enquiry-only page", () => {
  it("is its own catalogue product with a stable identity and URL", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Portable Worker Sleeping Cabin",
      category: "portable-cabins",
    });
    // The slug is unchanged since #478, so the live URL stays.
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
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

  it("uses the owner's page title as its one H1, a <title> that matches the commerce title, and the owner's introduction", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe("Portable Worker Sleeping Cabin");
    expect(seo.h1).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within the site inventory's 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Portable Worker Sleeping Cabin, 20 × 10 & 30 × 10 ft");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
    // The tiles on other pages carry no price.
    expect(product.shortDescription).not.toMatch(/₹|\bRs\b|price/i);
  });

  it("claims only its own search intent (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    expect(seo.keywords.split(",")[0].trim()).toBe("portable worker sleeping cabin");
    expect(seo.keywords).not.toMatch(/bunk\s*house|hutment|workmen accommodation|labour colony|labor colony|dining/i);
    // No other product page targets "sleeping cabin".
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      expect({ id: p.id, hit: /sleeping cabin/i.test(`${other.title} ${other.keywords} ${other.h1 ?? ""}`) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("describes its use, not the Portable Cabins office line", () => {
    expect(getProductApplication(product.categorySlug, SLUG)).toBe("Furnished sleeping space for small crews on site");
  });

  it("states the owner's specifications, and no figure the copy does not give", () => {
    const spec = Object.fromEntries((product.specifications ?? []).map((s) => [s.label, s.value]));
    expect(spec["Dimensions"]).toBe("20 × 10 ft or 30 × 10 ft");
    expect(spec["Floor Area"]).toBe("200 sq ft (20 × 10 ft) or 300 sq ft (30 × 10 ft)");
    expect(spec["Sleeps"]).toBe("6 people (20 × 10 ft) or 8 people (30 × 10 ft)");
    expect(spec["Furnishings (20 × 10 ft)"]).toBe(
      "3 two-tier steel bunk beds, 6 mattresses, 6 steel lockers, 1 wall-mounted folding table and 1 hook per berth",
    );
    expect(spec["Furnishings (30 × 10 ft)"]).toBe(
      "4 two-tier steel bunk beds, 8 mattresses, 8 steel lockers, 1 folding table with 2 stools and 1 hook per berth",
    );
    expect(spec["Floor"]).toBe("Vinyl flooring over cement board");
    // The 2026-12-15 copy's optional bunks and 4–8 people are gone.
    expect(JSON.stringify(product)).not.toMatch(/optional bunks|4–6|6–8|4–8|quoted separately; they can be fitted/i);
    expect(JSON.stringify(product)).not.toMatch(/₹|\bRs\.?\s?\d|lakh/i);
  });
});

describe("Portable Worker Sleeping Cabin: the owner's furnished sizes and approved prices (display only)", () => {
  it("lists both sizes with the owner's figures and the approved GST-inclusive furnished prices", () => {
    expect(isSingleStorey(priceOptions)).toBe(true);
    expect(
      priceOptions.options.map((o) => ({
        size: optionLabel(o),
        area: `${optionAreaPerFloorSqFt(o).toLocaleString("en-IN")} sq ft`,
        sleeps: o.sleeps,
        furnishings: o.furnishings,
        price: o.basePrice === undefined ? null : formatINR(sellPrice(o.basePrice)),
        layout: o.layout ?? null,
      })),
    ).toEqual([
      { size: "20 × 10 ft", area: "200 sq ft", sleeps: "6 people", furnishings: FURNISHINGS_20X10, price: "₹1,99,420", layout: null },
      { size: "30 × 10 ft", area: "300 sq ft", sleeps: "8 people", furnishings: FURNISHINGS_30X10, price: "₹2,53,700", layout: null },
    ]);
    // Stored ex-GST in whole rupees, and exactly the owner's figures once GST is added.
    expect(priceOptions.options.map((o) => o.basePrice)).toEqual([169_000, 215_000]);
    expect(priceOptions.options.map((o) => sellPrice(o.basePrice!))).toEqual([199_420, 253_700]);
  });

  it("carries the owner's note, inclusions and price label, word for word", () => {
    expect(priceOptions.priceNote).toBe(NOTE);
    expect(priceOptions.includes).toBe(
      "Both sizes include steel bunk beds, mattresses, individual lockers, and basic electrical fittings.",
    );
    expect(priceOptions.quotedSeparately).toBe("Where the site needs toilets or cooking facilities, those can be arranged separately.");
    expect(priceOptions.priceLabel).toBe("Price incl. 18% GST");
    expect(priceOptions.layoutLabel).toBeUndefined();
    expect(JSON.stringify(priceOptions)).not.toMatch(/proposed|subject to approval|approx|starting|from ₹|SAMAN|cabin-only/i);
  });

  it("shows the prices only while the cabin is not sold online", () => {
    expect(quoteOnlyPriceOptions(SKU, true)).toBeUndefined();
  });

  it("renders the owner's columns in the compare table, the furnishings as a list, and the note directly below, with no buy path", () => {
    const headers = [...singleTable.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    // The furnished packages add a "Furnishings included" column; the price column is "Price incl. 18% GST".
    expect(headers).toEqual(["Size", "Floor area", "Sleeps", "Furnishings included", "{priceLabel}"]);
    expect(singleTable).toContain('const priceLabel = priceOptions.priceLabel ?? "Base price including GST";');
    expect(singleTable).toMatch(/\{showFurnishings && \(\s*<td[^>]*data-furnishings=\{option\.id\}/);
    // "Suggested layout: " stays one text node before the layout (this cabin no longer lists a layout).
    expect(singleTable).toMatch(/\{`\$\{priceOptions\.layoutLabel \?\? "Suggested layout"\}: `\}\s*\{option\.layout\}/);
    expect(singleTable).toMatch(/<\/table>\s*<p[^>]*>\{priceOptions\.priceNote\}<\/p>/);
    expect(singleTable).toContain('<thead className="hidden sm:table-header-group">');
    expect(singleTable).not.toMatch(/addToCart|useCart|BuyNowCTA|<Button|<Link|href="\/contact"/);
  });

  it("states no delivery window: the quotation confirms it", () => {
    expect(quoteOnlyDeliveryNote(SKU, isPurchasable(ID))).toBe("Dispatch and delivery estimates are confirmed in your quotation.");
  });

  it("is in the portable cabin range under Worker Accommodation, with no price on its card", () => {
    const model = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(model).toBeDefined();
    expect({ group: model.group, price: model.price, name: model.name }).toEqual({
      group: "worker-accommodation",
      price: null,
      name: "Portable Worker Sleeping Cabin",
    });
  });
});

describe("Portable Worker Sleeping Cabin: the size selector", () => {
  it("offers the two sizes in the owner's order, each with its dimensions, floor area, sleeps, furnishings and price", () => {
    expect(
      sizes.map(({ id, label, footprint, floors, totalArea, areaPerFloor, sleeps, furnishings, layoutSummary, price }) => ({
        id,
        label,
        footprint,
        floors: floors ?? null,
        totalArea: totalArea ?? null,
        areaPerFloor,
        sleeps,
        furnishings,
        layoutSummary: layoutSummary ?? null,
        price,
      })),
    ).toEqual([
      { id: "20x10", label: "20 × 10 ft", footprint: "20 × 10 ft", floors: null, totalArea: null, areaPerFloor: "200 sq ft", sleeps: "6 people", furnishings: FURNISHINGS_20X10, layoutSummary: null, price: "₹1,99,420" },
      { id: "30x10", label: "30 × 10 ft", footprint: "30 × 10 ft", floors: null, totalArea: null, areaPerFloor: "300 sq ft", sleeps: "8 people", furnishings: FURNISHINGS_30X10, layoutSummary: null, price: "₹2,53,700" },
    ]);
    // The same keys and order as the price options, so the selector and the table cannot drift apart.
    expect(sizes.map((s) => s.id)).toEqual(priceOptions.options.map((o) => o.id));
  });

  it("gives each size its own views, front first, the 30 × 10 ft interior last, and never one image to both", () => {
    expect(Object.fromEntries(sizes.map((s) => [s.id, s.images]))).toEqual({
      "20x10": GALLERY_20X10,
      "30x10": GALLERY_30X10,
    });
    expect([...SLEEPING_CABIN_30X10_IMAGES]).toEqual(GALLERY_30X10);
    const all = sizes.flatMap((s) => s.images);
    expect(new Set(all).size).toBe(all.length);
  });

  it("shows no interior for the 20 × 10 ft cabin, which does not match its furnished package (owner, 2026-12-22)", () => {
    const small = sizes.find((s) => s.id === "20x10")!;
    expect(small.images).toEqual(GALLERY_20X10);
    expect(small.images.some((src) => /interior/i.test(src))).toBe(false);
    // Nowhere else either: not the product gallery (also the og:image and JSON-LD images), not another size.
    expect(product.images).not.toContain(HIDDEN_20X10_INTERIOR);
    expect(sizes.flatMap((s) => s.images)).not.toContain(HIDDEN_20X10_INTERIOR);
    // The file and its alt stay, so a matching view can replace it later; nothing was deleted.
    expect(existsSync(join(process.cwd(), "public", HIDDEN_20X10_INTERIOR))).toBe(true);
    expect(getImageAltText(HIDDEN_20X10_INTERIOR)).toMatch(/^Inside a sleeping cabin/);
    // The package, sleeps and price the 20 × 10 ft card shows are unchanged.
    expect({ sleeps: small.sleeps, furnishings: small.furnishings, price: small.price }).toEqual({
      sleeps: "6 people",
      furnishings: FURNISHINGS_20X10,
      price: "₹1,99,420",
    });
  });

  it("selects the 20 × 10 ft cabin on load, whose front corner is the gallery's first image, og:image and card image", () => {
    expect(SLEEPING_CABIN_DEFAULT_SIZE_ID).toBe("20x10");
    expect(product.images).toEqual(GALLERY_20X10);
    expect(primaryImageFor(product)).toBe(GALLERY_20X10[0]);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY_20X10[0]);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
  });

  it("is shown only on this page and only while it is enquiry-only, with its own radio group", () => {
    expect(SLEEPING_CABIN_SKU).toBe(SKU);
    expect(sleepingCabinSizeOptions({ sku: "POC-WDH", priceOptions, galleryImages: [] })).toBeUndefined();
    expect(sleepingCabinSizeOptions({ sku: undefined, priceOptions, galleryImages: [] })).toBeUndefined();
    expect(sleepingCabinSizeOptions({ sku: SKU, priceOptions: quoteOnlyPriceOptions(SKU, true), galleryImages: [] })).toBeUndefined();
    expect(workmenSizeOptions({ sku: SKU, priceOptions, galleryImages: [] })).toBeUndefined();
    expect(diningHallSizeOptions({ sku: SKU, priceOptions, galleryImages: [] })).toBeUndefined();
    expect(SLEEPING_CABIN_RADIO_GROUP).toBe("standalone-sleeping-cabin-size");
    expect(viewSource).toContain("const sleepingCabinSizeViews: WorkmenSizeView[] | undefined = sleepingCabinSizeOptions({");
    expect(viewSource).toContain(
      "? { sizes: sleepingCabinSizeViews, defaultSizeId: SLEEPING_CABIN_DEFAULT_SIZE_ID, radioGroupName: SLEEPING_CABIN_RADIO_GROUP }",
    );
    expect(viewSource).toContain("priceLabel={priceOptions.priceLabel}");
  });

  it("shows the selected size's sleeps and furnishings after its floor area, the owner's price label, and sends the size with the enquiry", () => {
    const single = selectorSource.slice(selectorSource.indexOf("A single-storey size (Portable Canteen Cabin for Workers)"));
    expect(single).toMatch(/<dt[^>]*>Sleeps<\/dt>\s*<dd[^>]*>\s*\{selected\.sleeps\}\s*<\/dd>/);
    expect(single).toMatch(/<dt[^>]*>Furnishings included<\/dt>\s*<dd[^>]*>\s*<ul[^>]*>\s*\{selected\.furnishings\.map/);
    expect(single.indexOf("Floor area")).toBeLessThan(single.indexOf("Sleeps"));
    expect(single.indexOf("Sleeps")).toBeLessThan(single.indexOf("Furnishings included"));
    expect(single.indexOf("Furnishings included")).toBeLessThan(single.indexOf("{priceLabel}"));
    expect(selectorSource).toContain('priceLabel = "Base price including GST",');
    expect(selectorSource).toMatch(/<p[^>]*>\{priceLabel\}<\/p>\s*<p[^>]*>\{selected\.price\}<\/p>\s*<p[^>]*>\{priceNote\}<\/p>/);
    expect(selectorSource).toContain("designOption={selected.label}");
  });
});

describe("Portable Worker Sleeping Cabin: the owner's copy below the selector", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Cabin specifications",
      "Each cabin is built on a mild steel frame with insulated sandwich panels, a sloped sheet roof, and vinyl flooring over cement board.",
      "A lockable steel entrance door and mesh-screened windows on both long walls provide access and cross-ventilation.",
      "Factory-fitted electricals include a fan, LED lights, sockets, and an MCB distribution board.",
      "The steel bunks and lockers are fitted at the factory. Each locker has a hasp for a personal padlock.",
      "Delivery and site setup",
      "Share your delivery PIN code, crew size, and site access details so we can confirm transport, placement, and base requirements.",
      "The cabin is configured for sleeping.",
      "Where the site needs toilets or cooking facilities, those can be arranged separately.",
      "For larger crews or multiple sleeping rooms, see the",
      "range.",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("has the owner's two FAQs", () => {
    expect(STANDALONE_SLEEPING_CABIN_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can I order the cabin without beds and lockers?",
        "Yes. The displayed prices cover the furnished packages above. Request a separate quote if you already have your own furniture.",
      ],
      ["Does the cabin include a toilet?", "The cabin is a dedicated sleeping room. A separate toilet unit can be quoted if needed."],
    ]);
  });

  it("links once to the Labour Hutments page, whose URL resolves, and leaves the quote button to the size selector", () => {
    expect(content.match(/getProductDetailPath\(LABOUR_HUTMENTS\)/g)).toHaveLength(1);
    expect(content).toContain('getProductById("24")');
    expect(getProductDetailPath(getProductById("24")!)).toBe("/products/labor-hutments");
    // The selector's button sends the selected size with the enquiry; a size-less button here would not.
    expect(content).not.toMatch(/href="\/contact"|Request a Site Quote<|<Button/);
  });

  it("repeats no price and offers no buy path", () => {
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("is rendered on this product's page only", () => {
    expect(viewSource.match(/<StandaloneSleepingCabinContent \/>/g)).toHaveLength(1);
    expect(viewSource).toContain(`{slug === "${SLUG}" && <div className="mt-16"><StandaloneSleepingCabinContent /></div>}`);
  });
});

describe("Portable Worker Sleeping Cabin: images", () => {
  const ALL = [...GALLERY_20X10, ...GALLERY_30X10];

  it("serves each view with the AI source type in its XMP", () => {
    for (const src of ALL) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const bytes = readFileSync(file).toString("latin1");
      expect({ src, ai: bytes.includes(AI_SOURCE) }).toEqual({ src, ai: true });
      expect({ src, notPhoto: bytes.includes("AI-generated image, not a photograph.") }).toEqual({ src, notPhoto: true });
    }
  });

  it("gives each view alt text that names only what it shows, never a photo or a size, and no visible label or caption", () => {
    for (const src of ALL) {
      const alt = getImageAltText(src);
      expect({ src, hasAlt: typeof alt === "string" && alt.length > 40 }).toEqual({ src, hasAlt: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render/i.test(alt!) }).toEqual({ src, photoOrLabel: false });
      // The size is the selector's to state; the views themselves do not show it.
      expect({ src, size: /\d+\s*[×x]\s*\d+/.test(alt!) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    // The 2026-12-15 owner draft alts named things the 20 × 10 ft views do not show.
    for (const src of GALLERY_20X10) {
      expect({ src, unseen: /end door|three window|overhang|ceiling fan/i.test(getImageAltText(src)!) }).toEqual({ src, unseen: false });
    }
    // The 30 × 10 ft interior shows more bunks than the eight-berth package, so its alt counts none.
    expect(getImageAltText(GALLERY_30X10[2])).not.toMatch(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s+(double|two-tier)?\s*(steel\s+)?bunks?\b/i);
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });
});
