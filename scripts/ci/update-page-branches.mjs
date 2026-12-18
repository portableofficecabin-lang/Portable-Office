#!/usr/bin/env node
/**
 * UPDATE PAGE BRANCHES FROM MAIN: the steps of .github/workflows/update-page-branches.yml.
 *
 * Why: every new product page appends its records at the END of the same catalogue files, so when one
 * page PR merges, every other open page PR shows "This branch has conflicts that must be resolved"
 * although the answer is always "keep both" (scripts/merge-main-append.mjs). This finishes that merge
 * automatically, but only when every safeguard in scripts/ci/page-branch-rules.mjs passes, and only
 * after the merged result has passed the product-integrity check, lint, typecheck, tests and a
 * production build. Anything else gets a "needs one update by hand" comment and nothing is pushed.
 *
 *   plan       (read-only)  which open PRs conflict with main, and may each be updated automatically?
 *                           Writes the candidates and the reports to $GITHUB_OUTPUT.
 *   prepare    (read-only)  copy the tools from main, then recreate one candidate's merge and check it
 *                           is exactly the planned tree (env PR_JSON).
 *   integrity  (read-only)  catalogue snapshots of the merge base, the branch, main and the merged result,
 *                           compared by compareSnapshots() (run after npm ci).
 *   record     (read-only)  write the candidate's verification result for publish (env STEPS_JSON).
 *   publish    live: push each verified merge to its PR branch (fast-forward only), start pr-checks.yml
 *              on it, confirm the checks started, and upsert ONE comment per PR. dry-run: report only.
 *
 * It never merges or approves a PR, never pushes to main, never force-pushes, never pushes a partial
 * merge, and never runs code from a PR branch in a step that holds a write token (publish only runs git
 * and main's copy of these scripts; the PR's code runs only in the read-only verify job).
 *
 * Environment (GitHub Actions sets the first two): GITHUB_TOKEN, GITHUB_REPOSITORY, EVENT_NAME,
 * MODE_VALUE (the PAGE_BRANCH_AUTO_UPDATE variable), DRY_RUN_INPUT, ONLY_PR, MODE, CANDIDATES,
 * REPORTS, RESULTS_DIR, TOOLS_DIR (default $RUNNER_TEMP/page-branch-tools), BASE_REF (default
 * origin/main). Local testing: PRS_JSON=<file> reads the PR list from a file and makes every step
 * offline (no API call, nothing pushed).
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as R from "./page-branch-rules.mjs";

const env = process.env;
const REPO = env.GITHUB_REPOSITORY ?? "";
const TOKEN = env.GITHUB_TOKEN ?? "";
const OFFLINE = Boolean(env.PRS_JSON);
const BASE_REF = env.BASE_REF || "origin/main";
const TOOLS = env.TOOLS_DIR || path.join(env.RUNNER_TEMP || os.tmpdir(), "page-branch-tools");
const WORK = env.RUNNER_TEMP || os.tmpdir();
const CHECKS_WORKFLOW = "pr-checks.yml";
const DETAIL_SERVER = "src/views/ProductDetailServer.tsx";
const COMMERCE = "src/data/productCommerce.ts";
const BOT = ["-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"];
const TOOL_FILES = [
  "scripts/merge-main-append.mjs",
  "scripts/asset-stub-register.mjs",
  "scripts/asset-stub-loader.mjs",
  "scripts/ci/update-page-branches.mjs",
  "scripts/ci/page-branch-rules.mjs",
  "scripts/ci/catalogue-snapshot.mjs",
];

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 << 20, stdio: ["ignore", "pipe", "pipe"] });
const tryGit = (...args) => {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 256 << 20 });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
};
const lines = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const short = (sha) => String(sha).slice(0, 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : fallback);

function setOutput(name, value) {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `${name}<<__EOF__\n${text}\n__EOF__\n`);
  else console.log(`[output] ${name}=${text}`);
}
function summary(markdown) {
  console.log(`\n${markdown}`);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
}
const table = (rows) =>
  ["| PR | Branch | Result | Detail |", "|---|---|---|---|", ...rows.map((r) => `| #${r[0]} | \`${r[1]}\` | ${r[2]} | ${String(r[3] ?? "").replace(/\|/g, "\\|").replace(/\n/g, "<br>")} |`)].join("\n");

async function api(method, route, body) {
  if (OFFLINE) throw new Error(`offline: ${method} ${route}`);
  const res = await fetch(`https://api.github.com${route}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`${method} ${route}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
  return res.status === 204 ? null : res.json();
}
async function pages(route) {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await api("GET", `${route}${route.includes("?") ? "&" : "?"}per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}
const openPullRequests = () => (OFFLINE ? readJson(env.PRS_JSON, []) : pages(`/repos/${REPO}/pulls?state=open&base=${R.BASE_BRANCH}`));
async function botComment(number) {
  if (OFFLINE) return undefined;
  const comments = await pages(`/repos/${REPO}/issues/${number}/comments`);
  return comments.filter((c) => c.user?.login === "github-actions[bot]" && String(c.body ?? "").startsWith(R.MARKER_PREFIX)).pop();
}
async function upsertComment(number, body) {
  const mine = await botComment(number);
  if (mine?.body === body) return "unchanged";
  if (mine) await api("PATCH", `/repos/${REPO}/issues/comments/${mine.id}`, { body });
  else await api("POST", `/repos/${REPO}/issues/${number}/comments`, { body });
  return mine ? "edited" : "posted";
}

function copyTools() {
  for (const rel of TOOL_FILES) {
    fs.mkdirSync(path.dirname(path.join(TOOLS, rel)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, rel), path.join(TOOLS, rel));
  }
}

/** Recreate the merge of main into a branch head in the current checkout, resolved by main's merge tool. */
function recreateMerge(head, main) {
  if (!tryGit("cat-file", "-e", `${head}^{commit}`).ok) return { ok: false, kind: "moved", reasons: ["the branch head is not available (moved or deleted)"] };
  git("checkout", "--quiet", "--force", "--detach", head);
  const merge = tryGit(...BOT, "merge", "--no-commit", "--no-ff", main);
  const conflicted = lines(git("diff", "--name-only", "--diff-filter=U"));
  if (!conflicted.length) {
    tryGit("merge", "--abort");
    return merge.ok ? { ok: false, kind: "no-conflict" } : { ok: false, kind: "error", reasons: [`git merge failed: ${lines(merge.out).pop() ?? ""}`] };
  }
  const tool = spawnSync(process.execPath, [path.join(TOOLS, "scripts/merge-main-append.mjs")], { encoding: "utf8" });
  const unresolved = lines(git("diff", "--name-only", "--diff-filter=U"));
  const manual = lines(tool.stdout ?? "").filter((l) => l.startsWith("MANUAL")).map((l) => l.replace(/^MANUAL\s+/, "").replace(/\s+\(/, " ("));
  const markers = tryGit("grep", "--cached", "-nE", "^(<<<<<<<|>>>>>>>) ", "--", ...conflicted);
  if (tool.status !== 0 || unresolved.length || markers.ok) {
    tryGit("merge", "--abort");
    const reasons = manual.length ? manual : unresolved.length ? unresolved.map((f) => `${f}: not resolved`) : ["conflict markers left in the result"];
    return { ok: false, kind: "needs-person", conflicted, reasons: reasons.map((r) => (/both sides/.test(r) ? r : `${r}: both sides changed the same existing lines`)) };
  }
  return { ok: true, conflicted, tree: git("write-tree").trim() };
}

const commitMessage = (ref, main, conflicted) =>
  [
    `Merge main (${short(main)}) into ${ref}: keep both pages' entries`,
    "",
    "Automatic update by .github/workflows/update-page-branches.yml. main and this branch had both",
    `added catalogue entries at the same places in: ${conflicted.join(", ")}.`,
    "scripts/merge-main-append.mjs kept both, main's first. Before this was pushed, the merged result",
    "passed the product-integrity check, lint, typecheck, tests and a production build.",
  ].join("\n");

// ------------------------------------------------------------------------------------------------ plan
async function plan() {
  const { mode, why } = R.resolveMode({ event: env.EVENT_NAME, variable: env.MODE_VALUE, dryRunInput: env.DRY_RUN_INPUT });
  setOutput("mode", mode);
  const done = (candidates, reports, rows, mainSha) => {
    setOutput("candidates", candidates);
    setOutput("reports", reports);
    setOutput("has_candidates", String(candidates.length > 0));
    summary(`### Update page branches: plan (${mode}${mainSha ? `, main ${short(mainSha)}` : ""})\n\n${why}\n\n${rows.length ? table(rows) : "No open PR to look at."}\n`);
  };
  if (mode === "off") return done([], [], []);

  copyTools();
  if (!OFFLINE) tryGit("fetch", "--quiet", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*");
  const main = git("rev-parse", "--verify", `${BASE_REF}^{commit}`).trim();
  const onlyPr = env.ONLY_PR ? Number(env.ONLY_PR) : 0;
  const candidates = [];
  const reports = [];
  const rows = [];

  for (const pr of await openPullRequests()) {
    const skip = R.skipReason(pr, { onlyPr });
    if (skip) {
      if (!(onlyPr && pr.number !== onlyPr)) rows.push([pr.number, pr.head?.ref ?? "?", "skipped", skip]);
      continue;
    }
    const { ref, sha: head } = pr.head;
    if (!tryGit("cat-file", "-e", `${head}^{commit}`).ok && !OFFLINE) tryGit("fetch", "--quiet", "--no-tags", "origin", `+refs/heads/${ref}:refs/remotes/origin/${ref}`);
    if (!tryGit("cat-file", "-e", `${head}^{commit}`).ok) {
      rows.push([pr.number, ref, "skipped", "branch head not found (moved since the PR list was read)"]);
      continue;
    }
    if (tryGit("merge-base", "--is-ancestor", main, head).ok) {
      rows.push([pr.number, ref, "up to date", ""]);
      continue;
    }
    if (!onlyPr) {
      const state = R.parseState((await botComment(pr.number))?.body);
      if (state && head.startsWith(state.head) && main.startsWith(state.main)) {
        rows.push([pr.number, ref, "already reported", `${state.result} for this branch head and this main`]);
        continue;
      }
    }

    const base = git("merge-base", main, head).trim();
    const trial = recreateMerge(head, main);
    if (trial.ok) tryGit("merge", "--abort");
    if (!trial.ok && trial.kind === "no-conflict") {
      rows.push([pr.number, ref, "no conflict", "GitHub can merge it as it is"]);
      continue;
    }

    const problems = [];
    const changed = lines(git("diff", "--name-status", "--no-renames", base, head)).map((l) => {
      const [status, ...rest] = l.split(/\t/);
      return { status: status[0], path: rest.join("\t") };
    });
    problems.push(...R.checkBranchFiles(changed));
    if (changed.some((c) => c.path === DETAIL_SERVER)) problems.push(...R.checkDetailServerDiff(git("diff", "-U0", base, head, "--", DETAIL_SERVER)));
    if (changed.some((c) => c.path === COMMERCE)) problems.push(...R.checkCommerceDiff(git("show", `${base}:${COMMERCE}`), git("diff", "-U0", base, head, "--", COMMERCE)));
    for (const f of R.unresolvableConflicts(trial.conflicted ?? [])) problems.push(`conflict in ${f}, which is never resolved automatically`);
    if (!trial.ok) problems.push(...(trial.reasons ?? []));
    // The branch itself may not touch .github (checkBranchFiles), so these are main's changes since the branch started.
    const workflows = lines(git("diff", "--name-only", base, main, "--", ".github/workflows"));
    if (workflows.length) problems.push(`merging main would bring in a change to ${workflows.join(", ")}, which GitHub does not let the automatic update push`);

    if (problems.length) {
      reports.push({ number: pr.number, ref, head, main, result: "needs-person", reasons: problems });
      rows.push([pr.number, ref, "needs a person", problems.join("; ")]);
    } else if (candidates.length >= R.MAX_CANDIDATES) {
      rows.push([pr.number, ref, "waits", `more than ${R.MAX_CANDIDATES} PRs to verify: the next run takes it`]);
    } else {
      candidates.push({ number: pr.number, ref, head, main, base, tree: trial.tree, conflicted: trial.conflicted });
      rows.push([pr.number, ref, "to verify", `resolves ${trial.conflicted.length} file(s): ${trial.conflicted.join(", ")}`]);
    }
  }
  git("checkout", "--quiet", "--force", "--detach", START);
  done(candidates, reports, rows, main);
}

// --------------------------------------------------------------------------------------------- prepare
function prepare() {
  const c = JSON.parse(env.PR_JSON);
  copyTools();
  const rec = recreateMerge(c.head, c.main);
  if (!rec.ok) throw new Error(`the merge could not be recreated: ${rec.kind} ${(rec.reasons ?? []).join("; ")}`);
  if (rec.tree !== c.tree) throw new Error(`the recreated merge ${rec.tree} is not the planned tree ${c.tree}`);
  git(...BOT, "commit", "--quiet", "-m", commitMessage(c.ref, c.main, rec.conflicted));
  console.log(`#${c.number}: merged ${short(c.head)} + main ${short(c.main)} -> tree ${short(rec.tree)} (as planned)`);
}

// ------------------------------------------------------------------------------------------- integrity
function snapshot(dir, out) {
  const r = spawnSync(
    process.execPath,
    ["--import", "tsx", "--import", pathToFileURL(path.join(TOOLS, "scripts/asset-stub-register.mjs")).href, path.join(TOOLS, "scripts/ci/catalogue-snapshot.mjs"), out],
    { cwd: dir, encoding: "utf8", maxBuffer: 256 << 20 },
  );
  if (r.status !== 0) throw new Error(`catalogue snapshot failed in ${dir}:\n${(r.stderr ?? "").slice(-2000)}`);
  return JSON.parse(fs.readFileSync(out, "utf8"));
}
function treeAt(rev, name) {
  const dir = path.join(WORK, `catalogue-${name}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const paths = ["src", "app", "tsconfig.json", "package.json"].filter((p) => tryGit("cat-file", "-e", `${rev}:${p}`).ok);
  const tar = path.join(WORK, `catalogue-${name}.tar`);
  git("archive", "--format=tar", "-o", tar, rev, "--", ...paths);
  // Relative names: GNU tar (Git for Windows) would read "C:\..." as a remote host.
  execFileSync("tar", ["-xf", path.basename(tar), "-C", path.basename(dir)], { cwd: WORK });
  fs.rmSync(tar, { force: true });
  fs.symlinkSync(path.join(ROOT, "node_modules"), path.join(dir, "node_modules"), "junction");
  return dir;
}
function integrity() {
  const c = JSON.parse(env.PR_JSON);
  const snaps = {
    base: snapshot(treeAt(c.base, "base"), path.join(WORK, "snap-base.json")),
    ours: snapshot(treeAt(c.head, "branch"), path.join(WORK, "snap-branch.json")),
    theirs: snapshot(treeAt(c.main, "main"), path.join(WORK, "snap-main.json")),
    merged: snapshot(ROOT, path.join(WORK, "snap-merged.json")),
  };
  const problems = R.compareSnapshots(snaps);
  fs.writeFileSync(path.join(WORK, "integrity.json"), JSON.stringify({ problems }));
  const count = (s) => `${s.lists.productIds.length} products, feed ${s.entries["outcome:feed"]?.items ?? "?"} items`;
  console.log(`base: ${count(snaps.base)} | branch: ${count(snaps.ours)} | main: ${count(snaps.theirs)} | merged: ${count(snaps.merged)}`);
  if (problems.length) {
    console.error(`Product integrity: ${problems.length} problem(s)\n- ${problems.join("\n- ")}`);
    process.exitCode = 1;
  } else console.log("Product integrity: OK (every entry of main and of the branch kept, no duplicates, cart/checkout/feed unchanged)");
}

// ---------------------------------------------------------------------------------------------- record
const STEP_NAMES = {
  merge: "recreating the merge",
  install: "npm ci",
  integrity: "the product-integrity check",
  lint: "lint",
  typecheck: "typecheck",
  test: "tests",
  build: "the production build",
};
function record() {
  const c = JSON.parse(env.PR_JSON);
  const steps = JSON.parse(env.STEPS_JSON || "{}");
  const ids = Object.keys(STEP_NAMES);
  const failed = ids.filter((id) => steps[id]?.outcome === "failure").map((id) => STEP_NAMES[id]);
  const notRun = ids.filter((id) => !["success", "failure"].includes(steps[id]?.outcome));
  if (!failed.length && notRun.length) failed.push(`${STEP_NAMES[notRun[0]]} (the verification did not run to the end)`);
  else if (failed.length && notRun.length) failed[failed.length - 1] += " (the checks after it did not run)";
  const integrityProblems = readJson(path.join(WORK, "integrity.json"), { problems: [] }).problems;
  const result = { number: c.number, head: c.head, main: c.main, tree: c.tree, ok: failed.length === 0, failed, integrity: integrityProblems };
  const out = path.join(WORK, "verify-result", `verify-${c.number}.json`);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(result));
  console.log(JSON.stringify(result));
}

// --------------------------------------------------------------------------------------------- publish
const HAND_UPDATE = [
  "To update it by hand, in the branch's worktree:",
  "```",
  "git fetch origin main",
  "git merge --no-commit origin/main",
  "node scripts/merge-main-append.mjs",
  "```",
  "then resolve anything it lists as MANUAL, run the checks, commit the merge and push.",
].join("\n");

function commentBody(kind, d) {
  const marker = R.stateMarker({ head: d.head, main: d.main, result: kind });
  const files = (list) => list.map((f) => `\`${f}\``).join(", ");
  if (kind === "pushed" || kind === "checks-not-started") {
    return [
      marker,
      `**Updated from main automatically.** Main (\`${short(d.main)}\`) and this branch had both added catalogue entries at the same places in ${files(d.conflicted)}. Both were kept, main's first.`,
      "Before anything was pushed, the merged result passed the product-integrity check (no product, SKU, URL slug, price, image or content entry of main or of this branch lost, changed or duplicated; cart, checkout and Merchant feed unchanged), lint, typecheck, tests and a production build.",
      `Pushed \`${short(d.merged)}\`. Nothing else in this branch changed.`,
      kind === "pushed"
        ? "The PR checks have started on the new commit: wait for them to pass before merging."
        : `**The PR checks did not start on the new commit.** Start them from Actions → PR checks → Run workflow, branch \`${d.ref}\`, and wait for them to pass before merging.`,
    ].join("\n\n");
  }
  const intro =
    kind === "verify-failed"
      ? `**This branch needs one update by hand.** The automatic merge with main (\`${short(d.main)}\`) was not pushed: it did not pass ${d.failed.join(", ")}.`
      : `**This branch needs one update by hand.** It conflicts with main (\`${short(d.main)}\`), and the automatic update stopped because:`;
  const reasons = (d.reasons ?? []).slice(0, 12).map((r) => `- ${r}`);
  if ((d.reasons ?? []).length > 12) reasons.push(`- … and ${d.reasons.length - 12} more (see the workflow run)`);
  return [marker, intro, reasons.join("\n"), "Nothing was pushed.", HAND_UPDATE].filter(Boolean).join("\n\n");
}

async function checksStarted(sha, deadline) {
  while (Date.now() < deadline) {
    try {
      const { check_runs: runs = [] } = await api("GET", `/repos/${REPO}/commits/${sha}/check-runs?per_page=100`);
      if (R.REQUIRED_CHECKS.every((name) => runs.some((r) => r.name === name))) return true;
    } catch (e) {
      console.warn(String(e.message ?? e));
    }
    await sleep(Math.min(15_000, Math.max(1_000, deadline - Date.now())));
  }
  return false;
}

async function publish() {
  const live = env.MODE === "live" && !OFFLINE;
  const candidates = JSON.parse(env.CANDIDATES || "[]");
  const reports = JSON.parse(env.REPORTS || "[]");
  const results = {};
  const dir = env.RESULTS_DIR || path.join(WORK, "verify-result");
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const r = readJson(path.join(dir, f));
    results[r.number] = r;
  }
  copyTools();
  if (!OFFLINE) tryGit("fetch", "--quiet", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*");
  const rows = [];
  const comments = []; // [number, kind, details]
  const pushed = [];

  for (const r of reports) {
    rows.push([r.number, r.ref, "needs a person", r.reasons.join("; ")]);
    comments.push([r.number, "needs-person", r]);
  }
  for (const c of candidates) {
    const v = results[c.number];
    if (!v || !v.ok) {
      const failed = v?.failed?.length ? v.failed : ["verification (no result was recorded)"];
      const d = { ...c, failed, reasons: v?.integrity ?? [] };
      rows.push([c.number, c.ref, "verification failed", `${failed.join(", ")}${d.reasons.length ? `: ${d.reasons.join("; ")}` : ""}`]);
      comments.push([c.number, "verify-failed", d]);
      continue;
    }
    if (v.head !== c.head || v.main !== c.main || v.tree !== c.tree) {
      rows.push([c.number, c.ref, "error", "the verification result does not match the plan; nothing pushed"]);
      continue;
    }
    if (live) {
      const pr = await api("GET", `/repos/${REPO}/pulls/${c.number}`);
      const skip = R.skipReason(pr);
      if (pr.state !== "open" || pr.head.sha !== c.head || skip) {
        rows.push([c.number, c.ref, "skipped", `the PR changed since it was verified (${skip ?? (pr.state !== "open" ? pr.state : "new commits")}); the next run looks again`]);
        continue;
      }
    }
    const rec = recreateMerge(c.head, c.main);
    if (!rec.ok || rec.tree !== c.tree) {
      if (rec.ok) tryGit("merge", "--abort");
      rows.push([c.number, c.ref, "error", "the merge recreated here is not the verified one; nothing pushed"]);
      continue;
    }
    git(...BOT, "commit", "--quiet", "-m", commitMessage(c.ref, c.main, rec.conflicted));
    const merged = git("rev-parse", "HEAD").trim();
    if (!live) {
      rows.push([c.number, c.ref, "would push", `${short(merged)} (tree ${short(rec.tree)}, verified)`]);
      continue;
    }
    const push = tryGit("push", "--quiet", "origin", `${merged}:refs/heads/${c.ref}`);
    if (!push.ok) {
      const moved = /non-fast-forward|fetch first|rejected|stale/i.test(push.out);
      rows.push([c.number, c.ref, moved ? "skipped" : "error", moved ? "the branch moved while it was being updated; the next run looks again" : `git push failed: ${lines(push.out).pop() ?? ""}`]);
      continue;
    }
    await api("POST", `/repos/${REPO}/actions/workflows/${CHECKS_WORKFLOW}/dispatches`, { ref: c.ref });
    pushed.push({ ...c, merged });
  }

  const deadline = Date.now() + Number(env.CHECKS_WAIT_SECONDS || 360) * 1000; // how long to wait for the checks to appear
  for (const p of pushed) {
    const started = await checksStarted(p.merged, deadline);
    rows.push([p.number, p.ref, started ? "pushed, checks started" : "pushed, CHECKS DID NOT START", `${short(p.merged)}: ${p.conflicted.join(", ")}`]);
    comments.push([p.number, started ? "pushed" : "checks-not-started", p]);
  }

  let failures = 0;
  if (live) {
    for (const [number, kind, d] of comments) {
      try {
        const how = await upsertComment(number, commentBody(kind, d));
        for (const row of rows) if (row[0] === number) row[2] += ` (comment ${how})`;
      } catch (e) {
        failures++;
        rows.push([number, d.ref, "comment failed", String(e.message ?? e).split("\n")[0]]);
      }
    }
  } else {
    for (const [number, kind, d] of comments) console.log(`\n--- comment #${number} would get ---\n${commentBody(kind, { merged: "0000000000", ...d })}`);
  }
  git("checkout", "--quiet", "--force", "--detach", START);
  summary(`### Update page branches: ${live ? "LIVE" : "dry run, nothing pushed or posted"}\n\n${rows.length ? table(rows) : "Nothing to do."}\n`);
  if (failures || rows.some((r) => r[2] === "error" || r[2].includes("DID NOT START"))) process.exitCode = 1;
}

// ------------------------------------------------------------------------------------------------ main
const ROOT = git("rev-parse", "--show-toplevel").trim();
process.chdir(ROOT);
const START = git("rev-parse", "HEAD").trim(); // plan and publish return here when done
const command = process.argv[2];
const needsApi = command === "plan" || (command === "publish" && env.MODE === "live");
if (!OFFLINE && needsApi && (!REPO || !TOKEN)) {
  console.error("GITHUB_REPOSITORY and GITHUB_TOKEN are required (or PRS_JSON for an offline run).");
  process.exit(2);
}
if (["plan", "prepare", "publish"].includes(command) && lines(git("status", "--porcelain", "--untracked-files=no")).length) {
  console.error("The checkout has uncommitted changes: run this in a clean, disposable checkout.");
  process.exit(2);
}
const commands = { plan, prepare, integrity, record, publish };
if (!commands[command]) {
  console.error(`usage: ${path.basename(fileURLToPath(import.meta.url))} ${Object.keys(commands).join(" | ")}`);
  process.exit(2);
}
await commands[command]();
