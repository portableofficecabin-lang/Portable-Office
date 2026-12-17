import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Site Induction & Training Cabin (id 55, POC-SITC-3012): the owner's page copy, 2026-12-17, below the
 * gallery.
 *
 * The introduction is the product description, and the ex-works base price is also in the price box
 * beside the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy,
 * word for word and in the owner's order: the size table row, "How the room is laid out" with its three
 * areas and the specification paragraph, "Package and site quotation" with its "Request a Site Quote"
 * button, and the two FAQs. The owner approved the price and the included fit-out (2026-12-17), so the
 * draft's word "Proposed" is not shown, and kept the copy as written.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published; the seat count is confirmed in the written quotation. src/data/siteInductionTrainingCabin.test.ts
 * guards it.
 */
const ID = "55";
const SKU = "POC-SITC-3012";

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "30 × 12 ft",
  grossFloorArea: "360 sq ft",
  seating: "Confirmed to suit your batch size and layout",
} as const;

const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's three areas under "How the room is laid out". */
const AREAS: readonly { title: string; text: string }[] = [
  {
    title: "PPE demonstration area:",
    text: "A bay by the entrance with a rack, hooks, mirror and bench gives the trainer space to demonstrate how to fit and check equipment before the briefing.",
  },
  {
    title: "Training area:",
    text: "Loose seating with writing tablets faces the trainer. Arrange the seats in rows for inductions, in a U-shape for discussions, or clear the middle for practical demonstrations.",
  },
  {
    title: "Trainer’s station:",
    text: "A trainer’s desk, whiteboard and wall-mounted display bracket with power and signal points support safety videos, site plans and briefings.",
  },
];

const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can we rearrange the seating for toolbox talks or practical training?",
    a: "Yes. The loose seating can be rearranged for group discussions or moved aside for a practical session. The trainer’s station, display wall and PPE bay stay in place.",
  },
  {
    q: "Are the display screen and PPE included?",
    a: "The package includes the display bracket, power and signal points, and the PPE rack and hooks. You or your safety contractor supply the screen and PPE stock.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const SiteInductionTrainingCabinContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-price" aria-labelledby="size-and-price-heading">
        <h2 id="size-and-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, floor area, seating and price, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Site Induction &amp; Training Cabin: size, gross floor area, seating and base price</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Gross floor area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Seating</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground whitespace-nowrap">{PRICE_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                  {SIZE_ROW.size}
                </th>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">Gross floor area: </span>
                  {SIZE_ROW.grossFloorArea}
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                  <span className="sm:hidden">Seating: </span>
                  {SIZE_ROW.seating}
                </td>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {price ? (
                    <strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(price)}</strong>
                  ) : (
                    "On quotation"
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="how-the-room-is-laid-out" aria-labelledby="how-the-room-is-laid-out-heading">
        <h2 id="how-the-room-is-laid-out-heading" className={HEADING}>
          How the room is laid out
        </h2>
        <ul className="space-y-3 text-muted-foreground list-disc pl-5 marker:text-accent">
          {AREAS.map((a) => (
            <li key={a.title}>
              <strong className={STRONG}>{a.title}</strong> {a.text}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-muted-foreground">
          The cabin is specified with insulation, air conditioning, even lighting over the seating area, easy-clean vinyl flooring, and mesh-screened windows with blinds. The final layout confirms the door positions and circulation around the seats.
        </p>
      </section>

      <section id="package-and-site-quotation" aria-labelledby="package-and-site-quotation-heading">
        <h2 id="package-and-site-quotation-heading" className={HEADING}>
          Package and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The <strong className={STRONG}>ex-works package</strong> includes the fitted cabin, seating, trainer’s desk, whiteboard, display bracket and connection points, PPE rack and hooks, mirror, bench and air conditioning. The customer or safety contractor supplies the{" "}
            <strong className={STRONG}>display screen and PPE stock</strong>. Transport, unloading and placement are quoted separately based on the delivery PIN code and site access.
          </p>
          <p>
            Share your typical induction batch size, delivery PIN code and preferred seating layout. We’ll confirm the seating count, fit-out and placement scope in your written quotation.
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Site Induction & Training Cabin"
          data-site-quote="site-induction-training-cabin"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="site-induction-training-cabin-faq-heading">
        <h2 id="site-induction-training-cabin-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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

/** The owner's FAQs, layout areas and size row, for tests. */
export const SITE_INDUCTION_FAQS = FAQS;
export const SITE_INDUCTION_AREAS = AREAS;
export const SITE_INDUCTION_SIZE_ROW = SIZE_ROW;
