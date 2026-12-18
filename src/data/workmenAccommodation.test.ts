import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, categories, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { categoryModels, resolveCategoryLanding } from "./categoryLandings";
import { portableCabinRangeModels } from "./portableCabinRange";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageLabel, getProductGalleryNote, productImageAltText } from "./productImageCaptions";
import { getCardImageDisclosure, hasExactProductPhoto, visibleImageCaption } from "./productImageDisclosure";
import {
  BLOCK_100X24_SECTION_IMAGES,
  BLOCK_120X24_SECTION_IMAGES,
  BLOCK_40X24_SECTION_IMAGES,
  BLOCK_80X24_SECTION_IMAGES,
  BLOCK_90X24_SECTION_IMAGES,
  WORKMEN_BLOCK_SIZES,
  blockLabel,
  footprintLabel,
  formatSqFt,
  grossAreaPerFloorSqFt,
  totalGrossAreaSqFt,
  workmenBlockSize,
} from "./workmenAccommodationSizes";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { buildProductPageMetadata, primaryImageFor } from "@/lib/seo/productPageMeta";
import { OFF_FEED_PRODUCT_PAGE_META } from "./offFeedProductPageMeta";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { getProductSEO } from "./productSEO";
import { optionAreaPerFloorSqFt, optionGrossAreaSqFt, optionLabel, quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/**
 * Workmen Accommodation (POC-WA-G1, id 39).
 *
 * Owner brief 2026-12-04: no quotation, floor plan, job card or production record states what the
 * ₹23,60,000 price bought, and no document supports a BIS, NBC 2016, BOCW Act, EHS/ESG, wind-speed,
 * zinc-coating or seismic claim for this build.
 *
 * Owner, 2026-12-08 (#431): so it is ENQUIRY-ONLY. Nothing may sell it online, emit a price offer for
 * it, or send it to Merchant Center. Restoring the sale means changing this test on purpose, together
 * with the verified package.
 *
 * Owner's page copy, 2026-12-13: the page names the block, 60 × 24 ft G+1 (1,440 sq ft gross per floor,
 * 2,880 sq ft in total), and leads with the owner's sections; the earlier sections stay below. The room
 * and bed layout, fittings, delivery and installation scope (including the crane and upper-floor
 * stacking) are confirmed in the written quotation. The gallery is the three AI-generated images
 * supplied with the copy. The owner asked for no "concept" or "illustrative" text on them (2026-12-13),
 * so they carry no visible label; each file keeps the IPTC AI source type in its XMP, and nothing calls
 * them photographs.
 *
 * Owner's 80 × 24 ft copy, 2026-12-13: the page also lists the 80 × 24 ft G+1 block (1,920 sq ft gross
 * per floor, 3,840 sq ft in total) as the second size-table row and in its own section below the
 * 60 × 24 ft one, with four AI-generated images of its own (same rule: no visible label, XMP kept). The
 * owner chose to name both sizes in the H1, the page <title> and the size chip.
 *
 * Owner's three-size brief, 2026-12-14: 60, 80 and 100 × 24 ft G+1 on one page, H1 "G+1 Workmen
 * Accommodation", the owner's comparison table near the top, then one section per size in that order,
 * each showing its GST-inclusive base building price followed immediately by the owner's note and a
 * "Request a Site Quote" button. The prices are page content only (quoteOnlyPriceOptions.ts): the SKU
 * stays enquiry-only, with no cart, no JSON-LD offer and no Merchant feed item.
 *
 * Owner's 40 × 24 ft copy, 2026-12-15: the 40 × 24 ft G+1 sleeping block (960 sq ft gross per floor,
 * 1,920 sq ft in total) is added "before the 60 × 24 ft option": the first comparison-table row, with
 * "Request a Site Quote" in its price column (no price), and the first size section, with five images
 * treated as AI-generated (same rule: no visible label, XMP AI source type) and its own button. Its two
 * FAQs lead the FAQ list.
 *
 * Owner's 90 × 24 ft copy, 2026-12-16: the 90 × 24 ft G+1 block for length-constrained sites (2,160 sq ft
 * gross per floor, 4,320 sq ft in total), between the 80 and 100 × 24 ft options, at ₹33,02,820 including
 * GST, with its own section, AI-generated images (no visible label) and two FAQs after the 80 ft ones.
 * Owner, 2026-12-17: every dropped image is shown (front, rear, front corner, room), with the both-ends
 * three-quarter view chosen on 12-16, and the floor-layout text says the block can have a staircase
 * at one end or at both ends, confirmed on the final layout drawing (owner's wording, 12-17).
 *
 * Owner's 120 × 24 ft copy, 2026-12-16: the 120 × 24 ft G+1 block for long, narrow sites (2,880 sq ft gross
 * per floor, 5,760 sq ft in total), after the 100 × 24 ft option, at the owner-approved ₹44,82,820
 * including GST, with its own section, AI-generated images (no visible label) and two FAQs after the
 * 100 ft ones. Owner, 2026-12-17: all four dropped images are shown (front, three-quarter, room, rear),
 * and the copy keeps its three staircases (one at each end and one in the centre) as written.
 */
const GALLERY = [
  "/images/products/workmen-accommodation-60x24-g1-three-quarter.webp",
  "/images/products/workmen-accommodation-60x24-g1-front.webp",
  "/images/products/workmen-accommodation-60x24-g1-room.webp",
];
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';
const ID = "39";
const SKU = "POC-WA-G1";
const UNSUPPORTED_CLAIM = /\bBIS\b|\bNBC\b|\bBOCW\b|\bEHS\b|\bESG\b|\d\s*m\/s\b|\bgsm\b|[Ss]eismic/;
/** Cost-saving and coverage figures no record supports (owner, 2026-12-08): "20–40% lower than RCC", "20+ states". */
const UNSUPPORTED_FIGURE = /\d+\s*(?:[-–]\s*\d+\s*)?%\s*(?:cost|saving|lower|cheaper)|(?:cheaper|lower) than (?:conventional )?RCC|\d+\s*\+\s*(?:Indian\s+)?states/i;
const WORKER_RANGE = /50\s*(?:[-–]|to)\s*500/;
/** Wording that offers an online purchase or a price the buyer could pay. */
const SALE_WORDING = /buy (?:it |the [^.]* )?online|order online|add to cart|buy now|secure payment|fixed (?:online |GST-inclusive )?price|before you order/i;
/**
 * The owner's six sizes, in page order, and their approved GST-inclusive base prices (2026-12-13/14/16);
 * the 40 × 24 ft block has none: "Show Request a Site Quote in the price column for this size" (2026-12-15).
 */
const SIZES: { id: string; label: string; price: string | null }[] = [
  { id: "40x24-g1", label: "40 × 24 ft G+1", price: null },
  { id: "60x24-g1", label: "60 × 24 ft G+1", price: "₹22,16,040" },
  { id: "80x24-g1", label: "80 × 24 ft G+1", price: "₹29,54,720" },
  { id: "90x24-g1", label: "90 × 24 ft G+1", price: "₹33,02,820" },
  { id: "100x24-g1", label: "100 × 24 ft G+1", price: "₹38,14,820" },
  { id: "120x24-g1", label: "120 × 24 ft G+1", price: "₹44,82,820" },
];
const PRICE_NOTE =
  "Base building price including GST. Freight, crane unloading and on-site stacking are extra and quoted separately based on the delivery PIN code and site access.";

const product = products.find((p) => p.id === ID)!;
const commerce = getCommerce(ID)!;
const pageSource = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
/** The Product JSON-LD description (ProductDetailServer passes productSEO.description). */
const jsonLdDescription = getProductSEO(ID, product.name).description;
const meta = () => buildProductPageMetadata(product, getProductDetailPath(product));
/** The source of one size section: from its opening tag to the end of its <section>. */
const sizeSection = (id: string): string => {
  const start = pageSource.indexOf(`<section id="workmen-accommodation-${id}"`);
  return start < 0 ? "" : pageSource.slice(start, pageSource.indexOf("</section>", start));
};
/**
 * The page <title> text. buildPageMetadata returns `{ absolute: "<title>" }` for product pages, so
 * String(m.title) would read "[object Object]" and the title checks below would test nothing.
 */
const titleText = (title: unknown): string =>
  title && typeof title === "object" && "absolute" in title ? String((title as { absolute: unknown }).absolute) : String(title ?? "");

describe("Workmen Accommodation (POC-WA-G1) is enquiry-only", () => {
  it("keeps its static commerce identity and price record", () => {
    expect({ id: commerce.id, sku: commerce.sku, kind: commerce.kind, basePrice: commerce.basePrice }).toEqual({
      id: ID,
      sku: SKU,
      kind: "product",
      // Kept unchanged so the sale can be restored by one flag, with the verified package.
      basePrice: 2000000,
    });
    expect(product.sku).toBe(SKU);
  });

  it("cannot be bought online, priced as a sale, or sent to Merchant Center", () => {
    expect(commerce.priceConfirmed).toBe(false);
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(false);
    // The explicit feed exclusion stays as a second layer.
    expect(feedExclusionFor(SKU)).toBeDefined();
  });

  it("a stale cart line is never charged: the cart, checkout and Razorpay order route all refuse it", () => {
    // Cart, Checkout and app/api/razorpay/order all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.lines).toEqual([]);
    expect(alone.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(alone.payable).toBe(false);
    // Beside a purchasable product the whole order is refused, not silently charged without it.
    const mixed = computeTotals({ items: [{ productId: "48", quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual(["48"]);
    expect(mixed.payable).toBe(false);
  });

  it("its Product JSON-LD carries no offer, price or availability", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: commerce.h1Title,
      description: jsonLdDescription,
      sku: product.sku,
      slug: getProductDetailPath(product).replace(/^\/products\//, ""),
      category: product.category,
    }) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    const text = JSON.stringify(ld);
    expect(text).not.toMatch(/"price"|InStock|"priceCurrency"|2360000|2000000|2216040|2954720|3302820|3814820|4482820|1878000|2504000|2799000|3232898|3799000/);
  });

  it("states the owner's 40, 60, 80, 90, 100 and 120 × 24 ft G+1 blocks in its name, title, size chip, specifications and size table", () => {
    // Owner, 2026-12-14: H1 "G+1 Workmen Accommodation"; the <title> and size chip name the sizes (four
    // since the owner's 40 × 24 ft copy, 2026-12-15; five since the 90 × 24 ft copy and six since the
    // 120 × 24 ft copy, both 2026-12-16).
    expect(commerce.h1Title).toBe("G+1 Workmen Accommodation");
    expect(commerce.feedTitle).toBe("G+1 Workmen Accommodation: 40, 60, 80, 90, 100 and 120 × 24 ft | Portable Office Cabin");
    // The page <title> names the same six sizes in ≤ 60 characters, without the brand suffix (owner brief
    // 2026-12-18, offFeedProductPageMeta.ts); the Shopping feedTitle above is unchanged.
    expect(titleText(meta().title)).toBe("G+1 Workmen Accommodation: 40, 60, 80, 90, 100, 120 × 24 ft");
    expect(commerce.size).toBe("40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft, G+1 (two-storey)");
    const specs = Object.fromEntries((product.specifications ?? []).map((s) => [s.label, s.value]));
    // The page's "Size:" line takes the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec): that must be the footprint, not the gross-area row.
    const sizeLine = (product.specifications ?? []).find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label));
    expect(sizeLine).toEqual({ label: "Dimensions (Outside Footprint)", value: "40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft" });
    expect({
      configuration: specs["Configuration"],
      footprint: specs["Dimensions (Outside Footprint)"],
      perFloor: specs["Gross Area per Floor"],
      total: specs["Total Gross Floor Area"],
    }).toEqual({
      configuration: "G+1 (ground floor + one upper floor)",
      footprint: "40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft",
      perFloor: "960 sq ft (40 × 24 ft), 1,440 sq ft (60 × 24 ft), 1,920 sq ft (80 × 24 ft), 2,160 sq ft (90 × 24 ft), 2,400 sq ft (100 × 24 ft) or 2,880 sq ft (120 × 24 ft)",
      total: "1,920 sq ft (40 × 24 ft), 2,880 sq ft (60 × 24 ft), 3,840 sq ft (80 × 24 ft), 4,320 sq ft (90 × 24 ft), 4,800 sq ft (100 × 24 ft) or 5,760 sq ft (120 × 24 ft); usable room area depends on the final layout",
    });
    // The size table is computed from the footprint, so it agrees with the specifications: six rows,
    // 40 × 24 ft first, labelled as in the owner's comparison table ("40 × 24 ft G+1").
    const rows = WORKMEN_BLOCK_SIZES.map((block) => ({
      id: block.id,
      configuration: block.configuration,
      label: blockLabel(block),
      footprint: footprintLabel(block),
      perFloor: formatSqFt(grossAreaPerFloorSqFt(block)),
      total: formatSqFt(totalGrossAreaSqFt(block)),
    }));
    expect(rows).toEqual([
      { id: "40x24-g1", configuration: specs["Configuration"], label: "40 × 24 ft G+1", footprint: "40 × 24 ft", perFloor: "960 sq ft", total: "1,920 sq ft" },
      { id: "60x24-g1", configuration: specs["Configuration"], label: "60 × 24 ft G+1", footprint: "60 × 24 ft", perFloor: "1,440 sq ft", total: "2,880 sq ft" },
      { id: "80x24-g1", configuration: specs["Configuration"], label: "80 × 24 ft G+1", footprint: "80 × 24 ft", perFloor: "1,920 sq ft", total: "3,840 sq ft" },
      { id: "90x24-g1", configuration: specs["Configuration"], label: "90 × 24 ft G+1", footprint: "90 × 24 ft", perFloor: "2,160 sq ft", total: "4,320 sq ft" },
      { id: "100x24-g1", configuration: specs["Configuration"], label: "100 × 24 ft G+1", footprint: "100 × 24 ft", perFloor: "2,400 sq ft", total: "4,800 sq ft" },
      { id: "120x24-g1", configuration: specs["Configuration"], label: "120 × 24 ft G+1", footprint: "120 × 24 ft", perFloor: "2,880 sq ft", total: "5,760 sq ft" },
    ]);
    // Every footprint and area the specifications state is one the table computes.
    for (const row of rows) {
      expect(specs["Dimensions (Outside Footprint)"]).toContain(row.footprint);
      expect(specs["Gross Area per Floor"]).toContain(`${row.perFloor} (${row.footprint})`);
      expect(specs["Total Gross Floor Area"]).toContain(`${row.total} (${row.footprint})`);
    }
    // An unknown key throws, so a renamed row cannot silently drop from the page (no toThrow in vitest-compat).
    let unknownKeyThrew = false;
    try {
      workmenBlockSize("140x24-g1");
    } catch {
      unknownKeyThrew = true;
    }
    expect(unknownKeyThrew).toBe(true);
    // The visible description and the meta/JSON-LD description are the owner's opening paragraph.
    expect(product.description).toBe(
      "A two-storey modular building for sleeping rooms and shared facilities on sites with limited space. The upper floor is arranged for sleeping rooms. The ground floor can accommodate additional rooms or a mix of dormitories, kitchen and dining space, storage and a supervisor’s room.",
    );
  });

  it("says the room and bed layout, fittings and installation (crane, stacking) come with the quotation, and no longer that the dimensions do", () => {
    const specs = Object.fromEntries((product.specifications ?? []).map((s) => [s.label, s.value]));
    expect(specs["Room & Bed Layout"]).toBe("Confirmed in your written quotation");
    expect(specs["Fittings"]).toMatch(/confirmed in your written quotation$/);
    expect(specs["Installation"]).toMatch(/your written quotation confirms the delivery and installation scope, including who arranges the crane and the stacking/);
    expect(specs["Dimensions"]).toBeUndefined();
    // The owner's request section and the closing quotation band both say what the quotation confirms.
    expect(pageSource).toContain("Your written quotation will confirm the room and bed layout, fittings, delivery and installation scope, including who arranges the crane and upper-floor stacking.");
    expect(pageSource).toContain("Your written quotation confirms the room and bed layout, fittings and installation scope, including crane and stacking of the upper floor.");
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, dimensionsPending: /dimensions[^.]{0,80}confirmed in (?:your|a) written quotation/i.test(text) }).toEqual({ where, dimensionsPending: false });
    }
  });

  it("leads its content with the owner's sections, in order, and keeps the earlier sections below", () => {
    // Owner, 2026-12-14: the comparison table near the top (since 2026-12-15 the "Compare sizes" block under
    // the size selector, tested below), then the 60, 80, 90, 100 and 120 × 24 ft sections in that order (the 60 × 24 ft section keeps its
    // floor layout, construction and request parts), then the FAQ. The content no longer has a size table
    // of its own, so the sizes are tabled once.
    expect(pageSource).not.toContain('id="size-and-floor-area"');
    expect(pageSource).not.toMatch(/<table[^>]*>[\s\S]{0,600}Gross area per floor/);
    // Owner, 2026-12-15: the 40 × 24 ft section goes "before the 60 × 24 ft option".
    const ids = [
      "workmen-accommodation-40x24-g1",
      "workmen-accommodation-60x24-g1",
      "floor-layout",
      "construction-and-installation",
      "request-layout-quotation",
      "workmen-accommodation-80x24-g1",
      "workmen-accommodation-90x24-g1",
      "workmen-accommodation-100x24-g1",
      "workmen-accommodation-120x24-g1",
      "faq",
    ];
    const at = ids.map((id) => pageSource.indexOf(`id="${id}"`));
    expect(at.every((p) => p > -1)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    expect(at[at.length - 1]).toBeLessThan(pageSource.indexOf("Prefab Labour Colonies & Portable Camps for Indian Projects"));
    for (const heading of [
      "Prefab Labour Colonies & Portable Camps for Indian Projects",
      "Workmen Accommodation Gallery",
      "Larger Camps and Custom Layouts (Quoted Separately)",
      "Design & Layout Considerations for Workmen Colonies",
      "Workmen Accommodation Across Indian Cities & Sectors",
      "Why Choose Portable Office Cabin for Workmen Accommodation",
      "Request a Quotation for Workmen Accommodation",
    ]) {
      expect({ heading, kept: pageSource.includes(heading) }).toEqual({ heading, kept: true });
    }
    // One FAQ list: the owner's two questions for each of the 40, 60, 80, 90, 100 and 120 × 24 ft blocks, then the
    // eight earlier ones.
    const q = (text: string) => pageSource.indexOf(`q: "${text}"`);
    const order = [
      "Which option should I choose if I need a kitchen or store in the same building?",
      "Can I add the 40 × 24 ft G+1 block to an existing site?",
      "Can both floors be used for sleeping rooms?",
      "When should I choose the 80 × 24 ft G+2 block?",
      "When should I choose one 80 ft block instead of two 60 ft blocks?",
      "Can I add a third floor later?",
      "How much space should I allow for the 90 × 24 ft block?",
      "When should I choose the 90 ft block over the 100 ft option?",
      "When should I choose one 100 ft block over two shorter blocks?",
      "Does a 100 ft block need a different foundation?",
      "When should I choose the 120 ft two-storey block?",
      "Can the block be installed and handed over in stages?",
      "How quickly can a workmen accommodation camp be installed?",
    ].map(q);
    expect(order.every((p) => p > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(pageSource.match(/\bq: "/g)?.length).toBe(20);
    expect(pageSource.match(/<Accordion /g)?.length).toBe(1);
  });

  it("gives each size section its own \"Request a Site Quote\" button for that size, to the contact page", () => {
    // Owner, 2026-12-14: "Use \"Request a Site Quote\" for each size." One button per size section, keyed
    // to that section's size; the old "Request a Layout & Quotation" label is gone.
    for (const { id } of SIZES) {
      const section = sizeSection(id);
      expect({ id, found: section.length > 0 }).toEqual({ id, found: true });
      const buttons = [...section.matchAll(/<SiteQuoteButton blockId="([^"]+)" \/>/g)].map((m) => m[1]);
      expect({ id, buttons }).toEqual({ id, buttons: [id] });
      // Each section asks for what the brief lists, including the delivery PIN code (the 40 × 24 ft
      // section in the owner's own words of 2026-12-15). The 90 and 120 × 24 ft sections ask, in the owner's
      // own words of 2026-12-16, for the plot dimensions and headcount; their price note above names the PIN
      // code.
      expect({
        id,
        asksForPin:
          id === "40x24-g1"
            ? section.includes("Share your crew headcount, available plot dimensions and delivery PIN code.")
            : id === "90x24-g1" || id === "120x24-g1"
              ? section.includes('<strong className="font-semibold text-foreground">available plot dimensions and peak crew headcount</strong>') &&
                section.includes(`<SizePrice blockId="${id}" />`)
              : /Share your delivery PIN code, peak (?:workforce )?headcount, (?:available )?plot dimensions(?:,| and) required facilities/.test(section),
        heading: section.includes("Request a site quote"),
      }).toEqual({ id, asksForPin: true, heading: true });
    }
    expect(pageSource.match(/<SiteQuoteButton /g)?.length).toBe(SIZES.length);
    expect(pageSource).not.toMatch(/Request a Layout|layout and quotation</);
    // The button itself: the contact page, the owner's label, and an accessible name that adds the size.
    const start = pageSource.indexOf("const SiteQuoteButton");
    const button = pageSource.slice(start, pageSource.indexOf("\n);", start));
    expect(button).toContain('href="/contact"');
    expect(button).toContain("Request a Site Quote <ChevronRight");
    expect(button).toContain("aria-label={`Request a Site Quote for the ${blockLabel(workmenBlockSize(blockId))}`}");
    expect(SIZES.map(({ id }) => `Request a Site Quote for the ${blockLabel(workmenBlockSize(id))}`)).toEqual(
      SIZES.map(({ label }) => `Request a Site Quote for the ${label}`),
    );
  });

  it("shows each priced size's approved base price, followed immediately by the owner's note, in its section and the comparison table", () => {
    const options = quoteOnlyPriceOptions(SKU, isPurchasable(ID))!;
    expect(options.priceNote).toBe(PRICE_NOTE);
    const shown = (basePrice: number | undefined) => (basePrice === undefined ? null : formatINR(sellPrice(basePrice)));
    expect(options.options.map((o) => ({ id: o.id, price: shown(o.basePrice) }))).toEqual(
      SIZES.map(({ id, price }) => ({ id, price })),
    );
    // Each priced size section renders its own price block (the price, then the note, nothing between);
    // the 40 × 24 ft section, quoted by site, renders none (owner, 2026-12-15).
    for (const { id, price } of SIZES) {
      expect({ id, prices: sizeSection(id).match(/<SizePrice blockId="[^"]+" \/>/g) ?? [] }).toEqual({
        id,
        prices: price === null ? [] : [`<SizePrice blockId="${id}" />`],
      });
    }
    const sizePrice = pageSource.slice(pageSource.indexOf("const SizePrice"), pageSource.indexOf("const SiteQuoteButton"));
    expect(sizePrice).toMatch(/\{formatINR\(sellPrice\(option\.basePrice\)\)\}<\/div>\s*<p[^>]*>\{PRICE_OPTIONS\.priceNote\}<\/p>/);
    expect(sizePrice).toContain("Base price including GST");
    // A size without a price shows nothing here: never a ₹0 or "₹NaN".
    expect(sizePrice).toContain("if (!PRICE_OPTIONS || !option || option.basePrice === undefined) return null;");
    // The comparison table (QuoteOnlyPriceOptionsTable.tsx; since the owner's selector brief of 2026-12-15
    // the "Compare sizes" block under the size selector): the owner's four columns, one row per size in
    // page order with the owner's figures, the note directly below it (quoteOnlyPriceOptions.test.ts checks
    // where it renders). The 40 × 24 ft row has no price: its price column says "Request a Site Quote"
    // (null below).
    expect(
      options.options.map((o) => ({
        configuration: optionLabel(o),
        perFloor: `${optionAreaPerFloorSqFt(o).toLocaleString("en-IN")} sq ft`,
        total: `${optionGrossAreaSqFt(o).toLocaleString("en-IN")} sq ft`,
        price: shown(o.basePrice),
      })),
    ).toEqual([
      { configuration: "40 × 24 ft G+1", perFloor: "960 sq ft", total: "1,920 sq ft", price: null },
      { configuration: "60 × 24 ft G+1", perFloor: "1,440 sq ft", total: "2,880 sq ft", price: "₹22,16,040" },
      { configuration: "80 × 24 ft G+1", perFloor: "1,920 sq ft", total: "3,840 sq ft", price: "₹29,54,720" },
      { configuration: "90 × 24 ft G+1", perFloor: "2,160 sq ft", total: "4,320 sq ft", price: "₹33,02,820" },
      { configuration: "100 × 24 ft G+1", perFloor: "2,400 sq ft", total: "4,800 sq ft", price: "₹38,14,820" },
      { configuration: "120 × 24 ft G+1", perFloor: "2,880 sq ft", total: "5,760 sq ft", price: "₹44,82,820" },
    ]);
    const table = readFileSync(join(process.cwd(), "src/components/products/QuoteOnlyPriceOptionsTable.tsx"), "utf8");
    expect([...table.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1])).toEqual([
      "Configuration",
      "Gross area per floor",
      "Total gross floor area",
      "Base price including GST",
    ]);
    // Owner, 2026-12-15: "Show Request a Site Quote in the price column for this size." A row without a
    // price shows that link (to its own section, which holds the button) instead of a ₹ figure.
    expect(table).toContain("value: option.basePrice === undefined ? undefined : formatINR(sellPrice(option.basePrice)),");
    expect(table).toMatch(
      /href=\{`#\$\{option\.sectionId\}`\}\s*aria-label=\{`Request a Site Quote for the \$\{optionLabel\(option\)\}`\}[\s\S]{0,400}>\s*Request a Site Quote\s*<\/a>/,
    );
    // The base package is stated once on the page: in the size selector beside the gallery (the price
    // box that also states it is not rendered on this page), not in the content or the table.
    const view = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");
    const selector = readFileSync(join(process.cwd(), "src/components/products/WorkmenSizeSelector.tsx"), "utf8");
    expect(view).toContain("includes={priceOptions.includes}");
    expect(view).toContain("includedItems={priceOptions.includedItems}");
    expect(selector.match(/<QuoteOnlyBasePackage/g)?.length).toBe(1);
    expect(selector).toContain("includedItems={includedItems}");
    expect(table).not.toMatch(/\.includes\}|includes\}/);
    expect(pageSource).not.toMatch(/\.includes\}|insulated panels, roof, doors, windows, fans, lights and wiring/);
    // The prices apply only while the SKU is not purchasable (one fixed price if it ever is).
    expect(pageSource).toContain("const PRICE_OPTIONS = quoteOnlyPriceOptions(getCommerce(WORKMEN_ID)?.sku, isPurchasable(WORKMEN_ID));");
  });

  it("links the G+2 FAQ, and only it, to the Labour Colony product page, which sells the 80 × 24 ft G+2 block", () => {
    const labourColony = products.find((p) => p.id === "40")!;
    expect(getProductDetailPath(labourColony)).toBe("/products/labour-colony");
    expect(getCommerce("40")!.size).toMatch(/^80 ft × 24 ft, Ground \+ 2 Floors \(G\+2\)/);
    expect(pageSource).toContain('<Link href="/products/labour-colony" className="font-medium text-accent hover:underline">Prefabricated Labour Colony</Link>');
    // Owner, 2026-12-14: "Link to it once for buyers who need three storeys": the G+2 FAQ carries the link.
    expect(pageSource.match(/href="\/products\/labour-colony"/g)?.length).toBe(1);
    const g2Faq = pageSource.slice(pageSource.indexOf('q: "When should I choose the 80 × 24 ft G+2 block?"'));
    expect(g2Faq.slice(0, 600)).toContain('<Link href="/products/labour-colony"');
    // The owner's draft link (/products/prefabricated-labour-colony) is not a page on this site.
    expect(products.some((p) => getProductDetailPath(p) === "/products/prefabricated-labour-colony")).toBe(false);
    expect(pageSource).not.toContain("/products/prefabricated-labour-colony");
    // The owner's 120 × 24 ft FAQ (2026-12-16) names the Labour Colony page too, without a second link.
    const longFaq = pageSource.slice(pageSource.indexOf('q: "When should I choose the 120 ft two-storey block?"'));
    expect(longFaq.slice(0, 600)).toContain("If available ground area is the main constraint, see our Labour Colony page for the three-storey option.");
    expect(longFaq.slice(0, 600)).not.toContain("/products/labour-colony");
  });

  it("shows the owner's 40 × 24 ft G+1 copy in its own section, before the 60 × 24 ft one, with figures computed from the size table", () => {
    const section = sizeSection("40x24-g1");
    expect(section).toContain("40 × 24 ft G+1 Workmen Accommodation");
    expect(pageSource.indexOf('<section id="workmen-accommodation-40x24-g1"')).toBeLessThan(pageSource.indexOf('<section id="workmen-accommodation-60x24-g1"'));
    // The owner's text, as written (the "best suited for" line comes from the owner's table row).
    for (const text of [
      "The 40 × 24 ft G+1 is our compact two-storey sleeping block. Both floors are dedicated to sleeping rooms, giving you",
      "It suits sites that already have a canteen, washrooms and a site office, or projects that need additional rooms as a new crew arrives.",
      "a compact, sleeping-only block for sites with existing dining, toilets and bathing facilities.",
      "Floor layout and fittings",
      "Sleeping rooms open onto covered walkways. An external steel staircase at one end gives direct access to the upper floor. Rooms are fitted at the factory with mesh-screened windows, lockable doors, fans, lights and sockets. Workers use the site’s existing toilets and bathing facilities or a separate washroom block nearby.",
      "Construction and installation",
      "The block is factory-built in sections using a modular steel frame, insulated sandwich panels and a sloped sheet roof. The modules are placed on a prepared base, with the upper floor stacked by crane. If the project changes, the modular sections can be dismantled and relocated.",
      "Request a site quote",
      "Share your crew headcount, available plot dimensions and delivery PIN code.",
      "We’ll check how the block fits alongside your existing facilities. Your written quotation will confirm the room and bed layout, fittings, freight, crane and installation scope.",
    ]) {
      expect({ text, inSection: section.includes(text) }).toEqual({ text, inSection: true });
    }
    expect(section).toContain('<SiteQuoteButton blockId="40x24-g1" />');
    expect(section).toContain("BLOCK_40X24_SECTION_IMAGES.map");
    // No price for this size: no price block and no ₹ figure in its section (owner, 2026-12-15).
    expect(section).not.toMatch(/<SizePrice|₹|sellPrice/);
    // 1,920 sq ft of gross floor area on a 960 sq ft footprint, computed from the 40 × 24 ft G+1 row.
    const b40 = workmenBlockSize("40x24-g1");
    expect([formatSqFt(totalGrossAreaSqFt(b40)), formatSqFt(grossAreaPerFloorSqFt(b40))]).toEqual(["1,920 sq ft", "960 sq ft"]);
    expect(section).toContain("{formatSqFt(totalGrossAreaSqFt(BLOCK_40))} of gross floor area</strong> on a");
    expect(section).toContain("{formatSqFt(grossAreaPerFloorSqFt(BLOCK_40))} building footprint</strong>");
    // The owner's two 40 ft FAQs, as written; the 60 × 24 ft G+1 is named in bold, as in the owner's copy.
    const kitchenFaq = pageSource.slice(pageSource.indexOf('q: "Which option should I choose if I need a kitchen or store in the same building?"'));
    expect(kitchenFaq.slice(0, 500)).toContain(
      'Choose the <strong className="font-semibold text-foreground">60 × 24 ft G+1</strong> if you want sleeping rooms, dining and storage under one roof. The 40 ft block is designed around sleeping rooms on both floors.',
    );
    expect(pageSource).toContain(
      'a: "Yes. It can serve an additional crew using your existing shared facilities. We’ll review the proposed location, prepared base, power connection and crane access when planning the installation."',
    );
  });

  it("shows the five 40 × 24 ft images in that section only, an exterior view first, unlabelled, with AI provenance in each file", () => {
    expect(BLOCK_40X24_SECTION_IMAGES).toEqual([
      "/images/products/workmen-accommodation-40x24-g1-three-quarter.webp",
      "/images/products/workmen-accommodation-40x24-g1-front.webp",
      "/images/products/workmen-accommodation-40x24-g1-front-elevated.webp",
      "/images/products/workmen-accommodation-40x24-g1-rear.webp",
      "/images/products/workmen-accommodation-40x24-g1-room.webp",
    ]);
    for (const image of BLOCK_40X24_SECTION_IMAGES) {
      expect({ image, inGallery: product.images.includes(image) }).toEqual({ image, inGallery: false });
      expect({ image, label: getImageLabel(image) ?? null, card: getCardImageDisclosure(image) ?? null }).toEqual({ image, label: null, card: null });
      expect(image).not.toMatch(/concept/i);
      const alt = getImageAltText(image) ?? "";
      expect({ image, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo|40\s*×\s*24/i)?.[0] ?? null }).toEqual({ image, hasAlt: true, banned: null });
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE), concept: /concept/i.test(bytes.toString("latin1")) }).toEqual({
        image,
        aiSource: true,
        concept: false,
      });
    }
  });

  it("shows the owner's 80 × 24 ft G+1 copy in its own section, with figures computed from the size table", () => {
    const start = pageSource.indexOf('id="workmen-accommodation-80x24-g1"');
    const section = pageSource.slice(start, pageSource.indexOf("</section>", start));
    expect(section).toContain("80 × 24 ft G+1 Workmen Accommodation");
    // The owner's text, as written (the "best suited for" line moved here from the owner's table row).
    for (const text of [
      "The 80 × 24 ft G+1 is our larger two-storey workmen accommodation block. It adds",
      "compared with the 60 × 24 ft option. The extra length gives you more flexibility to keep sleeping rooms, dining and storage in one building.",
      "a larger crew or a ground-floor layout that combines sleeping rooms with dining, storage and other shared facilities.",
      "Sleeping rooms open onto a covered walkway with external steel stair access. Staircase locations and the number of stairs are confirmed for the final layout.",
      "Use it for additional sleeping rooms, a kitchen and dining area, a store and a supervisor’s room, or a combination of these.",
      "The modules are factory-built with a steel frame, insulated sandwich panels and a sloped sheet roof. Windows, doors, fans, lights and wiring are fitted in line with the agreed specification. A crane places and stacks the upper-floor modules on site. The modules retain their lifting lugs for future relocation.",
      "Share your delivery PIN code, peak workforce headcount, available plot dimensions and required facilities.",
      "We’ll help you choose between the 60 × 24 ft and 80 × 24 ft G+1 blocks. Your written quotation will confirm the room and bed layout, fittings, delivery and installation scope, including who arranges the crane and stacking.",
    ]) {
      expect({ text, inSection: section.includes(text) }).toEqual({ text, inSection: true });
    }
    expect(section).toContain('<SiteQuoteButton blockId="80x24-g1" />');
    expect(section).toContain("BLOCK_80X24_SECTION_IMAGES.map");

    // The owner's figures: 480 sq ft more per floor than the 60 × 24 ft block; one 80 ft block = 3,840 sq ft;
    // two 60 ft G+1 blocks = 5,760 sq ft in total on a combined 2,880 sq ft footprint.
    const b60 = workmenBlockSize("60x24-g1");
    const b80 = workmenBlockSize("80x24-g1");
    expect(formatSqFt(grossAreaPerFloorSqFt(b80) - grossAreaPerFloorSqFt(b60))).toBe("480 sq ft");
    expect(formatSqFt(totalGrossAreaSqFt(b80))).toBe("3,840 sq ft");
    expect(formatSqFt(2 * totalGrossAreaSqFt(b60))).toBe("5,760 sq ft");
    expect(formatSqFt(2 * grossAreaPerFloorSqFt(b60))).toBe("2,880 sq ft");
    expect(section).toContain("formatSqFt(grossAreaPerFloorSqFt(BLOCK_80) - grossAreaPerFloorSqFt(BLOCK_60))");
    expect(pageSource).toContain("formatSqFt(totalGrossAreaSqFt(BLOCK_80))");
    expect(pageSource).toContain("formatSqFt(2 * totalGrossAreaSqFt(BLOCK_60))");
    expect(pageSource).toContain("formatSqFt(2 * grossAreaPerFloorSqFt(BLOCK_60))");

    // The third-floor FAQ names the Labour Colony page for the G+2 block; the one link to it is in the
    // G+2 FAQ above (owner, 2026-12-14: link to it once).
    const thirdFloor = pageSource.slice(pageSource.indexOf('q: "Can I add a third floor later?"'));
    expect(thirdFloor.slice(0, 700)).toContain(
      "If you need three floors, specify that at the quotation stage and see our Prefabricated Labour Colony page for the separately engineered 80 × 24 ft G+2 option.",
    );
    expect(thirdFloor.slice(0, 700)).not.toContain("/products/labour-colony");
  });

  it("shows the four 80 × 24 ft images in that section only, unlabelled, with AI provenance in each file", () => {
    expect(BLOCK_80X24_SECTION_IMAGES).toEqual([
      "/images/products/workmen-accommodation-80x24-g1-front.webp",
      "/images/products/workmen-accommodation-80x24-g1-three-quarter.webp",
      "/images/products/workmen-accommodation-80x24-g1-front-full-length.webp",
      "/images/products/workmen-accommodation-80x24-g1-dormitory.webp",
    ]);
    for (const image of BLOCK_80X24_SECTION_IMAGES) {
      // Not in the product gallery (the 60 × 24 ft images stay the gallery, card and og:image).
      expect({ image, inGallery: product.images.includes(image) }).toEqual({ image, inGallery: false });
      // No label, no card entry, no "concept" in the served file name (owner, 2026-12-13).
      expect({ image, label: getImageLabel(image) ?? null, card: getCardImageDisclosure(image) ?? null }).toEqual({ image, label: null, card: null });
      expect(image).not.toMatch(/concept/i);
      const alt = getImageAltText(image) ?? "";
      expect({ image, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo|80\s*×\s*24/i)?.[0] ?? null }).toEqual({ image, hasAlt: true, banned: null });
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE), concept: /concept/i.test(bytes.toString("latin1")) }).toEqual({
        image,
        aiSource: true,
        concept: false,
      });
    }
  });

  it("shows the owner's 100 × 24 ft G+1 copy in its own section, below the 80 × 24 ft one, with figures computed from the size table", () => {
    const section = sizeSection("100x24-g1");
    expect(section).toContain("100 × 24 ft G+1 Workmen Accommodation");
    for (const text of [
      "A workforce wing in one building",
      // "The largest two-storey option" until the owner's 120 × 24 ft copy (2026-12-16) added a longer block.
      "The 100 ft two-storey option in our Workmen Accommodation range provides",
      "Its 100 ft length lets you bring sleeping rooms, dining and site support into one building, with separate zones for each function.",
      "The upper floor can be planned with sleeping rooms opening onto a covered walkway. Staircases at both ends can be considered, with their locations and exit routes confirmed in the final layout.",
      "On the ground floor, one end can house additional sleeping rooms while the other can accommodate a kitchen, dining area, lockable store, supervisor’s office or first-aid room. Where two crews or separate men’s and women’s accommodation are needed, we can review a layout with distinct zones and separate access.",
      "The sections are factory-built with a modular steel frame, insulated sandwich panels and a sloped sheet roof. Doors, windows, fans, lights and wiring are fitted according to the agreed specification.",
      "On site, the ground-floor modules are placed on the prepared base, the upper-floor modules are stacked by crane, and the stairs and walkway are assembled. The modules retain their lifting lugs for future dismantling and relocation.",
      "We’ll help you compare one 100 ft block with two shorter blocks. Your written quotation will confirm the room and bed layout, fittings, access arrangement and installation scope.",
    ]) {
      expect({ text, inSection: section.includes(text) }).toEqual({ text, inSection: true });
    }
    // 2,400 sq ft per floor and 4,800 sq ft in total, computed from the 100 × 24 ft G+1 row.
    const b100 = workmenBlockSize("100x24-g1");
    expect([formatSqFt(grossAreaPerFloorSqFt(b100)), formatSqFt(totalGrossAreaSqFt(b100))]).toEqual(["2,400 sq ft", "4,800 sq ft"]);
    expect(section).toContain("{formatSqFt(grossAreaPerFloorSqFt(BLOCK_100))} per floor");
    expect(section).toContain("{formatSqFt(totalGrossAreaSqFt(BLOCK_100))} of total gross floor area");
    expect(section).toContain("BLOCK_100X24_SECTION_IMAGES.map");
    expect(pageSource).not.toMatch(/largest two-storey/i);
    // The owner's two 100 ft FAQs, as written.
    expect(pageSource).toContain(
      'a: "A single block suits a continuous plot when you want sleeping rooms and shared facilities in one building. Two shorter blocks may work better if a road or slope divides the site, or if one block needs to move to another project earlier."',
    );
    expect(pageSource).toContain(
      'a: "Foundation requirements depend on ground conditions, site levels, building loads and the module support layout. Share any available soil report or site survey so the foundation scope can be confirmed for your project."',
    );
  });

  it("shows the four 100 × 24 ft images in that section only, front view first, unlabelled, with AI provenance in each file", () => {
    expect(BLOCK_100X24_SECTION_IMAGES).toEqual([
      "/images/products/workmen-accommodation-100x24-g1-front.webp",
      "/images/products/workmen-accommodation-100x24-g1-aerial.webp",
      "/images/products/workmen-accommodation-100x24-g1-end.webp",
      "/images/products/workmen-accommodation-100x24-g1-corridor.webp",
    ]);
    for (const image of BLOCK_100X24_SECTION_IMAGES) {
      expect({ image, inGallery: product.images.includes(image) }).toEqual({ image, inGallery: false });
      expect({ image, label: getImageLabel(image) ?? null, card: getCardImageDisclosure(image) ?? null }).toEqual({ image, label: null, card: null });
      const alt = getImageAltText(image) ?? "";
      expect({ image, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo|100\s*×\s*24/i)?.[0] ?? null }).toEqual({ image, hasAlt: true, banned: null });
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE), concept: /concept/i.test(bytes.toString("latin1")) }).toEqual({
        image,
        aiSource: true,
        concept: false,
      });
    }
  });

  it("shows the owner's 90 × 24 ft G+1 copy in its own section, between the 80 and 100 × 24 ft ones, with figures computed from the size table", () => {
    const section = sizeSection("90x24-g1");
    const at = (id: string) => pageSource.indexOf(`<section id="workmen-accommodation-${id}"`);
    expect(at("80x24-g1") < at("90x24-g1") && at("90x24-g1") < at("100x24-g1")).toBe(true);
    // The owner's heading and text, as written (the figures are computed; the "best suited for" line comes
    // from the owner's table row, as for the 40 and 80 × 24 ft blocks).
    for (const text of [
      "90 × 24 ft G+1 Workmen Accommodation for Length-Constrained Sites",
      "A strip beside a boundary wall or between two existing sheds may give you around 95 ft of clear length. The{\" \"}",
      '<strong className="font-semibold text-foreground">90 × 24 ft G+1</strong> block is designed for that space. It provides{" "}',
      "{formatSqFt(grossAreaPerFloorSqFt(BLOCK_90))} per floor and {formatSqFt(totalGrossAreaSqFt(BLOCK_90))} across two floors",
      ". It adds one bay per floor over the 80 ft option and uses {BLOCK_100.lengthFt - BLOCK_90.lengthFt} ft less building length than the 100 ft option.",
      "sites with about 95 ft of clear length that need more accommodation than the 80 ft block provides.",
      "Upper-floor sleeping rooms open onto a covered walkway. The 90 × 24 ft G+1 block can be configured with an external steel staircase at one end or staircases at both ends. The staircase arrangement is confirmed on the final layout drawing. The ground floor can be laid out entirely as sleeping rooms or include a dining area, store and supervisor’s room. We confirm the room and bed layout with you on the drawing.",
      "We manufacture the modules at our factory using a steel frame, insulated sandwich panels and a sloped sheet roof. The modules arrive with doors, windows, fans, lights and wiring fitted. A crane stacks the upper-floor modules on site. Each module retains its lifting lugs for future relocation.",
      "The displayed price covers the block as specified. Your written quotation confirms the room and bed count, fittings, transport charges and installation scope, including crane and stacking arrangements. Share your{\" \"}",
      "so we can confirm whether this size suits your site.",
    ]) {
      expect({ text, inSection: section.includes(text) }).toEqual({ text, inSection: true });
    }
    expect(section).toContain('<SiteQuoteButton blockId="90x24-g1" />');
    expect(section).toContain('<SizePrice blockId="90x24-g1" />');
    expect(section).toContain("BLOCK_90X24_SECTION_IMAGES.map");
    // Owner, 2026-12-17: one end or both ends, confirmed on the final layout drawing. The earlier
    // one-end-only sentence is gone, so the both-ends three-quarter view matches the text.
    expect(section).toContain("The 90 × 24 ft G+1 block can be configured with an external steel staircase at one end or staircases at both ends. The staircase arrangement is confirmed on the final layout drawing.");
    expect(section).not.toContain("with an external steel staircase at one end.");
    // The figures: 2,160 sq ft per floor, 4,320 sq ft across two floors, 10 ft shorter than the 100 ft
    // block and 10 ft longer than the 80 ft one.
    const b80 = workmenBlockSize("80x24-g1");
    const b90 = workmenBlockSize("90x24-g1");
    const b100 = workmenBlockSize("100x24-g1");
    expect([formatSqFt(grossAreaPerFloorSqFt(b90)), formatSqFt(totalGrossAreaSqFt(b90)), b100.lengthFt - b90.lengthFt, b90.lengthFt - b80.lengthFt]).toEqual([
      "2,160 sq ft",
      "4,320 sq ft",
      10,
      10,
    ]);
    // Owner's publishing notes: the three-storey reference stays with the 80 ft block and the camp-wing
    // layout with the 100 ft one; no city name and no hard-coded price in this section.
    expect(section.match(/G\+2|three-storey|third floor|\bwing\b|Labour Colony|₹|sellPrice|Bengaluru|Chennai|Mumbai|Delhi|Hyderabad/)?.[0] ?? null).toBeNull();
    // The owner's two 90 ft FAQs, as written (the 10 ft is computed from the size table).
    const spaceFaq = pageSource.slice(pageSource.indexOf('q: "How much space should I allow for the 90 × 24 ft block?"'));
    expect(spaceFaq.slice(0, 600)).toContain(
      'Allow approximately <strong className="font-semibold text-foreground">95 × 28 ft</strong> of level space for preliminary planning. We confirm the final space required for the stairs, access and crane setup once we review your site. The 80 ft option uses {BLOCK_90.lengthFt - BLOCK_80.lengthFt} ft less building length if space is tight.',
    );
    expect(pageSource).toContain(
      'a: "Choose the 90 ft block if your available length is below approximately 105 ft or your crew can be accommodated with one fewer bay per floor. It costs less and leaves more of the yard available for materials or site access."',
    );
  });

  it("shows all five 90 × 24 ft images in that section only, the owner's drop plus the both-ends view, unlabelled, with AI provenance in each file", () => {
    // Owner, 2026-12-17: "i want all my dropped images to appear". The 2:1 views first, then the 16:9 ones,
    // each at its supplied shape.
    expect(BLOCK_90X24_SECTION_IMAGES).toEqual([
      "/images/products/workmen-accommodation-90x24-g1-front.webp",
      "/images/products/workmen-accommodation-90x24-g1-rear.webp",
      "/images/products/workmen-accommodation-90x24-g1-front-corner.webp",
      "/images/products/workmen-accommodation-90x24-g1-three-quarter.webp",
      "/images/products/workmen-accommodation-90x24-g1-room.webp",
    ]);
    expect(sizeSection("90x24-g1")).toContain('aspectRatio={i < 2 ? "2/1" : "16/9"}');
    // Each exterior alt says what its view shows; the rear wall claims no staircase.
    const alt90 = (name: string) => getImageAltText(`/images/products/workmen-accommodation-90x24-g1-${name}.webp`) ?? "";
    expect(alt90("front")).toContain("an external steel staircase with yellow treads at the right end");
    expect(alt90("front-corner")).toContain("an external steel staircase with yellow treads at the near end");
    expect(alt90("three-quarter")).toContain("an external steel staircase at each end");
    expect(alt90("rear")).toMatch(/^Rear wall of a long two-storey prefab accommodation block/);
    expect(alt90("rear")).not.toMatch(/stair/i);
    for (const image of BLOCK_90X24_SECTION_IMAGES) {
      expect({ image, inGallery: product.images.includes(image) }).toEqual({ image, inGallery: false });
      expect({ image, label: getImageLabel(image) ?? null, card: getCardImageDisclosure(image) ?? null }).toEqual({ image, label: null, card: null });
      expect(image).not.toMatch(/concept/i);
      const alt = getImageAltText(image) ?? "";
      expect({ image, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo|90\s*×\s*24/i)?.[0] ?? null }).toEqual({ image, hasAlt: true, banned: null });
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE), concept: /concept/i.test(bytes.toString("latin1")) }).toEqual({
        image,
        aiSource: true,
        concept: false,
      });
    }
  });

  it("shows the owner's 120 × 24 ft G+1 copy in its own section, after the 100 × 24 ft one, with figures computed from the size table", () => {
    const section = sizeSection("120x24-g1");
    const at = (id: string) => pageSource.indexOf(`<section id="workmen-accommodation-${id}"`);
    expect(at("100x24-g1") < at("120x24-g1") && at("120x24-g1") < pageSource.indexOf('<section id="faq"')).toBe(true);
    // The owner's heading and text, as written (the figures are computed; the "best suited for" line comes
    // from the owner's table row, as for the 40, 80 and 90 × 24 ft blocks).
    for (const text of [
      "120 × 24 ft G+1 Workmen Accommodation for Long, Narrow Sites",
      'The <strong className="font-semibold text-foreground">120 × 24 ft G+1 block</strong> provides{" "}',
      "{formatSqFt(grossAreaPerFloorSqFt(BLOCK_120))} per floor and {formatSqFt(totalGrossAreaSqFt(BLOCK_120))} across two storeys",
      ". Its extended footprint suits projects with a long strip of available land and a two-storey height limit. It can run parallel to a highway, canal, pipeline or rail alignment, or along an industrial compound wall.",
      'Allow approximately <strong className="font-semibold text-foreground">125 × 28 ft of clear space</strong> for preliminary planning. We confirm the final clearance for stair access, crane setup and installation after reviewing your site.',
      "long, narrow sites that need more space for a larger crew within two storeys.",
      "Three external steel staircases serve the covered upper walkway, with one at each end and one in the centre. This gives occupants several access points along the length of the block and allows the layout to be organised into two sections if required. The ground floor can be used for sleeping rooms throughout or can include a dining area, store and supervisor’s room. We confirm the layout with you on the drawing.",
      "We manufacture the modules at our factory using a steel frame, insulated sandwich panels and a sloped sheet roof. The modules arrive with windows, doors, fans, lights and wiring fitted. On site, we position the ground-floor modules on the prepared base, stack the upper-floor modules by crane, and then fit the stairs and walkway. Each module retains its lifting lugs for future relocation.",
      "The displayed price covers the block as specified. Your written quotation confirms the room and bed count, fittings, transport charges and installation scope, including crane and stacking arrangements. Share your{\" \"}",
      "so we can confirm whether this size fits your site.",
    ]) {
      expect({ text, inSection: section.includes(text) }).toEqual({ text, inSection: true });
    }
    expect(section).toContain('<SiteQuoteButton blockId="120x24-g1" />');
    expect(section).toContain('<SizePrice blockId="120x24-g1" />');
    expect(section).toContain("BLOCK_120X24_SECTION_IMAGES.map");
    // The figures: 2,880 sq ft per floor and 5,760 sq ft across two storeys, from the 120 × 24 ft G+1 row.
    const b120 = workmenBlockSize("120x24-g1");
    expect([formatSqFt(grossAreaPerFloorSqFt(b120)), formatSqFt(totalGrossAreaSqFt(b120))]).toEqual(["2,880 sq ft", "5,760 sq ft"]);
    // Owner's publishing notes: the section stays on long plots and two-storey accommodation; the Labour
    // Colony page is mentioned once, in the FAQ; no city name and no hard-coded price in this section.
    expect(section.match(/G\+2|three-storey|third floor|Labour Colony|₹|sellPrice|Bengaluru|Chennai|Mumbai|Delhi|Hyderabad/)?.[0] ?? null).toBeNull();
    // The owner's two 120 ft FAQs, as written (the 5,760 sq ft is computed from the size table).
    const longFaq = pageSource.slice(pageSource.indexOf('q: "When should I choose the 120 ft two-storey block?"'));
    expect(longFaq.slice(0, 600)).toContain(
      "Choose this size when your site can accommodate a long footprint and you need {formatSqFt(totalGrossAreaSqFt(BLOCK_120))} across two floors. If available ground area is the main constraint, see our Labour Colony page for the three-storey option.",
    );
    expect(pageSource).toContain(
      'a: "Phased installation can be planned at the quotation stage. We can assess whether one section can be handed over first, taking into account safe access, services and separation from the remaining lifting and installation work."',
    );
    // The opening paragraph of the earlier sections lists the six sizes.
    expect(pageSource).toContain("This page lists 40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft and 120 × 24 ft G+1 (two-storey)");
  });

  it("shows all four 120 × 24 ft images in that section only, in the owner's order, unlabelled, with AI provenance in each file", () => {
    // Owner, 2026-12-17: "i want all my dropped images to appear" (on 2026-12-16 only the rear view and the
    // room were shown), and the copy keeps its three staircases as written.
    expect(BLOCK_120X24_SECTION_IMAGES).toEqual([
      "/images/products/workmen-accommodation-120x24-g1-front.webp",
      "/images/products/workmen-accommodation-120x24-g1-three-quarter.webp",
      "/images/products/workmen-accommodation-120x24-g1-room.webp",
      "/images/products/workmen-accommodation-120x24-g1-rear.webp",
    ]);
    expect(sizeSection("120x24-g1")).toContain("Three external steel staircases serve the covered upper walkway, with one at each end and one in the centre.");
    expect(sizeSection("120x24-g1")).toContain('aspectRatio={i === 0 ? "2/1" : fullWidth ? "3/1" : "16/9"}');
    // Each alt says only what its view shows: no staircase count, and the rear wall claims no staircase.
    const alt120 = (name: string) => getImageAltText(`/images/products/workmen-accommodation-120x24-g1-${name}.webp`) ?? "";
    for (const name of ["front", "three-quarter"]) {
      expect({ name, alt: alt120(name).match(/\b(?:two|three)\s+(?:external\s+)?(?:steel\s+)?stair|\b(?:centre|center|middle|only)\b/i)?.[0] ?? null }).toEqual({ name, alt: null });
      expect(alt120(name)).toContain("staircase");
    }
    expect(alt120("rear")).toMatch(/^Rear wall of a long two-storey prefab accommodation block/);
    expect(alt120("rear")).not.toMatch(/stair/i);
    for (const image of BLOCK_120X24_SECTION_IMAGES) {
      expect({ image, inGallery: product.images.includes(image) }).toEqual({ image, inGallery: false });
      expect({ image, label: getImageLabel(image) ?? null, card: getCardImageDisclosure(image) ?? null }).toEqual({ image, label: null, card: null });
      expect(image).not.toMatch(/concept/i);
      const alt = getImageAltText(image) ?? "";
      expect({ image, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo|120\s*×\s*24/i)?.[0] ?? null }).toEqual({ image, hasAlt: true, banned: null });
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE), concept: /concept/i.test(bytes.toString("latin1")) }).toEqual({
        image,
        aiSource: true,
        concept: false,
      });
    }
  });

  it("offers no online purchase anywhere, and hard-codes no price in its page source, record or metadata", () => {
    const m = meta();
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      jsonLdDescription,
      metaTitle: titleText(m.title),
      metaDescription: String(m.description ?? ""),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, sale: text.match(SALE_WORDING)?.[0] ?? null, rupee: text.match(/₹\s*[\d,]+/)?.[0] ?? null }).toEqual({ where, sale: null, rupee: null });
    }
    // The page's base prices come only from quoteOnlyPriceOptions.ts (display only), and the owner's
    // price wording offers no online purchase either.
    const o = quoteOnlyPriceOptions(SKU, false)!;
    for (const [where, text] of Object.entries({ priceNote: o.priceNote, includes: o.includes, includedItems: (o.includedItems ?? []).join(", "), quotedSeparately: o.quotedSeparately, areaNote: o.areaNote ?? "" })) {
      expect({ where, sale: text.match(SALE_WORDING)?.[0] ?? null }).toEqual({ where, sale: null });
    }
    // No Buy Now / Add to Cart band in the content (the buy box switches to WhatsApp + Call by itself).
    expect(pageSource).not.toMatch(/BuyNowCTA|addToCart|useCart/);
  });

  it("makes no unsupported compliance, engineering, cost-saving or coverage claim in its record, page or metadata", () => {
    const m = meta();
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      feedTitle: commerce.feedTitle,
      size: commerce.size ?? "",
      jsonLdDescription,
      metaTitle: titleText(m.title),
      metaDescription: String(m.description ?? ""),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, claim: text.match(UNSUPPORTED_CLAIM)?.[0] ?? null }).toEqual({ where, claim: null });
      expect({ where, figure: text.match(UNSUPPORTED_FIGURE)?.[0] ?? null }).toEqual({ where, figure: null });
    }
  });

  it("shows no worker range in its chips, record, metadata or the text its JSON-LD reads", () => {
    const m = meta();
    const chips = getKeySpecs(commerce).map((c) => `${c.label}: ${c.value}`).join(" | ");
    const texts: Record<string, string> = {
      keySpecs: chips,
      feedTitle: commerce.feedTitle,
      description: product.description,
      jsonLdDescription,
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      metaTitle: titleText(m.title),
      metaDescription: String(m.description ?? ""),
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, range: WORKER_RANGE.test(text) }).toEqual({ where, range: false });
    }
    // The JSON-LD description is the visible description. The meta description is its ≤ 160-character
    // snippet (owner brief 2026-12-18, offFeedProductPageMeta.ts), still with no price.
    expect(jsonLdDescription).toBe(product.description);
    expect(String(m.description)).toBe(OFF_FEED_PRODUCT_PAGE_META[SKU].description);
    expect(String(m.description).length).toBeLessThanOrEqual(160);
  });

  it("puts worker ranges and turnkey camp contents only in the quoted-separately section", () => {
    const start = pageSource.indexOf('id="custom-camps"');
    expect(start).toBeGreaterThan(-1);
    // The data arrays that section renders, and the FAQ answers, are the only other places allowed.
    const jsx = pageSource.slice(pageSource.indexOf("return ("));
    const customSection = jsx.slice(jsx.indexOf('id="custom-camps"'), jsx.indexOf("</section>", jsx.indexOf('id="custom-camps"')));
    expect(customSection).toContain("Quoted Separately");
    expect(customSection).toContain("customCampFeatures.map");
    expect(customSection).toContain("accommodationTypes.map");
    const outside = jsx.replace(customSection, "");
    expect({ rangeOutsideCustomSection: WORKER_RANGE.test(outside) }).toEqual({ rangeOutsideCustomSection: false });
  });

  it("shows the owner's three AI images as its gallery, three-quarter view first (card, og:image)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getBestProductImage(product.id, product.categorySlug, product.images[0], product.sku)).toBe(GALLERY[0]);
    expect(primaryImageFor(product)).toBe(GALLERY[0]);
    expect(hasExactProductPhoto(product)).toBe(true);
  });

  it("puts no label on its images and no concept, illustrative or photo wording in their alts or the gallery note (owner)", () => {
    for (const image of GALLERY) {
      expect({ image, label: getImageLabel(image) ?? null }).toEqual({ image, label: null });
      const alt = getImageAltText(image) ?? "";
      expect({ image, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo/i)?.[0] ?? null }).toEqual({ image, hasAlt: true, banned: null });
    }
    // No card-disclosure entry (an unlabelled entry there would mean "a photograph"): the card shows no
    // label and uses its product-name alt; the gallery alts above describe what is visible.
    expect(getCardImageDisclosure(GALLERY[0])).toBeUndefined();
    const note = getProductGalleryNote("workmen-accommodation") ?? "";
    expect(note).toBe(
      "The images show the block’s design, not a delivered unit. Your written quotation confirms the room layout, staircase position and any furniture included in your order.",
    );
    expect(note).not.toMatch(/concept|illustrat|photo/i);
    // Shown under the gallery: only the owner's sentence (2026-12-15); the provenance sentence stays hidden.
    expect(visibleImageCaption(note)).toBe(
      "Your written quotation confirms the room layout, staircase position and any furniture included in your order.",
    );
  });

  it("serves every gallery file from public/ with its AI provenance (IPTC digital source type) in the XMP", () => {
    for (const image of GALLERY) {
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE) }).toEqual({ image, aiSource: true });
    }
  });

  it("keeps none of these images in the Merchant feed", async () => {
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(`<g:id>${SKU}</g:id>`);
    expect(xml).not.toContain("workmen-accommodation-40x24-g1-");
    expect(xml).not.toContain("workmen-accommodation-60x24-g1-");
    expect(xml).not.toContain("workmen-accommodation-80x24-g1-");
    expect(xml).not.toContain("workmen-accommodation-90x24-g1-");
    expect(xml).not.toContain("workmen-accommodation-100x24-g1-");
    expect(xml).not.toContain("workmen-accommodation-120x24-g1-");
  });

  // Owner, 2026-12-17: "i dont want any text like ai or real just show the image". The earlier inline
  // pictures in the kept sections are described by what they show, with no label or source wording (this
  // replaces the 2026-12-08 "Reference image" alt rule on this page).
  it("describes the earlier inline pictures in the kept sections without label or source wording", () => {
    // The previous gallery image is no longer in this gallery; its file and alt stay for the Madurai page.
    expect(productImageAltText["workmen-accommodation-g1-main.webp"]).toMatch(/^Reference image of /);
    const alts = [...pageSource.matchAll(/alt="([^"]+)"/g)].map((x) => x[1]);
    const titles = [...pageSource.matchAll(/title="([^"]+)"/g)].map((x) => x[1]);
    expect(alts.length).toBe(4);
    const LABEL = /reference|concept|illustrat|render|photo|\bAI\b|generated|\breal\b|actual/i;
    for (const text of [...alts, ...titles]) {
      expect({ text, label: text.match(LABEL)?.[0] ?? null }).toEqual({ text, label: null });
    }
    for (const alt of alts) expect(alt.length).toBeGreaterThan(40);
  });

  it("is listed without a price on the G+1 category page and the cabin range, and the category copy says so", () => {
    const model = categoryModels("g1-workmen-accommodation", products).find((x) => x.id === ID)!;
    expect(model.priceLabel).toBeUndefined();
    const card = portableCabinRangeModels(products).find((x) => x.sku === SKU)!;
    expect({ price: card.price, confirmConfiguration: card.confirmConfiguration }).toEqual({ price: null, confirmConfiguration: false });

    const landing = resolveCategoryLanding("g1-workmen-accommodation", products, categories)!;
    const intro = landing.intro.join(" ");
    // The category copy reads the H1 and size chip (owner, 2026-12-14: H1 "G+1 Workmen Accommodation").
    // The Prefab Workers’ Camp Package (owner's page copy, 2026-12-15) joined the category, enquiry-only too,
    // and so did the 120 × 24 ft G+2 Labour Colony (owner's listing copy, 2026-12-16), so the names are a list.
    expect(intro).toContain("G+1 Workmen Accommodation, Prefab Workers’ Camp Package and 120 × 24 ft G+2 Labour Colony are supplied on enquiry: the room and bed layout, fittings and installation are confirmed in a written quotation.");
    expect(intro).not.toMatch(/Both listings are|dimensions, capacity/);
    const faq = landing.faqs.map((f) => f.answer).join(" ");
    expect(faq).toContain("G+1 Workmen Accommodation is listed as 40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft, G+1 (two-storey), supplied on enquiry");
  });
});
