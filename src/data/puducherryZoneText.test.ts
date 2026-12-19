import { describe, it, expect } from "vitest";
import { SHIPPING_ZONES, resolveShippingZone } from "./shippingZones";

/**
 * Owner, 2026-12-18: "Prepare a separate correction for Puducherry PIN-code routing."
 *
 * The Union Territory of Puducherry has four regions, and their PIN codes fall under three prefixes:
 * Puducherry 605xxx and Karaikal 609xxx (shared with Tamil Nadu), Mahe 673310 (a Kerala prefix) and
 * Yanam 533464 (an Andhra Pradesh prefix). Checkout has always charged them by prefix. The Shipping &
 * Delivery page used to name "Puducherry" under Zone 3, though Puducherry and Karaikal are charged as
 * Zone 2. The descriptions now match the routing. This guards that, and that no rate changed.
 */
describe("Puducherry PIN codes: shipping zone text matches checkout routing", () => {
  const zone = (id: string) => SHIPPING_ZONES.find((z) => z.id === id);

  it("routes each region of the Union Territory exactly as before", () => {
    expect(resolveShippingZone("605001")?.id).toBe("zone-2"); // Puducherry town
    expect(resolveShippingZone("605110")?.id).toBe("zone-2"); // Villianur, Puducherry
    expect(resolveShippingZone("609602")?.id).toBe("zone-2"); // Karaikal
    expect(resolveShippingZone("673310")?.id).toBe("zone-3"); // Mahe
    expect(resolveShippingZone("533464")?.id).toBe("zone-3"); // Yanam
  });

  it("names Puducherry and Karaikal under Zone 2, and Mahe and Yanam under Zone 3", () => {
    expect(zone("zone-2")?.description).toBe("Rest of Karnataka and Tamil Nadu, including Puducherry and Karaikal.");
    expect(zone("zone-3")?.description).toBe("Andhra Pradesh, Telangana and Kerala, including Mahe and Yanam.");
    expect(zone("zone-3")?.description).not.toMatch(/Puducherry/);
  });

  it("changes no rate, prefix or transit time", () => {
    expect(SHIPPING_ZONES.map((z) => [z.id, z.rate, z.transitDaysMin, z.transitDaysMax, z.pincodePrefixes.join(",")])).toEqual([
      ["zone-1", 0, 1, 2, "560,562,563,635"],
      ["zone-2", 18000, 2, 4, "56,57,58,59,60,61,62,63,64"],
      ["zone-3", 28000, 3, 5, "50,51,52,53,67,68,69"],
      ["zone-4", 45000, 5, 10, ""],
    ]);
  });
});
