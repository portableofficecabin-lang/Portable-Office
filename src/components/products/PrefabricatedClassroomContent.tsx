import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Prefabricated Classroom, 30 × 20 ft (id 73, POC-PCR-3020): the owner's page copy, 2026-12-19, below the
 * gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the copy's specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Classroom
 * layout and included fit-out", "Delivery and site quotation" with "Request a Site Quote", and the five
 * FAQs. One link points to the schools and classrooms planning guide, which links back here (the two
 * pages target different terms: no keyword cannibalisation, owner rule 2026-11-05).
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy described two outward-opening doors near the
 * front and rear, six windows (three on each long wall), a 12 ft whiteboard with two pin-up boards and a
 * projector screen bracket, and a 2 ft-deep teacher's platform. The pictures show ONE steel door with a
 * vision panel at the rear end of the front long wall, EIGHT grilled sliding windows (three on each long
 * wall and two in the rear end wall), a green chalkboard on the front end wall and the teacher's desk at
 * floor level. The owner chose "Match the pictures": one door, eight windows and a wall-mounted teaching
 * board (a whiteboard on request); the second door, the platform, the pin-up boards and the projector
 * screen bracket become options. The fans, lights, shelf run, specifications and price stay as written.
 * One gallery note (productGalleryNotes) says what the pictures show that the standard price leaves out:
 * the desks, benches and teacher's furniture, and the customer-built plinth and steps.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the classroom is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's internal pricing note and its gallery and publishing notes are instructions, not
 * page copy. src/data/prefabricatedClassroom.test.ts guards it.
 */
const ID = "73";
const SKU = "POC-PCR-3020";
const SLUG = "prefabricated-classroom";

/** The sibling planning guide (owner, 2026-12-19: "link both ways"). */
const GUIDE_HREF = "/products/portable-cabin/for-schools-and-classrooms";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "30 × 20 ft" },
  { label: "Gross footprint", value: "600 sq ft" },
  { label: "Planned seating", value: "Up to 40 students, subject to the final furniture and aisle layout" },
];

/** "Classroom layout and included fit-out": each item's lead (bold in the copy), then its text. Matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Teaching wall",
    text: "A wall-mounted teaching board on the front end wall, which has no windows, with space and a socket for the teacher’s desk. A green chalkboard is shown; a whiteboard can be fitted instead on request. Pin-up boards, a projector screen bracket and a raised teacher’s platform can be added as options.",
  },
  {
    lead: "Student area",
    text: "An approximately 24 × 20 ft area that can be planned for five rows of eight students or four rows of ten. The final drawing confirms aisle widths and door clearances using your desk and bench dimensions.",
  },
  {
    lead: "Daylight and ventilation",
    text: "Three windows on each long wall and two in the rear end wall bring in daylight and allow cross-ventilation. Six ceiling fans serve the seating area.",
  },
  {
    lead: "Rear storage and access",
    text: "A 10 ft shelf run for bags and books, a notice board and space for a wall clock. An outward-opening steel door with a vision panel is positioned at the rear of the room, and a second door can be added as an option.",
  },
];

/** "Request a Site Quote": the copy's paragraph after the price sentences (which are read from the price record). */
const SITE_QUOTE =
  "Share your student count, desk dimensions, delivery PIN code and site sketch. We’ll confirm the teaching wall, aisle layout, door position and plinth requirements before fabrication. The indicative fabrication period is 4–5 weeks. The assembly and electrical connection schedule is confirmed in the site quotation.";

/** The owner's FAQs, in order, as written. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How many students can it seat?",
    a: "The classroom can be planned for up to 40 students. The final seat count depends on the furniture dimensions and circulation layout. Ask about the 40 × 20 ft option if you need room for a larger class.",
  },
  {
    q: "What documents are available for school approval?",
    a: "We can provide the structural drawing and material specifications for project review. Your architect or school authority can confirm the applicable building, fire and recognition requirements for the site.",
  },
  {
    q: "Can it be air-conditioned?",
    a: "Yes. Split AC can be quoted as an option. The capacity is confirmed for your site based on occupancy, heat exposure and operating hours.",
  },
  {
    q: "Can two classrooms share a veranda?",
    a: "Yes. Two 30 × 20 ft classrooms can be planned as a single package with a shared front veranda. An attached toilet block can also be quoted.",
  },
  {
    q: "Can the classroom be moved later?",
    a: "The bolted frame and panels can be dismantled and reassembled on a prepared plinth. The relocation quotation confirms dismantling, transport, reassembly and electrical reconnection.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const PrefabricatedClassroomContent = () => {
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
            <caption className="sr-only">The Prefabricated Classroom’s size, planned seating and base price</caption>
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

      <section id="classroom-layout-and-fit-out" aria-labelledby="classroom-layout-and-fit-out-heading">
        <h2 id="classroom-layout-and-fit-out-heading" className={HEADING}>
          Classroom layout and included fit-out
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {LAYOUT.map((item) => (
            <li key={item.lead}>
              <strong className={STRONG}>{item.lead}.</strong> {item.text}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-muted-foreground">
          Planning several rooms or a whole block? Read our{" "}
          <Link href={GUIDE_HREF} className="font-medium text-accent underline underline-offset-4 hover:opacity-90">
            guide to portable cabins for schools and classrooms
          </Link>
          .
        </p>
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
          aria-label="Request a Site Quote for the Prefabricated Classroom"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="prefabricated-classroom-faq" aria-labelledby="prefabricated-classroom-faq-heading">
        <h2 id="prefabricated-classroom-faq-heading" className={HEADING}>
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
export const CLASSROOM_SIZE_ROWS = SIZE_ROWS;
export const CLASSROOM_LAYOUT = LAYOUT;
export const CLASSROOM_SITE_QUOTE = SITE_QUOTE;
export const CLASSROOM_FAQS = FAQS;
export const CLASSROOM_GUIDE_HREF = GUIDE_HREF;
