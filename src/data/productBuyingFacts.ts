/**
 * The figures a product page's opening copy may quote about BUYING it — read, never retyped, from
 * the sources checkout itself uses:
 *   • the price: sellPrice(commerce.basePrice) + its unit, the same figure as the buy box, cart,
 *     checkout, Razorpay order and Product JSON-LD; undefined when the product is not purchasable,
 *     so a quote-only page can never print a price;
 *   • delivery: the shared FREE_DELIVERY_LINE / OTHER_ZONES_LINE (deliveryCopy.ts → shippingZones.ts);
 *   • the optional installation's name (no ₹ figure) and the dispatch window.
 *
 * Used by the opening copy of the product pages held out of the Merchant feed (owner brief
 * 2026-12-04). Each page words its own sentences; only the facts come from here.
 */
import { getCommerce, isPurchasable, priceUnitSuffix } from "@/data/productCommerce";
import { FREE_DELIVERY_LINE, OTHER_ZONES_LINE } from "@/data/deliveryCopy";
import { DISPATCH_WORKING_DAYS, INSTALLATION } from "@/data/shippingZones";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/** The fixed GST-inclusive price as displayed ("₹3,54,000"), or undefined if not purchasable. */
export function fixedPriceText(productId: string): string | undefined {
  const commerce = getCommerce(productId);
  if (!commerce || !isPurchasable(productId)) return undefined;
  return `${formatINR(sellPrice(commerce.basePrice))}${priceUnitSuffix(productId)}`;
}

/** "Free delivery to PIN codes beginning 560, 562, 563 or 635. Other PIN codes: transport …" */
export const DELIVERY_SENTENCES = `${FREE_DELIVERY_LINE}. ${OTHER_ZONES_LINE}.`;

/** "on-site installation & positioning" — the optional checkout line, by name only. */
export const INSTALLATION_NAME = INSTALLATION.label.toLowerCase();

/** "7–15 working days" — dispatch after an online order. */
export const DISPATCH_WINDOW_TEXT = `${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days`;
