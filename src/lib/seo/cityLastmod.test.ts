import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { blockHashes } from "./cityBlocks";
import { withBuildLastmods, type LastmodEntry } from "./cityLastmod";

/**
 * Issue #471: `next build` dates city pages from git history and lays those dates over the committed
 * src/data/sitemapLastmod.json (next.config.ts → CITY_LASTMOD_BUILD → withBuildLastmods). Whatever the
 * build hands over, the committed entries must survive anything malformed, entry by entry.
 */

const committed: Record<string, LastmodEntry> = {
  "page-a": { lastmod: "2026-11-27T13:11:50+05:30", commit: "aaaaaaa", sha: "0123456789abcdef" },
  "page-b": { lastmod: "2026-12-02T10:00:00+05:30", commit: "bbbbbbb", sha: "fedcba9876543210" },
};
const build = (cities: unknown) => JSON.stringify({ generatedFrom: "build@ccccccc", cities });

describe("withBuildLastmods", () => {
  it("keeps the committed entries when the build produced nothing (no git history)", () => {
    expect(withBuildLastmods(committed, undefined)).toEqual(committed);
    expect(withBuildLastmods(committed, "")).toEqual(committed);
  });

  it("uses the build's entry for a page it dated, and adds pages the committed file lacks", () => {
    const moved = { lastmod: "2026-12-15T22:57:22+05:30", commit: "6bc0430", sha: "1111111111111111" };
    const added = { lastmod: "2026-12-16T09:00:00+05:30", commit: "ddddddd", sha: "2222222222222222" };
    const r = withBuildLastmods(committed, build({ "page-a": moved, "page-new": added }));
    expect(r["page-a"]).toEqual(moved);
    expect(r["page-b"]).toEqual(committed["page-b"]);
    expect(r["page-new"]).toEqual(added);
  });

  it("ignores a malformed build value as a whole", () => {
    expect(withBuildLastmods(committed, "{not json")).toEqual(committed);
    expect(withBuildLastmods(committed, JSON.stringify({ cities: null }))).toEqual(committed);
    expect(withBuildLastmods(committed, JSON.stringify(["x"]))).toEqual(committed);
  });

  it("ignores a malformed build entry and keeps that page's committed entry", () => {
    const bad = [
      { lastmod: "yesterday", commit: "6bc0430", sha: "1111111111111111" },
      { lastmod: "2026-12-15T22:57:22", commit: "6bc0430", sha: "1111111111111111" }, // no offset
      { lastmod: "2026-12-15T22:57:22+05:30", commit: "not-a-sha", sha: "1111111111111111" },
      { lastmod: "2026-12-15T22:57:22+05:30", commit: "6bc0430", sha: "short" },
      { lastmod: "2026-12-15T22:57:22+05:30", commit: "6bc0430" },
      "2026-12-15T22:57:22+05:30",
      null,
    ];
    for (const entry of bad) {
      expect(withBuildLastmods(committed, build({ "page-a": entry }))["page-a"]).toEqual(committed["page-a"]);
    }
  });

  it("copies only the three known fields of a build entry", () => {
    const r = withBuildLastmods(committed, build({ "page-a": { ...committed["page-a"], lastmod: "2026-12-15T22:57:22+05:30", extra: "<script>" } }));
    expect(Object.keys(r["page-a"]).sort()).toEqual(["commit", "lastmod", "sha"]);
  });

  it("does not change the committed object it was given", () => {
    const before = JSON.stringify(committed);
    withBuildLastmods(committed, build({ "page-a": { lastmod: "2026-12-15T22:57:22+05:30", commit: "6bc0430", sha: "1111111111111111" } }));
    expect(JSON.stringify(committed)).toBe(before);
  });
});

describe("blockHashes memo (the history walk's cache)", () => {
  it("returns exactly the hashes it returns without the memo, also on a second version", () => {
    const source = readFileSync(join(process.cwd(), "src/data/cityPages.ts"), "utf8");
    const plain = blockHashes(source);
    const memo = new Map<string, string>();
    expect(plain.size).toBeGreaterThan(100);
    expect([...blockHashes(source, memo)]).toEqual([...plain]);
    expect(memo.size).toBe(plain.size);

    // A second "version" with one block's copy changed: that page's hash moves, the others do not.
    const slug = [...plain.keys()][0];
    const marker = `slug: "${slug}"`;
    const edited = source.replace(marker, `${marker},\n    edited: "yes"`);
    const again = blockHashes(edited, memo);
    expect(again.get(slug)).toBe(blockHashes(edited).get(slug));
    expect(again.get(slug) === plain.get(slug)).toBe(false);
    for (const [s, h] of plain) if (s !== slug) expect(again.get(s)).toBe(h);
    expect(memo.size).toBe(plain.size + 1);
  });
});
