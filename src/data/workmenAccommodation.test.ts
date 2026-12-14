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
import { getCardImageDisclosure, hasExactProductPhoto } from "./productImageDisclosure";
import {
  BLOCK_80X24_SECTION_IMAGES,
  WORKMEN_BLOCK_SIZES,
  footprintLabel,
  formatSqFt,
  grossAreaPerFloorSqFt,
  totalGrossAreaSqFt,
  workmenBlockSize,
} from "./workmenAccommodationSizes";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { buildProductPageMetadata, primaryImageFor } from "@/lib/seo/productPageMeta";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { getProductSEO } from "./productSEO";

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

const product = products.find((p) => p.id === ID)!;
const commerce = getCommerce(ID)!;
const pageSource = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
/** The Product JSON-LD description (ProductDetailServer passes productSEO.description). */
const jsonLdDescription = getProductSEO(ID, product.name).description;
const meta = () => buildProductPageMetadata(product, getProductDetailPath(product));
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
    expect(text).not.toMatch(/"price"|InStock|"priceCurrency"|2360000|2000000/);
  });

  it("states the owner's 60 × 24 ft and 80 × 24 ft G+1 blocks in its name, title, size chip, specifications and size table", () => {
    // Owner, 2026-12-13: with both blocks on the page, the H1, <title> and size chip name both sizes.
    expect(commerce.h1Title).toBe("G+1 Workmen Accommodation: 60 × 24 ft and 80 × 24 ft");
    expect(commerce.feedTitle).toBe("G+1 Workmen Accommodation: 60 × 24 ft and 80 × 24 ft | Portable Office Cabin");
    expect(titleText(meta().title)).toBe(commerce.feedTitle);
    expect(commerce.size).toBe("60 × 24 ft or 80 × 24 ft, G+1 (two-storey)");
    const specs = Object.fromEntries((product.specifications ?? []).map((s) => [s.label, s.value]));
    // The page's "Size:" line takes the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec): that must be the footprint, not the gross-area row.
    const sizeLine = (product.specifications ?? []).find((s) => /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label));
    expect(sizeLine).toEqual({ label: "Dimensions (Outside Footprint)", value: "60 × 24 ft or 80 × 24 ft" });
    expect({
      configuration: specs["Configuration"],
      footprint: specs["Dimensions (Outside Footprint)"],
      perFloor: specs["Gross Area per Floor"],
      total: specs["Total Gross Floor Area"],
    }).toEqual({
      configuration: "G+1 (ground floor + one upper floor)",
      footprint: "60 × 24 ft or 80 × 24 ft",
      perFloor: "1,440 sq ft (60 × 24 ft) or 1,920 sq ft (80 × 24 ft)",
      total: "2,880 sq ft (60 × 24 ft) or 3,840 sq ft (80 × 24 ft); usable room area depends on the final layout",
    });
    // The size table is computed from the footprint, so it agrees with the specifications: two rows,
    // 60 × 24 ft first, in the 60 × 24 ft table's columns (owner's choice for the 80 × 24 ft row).
    const rows = WORKMEN_BLOCK_SIZES.map((block) => ({
      id: block.id,
      configuration: block.configuration,
      footprint: footprintLabel(block),
      perFloor: formatSqFt(grossAreaPerFloorSqFt(block)),
      total: formatSqFt(totalGrossAreaSqFt(block)),
    }));
    expect(rows).toEqual([
      { id: "60x24-g1", configuration: specs["Configuration"], footprint: "60 × 24 ft", perFloor: "1,440 sq ft", total: "2,880 sq ft" },
      { id: "80x24-g1", configuration: specs["Configuration"], footprint: "80 × 24 ft", perFloor: "1,920 sq ft", total: "3,840 sq ft" },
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
      workmenBlockSize("100x24-g1");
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
    // The 80 × 24 ft section sits below the 60 × 24 ft sections and above the FAQ (owner: "Add this
    // section below the 60 × 24 ft option").
    const ids = ["size-and-floor-area", "floor-layout", "construction-and-installation", "request-layout-quotation", "workmen-accommodation-80x24-g1", "faq"];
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
    // One FAQ list: the owner's two 60 × 24 ft questions, then the owner's two 80 × 24 ft questions,
    // then the eight earlier ones.
    const q = (text: string) => pageSource.indexOf(`q: "${text}"`);
    const order = [
      "Can both floors be used for sleeping rooms?",
      "When should I choose the 80 × 24 ft G+2 block?",
      "When should I choose one 80 ft block instead of two 60 ft blocks?",
      "Can I add a third floor later?",
      "How quickly can a workmen accommodation camp be installed?",
    ].map(q);
    expect(order.every((p) => p > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(pageSource.match(/\bq: "/g)?.length).toBe(12);
    expect(pageSource.match(/<Accordion /g)?.length).toBe(1);
    // The owner's buttons ask for a layout and quotation through the contact page: one in the
    // 60 × 24 ft request section, one in the 80 × 24 ft section.
    expect(pageSource.match(/href="\/contact"[\s\S]{0,400}?Request a Layout &amp; Quotation/g)?.length).toBe(2);
  });

  it("links the G+2 FAQ to the Labour Colony product page, which sells the 80 × 24 ft G+2 block", () => {
    const labourColony = products.find((p) => p.id === "40")!;
    expect(getProductDetailPath(labourColony)).toBe("/products/labour-colony");
    expect(getCommerce("40")!.size).toMatch(/^80 ft × 24 ft, Ground \+ 2 Floors \(G\+2\)/);
    expect(pageSource).toContain('<Link href="/products/labour-colony" className="font-medium text-accent hover:underline">Prefabricated Labour Colony</Link>');
    // The owner's draft link (/products/prefabricated-labour-colony) is not a page on this site.
    expect(products.some((p) => getProductDetailPath(p) === "/products/prefabricated-labour-colony")).toBe(false);
    expect(pageSource).not.toContain("/products/prefabricated-labour-colony");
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
      "Share your peak workforce headcount, available plot dimensions and required facilities.",
      "We’ll help you choose between the 60 × 24 ft and 80 × 24 ft G+1 blocks. Your written quotation will confirm the room and bed layout, fittings, delivery and installation scope, including who arranges the crane and stacking.",
    ]) {
      expect({ text, inSection: section.includes(text) }).toEqual({ text, inSection: true });
    }
    expect(section).toMatch(/href="\/contact"[\s\S]{0,400}Request a Layout &amp; Quotation/);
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

    // The third-floor FAQ points to the Labour Colony page for the G+2 block, like the 60 × 24 ft FAQ.
    const thirdFloor = pageSource.slice(pageSource.indexOf('q: "Can I add a third floor later?"'));
    expect(thirdFloor.slice(0, 700)).toContain(
      '<Link href="/products/labour-colony" className="font-medium text-accent hover:underline">Prefabricated Labour Colony</Link>',
    );
    expect(thirdFloor.slice(0, 700)).toContain("page for the separately engineered 80 × 24 ft G+2 option.");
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

  it("offers no online purchase or price anywhere on its page, record or metadata", () => {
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
    // The JSON-LD description (and, for this quote-only SKU, the meta description) is the visible description.
    expect(jsonLdDescription).toBe(product.description);
    expect(String(m.description)).toBe(product.description);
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
      "The images show the block’s design, not a delivered unit. The length, number of rooms, stair position and furniture of your block follow the layout confirmed in your written quotation.",
    );
    expect(note).not.toMatch(/concept|illustrat|photo/i);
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
    expect(xml).not.toContain("workmen-accommodation-60x24-g1-");
    expect(xml).not.toContain("workmen-accommodation-80x24-g1-");
  });

  it("keeps the earlier inline renders in the kept sections labelled as illustrative renders", () => {
    // The previous gallery image is no longer in this gallery; its file and alt stay for the Madurai page.
    expect(productImageAltText["workmen-accommodation-g1-main.webp"]).toMatch(/^Illustrative render of /);
    const alts = [...pageSource.matchAll(/alt="([^"]+)"/g)].map((x) => x[1]);
    expect(alts.length).toBe(4);
    for (const alt of alts) expect(alt).toMatch(/^Illustrative render of /);
  });

  it("is listed without a price on the G+1 category page and the cabin range, and the category copy says so", () => {
    const model = categoryModels("g1-workmen-accommodation", products).find((x) => x.id === ID)!;
    expect(model.priceLabel).toBeUndefined();
    const card = portableCabinRangeModels(products).find((x) => x.sku === SKU)!;
    expect({ price: card.price, confirmConfiguration: card.confirmConfiguration }).toEqual({ price: null, confirmConfiguration: false });

    const landing = resolveCategoryLanding("g1-workmen-accommodation", products, categories)!;
    const intro = landing.intro.join(" ");
    // The category copy reads the H1 and size chip, so it names both blocks too.
    expect(intro).toContain("G+1 Workmen Accommodation: 60 × 24 ft and 80 × 24 ft is supplied on enquiry: the room and bed layout, fittings and installation are confirmed in a written quotation.");
    expect(intro).not.toMatch(/Both listings are|dimensions, capacity/);
    const faq = landing.faqs.map((f) => f.answer).join(" ");
    expect(faq).toContain("G+1 Workmen Accommodation: 60 × 24 ft and 80 × 24 ft is listed as 60 × 24 ft or 80 × 24 ft, G+1 (two-storey), supplied on enquiry");
  });
});
