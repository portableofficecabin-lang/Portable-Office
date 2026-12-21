import { formatINR, sellPrice } from "@/lib/pricing/gst";
import {
  isSingleStorey,
  optionAreaPerFloorSqFt,
  optionGrossAreaSqFt,
  optionLabel,
  type QuoteOnlyPriceOptions,
} from "@/data/quoteOnlyPriceOptions";
import { SingleStoreyPriceOptionsTable } from "@/components/products/SingleStoreyPriceOptionsTable";

/**
 * The owner's comparison table for a quote-only product with owner-set price options
 * (quoteOnlyPriceOptions.ts), followed directly by the owner's note: configuration, gross area per
 * floor, total gross floor area, base price including GST (owner, 2026-12-14). Each row links to that
 * option's own section further down the page, which repeats its price with the same note and holds its
 * "Request a Site Quote" button; an option without a price shows "Request a Site Quote" in the price
 * column instead (owner, 2026-12-15: the 40 × 24 ft block). On phones each row stacks as label/value
 * pairs, so nothing scrolls sideways.
 *
 * Rendered in two places, with the same markup:
 *   - the price box of a quote-only product page (ProductDetailServer.tsx), for a SKU with price options
 *     and no size selector;
 *   - the "Compare sizes" block under the size selector on the Workmen Accommodation page (owner's
 *     selector brief, 2026-12-15), where the selector shows the selected size's price beside the gallery.
 *
 * Display only: no Add to Cart, no button, no JSON-LD offer, no Merchant feed item.
 *
 * A product whose options are all single-storey (the Portable Worker Sleeping Cabin) gets the single-storey
 * form instead (SingleStoreyPriceOptionsTable.tsx); the markup below is unchanged for the G+1 options.
 */
export function QuoteOnlyPriceOptionsTable({ priceOptions }: { priceOptions: QuoteOnlyPriceOptions }) {
  if (isSingleStorey(priceOptions)) return <SingleStoreyPriceOptionsTable priceOptions={priceOptions} />;
  return (
    <>
      <table className="w-full text-left text-sm">
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-border">
            <th scope="col" className="py-2 pr-3 align-bottom font-semibold text-foreground">Configuration</th>
            <th scope="col" className="py-2 px-3 align-bottom text-right font-semibold text-foreground">Gross area per floor</th>
            <th scope="col" className="py-2 px-3 align-bottom text-right font-semibold text-foreground">Total gross floor area</th>
            <th scope="col" className="py-2 pl-3 align-bottom text-right font-semibold text-foreground">Base price including GST</th>
          </tr>
        </thead>
        <tbody>
          {priceOptions.options.map((option) => (
            <tr
              key={option.id}
              className="block border-b border-border/60 py-3 last:border-b-0 sm:table-row sm:py-0"
              data-price-option={option.id}
            >
              <th scope="row" className="block pb-1 font-semibold text-foreground sm:table-cell sm:py-3 sm:pr-3 xl:whitespace-nowrap">
                {option.sectionId ? (
                  <a href={`#${option.sectionId}`} className="text-accent hover:underline">
                    {optionLabel(option)}
                  </a>
                ) : (
                  optionLabel(option)
                )}
              </th>
              {[
                { label: "Gross area per floor", value: `${optionAreaPerFloorSqFt(option).toLocaleString("en-IN")} sq ft`, price: false },
                { label: "Total gross floor area", value: `${optionGrossAreaSqFt(option).toLocaleString("en-IN")} sq ft`, price: false },
                {
                  label: "Base price including GST",
                  value: option.basePrice === undefined ? undefined : formatINR(sellPrice(option.basePrice)),
                  price: true,
                },
              ].map((cell) => (
                <td
                  key={cell.label}
                  className="flex items-baseline justify-between gap-4 py-0.5 sm:table-cell sm:px-3 sm:py-3 sm:text-right sm:last:pr-0"
                >
                  <span className="text-muted-foreground sm:hidden">{cell.label}</span>
                  {cell.value !== undefined ? (
                    <span
                      className={
                        cell.price
                          ? "whitespace-nowrap font-display text-lg font-bold text-foreground"
                          : "whitespace-nowrap text-muted-foreground"
                      }
                    >
                      {cell.value}
                    </span>
                  ) : option.sectionId ? (
                    /* An option listed without a price (owner, 2026-12-15: the 40 × 24 ft
                       G+1 block): "Request a Site Quote" in the price column, linking to the
                       option's own section, which holds its "Request a Site Quote" button. */
                    <a
                      href={`#${option.sectionId}`}
                      aria-label={`Request a Site Quote for the ${optionLabel(option)}`}
                      data-site-quote-row={option.id}
                      className="text-right font-semibold text-accent hover:underline"
                    >
                      Request a Site Quote
                    </a>
                  ) : (
                    <span className="text-right font-semibold text-foreground">Request a Site Quote</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground mt-3">{priceOptions.priceNote}</p>
    </>
  );
}
