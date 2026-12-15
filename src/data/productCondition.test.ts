import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductById, getProductDetailPath } from "./products";
import { PRODUCT_COMMERCE, getKeySpecs, isOutrightSale, offerProductIdFor } from "./productCommerce";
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
      // A location page that sells another product's offer (Peenya → POC-CC-FS, offerProductIdFor)
      // may stay listed: the offer it sells must be an outright sale in the SAME condition, so the
      // page never states a condition the unit actually bought does not have. For every other SKU
      // offerProductIdFor is the SKU itself, so this is the original check.
      const offer = PRODUCT_COMMERCE.find((x) => x.id === offerProductIdFor(c!.id))!;
      expect({ sku, outright: isOutrightSale(offer.id) }).toEqual({ sku, outright: true });
      expect({ sku, condition: conditionFor(offer.sku) }).toEqual({ sku, condition: conditionFor(sku) });
      expect({ sku, variant: variantSkus.has(sku) }).toEqual({ sku, variant: false });
    }
  });

  it("the feed submits the listed condition, and \"new\" for every other item", async () => {
    for (const [id, item] of await feedItems()) {
      expect({ id, condition: field(item, "condition") }).toEqual({ id, condition: conditionFor(id) });
    }
  });

  it("Pink, Cargo Container for Sale and the as-is 20 ft are submitted as used; they are the only fed items that are not new", async () => {
    const items = await feedItems();
    expect(field(items.get("POC-CSC-PINK")!, "condition")).toBe("used");
    expect(field(items.get("POC-CC-FS")!, "condition")).toBe("used");
    expect(field(items.get("POC-SC-KRMG")!, "condition")).toBe("used");
    const notNew = [...items].filter(([, item]) => field(item, "condition") !== "new").map(([id]) => id).sort();
    expect(notNew).toEqual(["POC-CC-FS", "POC-CSC-PINK", "POC-SC-KRMG"]);
  });

  it("the as-is 20 ft is fed as one used unit with its structural warranty and the site delivery rule (owner, 2026-12-03)", async () => {
    const items = await feedItems();
    const item = items.get("POC-SC-KRMG")!;
    expect(field(item, "price")).toBe("59000.00 INR");
    expect(field(item, "title")).toBe("Used 20 ft Shipping Container As-Is Grade | Portable Office Cabin");
    const description = field(item, "description") ?? "";
    expect(description).toMatch(/^One used 20 ft × 8 ft × 8 ft 6 in Corten steel shipping container in as-is grade/);
    expect(description).toMatch(/12-month warranty from delivery/);
    expect(description).toMatch(/crane or hydra unloading and positioning are an optional checkout line/);
    expect(/includ\w* unloading|unloading (is )?included/i.test(description)).toBe(false);
    const highlights = [...item.matchAll(/<g:product_highlight>([^<]*)<\/g:product_highlight>/g)].map((m) => m[1]);
    expect(highlights.slice(0, 3)).toEqual([
      "Size: 20 ft × 8 ft × 8 ft 6 in (standard height)",
      "Condition: Used, as-is grade",
      "Warranty: 12 months from delivery on the structure (frame, corner posts and rails)",
    ]);
    for (const h of highlights) expect({ h, ok: h.length <= 150 }).toEqual({ h, ok: true });
    // Same delivery as every other fed container: the zone table, transport only.
    const shipping = (x: string) => [...x.matchAll(/<g:shipping>[\s\S]*?<\/g:shipping>/g)].map((m) => m[0]).join("");
    expect(shipping(item)).toBe(shipping(items.get("POC-CC-FS")!));
    const p = products.find((x) => x.sku === "POC-SC-KRMG")!;
    expect(p.features.filter((f) => /40 ft|high cube|\brent(al)?\b|AutoCAD/i.test(f))).toEqual([]);
    const c = PRODUCT_COMMERCE.find((x) => x.sku === "POC-SC-KRMG")!;
    expect(c.size).toBe("20 ft × 8 ft × 8 ft 6 in — used, as-is grade");
    expect(getKeySpecs(c).find((s) => s.label === "Warranty")).toEqual({ label: "Warranty", value: "12 months, structure" });
    expect(offerFor("POC-SC-KRMG")?.price).toBe("59000.00");
  });

  it("Cargo Container for Sale says what its price buys: one used, cargo-worthy 20 ft container (owner, 2026-12-03)", async () => {
    const item = (await feedItems()).get("POC-CC-FS")!;
    const title = field(item, "title") ?? "";
    expect(/\bUsed\b/.test(title) && /\b20ft\b/.test(title) && /Cargo-Worthy/.test(title)).toBe(true);
    expect(/40\s?ft/i.test(title)).toBe(false);
    expect(field(item, "description")).toMatch(/^One used, cargo-worthy 20 ft cargo container/);
    const p = products.find((x) => x.sku === "POC-CC-FS")!;
    expect(p.specifications.slice(0, 2)).toEqual([
      { label: "Size", value: "20 ft" },
      { label: "Condition", value: "Used, cargo-worthy" },
    ]);
    for (const gone of ["Popular Sizes", "Condition Grades", "Condition Options"]) {
      expect({ gone, found: p.specifications.some((s) => s.label === gone) }).toEqual({ gone, found: false });
    }
    const c = PRODUCT_COMMERCE.find((x) => x.sku === "POC-CC-FS")!;
    expect(c.size).toBe("20 ft");
    expect(getKeySpecs(c).find((s) => s.label === "Condition")).toEqual({ label: "Condition", value: "Used, cargo-worthy" });
    expect(offerFor("POC-CC-FS")?.itemCondition).toBe("https://schema.org/UsedCondition");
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

  it("every fed item that is not new says so on its page (H1 or a Condition chip under the price)", async () => {
    for (const [id, item] of await feedItems()) {
      const condition = field(item, "condition");
      if (condition === "new") continue;
      const c = PRODUCT_COMMERCE.find((x) => x.sku === id)!;
      const chip = getKeySpecs(c).find((s) => s.label === "Condition")?.value ?? "";
      const visible = new RegExp(`\\b${condition}\\b`, "i").test(`${c.h1Title} ${chip}`);
      expect({ id, condition, visible }).toEqual({ id, condition, visible: true });
    }
  });

  it("Pink's page states the priced unit is used and no longer frames used as a cheaper alternative (owner, 2026-12-01)", async () => {
    const { readFileSync } = await import("node:fs");
    const { stripComments } = await import("../lib/seo/cityBlocks");
    const pink = products.find((p) => p.sku === "POC-CSC-PINK")!;
    const content = stripComments(readFileSync("src/components/products/CargoStorageContainersPinkContent.tsx", "utf8"));
    const copy = [pink.description, pink.shortDescription, ...pink.features, content].join("\n");
    for (const gone of [/conversions available at 20–30% lower cost/, /or newly fabricated modular units/, /converted used containers \(lower cost\)/, /Can I buy a used container/, /lower cost than new fabrications/, /high-grade mild steel/]) {
      expect({ gone: gone.source, found: gone.test(copy) }).toEqual({ gone: gone.source, found: false });
    }
    expect(pink.features).toContain("This listing is a used (second-hand) 20 ft × 8 ft container, finished in pink");
    expect(/unit priced on this page is a used \(second-hand\) container/.test(content)).toBe(true);
    expect(/Is the container on this page new or used\?/.test(content)).toBe(true);
    const pinkCommerce = PRODUCT_COMMERCE.find((x) => x.sku === "POC-CSC-PINK")!;
    expect(getKeySpecs(pinkCommerce).find((s) => s.label === "Condition")).toEqual({ label: "Condition", value: "Used (second-hand)" });
  });
});
