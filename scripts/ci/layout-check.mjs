#!/usr/bin/env node
/**
 * LAYOUT CHECK: opens pages in a real browser and fails on sideways scrolling, broken images, console
 * errors (React hydration errors such as #418 included) and uncaught exceptions.
 *
 *   node scripts/ci/layout-check.mjs --base http://localhost:3000                      a sample of every page type
 *   node scripts/ci/layout-check.mjs --base http://localhost:3000 --all                every sitemap URL
 *   ... --paths /,/cart   --widths 320,1024   --tabs 4   --json report.json   --shard 1/3
 *
 * A browser is taken from $BROWSER_PATH, Chrome or Edge; no package is needed. Each page loads once, at the
 * first width, and is then resized. Only GET requests leave the browser, and analytics never do, so a run
 * writes nothing. For a local or CI build only: it refuses the production site.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const base = option("--base", "").replace(/\/$/, "");
const widths = option("--widths", "320,375,768,1024,1280,1440").split(",").map(Number);
const tabs = Number(option("--tabs", "4"));
if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(base)) {
  console.error("layout-check: --base must be a local server, for example http://localhost:3000");
  process.exit(2);
}

const BROWSERS = [
  process.env.BROWSER_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const ANALYTICS = ["*google-analytics*", "*googletagmanager*", "*doubleclick*", "*facebook*", "*clarity.ms*", "*/rest/v1/page_views*", "*/rest/v1/click_events*"];
/** Pages outside the sitemap that customers still use. */
const FUNNEL = ["/cart", "/checkout"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sitemapPaths() {
  const seen = new Set();
  const read = async (url) => {
    const xml = await (await fetch(url)).text();
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    if (/<sitemapindex/.test(xml)) for (const loc of locs) await read(base + new URL(loc).pathname);
    else for (const loc of locs) seen.add(new URL(loc).pathname);
  };
  await read(`${base}/sitemap.xml`);
  return [...seen];
}

/** Every fed product (they carry the buy buttons), and a few pages of each other section. */
async function samplePaths(all) {
  const feed = await (await fetch(`${base}/api/merchant-feed`)).text();
  const fed = [...feed.matchAll(/<g:link>([^<]+)<\/g:link>/g)].map((m) => new URL(m[1].trim()).pathname);
  const picked = new Set(["/", ...FUNNEL, ...fed]);
  const perSection = new Map();
  for (const path of all) {
    const parts = path.split("/").filter(Boolean);
    const section = parts.length > 1 ? `${parts[0]}/${parts.length}` : "top";
    const n = perSection.get(section) ?? 0;
    if (n < (section === "top" ? 12 : 4)) { picked.add(path); perSection.set(section, n + 1); }
  }
  return [...picked];
}

const measure = `(() => {
  const root = document.documentElement, limit = root.clientWidth;
  const wide = root.scrollWidth > limit
    ? [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > limit + 1; })
        .slice(-3).map((e) => e.tagName.toLowerCase() + "." + String(e.className?.baseVal ?? e.className).slice(0, 60))
    : [];
  return { scroll: root.scrollWidth, client: limit, wide };
})()`;
const brokenImages = `[...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.currentSrc).map((i) => i.currentSrc).slice(0, 5)`;

async function openTab(port) {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  let id = 0;
  const pending = new Map();
  const tab = { problems: [], loaded: () => {} };
  // A browser that crashes (out of memory, for example) must end the run, not leave it waiting.
  let lost = null;
  const gone = new Promise((_, reject) => { ws.onclose = () => { lost = new Error("the browser closed during the check"); reject(lost); for (const p of pending.values()) p.reject(lost); }; });
  gone.catch(() => {});
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    if (lost) { reject(lost); return; }
    pending.set(++id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const sendQuietly = (method, params) => { send(method, params).catch(() => {}); };
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { pending.get(m.id)?.resolve(m); pending.delete(m.id); return; }
    const p = m.params;
    if (m.method === "Fetch.requestPaused") {
      if (["GET", "HEAD"].includes(p.request.method)) sendQuietly("Fetch.continueRequest", { requestId: p.requestId });
      else sendQuietly("Fetch.failRequest", { requestId: p.requestId, errorReason: "BlockedByClient" });
    } else if (m.method === "Page.loadEventFired") tab.loaded();
    else if (m.method === "Runtime.exceptionThrown") tab.problems.push(`exception: ${(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text).slice(0, 300)}`);
    else if (m.method === "Runtime.consoleAPICalled" && p.type === "error") {
      const text = p.args.map((a) => a.value ?? a.description ?? "").join(" ");
      // Requests this check blocks itself also log a failed fetch.
      if (!/Failed to fetch|ERR_BLOCKED_BY_CLIENT/.test(text)) tab.problems.push(`console: ${text.slice(0, 300)}`);
    }
  };
  const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.result?.value;
  for (const domain of ["Page", "Runtime", "Network"]) await send(`${domain}.enable`);
  await send("Network.setBlockedURLs", { urls: ANALYTICS });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*" }] });
  const resize = (width) => send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });

  tab.check = async (path) => {
    tab.problems = [];
    await resize(widths[0]);
    const load = new Promise((r) => { tab.loaded = r; });
    await send("Page.navigate", { url: base + path });
    const timedOut = await Promise.race([load.then(() => false), sleep(45_000).then(() => true), gone]);
    const found = timedOut ? ["load: not finished after 45 s"] : [];
    await sleep(500); // hydration errors are reported just after load
    for (const width of widths) {
      await resize(width);
      await sleep(120);
      const m = await evaluate(measure);
      if (!m) found.push(`${width}px: could not be measured`);
      else if (m.scroll > m.client) found.push(`${width}px: scrolls sideways, ${m.scroll} px of content in ${m.client} px (${m.wide.join(" | ")})`);
    }
    for (const src of (await evaluate(brokenImages)) ?? []) found.push(`image did not load: ${src}`);
    return [...found, ...new Set(tab.problems)];
  };
  return tab;
}

const all = await sitemapPaths();
let paths = args.includes("--paths") ? option("--paths").split(",") : args.includes("--all") ? [...new Set([...all, ...FUNNEL])] : await samplePaths(all);
const [part, parts] = option("--shard", "1/1").split("/").map(Number);
paths = paths.filter((_, i) => i % parts === part - 1);

const executable = BROWSERS.find((p) => p && existsSync(p));
if (!executable) { console.error("layout-check: no Chrome or Edge found; set BROWSER_PATH"); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), "layout-check-"));
const browser = spawn(executable, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--disable-extensions", "--disable-gpu", ...(process.env.CI ? ["--no-sandbox"] : []), "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const endpoint = await new Promise((resolve, reject) => {
  let text = "";
  const timer = setTimeout(() => reject(new Error("the browser did not start in 30 s")), 30_000);
  browser.stderr.on("data", (d) => {
    text += d;
    const m = text.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:(\d+)\S+)/);
    if (m) { clearTimeout(timer); resolve({ url: m[1], port: m[2] }); }
  });
});

const report = {};
const queue = [...paths];
const started = Date.now();
try {
  await Promise.all(Array.from({ length: Math.min(tabs, queue.length) }, async () => {
    const tab = await openTab(endpoint.port);
    for (let path = queue.shift(); path !== undefined; path = queue.shift()) {
      report[path] = await tab.check(path);
      for (const p of report[path]) console.log(`FAIL  ${path}  ${p}`);
    }
  }));
} catch (e) {
  console.error(`layout-check: ${e.message}; ${Object.keys(report).length} of ${paths.length} pages were checked`);
  process.exitCode = 2;
} finally {
  // Browser.close ends every browser process; killing the parent leaves children behind on Windows.
  if (browser.exitCode === null && browser.signalCode === null) {
    const exited = new Promise((r) => browser.once("exit", r));
    const ws = new WebSocket(endpoint.url);
    await new Promise((r) => { ws.onopen = r; ws.onerror = r; });
    if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ id: 1, method: "Browser.close" }));
    await Promise.race([exited, sleep(8_000)]);
  }
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* temp folder */ }
}

const failed = Object.entries(report).filter(([, problems]) => problems.length > 0);
if (args.includes("--json")) writeFileSync(option("--json"), JSON.stringify(report, null, 1));
console.log(`${Object.keys(report).length} of ${paths.length} pages at ${widths.join(", ")} px in ${Math.round((Date.now() - started) / 1000)} s: ${failed.length} with problems`);
if (process.exitCode !== 2) process.exitCode = failed.length === 0 ? 0 : 1;
