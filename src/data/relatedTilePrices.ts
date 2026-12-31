import { getCommerce, isPurchasable, offerProductIdFor, priceUnitSuffix } from "@/data/productCommerce";
import { enquiryCardPriceFor, enquiryCardPriceText } from "@/data/enquiryCardPrices";
import { isInMerchantFeed } from "@/data/offFeedProductPageMeta";
import { isMerchantCard } from "@/data/merchantLiveOffers";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/**
 * THE APPROVED PRICE ON A RELATED-PRODUCT TILE (owner brief 2026-12-31, "Global product catalogue price
 * display correction": related products show their approved price too; this replaces decision 2 of 2026-12-24).
 *
 * The figure is the one the product's own catalogue card shows: its fixed online price, or, for an
 * enquiry-only listing, the display price from enquiryCardPrices.ts. Nothing is typed here.
 *
 * NEVER ON A MERCHANT LANDING PAGE. A page that sells a product in the Merchant feed must show no ₹ amount
 * but its own, so its tiles stay as they were. The test is the feed's own rule (isInMerchantFeed), so a
 * product that joins the feed later loses its tile prices by itself. A page that stands for a live offer
 * without being its feed link (a location page, the Container Office family page) counts as one too.
 *
 * Read by server components only: isInMerchantFeed brings the feed policy with it.
 */
export interface RelatedTilePrice {
  /** e.g. "₹4,11,820", "₹16,520 / month" or "Starting from ₹1,99,420". */
  readonly text: string;
  /** "Incl. GST", or "Incl. GST · ex-works" for an ex-works display price. */
  readonly note: string;
}

/** The line after a fixed online price; an enquiry-only listing keeps its own card's line. */
export const ONLINE_TILE_NOTE = "Incl. GST";

/** Must this page show no price but its own? `pageSku` is the SKU it sells, `pageProductId` its listing. */
export function pageShowsOnlyItsOwnPrice(pageProductId: string, pageSku?: string): boolean {
  const offerSku = getCommerce(offerProductIdFor(pageProductId))?.sku;
  return (
    isMerchantCard(pageProductId) ||
    [pageSku, offerSku].some((sku) => sku !== undefined && isInMerchantFeed(sku))
  );
}

/** The approved price of one product as its catalogue card shows it; undefined where the card shows none. */
export function catalogueTilePrice(productId: string): RelatedTilePrice | undefined {
  const offerId = offerProductIdFor(productId);
  const commerce = getCommerce(offerId);
  if (commerce && isPurchasable(offerId)) {
    return { text: `${formatINR(sellPrice(commerce.basePrice))}${priceUnitSuffix(offerId)}`, note: ONLINE_TILE_NOTE };
  }
  const enquiry = enquiryCardPriceFor(productId);
  return enquiry && { text: enquiryCardPriceText(enquiry), note: enquiry.note };
}

/** The prices for a page's related tiles, by product id; empty on a Merchant landing page. */
export function relatedTilePrices(
  page: { readonly productId: string; readonly sku?: string },
  relatedIds: readonly string[],
): ReadonlyMap<string, RelatedTilePrice> {
  const prices = new Map<string, RelatedTilePrice>();
  if (pageShowsOnlyItsOwnPrice(page.productId, page.sku)) return prices;
  for (const id of relatedIds) {
    const price = catalogueTilePrice(id);
    if (price) prices.set(id, price);
  }
  return prices;
}
