/**
 * Environments for the Merchant conversion activation tests (src/lib/commerce/conversionActivation.ts). Pure:
 * importing this changes nothing. Every value is a FIXTURE, never a credential: the Razorpay and Supabase key
 * shapes are assembled at run time, so no key-shaped literal sits in the repository.
 */
import { ISOLATED_TEST_ENVIRONMENT, PRODUCTION_SITE_HOSTS, PRODUCTION_SUPABASE_PROJECT_REFS } from "@/lib/commerce/conversionActivation";

export type FixtureEnv = Record<string, string | undefined>;

/** A made-up Supabase project ref (20 lower-case letters), standing for the separate test project. */
export const TEST_SUPABASE_REF = "isolatedtestprojecta";
export const TEST_SITE_HOST = "127.0.0.1";
export const TEST_SITE_URL = "http://127.0.0.1:3100";
export const PRODUCTION_SUPABASE_REF = PRODUCTION_SUPABASE_PROJECT_REFS[0];
export const PRODUCTION_SITE_URL = `https://${PRODUCTION_SITE_HOSTS[0]}`;

/** A Razorpay key id of the given mode, e.g. rzp + "_test_" + fixture. */
export const razorpayKeyId = (mode: "test" | "live"): string => ["rzp", mode, "fixture0000000"].join("_");

/** An unsigned JWT-format Supabase key whose payload names `ref` (the legacy anon / service_role key shape). */
export function jwtKeyFor(ref: string, role = "anon"): string {
  const b64url = (o: object) => btoa(JSON.stringify(o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return [b64url({ alg: "HS256", typ: "JWT" }), b64url({ iss: "supabase", ref, role }), "fixturesignature"].join(".");
}

/** The opaque (non-JWT) key shapes, assembled so no key-shaped literal is committed. */
export const publishableKey = (): string => ["sb", "publishable", "fixture"].join("_");
export const secretKey = (): string => ["sb", "secret", "fixture"].join("_");

/** A complete, valid isolated test environment that switches the Portable ATM Cabin on. */
export function isolatedTestEnv(): FixtureEnv {
  return {
    MERCHANT_CONVERSION_TEST_ACTIVATION: "POC-ATM-0808",
    MERCHANT_CONVERSION_TEST_ENVIRONMENT: ISOLATED_TEST_ENVIRONMENT,
    MERCHANT_CONVERSION_TEST_SITE_HOST: TEST_SITE_HOST,
    MERCHANT_CONVERSION_TEST_SUPABASE_REF: TEST_SUPABASE_REF,
    NEXT_PUBLIC_SITE_URL: TEST_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: `https://${TEST_SUPABASE_REF}.supabase.co`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: publishableKey(),
    SUPABASE_SERVICE_ROLE_KEY: secretKey(),
    RAZORPAY_KEY_ID: razorpayKeyId("test"),
    RAZORPAY_KEY_SECRET: "fixture-key-secret",
    RAZORPAY_WEBHOOK_SECRET: "fixture-webhook-secret",
  };
}

/** Production's public values (the repository's own .env and company details) with a live-mode Razorpay key id. */
export function productionEnv(): FixtureEnv {
  return {
    NEXT_PUBLIC_SITE_URL: PRODUCTION_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: `https://${PRODUCTION_SUPABASE_REF}.supabase.co`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: publishableKey(),
    SUPABASE_SERVICE_ROLE_KEY: secretKey(),
    RAZORPAY_KEY_ID: razorpayKeyId("live"),
    RAZORPAY_KEY_SECRET: "fixture-key-secret",
    RAZORPAY_WEBHOOK_SECRET: "fixture-webhook-secret",
  };
}

/** Every variable the activation reads or that could carry a key, for clearing a process environment. */
export function isActivationRelated(name: string): boolean {
  return /^(MERCHANT_CONVERSION_|POC_MERCHANT_CONVERSION_|RAZORPAY_|NEXT_PUBLIC_RAZORPAY_|NEXT_PUBLIC_SUPABASE_|SUPABASE_)/.test(name) || name === "NEXT_PUBLIC_SITE_URL";
}

/** `base` without any activation-related variable, plus `env`. */
export function cleanEnvWith(base: FixtureEnv, env: FixtureEnv): FixtureEnv {
  const out: FixtureEnv = {};
  for (const [k, v] of Object.entries(base)) if (!isActivationRelated(k)) out[k] = v;
  return { ...out, ...env };
}
