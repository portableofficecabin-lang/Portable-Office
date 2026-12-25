#!/usr/bin/env node
/**
 * LINK CHECK: every sitemap page of a built site, every internal link on those pages and every image file.
 *
 *   node scripts/ci/link-check.mjs --base http://localhost:3000 [--json report.json]
 *
 * Fails on a page, link or image that does not answer 200, a page without exactly one title, H1,
 * description and canonical, a title or description used by two pages, and structured data that is not
 * valid JSON. A link that redirects and an H1 used by two pages are warnings. It sends plain GET and HEAD
 * requests, to a local server only.
 */
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = option("--base", "").replace(/\/$/, "");
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) {
  console.error("link-check: --base must be a local server, for example http://localhost:3000");
  process.exit(2);
}
const SITE = "https://portableofficecabin.com";
/** Not crawled: signed-in areas and endpoints. */
const SKIP = /^\/(admin|api|auth|account|_next\/static)(\/|$)/;
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

async function pool(items, size, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: size }, async () => {
    for (let item = queue.shift(); item !== undefined; item = queue.shift()) await work(item);
  }));
}
async function request(path, method = "GET") {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(base + path, { method, redirect: "manual", signal: AbortSignal.timeout(45_000) });
      const isPage = method === "GET" && /html|xml/.test(res.headers.get("content-type") ?? "");
      return { status: res.status, location: res.headers.get("location"), body: isPage ? await res.text() : "" };
    } catch (e) {
      if (attempt === 1) return { status: 0, location: null, body: "", error: String(e) };
    }
  }
}

const errors = [];
const warnings = [];
const linkedFrom = new Map();
const images = new Map();
const pages = new Map();
const note = (map, key, page) => { if (!map.has(key)) map.set(key, page); };

const sitemap = await request("/sitemap.xml");
const paths = [...new Set([...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(decode(m[1])).pathname))];
if (paths.length < 100) errors.push(`/sitemap.xml lists only ${paths.length} pages`);

await pool(paths, 8, async (path) => {
  const { status, body, error } = await request(path);
  if (status !== 200) { errors.push(`${path}: in the sitemap but answers ${status || error}`); return; }
  // Next streams a second copy of the data in scripts; links and tags are read from the markup only.
  const html = body.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, "");
  const all = (re) => [...html.matchAll(re)].map((m) => decode(m[1].trim()));
  const page = {
    title: all(/<title>([\s\S]*?)<\/title>/g),
    description: all(/<meta name="description" content="([^"]*)"/g),
    canonical: all(/<link rel="canonical" href="([^"]*)"/g),
    h1: all(/<h1[^>]*>([\s\S]*?)<\/h1>/g),
  };
  pages.set(path, page);
  for (const field of Object.keys(page)) if (page[field].length !== 1 || page[field][0] === "") errors.push(`${path}: ${page[field].length} ${field} tags, expected 1 with text`);
  if (page.canonical[0] && page.canonical[0].replace(/\/$/, "") !== (SITE + path).replace(/\/$/, "")) errors.push(`${path}: canonical is ${page.canonical[0]}`);
  for (const json of [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/g)]) {
    try { JSON.parse(json[1]); } catch { errors.push(`${path}: structured data is not valid JSON`); }
  }
  for (const href of all(/<a\s[^>]*?href="([^"]*)"/g)) {
    if (!/^(\/(?!\/)|https:\/\/(www\.)?portableofficecabin\.com)/.test(href)) continue;
    const url = new URL(href, SITE);
    if (!SKIP.test(url.pathname)) note(linkedFrom, url.pathname + url.search, path);
  }
  for (const src of [...all(/<img\s[^>]*?src="([^"]*)"/g), ...all(/<meta property="og:image" content="([^"]*)"/g)]) {
    // The optimiser would re-encode every picture; the original file is what can be missing.
    const original = src.startsWith("/_next/image") ? new URL(src, SITE).searchParams.get("url") : src;
    if (original && /^(\/(?!\/)|https:\/\/(www\.)?portableofficecabin\.com)/.test(original)) note(images, new URL(original, SITE).pathname, path);
  }
});

const links = [...linkedFrom.keys()].filter((l) => !pages.has(l));
await pool(links, 8, async (link) => {
  const { status, location, error } = await request(link);
  if (status >= 300 && status < 400) {
    const target = new URL(location ?? "/", SITE);
    const end = pages.has(target.pathname) ? 200 : (await request(target.pathname + target.search)).status;
    if (end === 200) warnings.push(`${link}: redirects to ${target.pathname} (linked from ${linkedFrom.get(link)})`);
    else errors.push(`${link}: redirects to ${target.pathname}, which answers ${end} (linked from ${linkedFrom.get(link)})`);
  } else if (status !== 200) errors.push(`${link}: answers ${status || error} (linked from ${linkedFrom.get(link)})`);
});
await pool([...images.keys()], 8, async (src) => {
  const { status, error } = await request(src, "HEAD");
  if (status !== 200) errors.push(`image ${src}: answers ${status || error} (on ${images.get(src)})`);
});
for (const field of ["title", "description", "h1"]) {
  const seen = new Map();
  for (const [path, page] of pages) {
    const value = page[field][0]?.replace(/<[^>]+>/g, "").trim();
    if (!value) continue;
    if (seen.has(value)) (field === "h1" ? warnings : errors).push(`${path}: same ${field} as ${seen.get(value)}: "${value.slice(0, 80)}"`);
    else seen.set(value, path);
  }
}

for (const w of warnings.sort()) console.log(`WARN  ${w}`);
for (const e of errors.sort()) console.log(`FAIL  ${e}`);
if (args.includes("--json")) writeFileSync(option("--json"), JSON.stringify({ pages: pages.size, links: linkedFrom.size, images: images.size, errors, warnings }, null, 1));
console.log(`${pages.size} pages, ${linkedFrom.size} internal links, ${images.size} images: ${errors.length} errors, ${warnings.length} warnings`);
process.exitCode = errors.length === 0 ? 0 : 1;
