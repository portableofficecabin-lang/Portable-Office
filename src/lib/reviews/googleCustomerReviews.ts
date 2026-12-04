/**
 * Google Customer Reviews — the order data for Google's survey opt-in module, and the loader that
 * runs Google's documented snippet. Config (the on/off switch, origins, privacy text) lives in
 * src/data/googleCustomerReviews.ts.
 *
 * Framework-neutral and DOM-injected (the loader takes `window`/`document`), so it is unit-tested
 * without a browser. The order confirmation screen calls buildGcrOptIn() once the payment is
 * VERIFIED by the server, and mounts the opt-in only when it returns a payload.
 */
import {
  GCR_DELIVERY_COUNTRY,
  GCR_MERCHANT_ID,
  GCR_OPT_IN_STYLE,
  GCR_PLATFORM_SCRIPT_URL,
  isGoogleCustomerReviewsEnabled,
} from "@/data/googleCustomerReviews";

/** Exactly the object Google's `gapi.surveyoptin.render()` takes. */
export interface GcrOptInPayload {
  merchant_id: number;
  order_id: string;
  email: string;
  delivery_country: string;
  /** YYYY-MM-DD */
  estimated_delivery_date: string;
  opt_in_style: string;
}

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The estimated delivery date Google needs: the LATEST date of the delivery window checkout showed
 * the customer, as a calendar date in India.
 *
 * `workingDays` is the window's upper bound — deliveryEstimate(zone).max, i.e. dispatch
 * (DISPATCH_WORKING_DAYS.max) + that zone's transitDaysMax, the same figure checkout prints as
 * "Estimated delivery X–Y working days". The latest date is used, not the earliest, because Google
 * e-mails the survey after this date: asking before the unit has arrived would invite a review of
 * an undelivered order.
 *
 * Working days are counted Monday to Saturday (the published business week; Sunday is skipped),
 * starting the day after the order. Public holidays are not modelled.
 */
export function estimatedDeliveryDate(orderedAt: Date, workingDays: number): string {
  if (!Number.isInteger(workingDays) || workingDays < 1) throw new RangeError(`workingDays must be a positive integer, got ${workingDays}`);
  const ist = new Date(orderedAt.getTime() + IST_OFFSET_MS);
  const day = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()));
  let counted = 0;
  while (counted < workingDays) {
    day.setUTCDate(day.getUTCDate() + 1);
    if (day.getUTCDay() !== 0) counted += 1;
  }
  return day.toISOString().slice(0, 10);
}

export interface GcrOrderDetails {
  /** The order reference the customer sees ("Order reference" on the confirmation screen). */
  orderNumber: string;
  /** The e-mail on the order: the account e-mail, or the guest's checkout e-mail. */
  email: string;
  /** deliveryEstimate(zone).max for the delivery PIN code the order was paid for. */
  deliveryWorkingDaysMax: number | null | undefined;
  orderedAt?: Date;
}

/**
 * The opt-in payload for a verified order — or null, in which case nothing is shown: the
 * programme is off (no Merchant Center ID), or the order lacks a field Google requires.
 */
export function buildGcrOptIn(order: GcrOrderDetails, merchantId: string | null = GCR_MERCHANT_ID): GcrOptInPayload | null {
  if (!isGoogleCustomerReviewsEnabled(merchantId)) return null;
  const orderId = (order.orderNumber || "").trim();
  const email = (order.email || "").trim();
  const days = order.deliveryWorkingDaysMax;
  if (!orderId || !EMAIL.test(email) || typeof days !== "number" || !Number.isInteger(days) || days < 1) return null;
  return {
    merchant_id: Number(merchantId),
    order_id: orderId,
    email,
    delivery_country: GCR_DELIVERY_COUNTRY,
    estimated_delivery_date: estimatedDeliveryDate(order.orderedAt ?? new Date(), days),
    opt_in_style: GCR_OPT_IN_STYLE,
  };
}

/** The slice of Google's gapi used here. */
interface Gapi {
  load: (module: string, callback: () => void) => void;
  surveyoptin?: { render: (payload: GcrOptInPayload) => void };
}
export interface GcrWindow {
  gapi?: Gapi;
  renderOptIn?: () => void;
  __pocGcrOrderIds?: string[];
}
export interface GcrDocument {
  getElementById: (id: string) => unknown;
  createElement: (tag: "script") => { id: string; src: string; async: boolean; defer: boolean };
  body: { appendChild: (node: never) => unknown };
}

export const GCR_SCRIPT_ELEMENT_ID = "google-customer-reviews-platform";

/**
 * Run Google's documented opt-in snippet for one order: load platform.js once (appended at the
 * end of <body>, where Google asks for it), and when it is ready call
 * gapi.load("surveyoptin") → gapi.surveyoptin.render(payload). Rendering the same order twice is a
 * no-op, so a React re-render or a strict-mode double effect never shows the dialog twice.
 * Returns what it did, for tests and diagnostics.
 */
export function mountGcrOptIn(payload: GcrOptInPayload, win: GcrWindow, doc: GcrDocument): "rendered" | "script-added" | "waiting-for-script" | "already-shown" {
  const shown = (win.__pocGcrOrderIds ??= []);
  if (shown.includes(payload.order_id)) return "already-shown";
  const render = () => {
    if (shown.includes(payload.order_id)) return;
    shown.push(payload.order_id);
    win.gapi?.load("surveyoptin", () => win.gapi?.surveyoptin?.render(payload));
  };
  win.renderOptIn = render;
  if (win.gapi?.load) {
    render();
    return "rendered";
  }
  if (doc.getElementById(GCR_SCRIPT_ELEMENT_ID)) return "waiting-for-script";
  const script = doc.createElement("script");
  script.id = GCR_SCRIPT_ELEMENT_ID;
  script.src = GCR_PLATFORM_SCRIPT_URL;
  script.async = true;
  script.defer = true;
  doc.body.appendChild(script as never);
  return "script-added";
}
