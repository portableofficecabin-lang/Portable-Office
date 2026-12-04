/**
 * Mutually exclusive PIN-code ranges per delivery zone, derived from SHIPPING_ZONES.
 *
 * SHIPPING_ZONES.pincodePrefixes deliberately OVERLAP and are resolved longest-prefix-first at
 * checkout (see resolveShippingZone) — "560" is Zone 1 (free) while the shorter "56" is Zone 2
 * (₹18,000), and Zone 4 has NO prefixes at all (it is the fallback). Anything that publishes the
 * zones outside checkout (the Product JSON-LD and the Merchant feed) must not repeat that
 * overlap: neither schema.org nor Google defines which of two overlapping regions wins, and
 * Google's feed rules say not to submit two different prices for the same region.
 *
 * So the zones are expressed as non-overlapping ranges, derived from the same table by resolving
 * every 3-digit PIN bucket through the same longest-prefix rule the checkout uses and then merging
 * consecutive buckets. The result partitions the Indian PIN space (1xxxxx–8xxxxx) exactly once,
 * so every PIN code carries precisely the rate the customer will be charged at checkout.
 *
 * Moved here unchanged from src/lib/seo/structured-data.ts (2026-12-04) so the JSON-LD and the
 * Merchant feed read ONE partition. Nothing to edit here: change freight in shippingZones.ts.
 */
import { FALLBACK_ZONE_ID, SHIPPING_ZONES, type ShippingZone } from "@/data/shippingZones";

/** Indian pincodes begin 1–8. 0xxxxx and 9xxxxx are not allocated, so we never claim them. */
export const PIN_FIRST_DIGIT_MIN = 1;
export const PIN_FIRST_DIGIT_MAX = 8;
const PIN_LENGTH = 6;

export interface PostalRange {
  /** First PIN code of the range, 6 digits, inclusive. */
  begin: string;
  /** Last PIN code of the range, 6 digits, inclusive. */
  end: string;
}

/** The bucket width we partition on = the longest prefix in the table (3 today). */
const ZONE_PREFIX_LEN = SHIPPING_ZONES.reduce(
  (max, z) => z.pincodePrefixes.reduce((m, p) => Math.max(m, p.length), max),
  1,
);

/** Same longest-prefix-wins rule as resolveShippingZone(), applied to a pincode bucket. */
function zoneForBucket(bucket: string): ShippingZone | undefined {
  let best: ShippingZone | undefined;
  let bestLength = -1;
  for (const zone of SHIPPING_ZONES) {
    for (const prefix of zone.pincodePrefixes) {
      if (bucket.startsWith(prefix) && prefix.length > bestLength) {
        best = zone;
        bestLength = prefix.length;
      }
    }
  }
  return best ?? SHIPPING_ZONES.find((z) => z.id === FALLBACK_ZONE_ID);
}

/**
 * zoneId -> the contiguous, mutually exclusive pincode ranges that zone really covers.
 * Computed once at module load, straight from SHIPPING_ZONES, so an owner edit to the freight
 * table flows into the JSON-LD and the feed with no second place to update.
 *
 * EMPTY only if the table gains a prefix longer than 3 digits, which would make the 3-digit
 * partition unsound. Callers must then omit shipping rather than publish a rate they cannot
 * prove (shippingPostalRanges.test.ts fails first, so this never reaches a release unnoticed).
 */
export const ZONE_POSTAL_RANGES: ReadonlyMap<string, readonly PostalRange[]> = (() => {
  const ranges = new Map<string, PostalRange[]>();
  // A prefix longer than the bucket width would make the partition unsound. Bail out rather
  // than emit a rate we cannot prove — omitting shippingDetails is always safe (Merchant
  // Center's account-level shipping settings then carry it), a wrong rate never is.
  if (ZONE_PREFIX_LEN > 3) return ranges;

  const pad = PIN_LENGTH - ZONE_PREFIX_LEN;
  const first = PIN_FIRST_DIGIT_MIN * 10 ** (ZONE_PREFIX_LEN - 1);
  const last = (PIN_FIRST_DIGIT_MAX + 1) * 10 ** (ZONE_PREFIX_LEN - 1) - 1;

  let runZoneId: string | undefined;
  let runStart = "";
  let runEnd = "";

  const flush = () => {
    if (!runZoneId) return;
    const list = ranges.get(runZoneId) ?? [];
    list.push({ begin: runStart + "0".repeat(pad), end: runEnd + "9".repeat(pad) });
    ranges.set(runZoneId, list);
  };

  for (let n = first; n <= last; n++) {
    const bucket = String(n).padStart(ZONE_PREFIX_LEN, "0");
    const zoneId = zoneForBucket(bucket)?.id;
    if (zoneId && zoneId === runZoneId) {
      runEnd = bucket; // extend the current run
      continue;
    }
    flush();
    runZoneId = zoneId;
    runStart = bucket;
    runEnd = bucket;
  }
  flush();

  return ranges;
})();
