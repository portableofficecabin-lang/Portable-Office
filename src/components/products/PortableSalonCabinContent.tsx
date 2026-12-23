import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "@/data/productBuyingFacts";

/**
 * Portable Salon Cabin, 20 × 10 ft, Two Styling Stations (id 66, POC-SLN-2010): the owner's page copy,
 * 2026-12-19, below the gallery.
 *
 * The introduction is the product description (beside the gallery), the price is also in the buy box
 * there (productCommerce.ts), and every row of the copy's specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Layout and
 * included fit-out", "Where it fits", "Delivery and site quotation" with "Request a Site Quote", and the
 * five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy put a two-seat waiting bench and a magazine
 * shelf inside the glass front, and gave each station a 2 × 5 ft mirror with space for a trolley between
 * the stations. The pictures show a curved reception counter with display shelving behind the entrance
 * door, and two backlit mirrors over one shared styling counter with a drawer unit between the chairs.
 * The owner chose "Match the pictures + note": the reception counter takes the bench's place everywhere
 * (introduction, size table, layout, price coverage and the three-station FAQ), the mirrors are "backlit"
 * with no size, and one gallery note (productGalleryNotes) says what the pictures show that the standard
 * price leaves out: the salon chairs, the split AC unit, the plants and the hair products.
 *
 * SOLD ONLINE (20 × 10 ft Merchant batch, owner brief 2026-12-23; enquiry-only before). The price is read
 * from the commerce record (fixedPriceText: the buy box, cart, checkout, JSON-LD and feed figure), never
 * typed here, and only the GST-inclusive figure is published. The delivery paragraph states the shared
 * online buying terms (ONLINE_CABIN_BUYING_TERMS), so this page cannot promise other terms than checkout;
 * "Request a Site Quote" stays for layout changes and options. The copy's internal pricing note and its
 * gallery and publishing notes are instructions, not page copy. src/data/portableSalonCabin.test.ts guards
 * it.
 */
const ID = "66";
const SKU = "POC-SLN-2010";
const SLUG = "portable-salon-cabin";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "20 × 10 ft" },
  { label: "Gross footprint", value: "200 sq ft" },
  { label: "Standard layout", value: "Two styling stations, one shampoo basin and a reception counter" },
];

/** "Layout and included fit-out": each area's lead (bold in the copy), then its text. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Glass front and reception counter",
    text: "A glazed entrance and fixed display pane sit below a fascia with power provision for signage. Inside the entrance are a curved reception counter, retail display shelving and coat hooks.",
  },
  {
    lead: "Two styling stations",
    text: "Each station has a backlit mirror mounted on plywood backing and a dryer socket. The two stations share one styling counter, with a drawer unit between them.",
  },
  {
    lead: "Shampoo area",
    text: "A backwash basin has a hot-and-cold mixer, drain trap, geyser point and towel shelf. The wet area has waterproof vinyl with coved edges, a floor drain and an exhaust fan.",
  },
  {
    lead: "Utility corner",
    text: "A cupboard holds products and towels, with space for a laundry bin and the electrical board.",
  },
];

/** "Where it fits", word for word. */
const WHERE_IT_FITS: readonly string[] = [
  "Use it as a first salon, a neighbourhood grooming outlet, a resort or club salon, or a convenience service in a township. The entrance, signage fascia and window orientation can be planned around how customers approach your plot.",
];

/** "Delivery and site quotation": what the price covers, the online buying terms, then the "Request a Site
 *  Quote" paragraph for layout changes and options. */
const DELIVERY =
  "The price covers the fitted cabin, including both styling stations, the shampoo basin, reception counter, internal plumbing and wiring. Salon chairs, the geyser and split AC units can be quoted as options or supplied by you. Plinth work and external water, drainage and power connections are not part of the price.";
const SITE_QUOTE =
  "For a different layout, exterior colour or options, share your delivery PIN code, a plot sketch showing the road-facing side and the locations of your water, drainage and power connections. We’ll confirm the layout, exterior colour and site requirements in your written quotation.";

/** The owner's FAQs, in order. The first is matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can I have three styling stations?",
    a: "Yes. A third station can replace the reception counter, with space for a single waiting chair near the entrance. The 30 × 10 ft configuration can accommodate a separate waiting area alongside three stations, subject to the final layout.",
  },
  {
    q: "Can I add a toilet?",
    a: "A compact 4 × 5 ft toilet can be planned by reallocating part of the utility and shampoo areas. A separate toilet unit can also be quoted.",
  },
  {
    q: "Can I add a facial or massage bed?",
    a: "One bed can replace the second styling station, with a curtain for privacy. Ask about the 30 × 10 ft configuration if you need a dedicated cubicle.",
  },
  {
    q: "Where does the shampoo water drain?",
    a: "Internal drainage leads to a single 50 mm outlet at the rear. Your plumber connects that outlet to the drainage arrangement confirmed for your site.",
  },
  {
    q: "Can the salon be relocated?",
    a: "The cabin is designed to be lifted as one unit. The relocation plan confirms access, lifting, protection of the fitted mirrors and basin, and reconnection at the new site.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const PortableSalonCabinContent = () => {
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
            <caption className="sr-only">The Portable Salon Cabin’s size, standard layout and price</caption>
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
        <p className="mt-4 text-muted-foreground" data-buying-terms={SKU}>{ONLINE_CABIN_BUYING_TERMS}</p>
        <h3 className={`mt-8 ${SUBHEADING}`}>Request a Site Quote</h3>
        <p className="text-muted-foreground">{SITE_QUOTE}</p>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Salon Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="salon-cabin-faq" aria-labelledby="salon-cabin-faq-heading">
        <h2 id="salon-cabin-faq-heading" className={HEADING}>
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
export const PORTABLE_SALON_SIZE_ROWS = SIZE_ROWS;
export const PORTABLE_SALON_LAYOUT = LAYOUT;
export const PORTABLE_SALON_WHERE_IT_FITS = WHERE_IT_FITS;
export const PORTABLE_SALON_DELIVERY = { delivery: DELIVERY, siteQuote: SITE_QUOTE } as const;
export const PORTABLE_SALON_FAQS = FAQS;
