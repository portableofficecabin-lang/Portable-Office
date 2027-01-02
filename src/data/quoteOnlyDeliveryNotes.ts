/**
 * DELIVERY WORDING FOR A QUOTE-ONLY PRODUCT THAT MUST NOT STATE A DELIVERY WINDOW.
 *
 * A quote-only product page normally shows "Delivery: <deliveryDays>" above its enquiry buttons and
 * a "Delivery" key-spec chip (ProductDetailServer.tsx, ProductKeySpecs.tsx), both read from its
 * commerce record. For a SKU listed here, that line is replaced by the note below, and the chip is
 * left out so the page states no window at all.
 *
 * Keyed by SKU, the stable commerce identity. Applied ONLY while the SKU is not purchasable: a
 * purchasable SKU always shows its real dispatch window, which matches the Merchant feed and the
 * JSON-LD handling time, so a note left here can never hide that window. Remove the entry when the
 * SKU is sold online again.
 */
const QUOTE_ONLY_DELIVERY_NOTES: Readonly<Record<string, string>> = {
  // Owner, 2026-12-04 (#426): MS Container Office Cabin is enquiry-only until its outside
  // dimensions and fittings are verified, so the page gives no dispatch or delivery window.
  "POC-CO-MSCO": "Dispatch and delivery estimates are confirmed in your quotation.",
  // Portable Worker Sleeping Cabin (owner's page copy, 2026-12-15): enquiry-only; transport, unloading,
  // placement and base preparation are confirmed for each site, so the page states no delivery window.
  "POC-SSC": "Dispatch and delivery estimates are confirmed in your quotation.",
  // Portable Canteen Cabin for Workers (owner's page copy, 2026-12-17): enquiry-only; transport, unloading and
  // placement, and site water and drain connections are quoted for each site, so no delivery window.
  "POC-WDH": "Dispatch and delivery estimates are confirmed in your quotation.",
  // Marketing Office and Prefab Marketing Office (owner, 2026-12-18): enquiry-only multi-module
  // buildings; loads, crane placement or on-site assembly are planned for each site, so no window.
  "POC-MO-CNTR": "Dispatch, delivery and installation timelines are confirmed in your quotation.",
  "POC-PMO-165": "Dispatch, delivery and assembly timelines are confirmed in your quotation.",
  // Used 20 ft As-Is container (owner, 2026-12-21, #530): enquiry-only. Its page says the dispatch date is
  // confirmed in the written quotation and transport, unloading and positioning are quoted for each site,
  // so it states no delivery window (the template line and the 8–20 day chip contradicted that).
  "POC-SC-KRMG": "Dispatch date, transport and unloading are confirmed in your written quotation.",
  // Security Cabin (owner, 2026-12-24, P3): enquiry-only since #430, with its size, fittings and price
  // confirmed in the written quotation. Production has confirmed no dispatch time for it, so the page
  // states no delivery window (the template printed 7–10 days + transit and an 8–20 day chip).
  "POC-SC-SECAB": "Dispatch and delivery estimates are confirmed in your quotation.",
  // Workmen Accommodation G+1 (owner, 2026-12-24, P3): an enquiry-only two-storey block whose freight,
  // crane lift and stacking are planned for each site; its own copy says the quotation sets the
  // programme, so the page states no delivery window.
  "POC-WA-G1": "Dispatch, delivery and installation timelines are confirmed in your quotation.",
  // The four used and refurbished container pages and the monthly rental (owner, 2026-12-24): enquiry-only, so
  // no delivery window is stated.
  "POC-SC-KRSH": "Dispatch date, transport and unloading are confirmed in your written quotation.",
  "POC-SC-SIPCOT": "Dispatch date, transport and unloading are confirmed in your written quotation.",
  "POC-SC-CHN": "Dispatch date, transport and unloading are confirmed in your written quotation.",
  "POC-SC-NRSP": "Dispatch date, transport and unloading are confirmed in your written quotation.",
  "POC-SC-RENT": "Delivery date, transport and pickup at off-hire are confirmed in your rental agreement.",
};

/** The note that replaces the delivery window for `sku`, or undefined (show the normal line). */
export function quoteOnlyDeliveryNote(sku: string | undefined, purchasable: boolean): string | undefined {
  if (!sku || purchasable) return undefined;
  return QUOTE_ONLY_DELIVERY_NOTES[sku];
}

/** The SKUs with a note (for tests). */
export function skusWithQuoteOnlyDeliveryNote(): string[] {
  return Object.keys(QUOTE_ONLY_DELIVERY_NOTES);
}
