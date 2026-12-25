import { describe, it, expect } from "vitest";
import { duplicateIdentities, merchantReadiness, planFeet } from "../../scripts/ci/merchantReadiness";

describe("Merchant readiness", () => {
  it("no two products share an id, a SKU or a page address", () => {
    expect(duplicateIdentities()).toEqual([]);
  });

  it("no fed product has an open blocker", async () => {
    const open = (await merchantReadiness()).filter((r) => r.fed && r.blockers.length > 0);
    expect(open.map((r) => ({ sku: r.sku, blockers: r.blockers }))).toEqual([]);
  });

  it("every product outside the feed has a stated reason", async () => {
    const unexplained = (await merchantReadiness()).filter((r) => !r.fed && r.blockers.length === 0);
    expect(unexplained.map((r) => r.sku)).toEqual([]);
  });

  it("reads the plan size from the ways the catalogue writes it", () => {
    expect(planFeet("20 × 10 ft (200 sq ft)")).toEqual([20, 10]);
    expect(planFeet("20ft x 10ft x 9.5ft")).toEqual([20, 10]);
    expect(planFeet("12 × 40 ft")).toEqual([40, 12]);
    expect(planFeet("20 × 10 ft or 40 × 12 ft")).toEqual([40, 12]);
    expect(planFeet("10 ft, 20 ft, 40 ft, 2 × 40 ft or stacked")).toEqual([40, 0]);
    expect(planFeet("40ft")).toEqual([40, 0]);
    expect(planFeet("")).toBeUndefined();
  });
});
