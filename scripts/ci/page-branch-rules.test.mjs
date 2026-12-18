// Tests for scripts/ci/page-branch-rules.mjs and the guarantees of update-page-branches.mjs and
// .github/workflows/update-page-branches.yml. Plain node:test with no dependencies: the workflow runs
// this file before it acts (before npm ci), and pr-checks.yml runs it on every PR.
//   node --test scripts/ci/page-branch-rules.test.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import * as R from "./page-branch-rules.mjs";

const read = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const REPO = { full_name: "o/r" };
const pr = (over = {}) => ({ number: 1, draft: false, labels: [], head: { ref: "content/new-page", sha: "a".repeat(40), repo: REPO }, base: { ref: "main", repo: REPO }, ...over });

test("only open, non-draft content/... PRs into main from this repository, without the opt-out label", () => {
  assert.equal(R.skipReason(pr()), null);
  assert.match(R.skipReason(pr({ head: { ref: "feat/city-x", sha: "a", repo: REPO } })), /not a product-content branch/);
  assert.match(R.skipReason(pr({ head: { ref: "ci/auto-update-page-branches", sha: "a", repo: REPO } })), /not a product-content branch/);
  assert.equal(R.skipReason(pr({ draft: true })), "draft");
  assert.equal(R.skipReason(pr({ labels: [{ name: "no-auto-update" }] })), "labelled no-auto-update");
  assert.match(R.skipReason(pr({ head: { ref: "content/x", sha: "a", repo: { full_name: "someone/fork" } } })), /fork/);
  assert.match(R.skipReason(pr({ head: { ref: "main", sha: "a", repo: REPO } })), /main itself/);
  assert.match(R.skipReason(pr({ base: { ref: "release", repo: REPO } })), /targets release/);
  assert.equal(R.skipReason(pr({ number: 7 }), { onlyPr: 8 }), "not the requested PR");
});

test("cart, checkout, payment, GST, shipping, feed, database, auth, admin and security paths are protected", () => {
  for (const p of [
    "src/contexts/CartContext.tsx",
    "src/views/Cart.tsx",
    "src/views/Checkout.tsx",
    "app/api/razorpay/create-order/route.ts",
    "src/lib/pricing/gst.ts",
    "src/data/shippingZones.ts",
    "src/data/shippingPostalRanges.ts",
    "src/data/merchantFeedPolicy.ts",
    "app/api/merchant-feed/route.ts",
    "src/data/deliveryCopy.ts",
    "supabase/migrations/20261201_x.sql",
    "src/views/admin/QuotationPro.tsx",
    "app/auth/callback/page.tsx",
    "middleware.ts",
    ".env.local",
  ]) {
    assert.ok(R.protectedAs(p), `${p} must be protected`);
    assert.notDeepEqual(R.checkBranchFiles([{ status: "M", path: p }]), [], `${p} must stop the update`);
  }
});

test("no allowlisted content file is itself a protected path", () => {
  for (const f of R.CONTENT_FILES) assert.equal(R.protectedAs(f), null, f);
  for (const f of R.RESOLVABLE_FILES) assert.ok(R.CONTENT_FILES.includes(f), f);
});

test("a product-page branch passes; anything else, any deletion or any other code stops the update", () => {
  const page = [
    { status: "A", path: "public/images/products/portable-farm-stay-room/front.webp" },
    { status: "A", path: "public/images/Order Delivery Feed/cabin (1).webp" }, // images hold no code
    { status: "A", path: "src/components/products/PortableFarmStayRoomContent.tsx" },
    { status: "A", path: "src/data/portableFarmStayRoom.test.ts" },
    { status: "A", path: "src/data/farmStaySizes.ts" },
    ...R.RESOLVABLE_FILES.map((path) => ({ status: "M", path })),
  ];
  assert.deepEqual(R.checkBranchFiles(page), []);
  for (const [row, why] of [
    [{ status: "D", path: "public/images/products/x/front.webp" }, /deletes/],
    [{ status: "D", path: "src/data/productSEO.ts" }, /deletes/],
    [{ status: "M", path: "src/data/bangaloreContainerPrices.ts" }, /not a product-content file/],
    [{ status: "M", path: "src/data/productFamilies.ts" }, /not a product-content file/],
    [{ status: "M", path: "src/lib/products/merge.ts" }, /not a product-content file/],
    [{ status: "M", path: "src/lib/seo/structured-data.ts" }, /not a product-content file/],
    [{ status: "M", path: "src/views/Marketplace.tsx" }, /not a product-content file/],
    [{ status: "M", path: "package.json" }, /not a product-content file/],
    [{ status: "M", path: "scripts/merge-main-append.mjs" }, /not a product-content file/],
    [{ status: "M", path: ".github/workflows/pr-checks.yml" }, /not a product-content file/],
    [{ status: "A", path: "src/data/sub/dir.ts" }, /not a product-content file/],
    [{ status: "A", path: "src/components/products/CartButton.tsx" }, /cart/],
  ]) {
    const problems = R.checkBranchFiles([row]);
    assert.equal(problems.length, 1, row.path);
    assert.match(problems[0], why, row.path);
  }
});

test("conflicts are resolved only in the allowlisted catalogue files", () => {
  assert.deepEqual(R.unresolvableConflicts(["src/data/products.ts", "src/views/ProductDetailServer.tsx"]), []);
  assert.deepEqual(R.unresolvableConflicts(["src/data/products.ts", "src/data/portableFarmStayRoom.test.ts", "src/views/Checkout.tsx"]), [
    "src/data/portableFarmStayRoom.test.ts",
    "src/views/Checkout.tsx",
  ]);
});

test("ProductDetailServer.tsx: only a page's import, comment and render lines (the lines #494 and #495 added)", () => {
  const ok = [
    "+++ b/src/views/ProductDetailServer.tsx",
    "+import { PortableFarmStayRoomContent } from \"@/components/products/PortableFarmStayRoomContent\";\r",
    "+          {/* Owner's page copy, 2026-12-17 (enquiry-only; its ex-works base price is also in the price box above). */}",
    "+          {slug === \"portable-farm-stay-room\" && <div className=\"mt-16\"><PortableFarmStayRoomContent /></div>}",
    "+          {cs === \"security-cabins\" && slug === \"security-cabin\" && <div className=\"mt-16\"><SecurityCabinContent /></div>}",
  ].join("\n");
  assert.deepEqual(R.checkDetailServerDiff(ok), []);
  for (const bad of [
    "-          {slug === \"old\" && <div className=\"mt-16\"><OldContent /></div>}",
    "+  const offer = buildOffer(product, price);",
    "+          {slug === \"x\" && <div className=\"mt-16\"><XContent offer={contentOffer} /></div>}",
    "+import { isPurchasable } from \"@/data/productCommerce\";",
    "+          {/* multi-line comment start",
  ]) {
    assert.equal(R.checkDetailServerDiff(bad).length, 1, bad);
  }
});

test("productCommerce.ts: only changes inside the PRODUCT_COMMERCE records", () => {
  const base = [
    "export interface ProductCommerce { id: string }", // 1
    "export const PRODUCT_COMMERCE: ProductCommerce[] = [", // 2
    "  { id: \"1\" },", // 3
    "  { id: \"2\" },", // 4
    "];", // 5
    "export function isPurchasable(id: string) {", // 6
    "  return false;", // 7
    "}", // 8
  ].join("\r\n");
  assert.deepEqual(R.checkCommerceDiff(base, "@@ -4,0 +5,3 @@\n+  { id: \"3\" },"), []); // append after the last record
  assert.deepEqual(R.checkCommerceDiff(base, "@@ -2,0 +3 @@\n+  { id: \"0\" },"), []); // insert at the top
  assert.deepEqual(R.checkCommerceDiff(base, "@@ -3 +3 @@\n-  { id: \"1\" },\n+  { id: \"1\", x: 1 },"), []); // edit a record
  assert.equal(R.checkCommerceDiff(base, "@@ -7 +7 @@\n-  return false;\n+  return true;").length, 1); // the rule itself
  assert.equal(R.checkCommerceDiff(base, "@@ -5,0 +6 @@\n+export const X = 1;").length, 1); // after the array
  assert.equal(R.checkCommerceDiff(base, "@@ -1 +1 @@\n-x\n+y").length, 1); // before it
  assert.equal(R.checkCommerceDiff("export const OTHER = [];", "@@ -1,0 +2 @@\n+x").length, 1); // array missing
});

const snap = (entries, lists = {}) => ({
  entries: { "outcome:purchasable": ["1"], "outcome:feedEligible": ["1"], "outcome:feed": { sha256: "f", items: 1 }, ...entries },
  lists: { productIds: [], productSkus: [], productSlugs: [], commerceIds: [], commerceSkus: [], ...lists },
});
const product = (id, sku, slug, extra = {}) => ({ id, sku, slug, name: `P${id}`, images: [`/img/${slug}.webp`], ...extra });
const lists = (...ps) => ({ productIds: ps.map((p) => p.id), productSkus: ps.map((p) => p.sku), productSlugs: ps.map((p) => p.slug) });

test("integrity: two pages appended on both sides merge cleanly", () => {
  const p1 = product("1", "S1", "one");
  const p60 = product("60", "S60", "courtyard");
  const p59 = product("59", "S59", "farm-stay");
  const c = (id) => ({ id, sku: `S${id}`, basePrice: 0, priceConfirmed: false, kind: "custom" });
  const base = snap({ "product:1": p1 }, lists(p1));
  const theirs = snap({ "product:1": p1, "product:60": p60, "commerce:60": c("60") }, lists(p1, p60));
  const ours = snap({ "product:1": p1, "product:59": p59, "commerce:59": c("59") }, lists(p1, p59));
  const merged = snap({ "product:1": p1, "product:60": p60, "commerce:60": c("60"), "product:59": p59, "commerce:59": c("59") }, lists(p1, p60, p59));
  assert.deepEqual(R.compareSnapshots({ base, ours, theirs, merged }), []);
});

test("integrity: a merge that loses or changes main's entry, or adds one nobody added, is refused", () => {
  const p1 = product("1", "S1", "one");
  const p2 = product("2", "S2", "two");
  const base = snap({ "product:1": p1 }, lists(p1));
  const theirs = snap({ "product:1": p1, "product:2": p2 }, lists(p1, p2));
  const ours = base;
  assert.match(R.compareSnapshots({ base, ours, theirs, merged: base }).join(), /product:2: the merged result loses/);
  const changed = snap({ "product:1": p1, "product:2": { ...p2, name: "renamed" } }, lists(p1, p2));
  assert.match(R.compareSnapshots({ base, ours, theirs, merged: changed }).join(), /product:2: the merged result changes/);
  const extra = snap({ "product:1": p1, "product:2": p2, "seo:9": { title: "x" } }, lists(p1, p2));
  assert.match(R.compareSnapshots({ base, ours, theirs, merged: extra }).join(), /seo:9: the merged result adds an unexpected/);
});

test("integrity: the same id, SKU or slug added on both sides, or an entry edited on both sides, is refused", () => {
  const p1 = product("1", "S1", "one");
  const a62 = product("62", "S62", "laundry");
  const b62 = product("62", "S62B", "farm-stay");
  const base = snap({ "product:1": p1 }, lists(p1));
  const theirs = snap({ "product:1": p1, "product:62": a62 }, lists(p1, a62));
  const ours = snap({ "product:1": p1, "product:62": b62 }, lists(p1, b62));
  const merged = snap({ "product:1": p1, "product:62": a62 }, lists(p1, a62, b62));
  const problems = R.compareSnapshots({ base, ours, theirs, merged }).join("\n");
  assert.match(problems, /product:62: added on both main and this branch, differently/);
  assert.match(problems, /productIds: duplicate "62"/);
  const p63 = product("63", "S62", "farm-stay-2");
  const dupSku = snap({ "product:1": p1, "product:62": a62, "product:63": p63 }, lists(p1, a62, p63));
  assert.match(R.compareSnapshots({ base, ours: snap({ "product:1": p1, "product:63": p63 }, lists(p1, p63)), theirs, merged: dupSku }).join(), /productSkus: duplicate "S62"/);
  const edited = (name) => snap({ "product:1": { ...p1, name } }, lists(p1));
  assert.match(R.compareSnapshots({ base, ours: edited("a"), theirs: edited("b"), merged: edited("b") }).join(), /changed differently on main and on this branch/);
});

test("integrity: a branch that changes the cart, checkout or Merchant feed outcome is never updated automatically", () => {
  const base = snap({});
  const merged = snap({});
  for (const [key, value] of [
    ["outcome:purchasable", ["1", "62"]],
    ["outcome:feedEligible", ["1", "62"]],
    ["outcome:feed", { sha256: "g", items: 2 }],
  ]) {
    const ours = snap({ [key]: value });
    assert.match(R.compareSnapshots({ base, ours, theirs: base, merged: ours }).join(), new RegExp(`${key}: this branch changes what the cart`));
  }
  assert.ok(R.compareSnapshots({ base, ours: base, theirs: base, merged }).length === 0);
});

test("integrity: a branch that changes an existing product's SKU, slug, price or images is never updated automatically", () => {
  const p1 = product("1", "S1", "one", { price: 100 });
  const c1 = { id: "1", sku: "S1", basePrice: 100, priceConfirmed: true, kind: "product", inStock: true };
  const base = snap({ "product:1": p1, "commerce:1": c1 }, lists(p1));
  for (const [what, ours] of [
    ["sku", snap({ "product:1": { ...p1, sku: "S1X" }, "commerce:1": c1 }, lists(p1))],
    ["slug", snap({ "product:1": { ...p1, slug: "one-new" }, "commerce:1": c1 }, lists(p1))],
    ["images", snap({ "product:1": { ...p1, images: ["/img/other.webp"] }, "commerce:1": c1 }, lists(p1))],
    ["price", snap({ "product:1": p1, "commerce:1": { ...c1, basePrice: 90 } }, lists(p1))],
    ["display price", snap({ "product:1": p1, "commerce:1": c1, "quote:S1": { package: { basePrice: 5 } } }, lists(p1))],
  ]) {
    assert.match(R.compareSnapshots({ base, ours, theirs: base, merged: ours }).join(), /product 1: this branch changes its SKU, URL slug, price or images/, what);
  }
  // Copy edits to an existing product are the PR's own content and are kept as they are.
  const copy = snap({ "product:1": { ...p1, description: "new copy" }, "commerce:1": c1 }, lists(p1));
  assert.deepEqual(R.compareSnapshots({ base, ours: copy, theirs: base, merged: copy }), []);
});

test("mode: off unless switched on; a manual run is a dry run unless unticked AND the switch is on", () => {
  for (const variable of [undefined, "", "off", "OFF", "yes", "true"]) {
    assert.equal(R.resolveMode({ event: "push", variable }).mode, "off", String(variable));
    assert.equal(R.resolveMode({ event: "pull_request_target", variable }).mode, "off", String(variable));
    assert.equal(R.resolveMode({ event: "workflow_dispatch", variable, dryRunInput: "false" }).mode, "dry-run", String(variable));
  }
  assert.equal(R.resolveMode({ event: "push", variable: "dry-run" }).mode, "dry-run");
  assert.equal(R.resolveMode({ event: "push", variable: "on" }).mode, "live");
  assert.equal(R.resolveMode({ event: "workflow_dispatch", variable: "on", dryRunInput: "true" }).mode, "dry-run");
  assert.equal(R.resolveMode({ event: "workflow_dispatch", variable: "on", dryRunInput: undefined }).mode, "dry-run");
  assert.equal(R.resolveMode({ event: "workflow_dispatch", variable: "on", dryRunInput: "false" }).mode, "live");
});

test("the comment's state line round-trips, so a report is never repeated for the same branch head and main", () => {
  const s = { head: "d5dde685bd", main: "2a2108aa", result: "needs-person" };
  assert.deepEqual(R.parseState(`${R.stateMarker(s)}\n\n**This branch needs one update by hand.**`), s);
  assert.equal(R.parseState("an ordinary comment"), null);
  assert.equal(R.parseState(undefined), null);
});

test("the checks it waits for are exactly the pr-checks.yml jobs", () => {
  const yml = read("../../.github/workflows/pr-checks.yml");
  for (const name of R.REQUIRED_CHECKS) assert.match(yml, new RegExp(`\\n    name: ${name}\\n`), name);
  assert.match(yml, /\n  workflow_dispatch:/, "pr-checks.yml must keep its workflow_dispatch trigger");
});

test("the updater never merges, approves, force-pushes or pushes to main", () => {
  const src = read("./update-page-branches.mjs");
  const pushes = src.match(/tryGit\("push"[^)]*\)/g) ?? [];
  assert.deepEqual(pushes, ['tryGit("push", "--quiet", "origin", `${merged}:refs/heads/${c.ref}`)']);
  assert.doesNotMatch(src, /--force-with-lease|"-f"|\+refs\/heads\/\$\{c\.ref\}/);
  assert.doesNotMatch(src, /\/merge["`]|\/reviews|\/approve|merge_method|"PUT"/);
  // The ref it pushes to is a PR head that skipReason accepted: content/..., never main.
  assert.match(src, /const skip = R\.skipReason\(pr\);\n\s+if \(pr\.state !== "open" \|\| pr\.head\.sha !== c\.head \|\| skip\)/);
});

test("the workflow asks for no permission by default and writes only in publish", () => {
  const yml = read("../../.github/workflows/update-page-branches.yml");
  assert.match(yml, /\npermissions: \{\}\n/);
  assert.equal((yml.match(/contents: write/g) ?? []).length, 1);
  assert.equal((yml.match(/pull-requests: write/g) ?? []).length, 1);
  assert.equal((yml.match(/actions: write/g) ?? []).length, 1);
  const publish = yml.slice(yml.indexOf("\n  publish:"));
  assert.match(publish, /contents: write/);
  assert.match(publish, /needs\.plan\.outputs\.mode == 'live'/);
  assert.equal((yml.match(/secrets\.[A-Z_]+/g) ?? []).filter((s) => s !== "secrets.GITHUB_TOKEN").length, 0);
  const verify = yml.slice(yml.indexOf("\n  verify:"), yml.indexOf("\n  report:"));
  assert.match(verify, /persist-credentials: false/);
  assert.doesNotMatch(verify, /GITHUB_TOKEN|cache: npm|: write/);
  assert.match(yml, /concurrency:\n  group: update-page-branches\n  cancel-in-progress: false/);
  assert.match(yml, /dry_run:[\s\S]*?default: true/);
});
