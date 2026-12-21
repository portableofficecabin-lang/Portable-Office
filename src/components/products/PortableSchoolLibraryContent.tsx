import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable School Library, 30 × 12 ft (id 75, POC-PSL-3012): the owner's page copy, 2026-12-19, below the
 * gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This component
 * holds the rest of the owner's copy, in the owner's order: "Size and base price" (the size table),
 * "Layout and included fit-out", "Where it fits", "Delivery and site quotation" with the "Request a Site
 * Quote" button, and the five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19: "Match pictures + note"). The copy described a 20 ft and a
 * 12 ft shelving run, two 6 ft tables with six chairs each, the librarian's desk near the entrance and
 * mesh-screened windows. The pictures show shelving along the windowless back wall with a bookcase at the
 * far end, two reading tables with four chairs each, the librarian's desk at the far end and sliding
 * windows with security grilles. So the size table, the layout list and the first three FAQs describe that
 * arrangement. The capacity (approximately 2,500 books) and the fittings the views do not show stay as
 * listed: the issue counter, periodicals rack, notice board and children's corner sit at the entrance end.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the library is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's gallery and publishing notes and its internal price check are instructions, not
 * page copy. src/data/portableSchoolLibrary.test.ts guards it.
 */
const ID = "75";
const SKU = "POC-PSL-3012";
const SLUG = "portable-school-library";

/** "Size and base price": the one size the copy lists, with its standard layout matched to the pictures. */
const SIZE = {
  external: "30 × 12 ft",
  footprint: "360 sq ft",
  layout: "Approx. 2,500 books, 8 table seats, librarian’s station and children’s corner",
} as const;

const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** "Layout and included fit-out": each item's lead (bold in the copy), then its text. Matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Book shelving",
    text: "Adjustable shelving runs along the windowless back wall, with a further bookcase at the far end. Capacity depends on book thickness and shelf spacing.",
  },
  {
    lead: "Reading area",
    text: "Two reading tables with four chairs each sit in the central reading area, under the ceiling lights and beside the sliding windows.",
  },
  {
    lead: "Librarian’s station",
    text: "A desk with drawers sits at the far end of the room. An issue counter with a returns slot, a scanner shelf and a small stand for new arrivals sit near the entrance.",
  },
  {
    lead: "Children’s corner",
    text: "An approximately 8 × 6 ft area at the entrance end has two tiers of low, front-facing shelves, space for a floor mat and a soft seat. A sloping periodicals rack and notice board sit near the entrance.",
  },
];

/** "Where it fits", as written. */
const WHERE_IT_FITS =
  "Use it as a school library, a departmental reading room, or a community library for a village, residential development or club. Share your current collection, expected growth and readers’ age groups so the layout can balance shelving, table seating and space for children.";

/** "Delivery and site quotation": the sentence after the price record's own sentences, as written. */
const ACCESS = "The transporter confirms route and site access for the 12 ft-wide unit before order acceptance.";

/** "Delivery and site quotation": the paragraph under "Request a Site Quote", as written. */
const SITE_QUOTE =
  "Share your delivery PIN code, plot sketch, book count and seating requirements. We’ll confirm the layout, shelving loads and plinth drawing before fabrication. The indicative fabrication period is 4–5 weeks, subject to the agreed fit-out and production schedule.";

/** The owner's FAQs, in order. The first three are matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How many books can it hold?",
    a: "The standard shelving is planned for approximately 2,500 books. Replacing the children’s corner with an additional shelving run can increase estimated capacity to around 3,800 books, depending on book sizes and shelf layout.",
  },
  {
    q: "How many students can read at once?",
    a: "The standard layout includes eight chairs at two tables. The children’s corner can accommodate a small floor-reading group, with space confirmed on the final drawing. Ask about the 40 × 12 ft version if you need seating for 24 at tables.",
  },
  {
    q: "How can we manage humidity during the monsoon?",
    a: "The library has insulated panels, sliding windows and a power point for a dehumidifier. The equipment selection depends on the conditions at your site and the requirements of your collection.",
  },
  {
    q: "Can the layout be planned around our school board’s library requirements?",
    a: "Yes. Share the area, seating and collection requirements confirmed by your school, and we’ll use them to develop the layout and shelving plan.",
  },
  {
    q: "Can the library be moved later?",
    a: "The cabin is designed to be lifted as one unit after the books are removed. The relocation quotation confirms access, lifting, how the shelving will be secured and reconnection at the new site.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const PortableSchoolLibraryContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and base price
        </h2>
        {/* On phones the row stacks as size, footprint, layout and price, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable School Library’s size, footprint, standard layout and base price</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">External size</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground">Gross footprint</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Standard layout</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground">{PRICE_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap ${STRONG}`}>
                  {SIZE.external}
                </th>
                <td className={`block mt-1 sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap ${STRONG}`}>
                  <span className="sm:hidden font-normal text-muted-foreground">Gross footprint: </span>
                  {SIZE.footprint}
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                  <span className="sm:hidden">Standard layout: </span>
                  {SIZE.layout}
                </td>
                <td
                  className={`block mt-1 sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top sm:text-right ${STRONG}`}
                  data-listed-price-line={SKU}
                >
                  <span className="sm:hidden font-normal text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {price ? (
                    <span className="whitespace-nowrap" data-listed-price={SKU}>
                      {packagePriceInclGst(price)}
                    </span>
                  ) : (
                    "Price on quotation"
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="layout-and-fit-out" aria-labelledby="layout-and-fit-out-heading">
        <h2 id="layout-and-fit-out-heading" className={HEADING}>
          Layout and included fit-out
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {LAYOUT.map((item) => (
            <li key={item.lead}>
              <strong className={STRONG}>{item.lead}.</strong> {item.text}
            </li>
          ))}
        </ul>
      </section>

      <section id="where-it-fits" aria-labelledby="where-it-fits-heading">
        <h2 id="where-it-fits-heading" className={HEADING}>
          Where it fits
        </h2>
        <p className="text-muted-foreground">{WHERE_IT_FITS}</p>
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {price && <p>{`${price.covers} ${price.quotedSeparately} ${ACCESS}`}</p>}
          {!price && <p>{ACCESS}</p>}
          <p>{SITE_QUOTE}</p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable School Library"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="school-library-faq" aria-labelledby="school-library-faq-heading">
        <h2 id="school-library-faq-heading" className={HEADING}>
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const SCHOOL_LIBRARY_SIZE = SIZE;
export const SCHOOL_LIBRARY_LAYOUT = LAYOUT;
export const SCHOOL_LIBRARY_WHERE_IT_FITS = WHERE_IT_FITS;
export const SCHOOL_LIBRARY_ACCESS = ACCESS;
export const SCHOOL_LIBRARY_SITE_QUOTE = SITE_QUOTE;
export const SCHOOL_LIBRARY_FAQS = FAQS;
