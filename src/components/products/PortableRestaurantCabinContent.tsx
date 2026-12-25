import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/**
 * Portable Restaurant Cabin – 40 × 12 ft (id 78, POC-PRC-4012): the owner's page copy, 2026-12-24, below the
 * gallery.
 *
 * The introduction is the product description (beside the gallery), the Key Features are the page's Key
 * Features list there, the ex-works price with what it covers and what is quoted separately is in the price
 * box there (the copy's "Price" line and "Pricing" section, quoteOnlyPackagePrices.ts), and every row of the
 * "Technical Specifications" table is in the page's Specifications table (products.ts), which the page
 * template renders above this component. This component holds the rest of the owner's copy, word for word
 * and in the owner's order: "Proposed Interior Layout" with its note, "Standard Package Includes" (dining
 * area, kitchen area, additional facilities), "Items Not Included", "Optional Customisation",
 * "Applications", "Manufacturing and Delivery", "Ordering Process", the ten FAQs and "Request a Quote" with
 * its button.
 *
 * THE COPY AS WRITTEN (owner, 2026-12-24: "Copy + one note"): the layout seats 24 at six tables beside a
 * 12 × 12 ft kitchen, although the dining view shows more tables and no kitchen; the gallery note says what
 * the standard package includes.
 *
 * INCLUDED OR ONLY PICTURED (owner, 2026-12-24, when confirming the price: "Clearly distinguish included
 * fittings from furniture, appliances and equipment shown for illustration"): one sentence opens "Standard
 * Package Includes" and says that only the listed fittings and furniture are included, and that the other
 * furniture, appliances and equipment in the pictures are not. The owner approved its wording (PR #555).
 * The gallery note stays as approved.
 *
 * NO PROMISED TIME (owner, PR #555): the copy's proposed manufacturing time is replaced by the owner's
 * sentence that the written quotation confirms the manufacturing and dispatch schedules.
 *
 * ENQUIRY-ONLY: nothing here shows or charges a price, and nothing makes the cabin purchasable.
 * src/data/portableRestaurantCabin.test.ts guards it.
 */
const SLUG = "portable-restaurant-cabin";

/** "Proposed Interior Layout": each section and its size or configuration, as written. */
const LAYOUT: readonly { section: string; size: string }[] = [
  { section: "Total cabin", size: "40 × 12 ft" },
  { section: "Dining room", size: "24 × 12 ft" },
  { section: "Kitchen", size: "12 × 12 ft" },
  { section: "Entrance and circulation", size: "Remaining 4 ft length" },
  { section: "Seating", size: "Six tables with four chairs each" },
  { section: "Total seating capacity", size: "24 persons" },
  { section: "Storage cupboard", size: "4 × 4 ft within kitchen" },
  { section: "Kitchen service pass", size: "4 ft counter" },
  { section: "Exhaust hood", size: "8 ft stainless steel hood" },
  { section: "Preparation counters", size: "Two 8 ft counters" },
  { section: "Washing area", size: "Two deep sinks and wash bay" },
  { section: "Hand-wash station", size: "Basin with mirror" },
];

const LAYOUT_NOTE = "Final room dimensions and seating arrangements are subject to the approved floor plan.";

/** "Standard Package Includes", in the copy's three groups, as written. */
const PACKAGE: readonly { heading: string; items: readonly string[] }[] = [
  {
    heading: "Dining Area",
    items: [
      "Six dining tables",
      "24 dining chairs",
      "Insulated interior walls and ceiling",
      "Wooden-finish anti-skid vinyl flooring",
      "Panoramic glass windows",
      "Double glass entrance doors",
      "Interior lighting",
      "Electrical power points",
      "Air-conditioning provisions",
    ],
  },
  {
    heading: "Kitchen Area",
    items: [
      "Dedicated kitchen partition",
      "Stainless steel exhaust hood",
      "Exhaust duct provision",
      "Commercial stove platform",
      "Two food preparation counters",
      "Two deep washing sinks",
      "Wash bay with drainboard",
      "Storage cupboard with shelving",
      "Stainless steel wall lining",
      "Anti-skid tile flooring",
      "Floor drainage trap",
      "Grease trap chamber",
      "Water supply and drainage provisions",
    ],
  },
  {
    heading: "Additional Facilities",
    items: [
      "Customer hand-wash basin",
      "Mirror and hand-wash accessories provision",
      "Food service pass with counter and shelf",
      "Entrance canopy",
      "Front signage mounting area",
      "Fire extinguisher mounting brackets",
    ],
  },
];

/**
 * What the price includes, set apart from what the pictures only show: the dining view has about twelve
 * tables, wall-mounted split AC units and items on the tables, and the package lists six tables and 24
 * chairs, AC provisions only, and no crockery or cutlery.
 */
const PACKAGE_SCOPE =
  "The standard package includes only the fittings and furniture listed below. Other furniture, appliances and equipment seen in the pictures, such as the additional tables and chairs, the split AC units and the tabletop items, are shown for illustration and are not included.";

/** "Items Not Included", as written. */
const NOT_INCLUDED: readonly string[] = [
  "Commercial gas stove and cooking appliances",
  "Gas cylinders and external gas supply system",
  "Refrigerator and freezer",
  "Air-conditioning units",
  "Crockery and cutlery",
  "Fire extinguishers",
  "Custom signage lettering",
  "External civil foundation work",
  "External utility connections",
  "Transportation, unloading and positioning",
  "Guest toilet, unless separately ordered",
];

/** "Optional Customisation", as written. */
const OPTIONAL: readonly string[] = [
  "Additional dining furniture",
  "Separate billing counter",
  "Guest toilet",
  "Additional kitchen equipment provisions",
  "Customised stainless steel preparation counters",
  "Additional ventilation and exhaust equipment",
  "Sun-control glass film",
  "Customised exterior colours",
  "Extended outdoor seating canopy",
  "Customer-specific branding and signage",
];

const APPLICATIONS_LEAD = "Our portable restaurant cabins are suitable for:";

/** "Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Highway restaurants and dhabas",
  "Family restaurants",
  "Roadside food outlets",
  "Resorts and farm stays",
  "Campsites and tourism properties",
  "Commercial and industrial parks",
  "Corporate dining facilities",
  "Food franchise outlets",
  "Catering businesses",
  "Factory premises",
  "Cloud-kitchen businesses with dine-in requirements",
];

/**
 * "Manufacturing and Delivery". The first sentence is the owner's replacement (PR #555, when approving the
 * page) for the copy's proposed manufacturing time: no time is promised, and the written quotation confirms
 * the manufacturing and dispatch schedule. The second is as written.
 */
const MANUFACTURING: readonly string[] = [
  "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
  "Transportation arrangements depend on the delivery location, site accessibility, trailer requirements and applicable route restrictions.",
];

/** "Ordering Process", as written. */
const STEPS: readonly string[] = [
  "Submit your requirements, delivery PIN code and site photographs.",
  "Confirm the internal layout and technical specifications.",
  "Receive the final quotation with transportation details.",
  "Approve the drawings and release the advance payment.",
  "Manufacturing begins according to the approved configuration.",
  "Prepare the foundation and external utility connections.",
  "Arrange transportation, unloading and positioning.",
  "Complete the applicable service connections and handover.",
];

/** The owner's ten FAQs, in order and word for word. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How many customers can this restaurant accommodate?",
    a: "The proposed standard configuration accommodates up to 24 seated customers using six dining tables with four chairs each, subject to the final approved layout.",
  },
  {
    q: "Is the kitchen included?",
    a: "Yes. The standard configuration includes a dedicated kitchen area with preparation counters, stove platform, sinks, washing area and stainless steel exhaust hood.",
  },
  {
    q: "Are commercial cooking appliances included?",
    a: "No. Commercial stoves, refrigerators, freezers and other cooking appliances are excluded from the standard package.",
  },
  {
    q: "Can I add a customer toilet?",
    a: "Yes. A guest toilet can be incorporated through a revised layout or supplied as a separate portable toilet cabin at an additional price.",
  },
  {
    q: "Can I customise the restaurant?",
    a: "Yes. The kitchen configuration, seating arrangement, exterior finishes, window positions and signage can be customised before production.",
  },
  {
    q: "Can I use a tandoor or commercial cooking range?",
    a: "Additional requirements can be accommodated subject to assessment of heat protection, ventilation, fuel supply and applicable fire safety requirements.",
  },
  {
    q: "Does the restaurant comply with food-business requirements?",
    a: "The proposed design includes washable kitchen surfaces, washing facilities, a grease trap and ventilation provisions. Final compliance and applicable food-business licences must be confirmed for the selected location and operating requirements.",
  },
  {
    q: "Is air conditioning included?",
    a: "The cabin includes provisions for two split air-conditioning units. The AC units themselves are not included.",
  },
  {
    q: "Can the restaurant cabin be relocated?",
    a: "Yes. It is designed as a portable structure that can be relocated after disconnecting utilities and arranging suitable lifting and transportation.",
  },
  {
    q: "Can I add outdoor seating?",
    a: "Yes. Additional outdoor seating and extended canopy arrangements can be quoted separately.",
  },
];

/** "Request a Quote", as written. */
const QUOTE: readonly string[] = [
  "Contact Portable Office Cabin for your customised 40 × 12 ft Portable Restaurant Cabin, including technical specifications, layout drawings, transportation charges and delivery arrangements.",
  "Manufactured according to your approved project requirements.",
];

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

export const PortableRestaurantCabinContent = () => (
  <div className="space-y-16">
    <section id="interior-layout" aria-labelledby="interior-layout-heading">
      <h2 id="interior-layout-heading" className={HEADING}>
        Proposed Interior Layout
      </h2>
      {/* On phones each row stacks as section, then its size or configuration, so nothing scrolls sideways. */}
      <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">The Portable Restaurant Cabin’s proposed interior layout: each section and its size or configuration</caption>
          <thead className="hidden sm:table-header-group">
            <tr className="border-b border-border">
              <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Section</th>
              <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Size / Configuration</th>
            </tr>
          </thead>
          <tbody>
            {LAYOUT.map((row) => (
              <tr key={row.section} data-layout-row={row.section} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                  {row.section}
                </th>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                  <span className="sm:hidden">Size / Configuration: </span>
                  {row.size}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-sm italic text-muted-foreground">{LAYOUT_NOTE}</p>
    </section>

    <section id="standard-package" aria-labelledby="standard-package-heading">
      <h2 id="standard-package-heading" className={HEADING}>
        Standard Package Includes
      </h2>
      <p data-package-scope className="mb-6 text-muted-foreground">
        {PACKAGE_SCOPE}
      </p>
      <div className="grid gap-8 md:grid-cols-3">
        {PACKAGE.map((group) => (
          <div key={group.heading}>
            <h3 className={SUBHEADING}>{group.heading}</h3>
            <BulletList items={group.items} />
          </div>
        ))}
      </div>
    </section>

    <section id="items-not-included" aria-labelledby="items-not-included-heading">
      <h2 id="items-not-included-heading" className={HEADING}>
        Items Not Included
      </h2>
      <BulletList items={NOT_INCLUDED} />
    </section>

    <section id="optional-customisation" aria-labelledby="optional-customisation-heading">
      <h2 id="optional-customisation-heading" className={HEADING}>
        Optional Customisation
      </h2>
      <BulletList items={OPTIONAL} />
    </section>

    <section id="applications" aria-labelledby="applications-heading">
      <h2 id="applications-heading" className={HEADING}>
        Applications
      </h2>
      <p className="mb-4 text-muted-foreground">{APPLICATIONS_LEAD}</p>
      <BulletList items={APPLICATIONS} />
    </section>

    <section id="manufacturing-and-delivery" aria-labelledby="manufacturing-and-delivery-heading">
      <h2 id="manufacturing-and-delivery-heading" className={HEADING}>
        Manufacturing and Delivery
      </h2>
      <div className="space-y-4 text-muted-foreground">
        {MANUFACTURING.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </section>

    <section id="ordering-process" aria-labelledby="ordering-process-heading">
      <h2 id="ordering-process-heading" className={HEADING}>
        Ordering Process
      </h2>
      <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>

    <section id="restaurant-cabin-faq" aria-labelledby="restaurant-cabin-faq-heading">
      <h2 id="restaurant-cabin-faq-heading" className={HEADING}>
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

    <section id="request-a-quote" aria-labelledby="request-a-quote-heading">
      <h2 id="request-a-quote-heading" className={HEADING}>
        Request a Quote
      </h2>
      <div className="space-y-4 text-muted-foreground">
        {QUOTE.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <Link
        href="/contact"
        aria-label="Request a Quote for the Portable Restaurant Cabin"
        data-site-quote={SLUG}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
      >
        Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </section>
  </div>
);

/** The owner's copy, for tests. */
export const RESTAURANT_CABIN_LAYOUT = LAYOUT;
export const RESTAURANT_CABIN_LAYOUT_NOTE = LAYOUT_NOTE;
export const RESTAURANT_CABIN_PACKAGE = PACKAGE;
export const RESTAURANT_CABIN_PACKAGE_SCOPE = PACKAGE_SCOPE;
export const RESTAURANT_CABIN_NOT_INCLUDED = NOT_INCLUDED;
export const RESTAURANT_CABIN_OPTIONAL = OPTIONAL;
export const RESTAURANT_CABIN_APPLICATIONS = APPLICATIONS;
export const RESTAURANT_CABIN_MANUFACTURING = MANUFACTURING;
export const RESTAURANT_CABIN_STEPS = STEPS;
export const RESTAURANT_CABIN_FAQS = FAQS;
export const RESTAURANT_CABIN_QUOTE = QUOTE;
