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
const APPROVED = [{ name: "auto-update-approved" }];
const pr = (over = {}) => ({ number: 1, state: "open", draft: false, labels: APPROVED, head: { ref: "content/new-page", sha: "a".repeat(40), repo: REPO }, base: { ref: "main", repo: REPO }, ...over });
const between = (text, from, to) => text.slice(text.indexOf(from), to ? text.indexOf(to, text.indexOf(from) + from.length) : undefined);

test("only open, non-draft content/... PRs into main from this repository, labelled auto-update-approved", () => {
  assert.equal(R.APPROVAL_LABEL, "auto-update-approved");
  assert.equal(R.skipReason(pr()), null);
  assert.equal(R.skipReason(pr({ labels: [] })), "not labelled auto-update-approved");
  assert.equal(R.skipReason(pr({ labels: [{ name: "content" }, { name: "auto-update" }] })), "not labelled auto-update-approved");
  assert.equal(R.skipReason(pr({ labels: ["auto-update-approved"] })), null); // label names as plain strings too
  assert.match(R.skipReason(pr({ head: { ref: "feat/city-x", sha: "a", repo: REPO } })), /not a product-content branch/);
  assert.match(R.skipReason(pr({ head: { ref: "ci/auto-update-page-branches", sha: "a", repo: REPO } })), /not a product-content branch/);
  assert.equal(R.skipReason(pr({ draft: true })), "draft");
  assert.match(R.skipReason(pr({ head: { ref: "content/x", sha: "a", repo: { full_name: "someone/fork" } } })), /fork/);
  assert.match(R.skipReason(pr({ head: { ref: "main", sha: "a", repo: REPO } })), /main itself/);
  assert.match(R.skipReason(pr({ base: { ref: "release", repo: REPO } })), /targets release/);
  assert.equal(R.skipReason(pr({ state: "closed" })), "the PR is closed");
  assert.equal(R.skipReason(pr({ number: 7 }), { onlyPr: 8 }), "not the requested PR");
  assert.equal(R.skipReason(pr({ number: 8 }), { onlyPr: 8 }), null);
});

test("the no-auto-update label overrides every other setting: approval label, manual run for that PR, anything", () => {
  const optOut = { name: "no-auto-update" };
  const reason = "labelled no-auto-update (overrides every other setting)";
  assert.equal(R.skipReason(pr({ labels: [optOut] })), reason);
  assert.equal(R.skipReason(pr({ labels: [...APPROVED, optOut] })), reason);
  assert.equal(R.skipReason(pr({ labels: [optOut, ...APPROVED] })), reason);
  assert.equal(R.skipReason(pr({ number: 8, labels: [...APPROVED, optOut] }), { onlyPr: 8 }), reason); // "Run workflow" for this PR
  assert.equal(R.skipReason(pr({ draft: true, labels: [optOut] })), reason); // checked before anything else
  assert.equal(R.skipReason(pr({ labels: ["no-auto-update", "auto-update-approved"] })), reason);
  // The publish step relies on this exact prefix to hold back a comment as well.
  assert.ok(reason.startsWith(`labelled ${R.OPT_OUT_LABEL}`));
  assert.match(read("./update-page-branches.mjs"), /R\.skipReason\(pr\)\?\.startsWith\(`labelled \$\{R\.OPT_OUT_LABEL\}`\)/);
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

test("plan takes the oldest PRs first, so a busy day of merges cannot leave one waiting run after run", () => {
  const listed = [pr({ number: 527 }), pr({ number: 502 }), pr({ number: 525 }), pr({ number: 518 })]; // GitHub: newest first
  assert.deepEqual(R.oldestFirst(listed).map((p) => p.number), [502, 518, 525, 527]);
  assert.deepEqual(listed.map((p) => p.number), [527, 502, 525, 518], "the PR list itself is left as it was");
  assert.match(read("./update-page-branches.mjs"), /for \(const pr of R\.oldestFirst\(await openPullRequests\(\)\)\) \{/);
});

test("conflicts are resolved only in the allowlisted catalogue files", () => {
  assert.deepEqual(R.unresolvableConflicts(["src/data/products.ts", "src/views/ProductDetailServer.tsx"]), []);
  assert.deepEqual(R.unresolvableConflicts(["src/data/portableCabinRange.ts"]), []); // only after checkRangeDiff()
  const script = read("./update-page-branches.mjs");
  assert.match(script, /if \(\(trial\.conflicted \?\? \[\]\)\.includes\(RANGE\)\) problems\.push\(\.\.\.R\.checkRangeDiff\(/, "a conflicted portableCabinRange.ts must pass checkRangeDiff()");
  assert.match(script, /const RANGE = "src\/data\/portableCabinRange\.ts";/);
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

test("portableCabinRange.ts: only new GROUP_BY_ID lines (the lines #519, #520, #523, #524 and #525 added)", () => {
  const base = [
    "export type RangeGroupId = \"office-site\" | \"shops\" | \"worker-accommodation\";", // 1
    "", // 2
    "/** Portable-cabins products that are not offices (catalogue id → group). */", // 3
    "const GROUP_BY_ID: Readonly<Record<string, RangeGroupId>> = {", // 4
    "  \"48\": \"shops\", // Portable Shop Cabin — 10 ft × 10 ft", // 5
    "  \"47\": \"shops\", // Container Cafe and Restaurant (quote only)", // 6
    "  \"52\": \"worker-accommodation\", // Prefab Workmen Dining Hall (enquiry only)", // 7
    "};", // 8
    "", // 9
    "export const VERIFIED_MODEL_PHOTOS: Readonly<Record<string, readonly [string, string]>> = {};", // 10
  ].join("\r\n");
  const add = (after, ...lines) => [`--- a/src/data/portableCabinRange.ts`, `+++ b/src/data/portableCabinRange.ts`, `@@ -${after},0 +${after + 1},${lines.length} @@`, ...lines.map((l) => `+${l}\r`)].join("\n");
  // The five real additions, at the top, in the middle and at the end of the object.
  assert.deepEqual(R.checkRangeDiff(base, add(4, "  \"70\": \"shops\", // Portable Ticket Counter Cabin (enquiry only; owner, 2026-12-19)")), []);
  assert.deepEqual(R.checkRangeDiff(base, add(5, "  \"71\": \"shops\", // Portable Mobile Repair Shop Cabin (enquiry only; owner, 2026-12-19)")), []);
  assert.deepEqual(R.checkRangeDiff(base, add(6, "  \"65\": \"shops\", // Portable Retail Showroom (enquiry only; owner chose Shops for the copy's \"Commercial\", 2026-12-19)")), []);
  assert.deepEqual(R.checkRangeDiff(base, add(7, "  \"66\": \"shops\", // Portable Salon Cabin (enquiry only; owner, 2026-12-19)", "  \"72\": \"shops\",")), []);
  // Anything else needs a person.
  for (const bad of [
    add(8, "  \"73\": \"shops\","), // after the closing "};"
    add(3, "  \"73\": \"shops\","), // before the object
    add(9, "export const EXTRA = 1;"),
    add(7, "  \"73\": \"shops\", ...OTHER_GROUPS,"),
    add(7, "  \"73\": SHOPS,"),
    add(7, "  [\"73\"]: \"shops\","),
    add(7, "  \"7a\": \"shops\","),
    add(7, "  \"73\": \"shops\", /* block */"),
    add(7, "  \"73\": \"shops\" // no comma"),
    ["@@ -6 +6 @@", "-  \"47\": \"shops\", // Container Cafe and Restaurant (quote only)", "+  \"47\": \"worker-accommodation\","].join("\n"), // edits an existing entry
    ["@@ -5 +4,0 @@", "-  \"48\": \"shops\", // Portable Shop Cabin — 10 ft × 10 ft"].join("\n"), // removes one
  ]) {
    assert.ok(R.checkRangeDiff(base, bad).length >= 1, bad);
  }
  assert.match(R.checkRangeDiff("const OTHER = {\n};", add(1, "  \"73\": \"shops\",")).join(), /GROUP_BY_ID object was not found/);
  // The rule must match the real file's opening and closing lines.
  const real = read("../../src/data/portableCabinRange.ts");
  assert.match(real, /\nconst GROUP_BY_ID: Readonly<Record<string, RangeGroupId>> = \{\n(?: {2}"\d+": "[a-z-]+",(?: \/\/ .*)?\n)+\};\n/);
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

test("integrity: range groups of main and of the branch are both kept", () => {
  const base = snap({ "range:47": "shops", "range:52": "worker-accommodation" });
  const theirs = snap({ "range:47": "shops", "range:52": "worker-accommodation", "range:63": "office-site" });
  const ours = snap({ "range:47": "shops", "range:52": "worker-accommodation", "range:72": "shops" });
  const merged = snap({ "range:47": "shops", "range:52": "worker-accommodation", "range:63": "office-site", "range:72": "shops" });
  assert.deepEqual(R.compareSnapshots({ base, ours, theirs, merged }), []);
  const lost = snap({ "range:47": "shops", "range:52": "worker-accommodation", "range:63": "office-site" });
  assert.match(R.compareSnapshots({ base, ours, theirs, merged: lost }).join(), /range:72: the merged result loses/);
  const moved = snap({ "range:47": "shops", "range:52": "shops", "range:63": "office-site", "range:72": "shops" });
  assert.match(R.compareSnapshots({ base, ours, theirs, merged: moved }).join(), /range:52: the merged result changes/);
  assert.match(read("./catalogue-snapshot.mjs"), /put\(`range:\$\{p\.id\}`, G\.rangeGroupOf\(p\)\)/);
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

test("switched off by default: the plan job does not even start for automatic events unless the variable says so", () => {
  const yml = read("../../.github/workflows/update-page-branches.yml");
  const plan = between(yml, "\n  plan:", "\n    runs-on:");
  assert.match(plan, /github\.event_name == 'workflow_dispatch'\s+\|\| vars\.PAGE_BRANCH_AUTO_UPDATE == 'on' \|\| vars\.PAGE_BRANCH_AUTO_UPDATE == 'dry-run'/);
  assert.match(plan, /github\.actor != 'github-actions\[bot\]'/); // its own pushes never start it
  // Any event other than a manual run is automatic, including ones the workflow does not listen to.
  for (const event of ["push", "pull_request_target", "pull_request"]) assert.equal(R.resolveMode({ event, variable: undefined }).mode, "off");
  assert.equal(R.resolveMode({ event: "workflow_dispatch", variable: undefined, dryRunInput: "false" }).mode, "dry-run");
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

test("the merge commit message never skips the PR checks", () => {
  for (const marker of ["[skip ci]", "[ci skip]", "[no ci]", "[skip actions]", "[actions skip]", "[SKIP CI]", "x\nskip-checks: true\n", "skip-checks:true"]) {
    assert.ok(R.skipsChecks(marker), JSON.stringify(marker));
  }
  assert.ok(!R.skipsChecks("Merge main (b2d901ad) into content/x: keep both pages' entries"));
  const msg = R.mergeCommitMessage({ ref: "content/portable-farm-stay-room", main: "b2d901ad0a20c9a2", conflicted: R.RESOLVABLE_FILES });
  assert.ok(!R.skipsChecks(msg));
  assert.match(msg, /^Merge main \(b2d901ad\) into content\/portable-farm-stay-room: keep both pages' entries\n\n/);
  assert.equal(msg, R.mergeCommitMessage({ ref: "content/portable-farm-stay-room", main: "b2d901ad0a20c9a2", conflicted: R.RESOLVABLE_FILES })); // deterministic
  assert.throws(() => R.mergeCommitMessage({ ref: "content/x", main: "b", conflicted: ["[skip ci]"] }), /skip the PR checks/);
  assert.doesNotMatch(read("./update-page-branches.mjs"), /\[skip ci\]|\[ci skip\]|--no-verify/);
});

test("every verify step the publish job checks exists in the workflow, under the same id and name", () => {
  const verify = between(read("../../.github/workflows/update-page-branches.yml"), "\n  verify:", "\n  report:");
  assert.equal(new Set(R.VERIFY_STEPS.map((s) => s.id)).size, R.VERIFY_STEPS.length);
  for (const s of R.VERIFY_STEPS) assert.match(verify, new RegExp(`\\n      - name: ${s.name}\\n        id: ${s.id}\\n`), s.name);
  assert.match(verify, /\n    name: "verify #\$\{\{ matrix\.pr\.number \}\}"\n/);
  assert.equal(R.verifyJobName(495), "verify #495");
  assert.match(verify, /STEPS_JSON: \$\{\{ toJSON\(steps\) \}\}/);
});

const step = (name, conclusion = "success") => ({ name, status: "completed", conclusion });
const goodJob = (n) => ({ name: `verify #${n}`, status: "completed", conclusion: "success", steps: [step("Set up job"), ...R.VERIFY_STEPS.map((s) => step(s.name)), step("Record the result")] });

test("publish trusts a verification only if GitHub's own record of the verify job agrees, step by step", () => {
  assert.deepEqual(R.checkVerifyJob([goodJob(495), goodJob(496)], 495), []);
  assert.match(R.checkVerifyJob([goodJob(496)], 495).join(), /no "verify #495" job/);
  assert.match(R.checkVerifyJob([{ ...goodJob(495), status: "in_progress" }], 495).join(), /in_progress, not completed/);
  for (const s of R.VERIFY_STEPS) {
    const job = goodJob(495);
    job.steps = job.steps.map((x) => (x.name === s.name ? step(s.name, "failure") : x));
    assert.match(R.checkVerifyJob([job], 495).join(), new RegExp(`${s.what.replace(/[()]/g, ".")} ended "failure"`), s.name);
    job.steps = job.steps.map((x) => (x.name === s.name ? step(s.name, "skipped") : x));
    assert.match(R.checkVerifyJob([job], 495).join(), /ended "skipped"/, s.name);
    job.steps = job.steps.filter((x) => x.name !== s.name);
    assert.match(R.checkVerifyJob([job], 495).join(), /has no step/, s.name);
  }
});

test("the published commit must be exactly the verified one: same id, same files, parents = branch head then main", () => {
  const want = { sha: "c".repeat(40), tree: "t".repeat(40), head: "h".repeat(40), main: "m".repeat(40) };
  const commit = (o = {}) => ({ sha: want.sha, tree: { sha: want.tree }, parents: [{ sha: want.head }, { sha: want.main }], ...o });
  assert.deepEqual(R.checkPublishedCommit(commit(), want), []);
  assert.match(R.checkPublishedCommit(commit({ sha: "d".repeat(40) }), want).join(), /returned commit/);
  assert.match(R.checkPublishedCommit(commit({ tree: { sha: "u".repeat(40) } }), want).join(), /not the verified tree/);
  assert.match(R.checkPublishedCommit(commit({ parents: [{ sha: want.main }, { sha: want.head }] }), want).join(), /parents/);
  assert.match(R.checkPublishedCommit(commit({ parents: [{ sha: want.head }] }), want).join(), /parents/);
  assert.equal(R.checkPublishedCommit(undefined, want).length, 3);
});

test("the PR checks count only when they ran on the pushed commit itself", () => {
  const sha = "c".repeat(40);
  const run = (o = {}) => ({ id: 1, head_sha: sha, status: "completed", conclusion: "success", ...o });
  const jobs = (conclusion = "success", over = {}) => R.REQUIRED_CHECKS.map((name) => ({ name, head_sha: sha, status: "completed", conclusion: over[name] ?? conclusion }));
  assert.equal(R.checksState(undefined, [], sha).state, "not-started");
  assert.equal(R.checksState(run({ head_sha: "e".repeat(40) }), jobs(), sha).state, "not-started"); // a run for another commit
  assert.equal(R.checksState(run({ status: "in_progress" }), jobs(), sha).state, "running");
  assert.deepEqual(R.checksState(run(), jobs(), sha), { state: "passed", detail: "lint: success, typecheck: success, test: success, build: success" });
  assert.deepEqual(R.checksState(run(), jobs("success", { build: "failure" }), sha), { state: "failed", detail: "build: failure" });
  const otherCommit = jobs().map((j) => (j.name === "test" ? { ...j, head_sha: "e".repeat(40) } : j));
  assert.deepEqual(R.checksState(run(), otherCommit, sha), { state: "failed", detail: "test: missing" });
});

test("the updater never merges, approves, force-pushes, pushes to main, or writes a status or check run", () => {
  const src = read("./update-page-branches.mjs");
  const pushes = src.match(/tryGit\("push"[^)]*\)/g) ?? [];
  assert.deepEqual(pushes, ['tryGit("push", "--quiet", "origin", `${commit}:refs/heads/${c.ref}`)']);
  // (checkout --force only discards local files in the disposable checkout; no push option forces anything)
  assert.doesNotMatch(src, /--force-with-lease|--force-if-includes|--mirror|"-f"|\+refs\/heads\/\$\{c\.ref\}|\+\$\{commit\}|--no-verify|git\(\s*"push"|"push",\s*"--force/);
  assert.doesNotMatch(src, /\/merge["`]|\/reviews|\/approve|merge_method|"PUT"|"DELETE"/);
  assert.doesNotMatch(src, /\/statuses\/|check-runs|check-suites|\/protection|\/rulesets|\/rules\/|bypass_|\/bypass/);
  // Every write the script can make, and nothing else.
  const writes = (src.match(/api\("(POST|PATCH)", `[^`]+`/g) ?? []).sort();
  assert.deepEqual(writes, [
    'api("PATCH", `/repos/${REPO}/issues/comments/${mine.id}`',
    'api("POST", `/repos/${REPO}/actions/workflows/${CHECKS_WORKFLOW}/dispatches`',
    'api("POST", `/repos/${REPO}/issues/${number}/comments`',
  ]);
  // Outside a live publish (plan, dry run) any non-GET request is refused in api() itself.
  assert.match(src, /if \(method !== "GET" && !\(COMMAND === "publish" && env\.MODE === "live"\)\) throw/);
});

test("publish order: GitHub's verify record, the same commit rebuilt, recheck, push, confirm, then start and follow the checks", () => {
  const body = between(read("./update-page-branches.mjs"), "async function publish()", "// ------------------------------------------------------------------------------------------------ main");
  const at = (s) => {
    const i = body.indexOf(s);
    assert.ok(i >= 0, s);
    return i;
  };
  const order = [
    "R.checkVerifyJob(verifyJobs, c.number)",
    "if (commit !== c.commit || commit !== v.commit)",
    "await recheck(c)",
    'tryGit("push"',
    "await confirmPublished(c, commit)",
    "/dispatches`",
    "await followChecks(pushed)",
    "await upsertComment(",
  ].map(at);
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.match(body, /if \(live && candidates\.length && !verifyJobs\) throw/); // live never skips GitHub's record
  const recheck = between(read("./update-page-branches.mjs"), "async function recheck(c)", "async function confirmPublished");
  for (const s of ["R.skipReason(pr)", "pr.head?.sha !== c.head", "/git/ref/heads/${R.BASE_BRANCH}", "mainNow !== c.main", "remoteSha(c.ref)", "branchNow !== c.head"]) assert.ok(recheck.includes(s), s);
});

test("the workflow asks for no permission by default and writes only in publish", () => {
  const yml = read("../../.github/workflows/update-page-branches.yml");
  assert.match(yml, /\npermissions: \{\}\n/);
  assert.equal((yml.match(/contents: write/g) ?? []).length, 1);
  assert.equal((yml.match(/pull-requests: write/g) ?? []).length, 1);
  assert.equal((yml.match(/actions: write/g) ?? []).length, 1);
  assert.doesNotMatch(yml, /checks: write|statuses: write|administration|write-all|id-token/);
  const publish = yml.slice(yml.indexOf("\n  publish:"));
  assert.match(publish, /contents: write/);
  assert.match(publish, /needs\.plan\.outputs\.mode == 'live'/);
  assert.equal((yml.match(/secrets\.[A-Z_]+/g) ?? []).filter((s) => s !== "secrets.GITHUB_TOKEN").length, 0);
  const report = between(yml, "\n  report:", "\n  publish:");
  assert.doesNotMatch(report, /: write/);
  assert.match(report, /MODE: dry-run/);
  assert.match(yml, /concurrency:\n  group: update-page-branches\n  cancel-in-progress: false/);
  assert.match(yml, /dry_run:[\s\S]*?default: true/);
});

test("triggers: only a push to main and the manual \"Run workflow\"; no PR-event trigger of any kind", () => {
  const yml = read("../../.github/workflows/update-page-branches.yml");
  const on = between(yml, "\non:\n", "\n\n");
  const triggers = [...on.matchAll(/^  ([a-z_]+):/gm)].map((m) => m[1]);
  assert.deepEqual(triggers, ["push", "workflow_dispatch"]);
  assert.match(on, /\n  push:\n    branches: \[main\]\n/);
  const code = yml.split("\n").filter((line) => !line.trimStart().startsWith("#")).join("\n");
  assert.doesNotMatch(code, /pull_request_target|pull_request:|workflow_run|schedule:|repository_dispatch/);
});

test("the verify job, where the PR's code runs, has no token scopes, no secret, no credential and no cache", () => {
  const verify = between(read("../../.github/workflows/update-page-branches.yml"), "\n  verify:", "\n  report:");
  assert.match(verify, /\n    permissions: \{\}\n/);
  assert.doesNotMatch(verify, /secrets\.|github\.token|GITHUB_TOKEN|actions\/checkout|persist-credentials: true|cache:|: write|: read/);
  assert.match(verify, /git remote add origin "https:\/\/github\.com\/\$\{GITHUB_REPOSITORY\}\.git"/); // anonymous, nothing stored
});
