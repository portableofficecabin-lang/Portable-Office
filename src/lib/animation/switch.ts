/**
 * THE ANIMATION STUDIO ON/OFF SWITCH — server only (Node.js routes and middleware).
 *
 * The studio runs only when ANIMATION_STUDIO_ENABLED is exactly "1" (surrounding spaces ignored).
 * Anything else — unset, empty, "0", "true", "yes", "on" — means OFF. Off is the default.
 *
 * ── WHY A SWITCH, AND WHY OFF BY DEFAULT ────────────────────────────────────────────────────
 * Before this switch the studio turned itself on whenever the Supabase service-role key was
 * present. The shop needs that same key for payments, so "is the key set?" can no longer be the
 * studio's on/off question: putting the payment settings on the server would otherwise publish
 * the studio's public API at the same moment.
 *
 * ── WHAT OFF MEANS ──────────────────────────────────────────────────────────────────────────
 * Off looks exactly like a server with no studio configured:
 *   • every /api/animation-studio/* route answers 503 with STUDIO_OFF_MESSAGE, and the provider
 *     webhook answers 404, before any other work;
 *   • /concept-animation/<slug> answers 404, with no database lookup in middleware or the page;
 *   • studioClient() returns null, so nothing is read from or written to the studio's tables,
 *     its storage bucket or any AI provider, and no visitor cookie is issued.
 * No variable name is revealed in the off state.
 *
 * Read at request time (middleware too: Next.js hands the server's environment to the
 * middleware sandbox at start-up), so a change takes effect when the app restarts — no rebuild.
 *
 * This module imports nothing, so middleware can use it without pulling server code into its
 * bundle. Keep it that way.
 */

/** The one message every switched-off studio route answers with. Names no variable. */
export const STUDIO_OFF_MESSAGE = "The animation studio is not available on this server.";

/** True only when ANIMATION_STUDIO_ENABLED is exactly "1". */
export function studioEnabled(): boolean {
  // A literal property read, not flagOn(): middleware reads this switch too, and a literal read
  // is the form Next.js documents for the middleware environment.
  return (process.env.ANIMATION_STUDIO_ENABLED ?? "").trim() === "1";
}

/* ── THE SPENDING SWITCHES ───────────────────────────────────────────────────────────────────
 * Turning the studio on must not, by itself, start spending money at an AI provider. The shop's
 * own Gemini key (GEMINI_API_KEY) may be on the server for other reasons, and before these two
 * switches its mere presence made every visitor's "Analyse" and "Improve prompt" call Gemini and
 * every "Generate" submit paid Veo renders. Each now needs its own explicit "1", off by default:
 *
 *   ANIMATION_STUDIO_AI_ASSIST_ENABLED  image analysis and "Improve prompt" may call a text or
 *                                       vision model. Off: both use the built-in rules, and say so.
 *   ANIMATION_STUDIO_RENDER_ENABLED     renders may be submitted to the video provider, and its
 *                                       webhook is accepted. Off: no provider is selected at all.
 *   ANIMATION_STUDIO_ALLOW_4K           scenes may be rendered, and films exported, at 4K (several
 *                                       times the cost and CPU of 1080p; exports also need a
 *                                       provider that renders 4K). Off: 4K becomes 1080p, for both.
 *
 * Same rule as the main switch: exactly "1", anything else is off. The operator check
 * (scripts/animation-live-check.ts) turns the first two on for its own process only. */

/** True only when ANIMATION_STUDIO_AI_ASSIST_ENABLED is exactly "1". */
export function aiAssistEnabled(): boolean {
  return flagOn("ANIMATION_STUDIO_AI_ASSIST_ENABLED");
}

/** True only when ANIMATION_STUDIO_RENDER_ENABLED is exactly "1". */
export function renderEnabled(): boolean {
  return flagOn("ANIMATION_STUDIO_RENDER_ENABLED");
}

/** True only when ANIMATION_STUDIO_ALLOW_4K is exactly "1". */
export function allow4kExports(): boolean {
  return flagOn("ANIMATION_STUDIO_ALLOW_4K");
}

function flagOn(name: string): boolean {
  return (process.env[name] ?? "").trim() === "1";
}
