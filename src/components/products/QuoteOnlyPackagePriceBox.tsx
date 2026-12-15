import {
  PACKAGE_PRICE_GST_NOTE,
  packagePriceInclGst,
  type QuoteOnlyPackagePrice,
} from "@/data/quoteOnlyPackagePrices";

/**
 * The price box of a quote-only PACKAGE with an owner-approved package price (quoteOnlyPackagePrices.ts):
 * the label, the one GST-inclusive figure, and what the package covers and leaves out, in the owner's
 * words. Rendered by ProductDetailServer.tsx in place of "Contact us for pricing".
 *
 * Display only: no Add to Cart, no button, no JSON-LD offer, no Merchant feed item. The page's own copy
 * holds the "Request a Site Quote" button. The figure wraps beside its GST note, so nothing scrolls
 * sideways on a 320 px phone.
 */
export function QuoteOnlyPackagePriceBox({ packagePrice, sku }: { packagePrice: QuoteOnlyPackagePrice; sku?: string }) {
  return (
    <div className="bg-muted rounded-xl p-4 sm:p-6 mb-6" data-package-price={sku}>
      <div className="text-sm font-medium text-muted-foreground">{packagePrice.label}</div>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className="font-display text-3xl sm:text-4xl font-bold text-foreground">{packagePriceInclGst(packagePrice)}</span>
        <span className="text-sm text-muted-foreground">{PACKAGE_PRICE_GST_NOTE}</span>
      </div>
      <p className="text-sm text-muted-foreground mt-3">{`${packagePrice.covers} ${packagePrice.quotedSeparately}`}</p>
    </div>
  );
}
