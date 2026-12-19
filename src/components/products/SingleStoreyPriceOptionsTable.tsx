import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { optionAreaPerFloorSqFt, optionLabel, type QuoteOnlyPriceOptions } from "@/data/quoteOnlyPriceOptions";

/**
 * The single-storey form of the table (every option has `floors: 1`; owner's Portable Worker Sleeping Cabin
 * copy, 2026-12-15): size, floor area, how many people it sleeps with optional bunks, and the base price
 * including GST, followed directly by the owner's note. The owner's suggested layout for each size is a
 * labelled line under the size, not a fifth column, so the table fits the price box beside the gallery
 * at laptop widths. On phones each row stacks as label/value pairs, so nothing scrolls sideways.
 * Display only, like the G+1 form (QuoteOnlyPriceOptionsTable.tsx), which renders this one: no Add to
 * Cart, no button, no JSON-LD offer, no Merchant feed item.
 *
 * Owner's Portable Worker Sleeping Cabin copy, 2026-12-17 ("Sizes and furnished prices"): the columns are
 * size, floor area, sleeps, furnishings included and "Price incl. 18% GST" (the options' priceLabel).
 * The furnishings column shows only when an option lists furnishings; it is a list, not a one-line
 * value, so it wraps and sits left-aligned. The table is the "Compare sizes" block under the size
 * selector, which is full width, so the extra column fits; on phones it stacks like the other cells.
 */
export function SingleStoreyPriceOptionsTable({ priceOptions }: { priceOptions: QuoteOnlyPriceOptions }) {
  const showSleeps = priceOptions.options.some((option) => option.sleeps);
  const showFurnishings = priceOptions.options.some((option) => option.furnishings && option.furnishings.length > 0);
  const priceLabel = priceOptions.priceLabel ?? "Base price including GST";
  return (
    <>
      <table className="w-full text-left text-sm">
        <thead className="hidden sm:table-header-group">
          <tr className="border-b border-border">
            <th scope="col" className="py-2 pr-3 align-bottom font-semibold text-foreground">Size</th>
            <th scope="col" className="py-2 px-3 align-bottom text-right font-semibold text-foreground">Floor area</th>
            {showSleeps && (
              <th scope="col" className="py-2 px-3 align-bottom text-right font-semibold text-foreground">Sleeps</th>
            )}
            {showFurnishings && (
              <th scope="col" className="py-2 px-3 align-bottom font-semibold text-foreground">Furnishings included</th>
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
              <ValueCell label="Floor area" value={`${optionAreaPerFloorSqFt(option).toLocaleString("en-IN")} sq ft`} />
              {showSleeps && <ValueCell label="Sleeps" value={option.sleeps} />}
              {showFurnishings && (
                <td className="block py-1 sm:table-cell sm:px-3 sm:py-3 sm:align-top" data-furnishings={option.id}>
                  <span className="text-muted-foreground sm:hidden">Furnishings included</span>
                  {option.furnishings && option.furnishings.length > 0 && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-4 text-muted-foreground sm:mt-0">
                      {option.furnishings.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                </td>
              )}
              <ValueCell
                label={priceLabel}
                value={option.basePrice === undefined ? undefined : formatINR(sellPrice(option.basePrice))}
                price
              />
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-sm text-muted-foreground mt-3">{priceOptions.priceNote}</p>
    </>
  );
}

/**
 * One value cell: on phones a label/value pair on one line, from 640 px a right-aligned table cell. A
 * price cell with no value says "Request a Site Quote".
 */
function ValueCell({ label, value, price = false }: { label: string; value: string | undefined; price?: boolean }) {
  return (
    <td className="flex items-baseline justify-between gap-4 py-0.5 sm:table-cell sm:px-3 sm:py-3 sm:align-top sm:text-right sm:last:pr-0">
      <span className="text-muted-foreground sm:hidden">{label}</span>
      {value !== undefined ? (
        <span
          className={
            price ? "whitespace-nowrap font-display text-lg font-bold text-foreground" : "whitespace-nowrap text-muted-foreground"
          }
        >
          {value}
        </span>
      ) : (
        <span className="text-right font-semibold text-foreground">Request a Site Quote</span>
      )}
    </td>
  );
}
