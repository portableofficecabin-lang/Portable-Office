import { describe, it, expect } from "vitest";
import { generateMetadata } from "../../app/(site)/promotions/[slug]/page";
import { PROMOTION_BATCH_1, inPromotionBatch1 } from "./promotionBatch1";
import { seoPromotions, getPromotionSlug } from "./seoPromotions";

/**
 * Promotions batch 1, noindex (owner decision, 30 Nov 2026): the 66 listed pages get noindex,follow
 * and keep their self-canonical; every other promotion keeps index,follow; nothing else in the
 * metadata changes between a listed and an unlisted page.
 */
const SITE = "https://portableofficecabin.com";
type Meta = { robots?: { index?: boolean; follow?: boolean }; alternates?: { canonical?: string }; title?: unknown };
const meta = async (slug: string) => (await generateMetadata({ params: Promise.resolve({ slug }) })) as Meta;

describe("promotions batch 1 — noindex,follow + self-canonical", () => {
  // The hand-written /promotions/shipping-container-in-bangalore has its own static route, not this one.
  const slugs = seoPromotions.map((p) => getPromotionSlug(p.keyword, p.location)).filter((s) => s !== "shipping-container-in-bangalore");

  it("the 66 listed pages: noindex,follow, canonical = their own URL", async () => {
    for (const slug of PROMOTION_BATCH_1) {
      const m = await meta(slug);
      expect({ slug, robots: m.robots, canonical: m.alternates?.canonical }).toEqual({ slug, robots: { index: false, follow: true }, canonical: `${SITE}/promotions/${slug}` });
    }
  });

  it("every other promotion stays index,follow with its self-canonical", async () => {
    const others = slugs.filter((s) => !inPromotionBatch1(s));
    expect(others.length).toBe(33); // 31 held hubs + 2 kept pages on this route (the third is the static shipping page)
    for (const slug of others) {
      const m = await meta(slug);
      expect({ slug, robots: m.robots, canonical: m.alternates?.canonical }).toEqual({ slug, robots: { index: true, follow: true }, canonical: `${SITE}/promotions/${slug}` });
    }
  });

  it("only the robots field differs from an unlisted page's shape", async () => {
    const listed = await meta(PROMOTION_BATCH_1[0]);
    const { robots: _r, ...rest } = listed;
    expect(Object.keys(rest).sort()).toEqual(Object.keys(await meta("container-office-in-bangalore")).filter((k) => k !== "robots").sort());
  });
});
