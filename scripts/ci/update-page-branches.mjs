#!/usr/bin/env node
/**
 * UPDATE PAGE BRANCHES FROM MAIN: runs scripts/merge-main-append.mjs automatically.
 *
 * Why: every new product page appends its records at the END of the same lists (products.ts,
 * productCommerce.ts, productSEO.ts, productImages.ts, productImageCaptions.ts, the quote-only price
 * files and the ProductDetailServer import + render lines). As soon as one page PR merges, every other
 * open page PR shows "This branch has conflicts that must be resolved", although the answer is always
 * "keep both". merge-main-append.mjs gives that answer in one command. This script runs it for every
 * open PR whenever main or a PR branch changes (.github/workflows/update-page-branches.yml), so a page
 * PR no longer waits for someone to resolve it by hand.
 *
 * For each open, non-draft PR into main whose branch is in this repository (not a fork):
 *   - the branch already contains main, or merges with main without a conflict: nothing to do;
 *   - it conflicts: `git merge --no-commit main`, then merge-main-append.mjs. If every conflicted file
 *     resolves, the merge is committed and pushed to the PR branch (an ordinary fast-forward push, never
 *     a force push), the PR checks (pr-checks.yml) are started on the new commit, and one comment on
 *     the PR says what was done;
 *   - a file merge-main-append.mjs cannot resolve (both sides changed the same existing lines), or a
 *     merge that would bring in a change to .github/workflows (GitHub's automatic token may not push
 *     those): the merge is abandoned, nothing is pushed, and the comment says the branch needs one
 *     update by hand, with the commands.
 * It never merges a PR, never pushes to main, never force-pushes and never runs code from a PR branch:
 * merge-main-append.mjs is copied from main before any PR branch is checked out, and PR branches are
 * only merged as data.
 *
 * Opt a PR out: give it the label "no-auto-update".
 *
 * Environment:
 *   GITHUB_TOKEN, GITHUB_REPOSITORY   set by GitHub Actions
 *   DRY_RUN=1                         report only: nothing is pushed, no comment, no check run
 *   ONLY_PR=<number>                  handle one PR only
 *   BASE_REF                          the ref to merge (default origin/main)
 *   PRS_JSON=<file>                   local testing: read the PR list from a file (implies DRY_RUN)
 * Run it in a clean, disposable checkout: it checks out each PR branch (detached) in turn.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const env = process.env;
const REPO = env.GITHUB_REPOSITORY ?? "";
const TOKEN = env.GITHUB_TOKEN ?? "";
const PRS_JSON = env.PRS_JSON ?? "";
const DRY = /^(1|true)$/i.test(env.DRY_RUN ?? "") || PRS_JSON !== "";
const ONLY = env.ONLY_PR ? Number(env.ONLY_PR) : 0;
const BASE_REF = env.BASE_REF || "origin/main";
const BASE_BRANCH = "main";
const OPT_OUT = "no-auto-update";
const MARKER = "<!-- auto-update-from-main -->";
const CHECKS_WORKFLOW = "pr-checks.yml";
const BOT = ["-c", "user.name=github-actions[bot]", "-c", "user.email=41898282+github-actions[bot]@users.noreply.github.com"];

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "pipe"] });
const tryGit = (...args) => {
  const r = spawnSync("git", args, { encoding: "utf8", maxBuffer: 64 << 20 });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim() };
};
const lines = (s) => s.split("\n").map((l) => l.trim()).filter(Boolean);
const short = (sha) => sha.slice(0, 8);

async function api(method, route, body) {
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

async function openPullRequests() {
  if (PRS_JSON) return JSON.parse(fs.readFileSync(PRS_JSON, "utf8"));
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await api("GET", `/repos/${REPO}/pulls?state=open&base=${BASE_BRANCH}&per_page=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) return all;
  }
}

function skipReason(pr) {
  if (ONLY && pr.number !== ONLY) return "not the requested PR";
  if (pr.base?.ref !== BASE_BRANCH) return `targets ${pr.base?.ref}, not ${BASE_BRANCH}`;
  if (pr.head?.ref === BASE_BRANCH) return `head is ${BASE_BRANCH} itself`; // never push to main
  if (!pr.head?.repo || pr.head.repo.full_name !== pr.base?.repo?.full_name) return "branch is in a fork";
  if (pr.draft) return "draft";
  if ((pr.labels ?? []).some((l) => l.name === OPT_OUT)) return `labelled ${OPT_OUT}`;
  return null;
}

const abortMerge = () => tryGit("merge", "--abort");

const HAND_UPDATE = [
  "In the branch's worktree:",
  "```",
  "git fetch origin main",
  "git merge --no-commit origin/main",
  "node scripts/merge-main-append.mjs",
  "```",
  "then resolve any file it lists as MANUAL, run the checks, commit the merge and push.",
].join("\n");

/** Merge main into one PR branch. Returns what happened; pushes only when not a dry run. */
function updateBranch(pr, main) {
  const { ref, sha } = pr.head;
  if (!tryGit("cat-file", "-e", `${sha}^{commit}`).ok && !DRY) {
    tryGit("fetch", "--quiet", "--no-tags", "origin", `+refs/heads/${ref}:refs/remotes/origin/${ref}`);
  }
  if (!tryGit("cat-file", "-e", `${sha}^{commit}`).ok) return { status: "skipped", note: "branch head not found (moved or deleted since the PR list was read)" };
  if (tryGit("merge-base", "--is-ancestor", main, sha).ok) return { status: "up to date" };

  git("checkout", "--quiet", "--force", "--detach", sha);
  const merge = tryGit(...BOT, "merge", "--no-commit", "--no-ff", main);
  const conflicted = lines(git("diff", "--name-only", "--diff-filter=U"));
  if (!conflicted.length) {
    abortMerge();
    return merge.ok ? { status: "no conflict" } : { status: "error", note: `git merge failed: ${lines(merge.out).pop() ?? ""}` };
  }

  const tool = spawnSync(process.execPath, [MERGE_TOOL], { encoding: "utf8" });
  const unresolved = lines(git("diff", "--name-only", "--diff-filter=U"));
  const manual = lines(tool.stdout ?? "").filter((l) => l.startsWith("MANUAL")).map((l) => l.replace(/^MANUAL\s+/, "").replace(/\s+\(/, " ("));
  const markers = tryGit("grep", "--cached", "-nE", "^(<<<<<<<|>>>>>>>) ", "--", ...conflicted);
  if (tool.status !== 0 || unresolved.length || markers.ok) {
    abortMerge();
    return { status: "needs hand update", conflicted, manual: manual.length ? manual : unresolved.length ? unresolved : ["conflict markers left in the result"] };
  }

  // GITHUB_TOKEN may not push a commit that changes a workflow file, whatever the job's permissions.
  const workflows = lines(git("diff", "--cached", "--name-only", sha, "--", ".github/workflows"));
  if (workflows.length) {
    abortMerge();
    return { status: "needs hand update", conflicted, workflows };
  }

  const msg = [
    `Merge main (${short(main)}) into ${ref}: keep both pages' entries`,
    "",
    "Automatic update by .github/workflows/update-page-branches.yml. main and this branch had both",
    `added entries at the same places in: ${conflicted.join(", ")}.`,
    "scripts/merge-main-append.mjs kept both, main's first. Nothing else in the branch changed.",
  ].join("\n");
  git(...BOT, "commit", "--quiet", "-m", msg);
  const merged = git("rev-parse", "HEAD").trim();
  if (DRY) return { status: "would push", conflicted, merged };

  const push = tryGit("push", "--quiet", "origin", `HEAD:refs/heads/${ref}`);
  if (!push.ok) {
    if (/workflow/i.test(push.out)) {
      const changed = lines(git("diff", "--name-only", sha, merged, "--", ".github"));
      return { status: "needs hand update", conflicted, workflows: changed.length ? changed : [".github/workflows"] };
    }
    if (/non-fast-forward|fetch first|rejected|stale/i.test(push.out)) return { status: "skipped", note: "the branch moved while it was being updated; the next run retries" };
    return { status: "error", note: `git push failed: ${lines(push.out).pop() ?? ""}` };
  }
  return { status: "pushed", conflicted, merged };
}

function commentFor(result, main) {
  const files = (list) => list.map((f) => `\`${f}\``).join(", ");
  if (result.status === "pushed") {
    return [
      MARKER,
      `**Updated from main automatically.** This branch and main (\`${short(main)}\`) had both added entries at the same places in ${files(result.conflicted)}.`,
      `The update kept both, main's first, and pushed \`${short(result.merged)}\`. Nothing else in this branch changed.`,
      "The PR checks are running again on the new commit: wait for them to pass before merging.",
    ].join("\n\n");
  }
  if (result.workflows) {
    return [
      MARKER,
      `**This branch needs one update by hand.** Merging main (\`${short(main)}\`) into it would also bring in a change to ${files(result.workflows)}, and GitHub does not let the automatic update push workflow changes. Nothing was pushed.`,
      HAND_UPDATE,
      "After that, later updates from main are automatic again.",
    ].join("\n\n");
  }
  return [
    MARKER,
    `**This branch needs one update by hand.** It conflicts with main (\`${short(main)}\`), and the automatic update could not resolve: ${result.manual.map((m) => `\`${m}\``).join("; ")}. Both sides changed the same existing lines, so a person has to choose. Nothing was pushed.`,
    HAND_UPDATE,
  ].join("\n\n");
}

async function upsertComment(number, body) {
  const comments = [];
  for (let page = 1; ; page++) {
    const batch = await api("GET", `/repos/${REPO}/issues/${number}/comments?per_page=100&page=${page}`);
    comments.push(...batch);
    if (batch.length < 100) break;
  }
  const mine = comments.filter((c) => c.user?.login === "github-actions[bot]" && c.body?.includes(MARKER)).pop();
  if (mine?.body === body) return;
  if (mine) await api("PATCH", `/repos/${REPO}/issues/comments/${mine.id}`, { body });
  else await api("POST", `/repos/${REPO}/issues/${number}/comments`, { body });
}

// ---------------------------------------------------------------------------------------------------
if (!PRS_JSON && (!REPO || !TOKEN)) {
  console.error("GITHUB_REPOSITORY and GITHUB_TOKEN are required (or PRS_JSON for a local dry run).");
  process.exit(2);
}
if (lines(git("status", "--porcelain", "--untracked-files=no")).length) {
  console.error("The checkout has uncommitted changes: run this in a clean, disposable checkout.");
  process.exit(2);
}
const ROOT = git("rev-parse", "--show-toplevel").trim();
process.chdir(ROOT);
// Taken from main BEFORE any PR branch is checked out, so a branch's own copy is never run.
const MERGE_TOOL = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "page-merge-")), "merge-main-append.mjs");
fs.copyFileSync(path.join(ROOT, "scripts", "merge-main-append.mjs"), MERGE_TOOL);

if (!PRS_JSON) tryGit("fetch", "--quiet", "--no-tags", "origin", "+refs/heads/*:refs/remotes/origin/*");
const MAIN = git("rev-parse", "--verify", `${BASE_REF}^{commit}`).trim();
console.log(`main = ${short(MAIN)}${DRY ? "  (dry run: nothing is pushed or posted)" : ""}`);

const rows = [];
let failures = 0;
for (const pr of await openPullRequests()) {
  const skip = skipReason(pr);
  if (skip) {
    if (!(ONLY && pr.number !== ONLY)) rows.push([pr.number, pr.head?.ref ?? "?", "skipped", skip]);
    continue;
  }
  let result;
  try {
    result = updateBranch(pr, MAIN);
  } catch (e) {
    abortMerge();
    result = { status: "error", note: String(e?.message ?? e).split("\n")[0] };
  }
  let note = result.note ?? "";
  if (result.conflicted) note = `resolved ${result.conflicted.length} file(s)` + (result.merged ? ` -> ${short(result.merged)}` : "");
  if (result.manual) note = `by hand: ${result.manual.join("; ")}`;
  if (result.workflows) note = `workflow change: ${result.workflows.join(", ")}`;

  if (!DRY && (result.status === "pushed" || result.status === "needs hand update")) {
    try {
      if (result.status === "pushed") await api("POST", `/repos/${REPO}/actions/workflows/${CHECKS_WORKFLOW}/dispatches`, { ref: pr.head.ref });
      await upsertComment(pr.number, commentFor(result, MAIN));
    } catch (e) {
      result.status += " (follow-up failed)";
      note += ` | ${String(e?.message ?? e).split("\n")[0]}`;
      failures++;
    }
  }
  if (DRY && (result.status === "would push" || result.status === "needs hand update")) {
    console.log(`\n--- comment that #${pr.number} would get ---\n${commentFor({ ...result, status: result.status === "would push" ? "pushed" : result.status }, MAIN)}\n`);
  }
  if (result.status === "error") failures++;
  rows.push([pr.number, pr.head.ref, result.status, note]);
}
git("checkout", "--quiet", "--force", "--detach", MAIN);

const table = ["| PR | Branch | Result | Detail |", "|---|---|---|---|", ...rows.map((r) => `| #${r[0]} | \`${r[1]}\` | ${r[2]} | ${String(r[3]).replace(/\|/g, "\\|")} |`)];
console.log(`\n${table.join("\n")}`);
if (env.GITHUB_STEP_SUMMARY) fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `### Update page branches from main (${short(MAIN)})${DRY ? " (dry run)" : ""}\n\n${table.join("\n")}\n`);
process.exitCode = failures ? 1 : 0;
