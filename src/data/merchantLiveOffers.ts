import { getCommerce, offerProductIdFor } from "@/data/productCommerce";
import { getFamilyByParentProductId } from "@/data/productFamilies";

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
