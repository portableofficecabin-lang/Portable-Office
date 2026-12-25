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
  return (process.env.ANIMATION_STUDIO_ENABLED ?? "").trim() === "1";
}
