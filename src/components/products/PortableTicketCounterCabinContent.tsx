import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Ticket Counter Cabin, 10 × 8 ft (id 70, POC-TCC-1008): the owner's page copy, 2026-12-19, below
 * the gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the copy's specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Layout and
 * included fit-out", "Where it fits", "Delivery and site quotation" with "Request a Site Quote", and the
 * five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy described two 3 ft service windows, two staff
 * positions with two stools and two cash drawers, a rear door and hinged shutters over both windows, and
 * its title ended "Two Windows". The pictures show ONE wide two-panel sliding service window in the front
 * wall, with a canopy above it and a full-width stainless-steel ledge below it, one staff chair at a
 * full-width counter with a drawer-and-cupboard pedestal, and the steel door with a louvred window in the
 * end wall. The owner chose "Match the pictures": one service window and one staff position, "Two
 * Windows" leaves the H1, title and meta description, and a second service window (with a second staff
 * position) becomes an option. The copy's other fittings stay as listed: the speech grille, the
 * rate-board bracket, the lockable cash drawer, drop box and back-wall cabinet, the night shutter and the
 * fascia. One gallery note (productGalleryNotes) says what the pictures show that the standard price
 * leaves out: the computer, receipt printer and cash box.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's internal pricing note and its gallery and publishing notes are instructions, not
 * page copy. src/data/portableTicketCounterCabin.test.ts guards it.
 */
const ID = "70";
const SKU = "POC-TCC-1008";
const SLUG = "portable-ticket-counter-cabin";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "10 × 8 ft" },
  { label: "Gross footprint", value: "80 sq ft" },
  { label: "Standard layout", value: "One wide service window, one staff position, fitted counter and lockable storage" },
];

/** "Layout and included fit-out": each item's lead (bold in the copy), then its text. Matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Service window",
    text: "A wide two-panel sliding window in the front wall sits at a 42 in sill height, with a speech grille, a canopy above and a full-width stainless-steel ledge below for documents, cash and a QR-code stand. A rate-board bracket sits beside the window.",
  },
  {
    lead: "Full-width billing counter",
    text: "A 24 in-deep laminate counter runs the width of the cabin under the window. A drawer-and-cupboard pedestal holds a lockable cash drawer, the counter has room for a card machine and receipt printer, and a lockable drop box sits below.",
  },
  {
    lead: "Staff area and storage",
    text: "A staff chair, a coat hook and a shelf for personal items sit behind the counter. A lockable cabinet on the back wall holds the float, ticket rolls and registers.",
  },
  {
    lead: "Shutter and signage",
    text: "A galvanised-steel night shutter closes over the service window and locks from inside. The front fascia provides space for the venue name and queue signage.",
  },
];

/** "Where it fits", with the one service window and the end-wall door the pictures show. */
const WHERE_IT_FITS: readonly string[] = [
  "Use it for ticket sales at parks, resorts and visitor attractions, or for payment collection at car parks, exhibitions and event entrances. The service window, door and fascia can be planned around the queue and staff access.",
];

/** "Delivery and site quotation": the paragraph after the price sentences (which are read from the price record). */
const SITE_QUOTE =
  "Share your delivery PIN code, entrance layout, queue direction and peak staffing requirement. We’ll confirm the window position, staff access and site connections in the quotation. The indicative fabrication period is 2–3 weeks, subject to the agreed fit-out and production schedule.";

/** The owner's FAQs, in order. The first, third and fourth are matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can I add a second window, such as a drive-up window?",
    a: "Yes. A second service window and staff position can be added. A drive-up window can be planned with a higher sill and a wider tray, while the standard window stays at walk-up height. Share the lane and kerb layout so we can confirm both sill heights on the drawing.",
  },
  {
    q: "Can I add a toilet?",
    a: "Ask for the 10 × 10 ft version with a proposed 3 × 4 ft toilet behind the counter. The final layout confirms the available space and plumbing connections.",
  },
  {
    q: "Can the service window use upgraded glazing?",
    a: "Yes. Bullet-resistant glazing with a pass-through tray can be quoted for the service window. The quotation should identify the selected glazing specification.",
  },
  {
    q: "What cash-storage fittings are included?",
    a: "A lockable cash drawer, an under-counter drop box and a lockable cabinet on the back wall are included. The cabin also has a night shutter and conduit for a CCTV camera above the service window.",
  },
  {
    q: "Can the cabin be moved later?",
    a: "The cabin is designed to lift as one unit with the fitted counter and wiring in place. The relocation quote confirms lifting, transport and reconnection.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const PortableTicketCounterCabinContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and base price
        </h2>
        {/* The copy's one-row table, turned on its side so it never runs wider than a 320 px phone. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Ticket Counter Cabin’s size, standard layout and base price</caption>
            <tbody>
              {SIZE_ROWS.map((row) => (
                <tr key={row.label} className="border-b border-border">
                  <th scope="row" className="w-2/5 py-3 pr-3 align-top font-normal text-muted-foreground">{row.label}</th>
                  <td className={`py-3 pl-3 align-top ${STRONG}`}>{row.value}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="w-2/5 py-3 pr-3 align-top font-normal text-muted-foreground">
                  Base price incl. {GST_PERCENT_LABEL} GST
                </th>
                <td className="py-3 pl-3 align-top" data-listed-price-line={SKU}>
                  {price ? (
                    <strong className="font-display text-xl sm:text-2xl font-bold text-foreground" data-listed-price={SKU}>
                      {packagePriceInclGst(price)}
                    </strong>
                  ) : (
                    <span className={STRONG}>Price on quotation</span>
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
        {WHERE_IT_FITS.map((para) => (
          <p key={para} className="text-muted-foreground">
            {para}
          </p>
        ))}
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {price && <p>{`${price.covers} ${price.quotedSeparately}`}</p>}
          <p>{SITE_QUOTE}</p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Ticket Counter Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="ticket-counter-cabin-faq" aria-labelledby="ticket-counter-cabin-faq-heading">
        <h2 id="ticket-counter-cabin-faq-heading" className={HEADING}>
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
export const TICKET_COUNTER_SIZE_ROWS = SIZE_ROWS;
export const TICKET_COUNTER_LAYOUT = LAYOUT;
export const TICKET_COUNTER_WHERE_IT_FITS = WHERE_IT_FITS;
export const TICKET_COUNTER_SITE_QUOTE = SITE_QUOTE;
export const TICKET_COUNTER_FAQS = FAQS;
