import { describe, it, expect, beforeEach, afterEach } from "vitest";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { NextRequest } from "next/server";

import { STUDIO_OFF_MESSAGE, studioEnabled } from "./switch";
import { studioClient } from "./server/repo";
import { readOnlyContext, studioContext } from "./server/context";

/**
 * The animation studio's server-side on/off switch (ANIMATION_STUDIO_ENABLED, exactly "1").
 *
 * Every test sets made-up Supabase and Gemini settings first, so a 503 can only come from the
 * switch, never from a missing variable. `fetch` is replaced by a recorder that refuses every
 * call: a switched-off studio must not reach the database, storage or any provider at all.
 * Nothing here touches a network or a real credential.
 */

const TEST_ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key-studio-switch-not-real",
  GEMINI_API_KEY: "test-gemini-key-studio-switch-not-real",
} as const;
const NAMES = [...Object.keys(TEST_ENV), "ANIMATION_STUDIO_ENABLED"];
const SLUG = "0123456789abcdef01234567";

const ROOT = path.resolve(process.cwd());
const ROUTES: Array<{ file: string; methods: string[]; offStatus: number }> = [
  { file: "config/route.ts", methods: ["GET"], offStatus: 503 },
  { file: "projects/route.ts", methods: ["GET", "POST"], offStatus: 503 },
  { file: "projects/[id]/route.ts", methods: ["GET", "PATCH", "DELETE"], offStatus: 503 },
  { file: "projects/[id]/analyze/route.ts", methods: ["POST"], offStatus: 503 },
  { file: "projects/[id]/assets/route.ts", methods: ["POST", "DELETE"], offStatus: 503 },
  { file: "projects/[id]/comments/route.ts", methods: ["GET", "POST", "PATCH"], offStatus: 503 },
  { file: "projects/[id]/duplicate/route.ts", methods: ["POST"], offStatus: 503 },
  { file: "projects/[id]/export/route.ts", methods: ["POST"], offStatus: 503 },
  { file: "projects/[id]/improve-prompt/route.ts", methods: ["POST"], offStatus: 503 },
  { file: "projects/[id]/render/route.ts", methods: ["GET", "POST", "DELETE"], offStatus: 503 },
  { file: "projects/[id]/share/route.ts", methods: ["POST", "DELETE"], offStatus: 503 },
  { file: "projects/[id]/summary/route.ts", methods: ["GET"], offStatus: 503 },
  { file: "projects/[id]/versions/route.ts", methods: ["GET", "POST"], offStatus: 503 },
  { file: "webhooks/[provider]/route.ts", methods: ["POST"], offStatus: 404 },
];

let saved: Record<string, string | undefined> = {};
let realFetch: typeof fetch;
let fetchCalls: string[] = [];
let fetchAnswer: (() => Response) | null = null;

beforeEach(() => {
  saved = Object.fromEntries(NAMES.map((n) => [n, process.env[n]]));
  Object.assign(process.env, TEST_ENV);
  delete process.env.ANIMATION_STUDIO_ENABLED;
  realFetch = globalThis.fetch;
  fetchCalls = [];
  fetchAnswer = null;
  globalThis.fetch = (async (input: RequestInfo | URL) => {
    fetchCalls.push(String(input instanceof Request ? input.url : input));
    if (fetchAnswer) return fetchAnswer();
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

describe("studioEnabled", () => {
  it("is on only for exactly 1 (spaces around it ignored)", () => {
    const cases: Array<[string | undefined, boolean]> = [
      [undefined, false],
      ["", false],
      ["0", false],
      ["true", false],
      ["yes", false],
      ["on", false],
      ["01", false],
      ["1.0", false],
      ["11", false],
      ["1", true],
      [" 1 ", true],
    ];
    const seen = cases.map(([value]) => {
      if (value === undefined) delete process.env.ANIMATION_STUDIO_ENABLED;
      else process.env.ANIMATION_STUDIO_ENABLED = value;
      return [value, studioEnabled()];
    });
    expect(seen).toEqual(cases);
  });

  it("the off message names no variable", () => {
    expect(/[A-Z]{2,}_[A-Z]/.test(STUDIO_OFF_MESSAGE)).toBe(false);
  });
});

describe("studioClient and the route context", () => {
  it("gives no database client while off, even with every setting present", () => {
    expect(studioClient()).toBeNull();
    process.env.ANIMATION_STUDIO_ENABLED = "1";
    // The test shim defines a browser-like `window`, which the admin client refuses on purpose.
    const g = globalThis as { window?: unknown };
    const win = g.window;
    delete g.window;
    try {
      expect(studioClient() === null).toBe(false);
    } finally {
      g.window = win;
    }
  });

  it("studioContext answers 503 with the off message, sets no cookie, calls nothing", async () => {
    const res = await studioContext();
    expect(res instanceof Response).toBe(true);
    const r = res as Response;
    expect({ status: r.status, body: await r.json(), cookie: r.headers.get("set-cookie") }).toEqual({
      status: 503,
      body: { error: STUDIO_OFF_MESSAGE },
      cookie: null,
    });
    expect(fetchCalls).toEqual([]);
  });

  it("readOnlyContext answers 503 with the off message", async () => {
    const res = await readOnlyContext();
    expect(res instanceof Response).toBe(true);
    expect({ status: (res as Response).status, body: await (res as Response).json() }).toEqual({
      status: 503,
      body: { error: STUDIO_OFF_MESSAGE },
    });
  });
});

describe("all 14 /api/animation-studio route files while switched off", () => {
  // 24 handlers in 14 files.
  it("answer 503 (the webhook 404), set no cookie and make no outside call", async () => {
    const results: string[] = [];
    let handlers = 0;
    for (const route of ROUTES) {
      const file = path.join(ROOT, "app", "api", "animation-studio", route.file);
      const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
      for (const method of route.methods) {
        const handler = mod[method];
        if (typeof handler !== "function") {
          results.push(`${route.file} ${method}: no such handler`);
          continue;
        }
        handlers += 1;
        const request = new Request(`http://127.0.0.1/api/animation-studio/${route.file}`, {
          method,
          headers: method === "GET" ? {} : { "content-type": "application/json" },
          body: method === "GET" ? undefined : JSON.stringify({ title: "switch test", prompt: "x" }),
        });
        const res = (await (handler as (r: Request, c: unknown) => Promise<Response>)(request, {
          params: Promise.resolve({ id: SLUG, provider: "generic" }),
        })) as Response;
        const body = (await res.json()) as { error?: string };
        const want = route.offStatus === 503 ? STUDIO_OFF_MESSAGE : "Not found.";
        const ok = res.status === route.offStatus && body.error === want && res.headers.get("set-cookie") === null;
        if (!ok) results.push(`${route.file} ${method}: ${res.status} ${JSON.stringify(body)} cookie=${res.headers.get("set-cookie")}`);
      }
    }
    expect({ handlers, problems: results, outsideCalls: fetchCalls }).toEqual({
      handlers: 24,
      problems: [],
      outsideCalls: [],
    });
  });

  it("the config route reports nothing about the server while off", async () => {
    const file = path.join(ROOT, "app", "api", "animation-studio", "config", "route.ts");
    const { GET } = (await import(pathToFileURL(file).href)) as { GET: () => Promise<Response> };
    const res = await GET();
    expect({ status: res.status, cache: res.headers.get("cache-control"), body: await res.json() }).toEqual({
      status: 503,
      cache: "no-store",
      body: { error: STUDIO_OFF_MESSAGE },
    });
  });

  it("the webhook does not read the request body while off", async () => {
    const file = path.join(ROOT, "app", "api", "animation-studio", "webhooks", "[provider]", "route.ts");
    const { POST } = (await import(pathToFileURL(file).href)) as {
      POST: (r: Request, c: unknown) => Promise<Response>;
    };
    const request = new Request("http://127.0.0.1/api/animation-studio/webhooks/generic", {
      method: "POST",
      body: "{}",
    });
    const res = await POST(request, { params: Promise.resolve({ provider: "generic" }) });
    expect({ status: res.status, bodyUsed: request.bodyUsed }).toEqual({ status: 404, bodyUsed: false });
  });
});

describe("share previews (/concept-animation/<slug>)", () => {
  async function runMiddleware(pathname: string): Promise<Response> {
    const { middleware } = (await import(pathToFileURL(path.join(ROOT, "middleware.ts")).href)) as {
      middleware: (r: NextRequest) => Promise<Response>;
    };
    return middleware(new NextRequest(`http://127.0.0.1${pathname}`));
  }

  it("switched off: middleware makes no lookup and hands the request to the page", async () => {
    const res = await runMiddleware(`/concept-animation/${SLUG}`);
    expect({ next: res.headers.get("x-middleware-next"), outsideCalls: fetchCalls }).toEqual({
      next: "1",
      outsideCalls: [],
    });
  });

  it("switched on: middleware still looks the share up and 404s an unknown one", async () => {
    process.env.ANIMATION_STUDIO_ENABLED = "1";
    fetchAnswer = () => new Response("[]", { status: 200, headers: { "content-type": "application/json" } });
    const res = await runMiddleware(`/concept-animation/${SLUG}`);
    expect({ status: res.status, lookups: fetchCalls.length }).toEqual({ status: 404, lookups: 1 });
    expect(fetchCalls[0].includes("/rest/v1/animation_projects?select=share_slug")).toBe(true);
  });

  it("a malformed slug is still refused on shape alone, on or off", async () => {
    const off = await runMiddleware("/concept-animation/not-a-slug");
    process.env.ANIMATION_STUDIO_ENABLED = "1";
    const on = await runMiddleware("/concept-animation/not-a-slug");
    expect({ off: off.status, on: on.status, outsideCalls: fetchCalls }).toEqual({ off: 404, on: 404, outsideCalls: [] });
  });

  // The share page itself (app/(site)/concept-animation/[slug]/page.tsx) cannot be imported under
  // plain Node, because it uses React's server-only `cache`. Its 404 rests on studioClient() being
  // null (tested above) and is checked against a local `next start` with the switch off.
});
