import { describe, it, expect } from "vitest";
import { PROMOTION_BATCH_1, inPromotionBatch1 } from "./promotionBatch1";
import { seoPromotions, getPromotionSlug } from "./seoPromotions";

/**
 * The batch-1 list (owner decision, 30 Nov 2026) must name exactly the 66 approved candidates and
 * nothing else: every entry a real generated promotion, and none of the 3 pages kept indexed or the
 * 31 hubs held for Search Console data. Shared, byte-identical, by the noindex and sitemap PRs.
 */
const KEEP = ["portable-cabin-in-bangalore", "shipping-container-in-bangalore", "shipping-container-in-karnataka"];

describe("promotions batch 1 list", () => {
  const all = seoPromotions.map((p) => getPromotionSlug(p.keyword, p.location));

  it("names exactly 66 distinct, existing promotion slugs", () => {
    expect(PROMOTION_BATCH_1.length).toBe(66);
    expect(new Set(PROMOTION_BATCH_1).size).toBe(66);
    for (const s of PROMOTION_BATCH_1) expect({ s, exists: all.includes(s) }).toEqual({ s, exists: true });
  });

  it("leaves the 3 kept pages and the 31 held hubs out", () => {
    for (const s of KEEP) expect(inPromotionBatch1(s)).toBe(false);
    expect(all.length).toBe(100);
    expect(all.filter((s) => !inPromotionBatch1(s)).length).toBe(34); // 3 kept + 31 held
  });

  it("matches nothing outside the list", () => {
    expect(inPromotionBatch1("")).toBe(false);
    expect(inPromotionBatch1("container-office-in-bangalore")).toBe(false); // a held hub
    expect(inPromotionBatch1("/promotions/labour-colony-in-kerala")).toBe(false); // slugs only, not paths
  });
});
