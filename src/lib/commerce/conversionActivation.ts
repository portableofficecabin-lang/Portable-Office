/**
 * MERCHANT CONVERSION CANDIDATES — test-only, fail-closed activation (owner, 2026-12-25: "APPROVAL — TEST-ONLY
 * MERCHANT CONVERSION SAFEGUARD").
 *
 * ── WHAT THIS IS FOR ────────────────────────────────────────────────────────────────────
 * A product being converted from enquiry-only to sold online is built and tested BEFORE production activation.
 * Its conversion code may therefore reach main or a server by accident. This module makes sure that, unless an
 * isolated test environment is positively identified, such a product stays EXACTLY as its enquiry-only release:
 * no Add to Cart or Buy Now, no order, no Merchant feed item and no purchasable JSON-LD Offer.
 *
 * ── HOW ─────────────────────────────────────────────────────────────────────────────────
 * A candidate's commerce record is written as conversionCandidate({ enquiry, online }) (productCommerce.ts).
 * Every surface reads that one record, so one decision covers all of them: the product page and cards, the
 * cart and checkout (computeTotals), the Razorpay order route (which refuses any line computeTotals skips,
 * before any write), the JSON-LD Offer and the Merchant feed. Nothing else is gated, and no existing
 * product, price, GST, shipping or checkout rule is touched.
 *
 * The online record is chosen only when ALL of these hold; anything missing, invalid or conflicting keeps the
 * enquiry record:
 *   1. Explicit server-side activation: MERCHANT_CONVERSION_TEST_ACTIVATION lists the SKU, and lists only
 *      registered candidates (CONVERSION_CANDIDATES), each once.
 *   2. Isolated environment identity: MERCHANT_CONVERSION_TEST_ENVIRONMENT is ISOLATED_TEST_ENVIRONMENT, and
 *      MERCHANT_CONVERSION_TEST_SITE_HOST is the host of NEXT_PUBLIC_SITE_URL and is not a production host.
 *   3. A separate Supabase test project: MERCHANT_CONVERSION_TEST_SUPABASE_REF is the project of
 *      NEXT_PUBLIC_SUPABASE_URL (and of SUPABASE_URL and of any JWT-format key, when set) and is not a
 *      production project.
 *   4. Razorpay test mode: RAZORPAY_KEY_ID starts with rzp_test_, and no Razorpay variable holds a live key.
 * They are checked twice:
 *   - at build time, by next.config.ts, which ALWAYS sets BUILD_ACTIVATION_VARIABLE (empty unless all hold), so
 *     the browser bundle carries only the result and a value set directly in the environment never gets through;
 *   - on the server, whenever the catalogue loads (page rendering, the cart and order routes, the feed, and
 *     every tsx script and test), against the server's own environment. The build result alone never
 *     activates anything on a server.
 * In the browser, the build result must also match the public Supabase project and site host it was built for.
 *
 * Production activation is a SEPARATE, explicitly approved change: it removes the SKU from
 * CONVERSION_CANDIDATES and makes its online record the product's only record. Nothing here can do that.
 * This switch only chooses between the two records; it is never the last gate before Merchant Center. The
 * feed route's own gates still apply when it is on (merchantFeedPolicy.ts holds, image drops, title checks),
 * and image eligibility, freight, specifications and payment are settled at that production activation (a
 * product whose image eligibility is unresolved is held out of the feed: owner's image policy, 2026-12-25).
 *
 * ── THE RULE: NAMES, NEVER VALUES ───────────────────────────────────────────────────────
 * The result carries refusal codes only. No value is returned, logged or compared outside this file.
 *
 * Pure, with no imports: next.config.ts loads it before the app is compiled, and it runs in the browser too.
 */

export interface ConversionCandidate {
  /** The static catalogue id (products.ts, productCommerce.ts). */
  readonly productId: string;
  readonly name: string;
}

/**
 * The ONLY products a test activation can ever switch on. A product joins with its owner's conversion
 * approval and leaves at its production activation (or when it returns to enquiry-only for good).
 */
export const CONVERSION_CANDIDATES: Readonly<Record<string, ConversionCandidate>> = {
  // Owner, 2026-12-25: "APPROVAL — TEST-ONLY MERCHANT CONVERSION SAFEGUARD" (the ATM Cabin conversion).
  "POC-ATM-0808": { productId: "80", name: "Portable ATM Cabin, 8 × 8 ft" },
};

/** The value MERCHANT_CONVERSION_TEST_ENVIRONMENT must hold, exactly. */
export const ISOLATED_TEST_ENVIRONMENT = "isolated-merchant-test";

/** Hosts that are production, whatever else is configured (src/lib/company.ts: portableofficecabin.com). */
export const PRODUCTION_SITE_HOSTS: readonly string[] = ["portableofficecabin.com", "www.portableofficecabin.com"];

/** Supabase projects that are production (supabase/config.toml, .env; migrated 2026-07-05). */
export const PRODUCTION_SUPABASE_PROJECT_REFS: readonly string[] = ["qsrlfsjtuymuhvwnsegq"];

/** Set by next.config.ts only, to the comma-separated SKUs that passed at build time ("" otherwise). */
export const BUILD_ACTIVATION_VARIABLE = "POC_MERCHANT_CONVERSION_ACTIVE";

/** The variables an isolated test environment sets, besides its own Supabase and Razorpay test values. */
export const ACTIVATION_VARIABLES = {
  activation: "MERCHANT_CONVERSION_TEST_ACTIVATION",
  environment: "MERCHANT_CONVERSION_TEST_ENVIRONMENT",
  siteHost: "MERCHANT_CONVERSION_TEST_SITE_HOST",
  supabaseRef: "MERCHANT_CONVERSION_TEST_SUPABASE_REF",
} as const;

export type ActivationRefusal =
  | "not-requested"
  | "unknown-candidate"
  | "environment-not-isolated"
  | "site-host-missing"
  | "site-host-mismatch"
  | "site-host-production"
  | "supabase-ref-missing"
  | "supabase-ref-mismatch"
  | "supabase-ref-production"
  | "supabase-key-other-project"
  | "razorpay-key-missing"
  | "razorpay-not-test-mode"
  | "razorpay-live-key-present";

export type ActivationEnv = Readonly<Record<string, string | undefined>>;

export interface ConversionActivation {
  /** True when MERCHANT_CONVERSION_TEST_ACTIVATION names anything at all. */
  readonly requested: boolean;
  /** The SKUs switched on: all of those requested, or none. */
  readonly active: readonly string[];
  /** Why nothing is switched on (empty when active). Codes only, never values. */
  readonly refusals: readonly ActivationRefusal[];
}

const SUPABASE_REF = /^[a-z0-9]{20}$/;
const HOST = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/;
const RAZORPAY_TEST_KEY_PREFIX = "rzp_test_";
const RAZORPAY_LIVE_KEY_PREFIX = "rzp_live_";

const trimmed = (v: string | undefined): string => (typeof v === "string" ? v.trim() : "");

function skuList(v: string | undefined): string[] {
  return trimmed(v)
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function isRegistered(sku: string): boolean {
  return Object.prototype.hasOwnProperty.call(CONVERSION_CANDIDATES, sku);
}

/** The lower-case host of an http(s) URL, or undefined. */
function hostOf(url: string | undefined): string | undefined {
  const v = trimmed(url);
  if (!v) return undefined;
  try {
    const u = new URL(v);
    if (u.protocol !== "https:" && u.protocol !== "http:") return undefined;
    return u.hostname.toLowerCase() || undefined;
  } catch {
    return undefined;
  }
}

function declaredHost(v: string | undefined): string | undefined {
  const h = trimmed(v).toLowerCase();
  return HOST.test(h) ? h : undefined;
}

function isProductionHost(host: string | undefined): boolean {
  return host !== undefined && PRODUCTION_SITE_HOSTS.includes(host);
}

/** The project ref of a hosted Supabase URL (https://<ref>.supabase.co), or undefined. */
function supabaseRefOf(url: string | undefined): string | undefined {
  const host = hostOf(url);
  const m = host?.match(/^([a-z0-9]{20})\.supabase\.co$/);
  return m ? m[1] : undefined;
}

/**
 * The project a key belongs to, where the key says so. A legacy JWT key carries a `ref` claim; the newer
 * sb_publishable_ / sb_secret_ keys carry none ("opaque"). A value that looks like a JWT but cannot be read,
 * or has no ref claim, is "unreadable", which refuses.
 */
function keyProject(v: string | undefined): { kind: "absent" | "opaque" | "unreadable" } | { kind: "ref"; ref: string } {
  const key = trimmed(v);
  if (!key) return { kind: "absent" };
  const parts = key.split(".");
  if (parts.length !== 3) return { kind: "opaque" };
  try {
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload: unknown = JSON.parse(atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)));
    const ref = typeof payload === "object" && payload !== null ? (payload as { ref?: unknown }).ref : undefined;
    return typeof ref === "string" && ref ? { kind: "ref", ref } : { kind: "unreadable" };
  } catch {
    return { kind: "unreadable" };
  }
}

/**
 * Decide, from one environment, which candidates are switched on. Fail-closed: every condition is checked
 * and any refusal switches every requested SKU off.
 */
export function resolveConversionActivation(env: ActivationEnv): ConversionActivation {
  const requested = skuList(env[ACTIVATION_VARIABLES.activation]);
  if (requested.length === 0) return { requested: false, active: [], refusals: ["not-requested"] };

  const refusals = new Set<ActivationRefusal>();

  // 1. Only registered candidates, each named once.
  if (new Set(requested).size !== requested.length || !requested.every(isRegistered)) refusals.add("unknown-candidate");

  // 2. The isolated environment's identity.
  if (trimmed(env[ACTIVATION_VARIABLES.environment]) !== ISOLATED_TEST_ENVIRONMENT) refusals.add("environment-not-isolated");
  const testHost = declaredHost(env[ACTIVATION_VARIABLES.siteHost]);
  const siteHost = hostOf(env.NEXT_PUBLIC_SITE_URL);
  if (!testHost) refusals.add("site-host-missing");
  else if (siteHost !== testHost) refusals.add("site-host-mismatch");
  if (isProductionHost(testHost) || isProductionHost(siteHost)) refusals.add("site-host-production");

  // 3. A separate Supabase test project, the same one everywhere it is named.
  const testRef = trimmed(env[ACTIVATION_VARIABLES.supabaseRef]);
  const publicRef = supabaseRefOf(env.NEXT_PUBLIC_SUPABASE_URL);
  const serverUrl = trimmed(env.SUPABASE_URL);
  const serverRef = serverUrl ? supabaseRefOf(serverUrl) : undefined;
  if (!SUPABASE_REF.test(testRef)) refusals.add("supabase-ref-missing");
  else if (publicRef !== testRef || (serverUrl && serverRef !== testRef)) refusals.add("supabase-ref-mismatch");
  if ([testRef, publicRef, serverRef].some((r) => r !== undefined && PRODUCTION_SUPABASE_PROJECT_REFS.includes(r))) {
    refusals.add("supabase-ref-production");
  }
  for (const name of ["NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"]) {
    const key = keyProject(env[name]);
    if (key.kind === "unreadable" || (key.kind === "ref" && key.ref !== testRef)) refusals.add("supabase-key-other-project");
  }

  // 4. Razorpay test mode, with no live key anywhere.
  const keyId = trimmed(env.RAZORPAY_KEY_ID);
  if (!keyId) refusals.add("razorpay-key-missing");
  else if (!keyId.startsWith(RAZORPAY_TEST_KEY_PREFIX)) refusals.add("razorpay-not-test-mode");
  for (const [name, value] of Object.entries(env)) {
    if (!/^(NEXT_PUBLIC_)?RAZORPAY_/.test(name)) continue;
    if (trimmed(value).startsWith(RAZORPAY_LIVE_KEY_PREFIX)) refusals.add("razorpay-live-key-present");
  }

  const list = [...refusals];
  return { requested: true, active: list.length === 0 ? requested : [], refusals: list };
}

/** What next.config.ts stores in BUILD_ACTIVATION_VARIABLE: the switched-on SKUs, comma-separated, or "". */
export function encodeBuildActivation(activation: ConversionActivation): string {
  return activation.refusals.length === 0 ? activation.active.join(",") : "";
}

const NONE: ReadonlySet<string> = new Set<string>();

export interface ActiveCandidatesInput {
  /** The build result (BUILD_ACTIVATION_VARIABLE), as inlined by next.config.ts. */
  readonly build: string | undefined;
  /** NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SITE_URL, as inlined into the bundle. */
  readonly publicSupabaseUrl: string | undefined;
  readonly publicSiteUrl: string | undefined;
  /** The server's own environment, on the server; undefined in the browser. */
  readonly server: ActivationEnv | undefined;
}

/**
 * The candidates switched on where this code runs. Pure: activeConversionCandidates() below passes the real
 * inputs. The build result must name registered candidates and match the public Supabase project and site
 * host; on the server, the server's own environment must pass resolveConversionActivation() for each SKU too.
 */
export function activeCandidatesFor(input: ActiveCandidatesInput): ReadonlySet<string> {
  const built = skuList(input.build);
  if (built.length === 0 || new Set(built).size !== built.length || !built.every(isRegistered)) return NONE;
  const ref = supabaseRefOf(input.publicSupabaseUrl);
  const host = hostOf(input.publicSiteUrl);
  if (!ref || PRODUCTION_SUPABASE_PROJECT_REFS.includes(ref) || !host || isProductionHost(host)) return NONE;
  if (input.server === undefined) return new Set(built);
  const resolved = resolveConversionActivation(input.server);
  if (resolved.refusals.length > 0) return NONE;
  if (supabaseRefOf(input.server.NEXT_PUBLIC_SUPABASE_URL) !== ref || hostOf(input.server.NEXT_PUBLIC_SITE_URL) !== host) return NONE;
  const active = built.filter((sku) => resolved.active.includes(sku));
  return active.length > 0 ? new Set(active) : NONE;
}

let cached: ReadonlySet<string> | undefined;

/**
 * The candidates switched on in this process, worked out once when the catalogue first loads. After changing
 * the test environment, rebuild and restart the server: a running process never switches on, or off, mid-way.
 */
export function activeConversionCandidates(): ReadonlySet<string> {
  if (cached === undefined) {
    cached = activeCandidatesFor({
      // Each is a literal process.env reference, so Next inlines it into the bundle.
      build: process.env.POC_MERCHANT_CONVERSION_ACTIVE,
      publicSupabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
      publicSiteUrl: process.env.NEXT_PUBLIC_SITE_URL,
      server: typeof window === "undefined" ? process.env : undefined,
    });
  }
  return cached;
}

export function isConversionCandidate(sku: string): boolean {
  return isRegistered(sku);
}

/** True only for a registered candidate switched on in this process. */
export function isConversionCandidateActive(sku: string): boolean {
  return isRegistered(sku) && activeConversionCandidates().has(sku);
}

/**
 * A candidate's record: `online` while it is switched on (isConversionCandidateActive), else `enquiry`, its
 * enquiry-only release. Both must be the same registered product (id and SKU); otherwise `enquiry`.
 */
export function conversionCandidate<T extends { readonly id: string; readonly sku: string }>(states: {
  readonly enquiry: T;
  readonly online: T;
}): T {
  const { enquiry, online } = states;
  const same = enquiry.id === online.id && enquiry.sku === online.sku;
  const registered = isRegistered(online.sku) && CONVERSION_CANDIDATES[online.sku]?.productId === online.id;
  return same && registered && isConversionCandidateActive(online.sku) ? online : enquiry;
}
