// Reads every place outside a product's own page that shows its price: the product cards on the list pages (all products
// and each category, every page), the A to Z index, the comparison table of each category and the Portable Cabin range.
// The server always sends page 1 of a list and the browser switches pages, so the pages are opened in a browser.
// What is read must match the pages' own "Showing 1–12 of N products" and "Showing N of N models".
// Usage: node cards.mjs <http://127.0.0.1:PORT> <out.json>
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { openBrowser } from "./browser.mjs";
import { decode } from "./fed-pages-lib.mjs";

const RANGE = "/products/portable-cabin", LINK = /<a\b[^>]*?href="([^"]+)"/;
const text = (h) => decode((h ?? "").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const part = (h, re) => h.match(re)?.[1], bare = (h) => h.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<svg\b[\s\S]*?<\/svg>/gi, "").replace(/<!--[\s\S]*?-->/g, "");

/** The cards in one page of HTML, in the order shown: number, name, link, price text and the card's own buttons. */
export function cardsIn(html) {
  return bare(html).split(/SKU:\s*(?=[A-Z0-9])/).slice(1).map((h) => {
    const sku = part(h, /^([^<\s]+)/), name = text(part(h, /<h3\b[^>]*>([\s\S]*?)<\/h3>/));
    const row = h.match(/<\/h3>\s*<p\b[^>]*>[\s\S]*?<\/p>\s*<div\b[^>]*>([\s\S]*?)<a\b[^>]*?href="([^"]+)"[^>]*>\s*Details/);
    if (!row) return { sku, name, href: null, price: "", buttons: [] };
    // Only the pair right after this card's own Details link: the picture of the next card also has an "Add to Cart".
    const pair = part(h.slice(row.index + row[0].length), /^\s*<\/a>\s*<\/div>\s*<div\b[^>]*>([\s\S]*?)<\/div>/) ?? "";
    return { sku, name, href: row[2], price: text(row[1]), buttons: [...pair.matchAll(/<(a|button)\b[\s\S]*?<\/\1>/g)].map((m) => text(m[0])) };
  });
}
/** "Showing 13–24 of 84 products" as [13, 24, 84]. */
export const shown = (html) => text(html).match(/Showing (\d+)–(\d+) of (\d+)/)?.slice(1).map(Number) ?? null;
/** The rows of the A to Z index: name, link and price text. */
export const indexRows = (html) => [...(part(html, /aria-label="Full product catalogue index"[^>]*>([\s\S]*?)<\/section>/) ?? "").matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(([, li]) => ({ name: text(part(li, /<a\b[^>]*>([\s\S]*?)<\/a>/)), href: part(li, LINK) ?? null, price: text(part(li, /<span\b[^>]*text-accent[^>]*>([\s\S]*?)<\/span>/)) }));
/** The rows of every table with a price column: link, price text and the whole row. */
export const tableRows = (html) => [...html.matchAll(/<table\b[\s\S]*?<\/table>/g)].flatMap(([t]) => {
  const cells = (tr) => [...tr.matchAll(/<(t[hd])\b[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => text(m[2])), [head, ...rows] = [...t.matchAll(/<tr\b[\s\S]*?<\/tr>/g)].map((m) => m[0]), at = cells(head ?? "").findIndex((c) => /^Price\b/.test(c));
  return at < 0 ? [] : rows.map((tr) => { const c = cells(tr); return { href: part(tr, LINK) ?? null, price: c[at] ?? "", row: c.join(" | ") }; });
});
/** The cards of the Portable Cabin range: link, price text and everything the card says. */
export const rangeCards = (html) => html.split(/(?=<li\b[^>]*\bdata-model=")/).slice(1).map((h) => {
  const li = h.slice(h.search(/<h3\b/), h.indexOf("</li>"));
  return { href: part(li, LINK) ?? null, price: text(part(li, /<div\b[^>]*class="[^"]*\bborder-t\b[^"]*"[^>]*>([\s\S]*?)<\/div>/)), row: `${part(h, /\bdata-group="([^"]*)"/)} | ${text(li)}` };
});

// True once the browser shows the wanted page of the list and the page reacts to clicks.
const ready = (w) => location.pathname + location.search === w.url && [...document.querySelectorAll("button")].some((x) => Object.keys(x).some((k) => k.startsWith("__reactProps$"))) && (document.querySelector('nav[aria-label="Products pagination"] [aria-current="page"]')?.textContent.trim() ?? "1") === String(w.n);

/** Opens every page of every list and the range page. b is a browser from browser.mjs. Anything incomplete is reported in problems. */
export async function readLists(b) {
  const lists = {}, tables = {}, problems = [];
  const open = async (url, n = 1) => { await b.go(url); const html = (await b.waitFor(ready, { url, n })) ? await b.call(() => document.documentElement.outerHTML) : ""; if (!html) problems.push(`${url} did not open`); return html; };
  const read = async (list) => {
    const cards = (lists[list] = []); let total = 0, first = "";
    for (let n = 1; n === 1 || cards.length < total; n++) {
      const url = n === 1 ? list : `${list}?page=${n}`, html = await open(url, n); if (!html) break;
      const here = cardsIn(html), s = shown(html); if (n === 1) first = html;
      if (!s || here.length !== (s[1] ? s[1] - s[0] + 1 : 0) || (here.length && s[0] !== cards.length + 1)) { problems.push(`${url}: ${here.length} cards read, but the page says "Showing ${s?.[0]}–${s?.[1]} of ${s?.[2]}" after ${cards.length} cards`); break; }
      cards.push(...here); total = s[2]; if (!here.length) break;
    }
    const rows = tableRows(first); if (rows.length) tables[list] = rows;
    return first;
  };
  const first = await read("/products"), index = indexRows(first), all = lists["/products"];
  for (const c of [...new Set([...first.matchAll(/href="(\/products\/category\/[a-z0-9-]+)["?]/g)].map((m) => m[1]))].sort()) await read(c);
  const hub = await open(RANGE), range = rangeCards(hub), models = text(hub).match(/Showing (\d+) of (\d+) models/);
  if (!range.length || Number(models?.[1]) !== range.length || Number(models?.[2]) !== range.length) problems.push(`${RANGE}: ${range.length} range cards read, but the page says "${models?.[0]}"`);
  const rows = [...Object.values(lists), index, ...Object.values(tables), range].flat(), odd = rows.filter((r) => !r.href || !r.price || (r.price.match(/₹/g) ?? []).length > 1 || (r.buttons && r.buttons.length !== 2));
  if (odd.length) problems.push(`unreadable, or with more than one price: ${JSON.stringify(odd.slice(0, 5))}`);
  const links = new Set(all.map((c) => c.href)), inIndex = new Set(index.map((r) => r.href));
  if (!all.length || links.size !== all.length || index.length !== all.length || [...links].some((l) => !inIndex.has(l))) problems.push(`${all.length} cards with ${links.size} different links, but ${index.length} index rows with ${inIndex.size}`);
  return { lists, index, tables, range, problems };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [base, out] = process.argv.slice(2); if (!out) { console.error("usage: node cards.mjs <http://127.0.0.1:PORT> <out.json>"); process.exit(2); }
  const b = await openBrowser(base, { block: ["*/_next/image*", "*/images/*"] }); let r; try { r = await readLists(b); } finally { await b.close(); }
  const { problems, ...read } = r; if (b.writes.length || b.live.length) problems.push(`requests that were blocked: ${[...b.writes, ...b.live].slice(0, 4).join(", ")}`);
  fs.writeFileSync(out, JSON.stringify(read, null, 1));
  console.log([...Object.entries(read.lists).map(([l, c]) => `${l}: ${c.length} cards`), `A to Z index: ${read.index.length} rows`, ...Object.entries(read.tables).map(([l, t]) => `table on ${l}: ${t.length} rows`), `Portable Cabin range: ${read.range.length} cards`].join("\n"));
  if (problems.length) console.log("PROBLEMS:\n  " + problems.join("\n  ")); process.exit(problems.length ? 1 : 0);
}
