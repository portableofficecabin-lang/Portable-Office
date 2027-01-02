// Compares two snapshots made by checkout-snapshot-30.ts. Every existing product must have the same restrictions and totals.
// New products are listed, not failed. Exit 0 = identical; 1 = a difference to review; 2 = tool error.
import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";

function main() {
const [a, b] = process.argv.slice(2);
if (!a || !b) { console.error("usage: node checkout-snapshot-compare.mjs <A.json> <B.json>"); process.exit(2); }
const A = JSON.parse(readFileSync(a, "utf8")), B = JSON.parse(readFileSync(b, "utf8"));
const stops = [], info = [];
const short = (v) => JSON.stringify(v).slice(0, 220);

// Constants.
for (const k of new Set([...Object.keys(A.constants), ...Object.keys(B.constants)])) {
  if (k === "SINGLE_UNIT_OFFER_SKUS") {
    const sa = A.constants[k] ?? [], sb = B.constants[k] ?? [];
    const removed = sa.filter((s) => !sb.includes(s)), added = sb.filter((s) => !sa.includes(s));
    if (removed.length) stops.push(`constants.SINGLE_UNIT_OFFER_SKUS: removed ${removed.join(", ")}`);
    if (added.length) info.push(`constants.SINGLE_UNIT_OFFER_SKUS: added ${added.join(", ")} (needs that product's approved conversion)`);
    continue;
  }
  if (!isDeepStrictEqual(A.constants[k], B.constants[k])) stops.push(`constants.${k}: ${short(A.constants[k])} -> ${short(B.constants[k])}`);
}

// The 30 fed SKUs.
let fedSame = 0;
for (const sku of Object.keys(A.fed)) {
  const x = A.fed[sku], y = B.fed[sku];
  if (x === "NOT FOUND") { stops.push(`fed ${sku}: not found in A`); continue; }
  if (!y || y === "NOT FOUND") { stops.push(`fed ${sku}: missing in B`); continue; }
  const parts = ["id", "commerce", "restrictions", "product", "totals", "carts"].filter((p) => !isDeepStrictEqual(x[p], y[p]));
  if (parts.length) {
    const detail = parts.includes("totals") ? Object.keys(x.totals).filter((t) => !isDeepStrictEqual(x.totals[t], y.totals?.[t])).slice(0, 4).join(", ") : "";
    stops.push(`fed ${sku}: ${parts.join(", ")} changed${detail ? ` (totals: ${detail}…)` : ""}`);
  } else fedSame++;
}

// Every catalogue id.
let allSame = 0, scen = 0;
for (const id of Object.keys(A.all)) {
  const x = A.all[id], y = B.all[id];
  if (!y) { stops.push(`product ${id}: missing in B`); continue; }
  let ok = true;
  if (!isDeepStrictEqual(x.restrictions, y.restrictions)) { ok = false; stops.push(`product ${id} restrictions: ${short(x.restrictions)} -> ${short(y.restrictions)}`); }
  const changedT = [];
  for (const t of Object.keys(x.totals)) { scen++; if (!isDeepStrictEqual(x.totals[t], y.totals?.[t])) changedT.push(t); }
  if (changedT.length) { ok = false; stops.push(`product ${id} totals: ${changedT.length} of ${Object.keys(x.totals).length} scenarios changed (first: ${changedT.slice(0, 3).join(", ")})`); }
  if (Object.keys(y.totals ?? {}).length !== Object.keys(x.totals).length) { ok = false; stops.push(`product ${id}: totals scenario count changed`); }
  if (ok) allSame++;
}
const newIds = Object.keys(B.all).filter((id) => !(id in A.all));
for (const id of newIds) {
  const r = B.all[id].restrictions;
  info.push(`NEW product ${id} (${r.sku}): purchasable ${r.purchasable}, singleUnit ${r.singleUnit}${r.purchasable ? " — a NEW PURCHASABLE product needs its own protected-flow approval" : ""}`);
}

// Multi-product carts.
const purchA = Object.keys(A.all).filter((id) => A.all[id].restrictions.purchasable);
const purchB = Object.keys(B.all).filter((id) => B.all[id].restrictions.purchasable);
const purchGrewOnlyByNew = purchA.every((id) => purchB.includes(id)) && purchB.filter((id) => !purchA.includes(id)).every((id) => newIds.includes(id));
for (const k of Object.keys(A.carts)) {
  if (isDeepStrictEqual(A.carts[k], B.carts[k])) continue;
  if (k.startsWith("allPurchasable|") && purchGrewOnlyByNew && purchB.length > purchA.length) { info.push(`cart ${k}: changed because new purchasable id(s) ${purchB.filter((id) => !purchA.includes(id)).join(", ")} joined it`); continue; }
  stops.push(`cart ${k}: changed`);
}

console.log(`A: ${A.meta?.products} products, ${A.meta?.fedFound} fed | B: ${B.meta?.products} products, ${B.meta?.fedFound} fed`);
console.log(`fed SKUs identical in every part: ${fedSame}/${Object.keys(A.fed).length}`);
console.log(`existing products identical: ${allSame}/${Object.keys(A.all).length} (${scen} totals scenarios); carts compared: ${Object.keys(A.carts).length}`);
if (info.length) console.log("INFO:\n  " + info.join("\n  "));
if (stops.length) { console.log(`DIFFERENCES (${stops.length}) — STOP and report:\n  ` + stops.slice(0, 400).join("\n  ") + (stops.length > 400 ? `\n  … ${stops.length - 400} more` : "")); process.exit(1); }
console.log("RESULT: PASS — every existing product's checkout totals and purchase restrictions, and the commercial constants, are identical");
}
try { main(); } catch (e) { console.error(`TOOL ERROR (exit 2): ${e?.stack ?? e}`); process.exit(2); }
