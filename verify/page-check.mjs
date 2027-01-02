// Browser check of one enquiry-only product page on a local production build, with a fresh browser profile per width.
// Analytics are blocked, every request that is not a GET is failed and counted, and no form is ever submitted.
// Usage: node page-check.mjs <http://127.0.0.1:PORT> <pages.json> <id> <screenshot folder> [widths]
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const [base, list, id, SHOTS, widthArg = "320,360,390,430,768,1440"] = process.argv.slice(2);
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base ?? "")) throw new Error("local base URL only");
const E = JSON.parse(fs.readFileSync(list, "utf8")).pages[id];
if (!E) throw new Error(`no page ${id} in ${list}`);
fs.mkdirSync(SHOTS, { recursive: true });
const BROWSER = process.env.BROWSER_PATH || ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
if (!BROWSER) throw new Error("no Chrome or Edge found; set BROWSER_PATH");
const decoded = (u) => { try { return decodeURIComponent(u); } catch { return u; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => { results.push(!!ok); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`); };
const freePort = () => new Promise((resolve, reject) => { const s = net.createServer(); s.once("error", reject); s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); }); });

const first = await fetch(base + E.path, { redirect: "manual" });
console.log(`\n${E.path}: HTTP ${first.status}`);
check("the page answers 200", first.status === 200);
const map = await fetch(`${base}/sitemap.xml`, { redirect: "manual" });
check("the page is in the sitemap", map.status === 200 && (await map.text()).includes(`<loc>https://portableofficecabin.com${E.path}</loc>`), `HTTP ${map.status}`);

for (const width of widthArg.split(",").map(Number)) {
  const port = await freePort();
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "page-check-"));
  const br = spawn(BROWSER, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-extensions", ...(process.platform === "linux" ? ["--no-sandbox", "--disable-dev-shm-usage"] : []), "about:blank"], { stdio: "ignore" });
  let tab;
  for (let i = 0; i < 240 && !tab; i++) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ } if (!tab) await sleep(250); }
  if (!tab) throw new Error("the browser did not start");
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let n = 0; const pending = new Map(), errors = [], writes = [], bad = [], live = [];
  const send = (method, params = {}) => new Promise((r) => { const i = ++n; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ws.addEventListener("message", (msg) => {
    const m = JSON.parse(msg.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method === "Fetch.requestPaused") {
      const { requestId, request } = m.params, isLive = /portableofficecabin\.com/i.test(decoded(request.url)), isRead = request.method === "GET" || request.method === "HEAD";
      if (isLive) live.push(`${request.method} ${request.url.slice(0, 120)}`);
      if (!isRead && request.method !== "OPTIONS") writes.push(`${request.method} ${request.url.slice(0, 100)}`);
      if (isLive || !isRead) send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }); else send("Fetch.continueRequest", { requestId });
    }
    if (m.method === "Network.responseReceived") { const r = m.params.response; if (r.status >= 400 && r.url.startsWith(base)) bad.push(`${r.status} ${r.url.slice(base.length, base.length + 120)}`); }
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) errors.push(m.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200));
    if (m.method === "Runtime.exceptionThrown") errors.push(`EXCEPTION ${(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || "").slice(0, 200)}`);
  });
  for (const d of ["Network", "Runtime", "Page"]) await send(`${d}.enable`);
  await send("Network.setBlockedURLs", { urls: ["*google-analytics*", "*googletagmanager*", "*/rest/v1/page_views*", "*/rest/v1/click_events*", "*doubleclick*", "*facebook*", "*clarity.ms*"] });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
  const call = async (fn, ...args) => { const r = (await send("Runtime.evaluate", { expression: `(${fn})(${args.map((a) => JSON.stringify(a)).join(",")})`, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
  console.log(`\n--- ${width} px`);
  await send("Page.navigate", { url: base + E.path });
  await sleep(5000);
  // Scroll through the page so that lazy images load, then go back to the top.
  await call(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 120)); } scrollTo(0, 0); });
  await sleep(1500);
  const p = await call((e) => {
    const t = document.body.innerText.replace(/\s+/g, " "), ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent);
    // Every rupee figure in the page, hidden text included. Cards that link to other products are left out.
    const copy = document.body.cloneNode(true); copy.querySelectorAll("script, style, noscript, template").forEach((x) => x.remove());
    copy.querySelectorAll('a[href*="/products/"]').forEach((a) => { if (new URL(a.getAttribute("href"), location.origin).pathname !== e.path) a.remove(); }); copy.querySelectorAll("*").forEach((x) => x.append(" "));
    const labels = [...document.querySelectorAll("button, a")].map((b) => ({ text: b.textContent.trim(), href: b.getAttribute("href") }));
    const src = (i) => decodeURIComponent(i.currentSrc || i.src), pics = e.images.map((f) => { const all = [...document.querySelectorAll("img")].filter((i) => src(i).includes(`/${f}`)); return { f, shown: all.length, broken: all.filter((i) => i.complete && !i.naturalWidth).length, loaded: all.some((i) => i.complete && i.naturalWidth) }; });
    return { title: document.title, h1: [...document.querySelectorAll("h1")].map((h) => h.textContent.trim()), canonical: document.querySelector('link[rel="canonical"]')?.href, robots: document.querySelector('meta[name="robots"]')?.content ?? "", description: document.querySelector('meta[name="description"]')?.content ?? "",
      rupees: [...new Set((copy.textContent.match(/₹\s?\d[\d,]*/g) ?? []).map((x) => x.replace(/\s/g, "").replace(/,+$/, "")))], priceSeen: t.includes(e.price), pill: t.includes("Available to Order"), cart: labels.filter((l) => /add to cart|buy now/i.test(l.text)).map((l) => l.text), whatsapp: labels.some((l) => /whatsapp/i.test(l.text)), phone: labels.some((l) => l.href?.startsWith("tel:")),
      quote: [...document.querySelectorAll("a[data-site-quote]")].map((a) => ({ text: a.textContent.trim(), slug: a.dataset.siteQuote, to: new URL(a.href).pathname })), badges: [...(t.match(/concept view|reference image|ai-generated/gi) ?? []), ...[...document.querySelectorAll("img[title], [data-image-title]")].map((i) => i.title).filter((x) => /concept view|reference image|ai-generated/i.test(x))], note: !e.note || t.includes(e.note), offer: ld.some((x) => /"offers"|"Offer"|"price"\s*:/.test(x)), ldOk: ld.length > 0 && ld.every((x) => { try { JSON.parse(x); return true; } catch { return false; } }), pics, blocked: t.match(/please sign in|login required|free (delivery|shipping)/gi) ?? [],
      tables: [...document.querySelectorAll("table")].map((tb) => { let b = tb.parentElement; while (b && b !== document.body && !/auto|scroll/.test(getComputedStyle(b).overflowX)) b = b.parentElement; const scrolls = b && b !== document.body; return { scrolls: !!scrolls, over: tb.scrollWidth - tb.parentElement.clientWidth, clipped: [...tb.querySelectorAll("td, th")].filter((c) => c.scrollWidth > c.clientWidth + 1).length }; }) };
  }, E);
  const overflow = () => call(() => ({ page: document.documentElement.scrollWidth, screen: document.documentElement.clientWidth }));
  check("title, canonical and indexing", p.title === E.title && p.canonical === `https://portableofficecabin.com${E.path}` && !/noindex/i.test(p.robots), `${p.title} | ${p.canonical} | ${p.robots}`);
  check("search description is present", p.description.length >= 50 && p.description.length <= 170, `${p.description.length} characters`);
  check("one heading, as expected", p.h1.length === 1 && p.h1[0] === E.h1, p.h1.join(" | "));
  check(`price ${E.price} is shown and no unexpected price is on the page`, p.priceSeen && p.rupees.length === E.rupees.length && p.rupees.every((x) => E.rupees.includes(x)), `${p.rupees.join(" ")}; expected ${E.rupees.join(" ")}`);
  check("Available to Order; WhatsApp and phone links", p.pill && p.whatsapp && p.phone);
  check("no Add to Cart or Buy Now", p.cart.length === 0, p.cart.join(", "));
  check(E.quote ? `"${E.quote}" leads to the enquiry page` : "no quote button, as in the approved copy", E.quote ? p.quote.length > 0 && p.quote.every((q) => q.text === E.quote && q.to === "/contact" && E.path.endsWith(`/${q.slug}`)) : p.quote.length === 0, JSON.stringify(p.quote));
  check("structured data is valid and has no offer or price", p.ldOk && !p.offer);
  check("every product image loads", p.pics.every((x) => x.loaded && !x.broken), p.pics.map((x) => `${x.f} ${x.loaded ? "ok" : "NOT LOADED"}${x.broken ? ` broken ${x.broken}` : ""}`).join(", "));
  if (E.note) check("the gallery note is shown", p.note);
  check("no image badge or label", p.badges.length === 0, p.badges.join(" | "));
  check("no sign-in or free-delivery wording", p.blocked.length === 0, p.blocked.join(", "));
  check("tables fit, or scroll inside their own box", p.tables.every((x) => x.scrolls || (x.over <= 0 && x.clipped === 0)), JSON.stringify(p.tables));
  let o = await overflow(); check("no sideways scrolling", o.page <= o.screen, `${o.page}/${o.screen}`);
  const faq = await call(async () => { const h = [...document.querySelectorAll("h2")].find((x) => /frequently asked|faq/i.test(x.textContent)); const b = h && [...document.querySelectorAll('button[aria-expanded="false"]')].find((x) => h.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING); if (!b) return null; b.scrollIntoView({ block: "center" }); for (let i = 0; i < 100 && !Object.keys(b).some((k) => k.startsWith("__reactProps$")); i++) await new Promise((r) => setTimeout(r, 300)); b.click(); await new Promise((r) => setTimeout(r, 800)); return { open: b.getAttribute("aria-expanded") === "true", text: (document.getElementById(b.getAttribute("aria-controls"))?.innerText ?? "").trim().length }; });
  check("the first FAQ opens", faq?.open && faq.text > 0, JSON.stringify(faq));
  o = await overflow(); check("no sideways scrolling with the FAQ open", o.page <= o.screen, `${o.page}/${o.screen}`);
  const hydration = errors.filter((x) => /hydrat|#418|#423|#425|did not match|location is not defined/i.test(x));
  check("no hydration or server-rendering errors", hydration.length === 0, hydration.slice(0, 2).join(" || "));
  if (errors.length) console.log(`  console messages (${errors.length}): ${errors.slice(0, 4).join(" || ")}`);
  check("no failed page files", bad.length === 0, bad.slice(0, 4).join(", "));
  check("nothing was sent, and the live site was not contacted", writes.length === 0 && live.length === 0, [...writes, ...live].slice(0, 4).join(", "));
  await call(() => scrollTo(0, 0));
  const size = (await send("Page.getLayoutMetrics")).result.cssContentSize, shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 60, captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: Math.min(Math.ceil(size.height), 16000), scale: 1 } });
  if (shot.result?.data) fs.writeFileSync(path.join(SHOTS, `${id}-${width}.jpg`), Buffer.from(shot.result.data, "base64"));
  await Promise.race([send("Browser.close"), sleep(3000)]); await sleep(500); ws.close();
  if (br.exitCode === null) { if (process.platform === "win32") { try { execFileSync("taskkill", ["/PID", String(br.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* already closed */ } } else br.kill("SIGKILL"); }
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* the system cleans its temporary folder */ }
}
const passed = results.filter(Boolean).length;
console.log(`\nRESULT page ${id}: ${passed}/${results.length} passed`);
process.exit(passed === results.length ? 0 : 1);
