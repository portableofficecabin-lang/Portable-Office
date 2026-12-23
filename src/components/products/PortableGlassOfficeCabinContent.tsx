import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/**
 * Portable Glass Office Cabin, 40 × 10 ft (id 76, POC-PGO-4010): the owner's page copy, 2026-12-23, below
 * the gallery.
 *
 * The introduction is the product description (beside the gallery), the ex-works price with what it
 * covers and leaves out is in the price box there (quoteOnlyPackagePrices.ts), and every row of the
 * specification table is in the page's Specifications table (products.ts), which the page template renders
 * above this component. This component holds the rest of the owner's copy, in the owner's order: "Floor
 * plan", "Where it fits", "From enquiry to handover" with the "Request a Site Quote" button, and the six
 * FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-23: "Match the pictures" for the layout and for the front). The
 * copy's floor plan was a 10 × 10 ft meeting room, a 22 × 10 ft open workspace for eight to ten desks and
 * an 8 × 10 ft pantry. The pictures show a meeting room and a private office either side of a recessed
 * glazed double door, so the floor plan lists the meeting room (approx. 16 × 10 ft), the entrance lobby
 * with the pantry (approx. 10 × 10 ft) and the private office (approx. 14 × 10 ft): sizes estimated from
 * the front view, for the owner to confirm. The glass is on the front only, with no front overhang, so the
 * first two FAQs drop the glazed end and the overhang; the last FAQ names the private office in place of
 * the open workspace.
 *
 * ENQUIRY-ONLY: nothing here shows or charges a price, and nothing makes the cabin purchasable. The copy's
 * catalogue setup, publishing notes and alt-text list are instructions, not page copy.
 * src/data/portableGlassOfficeCabin.test.ts guards it.
 */
const SLUG = "portable-glass-office-cabin";

/** "Floor plan": area, size and what each includes, matched to the pictures. */
const FLOOR_PLAN: readonly { area: string; size: string; includes: string }[] = [
  {
    area: "Meeting room",
    size: "Approx. 16 × 10 ft",
    includes: "Floor-to-ceiling glass front, with a glass partition and door to the lobby; room for a table for eight",
  },
  {
    area: "Entrance lobby and pantry",
    size: "Approx. 10 × 10 ft",
    includes: "Glazed double door, pantry counter, sink, water point and storage cupboard",
  },
  {
    area: "Private office",
    size: "Approx. 14 × 10 ft",
    includes: "Floor-to-ceiling glass front, with a partition and door to the lobby; room for a desk and two visitor chairs",
  },
];

/** "Where it fits", as written. */
const WHERE_IT_FITS: readonly string[] = [
  "Developers and contractors who need space to meet clients at a project location",
  "Companies setting up a workspace beside a factory or warehouse",
  "Architects and consultants who need a client-facing office on a plot",
  "Colleges and hospitals planning admissions or administration space",
];

/** "From enquiry to handover": each step's lead (bold in the copy), then its text, as written. */
const STEPS: readonly { lead: string; text: string }[] = [
  { lead: "Share your PIN code and a photo of the location.", text: "We review access for the trailer and crane." },
  {
    lead: "Receive a written quotation.",
    text: "It confirms the cabin, optional fittings, transport, placement and expected dispatch date.",
  },
  { lead: "Prepare the base.", text: "Use the drawing we provide for the plinth or concrete pads." },
  {
    lead: "Factory fabrication and wiring.",
    text: "Allow an indicative 15–20 working days from receipt of advance, subject to the written dispatch commitment.",
  },
  {
    lead: "Delivery and placement.",
    text: "Power and water connection responsibilities, handover documents and warranty terms are confirmed in the quotation.",
  },
];

/** The owner's FAQs, in order. The first, second and last are matched to the pictures (owner, 2026-12-23). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Will the glass front make the cabin hot?",
    a: "Sun film on the glass helps manage sunlight, and the recessed entrance shades the door. The cabin has provision for two split AC units. We can discuss orientation and cooling requirements when reviewing your site.",
  },
  {
    q: "What type of glass is used?",
    a: "The front uses 12 mm toughened glass in powder-coated aluminium frames.",
  },
  {
    q: "Can I change the room sizes?",
    a: "Yes. Share your preferred layout before production so we can confirm the partition positions and quote any changes.",
  },
  {
    q: "Can the cabin be moved later?",
    a: "It is designed to be lifted as one unit. Relocation involves disconnecting services and arranging suitable lifting equipment, transport and a prepared base at the new location.",
  },
  {
    q: "Can I add a washroom?",
    a: "A 4 × 5 ft washroom with a WC, basin and exhaust can be quoted as an option in the pantry area. Water and drainage connections are required at the destination.",
  },
  {
    q: "Are desks and chairs included?",
    a: "Furniture is quoted separately. Ask for a furniture list for the meeting room and private office.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const PortableGlassOfficeCabinContent = () => (
  <div className="space-y-16">
    <section id="floor-plan" aria-labelledby="floor-plan-heading">
      <h2 id="floor-plan-heading" className={HEADING}>
        Floor plan
      </h2>
      {/* On phones each row stacks as area, size and what it includes, so nothing scrolls sideways. */}
      <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">The Portable Glass Office Cabin’s floor plan: each area, its size and what it includes</caption>
          <thead className="hidden sm:table-header-group">
            <tr className="border-b border-border">
              <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Area</th>
              <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground">Size</th>
              <th scope="col" className="py-3 pl-4 font-semibold text-foreground">What it includes</th>
            </tr>
          </thead>
          <tbody>
            {FLOOR_PLAN.map((row) => (
              <tr key={row.area} data-floor-plan-row={row.area} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                  {row.area}
                </th>
                <td className={`block mt-1 sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap ${STRONG}`}>
                  <span className="sm:hidden font-normal text-muted-foreground">Size: </span>
                  {row.size}
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                  <span className="sm:hidden">What it includes: </span>
                  {row.includes}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    <section id="where-it-fits" aria-labelledby="where-it-fits-heading">
      <h2 id="where-it-fits-heading" className={HEADING}>
        Where it fits
      </h2>
      <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
        {WHERE_IT_FITS.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
    </section>

    <section id="enquiry-to-handover" aria-labelledby="enquiry-to-handover-heading">
      <h2 id="enquiry-to-handover-heading" className={HEADING}>
        From enquiry to handover
      </h2>
      <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
        {STEPS.map((step) => (
          <li key={step.lead}>
            <strong className={STRONG}>{step.lead}</strong> {step.text}
          </li>
        ))}
      </ol>
      <Link
        href="/contact"
        aria-label="Request a Site Quote for the Portable Glass Office Cabin"
        data-site-quote={SLUG}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
      >
        Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </section>

    <section id="glass-office-cabin-faq" aria-labelledby="glass-office-cabin-faq-heading">
      <h2 id="glass-office-cabin-faq-heading" className={HEADING}>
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

/** The owner's copy, for tests. */
export const GLASS_OFFICE_FLOOR_PLAN = FLOOR_PLAN;
export const GLASS_OFFICE_WHERE_IT_FITS = WHERE_IT_FITS;
export const GLASS_OFFICE_STEPS = STEPS;
export const GLASS_OFFICE_FAQS = FAQS;
