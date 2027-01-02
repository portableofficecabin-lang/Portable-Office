// Saves the Merchant feed, every product page in it, and the seven policy pages from a local build (GET requests only).
// Usage: node fed-pages-capture.mjs <http://127.0.0.1:PORT> <folder>
import fs from "node:fs";
import path from "node:path";
import { POLICY_PAGES, sha, fileName, decode, visibleText, jsonLd, imageUrls, rupees, metaContent, titleOf, canonicalOf, feedItems, feedField } from "./fed-pages-lib.mjs";

const args = process.argv.slice(2);
const offline = args[0] === "--from-html";
const [SRC, OUT] = offline ? args.slice(1) : args;
if (!OUT || (!offline && !/^http:\/\/127\.0\.0\.1:\d+$/.test(SRC ?? ""))) {
  console.error("usage: node fed-pages-capture.mjs <http://127.0.0.1:PORT> <outDir>   (local base URL only)\n       node fed-pages-capture.mjs --from-html <site-html dir> <outDir>");
  process.exit(2);
}
const siteIndex = offline ? JSON.parse(fs.readFileSync(path.join(SRC, "index.json"), "utf8")) : null;
const get = async (p) => {
  if (offline) {
    const e = siteIndex.pages[p];
    if (!e) return { status: 0, location: null, body: "" };
    return { status: e.status, location: e.location ?? null, body: fs.readFileSync(path.join(SRC, e.file), "utf8") };
  }
  const r = await fetch(SRC + p, { redirect: "manual" });
  return { status: r.status, location: r.headers.get("location"), body: await r.text() };
};

fs.mkdirSync(path.join(OUT, "pages"), { recursive: true });
fs.mkdirSync(path.join(OUT, "feed-items"), { recursive: true });

let commit = offline ? siteIndex.commit ?? null : null;
if (!offline) { try { commit = JSON.parse((await get("/api/build-info")).body).commit ?? null; } catch { /* no build-info route */ } }
const feed = await get("/api/merchant-feed");
if (feed.status !== 200) { console.error(`feed answered ${feed.status}`); process.exit(1); }
fs.writeFileSync(path.join(OUT, "feed.xml"), feed.body);
const fed = feedItems(feed.body).map((item) => {
  const id = feedField(item, "g:id");
  const link = feedField(item, "link") || feedField(item, "g:link");
  fs.writeFileSync(path.join(OUT, "feed-items", `${fileName(id)}.xml`), item);
  return { id, path: new URL(link).pathname, itemSha: sha(item) };
});

const pages = [];
for (const f of fed) {
  const r = await get(f.path);
  const name = fileName(f.path);
  const ld = jsonLd(r.body);
  const text = visibleText(r.body);
  const images = imageUrls(r.body, ld);
  const ldText = JSON.stringify(ld, null, 1);
  fs.writeFileSync(path.join(OUT, "pages", `${name}.html`), r.body);
  fs.writeFileSync(path.join(OUT, "pages", `${name}.jsonld.json`), ldText);
  fs.writeFileSync(path.join(OUT, "pages", `${name}.txt`), text);
  fs.writeFileSync(path.join(OUT, "pages", `${name}.images.txt`), images.join("\n"));
  pages.push({
    id: f.id, path: f.path, file: name, status: r.status, location: r.location,
    title: titleOf(r.body), description: metaContent(r.body, "description"), canonical: canonicalOf(r.body),
    rupees: rupees(text), jsonLdBlocks: ld.length, images: images.length,
    sha: { html: sha(r.body), jsonld: sha(ldText), text: sha(text), images: sha(images.join("\n")) },
  });
}
fs.mkdirSync(path.join(OUT, "policies"), { recursive: true });
const policies = [];
for (const p of POLICY_PAGES) {
  const r = await get(p);
  const name = fileName(p);
  const text = visibleText(r.body);
  fs.writeFileSync(path.join(OUT, "policies", `${name}.txt`), text);
  policies.push({ path: p, file: name, status: r.status, title: titleOf(r.body), sha: { text: sha(text) } });
}

const index = { source: offline ? `html:${SRC}` : SRC, commit, capturedAt: new Date().toISOString(), feedSha: sha(feed.body), feedItems: fed.length, fed, pages, policies };
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(index, null, 1));
const bad = [...pages, ...policies].filter((p) => p.status !== 200);
console.log(`commit ${commit?.slice(0, 8) ?? "?"}: feed ${fed.length} items sha ${index.feedSha.slice(0, 16)}…; ${pages.length} fed pages + ${policies.length} policy pages captured, ${bad.length} not 200${bad.length ? ": " + bad.map((p) => `${p.path} ${p.status}`).join(", ") : ""} → ${OUT}`);
process.exit(bad.length ? 1 : 0);
