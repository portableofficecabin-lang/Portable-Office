import { getCommerce, offerProductIdFor } from "@/data/productCommerce";
import { getFamilyByParentProductId } from "@/data/productFamilies";
import { isConversionCandidateActive } from "@/lib/commerce/conversionActivation";

/**
 * THE 27 OFFERS LIVE IN GOOGLE MERCHANT CENTER, FROZEN.
 *
 * Owner, 2026-12-21/22: keep the existing 27 Merchant offers frozen; a storefront card change must not
 * touch any of them (their cards, product pages, images, prices, stock, delivery terms, checkout behaviour
 * or feed entries). This is that list, by SKU (the feed's <g:id>), so a card can tell whether it belongs to
 * a live offer. merchantLiveOffers.test.ts checks it against the feed the route generates: if the feed ever
 * gains or loses an offer, that test fails until this list is updated deliberately.
 */
export const MERCHANT_LIVE_SKUS: ReadonlySet<string> = new Set([
  "POC-PC-20EX",
  "POC-PSC-1010",
  "POC-PC-MSPC",
  "POC-CSC-2040",
  "POC-PC-PREFAB",
  "POC-SC-40HC",
  "POC-CC-FS",
  "POC-PC-OFFICE",
  "POC-LH-STAFF",
  "POC-PC-PPCB",
  "POC-LH-WORKER",
  "POC-PC-CABPORT",
  "POC-CO-CABIN",
  "POC-SOC-SPOC",
  "POC-CSC-PINK",
  "POC-SOC-20ST",
  "POC-PC-40BH",
  "POC-CO-40MD",
  "POC-PT-4UT",
  "POC-SC-6GD",
  "POC-PH-2BHK",
  "POC-PH-3LUX",
  "POC-LC-PREFAB",
  "POC-SOC-MFR",
  "POC-SC-CARGO",
  "POC-CSO-4010",
  "POC-CO-20X10",
]);

/**
 * THE NEW OFFERS THIS RELEASE ADDS TO THE FEED, beside the 27 above (owner brief 2026-12-23: the next Merchant
 * batch, standard 20 × 10 ft cabins on the site's existing PIN-zone freight). They are NOT in the frozen list:
 * their cards render by the rule for orderable cards (each is in stock, so the badge, price, Details, Buy Now
 * and Add to Cart show either way), and nothing about the 27 or the Container Office card depends on them.
 * merchantLiveOffers.test.ts checks that the feed is exactly the 27 plus these, so no other offer can join.
 * Electrical Control Room (POC-ECR-2010) joins as the next single product (owner brief 2026-12-24), one cabin
 * per order. First Aid (POC-FAR-2010) and Salon (POC-SLN-2010) are held back, enquiry-only, until production
 * confirms their build details (owner, 2026-12-23). The Portable ATM Cabin (POC-ATM-0808, 8 × 8 ft) is a Merchant
 * conversion candidate (owner's final approval, 2026-12-25; src/lib/commerce/conversionActivation.ts): it joins,
 * one cabin per order and after the offers already in the feed, only where it is switched on, which is an
 * isolated test environment and never production until its separate activation.
 */
export const MERCHANT_BATCH_SKUS: ReadonlySet<string> = new Set([
  "POC-CMR-2010",
  "POC-RRC-2010",
  "POC-ECR-2010",
  ...(isConversionCandidateActive("POC-ATM-0808") ? ["POC-ATM-0808"] : []),
]);

/**
 * Is this listing card the storefront card of a live Merchant offer? Such a card must render and behave
 * exactly as before any card update.
 *
 * True when the card sells a live offer (its own SKU, or the offer a location page sells through
 * offerProductIdFor, e.g. the Peenya page selling POC-CC-FS), or when the card is a product family's
 * parent card and any size of that family is a live offer. The second case is Container Office (id 10):
 * its one card stands for the whole family, including the live 20 ft × 10 ft size (POC-CO-20X10), so a
 * change to it could not be kept away from that offer (owner, 2026-12-22: then leave the entire card
 * unchanged).
 */
export function isMerchantCard(productId: string): boolean {
  const offerSku = getCommerce(offerProductIdFor(productId))?.sku;
  if (offerSku !== undefined && MERCHANT_LIVE_SKUS.has(offerSku)) return true;
  const family = getFamilyByParentProductId(productId);
  return family !== undefined && family.variants.some((size) => MERCHANT_LIVE_SKUS.has(size.sku));
}
