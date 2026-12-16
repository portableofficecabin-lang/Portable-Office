/**
 * CITY-PAGE <lastmod> MANIFEST — dates every city page from git history.
 *
 *   git fetch origin && npm run seo:lastmod          (FULL clone; any branch) → writes src/data/sitemapLastmod.json
 *   npm run seo:lastmod -- <ref>                     (date from another ref than origin/main)
 *   npm run seo:lastmod -- --build                   (BUILD mode: prints the manifest for the commit being
 *                                                     built to stdout and writes nothing; next.config.ts runs
 *                                                     this during every `next build`)
 *
 * For every city page this records WHEN ITS CONTENT WENT LIVE, i.e. last changed ON main:
 *   1. walk the first-parent history of src/data/cityPages.ts, oldest first — the first-parent
 *      commits of main are its merges, so each date is GitHub's merge timestamp, the moment the
 *      change was deployed (not a laptop clock, and never a feature branch's commit);
 *   2. cut each version of the file into its page blocks and hash each block's text with comments
 *      and whitespace removed (src/lib/seo/cityBlocks.ts);
 *   3. a page's lastmod is the time of the last main merge at which its block's hash changed (or
 *      the block first appeared).
 * Every version is read through ONE `git cat-file --batch` process and hashed as it streams in, so
 * the walk takes seconds and holds one version (≈6 MB) in memory, not the whole history (≈560 MB).
 *
 * DEFAULT mode (writes src/data/sitemapLastmod.json, the committed fallback):
 * A page is dated only when its block is IDENTICAL in HEAD and on main: a page this branch adds or
 * edits is not live yet, so it gets no date here (it gets one when the script runs after its merge).
 * Running on a branch that merged main in is therefore safe — main's changes keep main's merge times
 * instead of being credited to the branch's own merge commit (the 2026-11-26 bug this fixed).
 *
 * BUILD mode (issue #471): the dates come from the history of the commit BEING BUILT, so a release
 * that edits or adds city pages is dated by its own build, with no follow-up manifest PR. On the VPS
 * that commit is main's newest merge, so each date is still the merge into main. A page is dated
 * when the cityPages.ts on disk (what this build compiles) has the same block as that commit.
 * It starts from the committed manifest: its dates are this walk's result up to its `generatedFrom`
 * commit, so only the merges after that are read (seconds). If that commit is not on the build's
 * first-parent line, or a page cannot be dated that way, the whole history is walked instead.
 * Where the history lives:
 *   • the current directory is a git checkout (legacy in-place deploy, CI, a laptop) → its HEAD,
 *     or the commit in REVISION if that file exists;
 *   • a release made by deploy/deploy-portable-office.sh is a `git archive` export with no .git:
 *     REVISION names the commit, and the script's full clone at $APP_ROOT/repo holds the history
 *     (two levels up from $APP_ROOT/releases/<id>). CITY_LASTMOD_GIT_DIR overrides that location.
 * No usable history (shallow clone, no clone, git missing, unknown commit) → exit 2 with the
 * reason on stderr and nothing on stdout; next.config.ts then keeps the committed manifest, which
 * is exactly what every build did before.
 *
 * Both modes store a hash of the page's runtime object. app/sitemap.ts emits the date only while
 * that hash still matches (src/lib/seo/cityLastmod.ts), so a page whose data changed without a new
 * date ships WITHOUT a lastmod instead of with a stale one.
 *
 * Comment-only and whitespace-only edits are not content changes. Edits to shared constants a block
 * only references (e.g. COMPANY phone numbers) do not move the date — they are not the page's own
 * copy. In the committed manifest they change the runtime hash, so the date is withheld until the
 * next run; a build computes the hash from the code it builds, so it keeps the page's date.
 */
import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CITY_PAGES } from "../../src/data/cityPages";
import { blockHashes } from "../../src/lib/seo/cityBlocks";
import { cityContentHash } from "../../src/lib/seo/cityLastmod";

const FILE = "src/data/cityPages.ts";
const OUT = "src/data/sitemapLastmod.json";
const args = process.argv.slice(2);
const BUILD = args.includes("--build");

/** `git` with an optional --git-dir (BUILD mode on a release export). */
let gitDirArgs: string[] = [];
const git = (...a: string[]) =>
  execFileSync("git", [...gitDirArgs, ...a], { maxBuffer: 1 << 30, stdio: ["ignore", "pipe", "pipe"] }).toString();

function fail(reason: string): never {
  console.error(`sitemap-lastmod: ${reason}`);
  process.exit(2);
}

/**
 * The contents of `<rev>:<FILE>` for each rev, in order, from ONE `git cat-file --batch` process.
 * Output format per object: "<oid> blob <size>\n" + <size> bytes + "\n" ("<spec> missing\n" if absent).
 */
async function* fileVersions(revs: string[]): AsyncGenerator<string | null> {
  const child = spawn("git", [...gitDirArgs, "cat-file", "--batch"], { stdio: ["pipe", "pipe", "pipe"] });
  let stderr = "";
  child.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
  const exited = new Promise<number | null>((resolve) => child.on("close", resolve));
  child.stdin.end(revs.map((r) => `${r}:${FILE}`).join("\n") + "\n");

  let chunks: Buffer[] = [];
  let have = 0;
  let size: number | null = null; // content size of the object being read; null = a header is next
  const joined = () => (chunks.length === 1 ? chunks[0] : Buffer.concat(chunks, have));
  for await (const chunk of child.stdout as AsyncIterable<Buffer>) {
    chunks.push(chunk);
    have += chunk.length;
    for (;;) {
      if (size === null) {
        const buf = joined();
        const nl = buf.indexOf(10);
        if (nl < 0) {
          chunks = [buf];
          break;
        }
        const header = buf.subarray(0, nl).toString("utf8");
        const rest = buf.subarray(nl + 1);
        chunks = rest.length ? [rest] : [];
        have = rest.length;
        if (header.endsWith(" missing")) {
          yield null;
          continue;
        }
        const m = /^[0-9a-f]+ blob (\d+)$/.exec(header);
        if (!m) throw new Error(`git cat-file: unexpected header "${header}"`);
        size = Number(m[1]);
      }
      if (have < size + 1) break;
      const buf = joined();
      const content = buf.subarray(0, size).toString("utf8");
      const rest = buf.subarray(size + 1);
      chunks = rest.length ? [rest] : [];
      have = rest.length;
      size = null;
      yield content;
    }
  }
  const code = await exited;
  if (code !== 0) throw new Error(`git cat-file exited ${code}: ${stderr.trim()}`);
}

/**
 * Walk the first-parent history of FILE up to `rev`: when did each page's block last change?
 * With `from`, only the merges after `from.base` are read, starting from the block hashes at that
 * commit; a page whose block never changes after it gets no entry in `lastChange`.
 */
async function walk(rev: string, from?: { base: string; hashes: Map<string, string> }) {
  const range = from ? `${from.base}..${rev}` : rev;
  const commits = git("log", "--first-parent", "--reverse", "--format=%H %cI", range, "--", FILE)
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      const [sha, date] = l.split(" ");
      return { sha, date };
    });
  const lastHash = new Map<string, string>(from?.hashes ?? []);
  const lastChange = new Map<string, { date: string; sha: string }>();
  const memo = new Map<string, string>(); // most blocks are unchanged from one version to the next
  let parsed = 0;
  let i = 0;
  for await (const source of fileVersions(commits.map((c) => c.sha))) {
    const c = commits[i++];
    if (source === null) continue;
    const hashes = blockHashes(source, memo);
    if (hashes.size === 0) continue; // a layout this parser cannot cut into blocks: no evidence either way
    parsed++;
    for (const [slug, h] of hashes) {
      if (lastHash.get(slug) !== h) {
        lastHash.set(slug, h);
        lastChange.set(slug, { date: c.date, sha: c.sha.slice(0, 7) });
      }
    }
  }
  return { commits: commits.length, parsed, lastHash, lastChange };
}

/** One version of FILE at `rev` (BUILD and DEFAULT both read the tips through the batch reader). */
async function versionAt(rev: string): Promise<string> {
  for await (const source of fileVersions([rev])) {
    if (source !== null) return source;
  }
  throw new Error(`${FILE} does not exist at ${rev}`);
}

type Entry = { lastmod: string; commit: string; sha: string };

async function buildMode() {
  const cwd = process.cwd();
  const revisionFile = join(cwd, "REVISION");
  const revision = existsSync(revisionFile) ? readFileSync(revisionFile, "utf8").trim() : "";
  if (revision && !/^[0-9a-f]{40}$/i.test(revision)) fail(`REVISION is not a commit SHA ("${revision.slice(0, 50)}")`);

  let isCheckoutRoot = false;
  try {
    isCheckoutRoot = git("rev-parse", "--show-cdup").trim() === "";
  } catch {
    /* not a git checkout (or git missing) */
  }
  if (!isCheckoutRoot) {
    const dir = process.env.CITY_LASTMOD_GIT_DIR || join(cwd, "..", "..", "repo", ".git");
    if (!revision) fail("no git checkout here and no REVISION file — cannot tell which commit is being built");
    if (!existsSync(dir)) fail(`no git checkout here and no release repo clone at ${dir}`);
    gitDirArgs = ["--git-dir", dir];
  }
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() === "true") fail("shallow clone — history incomplete, refusing to guess dates");
  } catch (err) {
    fail(`git is not usable here (${err instanceof Error ? err.message.split("\n")[0] : String(err)})`);
  }
  const rev = revision || "HEAD";
  let sha: string;
  try {
    sha = git("rev-parse", "--verify", `${rev}^{commit}`).trim();
  } catch {
    fail(`commit ${rev} is not in the repository`);
  }

  const onDisk = blockHashes(readFileSync(join(cwd, FILE), "utf8"));
  const pages = [...CITY_PAGES].sort((a, b) => a.slug.localeCompare(b.slug));

  // FAST PATH — start from the committed manifest. It was written by the default mode from main at
  // `generatedFrom`, so its dates are this walk's result up to that commit; only the merges after it
  // are read (usually a handful, not the whole history). A page whose block has not changed since
  // keeps the committed date. Used only when that commit is on the first-parent line of the build
  // and every page can be dated this way; otherwise the full walk below decides.
  const fast = await (async () => {
    let committed: { generatedFrom?: string; cities?: Record<string, Entry> };
    try {
      committed = JSON.parse(readFileSync(join(cwd, OUT), "utf8"));
    } catch {
      return null;
    }
    const baseRef = /@([0-9a-f]{7,40})$/.exec(committed.generatedFrom ?? "")?.[1];
    if (!baseRef || !committed.cities) return null;
    let base: string;
    try {
      base = git("rev-parse", "--verify", `${baseRef}^{commit}`).trim();
    } catch {
      return null;
    }
    if (!git("rev-list", "--first-parent", sha).split("\n").includes(base)) return null;
    const baseHashes = blockHashes(await versionAt(base));
    const w = await walk(sha, { base, hashes: baseHashes });
    const cities: Record<string, Entry> = {};
    for (const page of pages) {
      const disk = onDisk.get(page.slug);
      if (disk === undefined || disk !== w.lastHash.get(page.slug)) return null; // let the full walk report it
      const change = w.lastChange.get(page.slug);
      const kept = committed.cities[page.slug];
      if (change) cities[page.slug] = { lastmod: change.date, commit: change.sha, sha: cityContentHash(page) };
      else if (kept && baseHashes.has(page.slug)) cities[page.slug] = { lastmod: kept.lastmod, commit: kept.commit, sha: cityContentHash(page) };
      else return null; // unchanged since the manifest, but the manifest had no date for it
    }
    return {
      cities,
      how: `${w.commits} merge(s) changed ${FILE} since the committed manifest's ${base.slice(0, 7)}`,
    };
  })();

  let cities: Record<string, Entry>;
  let how: string;
  const undated: string[] = [];
  if (fast) {
    ({ cities, how } = fast);
  } else {
    const { commits, parsed, lastHash, lastChange } = await walk(sha);
    cities = {};
    for (const page of pages) {
      const change = lastChange.get(page.slug);
      const disk = onDisk.get(page.slug);
      if (!change || disk === undefined || disk !== lastHash.get(page.slug)) {
        undated.push(page.slug);
        continue;
      }
      cities[page.slug] = { lastmod: change.date, commit: change.sha, sha: cityContentHash(page) };
    }
    how = `full history: ${commits} first-parent merges changed ${FILE}, ${parsed} parsed`;
  }
  const manifest = { generatedFrom: `build@${sha.slice(0, 7)}`, cities };
  process.stdout.write(JSON.stringify(manifest) + "\n");
  console.error(
    `sitemap-lastmod --build: ${Object.keys(cities).length}/${CITY_PAGES.length} city pages dated from git history ` +
      `at ${sha.slice(0, 7)} (${how})` +
      (undated.length ? `; not dated (differs from ${sha.slice(0, 7)}): ${undated.join(", ")}` : ""),
  );
}

async function defaultMode() {
  const MAIN = args.find((a) => !a.startsWith("--")) ?? "origin/main";
  if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
    fail("shallow clone — history incomplete, refusing to guess dates. Run on a full clone.");
  }
  if (git("status", "--porcelain", "--", FILE).trim()) {
    fail(`${FILE} has uncommitted changes — commit them first so the dates match the content.`);
  }

  const { commits, parsed, lastHash, lastChange } = await walk(MAIN);

  // Date a page only when HEAD's text for it is exactly main's text (= what is live).
  const onMain = blockHashes(await versionAt(MAIN));
  const atHead = blockHashes(await versionAt("HEAD"));
  const cities: Record<string, Entry> = {};
  const notLive: string[] = [];
  for (const page of [...CITY_PAGES].sort((a, b) => a.slug.localeCompare(b.slug))) {
    const change = lastChange.get(page.slug);
    const head = atHead.get(page.slug);
    if (!change || head === undefined || head !== onMain.get(page.slug) || head !== lastHash.get(page.slug)) {
      notLive.push(page.slug);
      continue;
    }
    cities[page.slug] = { lastmod: change.date, commit: change.sha, sha: cityContentHash(page) };
  }

  const manifest = {
    _about:
      "Generated by `npm run seo:lastmod` (scripts/seo/sitemap-lastmod.ts); do not edit by hand. lastmod = time of the merge into main that last changed the page's own copy; sha = hash of the page's runtime data, checked at build so an edited page drops its lastmod until this is re-run.",
    generatedFrom: `${MAIN}@${git("rev-parse", "--short", MAIN).trim()}`,
    cities,
  };
  writeFileSync(OUT, JSON.stringify(manifest, null, 2) + "\n");
  console.log(
    `sitemap-lastmod: ${commits} first-parent merges of ${MAIN} (${parsed} parsed), ${Object.keys(cities).length}/${CITY_PAGES.length} city pages dated` +
      (notLive.length ? `; not dated (differs from ${MAIN} or not on it yet): ${notLive.join(", ")}` : ""),
  );
}

await (BUILD ? buildMode() : defaultMode());
