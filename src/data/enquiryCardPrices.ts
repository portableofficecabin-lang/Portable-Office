import { getCommerce, isPurchasable, offerProductIdFor } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * THE APPROVED PRICE ON THE LISTING CARD OF AN ENQUIRY-ONLY LISTING (owner, 2026-12-18 and 2026-12-22).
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
 * Owner brief, 2026-12-22: the Used 20 ft Shipping Container, As-Is Grade (id 29) shows "₹1,65,200 incl.
 * GST" on its listing card, in the grid and list views of the products page (both draw ProductCard). It
 * is the figure its price box shows, read from the same record. The line under it says "Incl. GST" only,
 * as the owner wrote it: the container comes from a yard, not a works, and its page says its transport and
 * unloading are confirmed in the written quotation. The brief covers the card only, so its row in the
 * category comparison table (categoryLandings.ts) still says "Price on request".
 *
 * Owner, 2027-01-02: the four used and refurbished 20 ft containers (ids 30 to 33) and the monthly rental
 * (id 18) became enquiry-only and keep their prices visible, so their cards and their rows in the category
 * comparison table still show the figure they showed while sold online.
 *
 * Keyed by SKU, the stable commerce identity. Adding a SKU here needs the owner's approval.
 */
interface EnquiryCardPriceEntry {
  /** What follows the figure: "" for a whole unit, " per unit" for a price per room, " / month" for rent. */
  readonly unit: string;
  /** The line under the figure on the card. */
  readonly note: string;
  /** Also shown in its category's comparison table, marked "ex-works, on enquiry" or "on enquiry" there. */
  readonly inCategoryTable: boolean;
}

/** The line under the figure: it includes GST, and freight, placement and site work are extra. */
export const ENQUIRY_CARD_PRICE_NOTE = "Incl. GST · ex-works";

const ENQUIRY_CARD_PRICE_SKUS: ReadonlyMap<string, EnquiryCardPriceEntry> = new Map([
  // Portable Studio House, 30 × 12 ft (id 57)
  ["POC-PSH-3012", { unit: "", note: ENQUIRY_CARD_PRICE_NOTE, inCategoryTable: true }],
  // Portable 1BHK House, 40 × 12 ft (id 58)
  ["POC-P1BHK-4012", { unit: "", note: ENQUIRY_CARD_PRICE_NOTE, inCategoryTable: true }],
  // Portable Courtyard House, Two 30 × 12 ft Modules (id 60)
  ["POC-PCH-2x3012", { unit: "", note: ENQUIRY_CARD_PRICE_NOTE, inCategoryTable: true }],
  // Prefab Farm Stay Cottage (id 59), priced per room
  ["POC-PFSR-2012", { unit: " per unit", note: ENQUIRY_CARD_PRICE_NOTE, inCategoryTable: true }],
  // Used 20 ft Shipping Container, As-Is Grade (id 29): the card only
  ["POC-SC-KRMG", { unit: "", note: "Incl. GST", inCategoryTable: false }],
  // Four used and refurbished 20 ft containers (ids 30, 31, 32, 33) and the monthly rental (id 18)
  ["POC-SC-KRSH", { unit: "", note: "Incl. GST", inCategoryTable: true }],
  ["POC-SC-SIPCOT", { unit: "", note: "Incl. GST", inCategoryTable: true }],
  ["POC-SC-CHN", { unit: "", note: "Incl. GST", inCategoryTable: true }],
  ["POC-SC-NRSP", { unit: "", note: "Incl. GST", inCategoryTable: true }],
  ["POC-SC-RENT", { unit: " / month", note: "Incl. GST", inCategoryTable: true }],
]);

/** The figure and entry of a listing on the list above, while it is not purchasable. */
function listedEnquiryPrice(productId: string): { figure: string; entry: EnquiryCardPriceEntry } | undefined {
  const offerId = offerProductIdFor(productId);
  if (isPurchasable(offerId)) return undefined;
  const sku = getCommerce(offerId)?.sku;
  const entry = sku === undefined ? undefined : ENQUIRY_CARD_PRICE_SKUS.get(sku);
  if (sku === undefined || entry === undefined) return undefined;
  const price = quoteOnlyPackagePrice(sku, false);
  return price ? { figure: `${packagePriceInclGst(price)}${entry.unit}`, entry } : undefined;
}

/**
 * The GST-inclusive price, formatted ("₹8,36,620", or "₹4,23,620 per unit"), for the card of an
 * enquiry-only listing on the list above; undefined for every other product, including any that is
 * purchasable.
 */
export function enquiryCardPrice(productId: string): string | undefined {
  return listedEnquiryPrice(productId)?.figure;
}

/** The line under that figure on the card: ENQUIRY_CARD_PRICE_NOTE, or the listing's own. */
export function enquiryCardPriceNote(productId: string): string {
  return listedEnquiryPrice(productId)?.entry.note ?? ENQUIRY_CARD_PRICE_NOTE;
}

/**
 * The same figure for the listing's row in its category comparison table (categoryLandings.ts), only
 * where the owner asked for it there, and the line under it; undefined otherwise, and the row says
 * "Price on request".
 */
export function categoryTableEnquiryPrice(productId: string): { text: string; note: string } | undefined {
  const listed = listedEnquiryPrice(productId);
  if (!listed?.entry.inCategoryTable) return undefined;
  return { text: listed.figure, note: listed.entry.note === ENQUIRY_CARD_PRICE_NOTE ? "ex-works, on enquiry" : "on enquiry" };
}

/** The SKUs whose card shows the price (for tests). */
export function skusWithEnquiryCardPrice(): string[] {
  return [...ENQUIRY_CARD_PRICE_SKUS.keys()];
}
