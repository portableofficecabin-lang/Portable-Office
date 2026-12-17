import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Tool Store Container with Issue Counter (id 54, POC-TCIC-2008): the owner's page copy, 2026-12-17, below
 * the gallery.
 *
 * The introduction is the product description, and the ex-works price is also in the price box beside
 * the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy, word for
 * word and in the owner's order: the size table row, "Issue, return and secure tools from one counter"
 * with its five topics (the last, "Price and scope", followed by the "Request a Site Quote" button), and
 * the two FAQs. The owner kept the copy as written (2026-12-17), including the laminated counter and the
 * two cages at the far end.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the container is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. src/data/toolCribIssueCounterContainer.test.ts guards it.
 */
const ID = "54";
const SKU = "POC-TCIC-2008";

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "20 × 8 ft",
  floorArea: "160 sq ft",
  purpose: "A staffed tool room with shelving on both long walls, two lockable mesh cages and a shuttered issue counter.",
} as const;

const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's topics under "Issue, return and secure tools from one counter", before "Price and scope". */
const TOPICS: readonly { title: string; text: string }[] = [
  {
    title: "Shelving and secure storage.",
    text: "Heavy-duty, five-tier boltless steel shelving runs along both long walls for power tools, fixings and boxed consumables. Two mesh cages sit at the far end, one on each side of the aisle. Each cage locks separately from the room, so access to survey instruments, breakers and hired equipment can be controlled independently.",
  },
  {
    title: "Shuttered issue counter.",
    text: "A rolling shutter in the long wall opens onto a waist-height laminated counter near the personnel door. A shelf below holds the issue register or tablet, and a pegboard behind the counter keeps frequently requested tools within reach.",
  },
  {
    title: "Steel shell and electrical fit-out.",
    text: "The new 20 × 8 ft steel container includes a lockable personnel door, two high-level ventilators, LED lighting, sockets along the counter wall and an MCB distribution board. The steel plate floor has a slip-resistant finish and can be swept clean.",
  },
  {
    title: "Placement and relocation.",
    text: "Install it beside a factory maintenance bay, near a construction site gate or next to the site office. The container arrives with the shelving, cages and counter fitted. It can be placed on a prepared level base or suitable support blocks and lifted by a Hydra crane for relocation.",
  },
];

const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the shelving and cage layout be changed?",
    a: "Yes. The standard layout has shelving on both long walls and two cages at the far end. If you mainly store boxed consumables, we can quote a layout with four shelving runs and one cage. The shutter and counter stay near the personnel door.",
  },
  {
    q: "Does the standard unit include insulation or air conditioning?",
    a: "The standard unit has two high-level ventilators. If you store electronics or instruments that need temperature control, we can quote an insulated version with air conditioning.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const ToolCribIssueCounterContainerContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-price" aria-labelledby="size-and-price-heading">
        <h2 id="size-and-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, floor area, price and purpose, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Tool Store Container with Issue Counter: size, floor area, price and what it is for</caption>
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
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">Floor area: </span>
                  {SIZE_ROW.floorArea}
                </td>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {price ? (
                    <strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(price)}</strong>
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

      <section id="issue-return-and-secure-tools" aria-labelledby="issue-return-and-secure-tools-heading">
        <h2 id="issue-return-and-secure-tools-heading" className={HEADING}>
          Issue, return and secure tools from one counter
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            Set up a dedicated point for signing out power tools, checking returns and keeping frequently used items within reach. The storekeeper works inside the container while workers collect and return equipment through the shuttered service window.
          </p>
          {TOPICS.map((t) => (
            <p key={t.title}>
              <strong className={STRONG}>{t.title}</strong> {t.text}
            </p>
          ))}
          <p>
            <strong className={STRONG}>Price and scope.</strong>{" "}
            {price && (
              <>
                The displayed price of{" "}
                <strong className={STRONG} data-listed-price-line={SKU}>
                  {`${packagePriceInclGst(price)} including GST`}
                </strong>{" "}
                is ex-works and covers the container, shelving, cages, counter, shutter and electrical fit-out.{" "}
              </>
            )}
            Transport and placement are quoted separately. Share your tool inventory so we can confirm the shelving and cage layout with your quote.
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Tool Store Container with Issue Counter"
          data-site-quote="tool-crib-issue-counter-container"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="tool-crib-issue-counter-container-faq-heading">
        <h2 id="tool-crib-issue-counter-container-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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

/** The owner's FAQs, topics and size row, for tests. */
export const TOOL_CRIB_FAQS = FAQS;
export const TOOL_CRIB_TOPICS = TOPICS;
export const TOOL_CRIB_SIZE_ROW = SIZE_ROW;
