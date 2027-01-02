import { describe, it, expect } from "vitest";

import {
  LOCATION_CONTAINER_PLACES,
  locationContainerDeliveryLine,
  locationDeliveryLine,
  splitByDeliveryCharge,
} from "./locationContainerDelivery";
import { resolveShippingZone } from "./shippingZones";
import { getCommerce, isPurchasable, offerProductIdFor } from "./productCommerce";
import { CITY_PAGES } from "./cityPages";

/**
 * The location container pages say, per place, whether delivery is free. That claim must be what
 * checkout charges (shippingZones.ts), never a rupee figure, and never "free" for a charged PIN.
 */
describe("location container delivery line", () => {
  const entries = Object.entries(LOCATION_CONTAINER_PLACES);

  it("covers exactly the five location container products; only the Peenya page still leads to an online sale", () => {
    expect(entries.map(([id]) => id).sort()).toEqual(["30", "31", "32", "33", "34"]);
    for (const [id] of entries) {
      expect({ id, purchasable: isPurchasable(offerProductIdFor(id)), commerce: !!getCommerce(id) }).toEqual({ id, purchasable: id === "34", commerce: true });
    }
  });

  it("every place has a 6-digit PIN code that checkout resolves to a zone", () => {
    for (const [id, places] of entries) {
      for (const p of places) {
        expect({ id, place: p.name, zone: !!resolveShippingZone(p.pincode) }).toEqual({ id, place: p.name, zone: true });
      }
    }
  });

  it("calls a place free only when checkout charges it nothing, and names every place once", () => {
    for (const [id, places] of entries) {
      const { free, charged } = splitByDeliveryCharge(places);
      for (const p of free) expect({ id, place: p.name, rate: resolveShippingZone(p.pincode)!.rate }).toEqual({ id, place: p.name, rate: 0 });
      for (const p of charged) expect({ id, place: p.name, charged: resolveShippingZone(p.pincode)!.rate > 0 }).toEqual({ id, place: p.name, charged: true });

      const line = locationContainerDeliveryLine(id);
      for (const p of places) {
        const count = line.split(new RegExp(`\\b${p.name}\\b`)).length - 1;
        expect({ id, place: p.name, count }).toEqual({ id, place: p.name, count: 1 });
      }
      const [freeSentence = "", chargedSentence = ""] = free.length ? line.split(/(?<=\.) (?=Transport)/) : ["", line];
      for (const p of charged) expect({ id, place: p.name, inFreeSentence: freeSentence.includes(p.name) }).toEqual({ id, place: p.name, inFreeSentence: false });
      if (charged.length) expect(chargedSentence).toMatch(/is charged by delivery zone and shown at checkout before you pay\.$/);
    }
  });

  it("prints no rupee amount and no full PIN code", () => {
    for (const [id, places] of entries) {
      const line = locationContainerDeliveryLine(id);
      expect({ id, rupee: /₹|Rs\.?\s?\d/.test(line) }).toEqual({ id, rupee: false });
      for (const p of places) expect({ id, pin: line.includes(p.pincode) }).toEqual({ id, pin: false });
    }
  });

  it("states the free PIN-code prefixes of the free places", () => {
    expect(locationDeliveryLine([{ name: "Peenya", pincode: "560058" }])).toBe("Delivery is free to Peenya (PIN codes beginning 560).");
    expect(
      locationDeliveryLine([
        { name: "Peenya", pincode: "560058" },
        { name: "Kolar", pincode: "563101" },
        { name: "Chennai", pincode: "600001" },
      ]),
    ).toBe(
      "Delivery is free to Peenya and Kolar (PIN codes beginning 560 or 563). Transport to Chennai is charged by delivery zone and shown at checkout before you pay.",
    );
  });

  it("names no place that has its own shipping-container city page (one product × place intent per page)", () => {
    // "Mettur, Salem" → "Mettur"; "Hubballi–Dharwad" → both. A part-match counts too: "Jalahalli"
    // would compete with the "Jalahalli West" page.
    const owned = CITY_PAGES.filter((p) => /^shipping-containers?-/.test(p.slug)).flatMap((p) =>
      p.city.split(",")[0].split("–").map((s) => s.trim().toLowerCase()),
    );
    expect(owned.length).toBeGreaterThan(0);
    const clashes = (name: string) => {
      const n = name.toLowerCase();
      return owned.some((o) => o === n || o.startsWith(`${n} `) || n.startsWith(`${o} `));
    };
    expect(clashes("Jalahalli")).toBe(true);
    for (const [id, places] of entries) {
      for (const p of places) {
        expect({ id, place: p.name, ownPage: clashes(p.name) }).toEqual({ id, place: p.name, ownPage: false });
      }
    }
  });

  it("rejects a malformed PIN code instead of guessing a zone", () => {
    const throws = (fn: () => unknown): boolean => {
      try {
        fn();
        return false;
      } catch {
        return true;
      }
    };
    expect(throws(() => locationDeliveryLine([{ name: "Nowhere", pincode: "5600" }]))).toBe(true);
    expect(throws(() => locationContainerDeliveryLine("999"))).toBe(true);
  });
});
