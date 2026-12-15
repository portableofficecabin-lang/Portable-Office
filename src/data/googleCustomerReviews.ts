/**
 * GOOGLE CUSTOMER REVIEWS (GCR) — the programme switch and its fixed settings.
 *
 * Google Customer Reviews collects genuine store reviews: after a paid online order, the order
 * confirmation screen shows Google's own opt-in dialog, and a customer who opts in gets one survey
 * e-mail from Google after the estimated delivery date. Ratings build the store's seller rating.
 * Google's requirements (Merchant Center Help, read 2026-12-04): survey opt-in module on the order
 * confirmation page, over HTTPS, shown to every online customer, with merchant_id, order_id,
 * email, delivery_country (ISO 3166-1 alpha-2) and estimated_delivery_date (YYYY-MM-DD).
 *
 * ── OFF UNTIL THE OWNER OPTS IN ─────────────────────────────────────────────────────────────────
 * GCR_MERCHANT_ID is null, so NOTHING runs: no Google script is loaded, the checkout confirmation
 * screen is unchanged, the Content-Security-Policy is unchanged and the Privacy Policy does not
 * mention the programme. To switch it on, the owner first activates "Google Customer Reviews" in
 * Merchant Center (Settings → Add-ons) and accepts the programme agreement; then the Merchant
 * Center ID (the number at the top right of Merchant Center) goes here, in its own reviewed PR.
 * That single value turns on the opt-in module, the two CSP origins below and the privacy notice
 * together, so none of them can be live without the others.
 *
 * This file is imported by next.config.ts (the CSP), so it must not import anything.
 */

/** The Merchant Center account ID, as digits. null = programme OFF. */
export const GCR_MERCHANT_ID: string | null = null;

/** Every online order is delivered to an Indian PIN code (checkout accepts 6-digit PINs only). */
export const GCR_DELIVERY_COUNTRY = "IN";

/**
 * Where Google's dialog appears. Google recommends the centre of the page ("bottom and right-hand
 * placements usually lead to lower opt-in rates"); CENTER_DIALOG is also Google's default.
 */
export const GCR_OPT_IN_STYLE = "CENTER_DIALOG";

/** Google's documented loader. `onload=renderOptIn` names the global callback it calls when ready. */
export const GCR_PLATFORM_SCRIPT_URL = "https://apis.google.com/js/platform.js?onload=renderOptIn";

/**
 * The origins the Content-Security-Policy must allow while the programme is ON — measured, not
 * guessed: a local page running Google's snippet under the site's production CSP (2026-12-04)
 * had platform.js blocked (script-src) and nothing rendered; adding exactly these two origins gave
 * zero CSP violations and the same requests as with no CSP at all:
 *   script-src  https://apis.google.com   (platform.js + the "surveyoptin" module it loads)
 *   frame-src   https://www.google.com    (the dialog: /shopping/customerreviews/optin)
 */
export const GCR_CSP_SCRIPT_ORIGIN = "https://apis.google.com";
export const GCR_CSP_FRAME_ORIGIN = "https://www.google.com";

/** True only when a well-formed Merchant Center ID is set. */
export function isGoogleCustomerReviewsEnabled(merchantId: string | null = GCR_MERCHANT_ID): boolean {
  return typeof merchantId === "string" && /^\d{5,15}$/.test(merchantId);
}

/**
 * What next.config.ts appends to its script-src and frame-src: the two origins while the programme
 * is ON, nothing while it is OFF (so today's policy stays byte-identical).
 */
export function gcrCspAdditions(merchantId: string | null = GCR_MERCHANT_ID): { scriptSrc: string; frameSrc: string } {
  return isGoogleCustomerReviewsEnabled(merchantId)
    ? { scriptSrc: ` ${GCR_CSP_SCRIPT_ORIGIN}`, frameSrc: ` ${GCR_CSP_FRAME_ORIGIN}` }
    : { scriptSrc: "", frameSrc: "" };
}

/**
 * The Privacy Policy's "Third-Party Sharing" entry, shown only while the programme is ON. It says
 * exactly what the opt-in module passes to Google (the four fields of the render call) and nothing
 * about how Google uses it beyond pointing to Google's own policy.
 */
export const GCR_PRIVACY_NOTICE = {
  label: "Google Customer Reviews",
  text:
    "After you pay for an online order, the order confirmation screen shows an invitation from Google Customer Reviews. " +
    "To show it, we pass Google your order number, your e-mail address, the delivery country and the estimated delivery date. " +
    "Taking part is optional: if you opt in, Google e-mails you a short survey about your purchase after the estimated delivery date. " +
    "Google handles this information under its own privacy policy",
  googlePrivacyUrl: "https://policies.google.com/privacy",
} as const;
