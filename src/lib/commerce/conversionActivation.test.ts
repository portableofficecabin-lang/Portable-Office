import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import {
  ACTIVATION_VARIABLES,
  BUILD_ACTIVATION_VARIABLE,
  CONVERSION_CANDIDATES,
  ISOLATED_TEST_ENVIRONMENT,
  activeCandidatesFor,
  conversionCandidate,
  encodeBuildActivation,
  isConversionCandidate,
  isConversionCandidateActive,
  resolveConversionActivation,
  type ActivationRefusal,
} from "./conversionActivation";
import {
  PRODUCTION_SITE_URL,
  PRODUCTION_SUPABASE_REF,
  TEST_SITE_URL,
  TEST_SUPABASE_REF,
  cleanEnvWith,
  isolatedTestEnv,
  jwtKeyFor,
  productionEnv,
  razorpayKeyId,
  type FixtureEnv,
} from "@/test/conversionFixtures";
import { PRODUCT_COMMERCE } from "@/data/productCommerce";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS } from "@/data/merchantLiveOffers";

/**
 * The test-only, fail-closed activation of Merchant conversion candidates (owner, 2026-12-25: "APPROVAL —
 * TEST-ONLY MERCHANT CONVERSION SAFEGUARD", §1–§3; owner, 2026-12-27: "FINAL OWNER APPROVAL — ATM SHARED TEST
 * SWITCH AND PROTECTED MERCHANT PURCHASE FLOW"), merged on its own BEFORE any product uses it.
 *
 * ONE shared switch that each approved candidate EXTENDS on its own (owner, 2026-12-27: "Ensure other product
 * sessions can independently extend the shared switch without overwriting existing entries or creating catalogue
 * conflicts"). A product PR appends its line to CONVERSION_CANDIDATES, wraps its own record and keeps its own
 * expectations (its registry entry, its wrapper, its feed item) in its own test files. Nothing below pins a count
 * or a list that another candidate would have to edit: every rule is checked for whatever the registry holds, so
 * two product PRs never contradict each other here, and a candidate dropped by a careless merge fails that
 * candidate's own tests. Whatever is registered, switching on changes only the switched-on candidates' own
 * records and feed items; every other product, price, feed item and checkout rule stays exactly as it is.
 */

const ATM = "POC-ATM-0808";
const valid = isolatedTestEnv;
const withEnv = (changes: FixtureEnv): FixtureEnv => ({ ...valid(), ...changes });
const off = (env: FixtureEnv) => resolveConversionActivation(env);
const refusalsOf = (env: FixtureEnv): ActivationRefusal[] => [...off(env).refusals].sort();
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");

describe("resolveConversionActivation: every condition, or nothing", () => {
  it("switches nothing on when no new configuration is present at all", () => {
    expect(off({})).toEqual({ requested: false, active: [], refusals: ["not-requested"] });
    expect(off(productionEnv())).toEqual({ requested: false, active: [], refusals: ["not-requested"] });
  });

  it("switches nothing on when the activation setting is disabled (empty, blank or only separators)", () => {
    for (const disabled of [undefined, "", "   ", ",", " , ,"]) {
      expect({ disabled, result: off(withEnv({ [ACTIVATION_VARIABLES.activation]: disabled })) })
        .toEqual({ disabled, result: { requested: false, active: [], refusals: ["not-requested"] } });
    }
  });

  it("switches the ATM Cabin on in a complete, valid isolated test environment", () => {
    expect(off(valid())).toEqual({ requested: true, active: [ATM], refusals: [] });
    expect(encodeBuildActivation(off(valid()))).toBe(ATM);
    // A legacy JWT key that names the SAME test project is accepted.
    expect(off(withEnv({ NEXT_PUBLIC_SUPABASE_ANON_KEY: jwtKeyFor(TEST_SUPABASE_REF), SUPABASE_SERVICE_ROLE_KEY: jwtKeyFor(TEST_SUPABASE_REF, "service_role") })).active).toEqual([ATM]);
  });

  // Each row changes ONE thing in an otherwise valid environment.
  const oneWrong: [string, FixtureEnv, ActivationRefusal[]][] = [
    ["an unregistered SKU", { [ACTIVATION_VARIABLES.activation]: "POC-XYZ-0000" }, ["unknown-candidate"]],
    ["a registered SKU with an unregistered one", { [ACTIVATION_VARIABLES.activation]: `${ATM},POC-PC-20EX` }, ["unknown-candidate"]],
    ["the same SKU twice", { [ACTIVATION_VARIABLES.activation]: `${ATM},${ATM}` }, ["unknown-candidate"]],
    ["no environment identity", { [ACTIVATION_VARIABLES.environment]: undefined }, ["environment-not-isolated"]],
    ["another environment identity", { [ACTIVATION_VARIABLES.environment]: "production" }, ["environment-not-isolated"]],
    ["a near-miss environment identity", { [ACTIVATION_VARIABLES.environment]: `${ISOLATED_TEST_ENVIRONMENT}-2` }, ["environment-not-isolated"]],
    ["no declared test host", { [ACTIVATION_VARIABLES.siteHost]: undefined }, ["site-host-missing"]],
    ["a declared host that is not a host name", { [ACTIVATION_VARIABLES.siteHost]: "http://127.0.0.1" }, ["site-host-missing"]],
    ["a declared host other than the site's", { [ACTIVATION_VARIABLES.siteHost]: "test.example" }, ["site-host-mismatch"]],
    ["NEXT_PUBLIC_SITE_URL unset", { NEXT_PUBLIC_SITE_URL: undefined }, ["site-host-mismatch"]],
    ["the production site, declared and configured", { [ACTIVATION_VARIABLES.siteHost]: "portableofficecabin.com", NEXT_PUBLIC_SITE_URL: PRODUCTION_SITE_URL }, ["site-host-production"]],
    ["the production www site", { [ACTIVATION_VARIABLES.siteHost]: "www.portableofficecabin.com", NEXT_PUBLIC_SITE_URL: "https://www.portableofficecabin.com" }, ["site-host-production"]],
    ["the production site configured, the test host declared", { NEXT_PUBLIC_SITE_URL: PRODUCTION_SITE_URL }, ["site-host-mismatch", "site-host-production"]],
    ["no declared Supabase test project", { [ACTIVATION_VARIABLES.supabaseRef]: undefined }, ["supabase-ref-missing"]],
    ["a declared project that is not a ref", { [ACTIVATION_VARIABLES.supabaseRef]: "Not-A-Ref" }, ["supabase-ref-missing"]],
    ["NEXT_PUBLIC_SUPABASE_URL unset (next.config.ts would fall back to production)", { NEXT_PUBLIC_SUPABASE_URL: undefined }, ["supabase-ref-mismatch"]],
    ["NEXT_PUBLIC_SUPABASE_URL on another project", { NEXT_PUBLIC_SUPABASE_URL: "https://anotherprojectrefxxx.supabase.co" }, ["supabase-ref-mismatch"]],
    ["NEXT_PUBLIC_SUPABASE_URL not a hosted Supabase URL", { NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321" }, ["supabase-ref-mismatch"]],
    ["SUPABASE_URL on another project", { SUPABASE_URL: "https://anotherprojectrefxxx.supabase.co" }, ["supabase-ref-mismatch"]],
    ["NEXT_PUBLIC_SUPABASE_URL on production", { NEXT_PUBLIC_SUPABASE_URL: `https://${PRODUCTION_SUPABASE_REF}.supabase.co` }, ["supabase-ref-mismatch", "supabase-ref-production"]],
    ["production declared as the test project, and configured", { [ACTIVATION_VARIABLES.supabaseRef]: PRODUCTION_SUPABASE_REF, NEXT_PUBLIC_SUPABASE_URL: `https://${PRODUCTION_SUPABASE_REF}.supabase.co` }, ["supabase-ref-production"]],
    ["a JWT anon key of production", { NEXT_PUBLIC_SUPABASE_ANON_KEY: jwtKeyFor(PRODUCTION_SUPABASE_REF) }, ["supabase-key-other-project"]],
    ["a JWT service key of another project", { SUPABASE_SERVICE_ROLE_KEY: jwtKeyFor("anotherprojectrefxxx", "service_role") }, ["supabase-key-other-project"]],
    ["an unreadable JWT-format key", { SUPABASE_SERVICE_ROLE_KEY: "aaa.bbb.ccc" }, ["supabase-key-other-project"]],
    ["no Razorpay key id", { RAZORPAY_KEY_ID: undefined }, ["razorpay-key-missing"]],
    ["a Razorpay key id that is not test mode", { RAZORPAY_KEY_ID: "fixture-key-id" }, ["razorpay-not-test-mode"]],
    ["a live Razorpay key id", { RAZORPAY_KEY_ID: razorpayKeyId("live") }, ["razorpay-live-key-present", "razorpay-not-test-mode"]],
    ["a live key in another Razorpay variable", { NEXT_PUBLIC_RAZORPAY_KEY_ID: razorpayKeyId("live") }, ["razorpay-live-key-present"]],
  ];
  for (const [what, changes, codes] of oneWrong) {
    it(`switches nothing on with ${what}`, () => {
      const result = off(withEnv(changes));
      expect({ what, active: result.active, refusals: [...result.refusals].sort() }).toEqual({ what, active: [], refusals: [...codes].sort() });
      expect(encodeBuildActivation(result)).toBe("");
    });
  }

  it("switches nothing on when test activation is attempted with production credentials", () => {
    const prod = { ...productionEnv(), [ACTIVATION_VARIABLES.activation]: ATM, [ACTIVATION_VARIABLES.environment]: ISOLATED_TEST_ENVIRONMENT };
    expect(off(prod).active).toEqual([]);
    expect(refusalsOf(prod)).toEqual(["razorpay-live-key-present", "razorpay-not-test-mode", "site-host-missing", "site-host-production", "supabase-ref-missing", "supabase-ref-production"]);
    // Even when every test variable is declared, production's Supabase project, site or Razorpay key refuses.
    const declared = { ...valid(), ...productionEnv() };
    expect(off(declared).active).toEqual([]);
    expect(refusalsOf(declared)).toEqual(["razorpay-live-key-present", "razorpay-not-test-mode", "site-host-mismatch", "site-host-production", "supabase-ref-mismatch", "supabase-ref-production"]);
  });

  it("reports codes only, never a value", () => {
    const env = { ...valid(), RAZORPAY_KEY_ID: razorpayKeyId("live"), NEXT_PUBLIC_SUPABASE_URL: "https://anotherprojectrefxxx.supabase.co" };
    const text = JSON.stringify(off(env));
    for (const value of Object.values(env)) if (value && value !== ATM) expect({ value, leaked: text.includes(value) }).toEqual({ value, leaked: false });
  });
});

describe("activeCandidatesFor: the build result is checked again where the code runs", () => {
  const publicTest = { publicSupabaseUrl: `https://${TEST_SUPABASE_REF}.supabase.co`, publicSiteUrl: TEST_SITE_URL };

  it("is on in the browser and on the server of a valid isolated test build", () => {
    expect([...activeCandidatesFor({ build: ATM, ...publicTest, server: undefined })]).toEqual([ATM]);
    expect([...activeCandidatesFor({ build: ATM, ...publicTest, server: valid() })]).toEqual([ATM]);
  });

  it("is off without a build result, or with one naming anything unregistered", () => {
    for (const build of [undefined, "", "POC-XYZ-0000", `${ATM},POC-XYZ-0000`, `${ATM},${ATM}`]) {
      expect({ build, active: activeCandidatesFor({ build, ...publicTest, server: valid() }).size }).toEqual({ build, active: 0 });
    }
  });

  it("is off where the bundle's public Supabase project or site is production's, or missing", () => {
    for (const pub of [
      { publicSupabaseUrl: `https://${PRODUCTION_SUPABASE_REF}.supabase.co`, publicSiteUrl: TEST_SITE_URL },
      { publicSupabaseUrl: `https://${TEST_SUPABASE_REF}.supabase.co`, publicSiteUrl: PRODUCTION_SITE_URL },
      { publicSupabaseUrl: undefined, publicSiteUrl: TEST_SITE_URL },
      { publicSupabaseUrl: `https://${TEST_SUPABASE_REF}.supabase.co`, publicSiteUrl: undefined },
    ]) {
      expect(activeCandidatesFor({ build: ATM, ...pub, server: undefined }).size).toBe(0);
      expect(activeCandidatesFor({ build: ATM, ...pub, server: valid() }).size).toBe(0);
    }
  });

  it("is off on a server whose own environment fails, even with a build result: the build value alone never activates", () => {
    // Only the build variable (as a tsx script or test could set it directly): the server check refuses.
    expect(activeCandidatesFor({ build: ATM, ...publicTest, server: { [BUILD_ACTIVATION_VARIABLE]: ATM } }).size).toBe(0);
    // A test build copied onto a production server: production's runtime environment refuses.
    expect(activeCandidatesFor({ build: ATM, ...publicTest, server: productionEnv() }).size).toBe(0);
    // The server's own public values differ from those the bundle was built with.
    expect(activeCandidatesFor({ build: ATM, ...publicTest, server: withEnv({ NEXT_PUBLIC_SITE_URL: "http://localhost:3100", [ACTIVATION_VARIABLES.siteHost]: "localhost" }) }).size).toBe(0);
    // The server's activation names nothing.
    expect(activeCandidatesFor({ build: ATM, ...publicTest, server: withEnv({ [ACTIVATION_VARIABLES.activation]: "" }) }).size).toBe(0);
  });
});

const REGISTERED = Object.entries(CONVERSION_CANDIDATES);
const REGISTERED_SKUS = REGISTERED.map(([sku]) => sku);
const ALL_REGISTERED = REGISTERED_SKUS.join(",");

describe("the registry: one shared list, each approved candidate appended to it", () => {
  it("lists the Portable ATM Cabin, id 80 (owner, 2026-12-25 and 2026-12-27)", () => {
    expect(CONVERSION_CANDIDATES[ATM]).toEqual({ productId: "80", name: "Portable ATM Cabin, 8 × 8 ft" });
    expect(isConversionCandidate(ATM)).toBe(true);
    expect(isConversionCandidate("POC-PC-20EX")).toBe(false);
  });

  it("gives every entry a well-formed SKU, its own product id and a name, so no two candidates can collide", () => {
    for (const [sku, c] of REGISTERED) {
      expect({ sku, ok: /^POC-[A-Z0-9]+(-[A-Z0-9]+)+$/.test(sku) && /^\d+$/.test(c.productId) && c.name.trim().length > 0 }).toEqual({ sku, ok: true });
    }
    const ids = REGISTERED.map(([, c]) => c.productId);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("clashes with nothing in the catalogue: a listed id carries the entry's SKU, and no other product carries it", () => {
    for (const [sku, c] of REGISTERED) {
      const byId = PRODUCT_COMMERCE.filter((x) => x.id === c.productId).map((x) => x.sku);
      const bySku = PRODUCT_COMMERCE.filter((x) => x.sku === sku).map((x) => x.id);
      // A candidate's page may not be released yet (then neither list has it); once it is, both must agree.
      expect({ sku, byId: [...new Set(byId)], bySku: [...new Set(bySku)] }).toEqual({
        sku,
        byId: byId.length ? [sku] : [],
        bySku: bySku.length ? [c.productId] : [],
      });
    }
  });

  it("lists only products that are not already in Merchant Center (owner, 2026-12-27, item 17)", () => {
    for (const sku of REGISTERED_SKUS) {
      expect({ sku, alreadyFed: MERCHANT_LIVE_SKUS.has(sku) || MERCHANT_BATCH_SKUS.has(sku) }).toEqual({ sku, alreadyFed: false });
    }
  });

  it("is switched off in this process, which sets no activation (production's state)", () => {
    for (const sku of REGISTERED_SKUS) expect({ sku, active: isConversionCandidateActive(sku) }).toEqual({ sku, active: false });
  });

  it("always returns the enquiry record for a mismatched or unregistered pair", () => {
    const e = { id: "80", sku: ATM, v: "enquiry" };
    expect(conversionCandidate({ enquiry: e, online: { id: "80", sku: ATM, v: "online" } }).v).toBe("enquiry");
    expect(conversionCandidate({ enquiry: e, online: { id: "81", sku: ATM, v: "online" } }).v).toBe("enquiry");
    expect(conversionCandidate({ enquiry: { id: "1", sku: "POC-PC-20EX", v: "enquiry" }, online: { id: "1", sku: "POC-PC-20EX", v: "online" } }).v).toBe("enquiry");
  });
});

/** The only app files a candidate's wiring may touch: its commerce record, its feed spread, its page and SEO data. */
const ALLOWED_USERS = ["src/data/merchantLiveOffers.ts", "src/data/productCommerce.ts", "src/data/productSEO.ts", "src/data/products.ts"];
const WRAPPER = "conversionCandidate<ProductCommerce>({";
/** The id/SKU pairs inside each record written as conversionCandidate<ProductCommerce>({ enquiry, online }). */
const wrappedRecords = (): [string, string][][] =>
  read("src/data/productCommerce.ts").split(WRAPPER).slice(1).map((chunk) => {
    const end = chunk.search(/\n {2}\}\),?\n/); // the wrapper's own closing "  })," line
    const body = end === -1 ? chunk : chunk.slice(0, end); // unclosed: the rest of the file, so the pair count fails
    return [...body.matchAll(/\bid:\s*"([^"]+)",\s*sku:\s*"([^"]+)"/g)].map((m): [string, string] => [m[1], m[2]]);
  });

describe("wiring: one decision, built by next.config.ts, used only by registered candidates' own records", () => {
  const files = (dir: string): string[] =>
    readdirSync(join(process.cwd(), dir)).flatMap((name) => {
      const p = join(dir, name);
      return statSync(join(process.cwd(), p)).isDirectory() ? files(p) : /\.(ts|tsx|mjs|js)$/.test(name) ? [p.replace(/\\/g, "/")] : [];
    });
  const app = [...files("src"), ...files("app")].filter((f) => !/\.test\.tsx?$/.test(f) && !f.startsWith("src/test/"));

  it("next.config.ts always writes the build result from the full check, and nothing else writes it", () => {
    const config = read("next.config.ts");
    expect(config).toContain('import { encodeBuildActivation, resolveConversionActivation } from "./src/lib/commerce/conversionActivation";');
    expect(config).toContain("const conversionActivation = resolveConversionActivation(process.env);");
    expect(config).toContain("    POC_MERCHANT_CONVERSION_ACTIVE: encodeBuildActivation(conversionActivation),\n");
    expect(config.split("POC_MERCHANT_CONVERSION_ACTIVE").length - 1).toBe(2); // the comment and the env entry
  });

  it("only conversionActivation.ts reads the build result or the test variables; no browser (NEXT_PUBLIC_) switch exists", () => {
    const readers = app.filter((f) => /POC_MERCHANT_CONVERSION_ACTIVE|MERCHANT_CONVERSION_TEST_/.test(read(f)));
    expect(readers).toEqual(["src/lib/commerce/conversionActivation.ts"]);
    for (const f of [...app, "next.config.ts"]) expect({ f, publicSwitch: /NEXT_PUBLIC_[A-Z_]*(CONVERSION|ACTIVATION)/.test(read(f)) }).toEqual({ f, publicSwitch: false });
  });

  it("is imported only by the candidate data files; the protected cart, checkout, merge, order, feed and JSON-LD code is untouched", () => {
    const users = app.filter((f) => f !== "src/lib/commerce/conversionActivation.ts" && read(f).includes("@/lib/commerce/conversionActivation")).sort();
    expect(users.filter((f) => !ALLOWED_USERS.includes(f))).toEqual([]);
    for (const f of [
      "src/contexts/CartContext.tsx", "src/lib/products/merge.ts", "src/views/Cart.tsx", "src/views/Checkout.tsx",
      "app/api/razorpay/order/route.ts", "app/api/razorpay/verify/route.ts", "app/api/razorpay/webhook/route.ts",
      "app/api/merchant-feed/route.ts", "src/lib/pricing/orderTotals.ts", "src/lib/seo/structured-data.ts",
    ]) {
      expect({ f, mentions: /conversionActivation|conversionCandidate/.test(read(f)) }).toEqual({ f, mentions: false });
    }
  });

  it("wraps only registered candidates, each once, its enquiry and online records the same registered product", () => {
    const wrapped = wrappedRecords().map((pairs) => {
      const [id, sku] = pairs[0] ?? ["", "(no id/sku pair found)"];
      return { sku, pairs: pairs.length, same: pairs.every(([i, s]) => i === id && s === sku), registered: CONVERSION_CANDIDATES[sku]?.productId === id };
    });
    for (const w of wrapped) expect(w).toEqual({ sku: w.sku, pairs: 2, same: true, registered: true });
    expect(new Set(wrapped.map((w) => w.sku)).size).toBe(wrapped.length);
    // Records are wrapped in productCommerce.ts only.
    const callers = app.filter((f) => f !== "src/lib/commerce/conversionActivation.ts" && /\bconversionCandidate\s*[<(]/.test(read(f)));
    expect(callers.filter((f) => f !== "src/data/productCommerce.ts")).toEqual([]);
    // Every page or feed condition names a registered candidate (an unregistered one could never switch on).
    for (const f of ALLOWED_USERS) {
      for (const [, sku] of read(f).matchAll(/isConversionCandidateActive\("([^"]+)"\)/g)) expect({ f, sku, registered: isConversionCandidate(sku) }).toEqual({ f, sku, registered: true });
    }
  });
});

describe("separate processes: switched on or off, only the switched-on candidates' own records and feed items can change", () => {
  // Each runs the real catalogue and feed in a fresh process with ONLY the given activation-related variables, and
  // reports them whole and with every registered candidate's own record and feed item left out.
  const probe = (env: FixtureEnv): { active: string[]; catalogue: string; feed: string; others: string; othersFeed: string } => {
    const script = [
      'const { createHash } = await import("node:crypto");',
      'const sha = (s) => createHash("sha256").update(s).digest("hex");',
      'const a = await import("./src/lib/commerce/conversionActivation.ts");',
      'const c = await import("./src/data/productCommerce.ts");',
      'const f = await import("./app/api/merchant-feed/route.ts");',
      'const feed = await f.GET().text();',
      'const reg = Object.entries(a.CONVERSION_CANDIDATES);',
      'const skus = reg.map(([s]) => s), ids = reg.map(([, x]) => x.productId);',
      'const rows = c.PRODUCT_COMMERCE.map((x) => [x, c.isPurchasable(x.id)]);',
      'const others = rows.filter(([x]) => !skus.includes(x.sku) && !ids.includes(x.id));',
      'const othersFeed = feed.replace(/\\s*<item>[\\s\\S]*?<\\/item>/g, (item) => (skus.some((s) => item.includes("<g:id>" + s + "</g:id>")) ? "" : item));',
      'console.log(JSON.stringify({ active: [...a.activeConversionCandidates()].sort(), catalogue: sha(JSON.stringify(rows)), feed: sha(feed), others: sha(JSON.stringify(others)), othersFeed: sha(othersFeed) }));',
    ].join("\n");
    const out = execFileSync(
      process.execPath,
      ["--import", "tsx", "--import", "./scripts/asset-stub-register.mjs", "--input-type=module", "-e", script],
      { cwd: process.cwd(), env: cleanEnvWith(process.env, env) as NodeJS.ProcessEnv, encoding: "utf8", timeout: 120_000, maxBuffer: 64 * 1024 * 1024 },
    );
    return JSON.parse(out.trim().split("\n").pop()!);
  };
  // Each environment runs once; the tests read the same results. Every registered candidate is requested at once.
  const cache = new Map<string, ReturnType<typeof probe>>();
  const once = (key: string, env: () => FixtureEnv) => cache.get(key) ?? cache.set(key, probe(env())).get(key)!;
  const buildOnly = () => once("buildOnly", () => ({ [BUILD_ACTIVATION_VARIABLE]: ALL_REGISTERED, NEXT_PUBLIC_SUPABASE_URL: `https://${TEST_SUPABASE_REF}.supabase.co`, NEXT_PUBLIC_SITE_URL: TEST_SITE_URL }));
  const production = () => once("production", () => ({ ...productionEnv(), [ACTIVATION_VARIABLES.activation]: ALL_REGISTERED, [ACTIVATION_VARIABLES.environment]: ISOLATED_TEST_ENVIRONMENT, [BUILD_ACTIVATION_VARIABLE]: ALL_REGISTERED }));
  const isolated = () => once("isolated", () => ({ ...valid(), [ACTIVATION_VARIABLES.activation]: ALL_REGISTERED, [BUILD_ACTIVATION_VARIABLE]: ALL_REGISTERED }));

  it("only the build variable set directly, or production values with the activation: off, and identical", () => {
    expect(buildOnly().active).toEqual([]);
    expect(production().active).toEqual([]);
    const outputs = ({ catalogue, feed, others, othersFeed }: ReturnType<typeof probe>) => ({ catalogue, feed, others, othersFeed });
    expect(outputs(production())).toEqual(outputs(buildOnly()));
  });

  it("a complete, valid isolated test environment: every candidate on, every other product and feed item byte for byte as switched off", () => {
    const on = isolated();
    const offRun = buildOnly();
    expect(on.active).toEqual([...REGISTERED_SKUS].sort()); // so the comparison is not vacuous
    expect({ others: on.others, othersFeed: on.othersFeed }).toEqual({ others: offRun.others, othersFeed: offRun.othersFeed });
  });

  it("with no record wrapped (the switch on its own), nothing changes at all; a wrapped record really switches", () => {
    const on = isolated();
    const offRun = buildOnly();
    if (wrappedRecords().length === 0) expect({ catalogue: on.catalogue, feed: on.feed }).toEqual({ catalogue: offRun.catalogue, feed: offRun.feed });
    else expect(on.catalogue).not.toBe(offRun.catalogue);
  });
});
