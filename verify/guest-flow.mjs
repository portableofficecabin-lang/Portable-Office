// Guest checkout in a fresh browser profile: product page, Add to Cart, cart, reload, checkout, delivery PIN codes, up to an
// ENABLED Pay button, which it never clicks. Analytics are blocked; every request that is not a GET is failed and counted.
// Usage: node guest-flow.mjs <http://127.0.0.1:PORT> <width> <productPath> <price e.g. ₹3,54,000> <name> [pin,pin,...]
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import net from "node:net";
const freePort = () => new Promise((resolve, reject) => { const s = net.createServer(); s.once("error", reject); s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); }); });

const [base, width = "1440", PRODUCT, PRICE, NAME, pinArg = "560058,600032,400001"] = process.argv.slice(2);
const NAME_RE = new RegExp(NAME, "i");
const PINS = pinArg.split(",");
if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base ?? "")) throw new Error("local base URL only");
const BROWSER = process.env.BROWSER_PATH || ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
if (!BROWSER) throw new Error("no Chrome or Edge found; set BROWSER_PATH");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };

const port = await freePort();
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "guest-flow-"));
const br = spawn(BROWSER, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-extensions", ...(process.platform === "linux" ? ["--no-sandbox", "--disable-dev-shm-usage"] : []), "about:blank"], { stdio: "ignore" });
let targets;
for (let i = 0; i < 360; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.find((t) => t.type === "page")) break; } catch { /* not up yet */ } await sleep(250); }
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pend = new Map();
const consoleErrs = [];
const writes = [];
let nonGet = 0;
const liveHits = [];
const isLive = (u) => /portableofficecabin\.com/i.test(u) || /\/_next\/image\?url=https%3A%2F%2Fportableofficecabin\.com/i.test(u);
const navs = [];
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
ws.addEventListener("message", (msg) => {
  const m = JSON.parse(msg.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); return; }
  if (m.method === "Fetch.requestPaused") {
    const { requestId, request } = m.params;
  if (isLive(request.url)) { liveHits.push(`${request.method} ${request.url.slice(0, 120)}`); send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }); return; }
    if (request.method !== "GET" && request.method !== "HEAD") {
      nonGet++;
      if (request.method !== "OPTIONS") writes.push(`${request.method} ${request.url.slice(0, 100)}`);
      send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" });
    } else send("Fetch.continueRequest", { requestId });
  }
  if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) {
    consoleErrs.push(m.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 200));
  }
  if (m.method === "Runtime.exceptionThrown") consoleErrs.push("EXCEPTION " + (m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || "").slice(0, 200));
  if (m.method === "Page.frameNavigated" && !m.params.frame.parentId) navs.push(new URL(m.params.frame.url).pathname);
});
await send("Network.enable");
await send("Runtime.enable");
await send("Page.enable");
await send("Network.setBlockedURLs", { urls: ["*google-analytics*", "*googletagmanager*", "*/rest/v1/page_views*", "*/rest/v1/click_events*", "*doubleclick*", "*facebook*", "*clarity.ms*"] });
await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
await send("Emulation.setDeviceMetricsOverride", { width: Number(width), height: 900, deviceScaleFactor: 1, mobile: Number(width) < 768 });
const call = async (fn, ...args) => {
  const expr = `(${fn.toString()})(${args.map((a) => JSON.stringify(a)).join(",")})`;
  const r = (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result;
  if (r.exceptionDetails) console.log("  EVAL ERROR:", (r.exceptionDetails.exception?.description || r.exceptionDetails.text || "").slice(0, 200));
  return r.result?.value;
};
const go = async (p, wait = 5000) => { await send("Page.navigate", { url: base + p }); await sleep(wait); };
const waitFor = async (fn, ms = 20000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await call(fn)) return true; await sleep(300); } return false; };
const overflow = () => call(function () { return { sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth }; });

console.log(`\n=== guest flow ${PRODUCT} at ${width}px on ${base} ===`);
// 1. Product page
await go(PRODUCT, 6000);
const prod = await call(function (price) {
  const t = document.body.innerText.replace(/\s+/g, " ");
  const btn = [...document.querySelectorAll("button")].find((x) => /add to cart/i.test(x.textContent));
  const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent); } catch { return null; } });
  const flat = []; const walk = (n) => { if (Array.isArray(n)) n.forEach(walk); else if (n && typeof n === "object") { if (n["@type"]) flat.push(n); if (n["@graph"]) walk(n["@graph"]); } }; ld.forEach(walk);
  const product = flat.find((n) => n["@type"] === "Product");
  const offer = product && (Array.isArray(product.offers) ? product.offers[0] : product.offers);
  return {
    status: document.title,
    h1: document.querySelector("h1")?.textContent.trim(),
    priceVisible: t.includes(price),
    rupees: [...new Set(t.match(/₹\s?[\d,]+/g) || [])],
    addToCart: !!btn && !btn.disabled,
    workerRangeNearPrice: /50\s*[–-]\s*500/.test((document.querySelector("h1")?.parentElement?.parentElement?.innerText || "")),
    sizeChip: (t.match(/Size\s*:?\s*(G\+1[^|]{0,30})/) || [])[1] || null,
    claims: (t.match(/\bBIS\b|\bNBC\b|\bBOCW\b|\bEHS\b|\bESG\b|\d\s*m\/s|\bgsm\b|seismic/gi) || []),
    customSection: !!document.getElementById("custom-camps"),
    ldName: product?.name, ldPrice: offer?.price, ldCurrency: offer?.priceCurrency, ldAvail: offer?.availability,
    ldShipping: !!offer?.shippingDetails,
    signIn: /please sign in|login required/i.test(t),
  };
}, PRICE);
console.log("  product:", JSON.stringify(prod));
check(`product page loads (H1 ${NAME})`, NAME_RE.test(prod?.h1 || ""), prod?.h1);
check(`approved price ${PRICE} visible`, prod?.priceVisible === true, `₹ values on page: ${(prod?.rupees || []).join(" ")}`);
check("Add to Cart visible and enabled", prod?.addToCart === true);
check("no unsupported claim (BIS/NBC/BOCW/EHS/ESG/m/s/gsm/seismic) in visible text", (prod?.claims || []).length === 0, (prod?.claims || []).join(","));
check(`JSON-LD offer = ${PRICE} INR, InStock`, Number(prod?.ldPrice) === Number(PRICE.replace(/[^\d]/g, "")) && prod?.ldCurrency === "INR" && /InStock/.test(prod?.ldAvail || ""), `${prod?.ldPrice} ${prod?.ldCurrency} ${prod?.ldAvail} name="${prod?.ldName}"`);
let o = await overflow(); check("product page: no horizontal overflow", o.sw <= o.vw, `${o.sw}/${o.vw}`);

// 2. Add to Cart: wait until React has hydrated the button (it carries __reactProps$…), so a click on a
// busy machine is not a pre-hydration no-op. Logs how long hydration took.
const tH = Date.now();
const hydrated = await waitFor(function () { const b = [...document.querySelectorAll("button")].find((x) => /add to cart/i.test(x.textContent) && !x.disabled); return !!b && Object.keys(b).some((k) => k.startsWith("__reactProps$")); }, 30000);
console.log(`  Add to Cart hydrated: ${hydrated} after ${Date.now() - tH} ms (plus the 5 s page wait)`);
await call(function () { const b = [...document.querySelectorAll("button")].find((x) => /add to cart/i.test(x.textContent) && !x.disabled); b?.click(); return !!b; });
await sleep(2500);
const stored = await call(function () { return Object.keys(localStorage).filter((k) => /cart/i.test(k)).map((k) => ({ k, v: localStorage.getItem(k) })); });
check("guest cart stored in localStorage", (stored || []).some((s) => (s.v || "").length > 2), (stored || []).map((s) => `${s.k}=${(s.v || "").length}b`).join(" "));

// 3. Cart + reload persistence
await go("/cart", 5000);
await waitFor(function () { return !/Loading/i.test(document.body.innerText) && [...document.querySelectorAll("span")].some((x) => x.textContent.trim() === "Subtotal"); }, 15000);
const readCart = function (price, name) {
  const t = document.body.innerText.replace(/\s+/g, " ");
  const sub = [...document.querySelectorAll("span")].find((s) => s.textContent.trim() === "Subtotal");
  return { hasProduct: new RegExp(name, "i").test(t), empty: /Your cart is empty/i.test(t), subtotal: sub?.nextElementSibling?.textContent.trim() ?? null, priceShown: t.includes(price), signIn: /please sign in|login required/i.test(t) };
};
let cart = await call(readCart, PRICE, NAME);
check(`cart contains ${NAME}`, cart?.hasProduct === true && !cart?.empty, `subtotal ${cart?.subtotal}`);
check("cart: no sign-in requirement", cart?.signIn === false);
o = await overflow(); check("cart: no horizontal overflow", o.sw <= o.vw, `${o.sw}/${o.vw}`);
await send("Page.reload"); await sleep(5000);
cart = await call(readCart, PRICE, NAME);
check("guest cart survives reload", cart?.hasProduct === true && !cart?.empty);
check(`cart subtotal = ${PRICE}`, cart?.subtotal === PRICE, cart?.subtotal);

// 4. Checkout: no premature redirect, contact fields, PINs, totals, Pay enabled (never clicked)
navs.length = 0;
await go("/checkout", 2500);
const early = await call(function () { return location.pathname; });
await sleep(5000);
const ck = await call(function () {
  const t = document.body.innerText.replace(/\s+/g, " ");
  const items = [...document.querySelectorAll("span")].find((s) => /^Items \(incl/.test(s.textContent.trim()));
  return { path: location.pathname, signIn: /please sign in|login required/i.test(t), name: !!document.getElementById("name"), email: !!document.getElementById("email"), phone: !!document.getElementById("phone"), pin: !!document.getElementById("pincode"), items: items?.nextElementSibling?.textContent.trim() ?? null, install: (t.match(/[^.]{0,80}[Ii]nstallation[^.]{0,220}/) || [])[0] || null };
});
check("checkout does not redirect before/after hydration", early === "/checkout" && ck?.path === "/checkout" && !navs.includes("/cart"), `early=${early} late=${ck?.path} navs=${navs.join(">")}`);
check("checkout: no sign-in requirement", ck?.signIn === false);
check("contact fields render (name, email, phone, PIN)", ck?.name && ck?.email && ck?.phone && ck?.pin);
check(`checkout items = cart subtotal (${cart?.subtotal})`, ck?.items === cart?.subtotal, ck?.items);
console.log(`  installation text: ${ck?.install}`);
for (const pin of PINS) {
  await call(function (p) {
    const el = document.getElementById("pincode");
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    set.call(el, ""); el.dispatchEvent(new Event("input", { bubbles: true }));
    set.call(el, p); el.dispatchEvent(new Event("input", { bubbles: true }));
    return el.value;
  }, pin);
  const done = await waitFor(function () { const s = [...document.querySelectorAll("span")].find((x) => /^Transport/.test(x.textContent.trim())); return !!s && /₹|free/i.test(s.nextElementSibling?.textContent || ""); }, 15000);
  await sleep(600);
  const tot = await call(function () {
    const spans = [...document.querySelectorAll("span")];
    const tr = spans.find((s) => /^Transport/.test(s.textContent.trim()));
    const total = spans.find((s) => s.textContent.trim() === "TOTAL PAYABLE");
    const pay = [...document.querySelectorAll("button[type=submit]")].find((b) => /pay/i.test(b.textContent));
    const r = pay?.getBoundingClientRect();
    const etaM = (document.body.innerText.match(/Estimated delivery (\d+)\s*[–-]\s*(\d+) working days/) || []);
    return { eta: etaM[1] ? `${etaM[1]}–${etaM[2]}` : null, zone: tr?.textContent.trim(), transport: tr?.nextElementSibling?.textContent.trim(), total: total?.nextElementSibling?.textContent.trim(), pay: pay ? pay.textContent.trim() : null, payEnabled: pay ? !pay.disabled : false, payInView: r ? r.left >= 0 && r.right <= document.documentElement.clientWidth : false, sw: document.documentElement.scrollWidth, vw: document.documentElement.clientWidth };
  });
  const num = (s) => Number(String(s || "").replace(/[^\d]/g, "")) || 0;
  const wantEta = Object.fromEntries((process.env.EXPECT_ETA || "").split(",").filter(Boolean).map((kv) => kv.split(":")));
  if (wantEta[pin]) check(`PIN ${pin}: checkout estimated delivery = ${wantEta[pin]} working days`, tot?.eta === wantEta[pin], String(tot?.eta));
  const sumOk = num(tot?.total) === num(ck?.items) + (/free/i.test(tot?.transport || "") ? 0 : num(tot?.transport));
  check(`PIN ${pin}: transport computed, total = items + transport, Pay ENABLED (not clicked), no overflow`, done && sumOk && tot?.payEnabled && tot?.payInView && tot.sw <= tot.vw, `${tot?.zone} ${tot?.transport} | TOTAL ${tot?.total} | "${tot?.pay}"`);
}
const hydrationWarn = consoleErrs.filter((e) => /hydrat|#418|#423|#425|did not match|location is not defined/i.test(e));
check("no hydration / SSR location errors in console", hydrationWarn.length === 0, hydrationWarn.slice(0, 2).join(" || "));
if (consoleErrs.length) console.log(`  other console messages (${consoleErrs.length}): ${consoleErrs.slice(0, 4).join(" || ")}`);
check("no non-GET request sent (all blocked)", writes.length === 0, writes.join(", ") || `${nonGet} attempted incl. OPTIONS`);
check("no request to the live host (portableofficecabin.com, incl. /_next/image?url=https%3A%2F%2Fportableofficecabin.com)", liveHits.length === 0, liveHits.slice(0, 5).join(", "));

await send("Browser.close").catch(() => {}); await sleep(2500);
ws.close();
if (br.exitCode === null) { if (process.platform === "win32") { try { execFileSync("taskkill", ["/PID", String(br.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* already closed */ } } else br.kill("SIGKILL"); }
const passed = results.filter((r) => r.ok).length;
console.log(`\nRESULT ${width}px: ${passed}/${results.length} passed`);
process.exit(passed === results.length ? 0 : 1);
