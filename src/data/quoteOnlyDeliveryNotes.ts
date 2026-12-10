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
  // Empty since 2026-12-09: MS Container Office Cabin (POC-CO-MSCO) carried a note from 2026-12-04
  // (#426) while it was enquiry-only; it is sold online again, so it shows its real dispatch window.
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
