import { getCommerce, isPurchasable } from "@/data/productCommerce";
import {
  getFamilyByParentProductId,
  publishedVariants,
  variantIsPurchasable,
  variantPath,
} from "@/data/productFamilies";
import { sellPrice } from "@/lib/pricing/gst";

/** One size a shopper can buy online from a product family's listing card. */
export interface CardSizeOption {
  /** The id the cart, checkout and Razorpay order use: the size's own commerce id. */
  variantId: string;
  sku: string;
  /** Visible size label, e.g. "20 ft × 10 ft". */
  label: string;
  /** GST-inclusive rupees from sellPrice(): the same integer as the size page, the cart and the feed. */
  price: number;
  /** The size's own page (the family's parent URL for the size that renders there). */
  path: string;
}

/**
 * THE SIZES A FAMILY CARD OFFERS, so the shopper chooses one before buying.
 *
 * A product family (productFamilies.ts) sells several sizes from one listing card. That card must not
 * add a size the shopper did not choose: owner, 2026-12-21, "require the shopper to choose an eligible
 * variant before adding it to the cart or starting checkout. Never pick a size silently." Today that is
 * Container Office (id 10): its card used to add the 25 ft × 14 ft size, the one that renders at the
 * family's URL, without saying so.
 *
 * Returns the sizes that pass the existing checkout gates (variantIsPurchasable AND isPurchasable, the
 * predicate addToCart enforces), in the family's own size order. Returns undefined, and the card keeps its
 * single-product behaviour, when the product is not a family's parent, the family is unpublished, the
 * family has only one published size (nothing to choose), or no size can be bought online (the card then
 * stays enquiry-only).
 *
 * Read-only: it changes no size's eligibility, price, stock, feed entry or page.
 */
export function cardSizeOptions(productId: string): CardSizeOption[] | undefined {
  const family = getFamilyByParentProductId(productId);
  if (!family || !family.published) return undefined;
  const sizes = publishedVariants(family);
  if (sizes.length < 2) return undefined;

  const options: CardSizeOption[] = [];
  for (const size of sizes) {
    if (!variantIsPurchasable(family, size) || !isPurchasable(size.variantId)) continue;
    const commerce = getCommerce(size.variantId);
    if (!commerce) continue;
    options.push({
      variantId: size.variantId,
      sku: commerce.sku,
      label: size.sizeLabel,
      price: sellPrice(commerce.basePrice),
      path: variantPath(family, size),
    });
  }
  return options.length > 0 ? options : undefined;
}
