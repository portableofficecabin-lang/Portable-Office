import { describe, it, expect } from "vitest";
import {
  collectMerchantBaseline,
  diffMerchantBaseline,
  readMerchantBaseline,
  SHARED_KEY,
  type JsonObject,
} from "../../scripts/ci/merchantBaseline";

const HELP =
  "A protected Merchant product changed. If the owner approved it, run `npm run merchant:baseline -- --record <SKU>` " +
  "for that product and commit its file; otherwise undo the change.";

/** A deep copy with one change, to prove the comparison notices it. */
function altered(from: Map<string, JsonObject>, sku: string, change: (entry: JsonObject) => void) {
  const copy = structuredClone(from);
  change(copy.get(sku) as JsonObject);
  return copy;
}

describe("protected Merchant products match their recorded baseline", () => {
  it("every fed product's feed entry, price, page, images and checkout amounts are as recorded", async () => {
    const differences = diffMerchantBaseline(readMerchantBaseline(), await collectMerchantBaseline());
    expect({ help: differences.length > 0 ? HELP : "", differences }).toEqual({ help: "", differences: [] });
  });

  it("every recorded image file exists", () => {
    const missing = [...readMerchantBaseline()].flatMap(([sku, e]) =>
      Object.entries((e.imageFiles ?? {}) as JsonObject).filter(([, sha]) => sha === "FILE NOT FOUND").map(([url]) => `${sku} ${url}`),
    );
    expect(missing).toEqual([]);
  });

  it("reports a changed price, picture, delivery charge, a removed product and an added product", () => {
    const base = readMerchantBaseline();
    const sku = [...base.keys()].find((k) => k !== SHARED_KEY) as string;

    const price = altered(base, sku, (e) => { (e.commerce as JsonObject).basePrice = 1; });
    expect(diffMerchantBaseline(base, price)).toHaveLength(1);
    expect(diffMerchantBaseline(base, price)[0]).toContain(`${sku} > commerce > basePrice`);

    const picture = altered(base, sku, (e) => {
      const files = e.imageFiles as JsonObject;
      files[Object.keys(files)[0]] = "0";
    });
    expect(diffMerchantBaseline(base, picture)).toHaveLength(1);

    const freight = altered(base, SHARED_KEY, (e) => { ((e.shippingZones as JsonObject[])[1]).rate = 1; });
    expect(diffMerchantBaseline(base, freight)[0]).toContain("shippingZones[1] > rate");

    const removed = new Map(base);
    removed.delete(sku);
    expect(diffMerchantBaseline(base, removed)).toEqual([`${sku}: was in the Merchant feed and is not any more`]);
    expect(diffMerchantBaseline(removed, base)).toEqual([`${sku}: is in the Merchant feed but has no baseline file`]);
  });
});
