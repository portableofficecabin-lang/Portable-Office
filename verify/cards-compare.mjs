// Rules for the product cards, index rows, table rows and range cards read by cards.mjs. Each function returns a list of
// problems; none = passed.
import { isDeepStrictEqual } from "node:util";
import { feedField, feedItems } from "./fed-pages-lib.mjs";

/** Every place that shows prices, by name. */
export const places = (x) => ({ ...x.lists, "A to Z index": x.index, ...Object.fromEntries(Object.entries(x.tables).map(([l, rows]) => [`table on ${l}`, rows])), "Portable Cabin range": x.range });
const firstChange = (a, b) => { const k = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i).find((i) => !isDeepStrictEqual(a[i], b[i])); return `row ${k + 1} changed: ${JSON.stringify(a[k] ?? null)} -> ${JSON.stringify(b[k] ?? null)}`; };
const fed = (xml) => feedItems(xml).map((i) => ({ id: feedField(i, "g:id"), path: new URL(feedField(i, "link") || feedField(i, "g:link")).pathname, price: `₹${Number(feedField(i, "g:price").split(" ")[0]).toLocaleString("en-IN")}` }));

/** Products in the Merchant feed that have no card: only the page of one size may, because its card is the main product's. */
export const withoutCard = ({ lists }, feedXml) => fed(feedXml).filter((f) => !Object.values(lists).flat().some((c) => c.sku === f.id));
/** Wherever a product in the Merchant feed is listed, it shows the feed price, and its cards have the two buy buttons. */
export function feedCardProblems(x, feedXml) {
  const cards = Object.values(x.lists).flat(), out = withoutCard(x, feedXml).filter((f) => f.path.split("/").length !== 4).map((f) => `${f.id}: no card`);
  for (const f of fed(feedXml)) { const links = new Set([f.path, ...cards.filter((c) => c.sku === f.id).map((c) => c.href)]);
    for (const [place, rows] of Object.entries(places(x))) for (const r of rows.filter((r) => links.has(r.href))) if (r.price.split(" ")[0] !== f.price || (r.buttons && r.buttons.join() !== "Buy Now,Add to Cart")) out.push(`${f.id}, ${place}: "${r.price}" ${r.buttons?.join("/") ?? ""}, feed ${f.price}`); }
  return [...new Set(out)];
}
/** Everything on main is unchanged and in the same order. The only addition is the page's own product, once in each place
 *  that should list it and nowhere else, with the expected price text and without a buy button. */
export function newPageCardProblems(main, page, e) {
  const a = places(main), b = places(page), home = `/products/category/${e.category}`, out = [], own = (r) => r.href === e.path || r.sku === e.sku;
  const want = { "/products": e.card, [home]: e.card, "A to Z index": e.index, [`table on ${home}`]: e.table, "Portable Cabin range": e.range };
  for (const place of new Set([...Object.keys(a), ...Object.keys(b), ...Object.keys(want).filter((p) => want[p])])) {
    if (!a[place] || !b[place]) { out.push(`${place}: ${a[place] ? "only on main" : b[place] ? "only in the new build" : "not found"}`); continue; }
    const rest = b[place].filter((r) => !own(r)), mine = b[place].filter(own), n = want[place] ? 1 : 0;
    if (!isDeepStrictEqual(a[place], rest)) out.push(`${place}: ${firstChange(a[place], rest)}`);
    if (mine.length !== n) out.push(`${place}: the new product is listed ${mine.length} time(s), expected ${n}`);
    for (const r of mine) if (n && (r.href !== e.path || r.price !== want[place] || (r.sku ?? e.sku) !== e.sku || (r.buttons && r.buttons.join() !== "WhatsApp,Call Us"))) out.push(`${place}: the new product shows ${JSON.stringify(r)}, expected "${want[place]}"${r.buttons ? " with WhatsApp and Call Us" : ""}`);
  }
  return out;
}
