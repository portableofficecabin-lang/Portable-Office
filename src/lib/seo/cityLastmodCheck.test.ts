import { describe, it, expect } from "vitest";

import type { CityPage } from "@/data/cityPages";
import { CITY_PAGES } from "@/data/cityPages";
import manifest from "@/data/sitemapLastmod.json";
import { cityContentHash, cityLastModified } from "./cityLastmod";
import { citySitemapCoverage, undatedCityPages } from "./cityLastmodCheck";
import { SITE_URL, urlsetXml } from "./sitemapSections";

describe("citySitemapCoverage (live /sitemaps/cities.xml)", () => {
  it("counts the city URLs the sitemap's own writer emits and names those without a <lastmod>", () => {
    const xml = urlsetXml([
      { url: `${SITE_URL}/cities-we-serve`, changeFrequency: "monthly", priority: 0.6 },
      { url: `${SITE_URL}/cities-we-serve/dated-page`, lastModified: "2026-12-15T22:57:22+05:30", changeFrequency: "monthly", priority: 0.6 },
      { url: `${SITE_URL}/cities-we-serve/undated-page`, changeFrequency: "monthly", priority: 0.6 },
      { url: `${SITE_URL}/products/ms-portable-cabin`, changeFrequency: "weekly", priority: 0.8 },
    ]);
    expect(citySitemapCoverage(xml)).toEqual({ total: 2, undated: [`${SITE_URL}/cities-we-serve/undated-page`] });
  });

  it("reports nothing to count for an empty or foreign body", () => {
    expect(citySitemapCoverage("")).toEqual({ total: 0, undated: [] });
    expect(citySitemapCoverage("<html><body>502 Bad Gateway</body></html>")).toEqual({ total: 0, undated: [] });
  });
});

const page = (slug: string, extra: Record<string, unknown> = {}) => ({ slug, ...extra }) as unknown as CityPage;

describe("undatedCityPages", () => {
  it("reports a page edited after the manifest was generated as content-changed", () => {
    const edited = page("a", { title: "new copy" });
    const r = undatedCityPages([edited], new Set(["a"]), () => undefined);
    expect(r).toEqual([{ slug: "a", reason: "content-changed" }]);
  });

  it("reports a page added after the manifest was generated as not-in-manifest", () => {
    const r = undatedCityPages([page("new-page")], new Set(["a"]), () => undefined);
    expect(r).toEqual([{ slug: "new-page", reason: "not-in-manifest" }]);
  });

  it("does not report a dated page", () => {
    expect(undatedCityPages([page("a")], new Set(["a"]), () => "2026-11-27T13:11:50+05:30")).toEqual([]);
  });

  it("uses the sitemap's own rule by default (date only while the content hash matches the manifest)", () => {
    const M = (manifest as { cities: Record<string, { sha: string }> }).cities;
    for (const p of CITY_PAGES.slice(0, 20)) {
      const expectDated = M[p.slug]?.sha === cityContentHash(p);
      expect(Boolean(cityLastModified(p))).toBe(expectDated);
    }
    const undated = undatedCityPages(CITY_PAGES, new Set(Object.keys(M)));
    expect(undated.every((u) => !cityLastModified(CITY_PAGES.find((p) => p.slug === u.slug)!))).toBe(true);
  });
});
