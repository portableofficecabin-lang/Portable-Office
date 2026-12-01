import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductById, getProductDetailPath } from "./products";
import { PRODUCT_COMMERCE, isOutrightSale } from "./productCommerce";
import { variantCommerceRows } from "./productFamilies";
import { PRODUCT_CONDITIONS, conditionFor, schemaOrgConditionFor } from "./productCondition";
import { generateProductStructuredData } from "../lib/seo/structured-data";

/**
 * Per-product condition: the Merchant feed's <g:condition> and the page's JSON-LD
 * offers.itemCondition come from ONE list (productCondition.ts). Every SKU not on it stays "new".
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
const field = (item: string, name: string) => new RegExp(`<g:${name}>([^<]*)</g:${name}>`).exec(item)?.[1];

function offerFor(sku: string): Record<string, unknown> | undefined {
  const c = PRODUCT_COMMERCE.find((x) => x.sku === sku)!;
  const p = products.find((x) => x.id === c.id) ?? getProductById(c.id)!;
  const ld = generateProductStructuredData({
    id: p.id,
    name: c.h1Title,
    description: "x",
    sku: p.sku,
    slug: getProductDetailPath(p).replace(/^\/products\//, ""),
  }) as { offers?: Record<string, unknown> };
  return ld.offers;
}

const SECOND_HAND = /\b(used|refurbished|second[- ]hand|pre-owned)\b/i;

describe("Per-product condition (feed + JSON-LD)", () => {
  it("every listed SKU is a real outright-sale catalogue product, never a size variant", () => {
    const variantSkus = new Set(variantCommerceRows().map((v) => v.sku));
    for (const sku of Object.keys(PRODUCT_CONDITIONS)) {
      const c = PRODUCT_COMMERCE.find((x) => x.sku === sku);
      expect({ sku, known: !!c }).toEqual({ sku, known: true });
      expect({ sku, outright: isOutrightSale(c!.id) }).toEqual({ sku, outright: true });
      expect({ sku, variant: variantSkus.has(sku) }).toEqual({ sku, variant: false });
    }
  });

  it("the feed submits the listed condition, and \"new\" for every other item", async () => {
    for (const [id, item] of await feedItems()) {
      expect({ id, condition: field(item, "condition") }).toEqual({ id, condition: conditionFor(id) });
    }
  });

  it("Pink cargo storage container is submitted as used; it is the only fed item that is not new", async () => {
    const items = await feedItems();
    expect(field(items.get("POC-CSC-PINK")!, "condition")).toBe("used");
    const notNew = [...items].filter(([, item]) => field(item, "condition") !== "new").map(([id]) => id);
    expect(notNew).toEqual(["POC-CSC-PINK"]);
  });

  it("no SKU whose title says used or refurbished can be submitted as new", () => {
    for (const c of PRODUCT_COMMERCE) {
      if (!SECOND_HAND.test(`${c.h1Title} ${c.feedTitle}`)) continue;
      expect({ sku: c.sku, condition: conditionFor(c.sku) === "new" ? "new" : "not-new" }).toEqual({ sku: c.sku, condition: "not-new" });
    }
  });

  it("page JSON-LD itemCondition equals the feed condition for every product sold outright", () => {
    for (const c of PRODUCT_COMMERCE) {
      if (!isOutrightSale(c.id)) continue;
      const offers = offerFor(c.sku);
      expect({ sku: c.sku, itemCondition: offers?.itemCondition }).toEqual({ sku: c.sku, itemCondition: schemaOrgConditionFor(c.sku) });
    }
    expect(offerFor("POC-CSC-PINK")?.itemCondition).toBe("https://schema.org/UsedCondition");
    expect(offerFor("POC-SC-KRMG")?.itemCondition).toBe("https://schema.org/UsedCondition");
    expect(offerFor("POC-PC-20EX")?.itemCondition).toBe("https://schema.org/NewCondition");
  });
});
