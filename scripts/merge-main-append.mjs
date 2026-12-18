#!/usr/bin/env node
/**
 * Resolve the "both pages appended an entry at the same place" conflicts that appear whenever two product
 * pages are built on parallel branches and one merges first.
 *
 * Every new page adds its records at the END of the same lists (products.ts, productCommerce.ts,
 * productSEO.ts, productImages.ts, productImageCaptions.ts, productApplications.ts, the quote-only price
 * files, and the import + render lines in ProductDetailServer.tsx). Git cannot order two additions made at
 * the same point, so it stops with a conflict even though the answer is always "keep both: the page
 * already on main first, then this branch's page".
 *
 * This script does exactly that and nothing else. For each conflicted file it replays this branch's hunks
 * (merge base -> HEAD) onto main's version (MERGE_HEAD):
 *   - an addition made at the same point as one of main's additions goes right AFTER main's;
 *   - a hunk that does not touch any of main's changes is moved by main's line offset;
 *   - anything else (both sides edited the same existing lines) is left with its conflict markers and
 *     listed as MANUAL.
 * It then checks the result: the file must differ from main by exactly this branch's lines and from this
 * branch by exactly main's lines (git diff --numstat). A file that fails the check gets its conflict
 * markers back and is listed as MANUAL. Line endings (CRLF) are kept as they are.
 *
 * Usage, in the page branch's worktree:
 *   git fetch origin main
 *   git merge --no-commit origin/main          # stops on the conflicts
 *   node scripts/merge-main-append.mjs         # resolves and stages the "both appended" files
 *   # resolve any MANUAL file by hand, then: npm run typecheck && npm test, and commit the merge.
 *
 * It never commits, never touches a file that is not in conflict and never runs a destructive git command.
 *
 * Open content/... PRs labelled auto-update-approved get this automatically, once the owner has switched
 * .github/workflows/update-page-branches.yml on: it runs this (through scripts/ci/update-page-branches.mjs)
 * whenever main changes (and from "Run workflow"), and pushes the merge when every file resolves and the result
 * passed every check. Run it by hand for any other PR, or when that workflow comments that a branch
 * needs it.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const git = (...args) => execFileSync("git", args, { maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).toString("utf8");

let theirs;
try {
  theirs = git("rev-parse", "-q", "--verify", "MERGE_HEAD").trim();
} catch {
  console.error("No merge in progress: run `git merge --no-commit origin/main` first.");
  process.exit(2);
}
const ours = git("rev-parse", "HEAD").trim();
const base = git("merge-base", ours, theirs).trim();
const conflicted = git("diff", "--name-only", "--diff-filter=U").split("\n").filter(Boolean);
if (!conflicted.length) {
  console.log("No conflicted files.");
  process.exit(0);
}

const fileAt = (rev, f) => git("show", `${rev}:${f}`).split("\n");
function hunks(a, b, f) {
  const out = [];
  for (const line of git("diff", "--no-color", "--no-ext-diff", "-U0", a, b, "--", f).split("\n")) {
    const m = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    if (m) out.push({ os: +m[1], on: m[2] === undefined ? 1 : +m[2], ns: +m[3], nn: m[4] === undefined ? 1 : +m[4] });
  }
  return out;
}
// The base lines a hunk covers; an addition (on = 0) covers the gap after line os.
const range = (h) => (h.on === 0 ? [h.os + 0.5, h.os + 0.5] : [h.os, h.os + h.on - 1]);
const overlaps = (x, y) => range(x)[0] <= range(y)[1] && range(y)[0] <= range(x)[1];
const numstat = (...args) => git("diff", "--numstat", ...args).trim().split(/\s+/).slice(0, 2).join(" ");

const manual = [];
for (const f of conflicted) {
  const why = (() => {
    let B, O, T;
    try {
      [B, O, T] = [fileAt(base, f), fileAt(ours, f), fileAt(theirs, f)];
    } catch {
      return "added or deleted on one side";
    }
    const hO = hunks(base, ours, f);
    const hT = hunks(base, theirs, f);
    if (!hO.length || !hT.length) return "no line changes to replay (binary?)";
    const edits = [];
    for (const h of hO) {
      const mine = O.slice(h.ns - 1, h.ns - 1 + h.nn);
      const hit = hT.filter((t) => overlaps(h, t));
      if (hit.length === 0) {
        const shift = hT.filter((t) => range(t)[1] < range(h)[0]).reduce((s, t) => s + (t.nn - t.on), 0);
        const at = (h.on === 0 ? h.os : h.os - 1) + shift;
        if (B.slice(h.os - 1, h.os - 1 + h.on).join("\n") !== T.slice(at, at + h.on).join("\n")) return `base lines of hunk at ${h.os} not found in main`;
        edits.push({ at, del: h.on, add: mine });
      } else if (hit.length === 1 && h.on === 0 && hit[0].on === 0 && hit[0].os === h.os) {
        edits.push({ at: hit[0].ns - 1 + hit[0].nn, del: 0, add: mine });
      } else {
        return `both sides edited the same lines near line ${h.os}`;
      }
    }
    const R = T.slice();
    for (const e of edits.sort((a, b) => b.at - a.at)) R.splice(e.at, e.del, ...e.add);
    fs.writeFileSync(f, R.join("\n"));
    const okMain = numstat(theirs, "--", f) === numstat(base, ours, "--", f);
    const okBranch = numstat(ours, "--", f) === numstat(base, theirs, "--", f);
    if (!okMain || !okBranch) {
      git("checkout", "-m", "--", f);
      return "result did not add up to both sides' lines (conflict markers restored)";
    }
    git("add", "--", f);
    return null;
  })();
  if (why) manual.push(`${f}: ${why}`);
  console.log(`${why ? "MANUAL" : "OK    "}  ${f}${why ? `  (${why})` : ""}`);
}
console.log(manual.length ? `\n${manual.length} file(s) to resolve by hand.` : "\nAll conflicts resolved and staged.");
console.log("Next: npm run typecheck && npm test, review `git diff --cached origin/main`, then commit the merge.");
process.exitCode = manual.length ? 1 : 0;
