import { describe, it, expect } from "vitest";

import { PRODUCT_PAGE_TITLES, productPageTitleFor } from "./productPageTitles";
import { PRODUCT_COMMERCE, feedEligible } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { heldProductPageMetaFor } from "./heldProductPageMeta";
import { products, getProductDetailPath } from "./products";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";

/**
 * Website <title> vs Google Shopping title (owner decision 2026-11-30): the fed product pages get
 * their own ≤ 60-character page title, while the feed title stays exactly as it was.
 */

const titleOf = (meta: ReturnType<typeof buildProductPageMetadata>): string =>
  meta.title && typeof meta.title === "object" && "absolute" in meta.title ? String(meta.title.absolute) : String(meta.title ?? "");

const fedSkus = new Set(feedEligible().filter((c) => !feedExclusionFor(c.sku)).map((c) => c.sku));
const bySku = new Map(PRODUCT_COMMERCE.map((c) => [c.sku, c]));
const productFor = (sku: string) => {
  const commerce = bySku.get(sku);
  return products.find((p) => p.id === commerce?.id);
};

describe("product page titles separate from Shopping titles", () => {
  const entries = Object.entries(PRODUCT_PAGE_TITLES);

  /**
   * The ONE exception (owner, 2026-12-02): Porta Cabin is temporarily held out of the feed until
   * verified photos of the 40 ft x 12 ft unit exist (merchantFeedPolicy.ts), and keeps its website
   * title meanwhile so the page does not change. Only this SKU, only while it is held: when the
   * hold is lifted the SKU is fed again and the exception must be deleted (the test below fails
   * until it is).
   */
  const TEMPORARILY_HELD_WITH_TITLE = new Set(["POC-PC-PORTA"]);

  it("only feed-eligible SKUs get a separate website title", () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const [sku] of entries) {
      if (TEMPORARILY_HELD_WITH_TITLE.has(sku)) continue;
      expect({ sku, fed: fedSkus.has(sku) }).toEqual({ sku, fed: true });
    }
  });

  it("the temporary title exception covers only Porta Cabin, and only while it is held", () => {
    expect([...TEMPORARILY_HELD_WITH_TITLE]).toEqual(["POC-PC-PORTA"]);
    for (const sku of TEMPORARILY_HELD_WITH_TITLE) {
      // Still a feed-eligible commerce SKU (fixed price, purchasable) …
      expect({ sku, eligible: feedEligible().some((c) => c.sku === sku) }).toEqual({ sku, eligible: true });
      // … held back by the policy file — once the hold is removed, delete the exception.
      expect({ sku, held: !!feedExclusionFor(sku) }).toEqual({ sku, held: true });
      expect({ sku, hasTitle: !!PRODUCT_PAGE_TITLES[sku] }).toEqual({ sku, hasTitle: true });
    }
  });

  it("every website title is ≤ 60 characters, has no brand suffix and differs from the feed title", () => {
    for (const [sku, title] of entries) {
      const feedTitle = bySku.get(sku)?.feedTitle ?? "";
      expect({ sku, fits: [...title].length <= 60 }).toEqual({ sku, fits: true });
      expect({ sku, suffix: / \| Portable Office Cabin$/.test(title) }).toEqual({ sku, suffix: false });
      expect({ sku, sameAsFeed: title === feedTitle }).toEqual({ sku, sameAsFeed: false });
      expect(title).toBe(title.trim());
    }
  });

  it("no website title repeats a claim the owner review found unverified (ISO, BIS, IS 800, stackable, 360°, worker ranges)", () => {
    const unverified = /\bISO\b|\bBIS\b|certified|\bIS[ -]?800\b|stackable|360|\b50\s*[-–]\s*500\b|G\+1 and G\+2|10\s*ft to 40\s*ft/i;
    for (const [sku, title] of entries) expect({ sku, title, unverified: unverified.test(title) }).toEqual({ sku, title, unverified: false });
  });

  it("website titles are unique", () => {
    const titles = entries.map(([, t]) => t.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("the page metadata uses the website title for a listed SKU, and og:title follows it", () => {
    for (const [sku, title] of entries) {
      const product = productFor(sku);
      expect({ sku, hasProduct: !!product }).toEqual({ sku, hasProduct: true });
      const meta = buildProductPageMetadata(product!, getProductDetailPath(product!));
      expect({ sku, title: titleOf(meta) }).toEqual({ sku, title });
      expect({ sku, og: (meta.openGraph as { title?: string } | undefined)?.title }).toEqual({ sku, og: title });
    }
  });

  it("a product with a commerce row but no listed SKU keeps its feed title as the page title", () => {
    // Held-out SKUs with their own website title (heldProductPageMeta.ts, 2026-12-04) are covered by
    // heldProductPageMeta.test.ts.
    const unlisted = PRODUCT_COMMERCE.filter(
      (c) => !PRODUCT_PAGE_TITLES[c.sku] && !heldProductPageMetaFor(c.sku)?.title && c.feedTitle.trim().length > 0,
    );
    expect(unlisted.length).toBeGreaterThan(0);
    for (const c of unlisted) {
      const product = products.find((p) => p.id === c.id);
      if (!product) continue;
      expect({ sku: c.sku, title: titleOf(buildProductPageMetadata(product, getProductDetailPath(product))) }).toEqual({
        sku: c.sku,
        title: c.feedTitle,
      });
      expect(productPageTitleFor(c.sku)).toBeUndefined();
    }
  });
});
