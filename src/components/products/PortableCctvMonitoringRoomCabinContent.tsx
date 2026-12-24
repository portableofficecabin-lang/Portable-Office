import { Fragment } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "@/data/productBuyingFacts";
import { ONE_PER_ORDER_TERMS, isSingleUnitOfferSku } from "@/lib/pricing/singleUnitOffers";

/**
 * Portable CCTV Monitoring Room Cabin, 20 × 10 ft (id 68, POC-CMR-2010): the owner's page copy,
 * 2026-12-19, below the gallery.
 *
 * The introduction is the product description (beside the gallery), the price is also in the buy box
 * there (productCommerce.ts), and every row of the specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price" (the size
 * table), "Layout and included fit-out", "Where it fits", "Delivery and site quotation" with the "Request a
 * Site Quote" button, and the five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy specified a rear entrance with a lobby strip, two
 * small windows, a mid-grey interior, a 3 × 10 ft equipment bay along a side wall and a 10 ft-wide console
 * with two drawer pedestals. The pictures show a steel door with a viewing port on the front long wall
 * beside one wide two-panel sliding window, light wood-finish walls, and a rack and a two-door cupboard
 * beside a plain desk below the monitor wall, and the owner chose "Match the pictures". So the entrance is
 * the front steel door (the coat hook stays, the lobby strip is gone), the one window keeps the blackout
 * blind, the equipment sits in a corner beside the console, and the desk has no drawer pedestals. The
 * floor duct, gland plate, monitor mounts and supervisor's area, which no picture shows or contradicts,
 * stay as the copy lists them.
 *
 * INTERIOR VIEW MIRRORED (2026-12-21). Both exterior views put the door at one end of the front wall, hinged
 * on the end-wall side, with the window towards the other end. The owner's interior was the mirror image of
 * that: seen from the door end, it put the door and window on the opposite wall, with the hinges on the
 * window side. The gallery now uses the same picture mirrored (portable-cctv-monitoring-room-cabin-interior-
 * v2.webp, new URL so no cache keeps the old one): door, hinges and window agree with the outside. Nothing
 * else in it changed; the room's fittings and the copy are as before.
 *
 * SOLD ONLINE (20 × 10 ft Merchant batch, owner brief 2026-12-23; enquiry-only before). The price is read
 * from the commerce record (fixedPriceText: the buy box, cart, checkout, JSON-LD and feed figure), never
 * typed here, and only the GST-inclusive figure is published. The delivery paragraph states the shared
 * online buying terms (ONLINE_CABIN_BUYING_TERMS), so this page cannot promise other terms than checkout;
 * "Request a Site Quote" stays for layout changes and options. The copy's gallery and publishing notes and
 * its internal pricing are instructions, not page copy. src/data/portableCctvMonitoringRoomCabin.test.ts
 * guards it.
 */
const ID = "68";
const SKU = "POC-CMR-2010";
const SLUG = "portable-cctv-monitoring-room-cabin";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "20 × 10 ft" },
  { label: "Gross footprint", value: "200 sq ft" },
  { label: "Standard layout", value: "Two operator positions, monitor wall, equipment corner and supervisor’s desk" },
];

/**
 * "Layout and included fit-out", in the copy's order, matched to the pictures. Each item's lead is bold in
 * the copy; text between ** markers is bold too.
 */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Monitor wall",
    text: "The 10 ft end wall has **VESA mounts for up to six 32 in monitors** in two rows or two 55 in screens, subject to screen dimensions and mounting compatibility. A concealed cable route and controller shelf sit behind and below the screens.",
  },
  {
    lead: "Operator console",
    text: "A **30 in-deep desk** below the monitor wall provides two operator positions, with keyboard trays and cable grommets.",
  },
  {
    lead: "Equipment corner",
    text: "Beside the console, a rack bay provides space for **one 19 in equipment rack**, with a two-door cupboard holding a UPS shelf and a cable tray. A floor duct runs from the rear cable entry to the rack bay, with a gland plate sized for **50 mm conduits**.",
  },
  {
    lead: "Supervisor’s area",
    text: "An approximately **4 × 10 ft** space behind the console includes a desk, chair, incident register shelf, key cabinet and radio charging shelf.",
  },
  {
    lead: "Entrance and window",
    text: "A steel door with a viewing port opens in the front long wall, with a coat hook inside. One wide two-panel sliding window in the same wall has a blackout blind.",
  },
];

/** "Where it fits", word for word. */
const WHERE_IT_FITS =
  "Use it to centralise camera monitoring at construction sites, factories, warehouses, logistics parks, townships or event venues. The console, monitor wall and cable entry can be coordinated with your integrator’s equipment plan.";

/** "Delivery and site quotation": what the price covers, then (after the online buying terms) the paragraph
 *  before the quote button, for layout changes and options. */
const DELIVERY =
  "The price covers the cabin, fitted console, monitor mounts, rack bay, UPS shelf, cable ducts and internal wiring. Your integrator supplies the monitors, recorders, switches, rack, UPS and AC. The rack, UPS and AC can also be quoted as options. Plinth work is not part of the price.";
const SITE_QUOTE =
  "For a different layout or options, share your delivery PIN code, camera count, screen sizes, rack dimensions and proposed cable-entry side. We’ll provide a layout showing the console, monitor wall, equipment corner and duct position.";

/** The owner's FAQs, in order. The third is matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How many cameras can the room support?",
    a: "Your integrator determines camera capacity based on the recorders, network and screen layout. Share the number of feeds and how many operators need to see at once so we can plan the console and monitor wall around them.",
  },
  {
    q: "Are the monitors, recorders and rack included?",
    a: "The cabin includes the monitor mounts, rack space, UPS shelf, sockets and ducts. Your integrator supplies and installs the monitors, recorders and network equipment. A rack and UPS can be quoted separately.",
  },
  {
    q: "What access-control provisions are included?",
    a: "The steel entrance door has a lever lock, hasp and viewing port. A conduit is provided for an access-control reader, and the window has a blackout blind.",
  },
  {
    q: "Can the room be set up for 24-hour monitoring?",
    a: "The equipment circuit is separate from the lighting circuit, with space allocated for a UPS and provision for air conditioning. Your integrator confirms backup runtime and cooling requirements for the installed equipment.",
  },
  {
    q: "Can the cabin be moved to another project?",
    a: "The cabin is designed to lift as one unit with the console, mounts and wiring in place. The relocation quotation confirms lifting and transport, and your integrator removes and reinstalls the electronic equipment.",
  },
];

/** The copy's text without its ** bold markers, as a reader sees it. */
const plain = (text: string) => text.replace(/\*\*/g, "");

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** The copy's bold runs (between ** markers) in bold, the rest as plain text. */
function Emphasis({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className={STRONG}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export const PortableCctvMonitoringRoomCabinContent = () => {
  const price = fixedPriceText(ID);
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* The copy's one-row table, turned on its side so it never runs wider than a 320 px phone. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable CCTV Monitoring Room Cabin’s size, standard layout and price</caption>
            <tbody>
              {SIZE_ROWS.map((row) => (
                <tr key={row.label} className="border-b border-border">
                  <th scope="row" className="w-2/5 py-3 pr-3 align-top font-normal text-muted-foreground">{row.label}</th>
                  <td className={`py-3 pl-3 align-top ${STRONG}`}>{row.value}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="w-2/5 py-3 pr-3 align-top font-normal text-muted-foreground">
                  Price incl. {GST_PERCENT_LABEL} GST
                </th>
                <td className="py-3 pl-3 align-top" data-listed-price-line={SKU}>
                  {price ? (
                    <strong className="font-display text-xl sm:text-2xl font-bold text-foreground" data-listed-price={SKU}>
                      {price}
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
              <strong className={STRONG}>{item.lead}.</strong> <Emphasis text={item.text} />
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
          <p>
            <Emphasis text={DELIVERY} />
          </p>
          <p data-buying-terms={SKU}>{ONLINE_CABIN_BUYING_TERMS}</p>
          {isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}
          <p>
            <Emphasis text={SITE_QUOTE} />
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable CCTV Monitoring Room Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="cctv-monitoring-room-faq" aria-labelledby="cctv-monitoring-room-faq-heading">
        <h2 id="cctv-monitoring-room-faq-heading" className={HEADING}>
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

/** The owner's copy, for tests (as a reader sees it, without the bold markers). */
export const CCTV_MONITORING_ROOM_SIZE_ROWS = SIZE_ROWS;
export const CCTV_MONITORING_ROOM_LAYOUT = LAYOUT.map((item) => ({ lead: item.lead, text: plain(item.text) }));
export const CCTV_MONITORING_ROOM_WHERE_IT_FITS = WHERE_IT_FITS;
export const CCTV_MONITORING_ROOM_DELIVERY = { price: plain(DELIVERY), siteQuote: plain(SITE_QUOTE) } as const;
export const CCTV_MONITORING_ROOM_FAQS = FAQS;
