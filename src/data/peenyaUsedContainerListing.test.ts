import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath } from "./products";
import {
  PRODUCT_COMMERCE,
  feedEligible,
  getCommerce,
  getKeySpecs,
  isOutrightSale,
  isPurchasable,
  offerProductIdFor,
} from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { bangaloreContainerRows } from "./bangaloreContainerPrices";
import { categoryModels } from "./categoryLandings";
import { products } from "./products";
import { resolveShippingZone } from "./shippingZones";
import { generateProductStructuredData } from "../lib/seo/structured-data";
import { formatINR, sellPrice } from "../lib/pricing/gst";

/**
 * POC-SC-PNYA ("Used 20 ft Shipping Container (Cargo-Worthy)", id 34, the Peenya page) and
 * POC-CC-FS ("Cargo Container for Sale", id 17, in the Merchant feed) are the same offer: one used,
 * cargo-worthy 20 ft container on the same delivery terms. No stock, quotation, inspection or
 * warranty record tells them apart (review of 2026-12-04).
 *
 * Owner decision 2026-12-08 (option B, PR #432): the Peenya page stays for local buyers, and a
 * purchase made from it is POC-CC-FS at ₹1,47,500 incl. GST. The Merchant offer ID POC-CC-FS is
 * kept, with ONE feed entry. POC-SC-PNYA is no longer sold on its own (₹1,65,000 is retired).
 */
describe("Peenya page sells the POC-CC-FS offer (option B)", () => {
  const page = getCommerce("34")!;
  const product = getProductById("34")!;
  const offer = getCommerce("17")!;

  it("keeps the Peenya page identity (id 34, POC-SC-PNYA) as an unsellable location page", () => {
    expect(page.sku).toBe("POC-SC-PNYA");
    expect(product.sku).toBe("POC-SC-PNYA");
    expect(page.kind).toBe("location");
    expect(page.sellsProductId).toBe("17");
    expect(page.priceConfirmed).toBe(false);
    expect(page.basePrice).toBe(0);
    expect(isPurchasable("34")).toBe(false);
    expect(isOutrightSale("34")).toBe(false);
    expect(feedEligible().some((c) => c.id === "34")).toBe(false);
    expect(feedExclusionFor("POC-SC-PNYA")).toBeDefined();
  });

  it("sells POC-CC-FS, id 17, at ₹1,47,500 incl. GST", () => {
    expect(offerProductIdFor("34")).toBe("17");
    expect(offer.sku).toBe("POC-CC-FS");
    expect(isPurchasable("17")).toBe(true);
    expect(isOutrightSale("17")).toBe(true);
    expect(sellPrice(offer.basePrice)).toBe(147500);
  });

  it("changes nothing for any other product: each sells its own offer", () => {
    for (const c of PRODUCT_COMMERCE) {
      if (c.id === "34") continue;
      expect({ id: c.id, offer: offerProductIdFor(c.id) }).toEqual({ id: c.id, offer: c.id });
    }
    // Only a location row may sell another product's offer, and only a purchasable product's.
    for (const c of PRODUCT_COMMERCE.filter((x) => x.sellsProductId)) {
      expect({ id: c.id, kind: c.kind }).toEqual({ id: c.id, kind: "location" });
      expect({ id: c.id, target: isPurchasable(c.sellsProductId!) }).toEqual({ id: c.id, target: true });
    }
  });

  it("states the single size and condition of the unit it sells", () => {
    expect(page.size).toBe("20 ft");
    expect(page.size).toBe(offer.size);
    const chips = getKeySpecs(page);
    const condition = chips.find((c) => c.label === "Condition")?.value;
    expect(condition).toBe("Used, cargo-worthy");
    expect(getKeySpecs(offer).find((c) => c.label === "Condition")?.value).toBe(condition);
    // The trust strip under the title reads the first "Size…" specification row.
    const firstSizeRow = (product.specifications ?? []).find((s) => /^size/i.test(s.label));
    expect(firstSizeRow).toEqual({ label: "Size", value: "20 ft" });
    expect(product.specifications?.[1]).toEqual({ label: "Condition", value: "Used, cargo-worthy" });
    expect(product.description).toMatch(/^One used, cargo-worthy 20 ft shipping container\b/);
    expect(product.description).toMatch(/40 ft and high-cube units[^.]*quoted separately/);
  });

  it("emits no offer of its own in the page JSON-LD", () => {
    const node = generateProductStructuredData({
      id: "34",
      name: page.h1Title,
      description: "x",
      sku: page.sku,
      slug: getProductDetailPath(product).replace(/^\/products\//, ""),
    }) as Record<string, unknown>;
    expect(node.offers).toBeUndefined();
    expect(JSON.stringify(node)).not.toMatch(/165000|147500/);
  });

  it("leaves Shopping with exactly one offer for this unit: POC-CC-FS at 147500.00 INR, used", async () => {
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain("POC-SC-PNYA");
    expect(xml.split("<g:id>POC-CC-FS</g:id>").length - 1).toBe(1);
    const cc = /<item>\s*<g:id>POC-CC-FS<\/g:id>([\s\S]*?)<\/item>/.exec(xml)?.[1] ?? "";
    expect(cc).toContain("<g:price>147500.00 INR</g:price>");
    expect(cc).toContain("<g:condition>used</g:condition>");
    expect(cc).toContain(`<g:link>https://portableofficecabin.com${getProductDetailPath(getProductById("17")!)}</g:link>`);
  });

  it("shows ₹1,47,500 for the Peenya page wherever the catalogue lists it", () => {
    const model = categoryModels("cargo-storage-shipping-containers", products).find((m) => m.id === "34");
    expect(model?.priceLabel).toBe("₹1,47,500");
    const bangalore = bangaloreContainerRows().flatMap((r) => r.items).find((i) => i.id === "34");
    expect(bangalore?.price).toBe("₹1,47,500");
    expect(bangalore?.href).toBe(getProductDetailPath(product));
  });

  it("the Peenya page copy states only the offer's price, and delivery as checkout charges it", () => {
    const src = readFileSync("src/components/products/ShippingContainerPeenyaContent.tsx", "utf8");
    expect(src).toMatch(/offerProductIdFor\(PEENYA_PRODUCT_ID\)/);
    expect(src).not.toMatch(/1,65,000|165000|139830/);
    expect(src).not.toMatch(/getCommerce\(PEENYA_PRODUCT_ID\)/);
    // Unloading and placement are the optional installation at checkout, never part of transport.
    expect(src).not.toMatch(/end-to-end transport, unloading, and placement/);
    // Peenya (560058) is in checkout's free zone today; the copy reads the zone table, not a typed claim.
    expect(resolveShippingZone("560058")?.rate).toBe(0);
    expect(src).toMatch(/resolveShippingZone\(PEENYA_PIN\)/);
    expect(formatINR(sellPrice(offer.basePrice))).toBe("₹1,47,500");
  });
});
