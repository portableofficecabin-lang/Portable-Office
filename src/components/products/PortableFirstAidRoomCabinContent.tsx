import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "@/data/productBuyingFacts";

/**
 * Portable First Aid Room Cabin, 20 × 10 ft (id 67, POC-FAR-2010): the owner's page copy, 2026-12-19,
 * below the gallery.
 *
 * The introduction is the product description (beside the gallery), the price is also in the buy box
 * there (productCommerce.ts), and every row of the copy's specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Layout and
 * included fit-out", "Where it fits", "Delivery and site quotation" with "Request a Site Quote", and the
 * five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19, "Match the pictures"). The copy gave the treatment area a
 * stainless-steel dressing counter with drawers and an attendant's stool, put a two-seat waiting bench by
 * the attendant's desk, and placed one window at each end. The pictures show a stainless-steel dressing
 * trolley, a visitor chair at the attendant's desk, two sliding windows with frosted lower panes on the
 * entrance side and a door with a frosted vision panel. So the trolley takes the counter's place, the
 * visitor chair takes the bench's and the stool's, and the windows and door are as pictured (introduction,
 * size table, layout, specifications, price coverage and the meta description). Everything else is the
 * copy's own wording. One gallery note (productGalleryNotes) says what the pictures show that the
 * standard price leaves out: the split AC unit, the entrance steps and the medical supplies.
 *
 * SOLD ONLINE (20 × 10 ft Merchant batch, owner brief 2026-12-23; enquiry-only before). The price is read
 * from the commerce record (fixedPriceText: the buy box, cart, checkout, JSON-LD and feed figure), never
 * typed here, and only the GST-inclusive figure is published. The delivery paragraph states the shared
 * online buying terms (ONLINE_CABIN_BUYING_TERMS), so this page cannot promise other terms than checkout;
 * "Request a Site Quote" stays for layout changes and options. The copy's internal pricing note and its
 * gallery and publishing notes are instructions, not page copy. src/data/portableFirstAidRoomCabin.test.ts
 * guards it.
 */
const ID = "67";
const SKU = "POC-FAR-2010";
const SLUG = "portable-first-aid-room-cabin";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "20 × 10 ft" },
  { label: "Gross footprint", value: "200 sq ft" },
  { label: "Standard layout", value: "Treatment area, hand-wash station, attendant’s desk, visitor chair and storage" },
];

/** "Layout and included fit-out": each area's lead (bold in the copy), then its text. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Treatment area",
    text: "An approximately 12 × 10 ft area with a steel examination bed, wipe-clean mattress, privacy curtain rail, stainless-steel dressing trolley and lockable medicine cabinet. A bracket is provided for an examination light.",
  },
  {
    lead: "Hand-wash station",
    text: "A stainless-steel basin with an elbow-operated tap, soap and sanitiser brackets, paper towel holder and foot-operated bin.",
  },
  {
    lead: "Attendant’s desk",
    text: "An approximately 5 × 10 ft area near the entrance with a desk, the attendant’s chair, a visitor chair, a register shelf and a notice board for emergency contacts.",
  },
  {
    lead: "Equipment storage",
    text: "An approximately 3 × 10 ft rear area with shelving, stretcher hooks and an oxygen cylinder bracket. Mounting provisions are also provided for a first-aid box, fire extinguisher and eyewash bottle station.",
  },
];

/** "Where it fits", word for word. */
const WHERE_IT_FITS: readonly string[] = [
  "Use it as a first aid room at a construction site, factory, warehouse, quarry or plantation, or as a sick room at a school, hostel or event venue. Share the workforce or visitor headcount and how the room will be staffed so the layout and equipment list can be planned for your site.",
];

/** "Delivery and site quotation": what the price covers (with the outdoor light above the entrance and the green
 *  cross on the door, both included: owner, 2026-12-23), the online buying terms, then the "Request a Site
 *  Quote" paragraph for layout changes and options. */
const DELIVERY =
  "The price covers the fitted cabin, including the examination bed, dressing trolley, medicine cabinet, hand-wash basin, outdoor light above the entrance, green cross on the door, internal plumbing and wiring. Medicines, consumables and the oxygen set are customer-supplied or separately quoted. Split AC and geyser are optional. Plinth work and external utility connections are not part of the price.";
const SITE_QUOTE =
  "For a different layout or options, share your delivery PIN code, expected headcount, proposed cabin location and available utility connections. We’ll provide a layout showing the bed, basin and storage, along with a fittings list for your safety team.";

/** The owner's FAQs, in order, word for word. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How do I check whether the room meets my site’s first aid requirements?",
    a: "Share the proposed layout and fittings list with your safety officer. They can confirm the applicable requirements for your site, including staffing, equipment and any layout changes.",
  },
  {
    q: "Can I add a toilet?",
    a: "Yes. A compact WC and basin can be planned in part of the rear storage area. The revised drawing confirms its dimensions and where the remaining shelving will go.",
  },
  {
    q: "Can a visiting doctor use the room?",
    a: "The desk and screened examination area can be used for visiting consultations, subject to your operating requirements. Ask about the 30 × 10 ft option if you need a separate consultation room.",
  },
  {
    q: "Can a stretcher reach the examination bed?",
    a: "The design includes a 3 ft 6 in entrance door. Share the dimensions of your stretcher so we can check the clear opening, approach and route to the bed on the final drawing.",
  },
  {
    q: "Can the room be moved to another site?",
    a: "The cabin is designed to be lifted as one unit. The relocation quote confirms lifting, transport, how the fit-out will be secured and reconnection at the new site.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const PortableFirstAidRoomCabinContent = () => {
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
            <caption className="sr-only">The Portable First Aid Room Cabin’s size, standard layout and price</caption>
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
          aria-label="Request a Site Quote for the Portable First Aid Room Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="first-aid-room-faq" aria-labelledby="first-aid-room-faq-heading">
        <h2 id="first-aid-room-faq-heading" className={HEADING}>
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
export const PORTABLE_FIRST_AID_SIZE_ROWS = SIZE_ROWS;
export const PORTABLE_FIRST_AID_LAYOUT = LAYOUT;
export const PORTABLE_FIRST_AID_WHERE_IT_FITS = WHERE_IT_FITS;
export const PORTABLE_FIRST_AID_DELIVERY = { delivery: DELIVERY, siteQuote: SITE_QUOTE } as const;
export const PORTABLE_FIRST_AID_FAQS = FAQS;
