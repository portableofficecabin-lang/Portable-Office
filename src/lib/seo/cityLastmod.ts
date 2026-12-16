import { createHash } from "node:crypto";
import type { CityPage } from "@/data/cityPages";
import manifest from "@/data/sitemapLastmod.json";

/**
 * <lastmod> for city pages, from git history (scripts/seo/sitemap-lastmod.ts). Two sources:
 *   1. BUILD — `next build` dates every page from the history of the commit it builds (next.config.ts
 *      runs the script with --build and inlines the result as CITY_LASTMOD_BUILD). A release that
 *      edits or adds city pages is therefore dated by its own build (issue #471).
 *   2. COMMITTED — src/data/sitemapLastmod.json, written by `npm run seo:lastmod`. Used for any page
 *      the build could not date, and for every page when the build had no git history (shallow
 *      clone, no repo clone) — which is how every build worked before.
 * Either way the date is emitted ONLY while the page's runtime data still hashes to what was
 * recorded: a page whose data changed without a new date gets no lastmod — never a stale one.
 * Google uses lastmod only from sitemaps where it is consistently accurate, so an honest omission
 * is worth more than a date that is sometimes wrong.
 */

export type LastmodEntry = { lastmod: string; commit: string; sha: string };

const isEntry = (e: unknown): e is LastmodEntry => {
  if (typeof e !== "object" || e === null) return false;
  const { lastmod, commit, sha } = e as Record<string, unknown>;
  return (
    typeof lastmod === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(lastmod) &&
    !Number.isNaN(Date.parse(lastmod)) &&
    typeof commit === "string" &&
    /^[0-9a-f]{7,40}$/.test(commit) &&
    typeof sha === "string" &&
    /^[0-9a-f]{16}$/.test(sha)
  );
};

/**
 * The committed entries with the build's entries laid over them. `buildJson` is the --build output
 * (`{"generatedFrom": …, "cities": {slug: entry}}`); a missing, malformed or partly malformed value
 * leaves the committed entries in place, entry by entry.
 */
export function withBuildLastmods(
  committed: Readonly<Record<string, LastmodEntry>>,
  buildJson: string | undefined,
): Record<string, LastmodEntry> {
  const merged: Record<string, LastmodEntry> = { ...committed };
  if (!buildJson) return merged;
  let cities: unknown;
  try {
    cities = (JSON.parse(buildJson) as { cities?: unknown }).cities;
  } catch {
    return merged;
  }
  if (typeof cities !== "object" || cities === null) return merged;
  for (const [slug, entry] of Object.entries(cities)) {
    if (isEntry(entry)) merged[slug] = { lastmod: entry.lastmod, commit: entry.commit, sha: entry.sha };
  }
  return merged;
}

// process.env.CITY_LASTMOD_BUILD is replaced by its value at `next build` (next.config.ts → env).
// Outside a Next build (tests, scripts, `next dev`) it is unset and only the committed file applies.
const CITIES = withBuildLastmods(
  (manifest as { cities: Record<string, LastmodEntry> }).cities,
  process.env.CITY_LASTMOD_BUILD,
);

/** Stable hash of the page's data object (key order is source order; undefined fields drop out). */
export function cityContentHash(page: CityPage): string {
  return createHash("sha256").update(JSON.stringify(page)).digest("hex").slice(0, 16);
}

export function cityLastModified(page: CityPage): string | undefined {
  const e = CITIES[page.slug];
  return e && e.sha === cityContentHash(page) ? e.lastmod : undefined;
}
