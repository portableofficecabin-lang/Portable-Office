/**
 * THE RELATED-PRODUCTS ROWS OF THE NEW MERCHANT PAGES, PINNED (owner brief 2026-12-23: "protect the
 * related-products rows of the new Merchant pages").
 *
 * A product page's related row is normally the three products that follow it in its category, wrapping round
 * (ProductDetailServer). A product appended to the category therefore changes the rows of the pages at the end
 * of it: a new Portable Cabins listing would enter the rows of the Resort Reception (61) and Electrical Control
 * Room (64) pages. These pages keep instead the rows they show on main fb9daf1c (2026-12-23), whatever is added
 * later. All five 20 × 10 ft batch pages are pinned: those sold online (MERCHANT_BATCH_SKUS) and those held back
 * until production confirms their build details, so no later release can move a row under one of them. The
 * Portable ATM Cabin (80) is pinned to its row as it is sold online (owner, 2026-12-25), for the same reason.
 *
 * A pinned product that leaves the catalogue drops out; the template then fills the row from the category's
 * cross-sell list, as it does for any short row. merchantRelatedRails.test.ts guards the rows.
 */
export const PINNED_RELATED_RAILS: Readonly<Record<string, readonly string[]>> = {
  "68": ["71", "74", "69"], // Portable CCTV Monitoring Room Cabin (POC-CMR-2010)
  "67": ["66", "65", "61"], // Portable First Aid Room Cabin (POC-FAR-2010)
  "66": ["65", "61", "64"], // Portable Salon Cabin (POC-SLN-2010)
  "61": ["64", "1", "7"], // Resort Reception Cabin (POC-RRC-2010)
  "64": ["1", "7", "9"], // Electrical Control Room Cabin (POC-ECR-2010)
  "80": ["1", "7", "9"], // Portable ATM Cabin, 8 × 8 ft (POC-ATM-0808): its row on main, pinned when it is sold online (owner, 2026-12-25)
};

/** The pinned related products of `productId`, in order, from `catalogue`; undefined when the page is not pinned. */
export function pinnedRelatedProducts<T extends { id: string }>(productId: string, catalogue: readonly T[]): T[] | undefined {
  const ids = PINNED_RELATED_RAILS[productId];
  if (!ids) return undefined;
  return ids
    .map((id) => catalogue.find((p) => p.id === id))
    .filter((p): p is T => p !== undefined && p.id !== productId);
}
