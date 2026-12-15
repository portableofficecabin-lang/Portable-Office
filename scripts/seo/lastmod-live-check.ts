/**
 * `npm run seo:lastmod:live [-- --base <origin>] [-- --warn]` — does the LIVE city sitemap date every
 * city page? Reads /api/build-info (which commit is live) and /sitemaps/cities.xml. GET only.
 *
 *   exit 0  every city <url> has a <lastmod>
 *   exit 1  some do not (exit 0 with --warn, for .github/workflows/city-lastmod-check.yml)
 *   exit 2  the site could not be read (no answer, not a sitemap, no city URLs)
 *
 * `next build` dates the city pages from git history (issue #471; scripts/seo/sitemap-lastmod.ts
 * --build, run by next.config.ts), so undated live pages mean that build had no usable git history and
 * fell back to the committed src/data/sitemapLastmod.json. The deploy log's "city lastmod: …" line
 * says why. Run it only when no deploy is in progress.
 */
import { appendFileSync } from "node:fs";
import { citySitemapCoverage } from "../../src/lib/seo/cityLastmodCheck";
import { SITE_URL } from "../../src/lib/seo/sitemapSections";

const args = process.argv.slice(2);
const warnOnly = args.includes("--warn");
const baseArg = args[args.indexOf("--base") + 1];
const base = (args.includes("--base") && baseArg ? baseArg : SITE_URL).replace(/\/+$/, "");

async function get(path: string): Promise<string> {
  let last = "";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${base}${path}`, {
        headers: { "user-agent": "portable-office-lastmod-check", "cache-control": "no-cache" },
        signal: AbortSignal.timeout(30_000),
      });
      if (res.ok) return await res.text();
      last = `HTTP ${res.status}`;
    } catch (err) {
      last = err instanceof Error ? err.message : String(err);
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, 5_000));
  }
  throw new Error(`${base}${path}: ${last}`);
}

function output(name: string, value: string | number) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);
}

let commit = "unknown";
let xml: string;
try {
  try {
    const info = JSON.parse(await get("/api/build-info")) as { commit?: unknown };
    if (typeof info.commit === "string" && /^[0-9a-f]{40}$/.test(info.commit)) commit = info.commit;
  } catch {
    /* identity is informative only; the sitemap is what is checked */
  }
  xml = await get("/sitemaps/cities.xml");
} catch (err) {
  console.error(`lastmod-live-check: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(2);
}

const { total, undated } = citySitemapCoverage(xml);
if (total === 0) {
  console.error(`lastmod-live-check: ${base}/sitemaps/cities.xml lists no /cities-we-serve/ pages — not checked`);
  process.exit(2);
}
const lines = [
  `Live city pages with a sitemap <lastmod>: ${total - undated.length}/${total} (${base}, commit ${commit.slice(0, 7)}).`,
  ...(undated.length
    ? [
        `${undated.length} live city page(s) WITHOUT a <lastmod>:`,
        ...undated.map((u) => `- ${u.replace(/^.*\/cities-we-serve\//, "")}`),
        "",
        "`next build` dates city pages from git history (issue #471), so this build could not read it and",
        "fell back to the committed src/data/sitemapLastmod.json. The deploy log line \"city lastmod: …\" gives",
        "the reason (shallow clone, no release repo clone, git missing). Fix that, then redeploy; meanwhile",
        "`npm run seo:lastmod` on main plus a small PR refreshes the fallback (docs/seo/city-page-release-checklist.md, step 9).",
      ]
    : ["Every live city page is dated."]),
];
console.log(lines.join("\n"));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.join("\n") + "\n");
output("total", total);
output("undated", undated.length);
output("commit", commit);
process.exit(undated.length && !warnOnly ? 1 : 0);
