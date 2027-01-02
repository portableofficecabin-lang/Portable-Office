// Opens pages of a local build in a fresh headless browser profile. Analytics are blocked; every request that is not a GET
// and every request to the live site is failed and counted.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const decoded = (u) => { try { return decodeURIComponent(u); } catch { return u; } };
const freePort = () => new Promise((resolve, reject) => { const s = net.createServer(); s.once("error", reject); s.listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => resolve(port)); }); });

export async function openBrowser(base, { width = 1440, block = [] } = {}) {
  if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(base ?? "")) throw new Error("local base URL only");
  const exe = process.env.BROWSER_PATH || ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"].find((p) => fs.existsSync(p));
  if (!exe) throw new Error("no Chrome or Edge found; set BROWSER_PATH");
  const port = await freePort(), profile = fs.mkdtempSync(path.join(os.tmpdir(), "list-check-"));
  const br = spawn(exe, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-sync", "--disable-extensions", ...(process.platform === "linux" ? ["--no-sandbox", "--disable-dev-shm-usage"] : []), "about:blank"], { stdio: "ignore" });
  let tab; for (let i = 0; i < 240 && !tab; i++) { try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ } if (!tab) await sleep(250); }
  if (!tab) throw new Error("the browser did not start");
  const ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener("open", r, { once: true }));
  let n = 0; const pending = new Map(), writes = [], live = [], send = (method, params = {}) => new Promise((r) => { const i = ++n; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ws.addEventListener("message", (msg) => { const m = JSON.parse(msg.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return; }
    if (m.method !== "Fetch.requestPaused") return;
    const { requestId, request } = m.params, isLive = /portableofficecabin\.com/i.test(decoded(request.url)), isRead = request.method === "GET" || request.method === "HEAD";
    if (isLive) live.push(`${request.method} ${request.url.slice(0, 120)}`);
    if (!isRead && request.method !== "OPTIONS") writes.push(`${request.method} ${request.url.slice(0, 100)}`);
    if (isLive || !isRead) send("Fetch.failRequest", { requestId, errorReason: "BlockedByClient" }); else send("Fetch.continueRequest", { requestId }); });
  for (const d of ["Network", "Runtime", "Page"]) await send(`${d}.enable`);
  await send("Network.setBlockedURLs", { urls: ["*google-analytics*", "*googletagmanager*", "*/rest/v1/page_views*", "*/rest/v1/click_events*", "*doubleclick*", "*facebook*", "*clarity.ms*", ...block] });
  await send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] });
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
  const call = async (fn, ...args) => { const r = (await send("Runtime.evaluate", { expression: `(${fn})(${args.map((a) => JSON.stringify(a)).join(",")})`, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result?.value; };
  return { writes, live, call, go: (p) => send("Page.navigate", { url: base + p }),
    /** Repeats fn(arg) in the page until it is true; a page that is still changing counts as "not yet". */
    waitFor: async (fn, arg, ms = 30_000) => { for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(200)) { try { if (await call(fn, arg)) return true; } catch { /* changing */ } } return false; },
    close: async () => { await Promise.race([send("Browser.close"), sleep(3000)]); await sleep(500); ws.close(); if (br.exitCode === null) { if (process.platform === "win32") { try { execFileSync("taskkill", ["/PID", String(br.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* already closed */ } } else br.kill("SIGKILL"); } try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* the system cleans its temporary folder */ } } };
}
