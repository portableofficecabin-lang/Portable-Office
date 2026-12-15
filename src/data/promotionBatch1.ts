/**
 * BATCH 1 of the page-by-page promotions review (owner decision, 30 Nov 2026).
 *
 * The 66 template promotion pages that #347's inventory marked "Noindex" and the 30 Nov evidence
 * table confirmed on the live site (f65edfe): 2–7.8% unique text, 82–89.9% of it also on a sibling
 * promotion, and no links from any city page. The 3 pages kept indexed (portable-cabin-in-bangalore,
 * shipping-container-in-bangalore, shipping-container-in-karnataka) and the 31 hubs held for Search
 * Console data are deliberately NOT in this list.
 *
 * This file only NAMES the pages. Each use of it is a separate owner approval:
 *   • noindex,follow in the promotion route metadata (draft PR "promotions batch 1: noindex,follow");
 *   • exclusion from /sitemap.xml and /sitemaps/promotions.xml (draft PR "promotions batch 1: sitemap
 *     removal").
 * Either way every page stays live (200), crawlable, linked and self-canonical, and no redirect is added.
 * Keep this file byte-identical in both PRs, so either can merge on its own.
 */
export const PROMOTION_BATCH_1: readonly string[] = [
  "bunker-bed-container-cabin-in-andhra-pradesh",
  "bunker-bed-container-cabin-in-bangalore",
  "bunker-bed-container-cabin-in-chennai",
  "bunker-bed-container-cabin-in-hyderabad",
  "bunker-bed-container-cabin-in-karnataka",
  "bunker-bed-container-cabin-in-kerala",
  "bunker-bed-container-cabin-in-maharashtra",
  "bunker-bed-container-cabin-in-tamil-nadu",
  "bunker-bed-container-cabin-in-telangana",
  "bunker-bed-container-cabin-in-west-bengal",
  "cargo-storage-container-in-andhra-pradesh",
  "cargo-storage-container-in-hyderabad",
  "cargo-storage-container-in-kerala",
  "cargo-storage-container-in-maharashtra",
  "cargo-storage-container-in-telangana",
  "cargo-storage-container-in-west-bengal",
  "container-office-in-andhra-pradesh",
  "container-office-in-hyderabad",
  "container-office-in-kerala",
  "container-office-in-maharashtra",
  "container-office-in-telangana",
  "container-office-in-west-bengal",
  "labour-colony-in-andhra-pradesh",
  "labour-colony-in-chennai",
  "labour-colony-in-hyderabad",
  "labour-colony-in-kerala",
  "labour-colony-in-maharashtra",
  "labour-colony-in-telangana",
  "labour-colony-in-west-bengal",
  "porta-cabin-in-andhra-pradesh",
  "porta-cabin-in-hyderabad",
  "porta-cabin-in-kerala",
  "porta-cabin-in-maharashtra",
  "porta-cabin-in-telangana",
  "porta-cabin-in-west-bengal",
  "portable-cabin-in-andhra-pradesh",
  "portable-cabin-in-hyderabad",
  "portable-cabin-in-kerala",
  "portable-cabin-in-maharashtra",
  "portable-cabin-in-telangana",
  "portable-cabin-in-west-bengal",
  "portable-toilet-cabin-in-andhra-pradesh",
  "portable-toilet-cabin-in-chennai",
  "portable-toilet-cabin-in-hyderabad",
  "portable-toilet-cabin-in-kerala",
  "portable-toilet-cabin-in-maharashtra",
  "portable-toilet-cabin-in-telangana",
  "portable-toilet-cabin-in-west-bengal",
  "security-cabin-in-andhra-pradesh",
  "security-cabin-in-chennai",
  "security-cabin-in-hyderabad",
  "security-cabin-in-kerala",
  "security-cabin-in-maharashtra",
  "security-cabin-in-telangana",
  "security-cabin-in-west-bengal",
  "shipping-container-in-hyderabad",
  "shipping-container-in-kerala",
  "shipping-container-in-maharashtra",
  "shipping-container-in-telangana",
  "shipping-container-in-west-bengal",
  "site-office-container-in-andhra-pradesh",
  "site-office-container-in-hyderabad",
  "site-office-container-in-kerala",
  "site-office-container-in-maharashtra",
  "site-office-container-in-telangana",
  "site-office-container-in-west-bengal",
];

const BATCH_1 = new Set(PROMOTION_BATCH_1);

/** True for the 66 batch-1 promotion slugs (see the comment above for what each consumer does). */
export function inPromotionBatch1(slug: string): boolean {
  return BATCH_1.has(slug);
}
