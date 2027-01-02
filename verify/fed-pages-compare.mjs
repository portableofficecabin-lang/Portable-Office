// Compares two captures made by fed-pages-capture.mjs: feed items byte for byte, then each page's status, title,
// description, canonical, structured data, text, prices and images, and the text of the policy pages.
// Exit 0 = the existing Merchant products are unchanged; 1 = a difference to review.
import fs from "node:fs";
import path from "node:path";

const [A, B] = process.argv.slice(2);
if (!A || !B) { console.error("usage: node fed-pages-compare.mjs <baselineDir> <candidateDir>"); process.exit(2); }
const read = (d, f) => fs.readFileSync(path.join(d, f), "utf8");
const ia = JSON.parse(read(A, "index.json")), ib = JSON.parse(read(B, "index.json"));
const fold = (s) => s.replace(/("(?:validFrom|priceValidUntil)":\s*")20[0-9]{2}-[0-9]{2}-[0-9]{2}([^"]*")/g, "$1DATE$2");
const firstDiff = (x, y) => {
  const lx = x.split("\n"), ly = y.split("\n");
  for (let i = 0; i < Math.max(lx.length, ly.length); i++) if (lx[i] !== ly[i]) return `line ${i + 1}: "${(lx[i] ?? "").slice(0, 140)}" → "${(ly[i] ?? "").slice(0, 140)}"`;
  return "";
};
const problems = [], info = [];
// HTML is information only. Build artefacts are folded first (scripts incl. the RSC stream, comments, hashed asset
// names, build ids, React useId values), so what remains is real markup: "class attributes only" or "structure".
const foldHtml = (s) => s.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<!--[\s\S]*?-->/g, "")
  .replace(/[0-9a-f]{16}(?=\.(?:js|css)\b)/g, "HASH").replace(/\/_next\/static\/[A-Za-z0-9_-]{21}\//g, "/_next/static/BUILD/")
  .replace(/_R_[0-9a-zA-Z]+_/g, "_R_").replace(/\?_rsc=[A-Za-z0-9_-]+/g, "")
  .replace(/(validFrom|priceValidUntil)(\\*"):(\\*")20[0-9]{2}-[0-9]{2}-[0-9]{2}/g, "$1$2:$3DATE");
const markup = { same: [], classOnly: [], structure: [] };
// Shown: the first differing tag of the folded markup, per page.
const markupDetail = [];
const firstTagDiff = (x, y) => {
  const tx = x.split(/(?=<)/), ty = y.split(/(?=<)/);
  for (let i = 0; i < Math.max(tx.length, ty.length); i++) if (tx[i] !== ty[i]) return `"${(tx[i] ?? "").slice(0, 160)}" → "${(ty[i] ?? "").slice(0, 160)}"`;
  return "";
};

// Feed items, byte for byte.
const bItems = new Map(ib.fed.map((f) => [f.id, f]));
for (const f of ia.fed) {
  const g = bItems.get(f.id);
  if (!g) { problems.push(`feed: ${f.id} MISSING`); continue; }
  if (g.itemSha !== f.itemSha) problems.push(`feed: ${f.id} item bytes changed (${firstDiff(read(A, `feed-items/${f.id.replace(/[^a-z0-9]+/gi, "_")}.xml`), read(B, `feed-items/${f.id.replace(/[^a-z0-9]+/gi, "_")}.xml`))})`);
}
const extra = ib.fed.filter((f) => !ia.fed.some((x) => x.id === f.id)).map((f) => f.id);
if (extra.length) info.push(`feed: ${extra.length} new item(s), not in the baseline: ${extra.join(", ")}`);

// Landing pages.
const bPages = new Map(ib.pages.map((p) => [p.path, p]));
let unchanged = 0;
for (const p of ia.pages) {
  const q = bPages.get(p.path);
  if (!q) { problems.push(`page ${p.path}: not captured in the candidate`); continue; }
  const here = [];
  for (const k of ["status", "location", "title", "description", "canonical"]) if (p[k] !== q[k]) here.push(`${k}: ${JSON.stringify(p[k])} → ${JSON.stringify(q[k])}`);
  const la = read(A, `pages/${p.file}.jsonld.json`), lb = read(B, `pages/${q.file}.jsonld.json`);
  if (la !== lb) { if (fold(la) === fold(lb)) info.push(`page ${p.path}: JSON-LD differs only in build-day validFrom/priceValidUntil`); else here.push(`JSON-LD: ${firstDiff(fold(la), fold(lb))}`); }
  const ta = read(A, `pages/${p.file}.txt`), tb = read(B, `pages/${q.file}.txt`);
  if (ta !== tb) here.push(`visible text: ${firstDiff(ta, tb)}`);
  if (JSON.stringify(p.rupees) !== JSON.stringify(q.rupees)) here.push(`₹ figures: ${p.rupees.join(" ")} → ${q.rupees.join(" ")}`);
  const ma = read(A, `pages/${p.file}.images.txt`), mb = read(B, `pages/${q.file}.images.txt`);
  if (ma !== mb) here.push(`image URLs: ${firstDiff(ma, mb)}`);
  if (here.length) problems.push(`page ${p.path} (${p.id}):\n    ` + here.join("\n    "));
  else unchanged++;
  if (p.sha.html !== q.sha.html) {
    const ha = foldHtml(read(A, `pages/${p.file}.html`)), hb = foldHtml(read(B, `pages/${q.file}.html`));
    const noClass = (h) => h.replace(/\sclass="[^"]*"/g, "");
    const kind = ha === hb ? "same" : noClass(ha) === noClass(hb) ? "classOnly" : "structure";
    markup[kind].push(p.id);
    if (kind !== "same") markupDetail.push(`${p.id} ${p.path} [${kind === "classOnly" ? "class attributes only" : "markup structure"}]: ${firstTagDiff(ha, hb)}`);
  } else markup.same.push(p.id);
}

let policiesSame = 0;
const policyNote = [];
if (!ia.policies) policyNote.push("baseline has no policy pages (captured before §D4 was added): D4 NOT checked");
else {
  const bPol = new Map((ib.policies ?? []).map((p) => [p.path, p]));
  for (const p of ia.policies) {
    const q = bPol.get(p.path);
    if (!q) { problems.push(`policy ${p.path}: not captured in the candidate`); continue; }
    if (p.status !== q.status) { problems.push(`policy ${p.path}: status ${p.status} → ${q.status}`); continue; }
    const ta = read(A, `policies/${p.file}.txt`), tb = read(B, `policies/${q.file}.txt`);
    if (ta !== tb) problems.push(`policy ${p.path}: visible text: ${firstDiff(ta, tb)}`); else policiesSame++;
  }
}

console.log(`baseline ${ia.commit?.slice(0, 8) ?? "?"} (${ia.feedItems} items, ${ia.pages.length} pages) vs candidate ${ib.commit?.slice(0, 8) ?? "?"} (${ib.feedItems} items)`);
console.log(`feed sha: ${ia.feedSha.slice(0, 16)}… → ${ib.feedSha.slice(0, 16)}…${ia.feedSha === ib.feedSha ? " (whole feed identical)" : ""}`);
console.log(`pages unchanged in text, ₹, JSON-LD, images and meta: ${unchanged}/${ia.pages.length}`);
console.log(ia.policies ? `policy pages with identical visible text: ${policiesSame}/${ia.policies.length}` : policyNote[0]);
const dateOnly = info.filter((l) => l.includes("validFrom/priceValidUntil")).length;
const rest = info.filter((l) => !l.includes("validFrom/priceValidUntil"));
console.log(`HTML (information): identical after folding build artefacts ${markup.same.length}; class attributes only ${markup.classOnly.length}${markup.classOnly.length ? " (" + markup.classOnly.join(", ") + ")" : ""}; markup structure ${markup.structure.length}${markup.structure.length ? " (" + markup.structure.join(", ") + ")" : ""}`);
if (markupDetail.length) console.log("MARKUP DIFFERENCES (information; classify each in the slot report):\n  " + markupDetail.join("\n  "));
if (dateOnly) console.log(`JSON-LD build-day validFrom/priceValidUntil differ (folded, expected between builds of different days): ${dateOnly} page(s)`);
if (rest.length) console.log("INFO:\n  " + rest.join("\n  "));
if (problems.length) { console.log(`DIFFERENCES (${problems.length}) — stop and report:\n  ` + problems.join("\n  ")); process.exit(1); }
console.log("RESULT: existing Merchant products unchanged");
