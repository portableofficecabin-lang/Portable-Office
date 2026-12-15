import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { PRICED_BUILDS, pricedBuildFor } from "./pricedBuilds";
import { products } from "./products";
import { getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";

/**
 * The "this price is for" list beside a fixed price must restate the catalogue, never add to it:
 *   • only purchasable outright-sale SKUs, and the size is the commerce `size` word for word;
 *   • every measurement in an included line appears in that product's own spec rows;
 *   • the door and window counts come from the owner-supplied record's price paragraph;
 *   • no ₹ figure (the price box shows the one price).
 */
const measurements = (line: string): string[] =>
  line.match(/\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?(?: × \d+(?:\.\d+)?)?\s?(?:mm|ft)?/g)?.map((m) => m.trim()) ?? [];

describe("priced builds (src/data/pricedBuilds.ts)", () => {
  it("are listed only for purchasable outright-sale SKUs, with the commerce size", () => {
    for (const [sku, build] of Object.entries(PRICED_BUILDS)) {
      const p = products.find((x) => x.sku === sku);
      const c = p ? getCommerce(p.id) : undefined;
      expect({ sku, purchasable: !!p && isPurchasable(p.id), outright: !!p && isOutrightSale(p.id), size: build.size }).toEqual({
        sku,
        purchasable: true,
        outright: true,
        size: c?.size,
      });
    }
    expect(pricedBuildFor("POC-PC-MSPC")?.size).toBe("20 ft × 10 ft × 8.5 ft (200 sq ft)");
    expect(pricedBuildFor("POC-PC-STEEL")).toBeUndefined();
    expect(pricedBuildFor(undefined)).toBeUndefined();
  });

  it("every measurement in an included line appears in the product's spec rows", () => {
    const problems: string[] = [];
    for (const [sku, build] of Object.entries(PRICED_BUILDS)) {
      const p = products.find((x) => x.sku === sku)!;
      const specText = p.specifications.map((s) => `${s.label}: ${s.value}`).join(" | ");
      for (const line of build.included) {
        // "1 MS flush door" / "2 aluminium sliding windows" are counts, checked separately below.
        for (const m of measurements(line).filter((x) => !/^[12]$/.test(x))) {
          if (!specText.includes(m)) problems.push(`${sku}: "${m}" (from "${line}") is not in the spec rows`);
        }
      }
    }
    expect(problems).toEqual([]);
  });

  it("MS Portable Cabin: one door and two windows, as the owner-supplied record's price paragraph says", () => {
    const included = PRICED_BUILDS["POC-PC-MSPC"].included.join(" | ");
    expect(included).toContain("1 MS flush door");
    expect(included).toContain("2 aluminium sliding windows");
    const record = readFileSync(join(process.cwd(), "src/components/products/SteelPortableCabinContent.tsx"), "utf8");
    expect(record).toContain("one door, two windows and the full electrical fit-out of the 20 × 10 ft build");
  });

  it("carry no ₹ figure", () => {
    for (const [sku, build] of Object.entries(PRICED_BUILDS)) {
      expect({ sku, rupee: /₹|\bRs\.?\s?\d|INR/i.test([build.size, ...build.included, build.notIncluded].join(" ")) }).toEqual({ sku, rupee: false });
    }
  });
});
