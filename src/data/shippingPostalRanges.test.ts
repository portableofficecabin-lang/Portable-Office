import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { PRODUCT_COMMERCE } from "./productCommerce";
import {
  DISPATCH_BUSINESS_DAYS_FEED,
  DISPATCH_WORKING_DAYS,
  SHIPPING_ZONES,
  resolveShippingZone,
} from "./shippingZones";
import { PIN_FIRST_DIGIT_MAX, PIN_FIRST_DIGIT_MIN, ZONE_POSTAL_RANGES } from "./shippingPostalRanges";
import { computeTotals } from "../lib/pricing/orderTotals";
import { shippingDetailsForAllZones } from "../lib/seo/structured-data";

/**
 * The Merchant feed, the Product JSON-LD and checkout must quote ONE freight rate for every PIN
 * code, and the feed must never offer two different prices for the same PIN (Google: "don't
 * submit 2 different prices for the same region"). Rates come only from SHIPPING_ZONES.
 */
const FIRST_PIN = PIN_FIRST_DIGIT_MIN * 100000; // 100000
const LAST_PIN = (PIN_FIRST_DIGIT_MAX + 1) * 100000 - 1; // 899999

interface FeedEntry {
  begin: number;
  end: number;
  price: number;
  service: string;
  minHandling: number;
  maxHandling: number;
  minTransit: number;
  maxTransit: number;
}

async function feedItems(): Promise<Map<string, string>> {
  const xml = await merchantFeedGET().text();
  const items = new Map<string, string>();
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const id = /<g:id>([^<]*)<\/g:id>/.exec(m[1])?.[1];
    if (id) items.set(id, m[1]);
  }
  return items;
}

const tag = (block: string, name: string) => new RegExp(`<g:${name}>([^<]*)</g:${name}>`).exec(block)?.[1];

function shippingEntries(item: string): { raw: string[]; entries: FeedEntry[]; unscoped: number } {
  const raw = [...item.matchAll(/<g:shipping>([\s\S]*?)<\/g:shipping>/g)].map((m) => m[1]);
  let unscoped = 0;
  const entries: FeedEntry[] = [];
  for (const block of raw) {
    const postal = tag(block, "postal_code");
    const m = postal ? /^(\d{6})-(\d{6})$/.exec(postal) : null;
    if (!m) { unscoped++; continue; }
    entries.push({
      begin: Number(m[1]),
      end: Number(m[2]),
      price: Number((tag(block, "price") ?? "").replace(/ INR$/, "")),
      service: tag(block, "service") ?? "",
      minHandling: Number(tag(block, "min_handling_time")),
      maxHandling: Number(tag(block, "max_handling_time")),
      minTransit: Number(tag(block, "min_transit_time")),
      maxTransit: Number(tag(block, "max_transit_time")),
    });
  }
  return { raw, entries, unscoped };
}

/** The checkout freight for one fed product delivered to `pin` (the real order calculation). */
function checkoutFreight(productId: string, pin: number): number | null {
  return computeTotals({ items: [{ productId, quantity: 1 }], pincode: String(pin) }).shipping;
}

describe("PIN-code partition (shippingPostalRanges.ts)", () => {
  const all = [...ZONE_POSTAL_RANGES].flatMap(([zoneId, ranges]) =>
    ranges.map((r) => ({ zoneId, begin: Number(r.begin), end: Number(r.end), raw: r })),
  ).sort((a, b) => a.begin - b.begin);

  it("gives every zone at least one range, as 6-digit PIN codes", () => {
    for (const zone of SHIPPING_ZONES) {
      expect((ZONE_POSTAL_RANGES.get(zone.id) ?? []).length).toBeGreaterThan(0);
    }
    for (const r of all) {
      expect(r.raw.begin).toMatch(/^\d{6}$/);
      expect(r.raw.end).toMatch(/^\d{6}$/);
      expect(r.begin <= r.end).toBe(true);
    }
  });

  it("covers 100000–899999 with no gap and no overlap", () => {
    expect(all[0].begin).toBe(FIRST_PIN);
    expect(all[all.length - 1].end).toBe(LAST_PIN);
    for (let i = 1; i < all.length; i++) {
      expect(all[i].begin).toBe(all[i - 1].end + 1);
    }
  });

  it("puts every PIN code in the zone checkout resolves it to", () => {
    let i = 0;
    let mismatches = 0;
    for (let pin = FIRST_PIN; pin <= LAST_PIN; pin++) {
      while (pin > all[i].end) i++;
      if (resolveShippingZone(String(pin))?.id !== all[i].zoneId) mismatches++;
    }
    expect(mismatches).toBe(0);
  });

  it("is the same partition the Product JSON-LD publishes", () => {
    const ld = shippingDetailsForAllZones() as Array<{
      name: string;
      shippingDestination: Array<{ postalCodeRange: { postalCodeBegin: string; postalCodeEnd: string } }>;
    }>;
    expect(ld.length).toBe(SHIPPING_ZONES.length);
    for (const zone of SHIPPING_ZONES) {
      const node = ld.find((n) => n.name === zone.name)!;
      expect(node.shippingDestination.map((d) => `${d.postalCodeRange.postalCodeBegin}-${d.postalCodeRange.postalCodeEnd}`))
        .toEqual((ZONE_POSTAL_RANGES.get(zone.id) ?? []).map((r) => `${r.begin}-${r.end}`));
    }
  });
});

describe("Merchant feed shipping", () => {
  it("scopes every <g:shipping> entry to one PIN range, with the zone's own rate and times", async () => {
    const items = await feedItems();
    expect(items.size).toBeGreaterThan(0);
    const expectedCount = [...ZONE_POSTAL_RANGES.values()].reduce((n, r) => n + r.length, 0);
    let first: string | undefined;
    for (const [id, item] of items) {
      const { raw, entries, unscoped } = shippingEntries(item);
      expect(unscoped).toBe(0); // no country-wide entry, no prefix wildcard
      expect(raw.length).toBe(expectedCount);
      for (const e of entries) {
        const zone = resolveShippingZone(String(e.begin))!;
        expect(resolveShippingZone(String(e.end))!.id).toBe(zone.id);
        expect(e.price).toBe(zone.rate);
        expect(e.service).toBe(zone.name.replace(/&/g, "&amp;"));
        expect(e.minHandling).toBe(DISPATCH_WORKING_DAYS.min);
        expect(e.maxHandling).toBe(DISPATCH_WORKING_DAYS.max);
        expect(e.minTransit).toBe(zone.transitDaysMin);
        expect(e.maxTransit).toBe(zone.transitDaysMax);
      }
      // Every item ships on the same table.
      const block = raw.join("\n");
      if (first === undefined) first = block;
      expect(block === first ? id : `${id} differs`).toBe(id);
    }
  });

  it("matches every PIN code 100000–899999 to exactly one entry, at the checkout freight", async () => {
    const items = await feedItems();
    const [sku, item] = [...items][0];
    const productId = PRODUCT_COMMERCE.find((c) => c.sku === sku)!.id;
    const entries = shippingEntries(item).entries.sort((a, b) => a.begin - b.begin);
    let notExactlyOne = 0;
    let wrongRate = 0;
    for (let pin = FIRST_PIN; pin <= LAST_PIN; pin++) {
      let hits = 0;
      let price = -1;
      for (const e of entries) {
        if (pin >= e.begin && pin <= e.end) { hits++; price = e.price; }
      }
      if (hits !== 1) notExactlyOne++;
      else if (price !== resolveShippingZone(String(pin))!.rate) wrongRate++;
    }
    expect(notExactlyOne).toBe(0);
    expect(wrongRate).toBe(0);
    // The checkout calculation itself, at every zone boundary.
    for (const e of entries) {
      for (const pin of [e.begin, e.begin + 1, e.end - 1, e.end]) {
        expect(checkoutFreight(productId, pin)).toBe(e.price);
      }
    }
  });

  it("charges the agreed freight at each zone boundary", async () => {
    const items = await feedItems();
    const [sku, item] = [...items][0];
    const productId = PRODUCT_COMMERCE.find((c) => c.sku === sku)!.id;
    const entries = shippingEntries(item).entries;
    const feedRate = (pin: number) => {
      const hits = entries.filter((e) => pin >= e.begin && pin <= e.end);
      return hits.length === 1 ? hits[0].price : hits.length === 0 ? "none" : "OVERLAP";
    };
    const cases: Array<[number, number]> = [
      [100000, 45000], [499999, 45000], [500000, 28000], [539999, 28000], [540000, 45000],
      [559999, 45000], [560000, 0], [560999, 0], [561000, 18000], [561999, 18000],
      [562000, 0], [563999, 0], [564000, 18000], [634999, 18000], [635000, 0],
      [635999, 0], [636000, 18000], [649999, 18000], [650000, 45000], [669999, 45000],
      [670000, 28000], [699999, 28000], [700000, 45000], [899999, 45000],
    ];
    for (const [pin, rate] of cases) {
      expect(`${pin}:${feedRate(pin)}`).toBe(`${pin}:${rate}`);
      expect(`${pin}:${checkoutFreight(productId, pin)}`).toBe(`${pin}:${rate}`);
    }
  });

  it("states Monday–Saturday handling days once per item and leaves the transit calendar unset", async () => {
    for (const item of (await feedItems()).values()) {
      const days = [...item.matchAll(/<g:shipping_handling_business_days>([^<]*)<\/g:shipping_handling_business_days>/g)].map((m) => m[1]);
      expect(days).toEqual([DISPATCH_BUSINESS_DAYS_FEED]);
      expect(item.includes("shipping_transit_business_days")).toBe(false);
    }
    expect(DISPATCH_BUSINESS_DAYS_FEED).toBe("Monday-Saturday");
  });
});
