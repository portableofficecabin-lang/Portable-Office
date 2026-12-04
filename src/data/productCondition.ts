/**
 * ══════════════════════════════════════════════════════════════════════════════════════════════
 *  PER-PRODUCT CONDITION — the one source for <g:condition> in the Merchant feed AND
 *  `offers.itemCondition` in the product page's JSON-LD.
 * ══════════════════════════════════════════════════════════════════════════════════════════════
 *
 * Until this file existed both places hard-coded "new" for every SKU, so a container the page
 * itself calls "Used" was submitted to Google Shopping as new. Google requires the condition of
 * a used or refurbished item to be stated, and a wrong condition is a misrepresentation issue.
 *
 * Google's definitions (Merchant Center Help, "Condition [condition]", answer 6324469):
 *   • new          — brand new, original, unopened packaging.
 *   • refurbished  — professionally restored to working order, COMES WITH A WARRANTY, may or may
 *                    not have the original packaging.
 *   • used         — previously used; original packaging opened or missing.
 *
 * THE RULES OF THIS FILE
 *   • A SKU that is NOT listed below is "new" — exactly what the feed and the JSON-LD have always
 *     sent. So listing nothing changes nothing.
 *   • "refurbished" may be set only when the owner has confirmed BOTH professional restoration
 *     AND a written warranty for that unit; the `warranty` field is required by the type, so a
 *     refurbished entry cannot compile without one. No warranty for second-hand containers is on
 *     record (the site's used-cabin FAQ says used units typically carry none), so every
 *     second-hand container is "used" here, including the ones titled "Refurbished".
 *   • Listing a SKU here does NOT put it in the feed. Whether a SKU is fed is still decided only by
 *     feedEligible() and src/data/merchantFeedPolicy.ts. Held SKUs are listed so that their page
 *     JSON-LD is truthful now, and so that lifting a hold later can never submit them as "new".
 *   • Keyed by the static catalogue SKU (productCommerce.ts), the same identity as <g:id>.
 *   • Size variants of a product family are never listed: their ProductGroup schema
 *     (src/lib/seo/productGroupSchema.ts) states NewCondition and they are all new builds.
 */

export type ProductCondition = "new" | "used" | "refurbished";

interface UsedCondition {
  condition: "used";
  /** Where the site itself says this unit is second-hand. */
  basis: string;
}

interface RefurbishedCondition {
  condition: "refurbished";
  basis: string;
  /** The owner-confirmed written warranty that makes "refurbished" true under Google's rules. */
  warranty: string;
}

export type ConditionEntry = UsedCondition | RefurbishedCondition;

/**
 * ── THE CONDITION LIST ──────────────────────────────────────────────────────────────────────────
 * One entry per SKU that is NOT new. Order is irrelevant.
 */
export const PRODUCT_CONDITIONS: Readonly<Record<string, ConditionEntry>> = {
  /* ── In the feed today ───────────────────────────────────────────────────────────────────── */
  "POC-CSC-PINK": {
    condition: "used",
    basis: "feed title and page title say \"Used Shipping Container\"",
  },
  "POC-CC-FS": {
    condition: "used",
    basis: "owner confirmed 2026-12-03: the listed price buys one used, cargo-worthy 20 ft container",
  },
  "POC-SC-KRMG": {
    condition: "used",
    basis: "owner confirmed 2026-12-03: one used 20 ft × 8 ft × 8 ft 6 in container in as-is grade; its 12-month warranty covers the structure only and the unit is not restored, so Google's \"refurbished\" does not apply",
  },

  /* ── Held out of the feed (merchantFeedPolicy.ts); listed so their pages are truthful now ──── */
  "POC-SC-CHN": { condition: "used", basis: "H1 \"Used 20 ft Shipping Container (Wind & Water Tight)\"" },
  "POC-SC-PNYA": { condition: "used", basis: "H1 \"Used 20 ft Shipping Container (Cargo-Worthy)\"" },
  // Titled "Refurbished", but no warranty is on record, so Google's "refurbished" does not apply.
  "POC-SC-KRSH": { condition: "used", basis: "H1 \"Refurbished 20 ft Shipping Container (Premium)\": a second-hand unit" },
  "POC-SC-SIPCOT": { condition: "used", basis: "H1 \"Refurbished 20 ft Shipping Container (Industrial)\": a second-hand unit" },
  "POC-SC-NRSP": { condition: "used", basis: "H1 \"Refurbished 20 ft Shipping Container\": a second-hand unit" },
};

/** The condition to submit for this SKU. "new" unless it is listed above. */
export function conditionFor(sku: string | undefined): ProductCondition {
  return (sku ? PRODUCT_CONDITIONS[sku]?.condition : undefined) ?? "new";
}

const SCHEMA_ORG_CONDITION: Readonly<Record<ProductCondition, string>> = {
  new: "https://schema.org/NewCondition",
  used: "https://schema.org/UsedCondition",
  refurbished: "https://schema.org/RefurbishedCondition",
};

/** The same condition as a schema.org OfferItemCondition URL, for `offers.itemCondition`. */
export function schemaOrgConditionFor(sku: string | undefined): string {
  return SCHEMA_ORG_CONDITION[conditionFor(sku)];
}
