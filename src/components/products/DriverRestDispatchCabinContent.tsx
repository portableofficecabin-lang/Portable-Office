import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Driver Rest Room Cabin for Warehouses (id 56, POC-DRDC-2010): the owner's page copy of 2026-12-17, below
 * the gallery, with its layout text matched to the three views (owner, 2026-12-22: "Text to match
 * pictures").
 *
 * The introduction is the product description, and the ex-works price is also in the price box beside
 * the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the copy, in the owner's
 * order: the size table row, "How the cabin is arranged" with its three parts and build paragraph,
 * "Package and site quotation" with the "Request a Site Quote" button, and the two FAQs. The owner
 * approved the price on 2026-12-17, so the draft's word "Proposed" is not shown.
 *
 * Until 2026-12-22 the copy described a separate dispatch room with an internal sliding window, seating
 * on two walls, a notice board, a water-cooler point and a roof-extension outdoor bench, none of which
 * the views show. It now names only what they show: one room with a perforated steel bench, a wall shelf
 * below socket and USB outlets, two barred sliding windows, a ceiling fan and a tube light, a counter
 * across the far end, and an end-wall door under a small sheet canopy with chequer-plate steps. The price
 * was not changed with the text; the owner confirms it still fits the fit-out as now described.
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
  floorAreaNote: "in one room",
} as const;

const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** The three parts of the one room under "How the cabin is arranged", as the views show them. */
const ROOMS: readonly { title: string; text: string }[] = [
  {
    title: "Driver waiting area.",
    text: "A perforated steel bench gives drivers a place to sit. A wall shelf below sockets with USB points keeps phones charging within reach, and two barred sliding windows on the long wall look out on the yard. A ceiling fan and a tube light serve the room.",
  },
  {
    title: "Dispatch counter.",
    text: "A counter across the far end of the same room gives the clerk space for a computer and paperwork, so drivers collect gate passes, keys and signed challans without leaving the cabin. Computer equipment is not included.",
  },
  {
    title: "Entrance.",
    text: "A door in the end wall opens under a small sheet canopy on steel brackets, with chequer-plate steel steps down to the yard.",
  },
];

const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the dispatch counter be in a separate room?",
    a: "Yes. The standard cabin is one room, with the counter across the far end. A partition with a service window, or a second door for the clerk, can be quoted on request.",
  },
  {
    q: "Can the cabin be air-conditioned?",
    a: "Yes. The standard build is insulated and fan-cooled. Air conditioning can be quoted for the whole cabin.",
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
          The cabin uses a mild-steel frame, insulated sandwich panels and a sloped sheet roof. It arrives wired with a tube light, a ceiling fan, sockets with USB points and an MCB distribution board. The final site layout confirms which way the door and windows face.
        </p>
      </section>

      <section id="package-and-site-quotation" aria-labelledby="package-and-site-quotation-heading">
        <h2 id="package-and-site-quotation-heading" className={HEADING}>
          Package and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The <strong className={STRONG}>ex-works package</strong> includes the cabin and its fit-out: the steel bench, the charging shelf with sockets and USB points, the dispatch counter, the barred sliding windows, the ceiling fan, the tube light, and the entrance steps and canopy. Transport, unloading and placement are quoted separately.
          </p>
          <p>
            Share your delivery PIN code, peak number of waiting drivers and a sketch of the vehicle queue. We’ll confirm the seating, the counter position and placement requirements in your written quotation.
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

/** The FAQs, the room's three parts and the size row, for tests. */
export const DRIVER_REST_DISPATCH_FAQS = FAQS;
export const DRIVER_REST_DISPATCH_ROOMS = ROOMS;
export const DRIVER_REST_DISPATCH_SIZE_ROW = SIZE_ROW;
