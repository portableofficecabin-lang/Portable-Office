import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getProductById, getProductDetailPath, type Product } from "@/data/products";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "@/data/productBuyingFacts";
import { ONE_PER_ORDER_TERMS, isSingleUnitOfferSku } from "@/lib/pricing/singleUnitOffers";

/**
 * Resort Reception Cabin, 20 × 10 ft, with Check-in Counter (id 61, POC-RRC-2010): the owner's page copy,
 * 2026-12-18, below the gallery.
 *
 * The introduction is the product description, the specifications table is the product's own
 * specifications (rendered by the page template above this component), and the price is also in the buy
 * box beside the gallery (productCommerce.ts). This component holds the rest of the
 * owner's copy, in the owner's order: the size table row, "Layout and included fit-out" with its four
 * parts, "Where it fits", "Delivery and site quotation" with the "Request a Site Quote" button, and the
 * five FAQs. The copy's "Gallery and publishing notes", search focus and internal pricing are
 * instructions, not page copy.
 *
 * Owner decisions (2026-12-18): "Match the pictures" — the waiting area has two armchairs and a side
 * table, and two wide front windows flank the entrance, so the cabin seats two guests ("Two guests
 * everywhere"); "Keep the storeroom" — the storeroom part and both FAQs that rely on it stay as written.
 *
 * Related guest units: the copy asks for links to the Studio House (id 57), the 1BHK House (id 58) and the
 * Farm Stay Cottage (id 59), each built on its own branch. A link appears only while that listing is in
 * the catalogue, under its current name, so the page never names a listing it cannot link to.
 *
 * SOLD ONLINE (20 × 10 ft Merchant batch, owner brief 2026-12-23; enquiry-only before). The price is read
 * from the commerce record (fixedPriceText: the buy box, cart, checkout, JSON-LD and feed figure), never
 * typed here, and only the GST-inclusive figure is published. The delivery paragraph states the shared
 * online buying terms (ONLINE_CABIN_BUYING_TERMS), so this page cannot promise other terms than checkout;
 * "Request a Site Quote" stays for layout changes and options. src/data/resortReceptionCabin.test.ts guards
 * it.
 */
const ID = "61";
const SKU = "POC-RRC-2010";

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "20 × 10 ft",
  footprint: "200 sq ft",
  seating: "Two guests",
} as const;

const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's four parts under "Layout and included fit-out", matched to the pictures (owner, 2026-12-18). */
const LAYOUT: readonly { title: string; text: string }[] = [
  {
    title: "Entrance and waiting area.",
    text: "The glazed entrance opens into an approximately 10 × 8 ft waiting area with two armchairs and a side table.",
  },
  {
    title: "Check-in counter.",
    text: "The 6 ft laminate counter is approximately 42 in high. It has a lower work surface, two storage drawers and a lockable cash drawer. A desk return provides space for a printer and key cabinet.",
  },
  {
    title: "Arrival view.",
    text: "Two wide front windows, one on each side of the entrance, bring daylight into the room and give staff a view of the approach. The layout can be oriented to face the entrance road or car park.",
  },
  {
    title: "Lockable storeroom.",
    text: "An approximately 5 × 6 ft room behind the counter has a steel door, three shelves and a hanging rail for luggage, linen or supplies.",
  },
];

/** The owner's "Where it fits" paragraph. */
const WHERE_IT_FITS =
  "Use it as the check-in desk for a new resort, a shared arrival point for a group of homestays or a reception near a campsite car park. If you later build a permanent reception, the unit can be relocated for use as an activity desk, spa reception or second check-in point.";

const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the exterior match our guest units?",
    a: "Yes. Timber-look or stone-look cladding and a coordinated roof colour can be quoted as options.",
  },
  {
    q: "Can we add a toilet?",
    a: "Yes. A compact WC and basin can be planned in part of the storeroom. The revised drawing confirms the toilet dimensions and remaining storage.",
  },
  {
    q: "Is there room for a second staff member?",
    a: "The check-in counter can accommodate two staff members. If you need a separate administrative area, ask for a 30 × 10 ft configuration or an adjoining 20 × 10 ft unit.",
  },
  {
    q: "How can we secure cash and keys overnight?",
    a: "The cabin includes a lockable cash drawer, a steel storeroom door with a lever lock and a padlock hasp on the main door. Conduit with a pull wire is provided for CCTV cabling.",
  },
  {
    q: "Can the cabin be moved later?",
    a: "Yes. The cabin is designed to be lifted as one unit with its fitted joinery in place. The relocation quote confirms transport, lifting and reconnection for the new position.",
  },
];

/** The guest units the copy links as related, in the copy's order: Studio House, 1BHK House, Farm Stay Cottage. */
export const RELATED_GUEST_UNIT_IDS = ["57", "58", "59"] as const;

/** The related guest units that are in the catalogue, each with its current name and page. */
export function relatedGuestUnits(find: (id: string) => Product | undefined = getProductById): { name: string; href: string }[] {
  return RELATED_GUEST_UNIT_IDS.flatMap((id) => {
    const p = find(id);
    return p ? [{ name: p.name, href: getProductDetailPath(p) }] : [];
  });
}

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-xl font-display font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const ResortReceptionCabinContent = () => {
  const price = fixedPriceText(ID);
  const related = relatedGuestUnits();
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, footprint, seating and price, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Resort Reception Cabin: size, gross footprint, guest seating and price</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground">Gross footprint</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground">Guest seating</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground whitespace-nowrap">{PRICE_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                  {SIZE_ROW.size}
                </th>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden">Gross footprint: </span>
                  {SIZE_ROW.footprint}
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden">Guest seating: </span>
                  {SIZE_ROW.seating}
                </td>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {price ? (
                    <strong className={STRONG} data-listed-price={SKU}>{price}</strong>
                  ) : (
                    "On quotation"
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="layout-and-included-fit-out" aria-labelledby="layout-and-included-fit-out-heading">
        <h2 id="layout-and-included-fit-out-heading" className={HEADING}>
          Layout and included fit-out
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground marker:text-accent">
          {LAYOUT.map((part) => (
            <li key={part.title}>
              <strong className={STRONG}>{part.title}</strong> {part.text}
            </li>
          ))}
        </ul>
      </section>

      <section id="where-it-fits" aria-labelledby="where-it-fits-heading">
        <h2 id="where-it-fits-heading" className={HEADING}>
          Where it fits
        </h2>
        <p className="text-muted-foreground">{WHERE_IT_FITS}</p>
        {related.length > 0 && (
          <div className="mt-6" data-related-guest-units={SKU}>
            <h3 className={SUBHEADING}>Related guest units</h3>
            <ul className="space-y-2">
              {related.map((unit) => (
                <li key={unit.href}>
                  <Link href={unit.href} className="text-accent hover:underline font-medium break-words">
                    {unit.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The price covers the fitted cabin listed above. Plinth work is not part of the price. Delivery can be coordinated with your guest units if they are ordered together.
          </p>
          <p data-buying-terms={SKU}>{ONLINE_CABIN_BUYING_TERMS}</p>
          {isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}
          <p>
            For a different layout or options, share your <strong className={STRONG}>delivery PIN code, proposed cabin position and guest arrival direction</strong>. We’ll confirm the layout, vehicle access, placement and utility connection points in your written quotation.
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Resort Reception Cabin"
          data-site-quote="resort-reception-cabin"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="resort-reception-cabin-faq-heading">
        <h2 id="resort-reception-cabin-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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

/** The owner's FAQs, layout parts, "Where it fits" paragraph and size row, for tests. */
export const RESORT_RECEPTION_FAQS = FAQS;
export const RESORT_RECEPTION_LAYOUT = LAYOUT;
export const RESORT_RECEPTION_WHERE_IT_FITS = WHERE_IT_FITS;
export const RESORT_RECEPTION_SIZE_ROW = SIZE_ROW;
