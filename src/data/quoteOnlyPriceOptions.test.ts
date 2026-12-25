import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import {
  optionAreaPerFloorSqFt,
  optionGrossAreaSqFt,
  optionLabel,
  quoteOnlyPriceOptions,
  skusWithQuoteOnlyPriceOptions,
} from "./quoteOnlyPriceOptions";
import { WORKMEN_BLOCK_SIZES } from "./workmenAccommodationSizes";

/**
 * Price options on a quote-only product page (quoteOnlyPriceOptions.ts).
 *
 * Owner, 2026-12-13 and 2026-12-14, Workmen Accommodation (POC-WA-G1, id 39): show the 60, 80 and
 * 100 × 24 ft G+1 sizes with their approved GST-inclusive base prices; the owner's note goes directly
 * below each price; "Request a Site Quote" for each size; keep all three out of the Merchant feed while
 * the site-specific charges still need a quotation. The prices are display only: the product stays
 * quote-only, with no cart, no JSON-LD offer and no feed item.
 *
 * Owner, 2026-12-15: the 40 × 24 ft G+1 block is the first row, with no price: "Show Request a Site
 * Quote in the price column for this size."
 *
 * Owner, 2026-12-16: the 90 × 24 ft G+1 block, between the 80 and 100 × 24 ft rows, at ₹33,02,820
 * including 18% GST (₹27,99,000 before GST, a whole-rupee base).
 *
 * Owner, 2026-12-16: the 120 × 24 ft G+1 block, the last row after the 100 × 24 ft one, at the approved
 * ₹44,82,820 including 18% GST (₹37,99,000 before GST, a whole-rupee base).
 *
 * Owner, 2026-12-25: the 40 × 24 ft G+1 block now has a price too, ₹14,97,420 including 18% GST
 * (₹12,69,000 before GST, a whole-rupee base).
 */
const SKU = "POC-WA-G1";
const ID = "39";
const NOTE =
  "Base building price including GST. Freight, crane unloading and on-site stacking are extra and quoted separately based on the delivery PIN code and site access.";

describe("quote-only price options", () => {
  it("are set for Workmen Accommodation", () => {
    // Other enquiry-only pages have options too (the Portable Worker Sleeping Cabin and the Portable Canteen Cabin for Workers, formerly the Prefab Workmen Dining
    // Hall, so far); each page's own test guards its options, and quoteOnlyDisplayRules.test.ts holds every
    // SKU here to the enquiry-only rule, so a new page never has to edit this list (2026-12-17).
    expect(skusWithQuoteOnlyPriceOptions()).toContain(SKU);
  });

  it("show the owner's options: six sizes with their approved GST-inclusive base prices", () => {
    const o = quoteOnlyPriceOptions(SKU, false)!;
    expect(
      o.options.map((x) => ({
        id: x.id,
        label: optionLabel(x),
        sqFt: optionGrossAreaSqFt(x),
        exGst: x.basePrice ?? null,
        shown: x.basePrice === undefined ? null : formatINR(sellPrice(x.basePrice)),
      })),
    ).toEqual([
      { id: "40x24-g1", label: "40 × 24 ft G+1", sqFt: 1920, exGst: 1_269_000, shown: "₹14,97,420" },
      { id: "60x24-g1", label: "60 × 24 ft G+1", sqFt: 2880, exGst: 1_878_000, shown: "₹22,16,040" },
      { id: "80x24-g1", label: "80 × 24 ft G+1", sqFt: 3840, exGst: 2_504_000, shown: "₹29,54,720" },
      { id: "90x24-g1", label: "90 × 24 ft G+1", sqFt: 4320, exGst: 2_799_000, shown: "₹33,02,820" },
      { id: "100x24-g1", label: "100 × 24 ft G+1", sqFt: 4800, exGst: 3_232_898, shown: "₹38,14,820" },
      { id: "120x24-g1", label: "120 × 24 ft G+1", sqFt: 5760, exGst: 3_799_000, shown: "₹44,82,820" },
    ]);
    // ₹14,97,420, ₹33,02,820 and ₹44,82,820 are whole-rupee bases plus 18% GST: no rounding.
    expect(sellPrice(1_269_000)).toBe(1_497_420);
    expect(sellPrice(2_799_000)).toBe(3_302_820);
    expect(sellPrice(3_799_000)).toBe(4_482_820);
    // ₹38,14,820 is not a whole-rupee multiple of 1.18: 3,232,898 is the only whole-rupee base that the
    // site's GST rounding turns into exactly the owner's figure, and its neighbours do not.
    expect([3_232_897, 3_232_898, 3_232_899].map((b) => formatINR(sellPrice(b)))).toEqual(["₹38,14,818", "₹38,14,820", "₹38,14,821"]);
  });

  it("match the page's size table row for row (same keys, footprints and floors, same order)", () => {
    const o = quoteOnlyPriceOptions(SKU, false)!;
    expect(o.options.map(({ id, lengthFt, widthFt, floors }) => ({ id, lengthFt, widthFt, floors }))).toEqual(
      WORKMEN_BLOCK_SIZES.map(({ id, lengthFt, widthFt, floors }) => ({ id, lengthFt, widthFt, floors })),
    );
    expect(o.options.every((x) => x.floorsLabel === `G+${x.floors - 1}`)).toBe(true);
  });

  it("carry the owner's note, base package, separately quoted items, area note and section links", () => {
    const o = quoteOnlyPriceOptions(SKU, false)!;
    expect(o.priceNote).toBe(NOTE);
    // Owner's follow-up, 2026-12-15: the sentence names the priced blocks (four since the owner's
    // 90 × 24 ft copy and five since the 120 × 24 ft copy, both 2026-12-16), then the same eight items.
    expect(o.includes).toBe("The listed base prices for the 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft and 120 × 24 ft blocks include the following.");
    expect(o.includedItems).toEqual(["Steel frame", "Insulated panels", "Roof", "Doors", "Windows", "Fans", "Lights", "Wiring"]);
    // The sentence names every priced option except the 40 × 24 ft one: the owner's 2026-12-25 brief set
    // that size's price and authorised no other wording change.
    const priced = o.options.filter((x) => x.basePrice !== undefined && x.id !== "40x24-g1").map((x) => `${x.lengthFt} × ${x.widthFt} ft`);
    expect(priced).toEqual(["60 × 24 ft", "80 × 24 ft", "90 × 24 ft", "100 × 24 ft", "120 × 24 ft"]);
    for (const size of priced) expect(o.includes).toContain(size);
    expect(o.quotedSeparately).toBe("Beds, lockers, kitchen equipment and separate toilet blocks are quoted separately.");
    expect(o.areaNote).toBe("Floor areas are gross, measured on the outside footprint. Usable room area depends on the final layout.");
    expect(o.options.map((x) => ({ id: x.id, perFloor: optionAreaPerFloorSqFt(x) }))).toEqual([
      { id: "40x24-g1", perFloor: 960 },
      { id: "60x24-g1", perFloor: 1440 },
      { id: "80x24-g1", perFloor: 1920 },
      { id: "90x24-g1", perFloor: 2160 },
      { id: "100x24-g1", perFloor: 2400 },
      { id: "120x24-g1", perFloor: 2880 },
    ]);
    // Each table row links to its size section, which holds that size's "Request a Site Quote" button.
    const page = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
    for (const x of o.options) {
      expect({ id: x.id, sectionId: x.sectionId }).toEqual({ id: x.id, sectionId: `workmen-accommodation-${x.id}` });
      expect({ id: x.id, sectionOnPage: page.includes(`<section id="${x.sectionId}"`) }).toEqual({ id: x.id, sectionOnPage: true });
    }
  });

  it("never apply to a purchasable product", () => {
    expect(quoteOnlyPriceOptions(SKU, true)).toBeUndefined();
    expect(quoteOnlyPriceOptions(undefined, false)).toBeUndefined();
    for (const sku of skusWithQuoteOnlyPriceOptions()) {
      const commerce = getCommerce(products.find((p) => getCommerce(p.id)?.sku === sku)!.id)!;
      expect({ sku, priceConfirmed: commerce.priceConfirmed, purchasable: isPurchasable(commerce.id) }).toEqual({
        sku,
        priceConfirmed: false,
        purchasable: false,
      });
    }
  });

  it("leave Workmen Accommodation out of the cart, the JSON-LD offer and the Merchant feed", async () => {
    const commerce = getCommerce(ID)!;
    expect(commerce.sku).toBe(SKU);
    expect(isPurchasable(ID)).toBe(false);
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(false);
    expect(feedExclusionFor(SKU)).toBeDefined();
    // Cart, checkout and the Razorpay order route all price through computeTotals: a stale line is refused.
    const totals = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560058" });
    expect({ lines: totals.lines, skipped: totals.skipped.map((s) => s.productId), payable: totals.payable }).toEqual({
      lines: [],
      skipped: [ID],
      payable: false,
    });

    const product = products.find((p) => p.id === ID)!;
    const ld = generateProductStructuredData({
      id: ID,
      name: commerce.h1Title,
      description: product.description,
      sku: product.sku,
      slug: getProductDetailPath(product).replace(/^\/products\//, ""),
      category: product.category,
    }) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    const text = JSON.stringify(ld);
    for (const option of quoteOnlyPriceOptions(SKU, false)!.options) {
      if (option.basePrice === undefined) continue;
      expect(text).not.toContain(String(option.basePrice));
      expect(text).not.toContain(String(sellPrice(option.basePrice)));
    }

    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(`<g:id>${SKU}</g:id>`);
    expect(xml).not.toMatch(/2216040|2954720|3302820|3814820|4482820|1878000|2504000|2799000|3232898|3799000|1497420|1269000/);
  });

  it("render in the product view only on the quote-only branch, ahead of the indicative and contact blocks", () => {
    const src = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");
    expect(src).toContain("const priceOptions = quoteOnlyPriceOptions(commerce?.sku, buyable);");
    const fixed = src.indexOf("{buyable && buyPrice !== undefined ? (");
    const options = src.indexOf(") : priceOptions ? (");
    const indicative = src.indexOf(") : commerce?.showIndicativePrice ? (");
    expect(fixed).toBeGreaterThan(-1);
    expect(fixed < options && options < indicative).toBe(true);
    // The price box's options branch: the shared table, then the base package, stated once.
    const box = src.slice(options, indicative);
    expect(box).toContain("<QuoteOnlyPriceOptionsTable priceOptions={priceOptions} />");
    expect(box.match(/includes=\{priceOptions\.includes\}/g)?.length).toBe(1);
    expect(box).toContain("includedItems={priceOptions.includedItems}");
    expect(box.indexOf("<QuoteOnlyPriceOptionsTable")).toBeLessThan(box.indexOf("<QuoteOnlyBasePackage"));
    // Owner's selector brief, 2026-12-15: on the Workmen Accommodation page the size selector replaces
    // the gallery and this price box, and the same table is the "Compare sizes" block under it; the
    // Portable Canteen Cabin for Workers (owner's copy, 2026-12-17) likewise. Both only while the SKU has price
    // options (never purchasable). The Portable Worker Sleeping Cabin has no selector: its table is this box.
    expect(src).toMatch(/\{sizeSelector && priceOptions \? \(\s*<WorkmenSizeSelector/);
    expect(src).toMatch(/\{priceBox\}/);
    const compare = src.slice(src.indexOf('<section id="compare-sizes"'), src.indexOf("</section>", src.indexOf('<section id="compare-sizes"')));
    expect(compare).toContain("Compare sizes");
    expect(compare).toContain("<QuoteOnlyPriceOptionsTable priceOptions={priceOptions} />");
    expect(src).toContain("{sizeSelector && priceOptions && (");
    // Owner, 2026-12-14: the comparison table, in the owner's four columns, one row per option, with the
    // price in its last column; the owner's note directly below the table (QuoteOnlyPriceOptionsTable.tsx).
    const block = readFileSync(join(process.cwd(), "src/components/products/QuoteOnlyPriceOptionsTable.tsx"), "utf8");
    const headers = [...block.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Configuration", "Gross area per floor", "Total gross floor area", "Base price including GST"]);
    expect(block).toContain("priceOptions.options.map((option) => (");
    expect(block).toContain('<th scope="row"');
    expect(block).toContain("formatINR(sellPrice(option.basePrice))");
    expect(block).toMatch(/<\/table>\s*<p[^>]*>\{priceOptions\.priceNote\}<\/p>/);
    // Phones get one stacked row per option (label/value pairs), not a table wider than the screen.
    expect(block).toContain('<thead className="hidden sm:table-header-group">');
    expect(block).toContain("sm:table-row");
    // No buy path and no button here: each size's "Request a Site Quote" button is in its own section.
    expect(block).not.toMatch(/addToCart|useCart|BuyNowCTA|<Button|<Link|href="\/contact"/);
    // Each row's configuration links to that size's section on the same page.
    expect(block).toContain("href={`#${option.sectionId}`}");
    // An option without a price (the 40 × 24 ft block until 2026-12-25) shows "Request a Site Quote"
    // in the price column, linking to its own section, and never a ₹ figure computed from nothing.
    expect(block).toContain("value: option.basePrice === undefined ? undefined : formatINR(sellPrice(option.basePrice)),");
    expect(block).toContain("{cell.value !== undefined ? (");
    expect(block.match(/>\s*Request a Site Quote\s*</g)?.length).toBe(2);
  });

  it("price every option, the 40 × 24 ft G+1 included (owner, 2026-12-25)", () => {
    const o = quoteOnlyPriceOptions(SKU, false)!;
    expect(o.options.filter((x) => x.basePrice === undefined).map((x) => x.id)).toEqual([]);
    for (const x of o.options) {
      if (x.basePrice === undefined) continue;
      expect({ id: x.id, wholeRupees: Number.isInteger(x.basePrice) && x.basePrice > 0 }).toEqual({ id: x.id, wholeRupees: true });
    }
  });
});
