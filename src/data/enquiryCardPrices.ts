import { getCommerce, isPurchasable, offerProductIdFor, priceUnitSuffix } from "@/data/productCommerce";
import { quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { quoteOnlyPriceOptions } from "@/data/quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "@/data/quoteOnlyLayoutPrices";
import { MERCHANT_BATCH_SKUS, isMerchantCard } from "@/data/merchantLiveOffers";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/**
 * THE APPROVED PRICE ON THE CATALOGUE CARD OF AN ENQUIRY-ONLY LISTING.
 *
 * A card shows a fixed price for a SKU that can be bought online (ProductCard.tsx), and for an enquiry-only
 * listing it shows the display price that listing's own product page already shows. The owner's brief of
 * 2026-12-24 (catalogue price visibility, decisions 1–11) widened this from the first five listings
 * (four enquiry-only Prefab Homes, 2026-12-18, and the used As-Is container, 2026-12-22) to every
 * enquiry-only listing whose product page shows an approved display price, including listings added later.
 *
 * ONE SOURCE. The figure is read from the records the product page's price box reads
 * (ProductDetailServer.tsx), in the price box's own order, so a card can never show a figure its page does
 * not show:
 *   1. quoteOnlyPriceOptions.ts  sizes with prices  → "Starting from" the lowest, when EVERY size is priced
 *   2. quoteOnlyPackagePrices.ts one package price  → that figure
 *   3. quoteOnlyLayoutPrices.ts  layouts with prices → "Starting from" the lowest
 *   4. commerce showIndicativePrice                  → "Starting from" that figure, as the page words it
 * Nothing here types a price. The lowest figure is worked out from the records each time (owner decision 9),
 * through sellPrice(), the GST arithmetic every other price on the site uses.
 *
 * No price, the card keeps its quotation wording ("Contact us for pricing"), where:
 *   - the page shows no approved figure (a built-to-brief or buying-guide listing);
 *   - any size or configuration has no confirmed price (decisions 6 and 9; today Workmen Accommodation,
 *     whose 40 × 24 ft G+1 block has none), so "Starting from" could never understate it;
 *   - the owner has kept the card unpriced (CARD_PRICE_WITHHELD below);
 *   - the figure would be ₹0 or less.
 *
 * DISPLAY ONLY, like the records it reads. Nothing here makes a SKU purchasable: the card keeps its WhatsApp
 * and Call buttons (no Buy Now, no Add to Cart), and there is still no cart or checkout line, no JSON-LD offer
 * and no Merchant feed item. Applied only while the SKU is not purchasable, so a SKU sold online shows its one
 * fixed price instead, and never on a live Merchant offer's card (those render exactly as before, owner
 * 2026-12-22 and decision 5).
 *
 * Keyed by SKU, the stable commerce identity.
 */
export interface EnquiryCardPrice {
  /** "Starting from" when the page lists several priced sizes or layouts; undefined for one price. */
  readonly prefix?: "Starting from";
  /** The GST-inclusive figure, formatted, e.g. "₹8,36,620". */
  readonly amount: string;
  /** What follows the figure: "" for a whole unit, " per unit" for a price per room, " / month" for rent. */
  readonly unit: string;
  /** The line under the figure on the card. */
  readonly note: string;
  /** The same figure in whole rupees, never shown: for tests. */
  readonly inr: number;
}

/** The line under the figure: it includes GST, and freight, placement and site work are extra. */
export const ENQUIRY_CARD_PRICE_NOTE = "Incl. GST · ex-works";

/** The words before the lowest figure of a listing with several priced sizes or layouts (owner decision 9). */
export const STARTING_FROM = "Starting from";

/**
 * A listing's own card wording, where the owner set it.
 * Used 20 ft Shipping Container, As-Is Grade (id 29), owner brief 2026-12-22: the line under the figure says
 * "Incl. GST" only, as the owner wrote it (the container comes from a yard, not a works, and its page says its
 * transport and unloading are confirmed in the written quotation). That brief covered the card only, so its row
 * in the category comparison table said "Price on request" until the owner's site-wide brief of 2026-12-31;
 * the table now shows every price the card shows.
 */
const CARD_PRICE_OVERRIDES: ReadonlyMap<string, { readonly note: string }> = new Map([
  ["POC-SC-KRMG", { note: "Incl. GST" }],
]);

/**
 * Listings whose card keeps no price even when their page shows one.
 * The four used containers of the owner's P1 decision (2026-12-24, "card prices hidden; Request a Quote"):
 * once P1 (separately approved, not part of this change) makes them enquiry-only, their cards show no price.
 * While they are sold online, their cards show their fixed price as before; this list changes nothing today.
 */
const CARD_PRICE_WITHHELD: ReadonlySet<string> = new Set([
  "POC-SC-KRSH", // Refurbished 20 ft Shipping Container (Premium), id 30
  "POC-SC-SIPCOT", // Refurbished 20 ft Shipping Container (Industrial), id 31
  "POC-SC-CHN", // Used 20 ft Shipping Container (WWT), id 32
  "POC-SC-NRSP", // Refurbished 20 ft Shipping Container, id 33
]);

/** The page's figures for an enquiry-only SKU, in the price box's order: several (a range) or one. */
function pageFigures(sku: string, offerId: string): { figures: number[]; several: boolean; perUnit: boolean } | undefined {
  const options = quoteOnlyPriceOptions(sku, false);
  if (options) {
    const bases = options.options.map((option) => option.basePrice);
    if (bases.length === 0 || bases.some((base) => base === undefined)) return undefined;
    return { figures: bases.map((base) => sellPrice(base!)), several: bases.length > 1, perUnit: false };
  }
  const pkg = quoteOnlyPackagePrice(sku, false);
  if (pkg) return { figures: [sellPrice(pkg.basePrice)], several: false, perUnit: /\bper unit\b/i.test(pkg.label ?? "") };
  const layouts = quoteOnlyLayoutPrices(sku, false);
  if (layouts) {
    if (layouts.layouts.length === 0) return undefined;
    return { figures: layouts.layouts.map((layout) => sellPrice(layout.basePrice)), several: layouts.layouts.length > 1, perUnit: false };
  }
  const commerce = getCommerce(offerId);
  // The page words an indicative price as "Starting from" (ProductDetailServer.tsx), so the card does too.
  if (commerce?.showIndicativePrice) return { figures: [sellPrice(commerce.basePrice)], several: true, perUnit: false };
  return undefined;
}

/**
 * The approved display price for the card of an enquiry-only listing, or undefined: for a purchasable
 * listing, a live Merchant offer's card, a listing whose page shows no approved figure or leaves a size
 * unpriced, a withheld card, and any figure of ₹0 or less.
 */
export function enquiryCardPriceFor(productId: string): EnquiryCardPrice | undefined {
  const offerId = offerProductIdFor(productId);
  if (isPurchasable(offerId) || isMerchantCard(productId)) return undefined;
  const sku = getCommerce(offerId)?.sku;
  if (sku === undefined || MERCHANT_BATCH_SKUS.has(sku) || CARD_PRICE_WITHHELD.has(sku)) return undefined;
  const page = pageFigures(sku, offerId);
  if (!page) return undefined;
  const lowest = Math.min(...page.figures);
  if (!Number.isFinite(lowest) || lowest <= 0) return undefined;
  const override = CARD_PRICE_OVERRIDES.get(sku);
  return {
    prefix: page.several ? STARTING_FROM : undefined,
    amount: formatINR(lowest),
    unit: page.perUnit ? " per unit" : priceUnitSuffix(offerId),
    note: override?.note ?? ENQUIRY_CARD_PRICE_NOTE,
    inr: lowest,
  };
}

/** One line, e.g. "₹8,36,620", "₹4,23,620 per unit" or "Starting from ₹1,99,420". */
export const enquiryCardPriceText = (price: EnquiryCardPrice): string =>
  `${price.prefix ? `${price.prefix} ` : ""}${price.amount}${price.unit}`;

/**
 * The GST-inclusive price, as one line ("₹8,36,620", "₹4,23,620 per unit", "Starting from ₹1,99,420"), for
 * the card of an enquiry-only listing; undefined for every other product, including any that is purchasable.
 */
export function enquiryCardPrice(productId: string): string | undefined {
  const price = enquiryCardPriceFor(productId);
  return price ? enquiryCardPriceText(price) : undefined;
}

/** The line under that figure on the card: ENQUIRY_CARD_PRICE_NOTE, or the listing's own. */
export function enquiryCardPriceNote(productId: string): string {
  return enquiryCardPriceFor(productId)?.note ?? ENQUIRY_CARD_PRICE_NOTE;
}

/**
 * What the listing's row in its category comparison table shows (categoryLandings.ts): the card's price, and
 * under it "ex-works, on enquiry", or "on enquiry" where the card's own line does not say ex-works.
 * undefined where the card shows no price, and the row then says "Price on request".
 */
export function categoryTableEnquiryPrice(productId: string): { readonly text: string; readonly note: string } | undefined {
  const price = enquiryCardPriceFor(productId);
  return price && { text: enquiryCardPriceText(price), note: price.note === ENQUIRY_CARD_PRICE_NOTE ? "ex-works, on enquiry" : "on enquiry" };
}

/** The SKUs with their own card wording (for tests). */
export function skusWithCardPriceOverride(): string[] {
  return [...CARD_PRICE_OVERRIDES.keys()];
}

/** The SKUs whose card never shows a price (for tests). */
export function skusWithWithheldCardPrice(): string[] {
  return [...CARD_PRICE_WITHHELD];
}
