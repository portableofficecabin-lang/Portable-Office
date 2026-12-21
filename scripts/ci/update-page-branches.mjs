#!/usr/bin/env node
/**
 * UPDATE PAGE BRANCHES FROM MAIN: the steps of .github/workflows/update-page-branches.yml.
 *
 * Why: every new product page appends its records at the END of the same catalogue files, so when one
 * page PR merges, every other open page PR shows "This branch has conflicts that must be resolved"
 * although the answer is always "keep both" (scripts/merge-main-append.mjs). This finishes that merge
 * automatically, but only for PRs the owner labelled auto-update-approved, only when every safeguard in
 * scripts/ci/page-branch-rules.mjs passes, and only after the merged result passed the
 * product-integrity check, lint, typecheck, tests and a production build. Anything else gets a "needs
 * one update by hand" comment and nothing is pushed.
 *
 *   plan       (read-only)  which open PRs conflict with main, and may each be updated automatically?
 *                           Builds each candidate's merge commit (deterministic: fixed identity, fixed
 *                           timestamp) and writes the candidates and the reports to $GITHUB_OUTPUT.
 *   prepare    (verify job, no token scopes)  copy the tools from main, recreate one candidate's merge
 *                           commit, require the SAME commit id as plan, and check it out (env PR_JSON).
 *   integrity  (verify job)  catalogue snapshots of the merge base, the branch, main and the merged result,
 *                           compared by compareSnapshots() (run after npm ci).
 *   record     (verify job)  write the candidate's verification result for publish (env STEPS_JSON).
 *   publish    live: for each verified PR, confirm GitHub's own record of its verify job, rebuild the
 *              merge commit (it must be the verified commit id), recheck the PR, its labels, main and the
 *              branch immediately before pushing, push (fast-forward only), confirm on GitHub that the
 *              branch now holds exactly that commit, start pr-checks.yml, follow those checks ON THAT
 *              COMMIT to the end, and upsert ONE comment per PR. dry-run: the same reads and rechecks,
 *              GET only: nothing is pushed, started or posted.
 *
 * It never merges or approves a PR, never pushes to main, never force-pushes, never pushes a partial
 * merge, never retries a push GitHub refused, never writes a commit status or check run, and never runs
 * code from a PR branch in a job that holds a token with any scope (the PR's code runs only in the verify
 * job, which has none).
 *
 * Environment (GitHub Actions sets the first four): GITHUB_TOKEN, GITHUB_REPOSITORY, GITHUB_RUN_ID,
 * GITHUB_ACTIONS, EVENT_NAME, MODE_VALUE (the PAGE_BRANCH_AUTO_UPDATE variable), DRY_RUN_INPUT, ONLY_PR,
 * MODE, CANDIDATES, REPORTS, RESULTS_DIR, TOOLS_DIR (default $RUNNER_TEMP/page-branch-tools), BASE_REF
 * (default origin/main), CHECKS_START_SECONDS (600), CHECKS_FINISH_SECONDS (2700), POLL_SECONDS (30),
 * PR_HEAD_WAIT_SECONDS (90). Local testing: PRS_JSON=<file> reads the PR list from a file and makes
 * every step offline (no API call, nothing pushed).
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as R from "./page-branch-rules.mjs";

const env = process.env;
const COMMAND = process.argv[2];
const REPO = env.GITHUB_REPOSITORY ?? "";
const TOKEN = env.GITHUB_TOKEN ?? "";
const RUN_ID = env.GITHUB_RUN_ID ?? "";
const OFFLINE = Boolean(env.PRS_JSON);
const BASE_REF = env.BASE_REF || "origin/main";
const TOOLS = env.TOOLS_DIR || path.join(env.RUNNER_TEMP || os.tmpdir(), "page-branch-tools");
const WORK = env.RUNNER_TEMP || os.tmpdir();
const CHECKS_WORKFLOW = "pr-checks.yml";
const DETAIL_SERVER = "src/views/ProductDetailServer.tsx";
const COMMERCE = "src/data/productCommerce.ts";
const RANGE = "src/data/portableCabinRange.ts";
const BOT = ["-c", `user.name=${R.MERGE_IDENTITY.name}`, "-c", `user.email=${R.MERGE_IDENTITY.email}`];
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
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim(), stdout: (r.stdout ?? "").trim() };
};
const lines = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const short = (sha) => String(sha).slice(0, 8);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (file, fallback) => (fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : fallback);
const seconds = (name, fallback) => Number(env[name] || fallback) * 1000;

function setOutput(name, value) {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (env.GITHUB_OUTPUT) fs.appendFileSync(env.GITHUB_OUTPUT, `${name}<<__EOF__\n${text}\n__EOF__\n`);
  else console.log(`[output] ${name}=${text}`);
}
/** The run's summary page, and the same text as one notice annotation (readable through the API later). */
function summary(markdown) {
  console.log(`\n${markdown}`);
  if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${markdown}\n`);
  if (env.GITHUB_ACTIONS === "true") console.log(`::notice title=Update page branches::${markdown.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A")}`);
}
const table = (rows) =>
  ["| PR | Branch | Result | Detail |", "|---|---|---|---|", ...rows.map((r) => `| #${r[0]} | \`${r[1]}\` | ${r[2]} | ${String(r[3] ?? "").replace(/\|/g, "\\|").replace(/\n/g, "<br>")} |`)].join("\n");

async function api(method, route, body) {
  if (OFFLINE) throw new Error(`offline: ${method} ${route}`);
  // Only a live publish ever writes. A plan or a dry run is GET-only, whatever the code below asks for.
  if (method !== "GET" && !(COMMAND === "publish" && env.MODE === "live")) throw new Error(`refused ${method} ${route}: only a live publish may write`);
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
const getPr = (number) => api("GET", `/repos/${REPO}/pulls/${number}`);
async function botComment(number) {
  if (OFFLINE) return undefined;
  const comments = await pages(`/repos/${REPO}/issues/${number}/comments`);
  return comments.filter((c) => c.user?.login === R.MERGE_IDENTITY.name && String(c.body ?? "").startsWith(R.MARKER_PREFIX)).pop();
}
async function upsertComment(number, body) {
  const mine = await botComment(number);
  if (mine?.body === body) return "unchanged";
  if (mine) await api("PATCH", `/repos/${REPO}/issues/comments/${mine.id}`, { body });
  else await api("POST", `/repos/${REPO}/issues/${number}/comments`, { body });
  return mine ? "edited" : "posted";
}
/** The branch's commit on GitHub, asked of git itself (not the API): null = no such branch, undefined = could not ask. */
function remoteSha(ref) {
  const r = tryGit("ls-remote", "origin", `refs/heads/${ref}`);
  if (!r.ok) return undefined;
  return r.stdout.split(/\s+/)[0] || null;
}

function copyTools() {
  for (const rel of TOOL_FILES) {
    fs.mkdirSync(path.dirname(path.join(TOOLS, rel)), { recursive: true });
    fs.copyFileSync(path.join(ROOT, rel), path.join(TOOLS, rel));
  }
}

/** Recreate the merge of main into a branch head, resolved by main's merge tool. Leaves the checkout at the branch head. */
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
  const tree = git("write-tree").trim();
  tryGit("merge", "--abort"); // the tree is stored; mergeCommit() builds the commit from it
  return { ok: true, conflicted, tree };
}

/**
 * The merge commit, built deterministically: same tree, same parents (branch head, then main), same
 * identity, same timestamp (fixed by plan) and same message give the same commit id on every machine.
 * That is how plan, verify and publish prove they hold one and the same commit.
 */
function mergeCommit(c, tree, conflicted) {
  const date = `@${Number(c.stamp)} +0000`;
  const identity = {
    GIT_AUTHOR_NAME: R.MERGE_IDENTITY.name,
    GIT_AUTHOR_EMAIL: R.MERGE_IDENTITY.email,
    GIT_AUTHOR_DATE: date,
    GIT_COMMITTER_NAME: R.MERGE_IDENTITY.name,
    GIT_COMMITTER_EMAIL: R.MERGE_IDENTITY.email,
    GIT_COMMITTER_DATE: date,
  };
  const message = R.mergeCommitMessage({ ref: c.ref, main: c.main, conflicted });
  return execFileSync("git", ["commit-tree", tree, "-p", c.head, "-p", c.main, "-F", "-"], { input: message, encoding: "utf8", env: { ...env, ...identity } }).trim();
}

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
  const stamp = Math.floor(Date.now() / 1000); // the merge commits' timestamp, fixed here for verify and publish
  const candidates = [];
  const reports = [];
  const rows = [];

  for (const pr of R.oldestFirst(await openPullRequests())) {
    const skip = R.skipReason(pr, { onlyPr });
    if (skip) {
      if (!onlyPr || pr.number === onlyPr) rows.push([pr.number, pr.head?.ref ?? "?", "skipped", skip]);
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
    if ((trial.conflicted ?? []).includes(RANGE)) problems.push(...R.checkRangeDiff(git("show", `${base}:${RANGE}`), git("diff", "-U0", base, head, "--", RANGE)));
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
      const c = { number: pr.number, ref, head, main, base, tree: trial.tree, stamp, conflicted: trial.conflicted };
      c.commit = mergeCommit(c, trial.tree, trial.conflicted);
      candidates.push(c);
      rows.push([pr.number, ref, "to verify", `merge commit ${short(c.commit)} resolves ${trial.conflicted.length} file(s): ${trial.conflicted.join(", ")}`]);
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
  const commit = mergeCommit(c, rec.tree, rec.conflicted);
  if (commit !== c.commit) throw new Error(`the recreated merge commit ${commit} is not the planned commit ${c.commit}`);
  git("checkout", "--quiet", "--force", "--detach", commit);
  console.log(`#${c.number}: ${short(c.head)} + main ${short(c.main)} -> commit ${short(commit)}, tree ${short(rec.tree)} (exactly as planned); every check below runs on this commit`);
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
function record() {
  const c = JSON.parse(env.PR_JSON);
  const steps = JSON.parse(env.STEPS_JSON || "{}");
  const failed = R.VERIFY_STEPS.filter((s) => steps[s.id]?.outcome === "failure").map((s) => s.what);
  const notRun = R.VERIFY_STEPS.filter((s) => !["success", "failure"].includes(steps[s.id]?.outcome));
  if (!failed.length && notRun.length) failed.push(`${notRun[0].what} (the verification did not run to the end)`);
  else if (failed.length && notRun.length) failed[failed.length - 1] += " (the checks after it did not run)";
  const commit = tryGit("rev-parse", "HEAD").stdout;
  if (!failed.length && commit !== c.commit) failed.push(`running on the planned commit (the checkout is ${short(commit)}, not ${short(c.commit)})`);
  const integrityProblems = readJson(path.join(WORK, "integrity.json"), { problems: [] }).problems;
  const result = { number: c.number, head: c.head, main: c.main, tree: c.tree, commit, ok: failed.length === 0, failed, integrity: integrityProblems };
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

const PUSHED_KINDS = ["pushed", "checks-running", "checks-failed", "checks-not-started", "push-unconfirmed"];

function commentBody(kind, d) {
  const marker = R.stateMarker({ head: d.head, main: d.main, result: kind });
  const files = (list) => list.map((f) => `\`${f}\``).join(", ");
  if (PUSHED_KINDS.includes(kind)) {
    const status = {
      pushed: `The PR checks (lint, typecheck, test, build) ran on \`${short(d.merged)}\` itself and passed.`,
      "checks-running": `The PR checks started on \`${short(d.merged)}\` itself and were still running when this update finished: wait for them to pass before merging.`,
      "checks-failed": `**The PR checks failed on \`${short(d.merged)}\`** (${d.checks?.detail ?? "see the PR checks"}). Do not merge until they pass.`,
      "checks-not-started": `**The PR checks did not start on \`${short(d.merged)}\`.** Start them from Actions → PR checks → Run workflow, branch \`${d.ref}\`, and wait for them to pass before merging.`,
      "push-unconfirmed": `**GitHub could not confirm the pushed commit:** ${(d.confirm ?? []).join("; ")}. Check this branch before merging.`,
    }[kind];
    return [
      marker,
      `**Updated from main automatically.** Main (\`${short(d.main)}\`) and this branch had both added catalogue entries at the same places in ${files(d.conflicted)}. Both were kept, main's first.`,
      "Before anything was pushed, this exact commit passed the product-integrity check (no product, SKU, URL slug, price, image or content entry of main or of this branch lost, changed or duplicated; cart, checkout and Merchant feed unchanged), lint, typecheck, tests and a production build.",
      `Pushed \`${short(d.merged)}\` (a fast-forward of \`${short(d.head)}\`; nothing else in this branch changed).${kind === "push-unconfirmed" ? "" : " GitHub confirms the branch now holds exactly that commit."}`,
      status,
      "This update does not approve or merge the PR.",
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

/** Immediately before a push: the PR, its labels, main and the branch must all be exactly as verified. Returns why not, or null. */
async function recheck(c) {
  const pr = await getPr(c.number);
  const skip = R.skipReason(pr);
  if (skip) return skip;
  if (pr.head?.sha !== c.head) return `the branch has new commits (${short(pr.head?.sha)})`;
  const mainNow = (await api("GET", `/repos/${REPO}/git/ref/heads/${R.BASE_BRANCH}`))?.object?.sha;
  if (mainNow !== c.main) return `main moved to ${short(mainNow)} since verification (the run that change starts looks again)`;
  const branchNow = remoteSha(c.ref);
  if (branchNow !== c.head) return `git sees the branch at ${branchNow ? short(branchNow) : branchNow === null ? "nothing (deleted)" : "an unknown commit"}, not ${short(c.head)}`;
  return null;
}

/** After a push: GitHub must hold exactly the verified commit on the branch and as the PR head. Returns the problems. */
async function confirmPublished(c, commit) {
  const problems = [];
  const branchNow = remoteSha(c.ref);
  if (branchNow !== commit) problems.push(`git sees the branch at ${branchNow ? short(branchNow) : "an unknown commit"}, not ${short(commit)}`);
  problems.push(...R.checkPublishedCommit(await api("GET", `/repos/${REPO}/git/commits/${commit}`), { sha: commit, tree: c.tree, head: c.head, main: c.main }));
  const until = Date.now() + seconds("PR_HEAD_WAIT_SECONDS", 90);
  for (;;) {
    const pr = await getPr(c.number);
    if (pr.head?.sha === commit) break;
    if (Date.now() >= until) {
      problems.push(`the PR shows head ${short(pr.head?.sha)}, not ${short(commit)}`);
      break;
    }
    await sleep(Math.min(seconds("POLL_SECONDS", 30), 10_000));
  }
  return problems;
}

/** Follow the pr-checks.yml run of each pushed commit (that commit, nothing else) until it ends or time runs out. */
async function followChecks(pushedList) {
  const start = Date.now();
  for (const p of pushedList) {
    if (!p.dispatched) p.checks = { state: "not-started", detail: p.dispatchError ? `the PR checks could not be started: ${p.dispatchError}` : "the PR checks were not started, because the branch does not hold the pushed commit" };
  }
  while (pushedList.some((p) => !p.checks)) {
    for (const p of pushedList.filter((x) => !x.checks)) {
      try {
        if (!p.run) {
          const { workflow_runs: runs = [] } = await api("GET", `/repos/${REPO}/actions/workflows/${CHECKS_WORKFLOW}/runs?event=workflow_dispatch&head_sha=${p.merged}&per_page=20`);
          p.run = runs.filter((r) => r.head_sha === p.merged).sort((a, b) => b.id - a.id)[0];
        } else p.run = await api("GET", `/repos/${REPO}/actions/runs/${p.run.id}`);
        if (p.run?.status === "completed") {
          const { jobs = [] } = await api("GET", `/repos/${REPO}/actions/runs/${p.run.id}/jobs?filter=latest&per_page=100`);
          const state = R.checksState(p.run, jobs, p.merged);
          if (state.state !== "running") p.checks = state; // "running" here = jobs not listed yet: ask again
        }
      } catch (e) {
        console.warn(String(e.message ?? e));
      }
      const waited = Date.now() - start;
      if (!p.checks && !p.run && waited >= seconds("CHECKS_START_SECONDS", 600)) p.checks = { state: "not-started", detail: "no PR-checks run for this commit" };
      if (!p.checks && waited >= seconds("CHECKS_FINISH_SECONDS", 2700)) p.checks = { state: "running", detail: `still running after ${Math.round(waited / 60000)} min` };
    }
    if (pushedList.some((p) => !p.checks)) await sleep(seconds("POLL_SECONDS", 30));
  }
}

async function publish() {
  const live = env.MODE === "live" && !OFFLINE;
  const canRead = !OFFLINE && Boolean(TOKEN && REPO);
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
  let verifyJobs = null;
  if (candidates.length && canRead && RUN_ID) verifyJobs = (await api("GET", `/repos/${REPO}/actions/runs/${RUN_ID}/jobs?filter=latest&per_page=100`)).jobs ?? [];
  if (live && candidates.length && !verifyJobs) throw new Error("a live publish needs GITHUB_RUN_ID to read GitHub's record of the verify jobs");

  for (const r of reports) {
    rows.push([r.number, r.ref, "needs a person", r.reasons.join("; ")]);
    comments.push([r.number, "needs-person", r]);
  }
  for (const c of candidates) {
    // 1. The verify job's own result.
    const v = results[c.number];
    if (!v || !v.ok) {
      const failed = v?.failed?.length ? v.failed : ["verification (no result was recorded)"];
      const d = { ...c, failed, reasons: v?.integrity ?? [] };
      rows.push([c.number, c.ref, "verification failed", `${failed.join(", ")}${d.reasons.length ? `: ${d.reasons.join("; ")}` : ""}`]);
      comments.push([c.number, "verify-failed", d]);
      continue;
    }
    if (v.head !== c.head || v.main !== c.main || v.tree !== c.tree || v.commit !== c.commit) {
      rows.push([c.number, c.ref, "error", "the verification result is not for the planned commit; nothing pushed"]);
      continue;
    }
    // 2. GitHub's own record of that job must agree, step by step.
    const checked = [];
    if (verifyJobs) {
      const jobProblems = R.checkVerifyJob(verifyJobs, c.number);
      if (jobProblems.length) {
        rows.push([c.number, c.ref, "error: verification not confirmed by GitHub", `${jobProblems.join("; ")}; nothing pushed`]);
        comments.push([c.number, "verify-failed", { ...c, failed: ["GitHub's record of the verify job"], reasons: jobProblems }]);
        continue;
      }
      checked.push("GitHub confirms every verify step succeeded");
    } else checked.push("GitHub's record of the verify job not read here");
    // 3. Rebuild the commit here: it must be the very commit that was verified.
    const rec = recreateMerge(c.head, c.main);
    const commit = rec.ok && rec.tree === c.tree ? mergeCommit(c, rec.tree, rec.conflicted) : null;
    if (commit !== c.commit || commit !== v.commit) {
      rows.push([c.number, c.ref, "error", `the commit rebuilt here (${commit ? short(commit) : rec.kind}) is not the verified commit ${short(c.commit)}; nothing pushed`]);
      continue;
    }
    checked.push(`rebuilt ${short(commit)} = the verified commit`);
    // 4. Immediately before the push: the PR, its labels, main and the branch are still exactly as verified.
    if (canRead) {
      const why = await recheck(c);
      if (why) {
        rows.push([c.number, c.ref, "not pushed", `${why}; nothing changed`]);
        continue;
      }
      checked.push("PR, labels, main and branch rechecked: unchanged");
    } else checked.push("PR, main and branch not rechecked here (no token)");
    if (!live) {
      rows.push([c.number, c.ref, "would push", `${short(commit)} (tree ${short(c.tree)}): ${checked.join("; ")}`]);
      continue;
    }
    // 5. Push: fast-forward only. A refusal (branch moved, branch protection, rules) is reported, never retried or bypassed.
    const push = tryGit("push", "--quiet", "origin", `${commit}:refs/heads/${c.ref}`);
    if (!push.ok) {
      const moved = /non-fast-forward|fetch first|stale info/i.test(push.out);
      const GUARD = /protected branch|GH006|GH013|rule violation|ruleset|required status/i;
      const said = lines(push.out).find((l) => GUARD.test(l));
      const why = moved
        ? "the branch moved during the update; nothing changed"
        : said
          ? `GitHub's branch protection or rules refused the push, and nothing was bypassed (${said.replace(/^(remote: )?(error: )?/, "")})`
          : `git push failed: ${lines(push.out).pop() ?? ""}`;
      rows.push([c.number, c.ref, moved ? "not pushed" : "error", why]);
      continue;
    }
    // 6. Confirm on GitHub that the branch now holds exactly the verified commit.
    const p = { ...c, merged: commit, confirm: await confirmPublished(c, commit) };
    // 7. Start the PR checks on it (a GITHUB_TOKEN push starts no workflow by itself).
    if (remoteSha(c.ref) === commit) {
      try {
        await api("POST", `/repos/${REPO}/actions/workflows/${CHECKS_WORKFLOW}/dispatches`, { ref: c.ref });
        p.dispatched = true;
      } catch (e) {
        p.dispatchError = String(e.message ?? e).split("\n")[0];
      }
    }
    pushed.push(p);
  }

  // 8. Follow the PR checks of each pushed commit to the end.
  await followChecks(pushed);
  for (const p of pushed) {
    const kind = p.confirm.length ? "push-unconfirmed" : { passed: "pushed", running: "checks-running", failed: "checks-failed", "not-started": "checks-not-started" }[p.checks.state];
    const result = {
      pushed: "pushed; checks passed on it",
      "checks-running": "pushed; checks still running",
      "checks-failed": "pushed; CHECKS FAILED",
      "checks-not-started": "pushed; CHECKS DID NOT START",
      "push-unconfirmed": "pushed; NOT CONFIRMED",
    }[kind];
    rows.push([p.number, p.ref, result, `${short(p.merged)}: ${[...p.confirm, p.checks.detail].join("; ")}`]);
    comments.push([p.number, kind, p]);
  }

  let failures = 0;
  if (live) {
    for (const [number, kind, d] of comments) {
      try {
        // The opt-out label wins here too: a PR labelled no-auto-update meanwhile gets no comment.
        const pr = await getPr(number);
        if (pr.state !== "open" || R.skipReason(pr)?.startsWith(`labelled ${R.OPT_OUT_LABEL}`)) {
          for (const row of rows) if (row[0] === number) row[2] += ` (no comment: ${pr.state !== "open" ? `PR ${pr.state}` : `labelled ${R.OPT_OUT_LABEL}`})`;
          continue;
        }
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
  summary(`### Update page branches: ${live ? "LIVE" : "dry run: nothing pushed, started or posted"}\n\n${rows.length ? table(rows) : "Nothing to do."}\n`);
  if (failures || rows.some((r) => /^error|FAILED|DID NOT START|NOT CONFIRMED/.test(r[2]))) process.exitCode = 1;
}

// ------------------------------------------------------------------------------------------------ main
const ROOT = git("rev-parse", "--show-toplevel").trim();
process.chdir(ROOT);
const START = git("rev-parse", "HEAD").trim(); // plan and publish return here when done
const needsApi = COMMAND === "plan" || (COMMAND === "publish" && env.MODE === "live");
if (!OFFLINE && needsApi && (!REPO || !TOKEN)) {
  console.error("GITHUB_REPOSITORY and GITHUB_TOKEN are required (or PRS_JSON for an offline run).");
  process.exit(2);
}
if (["plan", "prepare", "publish"].includes(COMMAND) && lines(git("status", "--porcelain", "--untracked-files=no")).length) {
  console.error("The checkout has uncommitted changes: run this in a clean, disposable checkout.");
  process.exit(2);
}
const commands = { plan, prepare, integrity, record, publish };
if (!commands[COMMAND]) {
  console.error(`usage: ${path.basename(fileURLToPath(import.meta.url))} ${Object.keys(commands).join(" | ")}`);
  process.exit(2);
}
await commands[COMMAND]();
