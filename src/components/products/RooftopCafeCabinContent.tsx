import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { packagePriceInclGst, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Rooftop Cafe Cabin, 40 × 10 ft, Built for Terraces (id 81, POC-RTC-4010): the owner's page copy,
 * 2026-12-24, below the gallery.
 *
 * The Overview is the product description (beside the gallery), the Key Features are the page's Key
 * Features list there, the standard package price with what is quoted separately is in the price box there
 * (quoteOnlyPackagePrices.ts), and every row of "Construction and Technical Specifications" is in the page's
 * Specifications table (products.ts), which the page template renders directly above this component. This
 * component holds the rest of the owner's copy, word for word and in the owner's order: the note under the
 * specification table (first, so it sits under the table it qualifies), "Internal Layout" with its note,
 * "Service Counter and Kitchen", "Indoor Seating and Terrace Access", "Standard Package Includes", "Items Not
 * Included", "Rooftop Installation Requirements", "Price and Transportation", "Suitable Applications",
 * "Order and Installation Process", the six FAQs and "Request a Site Quotation" with its button. List items
 * drop the copy's full stops, as on every page.
 *
 * PRICE: the "Price and Transportation" sentence shows the price-box record it is given (`packagePrice`,
 * the same record as the price box above), so the page shows one figure in two places and can never show
 * two. Nothing here charges a price or makes the cabin purchasable: it is enquiry-only (productCommerce.ts).
 * src/data/rooftopCafeCabin.test.ts guards it.
 */
const SLUG = "rooftop-cafe-cabin";

/** The copy's note under "Construction and Technical Specifications", as written. */
const SPEC_NOTE =
  "All structural sections, connection details, electrical capacities, anchoring arrangements and pedestal positions are subject to the final approved engineering drawings and site assessment.";

/** "Internal Layout": each area, its proposed dimensions and its features, as written. */
const LAYOUT: readonly { area: string; dimensions: string; features: string }[] = [
  { area: "Service counter", dimensions: "10 ft long", features: "Glass display box, espresso bench and crockery shelf" },
  { area: "Light kitchen", dimensions: "8 × 10 ft", features: "Prep counter, sink, hood and extraction fan" },
  { area: "Seating area", dimensions: "22 × 10 ft", features: "Tables and chairs for 18 people" },
  { area: "Dry storage", dimensions: "3 × 3 ft", features: "Storage for dry ingredients and supplies" },
  { area: "Hand-wash area", dimensions: "Integrated", features: "Wash basin and mirror" },
  { area: "Staff storage", dimensions: "Integrated", features: "Staff cupboard" },
  { area: "Terrace access", dimensions: "16 ft glazing section", features: "Sliding glass doors" },
  { area: "Service hatch", dimensions: "End wall", features: "Food service access to outdoor tables" },
];

const LAYOUT_NOTE = "The detailed layout can be adjusted according to the approved site and customer requirements.";

const COUNTER_LEAD = "The cabin includes a 10 ft service counter with:";

/** "Service Counter and Kitchen": the counter, as written. */
const COUNTER: readonly string[] = [
  "Laminate countertop",
  "Glass display box",
  "Espresso preparation bench",
  "Water and drainage connections",
  "Dedicated electrical points",
  "Cup and crockery shelving",
];

const KITCHEN_LEAD = "The light kitchen includes:";

/** "Service Counter and Kitchen": the light kitchen, as written. */
const KITCHEN: readonly string[] = [
  "4 ft stainless steel extraction hood",
  "Wall-mounted extraction fan",
  "Food preparation counter",
  "Two-basin sink",
  "Provision for compact cooking appliances",
  "Space for under-counter refrigerators",
  "Dry storage area",
];

const KITCHEN_NOTE =
  "The kitchen is intended for a light cafe menu. The final ventilation and equipment arrangement must suit the selected cooking appliances.";

/** "Indoor Seating and Terrace Access", as written. */
const SEATING: readonly string[] = [
  "The seating area accommodates approximately 18 people using a combination of two-seater and four-seater tables.",
  "Large sliding glass doors provide access to the terrace, allowing customers to combine the enclosed cafe with separately arranged outdoor seating.",
];

/** "Standard Package Includes", as written. */
const PACKAGE: readonly string[] = [
  "Two prefabricated 20 × 10 ft cabin modules",
  "Insulated walls and roof",
  "Steel framework and module connections",
  "Adjustable pedestal base arrangement",
  "Proposed tie-down kit, subject to approved design",
  "Toughened glass front and sliding doors",
  "10 ft service counter",
  "Glass display box",
  "Espresso preparation bench",
  "Kitchen preparation counter",
  "Stainless steel hood and extraction fan",
  "Two-basin sink",
  "Tables and chairs for 18 people",
  "Hand-wash basin and staff storage",
  "Standard electrical wiring and lighting",
  "Plumbing provisions and grease trap",
  "Split AC installation provisions",
];

/** "Items Not Included", as written, with its closing line. */
const NOT_INCLUDED: readonly string[] = [
  "Espresso and coffee machines",
  "Cooking grills and ovens",
  "Refrigerators and freezers",
  "Air conditioning units",
  "Branding and signage lettering",
  "Outdoor terrace furniture",
  "External electrical and plumbing connections",
  "Building structural strengthening, if required",
  "Transportation, crane lifting and rooftop placement",
  "Site permissions and statutory approvals",
];

const NOT_INCLUDED_CLOSING = "Additional requirements can be quoted separately.";

const INSTALLATION_LEAD = "Before manufacturing, the proposed terrace must be assessed by a qualified structural engineer.";

const INSTALLATION_CONSIDER = "The assessment must consider:";

/** "Rooftop Installation Requirements", as written. */
const INSTALLATION: readonly string[] = [
  "Existing building drawings and structural capacity",
  "Cabin and equipment weight",
  "Furniture and occupant loads",
  "Concentrated loads at pedestal positions",
  "Suitable load transfer through the building structure",
  "Wind forces and anchoring requirements",
  "Waterproofing protection and drainage",
  "Crane access and lifting arrangements",
  "Safe access, emergency exits and applicable permissions",
];

const INSTALLATION_CLOSING = "Installation proceeds only after the building and proposed structural arrangements have been approved.";

/** "Price and Transportation", after the price sentence, as written. */
const PRICE_AND_TRANSPORT: readonly string[] = [
  "Transportation, crane lifting, rooftop placement and site-specific installation are quoted separately according to the building height, access conditions and approved installation requirements.",
  "Manufacturing, dispatch and installation timelines are confirmed in your written quotation.",
];

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Hotel rooftop cafes",
  "Commercial building terraces",
  "Hospitality establishments",
  "College and university campuses",
  "Corporate office buildings and technology parks",
  "Hospitals and institutional facilities",
  "Hostel and PG accommodation terraces",
  "Terrace hospitality and leisure development",
];

/** "Order and Installation Process", as written. */
const STEPS: readonly string[] = [
  "Share terrace photographs, location, building height and available structural drawings.",
  "Review the proposed layout, roof capacity and installation access with a qualified structural engineer.",
  "Confirm the cabin price, transportation, crane requirements and installation scope in writing.",
  "Approve the structural and installation drawings and obtain applicable permissions.",
  "Manufacture the two modules according to the agreed specifications.",
  "Transport and lift the modules onto the approved terrace locations.",
  "Assemble, seal and secure the modules using the approved installation arrangement.",
  "Complete the agreed electrical and plumbing connections and final handover.",
];

/** The owner's six FAQs, in order and word for word. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can an existing roof support the cabin?",
    a: "Roof suitability depends on the building's design, condition, load capacity and proposed pedestal arrangement. A qualified structural engineer must approve the installation before manufacturing.",
  },
  {
    q: "How is the cabin lifted onto the terrace?",
    a: "The cabin is designed as two separate modules. The crane type, lifting radius and placement method are determined by the lifting contractor according to building height and site access.",
  },
  {
    q: "Will it obstruct rooftop drainage?",
    a: "The proposed pedestal arrangement provides clearance beneath the cabin. Final positioning and waterproofing protection are reviewed against the existing drainage layout.",
  },
  {
    q: "How is the cabin secured against wind?",
    a: "The cabin requires a site-specific engineered anchoring system designed for the building and expected wind conditions.",
  },
  {
    q: "Can I operate a full commercial kitchen inside the cabin?",
    a: "The standard configuration is designed for light food preparation. A full commercial cooking line requires a separate assessment of appliances, ventilation, fire protection and electrical or fuel requirements.",
  },
  {
    q: "Can the cabin be relocated later?",
    a: "The modular construction allows for possible dismantling and relocation using an approved lifting and removal procedure.",
  },
];

/** "Request a Site Quotation", as written. */
const QUOTE =
  "Share your terrace details, delivery location, building height and preferred cafe layout with our team for a detailed proposal.";

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-display font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export const RooftopCafeCabinContent = ({ packagePrice }: { packagePrice?: QuoteOnlyPackagePrice }) => (
  <div>
    {/* The copy's note under the specification table, which the template renders directly above. */}
    <p data-spec-note={SLUG} className="text-sm italic text-muted-foreground">
      {SPEC_NOTE}
    </p>

    <div className="mt-16 space-y-16">
      <section id="internal-layout" aria-labelledby="internal-layout-heading">
        <h2 id="internal-layout-heading" className={HEADING}>
          Internal Layout
        </h2>
        {/* On phones each row stacks as area, then its dimensions and features, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Rooftop Cafe Cabin’s internal layout: each area, its proposed dimensions and its features</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Proposed dimensions</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Features</th>
              </tr>
            </thead>
            <tbody>
              {LAYOUT.map((row) => (
                <tr key={row.area} data-layout-row={row.area} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                    {row.area}
                  </th>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                    <span className="sm:hidden">Proposed dimensions: </span>
                    {row.dimensions}
                  </td>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                    <span className="sm:hidden">Features: </span>
                    {row.features}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm italic text-muted-foreground">{LAYOUT_NOTE}</p>
      </section>

      <section id="service-counter-and-kitchen" aria-labelledby="service-counter-and-kitchen-heading">
        <h2 id="service-counter-and-kitchen-heading" className={HEADING}>
          Service Counter and Kitchen
        </h2>
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className={`mb-3 ${STRONG}`}>{COUNTER_LEAD}</p>
            <BulletList items={COUNTER} />
          </div>
          <div>
            <p className={`mb-3 ${STRONG}`}>{KITCHEN_LEAD}</p>
            <BulletList items={KITCHEN} />
          </div>
        </div>
        <p className="mt-6 text-muted-foreground">{KITCHEN_NOTE}</p>
      </section>

      <section id="indoor-seating-and-terrace-access" aria-labelledby="indoor-seating-and-terrace-access-heading">
        <h2 id="indoor-seating-and-terrace-access-heading" className={HEADING}>
          Indoor Seating and Terrace Access
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {SEATING.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="standard-package" aria-labelledby="standard-package-heading">
        <h2 id="standard-package-heading" className={HEADING}>
          Standard Package Includes
        </h2>
        <BulletList items={PACKAGE} />
      </section>

      <section id="items-not-included" aria-labelledby="items-not-included-heading">
        <h2 id="items-not-included-heading" className={HEADING}>
          Items Not Included
        </h2>
        <BulletList items={NOT_INCLUDED} />
        <p className="mt-4 text-muted-foreground">{NOT_INCLUDED_CLOSING}</p>
      </section>

      <section id="rooftop-installation-requirements" aria-labelledby="rooftop-installation-requirements-heading">
        <h2 id="rooftop-installation-requirements-heading" className={HEADING}>
          Rooftop Installation Requirements
        </h2>
        <p className="mb-4 text-muted-foreground">{INSTALLATION_LEAD}</p>
        <h3 className={SUBHEADING}>{INSTALLATION_CONSIDER}</h3>
        <BulletList items={INSTALLATION} />
        <p className="mt-4 text-muted-foreground">{INSTALLATION_CLOSING}</p>
      </section>

      <section id="price-and-transportation" aria-labelledby="price-and-transportation-heading">
        <h2 id="price-and-transportation-heading" className={HEADING}>
          Price and Transportation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {packagePrice && (
            <p data-pricing-sentence={SLUG}>
              <strong className={STRONG}>{`Standard package price: ${packagePriceInclGst(packagePrice)} inclusive of GST.`}</strong>
            </p>
          )}
          {PRICE_AND_TRANSPORT.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="suitable-applications" aria-labelledby="suitable-applications-heading">
        <h2 id="suitable-applications-heading" className={HEADING}>
          Suitable Applications
        </h2>
        <BulletList items={APPLICATIONS} />
      </section>

      <section id="order-and-installation-process" aria-labelledby="order-and-installation-process-heading">
        <h2 id="order-and-installation-process-heading" className={HEADING}>
          Order and Installation Process
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section id="rooftop-cafe-cabin-faq" aria-labelledby="rooftop-cafe-cabin-faq-heading">
        <h2 id="rooftop-cafe-cabin-faq-heading" className={HEADING}>
          Frequently Asked Questions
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

      <section id="request-a-site-quotation" aria-labelledby="request-a-site-quotation-heading">
        <h2 id="request-a-site-quotation-heading" className={HEADING}>
          Request a Site Quotation
        </h2>
        <p className="text-muted-foreground">{QUOTE}</p>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Rooftop Cafe Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>
    </div>
  </div>
);

/** The owner's copy, for tests. */
export const ROOFTOP_CAFE_SPEC_NOTE = SPEC_NOTE;
export const ROOFTOP_CAFE_LAYOUT = LAYOUT;
export const ROOFTOP_CAFE_LAYOUT_NOTE = LAYOUT_NOTE;
export const ROOFTOP_CAFE_COUNTER = COUNTER;
export const ROOFTOP_CAFE_KITCHEN = KITCHEN;
export const ROOFTOP_CAFE_KITCHEN_NOTE = KITCHEN_NOTE;
export const ROOFTOP_CAFE_SEATING = SEATING;
export const ROOFTOP_CAFE_PACKAGE = PACKAGE;
export const ROOFTOP_CAFE_NOT_INCLUDED = NOT_INCLUDED;
export const ROOFTOP_CAFE_INSTALLATION = INSTALLATION;
export const ROOFTOP_CAFE_PRICE_AND_TRANSPORT = PRICE_AND_TRANSPORT;
export const ROOFTOP_CAFE_APPLICATIONS = APPLICATIONS;
export const ROOFTOP_CAFE_STEPS = STEPS;
export const ROOFTOP_CAFE_FAQS = FAQS;
export const ROOFTOP_CAFE_QUOTE = QUOTE;
