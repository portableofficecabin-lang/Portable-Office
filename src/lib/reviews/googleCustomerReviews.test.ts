import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  GCR_CSP_FRAME_ORIGIN,
  GCR_CSP_SCRIPT_ORIGIN,
  GCR_DELIVERY_COUNTRY,
  GCR_MERCHANT_ID,
  GCR_PLATFORM_SCRIPT_URL,
  GCR_PRIVACY_NOTICE,
  gcrCspAdditions,
  isGoogleCustomerReviewsEnabled,
} from "@/data/googleCustomerReviews";
import { SHIPPING_ZONES, deliveryEstimate } from "@/data/shippingZones";
import {
  GCR_SCRIPT_ELEMENT_ID,
  buildGcrOptIn,
  estimatedDeliveryDate,
  mountGcrOptIn,
  type GcrDocument,
  type GcrOptInPayload,
  type GcrWindow,
} from "./googleCustomerReviews";

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), "utf8");

// A made-up, well-formed Merchant Center ID for the "programme ON" cases. Never the real one.
const TEST_MERCHANT_ID = "123456789";
// Friday 4 December 2026, 10:00 IST.
const FRI_10_IST = new Date("2026-12-04T04:30:00Z");

describe("Google Customer Reviews: OFF until the owner opts in", () => {
  it("ships with no Merchant Center ID, so the programme is off", () => {
    expect(GCR_MERCHANT_ID).toBeNull();
    expect(isGoogleCustomerReviewsEnabled()).toBe(false);
  });

  it("builds no opt-in payload while off, whatever the order", () => {
    expect(buildGcrOptIn({ orderNumber: "POC-1", email: "buyer@example.com", deliveryWorkingDaysMax: 17 })).toBeNull();
  });

  it("adds nothing to the Content-Security-Policy while off", () => {
    expect(gcrCspAdditions()).toEqual({ scriptSrc: "", frameSrc: "" });
  });

  it("adds exactly the two measured origins once on", () => {
    expect(gcrCspAdditions(TEST_MERCHANT_ID)).toEqual({ scriptSrc: " https://apis.google.com", frameSrc: " https://www.google.com" });
    expect(GCR_CSP_SCRIPT_ORIGIN).toBe(new URL(GCR_PLATFORM_SCRIPT_URL).origin);
    expect(GCR_CSP_FRAME_ORIGIN).toBe("https://www.google.com");
  });

  it("next.config.ts appends the additions to script-src and frame-src and nowhere else", () => {
    const config = read("next.config.ts");
    expect(config).toMatch(/import \{ gcrCspAdditions \} from "\.\/src\/data\/googleCustomerReviews";/);
    expect(config).toMatch(/`script-src [^`]*https:\/\/checkout\.razorpay\.com\$\{gcrCsp\.scriptSrc\}/);
    expect(config).toMatch(/`frame-src 'self' \$\{razorpayOrigins\}\$\{gcrCsp\.frameSrc\}`/);
    expect(config.match(/gcrCsp\./g)).toHaveLength(2);
    // The config file can only import a module with no imports of its own.
    expect(read("src/data/googleCustomerReviews.ts")).not.toMatch(/^import /m);
  });

  it("accepts only a digits-only Merchant Center ID", () => {
    for (const bad of [null, "", "abc", "12 34", "1234", "1".repeat(16), "123456789x"]) {
      expect(isGoogleCustomerReviewsEnabled(bad)).toBe(false);
    }
    expect(isGoogleCustomerReviewsEnabled(TEST_MERCHANT_ID)).toBe(true);
  });
});

describe("estimatedDeliveryDate: the latest date of the window checkout showed", () => {
  it("counts Monday–Saturday working days from the day after the order", () => {
    expect(estimatedDeliveryDate(FRI_10_IST, 1)).toBe("2026-12-05"); // Sat
    expect(estimatedDeliveryDate(FRI_10_IST, 2)).toBe("2026-12-07"); // Sun 6 skipped
    expect(estimatedDeliveryDate(FRI_10_IST, 17)).toBe("2026-12-24");
    expect(estimatedDeliveryDate(FRI_10_IST, 25)).toBe("2027-01-02");
  });

  it("uses the calendar date in India, not UTC", () => {
    // 01:30 IST on Saturday 5 Dec is still Friday in UTC.
    expect(estimatedDeliveryDate(new Date("2026-12-04T20:00:00Z"), 1)).toBe("2026-12-07");
    // 23:30 IST on Friday 4 Dec.
    expect(estimatedDeliveryDate(new Date("2026-12-04T18:00:00Z"), 1)).toBe("2026-12-05");
  });

  it("returns ISO YYYY-MM-DD across a year end", () => {
    expect(estimatedDeliveryDate(new Date("2026-12-31T06:00:00Z"), 1)).toBe("2027-01-01");
  });

  it("rejects a window that is not a positive whole number of days", () => {
    for (const bad of [0, -1, 1.5, Number.NaN]) {
      let thrown: unknown = null;
      try { estimatedDeliveryDate(FRI_10_IST, bad); } catch (e) { thrown = e; }
      expect(thrown instanceof RangeError).toBe(true);
    }
  });

  it("per zone, uses deliveryEstimate(zone).max — the same upper bound checkout prints", () => {
    const max = Object.fromEntries(SHIPPING_ZONES.map((z) => [z.id, deliveryEstimate(z).max]));
    // Dispatch 7–10 working days (owner, 2026-12-15, #107 Q6; was 7–15) + each zone's transit max.
    expect(max).toEqual({ "zone-1": 12, "zone-2": 14, "zone-3": 15, "zone-4": 20 });
    for (const zone of SHIPPING_ZONES) {
      const payload = buildGcrOptIn({ orderNumber: "POC-1", email: "a@b.in", deliveryWorkingDaysMax: deliveryEstimate(zone).max, orderedAt: FRI_10_IST }, TEST_MERCHANT_ID);
      expect(payload?.estimated_delivery_date).toBe(estimatedDeliveryDate(FRI_10_IST, deliveryEstimate(zone).max));
    }
  });
});

describe("buildGcrOptIn: the render() object Google documents", () => {
  const order = { orderNumber: " POC-20261204-0001 ", email: " buyer@example.com ", deliveryWorkingDaysMax: 17, orderedAt: FRI_10_IST };

  it("carries exactly merchant_id, order_id, email, delivery_country, estimated_delivery_date and opt_in_style", () => {
    expect(buildGcrOptIn(order, TEST_MERCHANT_ID)).toEqual({
      merchant_id: 123456789,
      order_id: "POC-20261204-0001",
      email: "buyer@example.com",
      delivery_country: "IN",
      estimated_delivery_date: "2026-12-24",
      opt_in_style: "CENTER_DIALOG",
    });
    expect(GCR_DELIVERY_COUNTRY).toMatch(/^[A-Z]{2}$/);
  });

  it("returns null (nothing shown) when a required field is missing or malformed", () => {
    expect(buildGcrOptIn({ ...order, orderNumber: "  " }, TEST_MERCHANT_ID)).toBeNull();
    expect(buildGcrOptIn({ ...order, email: "" }, TEST_MERCHANT_ID)).toBeNull();
    expect(buildGcrOptIn({ ...order, email: "not-an-email" }, TEST_MERCHANT_ID)).toBeNull();
    expect(buildGcrOptIn({ ...order, deliveryWorkingDaysMax: null }, TEST_MERCHANT_ID)).toBeNull();
    expect(buildGcrOptIn({ ...order, deliveryWorkingDaysMax: undefined }, TEST_MERCHANT_ID)).toBeNull();
    expect(buildGcrOptIn({ ...order, deliveryWorkingDaysMax: 0 }, TEST_MERCHANT_ID)).toBeNull();
  });
});

describe("mountGcrOptIn: Google's snippet, once per order", () => {
  type FakeScript = { id: string; src: string; async: boolean; defer: boolean };
  function fakes() {
    const appended: FakeScript[] = [];
    const doc: GcrDocument = {
      getElementById: (id: string) => appended.find((s) => s.id === id) ?? null,
      createElement: () => ({ id: "", src: "", async: false, defer: false }),
      body: { appendChild: (node: never) => appended.push(node as unknown as FakeScript) },
    };
    const renders: GcrOptInPayload[] = [];
    const loads: string[] = [];
    const gapi = {
      load: (module: string, cb: () => void) => { loads.push(module); cb(); },
      surveyoptin: { render: (p: GcrOptInPayload) => renders.push(p) },
    };
    return { doc, appended, renders, loads, gapi, win: {} as GcrWindow };
  }
  const payload = buildGcrOptIn({ orderNumber: "POC-A", email: "a@b.in", deliveryWorkingDaysMax: 17, orderedAt: FRI_10_IST }, TEST_MERCHANT_ID)!;

  it("adds platform.js once, at the end of <body>, async + defer, with the onload callback", () => {
    const f = fakes();
    expect(mountGcrOptIn(payload, f.win, f.doc)).toBe("script-added");
    expect(f.appended).toEqual([{ id: GCR_SCRIPT_ELEMENT_ID, src: "https://apis.google.com/js/platform.js?onload=renderOptIn", async: true, defer: true }]);
    expect(typeof f.win.renderOptIn).toBe("function");
    expect(mountGcrOptIn(payload, f.win, f.doc)).toBe("waiting-for-script");
    expect(f.appended).toHaveLength(1);
  });

  it("when Google's script calls renderOptIn, loads 'surveyoptin' and renders the exact payload once", () => {
    const f = fakes();
    mountGcrOptIn(payload, f.win, f.doc);
    f.win.gapi = f.gapi;
    f.win.renderOptIn!();
    f.win.renderOptIn!();
    expect(f.loads).toEqual(["surveyoptin"]);
    expect(f.renders).toEqual([payload]);
    expect(mountGcrOptIn(payload, f.win, f.doc)).toBe("already-shown");
    expect(f.renders).toHaveLength(1);
  });

  it("renders straight away when the script is already loaded (a second order in the same visit)", () => {
    const f = fakes();
    f.win.gapi = f.gapi;
    const second = { ...payload, order_id: "POC-B" };
    expect(mountGcrOptIn(second, f.win, f.doc)).toBe("rendered");
    expect(f.renders).toEqual([second]);
    expect(f.appended).toHaveLength(0);
  });
});

describe("Privacy Policy disclosure", () => {
  it("names the four fields the opt-in passes to Google and that taking part is optional", () => {
    for (const field of ["order number", "e-mail address", "delivery country", "estimated delivery date", "optional"]) {
      expect(GCR_PRIVACY_NOTICE.text).toContain(field);
    }
    expect(GCR_PRIVACY_NOTICE.text).not.toMatch(/₹|\d/);
    expect(GCR_PRIVACY_NOTICE.googlePrivacyUrl).toBe("https://policies.google.com/privacy");
  });

  it("is rendered on /privacy-policy only behind the programme switch", () => {
    const view = read("src/views/PrivacyPolicy.tsx");
    expect(view).toMatch(/\{isGoogleCustomerReviewsEnabled\(\) && \(\s*<li>\s*<strong>\{GCR_PRIVACY_NOTICE\.label\}/);
  });
});
