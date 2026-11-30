import { describe, it, expect } from "vitest";
import sitemap from "../../app/sitemap";
import { splitSitemap } from "@/lib/seo/sitemapSections";
import { PROMOTION_BATCH_1, inPromotionBatch1 } from "./promotionBatch1";
import { seoPromotions, getPromotionSlug } from "./seoPromotions";

/**
 * Promotions batch 1, sitemap removal (owner decision, 30 Nov 2026): the 66 listed pages leave
 * /sitemap.xml and /sitemaps/promotions.xml. Both are built from app/sitemap.ts's entries, so the
 * filter sits there once. The other 34 promotions and every non-promotion URL stay listed.
 */
const SITE = "https://portableofficecabin.com";

describe("promotions batch 1 — sitemap removal", () => {
  it("lists the 34 other promotions and none of the 66", async () => {
    const urls = new Set((await sitemap()).map((e) => e.url));
    for (const slug of PROMOTION_BATCH_1) expect({ slug, listed: urls.has(`${SITE}/promotions/${slug}`) }).toEqual({ slug, listed: false });
    const others = seoPromotions.filter((p) => !inPromotionBatch1(getPromotionSlug(p.keyword, p.location)));
    expect(others.length).toBe(34);
    for (const p of others) expect({ url: p.canonicalUrl, listed: urls.has(p.canonicalUrl) }).toEqual({ url: p.canonicalUrl, listed: true });
    expect(urls.has(`${SITE}/promotions`)).toBe(true); // the index that links all 100 stays listed
  });

  it("the promotions section file gets exactly those 34, and no URL is listed twice", async () => {
    const entries = await sitemap();
    const parts = splitSitemap(entries);
    expect(parts.promotions.filter((e) => /\/promotions\/[^/]+$/.test(e.url)).length).toBe(34);
    expect(new Set(entries.map((e) => e.url)).size).toBe(entries.length);
  });
});
