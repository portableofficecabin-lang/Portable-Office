import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { getCommerce, isPurchasable, offerProductIdFor } from "./productCommerce";
import { enquiryCardPrice } from "./enquiryCardPrices";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS } from "./merchantLiveOffers";
import { PRODUCT_FAMILIES } from "./productFamilies";
import { catalogueTilePrice, pageShowsOnlyItsOwnPrice, relatedTilePrices } from "./relatedTilePrices";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/**
 * Related-product tiles show the approved price (owner brief, 2026-12-31), except on a page that sells a
 * product in the Merchant feed, which must show no ₹ amount but its own.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const allIds = products.map((p) => p.id);
const offerSkuOf = (id: string) => getCommerce(offerProductIdFor(id))?.sku;

describe("Related tiles: the price the product's own card shows", () => {
  it("shows every orderable product's fixed price and every enquiry-only product's card price", () => {
    for (const p of products) {
      const offerId = offerProductIdFor(p.id);
      const online = isPurchasable(offerId);
      const tile = catalogueTilePrice(p.id);
      if (online) {
        expect({ id: p.id, starts: tile?.text.startsWith(formatINR(sellPrice(getCommerce(offerId)!.basePrice))) }).toEqual({ id: p.id, starts: true });
      } else {
        expect({ id: p.id, text: tile?.text }).toEqual({ id: p.id, text: enquiryCardPrice(p.id) });
      }
      if (tile) expect({ id: p.id, gst: tile.note.startsWith("Incl. GST") }).toEqual({ id: p.id, gst: true });
    }
  });
});

describe("Merchant landing pages: no tile price, so no ₹ amount but their own", () => {
  it("gives no tile price on any page whose SKU is in the generated feed", async () => {
    const xml = await merchantFeedGET().text();
    const fed = [...xml.matchAll(/<g:id>([^<]+)<\/g:id>/g)].map((m) => m[1]);
    expect(fed.length).toBeGreaterThanOrEqual(30);
    for (const p of products) {
      const sku = offerSkuOf(p.id);
      if (sku === undefined || !fed.includes(sku)) continue;
      expect({ id: p.id, tiles: relatedTilePrices({ productId: p.id }, allIds).size }).toEqual({ id: p.id, tiles: 0 });
    }
    for (const family of PRODUCT_FAMILIES) {
      for (const size of family.variants.filter((v) => fed.includes(v.sku))) {
        expect({ sku: size.sku, tiles: relatedTilePrices({ productId: family.parentProductId, sku: size.sku }, allIds).size }).toEqual({ sku: size.sku, tiles: 0 });
      }
    }
  });

  it("covers all 30 live offers by SKU, each on the page that sells it", () => {
    const covered = new Set(products.filter((p) => pageShowsOnlyItsOwnPrice(p.id)).map((p) => offerSkuOf(p.id)));
    for (const f of PRODUCT_FAMILIES) for (const v of f.variants) if (pageShowsOnlyItsOwnPrice(f.parentProductId, v.sku)) covered.add(v.sku);
    for (const sku of [...MERCHANT_LIVE_SKUS, ...MERCHANT_BATCH_SKUS]) {
      expect({ sku, covered: covered.has(sku) }).toEqual({ sku, covered: true });
    }
  });

  it("covers a location page that sells a fed product's offer", () => {
    const locations = products.filter((p) => offerProductIdFor(p.id) !== p.id && MERCHANT_LIVE_SKUS.has(offerSkuOf(p.id) ?? ""));
    expect(locations.length).toBeGreaterThan(0);
    for (const p of locations) expect({ id: p.id, own: pageShowsOnlyItsOwnPrice(p.id) }).toEqual({ id: p.id, own: true });
  });

  it("judges a Container Office size page by its own size: only the fed 20 × 10 ft page keeps its tiles unpriced", () => {
    const family = PRODUCT_FAMILIES.find((f) => f.parentProductId === "10")!;
    expect(family.variants.filter((v) => pageShowsOnlyItsOwnPrice("10", v.sku)).map((v) => v.sku)).toEqual(["POC-CO-20X10"]);
    expect(pageShowsOnlyItsOwnPrice("10")).toBe(false);
  });

  it("does show tile prices on a page outside the feed", () => {
    const page = products.find((p) => !pageShowsOnlyItsOwnPrice(p.id))!;
    expect(relatedTilePrices({ productId: page.id }, allIds).size).toBeGreaterThan(0);
  });
});

describe("Where the tile price is drawn", () => {
  it("comes from the helper in both related rows, with no figure typed there", () => {
    for (const file of ["src/views/ProductDetailServer.tsx", "src/components/products/RelatedProductFamilies.tsx"]) {
      expect(read(file)).toContain('from "@/data/relatedTilePrices"');
    }
    expect(read("src/data/relatedTilePrices.ts").replace(/\/\*[\s\S]*?\*\//g, "")).not.toMatch(/₹|\d{4,}/);
    // The feed policy must not reach the browser bundle through a client component.
    for (const file of ["src/components/products/RelatedProductFamilies.tsx", "src/views/ProductDetailServer.tsx", "src/views/ProductVariantView.tsx"]) {
      expect(read(file)).not.toMatch(/^["']use client["']/);
    }
  });
});
