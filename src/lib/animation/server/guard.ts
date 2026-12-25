/**
 * ABUSE LIMITS FOR THE ANIMATION STUDIO — SERVER ONLY.
 *
 * The studio is open to anonymous visitors, and an anonymous visitor's session is free: clear the
 * cookie and the next request mints a new one. A limit counted per session alone therefore stops
 * an honest visitor and nobody else. So every limited action is counted at up to four levels,
 * each in the database (the same atomic counter as before, see animation_rate_limit_hit):
 *
 *   session   the visitor's signed cookie                   — the old, per-visitor limit
 *   project   the project the action is on (where it matters) — caps work on any one project
 *   address   the client's network address, HMAC-hashed      — survives a cleared cookie
 *   global    the whole site, per day                        — caps the total spend and storage
 *
 * The first level that refuses wins, and later levels are not counted for that request, so an
 * honest visitor turned away by their own limit does not use up the site-wide allowance.
 *
 * ── THE CLIENT ADDRESS ──────────────────────────────────────────────────────────────────────
 * Read from ONE header, set by the reverse proxy: `X-Real-IP` by default, which the site's nginx
 * sets to the connecting address and which a visitor cannot override through nginx. Change it
 * with ANIMATION_STUDIO_CLIENT_IP_HEADER (a header name) only if the proxy in front differs.
 * Never X-Forwarded-For's first entry: that one is whatever the visitor sent. If the header holds
 * a list, the LAST entry is used, because that is the one the nearest proxy added.
 *
 * An IPv6 address is grouped by its /64, because one connection is routinely given a whole /64
 * and could otherwise rotate through it. A missing or unreadable address is counted in one shared
 * "unknown" bucket, so having no address is never a way around the limit.
 *
 * The address is stored only as an HMAC with the studio's server secret, truncated: the counter
 * table never holds an address, and its keys cannot be reversed without that secret.
 *
 * ── FAILS CLOSED ────────────────────────────────────────────────────────────────────────────
 * If a counter cannot be checked, the action is refused with a 503 rather than allowed. These
 * limits protect paid AI calls and storage, so "the counter table hiccuped" must not mean
 * "unlimited".
 */

import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { headers } from "next/headers";

import { studioSessionSecret } from "../env";

export interface LimitWindow {
  limit: number;
  windowSeconds: number;
}

export interface BucketPolicy {
  session: LimitWindow;
  address: LimitWindow;
  global: LimitWindow;
  /** Counted only when the route names the project it acts on. */
  project?: LimitWindow;
}

export type LimitBucket =
  | "project-create"
  | "project-duplicate"
  | "asset-upload"
  | "analyze"
  | "improve-prompt"
  | "comment"
  | "export"
  | "render-submit"
  | "render-scene";

const HOUR = 3600;
const DAY = 86_400;
const per = (limit: number, windowSeconds: number): LimitWindow => ({ limit, windowSeconds });

/**
 * Every limit in one table. The session numbers are the ones the routes used before; the
 * address, project and global numbers are new.
 *
 * "render-scene" is the paid one: it is counted once for every scene submitted to the video
 * provider (a full film is about six), so its global figure is the most scene renders the site
 * pays for in a day. Raise it deliberately, by a reviewed change, never as a quick fix.
 */
export const LIMITS: Readonly<Record<LimitBucket, BucketPolicy>> = {
  "project-create": { session: per(20, HOUR), address: per(30, HOUR), global: per(300, DAY) },
  "project-duplicate": { session: per(10, HOUR), address: per(15, HOUR), global: per(100, DAY) },
  "asset-upload": {
    session: per(60, HOUR),
    address: per(60, HOUR),
    global: per(400, DAY),
    project: per(40, DAY),
  },
  analyze: { session: per(12, HOUR), address: per(20, HOUR), global: per(200, DAY), project: per(20, DAY) },
  "improve-prompt": { session: per(60, HOUR), address: per(60, HOUR), global: per(300, DAY) },
  comment: { session: per(60, HOUR), address: per(90, HOUR), global: per(1000, DAY), project: per(200, DAY) },
  export: { session: per(20, HOUR), address: per(20, HOUR), global: per(60, DAY), project: per(20, DAY) },
  "render-submit": { session: per(10, HOUR), address: per(10, HOUR), global: per(60, DAY) },
  "render-scene": { session: per(12, DAY), address: per(12, DAY), global: per(24, DAY), project: per(18, DAY) },
};

/** Saved (not deleted) projects one visitor may hold at once. */
export const MAX_ACTIVE_PROJECTS = 10;

export const LIMIT_CHECK_FAILED_MESSAGE =
  "The animation studio cannot check its usage limits right now, so nothing was started. Please try again in a few minutes.";
export const GLOBAL_LIMIT_MESSAGE =
  "The animation studio has reached today's limit for this. Please try again tomorrow, or contact us.";
export const TOO_MANY_PROJECTS_MESSAGE = `You already have ${MAX_ACTIVE_PROJECTS} saved projects. Delete one you no longer need, or continue an existing one.`;
export const BUSY_MESSAGE =
  "The animation studio is busy with other work right now. Please try again in a minute.";

/** The order the levels are checked in. */
export type LimitScope = "session" | "project" | "address" | "global";

/** The counter identities for one request, in checking order, with their windows. */
export function limitChecks(
  bucket: LimitBucket,
  who: { ownerSession: string; addressKey: string },
  projectId?: string,
): Array<{ scope: LimitScope; identity: string; window: LimitWindow }> {
  const policy = LIMITS[bucket];
  const checks: Array<{ scope: LimitScope; identity: string; window: LimitWindow }> = [
    { scope: "session", identity: `s:${who.ownerSession}`, window: policy.session },
  ];
  if (policy.project && projectId) {
    checks.push({ scope: "project", identity: `p:${projectId}`, window: policy.project });
  }
  checks.push(
    { scope: "address", identity: `a:${who.addressKey}`, window: policy.address },
    { scope: "global", identity: "g", window: policy.global },
  );
  return checks;
}

/* ------------------------------------------------------------------ *
 * Client address
 * ------------------------------------------------------------------ */

export const DEFAULT_ADDRESS_HEADER = "x-real-ip";

/** The header the client address is read from. An invalid override falls back to the default. */
export function addressHeaderName(): string {
  const v = (process.env.ANIMATION_STUDIO_CLIENT_IP_HEADER ?? "").trim().toLowerCase();
  return /^[a-z0-9-]{1,64}$/.test(v) ? v : DEFAULT_ADDRESS_HEADER;
}

/**
 * The address a request is counted under: an IPv4 address, an IPv6 /64 written as
 * "xxxx:xxxx:xxxx:xxxx::/64", or null when the value is not an address at all.
 */
export function normaliseAddress(raw: string | null | undefined): string | null {
  const parts = (raw ?? "").split(",");
  let v = (parts[parts.length - 1] ?? "").trim();
  if (!v) return null;

  // "[v6]:port" and "[v6]"
  const bracketed = /^\[([^\]]+)\](?::\d+)?$/.exec(v);
  if (bracketed) v = bracketed[1];
  // "v4:port"
  const v4port = /^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/.exec(v);
  if (v4port) v = v4port[1];
  // An IPv6 zone ("fe80::1%eth0") names an interface, not a different client.
  v = v.replace(/%.*$/, "");

  const mapped = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(v);
  if (mapped) v = mapped[1];

  const family = isIP(v);
  if (family === 4) return v;
  if (family !== 6) return null;

  const groups = expandIpv6(v);
  if (!groups) return null;
  return `${groups.slice(0, 4).join(":")}::/64`;
}

/** The eight 4-digit groups of a valid IPv6 address (already checked by isIP). */
function expandIpv6(v: string): string[] | null {
  const lower = v.toLowerCase();
  const [headPart, tailPart] = lower.includes("::") ? lower.split("::", 2) : [lower, null];
  const toGroups = (s: string): string[] => {
    if (!s) return [];
    const out: string[] = [];
    for (const piece of s.split(":")) {
      if (piece.includes(".")) {
        // An embedded IPv4 tail, e.g. 64:ff9b::192.0.2.1 — two groups.
        const o = piece.split(".").map(Number);
        out.push(((o[0] << 8) | o[1]).toString(16), ((o[2] << 8) | o[3]).toString(16));
      } else {
        out.push(piece);
      }
    }
    return out;
  };
  const head = toGroups(headPart);
  const tail = tailPart === null ? [] : toGroups(tailPart);
  const fill = tailPart === null ? 0 : 8 - head.length - tail.length;
  if (fill < 0) return null;
  const all = [...head, ...Array<string>(fill).fill("0"), ...tail];
  if (all.length !== 8) return null;
  return all.map((g) => g.padStart(4, "0"));
}

/** The counter key for an address: a truncated HMAC, or "unknown" for no address. */
export function addressKey(address: string | null, secret: string | null): string {
  if (!address || !secret) return "unknown";
  return createHmac("sha256", secret).update(`studio-address:${address}`, "utf8").digest("hex").slice(0, 32);
}

/** The current request's address key. Call only inside a request (it reads the headers). */
export async function requestAddressKey(): Promise<string> {
  const h = await headers();
  return addressKey(normaliseAddress(h.get(addressHeaderName())), studioSessionSecret());
}
