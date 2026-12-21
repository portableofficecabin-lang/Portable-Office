/**
 * Zone-based transport (freight) rates, resolved from the delivery pincode at checkout.
 *
 * OWNER: this is the file you edit to change freight pricing. Nothing else needs touching —
 * the checkout, the order total, the Merchant feed <g:shipping> block and the Shipping &
 * Delivery page all read from here, so they can never disagree with each other.
 *
 * Rates are INCLUSIVE of GST, because every price the customer sees on this site is
 * GST-inclusive (see src/lib/pricing/gst.ts).
 *
 * Installation is deliberately NOT bundled in here — it is a separate, optional line item
 * at checkout (see INSTALLATION).
 */

export interface ShippingZone {
  id: string;
  name: string;
  /** Shown to the customer at checkout and on the Shipping & Delivery page. */
  description: string;
  /** Freight charge in INR, GST-inclusive. 0 = genuinely free (do not use 0 as "unknown"). */
  rate: number;
  /** Delivery estimate AFTER dispatch, in days — the transit leg only. */
  transitDaysMin: number;
  transitDaysMax: number;
  /**
   * Pincode prefixes routed to this zone. Matched longest-prefix-first, so a more specific
   * prefix always wins over a shorter one. Zone 1 is listed by its exact local prefixes.
   */
  pincodePrefixes: string[];
}

/**
 * Dispatch (manufacturing) lead time, in WORKING days, before transit begins.
 * This is the figure published across the site — keep them in step.
 * Owner decision, 2026-12-15 (#107 Q6): "Dispatched within 7–10 working days", Monday to
 * Saturday. Was 7–15. The feed's handling time, the Product JSON-LD handlingTime, the product
 * pages' Dispatch and Delivery chips and checkout's estimated delivery all read this value.
 */
export const DISPATCH_WORKING_DAYS = { min: 7, max: 10 } as const;

/**
 * The days of the week DISPATCH_WORKING_DAYS are counted on: Monday to Saturday (owner,
 * 2026-12-04: "yes from monday to saturday"). Sent to Google as the Merchant feed's
 * <g:shipping_handling_business_days>, in Google's documented full-name range syntax
 * ("Monday-Friday" style). Without it Google may count handling on Monday–Friday only and show
 * a later delivery date than the one we publish.
 *
 * HANDLING ONLY. The transit (road-leg) calendar is deliberately NOT set: which days the
 * carriers deliver in each zone has not been verified yet, so Google keeps its default for transit.
 */
export const DISPATCH_BUSINESS_DAYS_FEED = "Monday-Saturday" as const;

/**
 * Optional on-site installation. Charged only if the customer opts in at checkout.
 * GST-inclusive. Set to null to remove the option from checkout entirely.
 * The description's last sentence (foundation and civil work quoted separately) was added at the
 * owner's request on 2026-10-20; it is display text only and changes no amount.
 */
export const INSTALLATION = {
  label: "On-site installation & positioning",
  description:
    "Our team levels the base, positions the unit and completes handover. Crane/hydra charges at site are included for standard single-unit placements. Foundation and civil work are quoted separately.",
  rate: 15000,
} as const;

/**
 * What the paid installation option covers, item by item — the same four things
 * INSTALLATION.description says (keep the two in step). The Shipping & Delivery page and the
 * product-page Shipping & Delivery pop-up list these, so no page promises more than checkout sells.
 * Foundation / civil work is not part of the option (owner, 2026-10-19): see INSTALLATION_NOT_COVERED.
 */
export const INSTALLATION_SCOPE = [
  { title: "Base levelling", text: "Our team levels the base." },
  { title: "Positioning", text: "We position the unit on site." },
  { title: "Crane / hydra", text: "Crane or hydra charges at site are included for standard single-unit placements." },
  { title: "Handover", text: "We complete the handover." },
] as const;

/**
 * What the paid installation option does NOT cover (owner decisions, 2026-10-19), listed under
 * INSTALLATION_SCOPE on the Shipping & Delivery page and in the product-page pop-up. Display text
 * only: INSTALLATION (label, description, rate) and every checkout calculation are unchanged.
 */
export const INSTALLATION_NOT_COVERED = [
  "Foundation and civil work are not part of the installation option; they are quoted separately.",
  "Crane or hydra for a non-standard placement (for example a multi-unit or stacked placement, or a site with restricted access) is subject to feasibility and needs a separate written quotation, agreed before you pay.",
] as const;

/**
 * ZONE 1 IS GENUINELY FREE — owner-confirmed. Free delivery within ~50 km of the facility.
 * Do not set a zone's rate to 0 unless delivery there really is free of charge.
 */
export const SHIPPING_ZONES: ShippingZone[] = [
  {
    id: "zone-1",
    // Display text only (owner-approved, 2026-10-19): the zone is assigned by the PIN-code
    // prefixes below, not by distance, so the name and description say so. The description must
    // list the same prefixes as pincodePrefixes. id, rate, transit days and prefixes are unchanged.
    name: "Zone 1 — Eligible PIN codes",
    description: "Free delivery to PIN codes beginning 560, 562, 563 or 635.",
    rate: 0,
    transitDaysMin: 1,
    transitDaysMax: 2,
    // Bengaluru + Hoskote/Kolar belt and the Hosur/Krishnagiri belt around our Tamil Nadu factory.
    pincodePrefixes: ["560", "562", "563", "635"],
  },
  {
    id: "zone-2",
    name: "Zone 2 — Karnataka & Tamil Nadu",
    // Display text only (2026-12-18, owner: "Prepare a separate correction for Puducherry PIN-code
    // routing"). Puducherry (605xxx) and Karaikal (609xxx) PIN codes share their prefixes with Tamil
    // Nadu, so the "60" prefix below has always routed them here. The text now says so. Rate, prefixes
    // and transit days are unchanged, so no customer is charged differently.
    description: "Rest of Karnataka and Tamil Nadu, including Puducherry and Karaikal.",
    rate: 18000,
    transitDaysMin: 2,
    transitDaysMax: 4,
    pincodePrefixes: ["56", "57", "58", "59", "60", "61", "62", "63", "64"],
  },
  {
    id: "zone-3",
    name: "Zone 3 — South India",
    // Was "Andhra Pradesh, Telangana, Kerala and Puducherry.", but Puducherry and Karaikal PIN codes
    // resolve to Zone 2 (see above). Only Mahe (673310, a Kerala prefix) and Yanam (533464, an Andhra
    // Pradesh prefix) of the Union Territory resolve here. Display text only (2026-12-18).
    description: "Andhra Pradesh, Telangana and Kerala, including Mahe and Yanam.",
    rate: 28000,
    transitDaysMin: 3,
    transitDaysMax: 5,
    pincodePrefixes: ["50", "51", "52", "53", "67", "68", "69"],
  },
  {
    id: "zone-4",
    name: "Zone 4 — Rest of India",
    description: "All other serviceable pincodes across India.",
    rate: 45000,
    transitDaysMin: 5,
    transitDaysMax: 10,
    pincodePrefixes: [], // fallback — see resolveShippingZone()
  },
];

/** The zone used when no prefix matches. Must be one of SHIPPING_ZONES. */
export const FALLBACK_ZONE_ID = "zone-4";

/**
 * The road-leg (transit) window across every zone: the shortest transitDaysMin to the longest
 * transitDaysMax. Derived, so the product pages and the shipping modal can never state a
 * different transit range from the per-zone times the Merchant feed and the JSON-LD carry.
 */
export const TRANSIT_WORKING_DAYS = {
  min: Math.min(...SHIPPING_ZONES.map((zone) => zone.transitDaysMin)),
  max: Math.max(...SHIPPING_ZONES.map((zone) => zone.transitDaysMax)),
} as const;

/**
 * Door-to-door envelope, dispatch + transit: the "Delivery" window shown on product pages and
 * in their meta descriptions. Derived from the two confirmed windows above. It replaced the
 * hand-typed "7–21 Working Days", which no longer covered the rest-of-India zone (15 + 10).
 */
export const DELIVERY_WORKING_DAYS = {
  min: DISPATCH_WORKING_DAYS.min + TRANSIT_WORKING_DAYS.min,
  max: DISPATCH_WORKING_DAYS.max + TRANSIT_WORKING_DAYS.max,
} as const;

/**
 * The free delivery zone's PIN-code prefixes as display text — "560, 562, 563 or 635". Policies
 * and FAQs describe the free zone by PIN code because that is how checkout assigns it; a
 * distance ("within 50 km") is not what the customer is charged on.
 */
export const FREE_DELIVERY_PIN_PREFIXES_TEXT: string = (() => {
  const prefixes = SHIPPING_ZONES.find((zone) => zone.rate === 0)?.pincodePrefixes ?? [];
  return prefixes.length <= 1
    ? prefixes.join("")
    : `${prefixes.slice(0, -1).join(", ")} or ${prefixes[prefixes.length - 1]}`;
})();

/**
 * Resolve a 6-digit Indian pincode to a zone. Longest matching prefix wins, so "560"
 * (Zone 1) beats "56" (Zone 2) for a Bengaluru address.
 *
 * Returns null for anything that is not a well-formed 6-digit pincode, so the caller can
 * ask the customer to correct it rather than silently charging a fallback rate.
 */
export function resolveShippingZone(pincode: string): ShippingZone | null {
  const digits = (pincode || "").trim();
  if (!/^\d{6}$/.test(digits)) return null;

  let best: ShippingZone | null = null;
  let bestLength = -1;
  for (const zone of SHIPPING_ZONES) {
    for (const prefix of zone.pincodePrefixes) {
      if (digits.startsWith(prefix) && prefix.length > bestLength) {
        best = zone;
        bestLength = prefix.length;
      }
    }
  }
  return best ?? SHIPPING_ZONES.find((z) => z.id === FALLBACK_ZONE_ID) ?? null;
}

/** Total delivery window (dispatch + transit) for a zone, in working days — for display. */
export function deliveryEstimate(zone: ShippingZone): { min: number; max: number } {
  return {
    min: DISPATCH_WORKING_DAYS.min + zone.transitDaysMin,
    max: DISPATCH_WORKING_DAYS.max + zone.transitDaysMax,
  };
}
