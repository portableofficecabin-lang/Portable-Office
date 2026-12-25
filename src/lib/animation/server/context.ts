/**
 * ROUTE CONTEXT — the boilerplate every animation-studio route needs, in one place.
 *
 * Each route begins by answering the same four questions: is Supabase configured, who is asking,
 * do they own this project, and are they inside their rate limit. Duplicating that in nine route
 * files is how one of them ends up missing the ownership check. So it happens here.
 *
 * Every failure returns a NextResponse the route can hand straight back, with a message written
 * for the visitor rather than for a log.
 */

import { NextResponse } from "next/server";

import { createClient as createSupabaseServerClient } from "@/lib/supabase/server";

import { missingStudioEnv } from "../env";
import { STUDIO_OFF_MESSAGE, studioEnabled } from "../switch";
import { JSON_BODY_MAX_BYTES, readBodyCapped } from "./body";
import {
  GLOBAL_LIMIT_MESSAGE,
  LIMIT_CHECK_FAILED_MESSAGE,
  MAX_ACTIVE_PROJECTS,
  TOO_MANY_PROJECTS_MESSAGE,
  limitChecks,
  requestAddressKey,
  type LimitBucket,
  type LimitScope,
} from "./guard";
import {
  countActiveProjects,
  loadProject,
  ownsProject,
  rateLimit,
  studioClient,
  type LoadedProject,
} from "./repo";
import { getOrCreateStudioSession, readStudioSession, STUDIO_COOKIE, studioCookieOptions } from "./session";

export type Admin = NonNullable<ReturnType<typeof studioClient>>;

export interface StudioContext {
  admin: Admin;
  ownerSession: string;
  /** Set when a fresh cookie must be attached to the response. */
  setCookie: string | null;
  userId: string | null;
  /** The client's address as a counter key (./guard.ts): an HMAC, never the address itself. */
  addressKey: string;
}

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...(extra ?? {}) }, { status });
}

/** Attach the studio cookie to a response when one was minted this request. */
export function withSession<T extends NextResponse>(res: T, ctx: { setCookie: string | null }): T {
  if (ctx.setCookie) res.cookies.set(STUDIO_COOKIE, ctx.setCookie, studioCookieOptions());
  return res;
}

/**
 * Establish the request context, minting a visitor session if needed.
 *
 * Returns a NextResponse instead of a context when the server is not configured — a studio route
 * on a server with no Supabase credentials must say so plainly rather than 500 on the first query.
 */
export async function studioContext(): Promise<StudioContext | NextResponse> {
  // The switch comes first: switched off, every route answers the same way whatever else is
  // configured, names no variable, mints no cookie and does no work.
  if (!studioEnabled()) return jsonError(STUDIO_OFF_MESSAGE, 503);

  const missing = missingStudioEnv();
  if (missing.length > 0) {
    console.error(`[animation-studio] missing env: ${missing.join(", ")}`);
    return jsonError(
      `The animation studio is not configured on this server (missing: ${missing.join(", ")}).`,
      503,
    );
  }

  const admin = studioClient();
  if (!admin) return jsonError("The animation studio is not configured on this server.", 503);

  const session = await getOrCreateStudioSession();
  if (!session) {
    return jsonError(
      "The animation studio cannot identify your session on this server (missing: ANIMATION_STUDIO_SESSION_SECRET).",
      503,
    );
  }

  let userId: string | null = null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    userId = data?.user?.id ?? null;
  } catch {
    // Anonymous is the normal case here — the studio does not require a login.
    userId = null;
  }

  return {
    admin,
    ownerSession: session.ownerSession,
    setCookie: session.setCookieValue,
    userId,
    addressKey: await requestAddressKey(),
  };
}

/** Read-only context for routes that must NOT mint a cookie (e.g. the public share page). */
export async function readOnlyContext(): Promise<{ admin: Admin; ownerSession: string | null } | NextResponse> {
  if (!studioEnabled()) return jsonError(STUDIO_OFF_MESSAGE, 503);
  const admin = studioClient();
  if (!admin) return jsonError("The animation studio is not configured on this server.", 503);
  return { admin, ownerSession: await readStudioSession() };
}

export interface OwnedProject {
  ctx: StudioContext;
  loaded: LoadedProject;
}

/** Load a project and refuse unless the requester owns it. */
export async function requireOwnedProject(publicId: string): Promise<OwnedProject | NextResponse> {
  const ctx = await studioContext();
  if (ctx instanceof NextResponse) return ctx;

  const loaded = await loadProject(ctx.admin, publicId);
  if (!loaded) return withSession(jsonError("That project no longer exists.", 404), ctx);

  if (!ownsProject(loaded, ctx.ownerSession, ctx.userId)) {
    // 404, not 403: confirming a project id exists to someone who does not own it is an
    // enumeration oracle. They cannot tell "wrong id" from "not yours", which is correct.
    return withSession(jsonError("That project no longer exists.", 404), ctx);
  }

  return { ctx, loaded };
}

export type LimitOutcome = { ok: true } | { ok: false; scope: LimitScope | "error" };

/**
 * Count one use of `bucket` at every level of ./guard.ts LIMITS, in order, stopping at the first
 * level that refuses. A counter that cannot be read refuses too ("error"): it fails closed.
 */
export async function checkLimits(
  ctx: Pick<StudioContext, "admin" | "ownerSession" | "addressKey">,
  bucket: LimitBucket,
  projectId?: string,
): Promise<LimitOutcome> {
  for (const check of limitChecks(bucket, ctx, projectId)) {
    const result = await rateLimit(ctx.admin, bucket, check.identity, check.window.limit, check.window.windowSeconds);
    if (result === "error") return { ok: false, scope: "error" };
    if (result === "limited") return { ok: false, scope: check.scope };
  }
  return { ok: true };
}

/**
 * Enforce a bucket's limits. Returns null when the caller may proceed; otherwise a 429 carrying
 * `message` (or the site-wide message, when it is the daily total that is used up), or a 503
 * when the counters could not be checked.
 */
export async function enforceRateLimit(
  ctx: StudioContext,
  bucket: LimitBucket,
  message: string,
  opts?: { projectId?: string },
): Promise<NextResponse | null> {
  const outcome = await checkLimits(ctx, bucket, opts?.projectId);
  if (outcome.ok) return null;
  if (outcome.scope === "error") return withSession(jsonError(LIMIT_CHECK_FAILED_MESSAGE, 503), ctx);
  return withSession(jsonError(outcome.scope === "global" ? GLOBAL_LIMIT_MESSAGE : message, 429), ctx);
}

/** Refuse a new project (create or duplicate) once the visitor holds MAX_ACTIVE_PROJECTS. */
export async function enforceProjectCap(ctx: StudioContext): Promise<NextResponse | null> {
  const active = await countActiveProjects(ctx.admin, ctx.ownerSession, ctx.userId);
  if (active === null) return withSession(jsonError(LIMIT_CHECK_FAILED_MESSAGE, 503), ctx);
  if (active >= MAX_ACTIVE_PROJECTS) return withSession(jsonError(TOO_MANY_PROJECTS_MESSAGE, 409), ctx);
  return null;
}

/**
 * Parse a JSON body without letting a malformed one become a 500.
 *
 * The body is read through readBodyCapped(), so one over JSON_BODY_MAX_BYTES is never held in
 * memory: it is treated exactly like a malformed body (null).
 */
export async function readJson<T>(request: Request): Promise<T | null> {
  const body = await readBodyCapped(request, JSON_BODY_MAX_BYTES);
  if (!body.ok || body.bytes.byteLength === 0) return null;
  try {
    return JSON.parse(new TextDecoder().decode(body.bytes)) as T;
  } catch {
    return null;
  }
}
