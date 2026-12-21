/**
 * PAGE-BRANCH AUTO-UPDATE RULES: every decision .github/workflows/update-page-branches.yml makes about
 * whether an open PR may be updated from main automatically, as pure functions (no git, no network).
 * scripts/ci/page-branch-rules.test.mjs tests each rule; the workflow runs those tests before it acts.
 *
 * The automation only ever finishes ONE kind of merge: main and a product-page branch both added
 * catalogue entries at the same place. Everything else stops with a "needs one update by hand" report:
 *   1. only PRs labelled auto-update-approved (APPROVAL_LABEL) from branches named content/...
 *      (APPROVED_BRANCH_PREFIXES), not drafts, not forks; the no-auto-update label (OPT_OUT_LABEL)
 *      overrides every other setting, including a manual run for that PR;
 *   2. the branch may change only product-content files (CONTENT_FILES, CONTENT_PATTERNS, new src/data
 *      modules), never a path that looks like cart, checkout, payment, GST, shipping, Merchant feed,
 *      database, authentication, admin or security code (PROTECTED_PATTERNS), never delete a file; in
 *      productCommerce.ts only the PRODUCT_COMMERCE records, in ProductDetailServer.tsx only a page's
 *      import, comment and render lines;
 *   3. conflicts may be resolved only in RESOLVABLE_FILES; in portableCabinRange.ts only when the branch
 *      did nothing there but add GROUP_BY_ID lines (checkRangeDiff);
 *   4. compareSnapshots(): the merged catalogue keeps every entry of main and of the branch exactly,
 *      nothing changed on both sides, no new duplicate id / SKU / slug, the branch leaves every
 *      existing product's SKU, slug, price and images and the cart / checkout / Merchant feed outcome
 *      exactly as they were;
 *   5. the merge commit is built deterministically (mergeCommitMessage, MERGE_IDENTITY, a timestamp fixed
 *      by plan), so plan, verify and publish must each arrive at the SAME commit id, and the commit that
 *      is pushed is byte-for-byte the one that passed verification (checkPublishedCommit afterwards);
 *   6. publish trusts the verify job's result only if GitHub's own record of that job agrees
 *      (checkVerifyJob), and reports the PR checks of the pushed commit (checksState).
 */

export const BASE_BRANCH = "main";
export const APPROVED_BRANCH_PREFIXES = Object.freeze(["content/"]);
/** The owner's per-PR approval: without this label a PR is never touched. */
export const APPROVAL_LABEL = "auto-update-approved";
/** Wins over everything else, the switch, the approval label and a manual run for that PR included. */
export const OPT_OUT_LABEL = "no-auto-update";
/** Repository variable (Settings → Secrets and variables → Actions → Variables): off | dry-run | on. */
export const MODE_VARIABLE = "PAGE_BRANCH_AUTO_UPDATE";
/** The pr-checks.yml jobs that must start on an updated branch. */
export const REQUIRED_CHECKS = Object.freeze(["lint", "typecheck", "test", "build"]);
/** At most this many PRs are verified per run; the rest wait for the next run. */
export const MAX_CANDIDATES = 6;
/**
 * The order plan looks at open PRs: oldest (lowest number) first. GitHub lists the newest first, and with
 * that order a busy day of merges left the oldest PRs (#502, #518) "waiting" run after run.
 */
export const oldestFirst = (prs) => [...prs].sort((a, b) => a.number - b.number);
export const MARKER_PREFIX = "<!-- auto-update-from-main";

/** The only files whose conflicts may be resolved automatically. */
export const RESOLVABLE_FILES = Object.freeze([
  "src/data/products.ts",
  "src/data/productCommerce.ts",
  "src/data/productSEO.ts",
  "src/data/productImages.ts",
  "src/data/productImageCaptions.ts",
  "src/data/productImageDisclosure.ts",
  "src/data/productApplications.ts",
  "src/data/quoteOnlyPackagePrices.ts",
  "src/data/quoteOnlyPriceOptions.ts",
  "src/data/quoteOnlyLayoutPrices.ts",
  "src/data/categoryLandings.ts",
  "src/views/ProductDetailServer.tsx",
  // Range-page group of a product (Shops, Worker Accommodation, ...): only when checkRangeDiff() passes.
  "src/data/portableCabinRange.ts",
]);

/** Existing files a product-content branch may change (the resolvable ones plus per-page size data). */
export const CONTENT_FILES = Object.freeze([
  ...RESOLVABLE_FILES,
  "src/data/workmenAccommodationSizes.ts",
  "src/data/workmenSizeSelector.ts",
  "src/data/workmenDiningHall.ts",
  "src/data/standaloneSleepingCabinSizes.ts",
  "src/data/productEnquirySizes.ts",
  "src/data/productInclusions.ts",
]);

/** Product images a content branch may add or change (images hold no code, so the protected words do not apply). */
export const IMAGE_PATTERNS = Object.freeze([
  /^public\/images\/[^\0]+\.(webp|png|jpe?g|avif)$/i,
  /^src\/assets\/products\/[^/]+\.(webp|png|jpe?g|avif)$/i,
]);
/** Code a content branch may add or change: a page's content component and its tests. */
export const CONTENT_PATTERNS = Object.freeze([
  /^src\/components\/products\/[A-Za-z0-9]+\.tsx$/,
  /^src\/data\/[A-Za-z0-9]+\.test\.ts$/,
]);
/** A NEW module under src/data is content too (a page's own data file). */
const NEW_DATA_MODULE = /^src\/data\/[A-Za-z0-9]+\.ts$/;

/** Never automatic, wherever the path is. A false match only means "a person updates this one". */
export const PROTECTED_PATTERNS = Object.freeze([
  { re: /cart|checkout|razorpay|payment|gst|tax|shipping|transport|delivery|merchant|feed|order|invoice|refund/i, what: "cart, checkout, payment, GST, shipping or Merchant feed code" },
  { re: /supabase|database|migration|\.sql$/i, what: "database code" },
  { re: /auth|login|otp|password|admin|security|webhook|secret|(^|\/)\.env|middleware/i, what: "authentication, admin or security code" },
]);

/** Lines a page may add to ProductDetailServer.tsx: its import, a one-line JSX comment, its render line. */
export const DETAIL_SERVER_LINES = Object.freeze([
  /^import \{ [A-Z][A-Za-z0-9]*Content \} from "@\/components\/products\/[A-Z][A-Za-z0-9]*Content";$/,
  /^\s*\{\/\*[^*]*\*\/\}$/,
  /^\s*\{(?:cs === "[a-z0-9-]+" && )?slug === "[a-z0-9-]+" && <div className="[a-z0-9 -]+"><[A-Z][A-Za-z0-9]*Content \/><\/div>\}$/,
  /^\s*$/,
]);

/** A line a page may add to GROUP_BY_ID in portableCabinRange.ts: `"<catalogue id>": "<group id>",` and an optional comment. */
export const RANGE_GROUP_LINE = /^ {2}"\d+": "[a-z]+(?:-[a-z]+)*",(?: \/\/ .*)?$/;

const stripCr = (s) => s.replace(/\r$/, "");

const labelNames = (pr) => (pr.labels ?? []).map((l) => (typeof l === "string" ? l : l?.name));

/**
 * Why a PR is not considered at all, or null. Checked at plan, again immediately before a push, and
 * again before a comment, so a label added or removed meanwhile still counts.
 */
export function skipReason(pr, { onlyPr = 0 } = {}) {
  // First, before anything else: the opt-out label overrides every other setting.
  if (labelNames(pr).includes(OPT_OUT_LABEL)) return `labelled ${OPT_OUT_LABEL} (overrides every other setting)`;
  if (onlyPr && pr.number !== onlyPr) return "not the requested PR";
  if (pr.state && pr.state !== "open") return `the PR is ${pr.state}`;
  if (pr.base?.ref !== BASE_BRANCH) return `targets ${pr.base?.ref}, not ${BASE_BRANCH}`;
  if (!pr.head?.repo || pr.head.repo.full_name !== pr.base?.repo?.full_name) return "branch is in a fork";
  if (pr.head.ref === BASE_BRANCH) return `head is ${BASE_BRANCH} itself`;
  if (!APPROVED_BRANCH_PREFIXES.some((p) => pr.head.ref.startsWith(p))) return `not a product-content branch (${APPROVED_BRANCH_PREFIXES.join(", ")})`;
  if (pr.draft) return "draft";
  if (!labelNames(pr).includes(APPROVAL_LABEL)) return `not labelled ${APPROVAL_LABEL}`;
  return null;
}

/** What a path is protected as, or null. */
export function protectedAs(path) {
  return PROTECTED_PATTERNS.find((p) => p.re.test(path))?.what ?? null;
}

/**
 * The branch's own changes (git diff --name-status --no-renames <merge base> <branch>), as
 * [{ status: "A" | "M" | "D" | ..., path }]. Returns the problems; empty = a product-content branch.
 */
export function checkBranchFiles(rows) {
  const problems = [];
  for (const { status, path } of rows) {
    const image = IMAGE_PATTERNS.some((re) => re.test(path));
    const prot = image ? null : protectedAs(path);
    if (prot) problems.push(`changes ${path}, which is ${prot}`);
    else if (status !== "A" && status !== "M") problems.push(`${status === "D" ? "deletes" : `changes (${status})`} ${path}`);
    else if (!(image || CONTENT_FILES.includes(path) || CONTENT_PATTERNS.some((re) => re.test(path)) || (status === "A" && NEW_DATA_MODULE.test(path)))) {
      problems.push(`changes ${path}, which is not a product-content file`);
    }
  }
  return problems;
}

/** Conflicted files outside RESOLVABLE_FILES. */
export function unresolvableConflicts(conflicted) {
  return conflicted.filter((f) => !RESOLVABLE_FILES.includes(f));
}

/** The branch's diff of ProductDetailServer.tsx (git diff -U0): only a page's import, comment and render lines may be added. */
export function checkDetailServerDiff(diffText) {
  const problems = [];
  for (const raw of diffText.split("\n")) {
    const line = stripCr(raw);
    if (line.startsWith("+++") || line.startsWith("---")) continue;
    if (line.startsWith("-")) problems.push(`ProductDetailServer.tsx: removes or edits an existing line (${line.slice(1, 90).trim()})`);
    else if (line.startsWith("+") && !DETAIL_SERVER_LINES.some((re) => re.test(line.slice(1)))) {
      problems.push(`ProductDetailServer.tsx: adds a line that is not a page's import, comment or render line (${line.slice(1, 90).trim()})`);
    }
  }
  return problems;
}

/** Parse `git diff -U0` hunk headers into { os, on, ns, nn }. */
export function parseHunks(diffText) {
  const out = [];
  for (const line of diffText.split("\n")) {
    const m = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    if (m) out.push({ os: +m[1], on: m[2] === undefined ? 1 : +m[2], ns: +m[3], nn: m[4] === undefined ? 1 : +m[4] });
  }
  return out;
}

/**
 * productCommerce.ts holds isPurchasable(), feedEligible() and the other commerce rules. A branch may
 * only add or change records INSIDE the PRODUCT_COMMERCE array. baseText = the file at the merge base,
 * diffText = git diff -U0 <merge base> <branch> -- the file.
 */
export function checkCommerceDiff(baseText, diffText) {
  const lines = baseText.split("\n").map(stripCr);
  const start = lines.findIndex((l) => l.startsWith("export const PRODUCT_COMMERCE")) + 1; // 1-based line of the opening
  const endIdx = start > 0 ? lines.findIndex((l, i) => i >= start && l === "];") : -1;
  if (start === 0 || endIdx < 0) return ["productCommerce.ts: the PRODUCT_COMMERCE array was not found at the merge base"];
  const end = endIdx + 1; // 1-based line of the closing "];"
  const problems = [];
  for (const h of parseHunks(diffText)) {
    const inside = h.on === 0 ? h.os >= start && h.os < end : h.os > start && h.os + h.on - 1 < end;
    if (!inside) problems.push(`productCommerce.ts: changes line ${h.os}, outside the PRODUCT_COMMERCE records (commerce rules are never updated automatically)`);
  }
  return problems;
}

/**
 * portableCabinRange.ts puts each range-page card in its group (Shops, Worker Accommodation, ...). A page
 * in a non-default group adds one line to GROUP_BY_ID, so two such pages, or a page and a main change next
 * to its line, conflict there. Called only when that file conflicts: it is resolved automatically only if
 * the branch did nothing in it but add GROUP_BY_ID lines (RANGE_GROUP_LINE): no removed or edited line,
 * nothing outside that object. baseText = the file at the merge base, diffText = git diff -U0 <merge base>
 * <branch> -- the file.
 */
export function checkRangeDiff(baseText, diffText) {
  const lines = baseText.split("\n").map(stripCr);
  const start = lines.findIndex((l) => /^const GROUP_BY_ID\b.*= \{$/.test(l)) + 1; // 1-based line of the opening
  const endIdx = start > 0 ? lines.findIndex((l, i) => i >= start && l === "};") : -1;
  if (start === 0 || endIdx < 0) return ["portableCabinRange.ts: the GROUP_BY_ID object was not found at the merge base"];
  const end = endIdx + 1; // 1-based line of the closing "};"
  const problems = [];
  for (const h of parseHunks(diffText)) {
    if (h.on !== 0) problems.push(`portableCabinRange.ts: removes or edits line ${h.os} (only new GROUP_BY_ID lines are resolved automatically)`);
    else if (h.os < start || h.os >= end) problems.push(`portableCabinRange.ts: adds lines after line ${h.os}, outside GROUP_BY_ID`);
  }
  for (const raw of diffText.split("\n")) {
    const line = stripCr(raw);
    if (line.startsWith("+") && !line.startsWith("+++") && !RANGE_GROUP_LINE.test(line.slice(1))) {
      problems.push(`portableCabinRange.ts: adds a line that is not a GROUP_BY_ID entry (${line.slice(1, 90).trim()})`);
    }
  }
  return problems;
}

const enc = (v) => (v === undefined ? undefined : JSON.stringify(v));
const dupsOf = (list = []) => [...new Set(list.filter((x, i) => list.indexOf(x) !== i))];
const IDENTITY_FIELDS = ["sku", "slug", "price", "priceLabel", "images"];
const COMMERCE_PRICE_FIELDS = ["sku", "basePrice", "compareAtBasePrice", "priceConfirmed", "kind", "inStock", "priceBasis"];
const pick = (o, keys) => (o ? Object.fromEntries(keys.map((k) => [k, o[k]])) : undefined);

/** An existing product's id-level identity: SKU, slug, price, images, commerce price fields, display price. */
function identity(snap, id) {
  const p = snap.entries[`product:${id}`];
  const c = snap.entries[`commerce:${id}`];
  const sku = p?.sku ?? c?.sku;
  return enc({
    product: pick(p, IDENTITY_FIELDS),
    commerce: pick(c, COMMERCE_PRICE_FIELDS),
    images: [id, sku, p?.slug].map((k) => snap.entries[`image:${k}`]),
    quote: snap.entries[`quote:${sku}`],
  });
}

/**
 * The integrity check. base / ours (the PR branch) / theirs (main) / merged are catalogue snapshots
 * (scripts/ci/catalogue-snapshot.mjs). Returns the problems; empty = safe to push.
 */
export function compareSnapshots({ base, ours, theirs, merged }) {
  const problems = [];
  const keys = new Set([base, ours, theirs, merged].flatMap((s) => Object.keys(s.entries)));
  for (const k of [...keys].sort()) {
    const [b, o, t, m] = [base, ours, theirs, merged].map((s) => enc(s.entries[k]));
    let want;
    if (o === b) want = t;
    else if (t === b) want = o;
    else if (o === t) want = o;
    else {
      problems.push(`${k}: ${b === undefined ? "added on both main and this branch, differently (a duplicate entry)" : "changed differently on main and on this branch"}`);
      continue;
    }
    if (m !== want) problems.push(`${k}: the merged result ${m === undefined ? "loses" : want === undefined ? "adds an unexpected" : "changes"} this entry`);
  }
  for (const k of ["outcome:purchasable", "outcome:feedEligible", "outcome:feed"]) {
    if (enc(ours.entries[k]) !== enc(base.entries[k])) problems.push(`${k}: this branch changes what the cart, checkout or Merchant feed sees, which is never updated automatically`);
  }
  for (const id of base.lists.productIds ?? []) {
    if (`product:${id}` in ours.entries && identity(ours, id) !== identity(base, id)) {
      problems.push(`product ${id}: this branch changes its SKU, URL slug, price or images, which is never updated automatically`);
    }
  }
  for (const [list, values] of Object.entries(merged.lists)) {
    const before = new Set(dupsOf(theirs.lists[list]));
    for (const d of dupsOf(values)) if (!before.has(d)) problems.push(`${list}: duplicate ${JSON.stringify(d)} in the merged catalogue`);
  }
  return problems;
}

/**
 * off | dry-run | live, from the trigger, the repository variable and the "Run workflow" dry_run box.
 * Automatic triggers do nothing unless the variable is dry-run or on; a live run always needs "on".
 */
export function resolveMode({ event, variable, dryRunInput }) {
  const v = String(variable ?? "").trim().toLowerCase();
  if (event === "workflow_dispatch") {
    if (String(dryRunInput) !== "false") return { mode: "dry-run", why: "manual run with dry run ticked" };
    if (v === "on") return { mode: "live", why: `manual live run (${MODE_VARIABLE}=on)` };
    return { mode: "dry-run", why: `a live run needs the repository variable ${MODE_VARIABLE}=on (it is ${v ? `"${v}"` : "not set"}), so this run is a dry run` };
  }
  if (v === "on") return { mode: "live", why: `${MODE_VARIABLE}=on` };
  if (v === "dry-run") return { mode: "dry-run", why: `${MODE_VARIABLE}=dry-run` };
  return { mode: "off", why: `${MODE_VARIABLE} is ${v ? `"${v}"` : "not set"}: automatic runs are switched off` };
}

// ------------------------------------------------------------------------------- the merge commit
/** Author and committer of every automatic merge commit (GitHub's own Actions bot identity). */
export const MERGE_IDENTITY = Object.freeze({ name: "github-actions[bot]", email: "41898282+github-actions[bot]@users.noreply.github.com" });

/**
 * Commit-message words that make GitHub skip workflows ("[skip ci]" and its spellings, or a
 * "skip-checks: true" trailer). The automatic commit must never contain one: it must not dodge the
 * PR checks.
 */
export const SKIP_CHECKS_RE = /\[(?:skip ci|ci skip|no ci|skip actions|actions skip)\]|^skip-checks:\s*true\s*$/im;
export const skipsChecks = (message) => SKIP_CHECKS_RE.test(String(message));

const short = (sha) => String(sha).slice(0, 8);

/** The message of the automatic merge commit. Fixed text, so the commit id can be recreated exactly. */
export function mergeCommitMessage({ ref, main, conflicted }) {
  const message = [
    `Merge main (${short(main)}) into ${ref}: keep both pages' entries`,
    "",
    "Automatic update by .github/workflows/update-page-branches.yml. main and this branch had both",
    `added catalogue entries at the same places in: ${conflicted.join(", ")}.`,
    "scripts/merge-main-append.mjs kept both, main's first. This exact commit passed the",
    "product-integrity check, lint, typecheck, tests and a production build before it was pushed.",
    "",
  ].join("\n");
  if (skipsChecks(message)) throw new Error("the merge commit message would skip the PR checks");
  return message;
}

// ---------------------------------------------------------------------------- the verify job
/**
 * The verify job's checks, by step id (steps.<id> in the workflow) and step name (what GitHub's API
 * reports). Every one must have succeeded, both in the job's own record and in GitHub's.
 */
export const VERIFY_STEPS = Object.freeze([
  { id: "fetch", name: "Fetch main and the branches anonymously", what: "fetching the code" },
  { id: "merge", name: "Recreate the planned merge commit", what: "recreating the merge" },
  { id: "install", name: "Install dependencies", what: "npm ci" },
  { id: "integrity", name: "Product integrity", what: "the product-integrity check" },
  { id: "lint", name: "Lint", what: "lint" },
  { id: "typecheck", name: "Typecheck", what: "typecheck" },
  { id: "test", name: "Tests", what: "tests" },
  { id: "build", name: "Production build", what: "the production build" },
]);
export const verifyJobName = (number) => `verify #${number}`;

/**
 * GitHub's record of the verify job for one PR (an entry of GET /actions/runs/{id}/jobs). Returns the
 * problems; empty = every verification step finished with success.
 */
export function checkVerifyJob(jobs, number) {
  const job = (jobs ?? []).filter((j) => j.name === verifyJobName(number)).pop();
  if (!job) return [`GitHub has no "${verifyJobName(number)}" job in this run`];
  if (job.status !== "completed") return [`GitHub says "${job.name}" is ${job.status}, not completed`];
  const problems = [];
  for (const s of VERIFY_STEPS) {
    const step = (job.steps ?? []).find((x) => x.name === s.name);
    if (!step) problems.push(`GitHub has no step "${s.name}" in "${job.name}"`);
    else if (step.conclusion !== "success") problems.push(`GitHub says ${s.what} ended "${step.conclusion ?? step.status}"`);
  }
  return problems;
}

/**
 * The pushed commit as GitHub stores it (GET /git/commits/{sha}) against what was verified. Returns the
 * problems; empty = the branch now holds exactly the verified commit.
 */
export function checkPublishedCommit(commit, { sha, tree, head, main }) {
  const problems = [];
  if (commit?.sha !== sha) problems.push(`GitHub returned commit ${commit?.sha}, not ${sha}`);
  if (commit?.tree?.sha !== tree) problems.push(`the pushed commit's files (tree ${commit?.tree?.sha}) are not the verified tree ${tree}`);
  const parents = (commit?.parents ?? []).map((p) => p.sha);
  if (parents.length !== 2 || parents[0] !== head || parents[1] !== main) problems.push(`the pushed commit's parents (${parents.join(", ")}) are not the branch head ${head} and main ${main}`);
  return problems;
}

/**
 * The PR checks of the pushed commit: run = the pr-checks.yml workflow run started for it (or
 * undefined), jobs = that run's jobs. Returns { state: "not-started" | "running" | "passed" | "failed",
 * detail }. Only a run whose commit IS the pushed commit counts.
 */
export function checksState(run, jobs, sha) {
  if (!run || run.head_sha !== sha) return { state: "not-started", detail: "no PR-checks run for this commit yet" };
  const found = REQUIRED_CHECKS.map((name) => (jobs ?? []).find((j) => j.name === name && j.head_sha === sha));
  const missing = REQUIRED_CHECKS.filter((_, i) => !found[i]);
  if (run.status !== "completed" || found.some((j) => j && j.status !== "completed")) {
    return { state: "running", detail: missing.length ? `waiting for ${missing.join(", ")}` : "running" };
  }
  const bad = REQUIRED_CHECKS.filter((_, i) => found[i]?.conclusion !== "success");
  if (bad.length) return { state: "failed", detail: bad.map((n) => `${n}: ${found[REQUIRED_CHECKS.indexOf(n)]?.conclusion ?? "missing"}`).join(", ") };
  return { state: "passed", detail: REQUIRED_CHECKS.map((n) => `${n}: success`).join(", ") };
}

/** The hidden first line of the bot's PR comment, and its parser (to never repeat a report). */
export const stateMarker = ({ head, main, result }) => `${MARKER_PREFIX} head=${head} main=${main} result=${result} -->`;
export function parseState(body) {
  const m = String(body ?? "").match(/<!-- auto-update-from-main head=([0-9a-f]{7,40}) main=([0-9a-f]{7,40}) result=([a-z-]+) -->/);
  return m ? { head: m[1], main: m[2], result: m[3] } : null;
}
