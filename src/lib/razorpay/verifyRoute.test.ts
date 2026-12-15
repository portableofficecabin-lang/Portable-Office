import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { register } from "node:module";
import { createHmac } from "node:crypto";

/**
 * POST /api/razorpay/verify with a signature that does not verify (issue #103).
 *
 * A guest order (user_id NULL) is confirmed without a session, so `user` is null in the route.
 * The signature-mismatch log line read `user.id`, which threw a TypeError before the route could
 * answer: the browser got an empty 500 instead of the verification error, and the mismatch was
 * never logged. These tests run the real route handler on TEST DATA and TEST CREDENTIALS only:
 *   • Supabase is replaced by in-memory fakes. There is no network and no database. The session
 *     client returns the user under test (none for a guest). The service-role client serves one
 *     fake order and records every query, so a write that would mark it paid is visible.
 *   • `fetch` is stubbed and records its calls, so Razorpay is never contacted.
 *   • The Razorpay key pair and Supabase settings are made-up test values, set on process.env for
 *     the duration of each test and restored afterwards.
 * The real env reader (src/lib/razorpay/env.ts) and signature check (src/lib/razorpay/signature.ts)
 * run unchanged.
 *
 * How the fakes get in: scripts/vitest-compat.mjs has no `vi.mock`, so a module resolve hook sends
 * the route's two Supabase imports (and only the route's) to the fakes below. `node --test` runs
 * every test file in its own process, so the hook never reaches another test file.
 */

// ── Test data and test credentials (never real) ─────────────────────────────────────────────
const TEST_ENV = {
  RAZORPAY_KEY_ID: "rzp_test_ISSUE103000000",
  RAZORPAY_KEY_SECRET: "test_secret_issue_103_not_a_real_key",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key-issue-103-not-real",
} as const;
const ORDER_ID = "00000000-0000-4000-8000-000000000103";
const RAZORPAY_ORDER_ID = "order_TEST103GUEST";
const PAYMENT_ID = "pay_TEST103GUEST";
const SIGNED_IN_USER_ID = "00000000-0000-4000-8000-0000000001aa";

const hmac = (message: string, secret: string): string =>
  createHmac("sha256", secret).update(message).digest("hex");
/** A well-formed signature made with the WRONG key: it is what an invalid signature looks like. */
const INVALID_SIGNATURE = hmac(`${RAZORPAY_ORDER_ID}|${PAYMENT_ID}`, "wrong_test_secret");
/** The signature Razorpay would send for this test order under the TEST key. */
const GENUINE_TEST_SIGNATURE = hmac(`${RAZORPAY_ORDER_ID}|${PAYMENT_ID}`, TEST_ENV.RAZORPAY_KEY_SECRET);

// ── In-memory Supabase fakes ────────────────────────────────────────────────────────────────
interface FakeOrder {
  id: string;
  order_number: string;
  user_id: string | null;
  payment_status: string;
  razorpay_order_id: string | null;
  total_amount: number | null;
}
type Filter = readonly ["eq" | "neq", string, unknown];
interface RecordedQuery {
  table: string;
  action: "select" | "update" | "insert" | "delete";
  values?: unknown;
  filters: Filter[];
}
interface QueryResult {
  data: unknown;
  error: { message: string } | null;
}

/** The slice of the supabase-js query builder the route uses; every call is recorded. */
class FakeQuery implements PromiseLike<QueryResult> {
  constructor(
    private readonly query: RecordedQuery,
    private readonly order: FakeOrder,
  ) {}

  select(): this {
    return this; // `.update(...).select("id")` stays an update
  }

  update(values: unknown): this {
    this.query.action = "update";
    this.query.values = values;
    return this;
  }

  insert(values: unknown): Promise<QueryResult> {
    this.query.action = "insert";
    this.query.values = values;
    return Promise.resolve({ data: null, error: null });
  }

  delete(): this {
    this.query.action = "delete";
    return this;
  }

  eq(column: string, value: unknown): this {
    this.query.filters.push(["eq", column, value]);
    return this;
  }

  neq(column: string, value: unknown): this {
    this.query.filters.push(["neq", column, value]);
    return this;
  }

  maybeSingle(): Promise<QueryResult> {
    const wantsThisOrder = this.query.filters.some(([op, col, val]) => op === "eq" && col === "id" && val === this.order.id);
    return Promise.resolve({ data: this.query.table === "orders" && wantsThisOrder ? { ...this.order } : null, error: null });
  }

  then<A = QueryResult, B = never>(
    onFulfilled?: ((value: QueryResult) => A | PromiseLike<A>) | null,
    onRejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    const data = this.query.action === "update" ? [{ id: this.order.id }] : null;
    return Promise.resolve<QueryResult>({ data, error: null }).then(onFulfilled, onRejected);
  }
}

interface TestState {
  user: { id: string } | null;
  order: FakeOrder;
  queries: RecordedQuery[];
  adminClientArgs: Array<[string, string]>;
}
let state: TestState;

interface VerifyRouteFakes {
  sessionClient(): { auth: { getUser(): Promise<{ data: { user: { id: string } | null }; error: null }> } };
  adminClient(url: string, key: string): { from(table: string): FakeQuery };
}
(globalThis as typeof globalThis & { __razorpayVerifyFakes?: VerifyRouteFakes }).__razorpayVerifyFakes = {
  sessionClient: () => ({
    auth: { getUser: () => Promise.resolve({ data: { user: state.user }, error: null }) },
  }),
  adminClient: (url, key) => {
    state.adminClientArgs.push([url, key]);
    return {
      from: (table) => {
        const query: RecordedQuery = { table, action: "select", filters: [] };
        state.queries.push(query);
        return new FakeQuery(query, state.order);
      },
    };
  },
};

const asModule = (source: string): string => `data:text/javascript,${encodeURIComponent(source)}`;
const FAKE_MODULES: Record<string, string> = {
  server: asModule(
    "export async function createClient() { return globalThis.__razorpayVerifyFakes.sessionClient(); }",
  ),
  admin: asModule(
    "export function createSupabaseAdminClient(url, key) { return globalThis.__razorpayVerifyFakes.adminClient(url, key); }",
  ),
};
// tsx rewrites the "@/lib/supabase/…" alias to an absolute file URL before resolve hooks see it, so the
// hook matches the module path whichever form arrives.
register(
  asModule(`
    const FAKES = ${JSON.stringify(FAKE_MODULES)};
    const ROUTE = "/app/api/razorpay/verify/route.ts";
    const SUPABASE = /(?:^|\\/)lib\\/supabase\\/(server|admin)(?:\\.ts)?$/;
    export async function resolve(specifier, context, nextResolve) {
      const parent = context.parentURL ? new URL(context.parentURL).pathname : "";
      const path = specifier.startsWith("file:") ? new URL(specifier).pathname : specifier;
      const fake = parent.endsWith(ROUTE) ? SUPABASE.exec(path) : null;
      if (fake) return { url: FAKES[fake[1]], shortCircuit: true };
      return nextResolve(specifier, context);
    }
  `),
);

const { POST } = await import("../../../app/api/razorpay/verify/route");

// ── Per-test environment: test credentials, captured logs, recorded fetches ───────────────────
const realEnv = Object.fromEntries(Object.keys(TEST_ENV).map((k) => [k, process.env[k]]));
const realFetch = globalThis.fetch;
const realConsoleError = console.error;
const realConsoleWarn = console.warn;
let errorLines: string[];
let warnLines: string[];
let fetchCalls: string[];
let fetchReply: () => Response;

beforeEach(() => {
  Object.assign(process.env, TEST_ENV);
  errorLines = [];
  warnLines = [];
  fetchCalls = [];
  fetchReply = () => {
    throw new Error("network is disabled in this test");
  };
  console.error = (...args: unknown[]) => {
    errorLines.push(args.map(String).join(" "));
  };
  console.warn = (...args: unknown[]) => {
    warnLines.push(args.map(String).join(" "));
  };
  globalThis.fetch = (input: string | URL | Request) => {
    fetchCalls.push(typeof input === "string" ? input : input instanceof URL ? input.href : input.url);
    return Promise.resolve().then(fetchReply);
  };
});

afterEach(() => {
  for (const [k, v] of Object.entries(realEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  console.error = realConsoleError;
  console.warn = realConsoleWarn;
  globalThis.fetch = realFetch;
});

function useOrder(order: Partial<FakeOrder>, user: { id: string } | null): void {
  state = {
    user,
    order: {
      id: ORDER_ID,
      order_number: "TEST-103",
      user_id: null,
      payment_status: "pending",
      razorpay_order_id: RAZORPAY_ORDER_ID,
      total_amount: 100,
      ...order,
    },
    queries: [],
    adminClientArgs: [],
  };
}

const verify = (signature: string): Promise<Response> =>
  POST(
    new Request("http://localhost/api/razorpay/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        razorpay_order_id: RAZORPAY_ORDER_ID,
        razorpay_payment_id: PAYMENT_ID,
        razorpay_signature: signature,
        orderId: ORDER_ID,
      }),
    }),
  );

const writes = (): RecordedQuery[] => state.queries.filter((q) => q.action !== "select");

describe("POST /api/razorpay/verify: invalid signature (issue #103)", () => {
  it("guest with no user object: returns the verification error, logs the mismatch, never marks the order paid", async () => {
    useOrder({ user_id: null }, null);

    const res = await verify(INVALID_SIGNATURE);

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Payment could not be verified." });
    expect(errorLines).toEqual([`[razorpay/verify] SIGNATURE MISMATCH for order ${ORDER_ID} (user guest)`]);
    // Only the order lookup ran: no update (so never "paid"), no history row, no cart change.
    expect(state.queries.map((q) => `${q.action} ${q.table}`)).toEqual(["select orders"]);
    expect(writes()).toEqual([]);
    expect(state.order.payment_status).toBe("pending");
    // Rejected before the amount check, so Razorpay was never called.
    expect(fetchCalls).toEqual([]);
    // Built from the test credentials only.
    expect(state.adminClientArgs).toEqual([[TEST_ENV.NEXT_PUBLIC_SUPABASE_URL, TEST_ENV.SUPABASE_SERVICE_ROLE_KEY]]);
  });

  it("signed-in owner: same verification error, and the log still names the user id", async () => {
    useOrder({ user_id: SIGNED_IN_USER_ID }, { id: SIGNED_IN_USER_ID });

    const res = await verify(INVALID_SIGNATURE);

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "Payment could not be verified." });
    expect(errorLines).toEqual([`[razorpay/verify] SIGNATURE MISMATCH for order ${ORDER_ID} (user ${SIGNED_IN_USER_ID})`]);
    expect(writes()).toEqual([]);
    expect(fetchCalls).toEqual([]);
  });

  it("control: a genuine test-key signature for the same guest order does reach the paid update", async () => {
    // Proves the fakes above would SEE a paid write, so "no writes" in the tests above is a real result.
    useOrder({ user_id: null }, null);
    fetchReply = () =>
      Response.json({ order_id: RAZORPAY_ORDER_ID, amount: 100 * 100, currency: "INR", status: "captured" });

    const res = await verify(GENUINE_TEST_SIGNATURE);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ orderNumber: "TEST-103" });
    expect(errorLines).toEqual([]);
    expect(fetchCalls).toEqual([`https://api.razorpay.com/v1/payments/${PAYMENT_ID}`]);
    expect(writes().map((q) => `${q.action} ${q.table}`)).toEqual(["update orders", "insert order_status_history"]);
    const [update, history] = writes();
    expect(update.values).toEqual({
      payment_status: "paid",
      status: "confirmed",
      razorpay_payment_id: PAYMENT_ID,
      razorpay_signature: GENUINE_TEST_SIGNATURE,
    });
    expect(update.filters).toEqual([
      ["eq", "id", ORDER_ID],
      ["neq", "payment_status", "paid"],
    ]);
    expect((history.values as { created_by: unknown }).created_by).toBeNull();
  });
});
