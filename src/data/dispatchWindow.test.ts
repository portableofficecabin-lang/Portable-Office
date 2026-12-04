import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import {
  DELIVERY_WORKING_DAYS,
  DISPATCH_WORKING_DAYS,
  DISPATCH_WORKING_DAYS_TEXT,
  SHIPPING_ZONES,
  deliveryEstimate,
} from "./shippingZones";

/**
 * Owner instruction 2026-12-04: standard products bought online are dispatched within 7 working days
 * (Monday to Saturday), replacing 7–15. Checkout, the Merchant feed (handling time), the JSON-LD
 * handlingTime and every page sentence must say the same thing.
 */
describe("dispatch window: 7 working days", () => {
  it("is 7 working days, printed as \"7\" (never \"7–7\")", () => {
    expect(DISPATCH_WORKING_DAYS.min).toBe(7);
    expect(DISPATCH_WORKING_DAYS.max).toBe(7);
    expect(DISPATCH_WORKING_DAYS_TEXT).toBe("7");
  });

  it("gives checkout's per-zone delivery estimates and the door-to-door window", () => {
    expect(Object.fromEntries(SHIPPING_ZONES.map((z) => [z.id, deliveryEstimate(z)]))).toEqual({
      "zone-1": { min: 8, max: 9 },
      "zone-2": { min: 9, max: 11 },
      "zone-3": { min: 10, max: 12 },
      "zone-4": { min: 12, max: 17 },
    });
    expect(DELIVERY_WORKING_DAYS).toEqual({ min: 8, max: 17 });
  });

  it("no page source still promises the old 7–15 dispatch or 8–25 door-to-door window", () => {
    const ROOT = process.cwd();
    const files = execFileSync("git", ["ls-files", "src", "app"], { cwd: ROOT, encoding: "utf8" })
      .split("\n")
      .filter((f) => /\.(ts|tsx)$/.test(f) && !/\.test\.tsx?$/.test(f));
    const STALE = [
      /dispatch(?:ed)?\s+(?:with)?in\s+(?:<strong>)?7\s*[–-]\s*15/i,
      /ship(?:s|ped)?\s+within\s+7\s*[–-]\s*15/i,
      /\b7\s*[–-]\s*15\s+working[- ]day/i,
      /\b7\s*[–-]\s*15\s+Day Dispatch/i,
      /\b7 to 15 working days/i,
      /Dispatch Time", value: "7\s*[–-]\s*15/,
      /\b8\s*[–-]\s*25 working days/,
      /\b8 to 25 working days/,
      /\b7\s*[–-]\s*7 working days/,
    ];
    const hits: string[] = [];
    for (const f of files) {
      readFileSync(join(ROOT, f), "utf8").split("\n").forEach((line, i) => {
        // Published text only: code comments (which may record history) are skipped.
        if (/^\s*(\*|\/\/|\/\*|\{\/\*)/.test(line)) return;
        if (STALE.some((re) => re.test(line))) hits.push(`${f}:${i + 1}: ${line.trim().slice(0, 120)}`);
      });
    }
    expect(hits).toEqual([]);
  });
});
