import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Driver Rest Room Cabin for Warehouses (id 56, POC-DRDC-2010): the owner's page copy, 2026-12-17, below the
 * gallery.
 *
 * The introduction is the product description, and the ex-works price is also in the price box beside
 * the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy, word for
 * word and in the owner's order: the size table row, "How the cabin is arranged" with its three rooms and
 * build paragraph, "Package and site quotation" with the "Request a Site Quote" button, and the two FAQs.
 * The owner approved the price the same day, so the draft's word "Proposed" is not shown, and kept the
 * copy as written (the outdoor bench, the separate dispatch room and seating on two walls), although the
 * views show none of these.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. src/data/driverRestDispatchCabin.test.ts guards it.
 */
const ID = "56";
const SKU = "POC-DRDC-2010";

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "20 × 10 ft",
  floorArea: "200 sq ft inside",
  floorAreaNote: "plus a shaded outdoor bench",
} as const;

const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's three rooms under "How the cabin is arranged". */
const ROOMS: readonly { title: string; text: string }[] = [
  {
    title: "Driver waiting room.",
    text: "Bench seating runs along two walls. A charging shelf with sockets and USB points keeps phones within reach. The room also has fans, a water-cooler connection point and a notice board for bay assignments and dispatch updates.",
  },
  {
    title: "Dispatch room.",
    text: "An internal sliding window lets the clerk pass paperwork and keys to drivers in the waiting room. A second window faces the yard for handing over gate passes and signed challans. The clerk’s side includes a desk, document rack and lockable cupboard.",
  },
  {
    title: "Shaded outdoor waiting.",
    text: "A roof extension along the long wall covers a fixed steel bench, giving drivers another place to wait during peak periods.",
  },
];

const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the dispatch room have its own entrance?",
    a: "Yes. The standard layout gives the clerk access through the waiting room. A separate end-wall door can be quoted if the clerk needs independent access.",
  },
  {
    q: "Can the cabin be air-conditioned?",
    a: "Yes. The standard build is insulated and fan-cooled. Air conditioning can be quoted for the dispatch room alone or for the whole cabin.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const DriverRestDispatchCabinContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-price" aria-labelledby="size-and-price-heading">
        <h2 id="size-and-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, floor area and price, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Driver Rest Room Cabin for Warehouses: size, floor area and price</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Floor area</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground whitespace-nowrap">{PRICE_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                  {SIZE_ROW.size}
                </th>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                  <span className="sm:hidden">Floor area: </span>
                  <strong className={STRONG}>{SIZE_ROW.floorArea}</strong>, {SIZE_ROW.floorAreaNote}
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

      <section id="how-the-cabin-is-arranged" aria-labelledby="how-the-cabin-is-arranged-heading">
        <h2 id="how-the-cabin-is-arranged-heading" className={HEADING}>
          How the cabin is arranged
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground marker:text-accent">
          {ROOMS.map((r) => (
            <li key={r.title}>
              <strong className={STRONG}>{r.title}</strong> {r.text}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-muted-foreground">
          The cabin uses a mild-steel frame, insulated sandwich panels and a sloped sheet roof. It arrives wired with lights, fans, sockets and an MCB distribution board. The final site layout confirms the position of the entrance, yard-facing window and outdoor bench.
        </p>
      </section>

      <section id="package-and-site-quotation" aria-labelledby="package-and-site-quotation-heading">
        <h2 id="package-and-site-quotation-heading" className={HEADING}>
          Package and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The <strong className={STRONG}>ex-works package</strong> includes the cabin and the specified dispatch fit-out, including bench seating, charging points, dispatch counter, service windows, fans and shaded outdoor bench. Transport, unloading, placement and the external water connection for the cooler are quoted separately.
          </p>
          <p>
            Share your delivery PIN code, peak number of waiting drivers and a sketch of the vehicle queue. We’ll confirm the seating layout, service-window position and placement requirements in your written quotation.
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Driver Rest Room Cabin for Warehouses"
          data-site-quote="driver-rest-dispatch-cabin"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="driver-rest-dispatch-cabin-faq-heading">
        <h2 id="driver-rest-dispatch-cabin-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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

/** The owner's FAQs, rooms and size row, for tests. */
export const DRIVER_REST_DISPATCH_FAQS = FAQS;
export const DRIVER_REST_DISPATCH_ROOMS = ROOMS;
export const DRIVER_REST_DISPATCH_SIZE_ROW = SIZE_ROW;
