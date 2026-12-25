/**
 * One cabin per online order, on its own (owner, 2026-12-23: "Option R"; extended to the Electrical Control
 * Room Cabin, owner 2026-12-24, and to the Portable ATM Cabin, owner 2026-12-25).
 *
 * The cabins below are sold online one at a time: a cart holding one of them may hold
 * exactly that one unit and nothing else. Freight is charged once per order (one truck), so two of
 * these cabins, or one of them plus another product, would need a second load the zone charge does
 * not cover. Such a cart is not payable online; the customer is offered a quotation instead.
 *
 * Applies ONLY to the SKUs named here. Every other product, the 27 frozen Merchant offers included,
 * is unaffected: for a cart without these SKUs the rule returns null, and computeTotals() gives
 * exactly the result it gave before the rule existed.
 *
 * Enforced in one place, computeTotals() (src/lib/pricing/orderTotals.ts), which the cart, the
 * checkout and the Razorpay order route all call; the order route also refuses such a cart before
 * any write. The cart's storage is untouched: the customer's items stay in the cart as they are.
 */

/** The SKUs sold online one per order, on their own. Owner-named; add one only on the owner's word. */
export const SINGLE_UNIT_OFFER_SKUS: ReadonlySet<string> = new Set([
  "POC-CMR-2010", // Portable CCTV Monitoring Room Cabin, 20 × 10 ft
  "POC-RRC-2010", // Resort Reception Cabin, 20 × 10 ft, with Check-in Counter
  "POC-ECR-2010", // Electrical Control Room Cabin, 20 × 10 ft (owner, 2026-12-24)
  "POC-ATM-0808", // Portable ATM Cabin, 8 × 8 ft (owner, 2026-12-25: "a maximum of one Portable ATM Cabin per online order")
]);

export function isSingleUnitOfferSku(sku: string): boolean {
  return SINGLE_UNIT_OFFER_SKUS.has(sku);
}

/** The fields of a priced cart line the rule reads. */
export interface SingleUnitRuleLine {
  sku: string;
  name: string;
  quantity: number;
}

/**
 * Why this cart must go to a quotation, or null when the rule does not apply.
 *
 * @param lines        the priced (purchasable) lines of the cart
 * @param otherRowCount rows of the cart that were not priced (quote-only or unknown); they still
 *                     make the cart a mixed one
 */
export function singleUnitQuotationReason(
  lines: readonly SingleUnitRuleLine[],
  otherRowCount = 0,
): string | null {
  const restricted = lines.find((line) => isSingleUnitOfferSku(line.sku));
  if (!restricted) return null;

  const rowCount = lines.length + otherRowCount;
  if (rowCount === 1 && restricted.quantity === 1) return null;

  if (rowCount === 1) {
    return `${restricted.name} is sold online one cabin per order. For ${restricted.quantity} cabins, please request a quotation.`;
  }
  return `${restricted.name} is sold online on its own, one cabin per order. For this combination, please request a quotation.`;
}

/** What the product page of such a cabin says, beside its buying terms. No ₹ figure. */
export const ONE_PER_ORDER_TERMS =
  "Online orders are one cabin per order, on its own. For two or more, or together with other products, please request a quotation.";
