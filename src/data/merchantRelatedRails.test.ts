import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { getProductById, products, type Product } from "./products";
import { getCommerce } from "./productCommerce";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS } from "./merchantLiveOffers";
import { PINNED_RELATED_RAILS, pinnedRelatedProducts } from "./merchantRelatedRails";

/**
 * The related-products rows of the new Merchant pages are pinned (owner brief 2026-12-23: "protect the
 * related-products rows of the new Merchant pages"), so a listing added later cannot move them.
 */

const BATCH_IDS = ["68", "67", "66", "61", "64", "80"];
const idOfSku = (sku: string) => products.find((p) => getCommerce(p.id)?.sku === sku)?.id;
/** The template's own rule for an unpinned page: the three products that follow it in its category, wrapping round. */
const rotationRow = (catalogue: readonly Product[], id: string) => {
  const product = catalogue.find((p) => p.id === id)!;
  const siblings = catalogue.filter((p) => p.categorySlug === product.categorySlug);
  const index = siblings.findIndex((p) => p.id === id);
  return [...siblings.slice(index + 1), ...siblings.slice(0, index)].filter((p) => p.id !== id).slice(0, 3).map((p) => p.id);
};

describe("the related-products rows of the new Merchant pages (pinned)", () => {
  it("pins each 20 × 10 ft batch page to the row it shows on main fb9daf1c", () => {
    expect(PINNED_RELATED_RAILS).toEqual({
      "68": ["71", "74", "69"],
      "67": ["66", "65", "61"],
      "66": ["65", "61", "64"],
      "61": ["64", "1", "7"],
      "64": ["1", "7", "9"],
      // The Portable ATM Cabin (owner, 2026-12-25): the row it shows on main, pinned as it is sold online.
      "80": ["1", "7", "9"],
    });
    expect(Object.keys(PINNED_RELATED_RAILS).sort()).toEqual([...BATCH_IDS].sort());
    for (const sku of MERCHANT_BATCH_SKUS) {
      const id = idOfSku(sku)!;
      expect({ sku, pinned: id in PINNED_RELATED_RAILS }).toEqual({ sku, pinned: true });
    }
  });

  it("resolves every pinned row to three distinct catalogue products, never the page itself", () => {
    for (const id of BATCH_IDS) {
      const row = pinnedRelatedProducts(id, products)!.map((p) => p.id);
      expect({ id, row }).toEqual({ id, row: [...PINNED_RELATED_RAILS[id]] });
      expect(new Set(row).size).toBe(3);
      expect(row).not.toContain(id);
      for (const r of row) expect({ id, r, listed: !!getProductById(r) }).toEqual({ id, r, listed: true });
    }
  });

  it("keeps the rows when a new Portable Cabins listing is added after them, where the rotation rule alone would move two", () => {
    const added: Product = { ...getProductById("61")!, id: "999", sku: "POC-TEST-999", slug: "test-listing-999", name: "Test listing" };
    // Placed directly after id 64, so the check holds however many listings follow 64 in the catalogue.
    const at = products.findIndex((p) => p.id === "64") + 1;
    const later = [...products.slice(0, at), added, ...products.slice(at)];
    for (const id of BATCH_IDS) {
      expect({ id, row: pinnedRelatedProducts(id, later)!.map((p) => p.id) }).toEqual({ id, row: [...PINNED_RELATED_RAILS[id]] });
    }
    // Without the pins, the two pages at the end of the category would show the new listing and lose a
    // pinned product. Asserted without hard-coding the rest of the category, which other listings change.
    for (const id of ["61", "64"]) {
      const plain = rotationRow(later, id);
      expect({ id, showsNewListing: plain.includes("999") }).toEqual({ id, showsNewListing: true });
      expect(plain).not.toEqual([...PINNED_RELATED_RAILS[id]]);
    }
  });

  it("drops a pinned product that leaves the catalogue, so the template fills the row from its cross-sell list", () => {
    const without = products.filter((p) => p.id !== "74");
    expect(pinnedRelatedProducts("68", without)!.map((p) => p.id)).toEqual(["71", "69"]);
  });

  it("pins no page of the 27 frozen offers, whose rows stay on the template's rule", () => {
    for (const sku of MERCHANT_LIVE_SKUS) {
      const id = idOfSku(sku);
      if (id) expect({ sku, pinned: id in PINNED_RELATED_RAILS }).toEqual({ sku, pinned: false });
    }
    expect(pinnedRelatedProducts("1", products)).toBeUndefined();
  });

  it("is what the product page renders: the pinned row first, the rotation rule only for an unpinned page", () => {
    const view = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");
    expect(view).toContain('import { pinnedRelatedProducts } from "@/data/merchantRelatedRails";');
    expect(view).toContain("const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {");
  });
});
