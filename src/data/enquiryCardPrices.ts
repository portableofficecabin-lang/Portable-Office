import { getCommerce, isPurchasable, offerProductIdFor } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * THE APPROVED PRICE ON THE LISTING CARD OF AN ENQUIRY-ONLY HOME (owner, 2026-12-18).
 *
 * A product card normally shows a price only for a SKU that can be bought online (ProductCard.tsx),
 * and "Contact us for pricing" otherwise. The owner asked for the three enquiry-only Prefab Homes
 * houses to show their price on the card too, "before view details, just like" the two homes sold
 * online, and chose these three only ("The 3 Prefab Homes houses"). Later the same day, once the Prefab
 * Farm Stay Cottage was live, the owner added it: "Show ₹4,23,620 per unit with 'Incl. GST · ex-works'".
 *
 * The figure is the one each product page already shows in its price box: the owner-approved
 * GST-inclusive ex-works price in quoteOnlyPackagePrices.ts, read from that record so the card and the
 * page can never differ. Freight, placement and site work are quoted separately for all four, so the
 * card says "ex-works". The Farm Stay Cottage is priced per room ("Base price per unit"), so its figure
 * carries " per unit", the same words its product page puts after the price.
 *
 * DISPLAY ONLY, like the record it reads. Nothing here makes a SKU purchasable: the card keeps its
 * WhatsApp and Call buttons (no Buy Now, no Add to Cart), and there is still no cart or checkout line,
 * no JSON-LD offer and no Merchant feed item. Applied only while the SKU is not purchasable, so a SKU
 * later sold online shows its one fixed price instead.
 *
 * Keyed by SKU, the stable commerce identity; the value is what follows the figure ("" for a whole
 * home). Adding a SKU here needs the owner's approval.
 */
const ENQUIRY_CARD_PRICE_SKUS: ReadonlyMap<string, string> = new Map([
  ["POC-PSH-3012", ""], // Portable Studio House, 30 × 12 ft (id 57)
  ["POC-P1BHK-4012", ""], // Portable 1BHK House, 40 × 12 ft (id 58)
  ["POC-PCH-2x3012", ""], // Portable Courtyard House, Two 30 × 12 ft Modules (id 60)
  ["POC-PFSR-2012", " per unit"], // Prefab Farm Stay Cottage (id 59), priced per room
]);

/** The line under the figure: it includes GST, and freight, placement and site work are extra. */
export const ENQUIRY_CARD_PRICE_NOTE = "Incl. GST · ex-works";

/**
 * The GST-inclusive price, formatted ("₹8,36,620", or "₹4,23,620 per unit"), for the card of an
 * enquiry-only listing on the list above; undefined for every other product, including any that is
 * purchasable.
 */
export function enquiryCardPrice(productId: string): string | undefined {
  const offerId = offerProductIdFor(productId);
  if (isPurchasable(offerId)) return undefined;
  const sku = getCommerce(offerId)?.sku;
  const suffix = sku === undefined ? undefined : ENQUIRY_CARD_PRICE_SKUS.get(sku);
  if (sku === undefined || suffix === undefined) return undefined;
  const price = quoteOnlyPackagePrice(sku, false);
  return price ? `${packagePriceInclGst(price)}${suffix}` : undefined;
}

/** The SKUs whose card shows the price (for tests). */
export function skusWithEnquiryCardPrice(): string[] {
  return [...ENQUIRY_CARD_PRICE_SKUS.keys()];
}
