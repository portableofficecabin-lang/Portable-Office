#!/usr/bin/env node
/**
 * Merchant Center "Fetch now" from the command line (Merchant API, Data sources sub-API).
 *
 *   npm run merchant:fetch -- auth    one-time: sign in with the Google account that owns the
 *                                     Merchant Center account; stores a refresh token locally
 *   npm run merchant:fetch -- list    show the account's data sources (feeds) and their ids
 *   npm run merchant:fetch            ask Google to fetch the feed now (the primary feed, or
 *                                     MERCHANT_DATASOURCE_ID when set)
 *
 * Needs, in .env.local (gitignored):
 *   MERCHANT_ACCOUNT_ID          the Merchant Center account id (top right in Merchant Center)
 *   MERCHANT_OAUTH_CLIENT_ID     a Google Cloud OAuth client of type "Desktop app", in a project
 *   MERCHANT_OAUTH_CLIENT_SECRET with the Merchant API enabled; the signing-in account must be an
 *                                admin of the Merchant Center account
 *   MERCHANT_DATASOURCE_ID       optional: the data source id from `list`; omitted, the single
 *                                primary product feed is used
 *
 * The refresh token is kept in .merchant-api-token.local (gitignored by *.local). Delete that
 * file to sign out. Nothing here is a Next.js build input; the site never reads these values.
 * Uses Node built-ins only.
 */
import { createServer } from "node:http";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes, createHash } from "node:crypto";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const TOKEN_FILE = resolve(ROOT, ".merchant-api-token.local");
const SCOPE = "https://www.googleapis.com/auth/content";
const API = "https://merchantapi.googleapis.com/datasources/v1";
const API_FALLBACK = "https://merchantapi.googleapis.com/datasources/v1beta";
const REDIRECT_PORT = 53682;

function loadEnv() {
  for (const name of [".env.local", ".env"]) {
    const file = resolve(ROOT, name);
    if (!existsSync(file)) continue;
    for (const raw of readFileSync(file, "utf8").split(/\r?\n/)) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const eq = line.indexOf("=");
      if (eq < 0) continue;
      const key = line.slice(0, eq).trim();
      let value = line.slice(eq + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      if (!(key in process.env)) process.env[key] = value;
    }
  }
}

function need(key) {
  const v = process.env[key];
  if (!v) {
    console.error(`Missing ${key}. Add it to .env.local (see the header of scripts/merchant-fetch-now.mjs).`);
    process.exit(2);
  }
  return v;
}

async function tokenRequest(params) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params).toString(),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(`token endpoint ${res.status}: ${body.error_description ?? body.error ?? JSON.stringify(body)}`);
  return body;
}

async function auth() {
  const clientId = need("MERCHANT_OAUTH_CLIENT_ID");
  const clientSecret = need("MERCHANT_OAUTH_CLIENT_SECRET");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const state = randomBytes(16).toString("hex");
  const redirect = `http://127.0.0.1:${REDIRECT_PORT}/`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirect,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    code_challenge: challenge,
    code_challenge_method: "S256",
    state,
  }).toString();

  const code = await new Promise((resolveCode, reject) => {
    const server = createServer((req, res) => {
      const u = new URL(req.url, redirect);
      if (u.pathname !== "/") { res.writeHead(404).end(); return; }
      const err = u.searchParams.get("error");
      if (err) { res.writeHead(200, { "content-type": "text/plain" }).end(`Sign-in failed: ${err}. You can close this tab.`); server.close(); reject(new Error(err)); return; }
      if (u.searchParams.get("state") !== state) { res.writeHead(400).end("state mismatch"); return; }
      res.writeHead(200, { "content-type": "text/plain" }).end("Signed in. You can close this tab and return to the terminal.");
      server.close();
      resolveCode(u.searchParams.get("code"));
    });
    server.listen(REDIRECT_PORT, "127.0.0.1", () => {
      console.log("Open this link in your browser and sign in with the Merchant Center owner account:\n\n" + url.toString() + "\n\nWaiting for Google to send the code back...");
    });
    server.on("error", reject);
  });

  const tok = await tokenRequest({
    client_id: clientId,
    client_secret: clientSecret,
    code,
    code_verifier: verifier,
    grant_type: "authorization_code",
    redirect_uri: redirect,
  });
  if (!tok.refresh_token) throw new Error("Google returned no refresh token; remove the app's access at myaccount.google.com/permissions and run auth again.");
  writeFileSync(TOKEN_FILE, JSON.stringify({ refresh_token: tok.refresh_token, saved: new Date().toISOString() }) + "\n", { mode: 0o600 });
  console.log(`Saved the refresh token to ${TOKEN_FILE}. Run \`npm run merchant:fetch -- list\` next.`);
}

async function accessToken() {
  if (!existsSync(TOKEN_FILE)) {
    console.error("Not signed in yet: run `npm run merchant:fetch -- auth` first.");
    process.exit(2);
  }
  const { refresh_token } = JSON.parse(readFileSync(TOKEN_FILE, "utf8"));
  const tok = await tokenRequest({
    client_id: need("MERCHANT_OAUTH_CLIENT_ID"),
    client_secret: need("MERCHANT_OAUTH_CLIENT_SECRET"),
    refresh_token,
    grant_type: "refresh_token",
  });
  return tok.access_token;
}

async function api(path, init = {}) {
  const token = await accessToken();
  for (const base of [API, API_FALLBACK]) {
    const res = await fetch(base + path, { ...init, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", ...(init.headers ?? {}) } });
    if (res.status === 404 && base === API) continue;
    const text = await res.text();
    const body = text ? JSON.parse(text) : {};
    if (!res.ok) throw new Error(`${init.method ?? "GET"} ${base}${path} -> ${res.status}: ${body.error?.message ?? text}`);
    return body;
  }
  throw new Error("unreachable");
}

async function listSources() {
  const account = need("MERCHANT_ACCOUNT_ID");
  const body = await api(`/accounts/${account}/dataSources`);
  const sources = body.dataSources ?? [];
  if (!sources.length) { console.log("No data sources on this account."); return []; }
  for (const s of sources) {
    const kind = s.primaryProductDataSource ? "primary product feed" : s.supplementalProductDataSource ? "supplemental feed" : "other";
    const id = s.dataSourceId ?? s.name?.split("/").pop();
    console.log(`${id}\t${kind}\t${s.displayName ?? ""}\t${s.input ?? ""}`);
  }
  return sources;
}

async function fetchNow() {
  const account = need("MERCHANT_ACCOUNT_ID");
  let id = process.env.MERCHANT_DATASOURCE_ID;
  if (!id) {
    const sources = (await listSources()).filter((s) => s.primaryProductDataSource);
    if (sources.length !== 1) {
      console.error(`\nFound ${sources.length} primary product feeds; set MERCHANT_DATASOURCE_ID in .env.local to the one to fetch.`);
      process.exit(2);
    }
    id = sources[0].dataSourceId ?? sources[0].name.split("/").pop();
  }
  await api(`/accounts/${account}/dataSources/${id}:fetch`, { method: "POST", body: "{}" });
  console.log(`Fetch requested for data source ${id}. Merchant Center pulls the feed within a few minutes; check Products > Data sources for the result.`);
}

loadEnv();
const cmd = process.argv[2] ?? "fetch";
const run = { auth, list: listSources, fetch: fetchNow }[cmd];
if (!run) { console.error("Usage: merchant-fetch-now.mjs [auth|list|fetch]"); process.exit(2); }
run().catch((e) => { console.error(e.message); process.exit(1); });
