import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { products, categories, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { categoryModels, resolveCategoryLanding } from "./categoryLandings";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { getProductSEO } from "./productSEO";

/**
 * The two container BUYING GUIDES: Cargo Storage Containers (POC-CSC-GUIDE, id 35) and Cargo Containers
 * (POC-CC-GUIDE, id 36).
 *
 * Owner brief 2026-12-08: keep them out of the Merchant feed, make sure each page shows buyers the right
 * next step, and check whether they still publish a fixed-price, in-stock offer in structured data. They
 * did (₹3,30,400 InStock for a "20ft / 40ft" range that no record ties to one container), so the
 * correction for review takes them off sale: no online price, no Buy Now / Add to Cart, no JSON-LD
 * offer, and the next step is the containers we sell online at their own fixed prices, or a quotation.
 * Selling a guide again means changing this test on purpose, together with the configuration it buys.
 */
const GUIDES = [
  { id: "35", sku: "POC-CSC-GUIDE", file: "CargoStorageContainersContent.tsx" },
  { id: "36", sku: "POC-CC-GUIDE", file: "CargoContainersContent.tsx" },
] as const;
const CATEGORY = "cargo-storage-shipping-containers";
const CATEGORY_HREF = `/products/category/${CATEGORY}`;
/** Wording that offers THIS page's item for sale online. */
const SALE_WORDING = /buy (?:it |your [^.]* )?online|order (?:it |your [^.]* )?online|add (?:it )?to (?:your )?cart|buy now|fixed, GST-inclusive price of/i;

const source = (file: string) => readFileSync(join(process.cwd(), "src/components/products", file), "utf8");

describe("Container buying guides (POC-CSC-GUIDE, POC-CC-GUIDE) are not sold online", () => {
  for (const g of GUIDES) {
    describe(g.sku, () => {
      const product = products.find((p) => p.id === g.id)!;
      const commerce = getCommerce(g.id)!;

      it("keeps its static commerce identity, held out of the feed as not-a-product", () => {
        expect({ id: commerce.id, sku: commerce.sku, kind: commerce.kind }).toEqual({ id: g.id, sku: g.sku, kind: "product" });
        expect(product.sku).toBe(g.sku);
        expect(feedExclusionFor(g.sku)?.category).toBe("not-a-product");
      });

      it("cannot be bought online, priced as a sale, or fed", () => {
        expect(commerce.priceConfirmed).toBe(false);
        expect(isPurchasable(g.id)).toBe(false);
        expect(isOutrightSale(g.id)).toBe(false);
        expect(feedEligible().some((c) => c.id === g.id || c.sku === g.sku)).toBe(false);
      });

      it("a stale cart line is never charged (cart, checkout and the Razorpay order route all use computeTotals)", () => {
        const alone = computeTotals({ items: [{ productId: g.id, quantity: 1 }], pincode: "560001" });
        expect(alone.lines).toEqual([]);
        expect(alone.skipped.map((s) => s.productId)).toEqual([g.id]);
        expect(alone.payable).toBe(false);
        const mixed = computeTotals({ items: [{ productId: "38", quantity: 1 }, { productId: g.id, quantity: 1 }], pincode: "560001" });
        expect(mixed.lines.map((l) => l.productId)).toEqual(["38"]);
        expect(mixed.payable).toBe(false);
      });

      it("its Product JSON-LD carries no offer, price or availability", () => {
        const ld = generateProductStructuredData({
          id: g.id,
          name: commerce.h1Title,
          description: getProductSEO(g.id, product.name).description,
          sku: product.sku,
          slug: getProductDetailPath(product).replace(/^\/products\//, ""),
          category: product.category,
        }) as Record<string, unknown>;
        expect(ld.offers).toBeUndefined();
        expect(JSON.stringify(ld)).not.toMatch(/"price"|InStock|"priceCurrency"|330400|280000/);
      });

      it("its page content has no Buy Now band, no ₹ figure and no online-sale wording for itself", () => {
        const page = source(g.file);
        expect(page).not.toMatch(/BuyNowCTA|addToCart|useCart|sellPrice|formatINR/);
        expect({ rupee: page.match(/₹\s*[\d,]+/)?.[0] ?? null }).toEqual({ rupee: null });
        expect({ sale: page.match(SALE_WORDING)?.[0] ?? null }).toEqual({ sale: null });
      });

      it("points buyers to the separately priced containers and to a quotation", () => {
        const page = source(g.file);
        expect(page).toContain(CATEGORY_HREF);
        expect(page).toContain("Compare priced containers");
        expect(page).toMatch(/COMPANY\.whatsapp\.url/);
        expect(page).toMatch(/buying guide, so it has no single price/);
      });

      it("shows Price on request in the category comparison, and the category copy says why", () => {
        const model = categoryModels(CATEGORY, products).find((m) => m.id === g.id)!;
        expect(model).toBeDefined();
        expect(model.priceLabel).toBeUndefined();
      });
    });
  }

  it("every container the Cargo Storage guide links to is a live, fixed-price product page", () => {
    const page = source("CargoStorageContainersContent.tsx");
    const linked = [...page.matchAll(/href: "\/products\/([a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(linked.length).toBe(3);
    for (const slug of linked) {
      const p = products.find((x) => getProductDetailPath(x) === `/products/${slug}`);
      expect({ slug, found: !!p }).toEqual({ slug, found: true });
      expect({ slug, purchasable: isPurchasable(p!.id), outright: isOutrightSale(p!.id) }).toEqual({ slug, purchasable: true, outright: true });
    }
  });

  it("the category intro names both guides as having no single price", () => {
    const landing = resolveCategoryLanding(CATEGORY, products, categories)!;
    const intro = landing.intro.join(" ");
    expect(intro).toContain("Cargo Storage Containers and Cargo Containers are buying guides with no single price");
    // The outright-sale count no longer includes the guides.
    expect(intro).not.toMatch(/All \d+ outright-sale listings have[^.]*Cargo Containers/);
  });
});
