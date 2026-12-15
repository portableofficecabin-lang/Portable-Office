/**
 * What a quote-only product's listed base prices include, stated once (quoteOnlyPriceOptions.ts): the
 * owner's sentence, the items it introduces as a list, what is quoted separately, and how the floor
 * areas are measured.
 *
 * Rendered by the price box of a product with price options (ProductDetailServer.tsx) and by the
 * Workmen Accommodation size selector (WorkmenSizeSelector.tsx). It has no hooks and no data imports,
 * so it renders on the server and inside a client component alike.
 */
export function QuoteOnlyBasePackage({
  includes,
  includedItems,
  quotedSeparately,
  areaNote,
  className,
}: {
  includes: string;
  includedItems?: readonly string[];
  quotedSeparately: string;
  areaNote?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-foreground">{includes}</p>
      {includedItems && includedItems.length > 0 && (
        <ul className="columns-2 gap-x-6 list-disc pl-5 text-foreground" data-base-package-items="">
          {includedItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      <p className="text-muted-foreground">{quotedSeparately}</p>
      {areaNote && <p className="text-muted-foreground">{areaNote}</p>}
    </div>
  );
}
