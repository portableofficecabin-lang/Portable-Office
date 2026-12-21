import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductById, getProductDetailPath } from "./products";
import { BRAND, PRODUCT_COMMERCE, getKeySpecs, isOutrightSale, isPurchasable, offerProductIdFor } from "./productCommerce";
import { variantCommerceRows } from "./productFamilies";
import { conditionFor } from "./productCondition";
import { RESOLD_UNITS, brandRowLabel, isOwnManufacture } from "./productIdentifiers";
import { generateProductStructuredData } from "../lib/seo/structured-data";

/**
 * Product identifiers: brand, manufacturer and part number say the same thing in the Merchant
 * feed, the page JSON-LD and the visible page rows (productIdentifiers.ts).
 */
async function feedItems(): Promise<Map<string, string>> {
  const xml = await merchantFeedGET().text();
  const items = new Map<string, string>();
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const id = /<g:id>([^<]*)<\/g:id>/.exec(m[1])?.[1];
    if (id) items.set(id, m[1]);
  }
  return items;
}
const fields = (item: string, name: string) =>
  [...item.matchAll(new RegExp(`<g:${name}>([^<]*)</g:${name}>`, "g"))].map((m) => m[1]);

function productNodeFor(sku: string): Record<string, unknown> {
  const c = PRODUCT_COMMERCE.find((x) => x.sku === sku)!;
  const p = products.find((x) => x.id === c.id) ?? getProductById(c.id)!;
  return generateProductStructuredData({
    id: p.id,
    name: c.h1Title,
    description: "x",
    sku: p.sku,
    slug: getProductDetailPath(p).replace(/^\/products\//, ""),
  }) as Record<string, unknown>;
}

describe("Product identifiers (feed + JSON-LD + page)", () => {
  it("every resold unit is a real outright-sale catalogue product, never a size variant, and second-hand", () => {
    const variantSkus = new Set(variantCommerceRows().map((v) => v.sku));
    for (const sku of Object.keys(RESOLD_UNITS)) {
      const c = PRODUCT_COMMERCE.find((x) => x.sku === sku);
      expect({ sku, known: !!c }).toEqual({ sku, known: true });
      // A location page that sells another product's offer (Peenya → POC-CC-FS, offerProductIdFor)
      // may stay listed, so its visible row keeps saying "Sold by": the offer it sells must itself
      // be an outright-sale resold unit. For every other SKU this is the original check.
      const offer = PRODUCT_COMMERCE.find((x) => x.id === offerProductIdFor(c!.id))!;
      // An enquiry-only SKU selling its own offer (priceConfirmed false: POC-SC-KRMG from 2026-12-21) is not
      // sold online, so it is not an outright sale until the sale returns; it is still a resold unit.
      if (c!.priceConfirmed !== false || offer.id !== c!.id) {
        expect({ sku, outright: isOutrightSale(offer.id) }).toEqual({ sku, outright: true });
      }
      expect({ sku, offerResold: offer.sku in RESOLD_UNITS }).toEqual({ sku, offerResold: true });
      expect({ sku, variant: variantSkus.has(sku) }).toEqual({ sku, variant: false });
      // A unit we resell second-hand is, by definition, not new.
      expect({ sku, condition: conditionFor(sku) === "new" ? "new" : "not-new" }).toEqual({ sku, condition: "not-new" });
    }
  });

  it("every second-hand product is a resold unit, so the used-container cancellation rule and the no-brand rule cover the same SKUs", () => {
    // /refund-policy and /terms-and-conditions define a used container as "a product whose page
    // states its condition as used" (owner decision 2026-12-04). That set must equal RESOLD_UNITS.
    const secondHand = PRODUCT_COMMERCE.map((c) => c.sku).filter((sku): sku is string => !!sku && conditionFor(sku) !== "new");
    expect(new Set(secondHand)).toEqual(new Set(Object.keys(RESOLD_UNITS)));
  });

  it("the feed sends no GTIN and no MPN, and declares identifier_exists = no, on every item", async () => {
    const items = await feedItems();
    expect(items.size).toBeGreaterThan(0);
    for (const [id, item] of items) {
      expect({ id, gtin: fields(item, "gtin"), mpn: fields(item, "mpn") }).toEqual({ id, gtin: [], mpn: [] });
      expect({ id, identifierExists: fields(item, "identifier_exists") }).toEqual({ id, identifierExists: ["no"] });
    }
  });

  it("the feed states our brand only for products we manufacture; a resold unit carries no <g:brand>", async () => {
    for (const [id, item] of await feedItems()) {
      const expected = isOwnManufacture(id) ? [BRAND] : [];
      expect({ id, brand: fields(item, "brand") }).toEqual({ id, brand: expected });
    }
  });

  it("Cargo Container for Sale and Pink are fed as resold units, and every resold unit in the feed is a listed one", async () => {
    // Not an exact list: a PR that adds a held resold unit to the feed (e.g. #408, POC-SC-KRMG) must
    // not have to edit this test. The brand rule for every fed item is checked in the test above.
    const resoldFed = new Set([...(await feedItems()).keys()].filter((id) => !isOwnManufacture(id)));
    for (const sku of ["POC-CC-FS", "POC-CSC-PINK"]) expect({ sku, fedAsResold: resoldFed.has(sku) }).toEqual({ sku, fedAsResold: true });
    for (const sku of resoldFed) expect({ sku, listed: Object.prototype.hasOwnProperty.call(RESOLD_UNITS, sku) }).toEqual({ sku, listed: true });
  });

  it("page JSON-LD never sends the SKU as an mpn, and names brand + manufacturer only for our own products", () => {
    let checked = 0;
    for (const c of PRODUCT_COMMERCE) {
      if (!isOutrightSale(c.id) || !isPurchasable(c.id)) continue;
      const node = productNodeFor(c.sku);
      expect({ sku: c.sku, type: node["@type"] }).toEqual({ sku: c.sku, type: "Product" });
      expect({ sku: c.sku, sku2: node.sku, mpn: node.mpn }).toEqual({ sku: c.sku, sku2: c.sku, mpn: undefined });
      const brand = (node.brand as { name?: string } | undefined)?.name;
      const maker = (node.manufacturer as { name?: string } | undefined)?.name;
      const expected = isOwnManufacture(c.sku) ? BRAND : undefined;
      expect({ sku: c.sku, brand, maker }).toEqual({ sku: c.sku, brand: expected, maker: expected });
      checked++;
    }
    // Coverage floor, not a business count: each listing made enquiry-only (MSCO #426, SECAB #430,
    // WA-G1 #431, the two buying guides 2026-12-08, Peenya #432) leaves this loop, so keep a margin.
    expect(checked).toBeGreaterThan(30);
  });

  it("the visible company row says \"Sold by\" for a resold unit and \"Brand\" for everything we build", () => {
    for (const c of PRODUCT_COMMERCE) {
      const row = getKeySpecs(c).filter((s) => s.label === "Brand" || s.label === "Sold by");
      expect({ sku: c.sku, row }).toEqual({ sku: c.sku, row: [{ label: brandRowLabel(c.sku), value: BRAND }] });
    }
    expect(brandRowLabel("POC-CC-FS")).toBe("Sold by");
    expect(brandRowLabel("POC-PC-20EX")).toBe("Brand");
    expect(brandRowLabel(undefined)).toBe("Brand");
  });
});
