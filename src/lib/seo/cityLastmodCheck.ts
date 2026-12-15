import type { CityPage } from "@/data/cityPages";
import { cityLastModified } from "@/lib/seo/cityLastmod";

/**
 * Which city pages would ship WITHOUT a sitemap <lastmod> right now.
 *
 * app/sitemap.ts emits a city page's date only while the page's content still hashes to what was
 * recorded (src/lib/seo/cityLastmod.ts). `next build` records it from git history for the commit it
 * builds (issue #471), so production is dated by its own build. `undatedCityPages` checks the COMMITTED
 * src/data/sitemapLastmod.json alone — what a build WITHOUT git history (shallow clone, no repo clone)
 * would ship; `citySitemapCoverage` checks what the live site actually serves. Neither invents a date.
 */
export interface UndatedCityPage {
  slug: string;
  reason: "not-in-manifest" | "content-changed";
}

/** City-page coverage of a LIVE /sitemaps/cities.xml body (scripts/seo/lastmod-live-check.ts). */
export interface CitySitemapCoverage {
  /** <url>s whose <loc> is a /cities-we-serve/<slug> page */
  total: number;
  /** those of them without a <lastmod> */
  undated: string[];
}

export function citySitemapCoverage(xml: string): CitySitemapCoverage {
  const undated: string[] = [];
  let total = 0;
  for (const url of xml.match(/<url>[\s\S]*?<\/url>/g) ?? []) {
    const loc = /<loc>\s*([^<\s]+)\s*<\/loc>/.exec(url)?.[1];
    if (!loc || !/\/cities-we-serve\/[^/?#]+$/.test(loc)) continue;
    total++;
    if (!/<lastmod>\s*[^<\s]+\s*<\/lastmod>/.test(url)) undated.push(loc);
  }
  return { total, undated };
}

export function undatedCityPages(
  pages: readonly CityPage[],
  manifestSlugs: ReadonlySet<string>,
  lastmodOf: (page: CityPage) => string | undefined = cityLastModified,
): UndatedCityPage[] {
  return pages
    .filter((page) => !lastmodOf(page))
    .map((page) => ({ slug: page.slug, reason: manifestSlugs.has(page.slug) ? "content-changed" : "not-in-manifest" }));
}
