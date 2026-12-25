import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { ASSEMBLY_BUSY_MESSAGE, assembleClips, chooseExportResolution } from "./assemble";
import { analysisConfigured, missingVideoEnv, readAnalysisEnv, selectedProviderId } from "./env";
import { providerStatus, resolveVideoProvider } from "./providers";
import { readBodyCapped } from "./server/body";
import { checkLimits, enforceRateLimit, readJson, type StudioContext } from "./server/context";
import {
  GLOBAL_LIMIT_MESSAGE,
  LIMIT_CHECK_FAILED_MESSAGE,
  LIMITS,
  addressHeaderName,
  addressKey,
  limitChecks,
  normaliseAddress,
} from "./server/guard";
import { renderSettings } from "./server/render";
import { defaultSettings, rateLimit } from "./server/repo";
import { SLOTS, slotsInUse, tryAcquireSlot } from "./server/slots";
import { aiAssistEnabled, allow4kExports, renderEnabled } from "./switch";

/**
 * The animation studio's abuse protections: the spending switches, the usage limits (session,
 * project, address, site-wide; failing closed), the body caps, the concurrency slots, the 4K rule
 * and the database lockdown migration.
 *
 * Made-up settings only, and `fetch` refuses every call: nothing here reaches a network, a
 * database or a provider. Counters are exercised through a fake RPC client.
 */

const NAMES = [
  "ANIMATION_STUDIO_ENABLED",
  "ANIMATION_STUDIO_AI_ASSIST_ENABLED",
  "ANIMATION_STUDIO_RENDER_ENABLED",
  "ANIMATION_STUDIO_ALLOW_4K",
  "ANIMATION_STUDIO_CLIENT_IP_HEADER",
  "GEMINI_API_KEY",
  "GOOGLE_VEO_API_KEY",
  "BUILDING_ANALYSIS_API_KEY",
  "VIDEO_PROVIDER",
  "VIDEO_PROVIDER_BASE_URL",
  "VIDEO_PROVIDER_API_KEY",
  "VIDEO_PROVIDER_WEBHOOK_SECRET",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
];
const ROOT = path.resolve(process.cwd());

let saved: Record<string, string | undefined> = {};
let realFetch: typeof fetch;
let fetchCalls: string[] = [];

beforeEach(() => {
  saved = Object.fromEntries(NAMES.map((n) => [n, process.env[n]]));
  for (const n of NAMES) delete process.env[n];
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key-protections-not-real";
  process.env.GEMINI_API_KEY = "test-gemini-key-protections-not-real";
  realFetch = globalThis.fetch;
  fetchCalls = [];
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    fetchCalls.push(String(input instanceof Request ? input.url : input));
    throw new Error("network is blocked in this test");
  }) as typeof fetch;
});

afterEach(() => {
  for (const n of NAMES) {
    if (saved[n] === undefined) delete process.env[n];
    else process.env[n] = saved[n];
  }
  globalThis.fetch = realFetch;
});

describe("the spending switches", () => {
  it("each is on only for exactly 1 (spaces around it ignored)", () => {
    const flags: Array<[string, () => boolean]> = [
      ["ANIMATION_STUDIO_AI_ASSIST_ENABLED", aiAssistEnabled],
      ["ANIMATION_STUDIO_RENDER_ENABLED", renderEnabled],
      ["ANIMATION_STUDIO_ALLOW_4K", allow4kExports],
    ];
    const values: Array<string | undefined> = [undefined, "", "0", "true", "yes", "on", "01", "1.0", "1", " 1 "];
    const seen = flags.map(([name, fn]) =>
      values.map((v) => {
        if (v === undefined) delete process.env[name];
        else process.env[name] = v;
        return fn();
      }),
    );
    const want = values.map((v) => v !== undefined && v.trim() === "1");
    expect(seen).toEqual([want, want, want]);
  });

  it("a Gemini key alone calls no model and selects no video provider", () => {
    expect({
      analysisEnv: readAnalysisEnv(),
      analysisConfigured: analysisConfigured(),
      provider: selectedProviderId(),
      resolved: resolveVideoProvider(),
      missing: missingVideoEnv(),
      configured: providerStatus().configured,
    }).toEqual({
      analysisEnv: null,
      analysisConfigured: false,
      provider: null,
      resolved: null,
      missing: ["ANIMATION_STUDIO_RENDER_ENABLED"],
      configured: false,
    });
  });

  it("each switch turns on only its own part", () => {
    process.env.ANIMATION_STUDIO_AI_ASSIST_ENABLED = "1";
    expect({ analysis: readAnalysisEnv() !== null, provider: selectedProviderId() }).toEqual({
      analysis: true,
      provider: null,
    });
    delete process.env.ANIMATION_STUDIO_AI_ASSIST_ENABLED;
    process.env.ANIMATION_STUDIO_RENDER_ENABLED = "1";
    expect({ analysis: readAnalysisEnv() !== null, provider: selectedProviderId(), missing: missingVideoEnv() }).toEqual({
      analysis: false,
      provider: "google-veo",
      missing: [],
    });
  });
});

describe("export resolution", () => {
  it("allows only known values, and 4K only with the provider AND the switch", () => {
    const pick = (requested: unknown, providerRenders4k: boolean, kind: "preview" | "final" = "final") =>
      chooseExportResolution({ kind, requested, saved: "1080p", providerRenders4k });
    const off = [pick("720p", true), pick("8k", true), pick(undefined, true), pick("4k", true), pick("4k", true, "preview")];
    process.env.ANIMATION_STUDIO_ALLOW_4K = "1";
    const on = [pick("4k", true), pick("4k", false)];
    expect({ off, on }).toEqual({ off: ["720p", "1080p", "1080p", "1080p", "720p"], on: ["4k", "1080p"] });
  });
});

describe("render resolution", () => {
  it("a project saved at 4K is rendered at 1080p unless 4K is allowed", () => {
    const at = (resolution: "720p" | "1080p" | "4k") => renderSettings({ ...defaultSettings(), resolution }).resolution;
    const off = [at("720p"), at("1080p"), at("4k")];
    process.env.ANIMATION_STUDIO_ALLOW_4K = "1";
    const on = [at("4k")];
    expect({ off, on }).toEqual({ off: ["720p", "1080p", "1080p"], on: ["4k"] });
  });
});

describe("the client address", () => {
  it("is normalised: IPv4 as it is, IPv6 by its /64, anything else as no address", () => {
    const cases: Array<[string | null, string | null]> = [
      ["203.0.113.7", "203.0.113.7"],
      [" 203.0.113.7 ", "203.0.113.7"],
      ["203.0.113.7:5555", "203.0.113.7"],
      ["::ffff:203.0.113.7", "203.0.113.7"],
      ["198.51.100.1, 203.0.113.7", "203.0.113.7"],
      ["2001:db8:1:2:3:4:5:6", "2001:0db8:0001:0002::/64"],
      ["2001:db8:1:2::9", "2001:0db8:0001:0002::/64"],
      ["[2001:db8:1:2:ffff::1]:443", "2001:0db8:0001:0002::/64"],
      ["fe80::1%eth0", "fe80:0000:0000:0000::/64"],
      ["::1", "0000:0000:0000:0000::/64"],
      ["64:ff9b::192.0.2.1", "0064:ff9b:0000:0000::/64"],
      ["not an address", null],
      ["999.1.1.1", null],
      ["", null],
      [null, null],
    ];
    expect(cases.map(([raw]) => [raw, normaliseAddress(raw)])).toEqual(cases);
  });

  it("is stored only as a keyed hash, and a missing one shares one bucket", () => {
    const a = addressKey("203.0.113.7", "secret-one");
    expect({
      shape: /^[0-9a-f]{32}$/.test(a),
      stable: addressKey("203.0.113.7", "secret-one") === a,
      holdsAddress: a.includes("203") || a.includes("113"),
      otherSecret: addressKey("203.0.113.7", "secret-two") === a,
      noAddress: addressKey(null, "secret-one"),
      noSecret: addressKey("203.0.113.7", null),
    }).toEqual({ shape: true, stable: true, holdsAddress: false, otherSecret: false, noAddress: "unknown", noSecret: "unknown" });
  });

  it("is read from X-Real-IP unless a valid header name is configured", () => {
    const seen: string[] = [addressHeaderName()];
    process.env.ANIMATION_STUDIO_CLIENT_IP_HEADER = "CF-Connecting-IP";
    seen.push(addressHeaderName());
    process.env.ANIMATION_STUDIO_CLIENT_IP_HEADER = "x real ip";
    seen.push(addressHeaderName());
    expect(seen).toEqual(["x-real-ip", "cf-connecting-ip", "x-real-ip"]);
  });
});

describe("the limits table", () => {
  it("keeps every per-session limit the routes had before", () => {
    const session = Object.fromEntries(
      Object.entries(LIMITS).map(([bucket, policy]) => [bucket, [policy.session.limit, policy.session.windowSeconds]]),
    );
    expect(session).toEqual({
      "project-create": [20, 3600],
      "project-duplicate": [10, 3600],
      "asset-upload": [60, 3600],
      analyze: [12, 3600],
      "improve-prompt": [60, 3600],
      comment: [60, 3600],
      export: [20, 3600],
      "render-submit": [10, 3600],
      "render-scene": [12, 86400],
    });
  });

  it("caps paid scene renders site-wide at 24 a day (change it deliberately)", () => {
    expect(LIMITS["render-scene"].global).toEqual({ limit: 24, windowSeconds: 86400 });
  });

  it("has a positive whole-number limit and window at every level", () => {
    const bad: string[] = [];
    for (const [bucket, policy] of Object.entries(LIMITS)) {
      for (const [scope, w] of Object.entries(policy)) {
        if (!w) continue;
        if (!Number.isInteger(w.limit) || w.limit < 1 || !Number.isInteger(w.windowSeconds) || w.windowSeconds < 60) {
          bad.push(`${bucket}.${scope}`);
        }
      }
    }
    expect(bad).toEqual([]);
  });

  it("checks session, project, address, then the site-wide total", () => {
    const who = { ownerSession: "S", addressKey: "A" };
    expect({
      withProject: limitChecks("analyze", who, "P").map((c) => `${c.scope}=${c.identity}`),
      noProjectPolicy: limitChecks("improve-prompt", who, "P").map((c) => c.scope),
      noProjectGiven: limitChecks("analyze", who).map((c) => c.scope),
    }).toEqual({
      withProject: ["session=s:S", "project=p:P", "address=a:A", "global=g"],
      noProjectPolicy: ["session", "address", "global"],
      noProjectGiven: ["session", "address", "global"],
    });
  });
});

/** A stand-in for the service-role client: answers animation_rate_limit_hit per key. */
function fakeAdmin(answer: (key: string) => { data?: unknown; error?: { message: string } } | "throw") {
  const keys: string[] = [];
  const admin = {
    rpc: async (fn: string, args: { p_key: string }) => {
      if (fn !== "animation_rate_limit_hit") throw new Error(`unexpected rpc ${fn}`);
      keys.push(args.p_key);
      const a = answer(args.p_key);
      if (a === "throw") throw new Error("connection reset");
      return { data: a.data ?? null, error: a.error ?? null };
    },
  };
  return { admin, keys };
}

function fakeCtx(admin: unknown): StudioContext {
  return { admin, ownerSession: "S", setCookie: null, userId: null, addressKey: "A" } as unknown as StudioContext;
}

describe("the usage counters", () => {
  it("rateLimit answers ok, limited or error, and an error is never ok", async () => {
    const run = async (a: Parameters<typeof fakeAdmin>[0]) =>
      rateLimit(fakeAdmin(a).admin as never, "analyze", "s:S", 12, 3600);
    expect([
      await run(() => ({ data: true })),
      await run(() => ({ data: false })),
      await run(() => ({ error: { message: "relation does not exist" } })),
      await run(() => ({ data: null })),
      await run(() => "throw"),
    ]).toEqual(["ok", "limited", "error", "error", "error"]);
  });

  it("counts every level when all allow, and lets the request through", async () => {
    const { admin, keys } = fakeAdmin(() => ({ data: true }));
    const res = await enforceRateLimit(fakeCtx(admin), "analyze", "route message", { projectId: "P" });
    expect({ res, keys }).toEqual({
      res: null,
      keys: ["analyze:s:S", "analyze:p:P", "analyze:a:A", "analyze:g"],
    });
  });

  it("stops at the first level that refuses, with the route's message", async () => {
    const { admin, keys } = fakeAdmin((k) => ({ data: !k.includes(":s:") }));
    const res = (await enforceRateLimit(fakeCtx(admin), "analyze", "route message", { projectId: "P" }))!;
    expect({ status: res.status, body: await res.json(), keys, cookie: res.headers.get("set-cookie") }).toEqual({
      status: 429,
      body: { error: "route message" },
      keys: ["analyze:s:S"],
      cookie: null,
    });
  });

  it("a used-up cleared-cookie visitor is still stopped by the address count", async () => {
    const { admin, keys } = fakeAdmin((k) => ({ data: !k.includes(":a:") }));
    const res = (await enforceRateLimit(fakeCtx(admin), "project-create", "route message"))!;
    expect({ status: res.status, keys }).toEqual({ status: 429, keys: ["project-create:s:S", "project-create:a:A"] });
  });

  it("says so when it is the site-wide daily total that is used up", async () => {
    const { admin } = fakeAdmin((k) => ({ data: !k.endsWith(":g") }));
    const res = (await enforceRateLimit(fakeCtx(admin), "export", "route message", { projectId: "P" }))!;
    expect({ status: res.status, body: await res.json() }).toEqual({ status: 429, body: { error: GLOBAL_LIMIT_MESSAGE } });
  });

  it("FAILS CLOSED: a counter that cannot be read refuses with 503, and nothing later is counted", async () => {
    const { admin, keys } = fakeAdmin((k) => (k.includes(":a:") ? { error: { message: "timeout" } } : { data: true }));
    const res = (await enforceRateLimit(fakeCtx(admin), "render-submit", "route message"))!;
    expect({ status: res.status, body: await res.json(), keys }).toEqual({
      status: 503,
      body: { error: LIMIT_CHECK_FAILED_MESSAGE },
      keys: ["render-submit:s:S", "render-submit:a:A"],
    });
  });

  it("the paid scene allowance reports which level refused", async () => {
    const byScope = async (refuse: string) =>
      checkLimits(fakeCtx(fakeAdmin((k) => ({ data: !k.includes(refuse) })).admin), "render-scene", "P");
    expect([await byScope(":p:"), await byScope(":g"), await byScope("nothing")]).toEqual([
      { ok: false, scope: "project" },
      { ok: false, scope: "global" },
      { ok: true },
    ]);
  });
});

/** A body stream that counts how many chunks were pulled from it. */
function countingStream(chunks: number, chunkBytes: number) {
  const state = { pulled: 0 };
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (state.pulled >= chunks) {
        controller.close();
        return;
      }
      state.pulled += 1;
      controller.enqueue(new Uint8Array(chunkBytes).fill(97));
    },
  });
  return { stream, state };
}

function streamRequest(stream: ReadableStream<Uint8Array>, headers: Record<string, string> = {}): Request {
  return new Request("http://127.0.0.1/api/animation-studio/x", {
    method: "POST",
    body: stream,
    headers,
    duplex: "half",
  } as RequestInit);
}

describe("request body caps", () => {
  it("refuses a declared over-size body without reading it", async () => {
    const { stream, state } = countingStream(100, 1024);
    const result = await readBodyCapped(streamRequest(stream, { "content-length": String(100 * 1024) }), 4096);
    expect({ result, pulled: state.pulled }).toEqual({ result: { ok: false, reason: "too-large" }, pulled: 0 });
  });

  it("stops reading an undeclared body as soon as it passes the cap", async () => {
    const { stream, state } = countingStream(1000, 1024);
    const result = await readBodyCapped(streamRequest(stream), 4096);
    expect(result).toEqual({ ok: false, reason: "too-large" });
    expect(state.pulled).toBeLessThanOrEqual(7);
  });

  it("returns a body under the cap byte for byte", async () => {
    const { stream } = countingStream(3, 1000);
    const result = await readBodyCapped(streamRequest(stream), 4096);
    expect({ ok: result.ok, size: result.ok ? result.bytes.byteLength : -1 }).toEqual({ ok: true, size: 3000 });
  });

  it("an upload read through the cap parses back to the same file and fields", async () => {
    const form = new FormData();
    const png = new Uint8Array(5000).map((_, i) => i % 251);
    form.set("file", new File([png], "exterior.png", { type: "image/png" }));
    form.set("role", "exterior");
    const request = new Request("http://127.0.0.1/x", { method: "POST", body: form });
    const raw = await readBodyCapped(request, 64 * 1024);
    if (!raw.ok) throw new Error(`read failed: ${raw.reason}`);
    const parsed = await new Response(raw.bytes, {
      headers: { "Content-Type": request.headers.get("content-type") ?? "" },
    }).formData();
    const file = parsed.get("file") as File;
    const back = new Uint8Array(await file.arrayBuffer());
    expect({
      name: file.name,
      type: file.type,
      size: file.size,
      same: back.every((b, i) => b === png[i]),
      role: parsed.get("role"),
    }).toEqual({ name: "exterior.png", type: "image/png", size: 5000, same: true, role: "exterior" });
  });

  it("readJson treats an over-size, malformed or empty body as no body", async () => {
    const json = (body: string) => new Request("http://127.0.0.1/x", { method: "POST", body });
    expect([
      await readJson(json(JSON.stringify({ title: "x".repeat(600 * 1024) }))),
      await readJson(json("{not json")),
      await readJson(json("")),
      await readJson(json(JSON.stringify({ title: "ok" }))),
    ]).toEqual([null, null, null, { title: "ok" }]);
  });
});

describe("concurrency slots", () => {
  it("hand out at most their size, and a slot comes back once", () => {
    const first = tryAcquireSlot("render", 1);
    const second = tryAcquireSlot("render", 1);
    first?.();
    first?.();
    const third = tryAcquireSlot("render", 1);
    const inUse = slotsInUse("render");
    third?.();
    expect({ first: first !== null, second, inUse, after: slotsInUse("render") }).toEqual({
      first: true,
      second: null,
      inUse: 1,
      after: 0,
    });
  });

  it("an export while another is encoding is refused before ffmpeg starts", async () => {
    const held = Array.from({ length: SLOTS.assemble }, () => tryAcquireSlot("assemble"));
    try {
      const result = await assembleClips([{ bytes: new Uint8Array(16), targetSeconds: 30, transition: "cut" }], {
        aspectRatio: "16:9",
        resolution: "1080p",
      });
      expect(result).toEqual({ ok: false, error: ASSEMBLY_BUSY_MESSAGE });
    } finally {
      for (const release of held) release?.();
    }
  });
});

describe("the provider webhook", () => {
  const load = async () => {
    const file = path.join(ROOT, "app", "api", "animation-studio", "webhooks", "[provider]", "route.ts");
    return (await import(pathToFileURL(file).href)) as { POST: (r: Request, c: unknown) => Promise<Response> };
  };
  const generic = () => {
    process.env.ANIMATION_STUDIO_ENABLED = "1";
    process.env.VIDEO_PROVIDER = "generic";
    process.env.VIDEO_PROVIDER_BASE_URL = "http://127.0.0.1:9";
    process.env.VIDEO_PROVIDER_API_KEY = "test-provider-key-not-real";
    process.env.VIDEO_PROVIDER_WEBHOOK_SECRET = "test-webhook-secret-not-real";
  };
  const post = (body: string) =>
    new Request("http://127.0.0.1/api/animation-studio/webhooks/generic", { method: "POST", body });

  it("is not there while rendering is off, and reads no body", async () => {
    generic();
    const { POST } = await load();
    const request = post("{}");
    const res = await POST(request, { params: Promise.resolve({ provider: "generic" }) });
    expect({ status: res.status, bodyUsed: request.bodyUsed }).toEqual({ status: 404, bodyUsed: false });
  });

  it("refuses an over-size body with 413, and still checks the signature of a normal one", async () => {
    generic();
    process.env.ANIMATION_STUDIO_RENDER_ENABLED = "1";
    const { POST } = await load();
    const big = await POST(post(JSON.stringify({ id: "x", pad: "y".repeat(100 * 1024) })), {
      params: Promise.resolve({ provider: "generic" }),
    });
    const small = await POST(post(JSON.stringify({ id: "x" })), { params: Promise.resolve({ provider: "generic" }) });
    expect({ big: big.status, small: small.status, outsideCalls: fetchCalls }).toEqual({
      big: 413,
      small: 401,
      outsideCalls: [],
    });
  });
});

describe("the database lockdown migration", () => {
  const sql = fs.readFileSync(
    path.join(ROOT, "supabase", "migrations", "20261225093000_animation_studio_access_lockdown.sql"),
    "utf8",
  );
  const code = sql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  const TABLES = [
    "animation_projects",
    "animation_assets",
    "animation_scenes",
    "animation_render_jobs",
    "animation_outputs",
    "animation_project_versions",
    "animation_project_comments",
    "animation_rate_limits",
  ];

  it("covers all eight studio tables, each guarded by to_regclass", () => {
    expect({
      missing: TABLES.filter((t) => !code.includes(`'${t}'`)),
      guarded: /if to_regclass\(format\('public\.%I', t\)\) is not null then/.test(code),
    }).toEqual({ missing: [], guarded: true });
  });

  it("revokes from anon and PUBLIC, and only the write privileges from authenticated", () => {
    expect({
      anon: code.includes("revoke all on table public.%I from anon"),
      publicRole: code.includes("revoke all on table public.%I from public"),
      authenticatedWrites: code.includes(
        "revoke insert, update, delete, truncate, references, trigger on table public.%I from authenticated",
      ),
      // revoke-all from authenticated only for the rate-limit table, which no admin policy reads
      rateLimitsOnly: /if t = 'animation_rate_limits' then\s+execute format\('revoke all on table public\.%I from authenticated', t\);/.test(code),
      keepsSelect: !/revoke[^;]*\bselect\b/i.test(code),
    }).toEqual({ anon: true, publicRole: true, authenticatedWrites: true, rateLimitsOnly: true, keepsSelect: true });
  });

  it("grants nothing and removes no data, table, policy or function", () => {
    expect({
      grant: /\bgrant\b/i.test(code),
      drop: /\bdrop\b/i.test(code),
      deleteRows: /\bdelete\s+from\b/i.test(code),
      truncateTable: /\btruncate\s+(table\s+)?public\./i.test(code),
      alter: /\balter\b/i.test(code),
    }).toEqual({ grant: false, drop: false, deleteRows: false, truncateTable: false, alter: false });
  });
});
