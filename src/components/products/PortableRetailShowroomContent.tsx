import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Retail Showroom, 30 × 12 ft, Glass Front (id 65, POC-PRS-3012): the owner's page copy,
 * 2026-12-19, below the gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the "Specifications" table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Layout and
 * included fit-out", "Where it fits", "Delivery and site quotation" with "Request a Site Quote" and its
 * button, and the five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy described a 12 ft-wide glass end (two fixed panes,
 * a glazed door and a transom under a 10 in fascia), the counter near the entrance, a rear stock room and
 * a rear service door. The pictures show the glazing along the 30 ft side (four fixed panes and a central
 * glazed double door under a deep fascia), the counter on the back wall facing the entrance and a plain
 * rear wall, and the owner chose "Match the pictures": the frontage, counter, stock room (now at one end,
 * with the service door in its end wall) and introduction follow the pictures, and the first FAQ now
 * offers the 12 ft glass end as the option. The owner also chose the pictures' fittings: garment rails,
 * open display shelving and three plinths in place of the copy's slatwall, shelf run and two plinths. What
 * the views show that the price leaves out is said once, in the gallery note (productGalleryNotes).
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the showroom is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's gallery and publishing notes and internal pricing are instructions, not page copy.
 * src/data/portableRetailShowroom.test.ts guards it.
 */
const ID = "65";
const SKU = "POC-PRS-3012";
const SLUG = "portable-retail-showroom";

/** "Size and base price": the one row of the owner's table. */
const SIZE = { externalSize: "30 × 12 ft", grossFootprint: "360 sq ft" } as const;

/** "Layout and included fit-out": each item's lead (bold in the copy), then its text, matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Glass frontage",
    text: "An aluminium-framed frontage along the 30 ft side with toughened glass: four fixed display panes and a central glazed double door. The fascia above has a power point for an illuminated sign.",
  },
  {
    lead: "Display floor",
    text: "An approximately 24 × 12 ft sales area with garment rails, open display shelving and three display plinths by the windows. Two track-lighting circuits let you light the window display independently.",
  },
  {
    lead: "Billing counter",
    text: "A 5 ft counter on the back wall, facing the entrance, with a drawer, a card-machine shelf and two nearby sockets.",
  },
  {
    lead: "Stock room",
    text: "An approximately 6 × 12 ft room at one end with three-tier shelving, an internal door and a service door in the end wall for deliveries.",
  },
];

/** "Where it fits", as written. */
const WHERE_IT_FITS: readonly string[] = [
  "Use it for a roadside tile or sanitaryware display, a two-wheeler or EV display beside a service yard, a furniture or appliance outlet, or a sales gallery on a development site. The display fittings can be planned around the products you sell and the way customers approach the plot.",
];

/** "Delivery and site quotation", as written. */
const DELIVERY: readonly string[] = [
  "The base price covers the fitted showroom ex-works from our Bangalore yard, including the glass frontage, display fittings, billing counter and stock room. The roller shutter, AC units and signage artwork are quoted as options. Freight, crane placement and plinth work are quoted for your location. The transporter confirms route and access for the 12 ft-wide unit before we accept the order.",
];

/** "Request a Site Quote", as written. */
const SITE_QUOTE: readonly string[] = [
  "Share your delivery PIN code, a plot sketch showing the road-facing side and the products you plan to display. We’ll confirm the frontage, counter, display layout and site requirements in your written quotation. The indicative fabrication period is 4–5 weeks, subject to the agreed fit-out and production schedule.",
];

/** The owner's FAQs, in order. The first is matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the glass front go on the 12 ft end?",
    a: "Yes. For a narrow plot, the glazed frontage and entrance can go on a 12 ft end wall, with the display floor behind it and the stock room at the far end.",
  },
  {
    q: "Can I add a toilet?",
    a: "Yes. A 4 × 5 ft toilet can be planned in part of the stock room, or a separate toilet unit can be quoted for the site.",
  },
  {
    q: "Can I display heavy products such as tiles or a two-wheeler?",
    a: "Share the item weights, the loaded shelving weights and where each will sit. We’ll confirm the floor specification and any reinforcement in the quotation.",
  },
  {
    q: "How can I secure the showroom overnight?",
    a: "The frontage has provision for a roller shutter, which can be quoted as an option. CCTV conduits are provided, and a timer can be specified for the separate window-lighting circuit.",
  },
  {
    q: "Can the showroom be relocated?",
    a: "Yes. The relocation plan confirms route access, lifting arrangements and how the fit-out will be secured before transport.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const PortableRetailShowroomContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and base price
        </h2>
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Retail Showroom’s size, gross footprint and base price</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-3 font-semibold text-foreground">External size</th>
                <th scope="col" className="py-3 px-3 text-right font-semibold text-foreground">Gross footprint</th>
                <th scope="col" className="py-3 pl-3 text-right font-semibold text-foreground">
                  Base price incl. {GST_PERCENT_LABEL} GST
                </th>
              </tr>
            </thead>
            <tbody>
              <tr data-listed-price-line={SKU}>
                <th scope="row" className={`py-3 pr-3 whitespace-nowrap ${STRONG}`}>{SIZE.externalSize}</th>
                <td className={`py-3 px-3 text-right whitespace-nowrap ${STRONG}`}>{SIZE.grossFootprint}</td>
                <td className={`py-3 pl-3 text-right ${STRONG}`}>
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
        <div className="space-y-4 text-muted-foreground">
          {WHERE_IT_FITS.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {DELIVERY.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
        <h3 className={`mt-8 ${SUBHEADING}`}>Request a Site Quote</h3>
        <div className="space-y-4 text-muted-foreground">
          {SITE_QUOTE.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Retail Showroom"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="retail-showroom-faq" aria-labelledby="retail-showroom-faq-heading">
        <h2 id="retail-showroom-faq-heading" className={HEADING}>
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
export const PORTABLE_RETAIL_SHOWROOM_SIZE = SIZE;
export const PORTABLE_RETAIL_SHOWROOM_LAYOUT = LAYOUT;
export const PORTABLE_RETAIL_SHOWROOM_WHERE_IT_FITS = WHERE_IT_FITS;
export const PORTABLE_RETAIL_SHOWROOM_DELIVERY = DELIVERY;
export const PORTABLE_RETAIL_SHOWROOM_SITE_QUOTE = SITE_QUOTE;
export const PORTABLE_RETAIL_SHOWROOM_FAQS = FAQS;
