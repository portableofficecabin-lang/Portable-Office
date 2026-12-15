/**
 * ══════════════════════════════════════════════════════════════════════════════════════════════
 *  PRODUCT IDENTIFIERS — who made the product, and which identifiers it has. ONE source for:
 *    • <g:brand> / <g:identifier_exists> in the Merchant feed (app/api/merchant-feed/route.ts)
 *    • brand / manufacturer / mpn in the product page JSON-LD (src/lib/seo/structured-data.ts)
 *    • the visible "Brand" rows on the product page (ProductDetailServer + getKeySpecs)
 * ══════════════════════════════════════════════════════════════════════════════════════════════
 *
 * Google's rules (Merchant Center Help):
 *   • brand [answer 6324351] — use the store's own name as the brand only "if you manufacture the
 *     product or if your product is a private-label product". For anything else, submit the
 *     brand of the company that actually built it, and "when in doubt don't provide a brand".
 *   • identifier_exists [answer 6324478] — "no" only when the product has no GTIN and no
 *     manufacturer part number. Custom and made-to-order goods are the listed example.
 *   • mpn — only a part number the MANUFACTURER assigned. A retailer's own SKU is not one.
 *
 * What the records show (checked 2026-12-04):
 *   • Every cabin, container office, toilet block, prefab home and container conversion on the
 *     site is built at the Portable Office Cabin factory, so its brand and manufacturer are
 *     Portable Office Cabin.
 *   • No product has a GTIN, and no manufacturer part number is assigned: quotations and invoices
 *     carry only an HSN/SAC code. The catalogue SKU (POC-…) is the website's own code and the
 *     Merchant <g:id>; it is NOT a manufacturer part number. So NO mpn is sent anywhere — not in
 *     the feed and not in the JSON-LD — and the feed declares identifier_exists = no.
 *   • The second-hand containers listed below were built by other container manufacturers and
 *     are resold. Their original maker differs from unit to unit and is not on record, so no
 *     brand is stated for them: the feed omits <g:brand>, the JSON-LD omits brand and
 *     manufacturer, and the page row reads "Sold by: Portable Office Cabin" instead of "Brand".
 *
 * THE RULES OF THIS FILE
 *   • A SKU that is NOT listed below is a Portable Office Cabin product — exactly what every
 *     page and the feed have always said. So listing nothing changes nothing.
 *   • List a SKU only when the unit sold is made by someone else. Each entry states the basis.
 *   • If a genuine GTIN or manufacturer part number ever exists for a SKU, it must be added here
 *     first; the feed must then stop declaring identifier_exists = no for that SKU.
 *   • Keyed by the static catalogue SKU (productCommerce.ts), the same identity as <g:id>.
 */

interface ResoldUnit {
  /** Where the site itself says this unit is a second-hand container built by someone else. */
  basis: string;
}

/**
 * ── RESOLD UNITS: SOLD BY US, MADE BY ANOTHER MANUFACTURER ──────────────────────────────────────
 * One entry per SKU whose unit Portable Office Cabin did not manufacture. Order is irrelevant.
 */
export const RESOLD_UNITS: Readonly<Record<string, ResoldUnit>> = {
  /* ── In the feed today ───────────────────────────────────────────────────────────────────── */
  "POC-CSC-PINK": { basis: "page: the unit priced is \"a used (second-hand) 20 ft × 8 ft container, finished in pink\"" },
  "POC-CC-FS": { basis: "page: \"One used, cargo-worthy 20 ft cargo container\"" },

  /* ── Held out of the feed (merchantFeedPolicy.ts); listed so their pages are truthful now ──── */
  "POC-SC-KRMG": { basis: "H1 \"Used 20 ft Shipping Container (As-Is Grade)\"" },
  "POC-SC-CHN": { basis: "H1 \"Used 20 ft Shipping Container (Wind & Water Tight)\"" },
  "POC-SC-PNYA": { basis: "H1 \"Used 20 ft Shipping Container (Cargo-Worthy)\"" },
  "POC-SC-KRSH": { basis: "H1 \"Refurbished 20 ft Shipping Container (Premium)\": a second-hand unit" },
  "POC-SC-SIPCOT": { basis: "H1 \"Refurbished 20 ft Shipping Container (Industrial)\": a second-hand unit" },
  "POC-SC-NRSP": { basis: "H1 \"Refurbished 20 ft Shipping Container\": a second-hand unit" },
};

/**
 * TRUE when Portable Office Cabin manufactures this SKU, so the store name may be stated as its
 * brand and manufacturer. FALSE for a resold unit (listed above): no brand is stated.
 */
export function isOwnManufacture(sku: string | undefined): boolean {
  return !(sku && Object.prototype.hasOwnProperty.call(RESOLD_UNITS, sku));
}

/**
 * The label of the page row that names the company. "Brand" for our own products; "Sold by" for a
 * resold unit, which is true of every SKU and claims nothing about who built it.
 */
export function brandRowLabel(sku: string | undefined): "Brand" | "Sold by" {
  return isOwnManufacture(sku) ? "Brand" : "Sold by";
}
