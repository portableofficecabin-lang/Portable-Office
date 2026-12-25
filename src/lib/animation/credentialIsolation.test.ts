import { describe, it, expect, beforeEach, afterEach } from "vitest";
import path from "node:path";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { NextRequest } from "next/server";
import ts from "typescript";

import { CHILD_ENV_NAMES, childProcessEnv } from "./childEnv";
import { studioClient } from "./server/repo";

/**
 * The animation studio and the payment settings.
 *
 * The studio runs inside the same server process as checkout, so the process environment it
 * could read also holds the payment gateway's keys and the database service key. These tests
 * pin down that the studio's code never asks for a payment setting, reads only the settings
 * listed below, and never returns, logs or sends a payment setting — with the studio switched
 * off (the state it is in until the owner turns it on) and with it switched on. ffmpeg and
 * ffprobe, which read visitors' files, are started with a short environment of their own.
 *
 * Part 1 reads the code: every file reachable by import from the studio's API routes, its
 * share page and its editor components (project files only, never node_modules).
 * Part 2 runs every studio route handler and the share-preview middleware with made-up payment
 * values in the environment and the network blocked, and searches everything that comes back.
 */

const ROOT = path.resolve(process.cwd());

/* ------------------------------------------------------------------ *
 * Part 1: the code
 * ------------------------------------------------------------------ */

/** Every setting the studio's code may read. A new read anywhere in the studio fails this test,
 *  so it is seen in review. Nothing here belongs to the payment gateway. */
const ALLOWED_SETTINGS = [
  // the switches
  "ANIMATION_STUDIO_ENABLED",
  "ANIMATION_STUDIO_AI_ASSIST_ENABLED",
  "ANIMATION_STUDIO_RENDER_ENABLED",
  "ANIMATION_STUDIO_ALLOW_4K",
  // which request header carries the visitor's address (usage limits)
  "ANIMATION_STUDIO_CLIENT_IP_HEADER",
  // the short environment handed to ffmpeg and ffprobe (childEnv.ts)
  "PATH",
  "LD_LIBRARY_PATH",
  "LANG",
  "LC_ALL",
  "TMPDIR",
  "TEMP",
  "TMP",
  "SystemRoot",
  // the studio's own storage, session and tools
  "ANIMATION_STUDIO_BUCKET",
  "ANIMATION_STUDIO_SESSION_SECRET",
  "FFMPEG_PATH",
  "FFPROBE_PATH",
  // video and analysis providers
  "BUILDING_ANALYSIS_API_KEY",
  "BUILDING_ANALYSIS_BASE_URL",
  "BUILDING_ANALYSIS_MODEL",
  "GEMINI_API_BASE_URL",
  "GEMINI_API_KEY",
  "GEMINI_VIDEO_MODEL",
  "GOOGLE_VEO_API_KEY",
  "GOOGLE_VEO_BASE_URL",
  "GOOGLE_VEO_MODEL",
  "VIDEO_PROVIDER",
  "VIDEO_PROVIDER_API_KEY",
  "VIDEO_PROVIDER_AUTH_HEADER",
  "VIDEO_PROVIDER_AUTH_SCHEME",
  "VIDEO_PROVIDER_BASE_URL",
  "VIDEO_PROVIDER_CANCEL_PATH",
  "VIDEO_PROVIDER_LABEL",
  "VIDEO_PROVIDER_STATUS_PATH",
  "VIDEO_PROVIDER_SUBMIT_PATH",
  "VIDEO_PROVIDER_WEBHOOK_SECRET",
  // the database client and the site
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NODE_ENV",
  "SUPABASE_SERVICE_ROLE_KEY",
].sort();

function sourceFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) sourceFiles(p, out);
    else if (/\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name)) out.push(p);
  }
  return out;
}

const ENTRY_FILES = [
  ...sourceFiles(path.join(ROOT, "app", "api", "animation-studio")),
  ...sourceFiles(path.join(ROOT, "app", "(site)", "concept-animation")),
  ...sourceFiles(path.join(ROOT, "src", "components", "animation-studio")),
];

interface FileFindings {
  /** Settings read by name. */
  names: string[];
  /** `process.env[x]` with a computed x, outside a module-private helper called with literals. */
  dynamic: string[];
  /** The environment object used as a whole (spread, passed on, iterated, destructured with ...rest). */
  whole: string[];
  /** Child processes started without an explicit `env` option (they inherit everything). */
  inheritingChildren: string[];
}

const isProcessEnv = (n: ts.Node): n is ts.PropertyAccessExpression =>
  ts.isPropertyAccessExpression(n) &&
  n.name.text === "env" &&
  ts.isIdentifier(n.expression) &&
  n.expression.text === "process";

const CHILD_PROCESS_CALLS = new Set(["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"]);

function enclosingFunctionName(n: ts.Node): { name: string; exported: boolean } | null {
  for (let p: ts.Node | undefined = n.parent; p; p = p.parent) {
    if (ts.isFunctionDeclaration(p) && p.name) {
      const exported = !!p.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      return { name: p.name.text, exported };
    }
    if ((ts.isArrowFunction(p) || ts.isFunctionExpression(p)) && ts.isVariableDeclaration(p.parent) && ts.isIdentifier(p.parent.name)) {
      const stmt = p.parent.parent?.parent;
      const exported = !!stmt && ts.isVariableStatement(stmt) && !!stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      return { name: p.parent.name.text, exported };
    }
  }
  return null;
}

function analyse(file: string): { findings: FileFindings; imports: string[] } {
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const at = (n: ts.Node) => `${path.relative(ROOT, file).split(path.sep).join("/")}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1}`;
  const names = new Set<string>();
  const dynamic: string[] = [];
  const whole: string[] = [];
  const inheritingChildren: string[] = [];
  const imports: string[] = [];
  const helpers = new Map<string, ts.Node>(); // module-private helpers that read process.env[param]
  let importsChildProcess = false;

  const visit = (n: ts.Node): void => {
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
      imports.push(n.moduleSpecifier.text);
      if (/^(node:)?child_process$/.test(n.moduleSpecifier.text)) importsChildProcess = true;
    }
    if (ts.isCallExpression(n) && n.arguments.length > 0 && ts.isStringLiteralLike(n.arguments[0])) {
      const callee = n.expression;
      if (callee.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(callee) && callee.text === "require")) {
        imports.push(n.arguments[0].text);
        if (/^(node:)?child_process$/.test(n.arguments[0].text)) importsChildProcess = true;
      }
    }
    if (isProcessEnv(n)) {
      const p = n.parent;
      if (ts.isPropertyAccessExpression(p) && p.expression === n) names.add(p.name.text);
      else if (ts.isElementAccessExpression(p) && p.expression === n) {
        if (ts.isStringLiteralLike(p.argumentExpression)) names.add(p.argumentExpression.text);
        else {
          const fn = enclosingFunctionName(n);
          if (fn && !fn.exported) helpers.set(fn.name, n);
          else dynamic.push(`${at(n)} ${p.getText(sf)}`);
        }
      } else if (ts.isVariableDeclaration(p) && ts.isObjectBindingPattern(p.name)) {
        for (const el of p.name.elements) {
          if (el.dotDotDotToken) whole.push(`${at(n)} ...rest of process.env`);
          else names.add((el.propertyName ?? el.name).getText(sf));
        }
      } else whole.push(`${at(n)} ${p.getText(sf).slice(0, 80)}`);
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);

  // Calls of the module-private helpers: each must pass a fixed name, which then counts as read.
  // Child-process calls: each must pass its own `env`.
  const visitCalls = (n: ts.Node): void => {
    if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
      const callee = n.expression.text;
      if (helpers.has(callee)) {
        const arg = n.arguments[0];
        if (arg && ts.isStringLiteralLike(arg)) names.add(arg.text);
        else if (!enclosingFunctionName(n) || !helpers.has(enclosingFunctionName(n)!.name)) dynamic.push(`${at(n)} ${n.getText(sf).slice(0, 80)}`);
      }
      if (importsChildProcess && CHILD_PROCESS_CALLS.has(callee)) {
        const options = n.arguments.find((a) => ts.isObjectLiteralExpression(a)) as ts.ObjectLiteralExpression | undefined;
        const hasEnv = !!options?.properties.some((p) => p.name?.getText(sf) === "env");
        if (!hasEnv) inheritingChildren.push(`${at(n)} ${callee}(…)`);
      }
    }
    ts.forEachChild(n, visitCalls);
  };
  visitCalls(sf);

  return { findings: { names: [...names], dynamic, whole, inheritingChildren }, imports };
}

function studioClosure(): Map<string, FileFindings> {
  const config = ts.readConfigFile(path.join(ROOT, "tsconfig.json"), (p) => ts.sys.readFile(p)).config;
  const options = ts.parseJsonConfigFileContent(config, ts.sys, ROOT).options;
  const seen = new Map<string, FileFindings>();
  const queue = ENTRY_FILES.map((f) => path.resolve(f));
  while (queue.length > 0) {
    const file = queue.shift()!;
    if (seen.has(file)) continue;
    const { findings, imports } = analyse(file);
    seen.set(file, findings);
    for (const spec of imports) {
      const resolved = ts.resolveModuleName(spec, file, options, ts.sys).resolvedModule?.resolvedFileName;
      if (!resolved) continue;
      const abs = path.resolve(resolved);
      const inProject = abs.startsWith(ROOT + path.sep) && !abs.includes(`${path.sep}node_modules${path.sep}`);
      if (inProject && /\.tsx?$/.test(abs) && !abs.endsWith(".d.ts") && !seen.has(abs)) queue.push(abs);
    }
  }
  return seen;
}

const rel = (f: string) => path.relative(ROOT, f).split(path.sep).join("/");

describe("the studio's code and the payment settings", () => {
  const closure = studioClosure();

  it("covers the studio: its 14 route files, the share page and the editor", () => {
    const files = [...closure.keys()].map(rel);
    expect({
      routes: files.filter((f) => f.startsWith("app/api/animation-studio/") && f.endsWith("/route.ts")).length,
      sharePage: files.includes("app/(site)/concept-animation/[slug]/page.tsx"),
      editor: files.some((f) => f.startsWith("src/components/animation-studio/")),
      studioLibrary: files.some((f) => f.startsWith("src/lib/animation/")),
    }).toEqual({ routes: 14, sharePage: true, editor: true, studioLibrary: true });
  });

  it("reads only the listed settings, and no payment setting", () => {
    const read = new Set<string>();
    for (const f of closure.values()) f.names.forEach((n) => read.add(n));
    const names = [...read].sort();
    expect({
      paymentSettings: names.filter((n) => /RAZORPAY|PAYMENT/i.test(n)),
      notListed: names.filter((n) => !ALLOWED_SETTINGS.includes(n)),
    }).toEqual({ paymentSettings: [], notListed: [] });
  });

  it("never reads a computed setting name or the environment as a whole", () => {
    const dynamic: string[] = [];
    const whole: string[] = [];
    for (const f of closure.values()) {
      dynamic.push(...f.dynamic);
      whole.push(...f.whole);
    }
    expect({ dynamic, whole }).toEqual({ dynamic: [], whole: [] });
  });

  it("imports no payment code (the gateway client, its settings, the payment routes)", () => {
    const payment = [...closure.keys()].map(rel).filter((f) => /razorpay|\/api\/(checkout|payment)/i.test(f));
    expect(payment).toEqual([]);
  });

  it("starts every child process (ffmpeg, ffprobe) with its own short environment", () => {
    const inheriting: string[] = [];
    for (const f of closure.values()) inheriting.push(...f.inheritingChildren);
    expect(inheriting).toEqual([]);
  });
});

describe("childProcessEnv", () => {
  it("passes on only the search path, library path, locale and temp settings", () => {
    const names = ["RAZORPAY_KEY_SECRET", "SUPABASE_SERVICE_ROLE_KEY", "GEMINI_API_KEY", "PATH"];
    const before = Object.fromEntries(names.map((n) => [n, process.env[n]]));
    process.env.RAZORPAY_KEY_SECRET = "MARKER-razorpay-key-secret-not-real";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "MARKER-service-role-key-not-real";
    process.env.GEMINI_API_KEY = "MARKER-gemini-key-not-real";
    try {
      const env = childProcessEnv();
      expect({
        extraNames: Object.keys(env).filter((n) => !(CHILD_ENV_NAMES as readonly string[]).includes(n)),
        markers: Object.values(env).filter((v) => typeof v === "string" && v.includes("MARKER-")),
        keepsPath: env.PATH === process.env.PATH,
      }).toEqual({ extraNames: [], markers: [], keepsPath: true });
    } finally {
      for (const n of names) {
        if (before[n] === undefined) delete process.env[n];
        else process.env[n] = before[n];
      }
    }
  });
});

/* ------------------------------------------------------------------ *
 * Part 2: what the studio returns, logs and sends
 * ------------------------------------------------------------------ */

const MARKERS = {
  RAZORPAY_KEY_ID: "rzp_test_MARKERKEYIDnotreal",
  RAZORPAY_KEY_SECRET: "MARKER-razorpay-key-secret-not-real",
  RAZORPAY_WEBHOOK_SECRET: "MARKER-razorpay-webhook-secret-not-real",
} as const;
const SERVICE_KEY = "MARKER-service-role-key-not-real";
const SUPABASE_URL = "http://127.0.0.1:54321";
const TEST_ENV: Record<string, string> = {
  ...MARKERS,
  NEXT_PUBLIC_SUPABASE_URL: SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY: SERVICE_KEY,
  GEMINI_API_KEY: "test-gemini-key-isolation-not-real",
};
const NAMES = [...Object.keys(TEST_ENV), "ANIMATION_STUDIO_ENABLED"];
const SLUG = "0123456789abcdef01234567";
const PAYMENT_VALUES = Object.values(MARKERS);

const ROUTE_FILES: Array<{ file: string; methods: string[] }> = [
  { file: "config/route.ts", methods: ["GET"] },
  { file: "projects/route.ts", methods: ["GET", "POST"] },
  { file: "projects/[id]/route.ts", methods: ["GET", "PATCH", "DELETE"] },
  { file: "projects/[id]/analyze/route.ts", methods: ["POST"] },
  { file: "projects/[id]/assets/route.ts", methods: ["POST", "DELETE"] },
  { file: "projects/[id]/comments/route.ts", methods: ["GET", "POST", "PATCH"] },
  { file: "projects/[id]/duplicate/route.ts", methods: ["POST"] },
  { file: "projects/[id]/export/route.ts", methods: ["POST"] },
  { file: "projects/[id]/improve-prompt/route.ts", methods: ["POST"] },
  { file: "projects/[id]/render/route.ts", methods: ["GET", "POST", "DELETE"] },
  { file: "projects/[id]/share/route.ts", methods: ["POST", "DELETE"] },
  { file: "projects/[id]/summary/route.ts", methods: ["GET"] },
  { file: "projects/[id]/versions/route.ts", methods: ["GET", "POST"] },
  { file: "webhooks/[provider]/route.ts", methods: ["POST"] },
];

let saved: Record<string, string | undefined> = {};
let realFetch: typeof fetch;
let sent: Array<{ url: string; text: string }> = [];
const CONSOLE_METHODS = ["log", "info", "warn", "error", "debug"] as const;
let realConsole: Partial<Record<(typeof CONSOLE_METHODS)[number], (...a: unknown[]) => void>> = {};
let logged: string[] = [];

function headersText(h: HeadersInit | undefined): string {
  if (!h) return "";
  return JSON.stringify(h instanceof Headers ? [...h.entries()] : h);
}

beforeEach(() => {
  saved = Object.fromEntries(NAMES.map((n) => [n, process.env[n]]));
  Object.assign(process.env, TEST_ENV);
  delete process.env.ANIMATION_STUDIO_ENABLED;
  realFetch = globalThis.fetch;
  sent = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input instanceof Request ? input.url : input);
    const body = typeof init?.body === "string" ? init.body : "";
    sent.push({ url, text: `${url} ${headersText(init?.headers)} ${body}` });
    throw new Error("network is blocked in this test");
  }) as typeof fetch;
  logged = [];
  realConsole = {};
  for (const m of CONSOLE_METHODS) {
    realConsole[m] = console[m];
    console[m] = (...args: unknown[]) => {
      logged.push(args.map((a) => (a instanceof Error ? `${a.message} ${a.stack ?? ""}` : typeof a === "string" ? a : JSON.stringify(a))).join(" "));
    };
  }
});

afterEach(() => {
  for (const n of NAMES) {
    if (saved[n] === undefined) delete process.env[n];
    else process.env[n] = saved[n];
  }
  globalThis.fetch = realFetch;
  for (const m of CONSOLE_METHODS) if (realConsole[m]) console[m] = realConsole[m]!;
});

/** Calls all 24 handlers; returns everything they answered or threw, as text. */
async function runEveryHandler(): Promise<{ handlers: number; outcomes: string[] }> {
  const outcomes: string[] = [];
  let handlers = 0;
  for (const route of ROUTE_FILES) {
    const file = path.join(ROOT, "app", "api", "animation-studio", route.file);
    const mod = (await import(pathToFileURL(file).href)) as Record<string, unknown>;
    for (const method of route.methods) {
      const handler = mod[method];
      if (typeof handler !== "function") continue;
      handlers += 1;
      const request = new Request(`http://127.0.0.1/api/animation-studio/${route.file}`, {
        method,
        headers: method === "GET" ? {} : { "content-type": "application/json" },
        body: method === "GET" ? undefined : JSON.stringify({ title: "isolation test", prompt: "x" }),
      });
      try {
        const res = (await (handler as (r: Request, c: unknown) => Promise<Response>)(request, {
          params: Promise.resolve({ id: SLUG, provider: "generic" }),
        })) as Response;
        outcomes.push(`${route.file} ${method} ${res.status} ${JSON.stringify([...res.headers.entries()])} ${await res.text()}`);
      } catch (err) {
        outcomes.push(`${route.file} ${method} threw ${err instanceof Error ? `${err.message} ${err.stack ?? ""}` : String(err)}`);
      }
    }
  }
  return { handlers, outcomes };
}

async function runSharePreview(): Promise<string> {
  const { middleware } = (await import(pathToFileURL(path.join(ROOT, "middleware.ts")).href)) as {
    middleware: (r: NextRequest) => Promise<Response>;
  };
  const res = await middleware(new NextRequest(`http://127.0.0.1/concept-animation/${SLUG}`));
  return `${res.status} ${JSON.stringify([...res.headers.entries()])} ${await res.text()}`;
}

const containsAny = (texts: string[], values: readonly string[]) =>
  texts.filter((t) => values.some((v) => t.includes(v))).map((t) => t.slice(0, 160));

describe("switched off (the state until the owner turns the studio on)", () => {
  it("has no database client, so it cannot use the database key", () => {
    expect(studioClient()).toEqual(null);
  });

  it("no handler or share preview returns, logs or sends a payment value or the database key", async () => {
    const { handlers, outcomes } = await runEveryHandler();
    const share = await runSharePreview();
    const everything = [...outcomes, share, ...logged];
    expect({
      handlers,
      leaks: containsAny(everything, [...PAYMENT_VALUES, SERVICE_KEY]),
      outsideCalls: sent.map((s) => s.url),
    }).toEqual({ handlers: 24, leaks: [], outsideCalls: [] });
  });
});

describe("switched on, network blocked", () => {
  // This test runner gives every test a browser-like `window` (scripts/vitest-compat-register.mjs),
  // which the database client refuses to run under. It is hidden here, so the config route and the
  // share preview run in full: they read the most settings and report on them. Outside a real
  // request, handlers that need the visitor's cookie stop at that step; Part 1 covers their code.
  it("no handler or share preview returns, logs or sends a payment value", async () => {
    process.env.ANIMATION_STUDIO_ENABLED = "1";
    const g = globalThis as { window?: unknown };
    const browserWindow = g.window;
    delete g.window;
    let handlers = 0;
    let outcomes: string[] = [];
    let share = "";
    try {
      ({ handlers, outcomes } = await runEveryHandler());
      share = await runSharePreview();
    } finally {
      g.window = browserWindow;
    }
    expect({
      configRanInFull: outcomes.some((o) => o.startsWith("config/route.ts GET 200 ")),
      sharePreviewAskedTheDatabase: sent.some((s) => s.url.startsWith(`${SUPABASE_URL}/rest/v1/animation_projects`)),
    }).toEqual({ configRanInFull: true, sharePreviewAskedTheDatabase: true });
    expect({
      handlers,
      inAnswersOrLogs: containsAny([...outcomes, share, ...logged], [...PAYMENT_VALUES, SERVICE_KEY]),
      inOutgoingRequests: containsAny(sent.map((s) => s.text), PAYMENT_VALUES),
      // The database key goes only to the configured database, as the database client's own header.
      databaseKeyElsewhere: sent.filter((s) => s.text.includes(SERVICE_KEY) && !s.url.startsWith(SUPABASE_URL)).map((s) => s.url),
    }).toEqual({ handlers: 24, inAnswersOrLogs: [], inOutgoingRequests: [], databaseKeyElsewhere: [] });
  });
});
