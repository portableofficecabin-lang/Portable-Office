import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter (id 72, POC-BKO-2010): the owner's page copy,
 * 2026-12-19, below the gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the copy's specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Layout and
 * included fit-out", "Where it fits", "Delivery and site quotation" with "Request a Site Quote", and the
 * five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy put a glazed entrance and display pane across the
 * 10 ft front, an approximately 6 × 10 ft customer area, an L-shaped counter and an approximately
 * 4 × 10 ft rear stock room with a rear door. The pictures show three fixed display panes and a glazed door
 * along the 20 ft side under a canopy with downlights, a sliding window in the end wall, a customer aisle
 * along the glass, one straight counter run (display case, then the billing counter by the door) and wall
 * shelving with a cupboard at the far end. The owner chose "Match the pictures + note": the layout follows
 * the pictures, the preparation top and hand-wash basin stay included (behind the counter, out of view),
 * the stock room becomes stock shelving at the far end with a partitioned stock room as an option, and one
 * gallery note (productGalleryNotes) says what the pictures show that the standard price leaves out: the
 * chilled display unit, the computer, the receipt printer and the baked goods.
 *
 * DISPLAY CASES (checked against all four views, 2026-12-21). The pictured counter carries two curved-glass
 * display modules side by side, each with its own curved end glass. The far one, toward the stock shelving,
 * holds bread, buns and pastries: the included 5 ft glass-fronted dry display. The one beside the billing
 * counter holds the cakes: the chilled display unit, an option, standing in the included 5 ft bay. The
 * counter text, the second FAQ and the gallery note say which is which.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's internal pricing note and its gallery and publishing notes are instructions, not
 * page copy. src/data/portableBakeryOutletCabin.test.ts guards it.
 */
const ID = "72";
const SKU = "POC-BKO-2010";
const SLUG = "portable-bakery-outlet-cabin";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "20 × 10 ft" },
  { label: "Gross footprint", value: "200 sq ft" },
  { label: "Standard layout", value: "Glass frontage, display and billing counter, hand-wash station and stock shelving" },
];

/** "Layout and included fit-out": each area's lead (bold in the copy), then its text, matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Glass front and customer aisle",
    text: "Three fixed display panes and a glazed entrance door run along the 20 ft front, under a canopy with downlights. The fascia has power provision for signage, and the end wall beside the entrance has a sliding window. Inside, a customer aisle runs along the glass, with a menu board, a gift-box shelf and a bin recess.",
  },
  {
    lead: "Display and billing counter",
    text: "One straight counter run faces the glass along the length of the cabin. From the far end, it has a 5 ft glass-fronted dry display for bread and biscuits, a 5 ft bay for a chilled cake display and a 4 ft billing counter near the entrance with a cash drawer, card-machine shelf and packing shelf. The dry display is included; the chilled display unit that stands in its bay is an option. Timber wall shelves behind the counter hold packed bread.",
  },
  {
    lead: "Service side",
    text: "A stainless-steel preparation top provides space for slicing and packing. The hand-wash basin has a mixer tap, with brackets for sanitiser and paper towels.",
  },
  {
    lead: "Stock shelving",
    text: "The far end of the cabin has shelving and a storage cupboard for trays and packaging, an apron rail and space for the electrical board. A partitioned stock room with a rear door for stock deliveries can be quoted as an option.",
  },
];

/** "Where it fits", word for word. */
const WHERE_IT_FITS: readonly string[] = [
  "Use it as a street-facing counter for a bakery brand, a first retail outlet for a home baker, or a sales point at a township, petrol station or highway stop. The layout is designed for displaying, packing and selling products prepared at a separate kitchen.",
];

/** "Delivery and site quotation": what the price covers, then the "Request a Site Quote" paragraph. */
const DELIVERY =
  "The base price covers the fitted cabin ex-works from our Bangalore yard, including the glass front, canopy, counter run, dry display, preparation top, basin, stock shelving, internal plumbing and wiring. The chilled display unit, oven, coffee machine and AC can be customer-supplied or quoted separately. Transport, crane placement, plinth work and external water and drainage connections are quoted for your location.";
const SITE_QUOTE =
  "Share your delivery PIN code, road-facing side, display-unit dimensions and appliance requirements. We’ll confirm the counter layout, equipment connections and exterior colour before fabrication. The indicative fabrication period is 3–4 weeks, subject to the agreed fit-out and production schedule. Placement and utility connection timing are confirmed in the site quotation.";

/** The owner's FAQs, in order, word for word but for the second answer, which names the included case (2026-12-21). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can we bake inside the cabin?",
    a: "The standard layout is designed for retail sales and packing. If you need a reheating oven, share its electrical rating so the connection can be confirmed. For on-site baking, ask about a separate kitchen layout in the 30 × 10 ft version.",
  },
  {
    q: "Is the chilled cake display included?",
    a: "The base fit-out includes the 5 ft glass-fronted dry display at the far end of the counter and the 5 ft bay beside the billing counter. The chilled unit for that bay can be supplied as an option after we confirm its dimensions and power requirements.",
  },
  {
    q: "Can customers sit inside?",
    a: "A two-seat window bench can be quoted for the 20 × 10 ft outlet. Ask about the 30 × 10 ft version for table seating.",
  },
  {
    q: "Which surfaces are washable?",
    a: "The service area has washable vinyl flooring, PVC wall lining, a stainless-steel preparation top and a floor drain at the basin.",
  },
  {
    q: "Can the outlet be relocated?",
    a: "The cabin is designed to lift as one unit with its fitted counters, basin and wiring in place. Removable display equipment travels separately. The relocation quotation confirms lifting, transport and reconnection.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const PortableBakeryOutletCabinContent = () => {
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
            <caption className="sr-only">The Portable Bakery Outlet Cabin’s size, standard layout and base price</caption>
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
        <div className="grid gap-4 sm:grid-cols-2">
          {LAYOUT.map((area) => (
            <div key={area.lead} className="bg-card rounded-xl shadow-card border border-border p-5">
              <h3 className={SUBHEADING}>{area.lead}</h3>
              <p className="text-muted-foreground">{area.text}</p>
            </div>
          ))}
        </div>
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
        <p className="text-muted-foreground">{DELIVERY}</p>
        <h3 className={`mt-8 ${SUBHEADING}`}>Request a Site Quote</h3>
        <p className="text-muted-foreground">{SITE_QUOTE}</p>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Bakery Outlet Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="bakery-outlet-faq" aria-labelledby="bakery-outlet-faq-heading">
        <h2 id="bakery-outlet-faq-heading" className={HEADING}>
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
export const PORTABLE_BAKERY_OUTLET_SIZE_ROWS = SIZE_ROWS;
export const PORTABLE_BAKERY_OUTLET_LAYOUT = LAYOUT;
export const PORTABLE_BAKERY_OUTLET_WHERE_IT_FITS = WHERE_IT_FITS;
export const PORTABLE_BAKERY_OUTLET_DELIVERY = { delivery: DELIVERY, siteQuote: SITE_QUOTE } as const;
export const PORTABLE_BAKERY_OUTLET_FAQS = FAQS;
