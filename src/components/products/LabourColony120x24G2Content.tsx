import { Fragment } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getProductById, getProductDetailPath } from "@/data/products";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { PACKAGE_PRICE_GST_NOTE, packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * 120 × 24 ft G+2 Labour Colony (id 51, POC-LC-120G2): the owner's listing copy, 2026-12-16, below the
 * gallery.
 *
 * The introduction is the product description, and the listed price is also in the price box beside
 * the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy, word for
 * word and in the owner's order: the dedicated listing's size table, "Floor layout and access",
 * "Factory fabrication and on-site installation", "Price and site quotation" with its "Request a Site
 * Quote" button, and the two FAQs. The second FAQ points to the 80 × 24 ft G+2 option "on the Labour
 * Colony page", which is the one link to that page.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the block is not sold online; nothing here makes it purchasable. Only the GST-inclusive listed price
 * is published. src/data/labourColony120x24G2.test.ts guards it.
 */
const ID = "51";
const SKU = "POC-LC-120G2";
const LABOUR_COLONY = getProductById("40");

/** The owner's dedicated listing size table: one row. */
const SIZE_ROW = {
  size: "120 × 24 ft, G+2",
  floorArea: "2,880 sq ft per floor · 8,640 sq ft total",
  purpose: "One engineered three-storey block for sites with limited ground space and a large workforce.",
} as const;

const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;

/** `link` turns the named words of the answer into a link (the one link to the Labour Colony page). */
type Faq = { q: string; a: string; link?: { text: string; to: "labour-colony" } };

const FAQS: readonly Faq[] = [
  {
    q: "How much ground does the 120 × 24 ft G+2 Labour Colony need?",
    a: "Allow an indicative level strip of approximately 125 × 28 ft for initial planning, with additional room for stair access, crane setup and lifting operations. The final space requirements and base drawing depend on your site conditions.",
  },
  {
    q: "How does the 120 ft G+2 compare with two 80 ft G+2 blocks?",
    a: "The 120 ft option provides 8,640 sq ft in one building with a shared base and services run. Two 80 × 24 ft G+2 blocks provide 11,520 sq ft combined and require space for two buildings. If the available plot cannot accommodate the 120 ft block, review the 80 × 24 ft G+2 option on the Labour Colony page.",
    link: { text: "Labour Colony page", to: "labour-colony" },
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** "2,880 sq ft per floor · 8,640 sq ft total", wrapping only after the "·", never inside a figure. */
export function FloorArea({ text }: { text: string }) {
  const parts = text.split(" · ");
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={part}>
          {i > 0 && " "}
          <span className="whitespace-nowrap">{i < parts.length - 1 ? `${part} ·` : part}</span>
        </Fragment>
      ))}
    </>
  );
}

function FaqAnswer({ faq }: { faq: Faq }) {
  if (!faq.link || !LABOUR_COLONY) return <>{faq.a}</>;
  const at = faq.a.indexOf(faq.link.text);
  if (at < 0) return <>{faq.a}</>;
  return (
    <>
      {faq.a.slice(0, at)}
      <Link href={getProductDetailPath(LABOUR_COLONY)} className="font-medium text-accent hover:underline">
        {faq.link.text}
      </Link>
      {faq.a.slice(at + faq.link.text.length)}
    </>
  );
}

export const LabourColony120x24G2Content = () => {
  const listedPrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-price" aria-labelledby="size-and-price-heading">
        <h2 id="size-and-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, floor area, price and purpose, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The 120 × 24 ft G+2 Labour Colony: size, floor area, price and what it is for</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Floor area</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground whitespace-nowrap">{PRICE_HEADING}</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">What it is for</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                  {SIZE_ROW.size}
                </th>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                  <span className="sm:hidden text-muted-foreground">Floor area: </span>
                  <FloorArea text={SIZE_ROW.floorArea} />
                </td>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {listedPrice ? (
                    <strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(listedPrice)}</strong>
                  ) : (
                    "On quotation"
                  )}
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                  {SIZE_ROW.purpose}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="floor-layout-and-access" aria-labelledby="floor-layout-and-access-heading">
        <h2 id="floor-layout-and-access-heading" className={HEADING}>
          Floor layout and access
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The frame, columns and base are designed for the three-storey configuration before fabrication. The proposed layout includes{" "}
            <strong className={STRONG}>three external steel staircases</strong>, one at each end and one in the middle, with covered walkways on both upper floors. Final stair positions, access routes and room layouts are confirmed on the project drawing.
          </p>
          <p>
            The ground floor can be configured for sleeping rooms or can incorporate a dining area, stores and a supervisor’s office. Room and bed counts are agreed when the layout is finalised.
          </p>
        </div>
      </section>

      <section id="factory-fabrication-and-installation" aria-labelledby="factory-fabrication-and-installation-heading">
        <h2 id="factory-fabrication-and-installation-heading" className={HEADING}>
          Factory fabrication and on-site installation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            We fabricate the block in modules and fit the windows, doors, fans, lights and wiring at our factory. On site, the ground-floor modules are positioned on the prepared base, the two upper floors are stacked by crane, and the staircases and walkways are fitted last. The modules retain their lifting lugs for dismantling and relocation to another site.
          </p>
        </div>
      </section>

      <section
        id="price-and-site-quotation"
        aria-labelledby="price-and-site-quotation-heading"
        className="bg-muted/30 rounded-2xl p-6 sm:p-10"
      >
        <h2 id="price-and-site-quotation-heading" className={HEADING}>
          Price and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            {listedPrice && (
              <>
                The listed price is{" "}
                <strong className={STRONG} data-listed-price-line={SKU}>
                  {`${packagePriceInclGst(listedPrice)} ${PACKAGE_PRICE_GST_NOTE}`}
                </strong>{" "}
                for the specified block.{" "}
              </>
            )}
            Your written site quotation confirms the room and bed count, fittings, base drawing, installation scope, crane and stacking requirements, and transport charges.
          </p>
          <p>
            Share your <strong className={STRONG}>plot dimensions, peak workforce headcount and ground conditions</strong> so we can prepare a layout and written site quotation.
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the 120 × 24 ft G+2 Labour Colony"
          data-site-quote="labour-colony-120x24-g2"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="labour-colony-120x24-g2-faq-heading">
        <h2 id="labour-colony-120x24-g2-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <FaqAnswer faq={faq} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
};

/** The owner's FAQs and size row, for tests. */
export const LABOUR_COLONY_120X24_G2_FAQS = FAQS;
export const LABOUR_COLONY_120X24_G2_SIZE_ROW = SIZE_ROW;
