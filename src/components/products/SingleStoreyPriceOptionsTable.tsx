import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { optionAreaPerFloorSqFt, optionLabel, type QuoteOnlyPriceOptions } from "@/data/quoteOnlyPriceOptions";

/**
 * The single-storey form of the table (every option has `floors: 1`; owner's Standalone Sleeping Cabin
 * copy, 2026-12-15): size, floor area, how many people it sleeps with optional bunks, and the base price
 * including GST, followed directly by the owner's note. The owner's suggested layout for each size is a
 * labelled line under the size, not a fifth column, so the table fits the price box beside the gallery
 * at laptop widths. On phones each row stacks as label/value pairs, so nothing scrolls sideways.
 * Display only, like the G+1 form (QuoteOnlyPriceOptionsTable.tsx), which renders this one: no Add to
 * Cart, no button, no JSON-LD offer, no Merchant feed item.
 */
export function SingleStoreyPriceOptionsTable({ priceOptions }: { priceOptions: QuoteOnlyPriceOptions }) {
  const showSleeps = priceOptions.options.some((option) => option.sleeps);
  const priceLabel = priceOptions.priceLabel ?? "Base price including GST";
  return (
    <>
      <table className="w-full text-left text-sm">
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-border">
            <th scope="col" className="py-2 pr-3 align-bottom font-semibold text-foreground">Size</th>
            <th scope="col" className="py-2 px-3 align-bottom text-right font-semibold text-foreground">Floor area</th>
            {showSleeps && (
              <th scope="col" className="py-2 px-3 align-bottom text-right font-semibold text-foreground">Sleeps with optional bunks</th>
            )}
            <th scope="col" className="py-2 pl-3 align-bottom text-right font-semibold text-foreground">{priceLabel}</th>
          </tr>
        </thead>
        <tbody>
          {priceOptions.options.map((option) => (
            <tr
              key={option.id}
              className="block border-b border-border/60 py-3 last:border-b-0 sm:table-row sm:py-0"
              data-price-option={option.id}
            >
              <th scope="row" className="block pb-1 text-foreground sm:table-cell sm:py-3 sm:pr-3 sm:align-top">
                <span className="font-semibold">{optionLabel(option)}</span>
                {option.layout && (
                  <span className="mt-0.5 block font-normal text-muted-foreground" data-suggested-layout={option.id}>
                    {`${priceOptions.layoutLabel ?? "Suggested layout"}: `}
                    {option.layout}
                  </span>
                )}
              </th>
              {[
                { label: "Floor area", value: `${optionAreaPerFloorSqFt(option).toLocaleString("en-IN")} sq ft`, price: false, show: true },
                { label: "Sleeps with optional bunks", value: option.sleeps, price: false, show: showSleeps },
                {
                  label: priceLabel,
                  value: option.basePrice === undefined ? undefined : formatINR(sellPrice(option.basePrice)),
                  price: true,
                  show: true,
                },
              ]
                .filter((cell) => cell.show)
                .map((cell) => (
                  <td
                    key={cell.label}
                    className="flex items-baseline justify-between gap-4 py-0.5 sm:table-cell sm:px-3 sm:py-3 sm:align-top sm:text-right sm:last:pr-0"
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
