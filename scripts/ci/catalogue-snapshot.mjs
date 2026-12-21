#!/usr/bin/env node
/**
 * CATALOGUE SNAPSHOT: the product catalogue of the source tree in the current directory, printed as
 * JSON, for the integrity check of .github/workflows/update-page-branches.yml.
 *
 * The automatic page-branch update takes four snapshots (the merge base, the PR branch, main and the
 * merged result) and scripts/ci/page-branch-rules.mjs compareSnapshots() checks them against each
 * other: no product, SKU, slug, price, image or content entry of main may be lost or changed by the
 * merge, nothing may change on both sides, no new duplicate may appear, and the PR branch must leave
 * the cart / checkout / Merchant feed outcome exactly as it was.
 *
 * Output: { entries: { "<kind>:<key>": value }, lists: { productIds: [...], ... } }
 *   product:<id>  the products.ts record (+ its resolved URL slug)
 *   commerce:<id> the productCommerce.ts record (price, kind, priceConfirmed, inStock, ...)
 *   seo:<id>      getProductSEO()            image:<key>   productImages entry
 *   alt|caption|label|note|fit|concept|application:<key>  image and gallery text maps
 *   quote:<sku>   display-only enquiry prices (package, size options, layouts)
 *   range:<id>    the range-page group of the product's card (portableCabinRange.ts rangeGroupOf())
 *   outcome:purchasable / outcome:feedEligible / outcome:feed   what the cart, checkout and the
 *                 Merchant feed see: the purchasable ids, the feed-eligible ids and the SHA-256 of the
 *                 feed XML that app/api/merchant-feed serves (it carries no date, so it is stable).
 * A module that does not exist in the tree (an older merge base) contributes nothing.
 *
 * Run in the tree's root, with its node_modules:
 *   node --import tsx --import <repo>/scripts/asset-stub-register.mjs <this file> <out.json>
 * The catalogue modules log to the console (the feed explains every exclusion); that goes to stderr.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const outFile = process.argv[2];
if (!outFile) {
  console.error("usage: catalogue-snapshot.mjs <out.json>");
  process.exit(2);
}
console.log = console.info = (...args) => console.error(...args);
const load = async (rel) => (fs.existsSync(path.join(root, rel)) ? import(pathToFileURL(path.join(root, rel)).href) : {});

const P = await load("src/data/products.ts");
const C = await load("src/data/productCommerce.ts");
const S = await load("src/data/productSEO.ts");
const I = await load("src/data/productImages.ts");
const K = await load("src/data/productImageCaptions.ts");
const D = await load("src/data/productImageDisclosure.ts");
const A = await load("src/data/productApplications.ts");
const Q1 = await load("src/data/quoteOnlyPackagePrices.ts");
const Q2 = await load("src/data/quoteOnlyPriceOptions.ts");
const Q3 = await load("src/data/quoteOnlyLayoutPrices.ts");
const G = await load("src/data/portableCabinRange.ts");
const F = await load("app/api/merchant-feed/route.ts");

const entries = {};
const put = (key, value) => {
  if (value !== undefined && !(key in entries)) entries[key] = value;
};

const products = P.products ?? [];
const commerce = C.PRODUCT_COMMERCE ?? [];
const slugOf = (p) => (P.getProductSlug ? P.getProductSlug(p) : p.slug);

for (const p of products) put(`product:${p.id}`, { ...p, slug: slugOf(p) });
for (const c of commerce) put(`commerce:${c.id}`, c);
if (S.getProductSEO) for (const p of products) put(`seo:${p.id}`, S.getProductSEO(p.id, p.name));
for (const [k, v] of Object.entries(I.productImages ?? {})) put(`image:${k}`, v);
for (const [kind, map] of [
  ["caption", K.productImageCaptions],
  ["alt", K.productImageAltText],
  ["label", K.productImageLabels],
  ["note", K.productGalleryNotes],
  ["fit", K.productGalleryFit],
  ["concept", D.CONCEPT_VIEW_IMAGES],
  ["application", A.productApplications],
]) {
  for (const [k, v] of Object.entries(map ?? {})) put(`${kind}:${k}`, v);
}
for (const sku of new Set([...products.map((p) => p.sku), ...commerce.map((c) => c.sku)])) {
  const quote = {
    package: Q1.quoteOnlyPackagePrice?.(sku, false),
    options: Q2.quoteOnlyPriceOptions?.(sku, false),
    layouts: Q3.quoteOnlyLayoutPrices?.(sku, false),
  };
  if (Object.values(quote).some((v) => v !== undefined)) put(`quote:${sku}`, quote);
}

if (G.rangeGroupOf) for (const p of products) put(`range:${p.id}`, G.rangeGroupOf(p));

const ids = [...new Set(commerce.map((c) => c.id))];
put("outcome:purchasable", C.isPurchasable ? ids.filter((id) => C.isPurchasable(id)).sort() : []);
put("outcome:feedEligible", C.feedEligible ? C.feedEligible().map((c) => c.id).sort() : []);
if (F.GET) {
  const xml = await F.GET().text();
  put("outcome:feed", { sha256: createHash("sha256").update(xml).digest("hex"), items: (xml.match(/<item>/g) ?? []).length });
}

const lists = {
  productIds: products.map((p) => p.id),
  productSkus: products.map((p) => p.sku),
  productSlugs: products.map(slugOf),
  commerceIds: commerce.map((c) => c.id),
  commerceSkus: commerce.map((c) => c.sku),
};

fs.writeFileSync(outFile, JSON.stringify({ entries, lists }));
