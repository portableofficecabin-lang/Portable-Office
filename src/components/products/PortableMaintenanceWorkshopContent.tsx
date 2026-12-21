import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { getProductById, getProductDetailPath } from "@/data/products";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Maintenance Workshop, 40 × 12 ft, Double Doors (id 69, POC-PMW-4012): the owner's page copy,
 * 2026-12-19, below the gallery.
 *
 * The introduction's first two paragraphs are the product description (beside the gallery), the key
 * features are the page's Key Features list there, the base price is also in the price box there
 * (quoteOnlyPackagePrices.ts), and every row of the technical specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: the introduction's third paragraph,
 * "Workshop layout – 480 sq ft" with its note, "Optional customisation", "Price and inclusions" with the
 * "Request a Quote" button, "Applications", "Manufacturing and delivery process", the seven FAQs and the
 * link the copy asks for to the Tool Crib & Issue Counter Container (id 54).
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy named a 10 ft-wide roller shutter (and the shutter
 * bay), a mesh-enclosed spare parts store, high-level windows and steel-top benches. The pictures show
 * wide hinged double steel doors with a chequer-plate ramp, open shelving with bins, two sliding windows
 * with security grilles and hardwood-top benches on steel frames; the owner chose "Match pictures: double
 * doors" and "Match the pictures". So the layout's first section is the double-door equipment bay, the
 * parts store is an open-shelved bay, the inclusions name the doors and ramp, the quality inspection
 * checks the door operation, the vehicle FAQ offers the roller shutter as an option, and the roller
 * shutter and a mesh enclosure for the parts bay are listed under "Optional customisation". The copy's
 * other fittings (runway beam, supervisor's area, welding corner, exhaust fans, compressed air) stay as
 * written, although the pictures do not show them.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the workshop is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's internal price comparison, registration table, image list, keyword and
 * cannibalisation notes and publication instructions are instructions, not page copy.
 * src/data/portableMaintenanceWorkshop.test.ts guards it.
 */
const ID = "69";
const SKU = "POC-PMW-4012";
const SLUG = "portable-maintenance-workshop";

/** The introduction's third paragraph (the first two are the product description). Matched to the pictures. */
const INTRO =
  "The workshop includes a spare parts bay with heavy-duty open shelving, a supervisor’s workstation, industrial flooring, electrical provisions, compressed air pipework and a designated welding area, subject to the approved technical design.";

/** "Workshop layout – 480 sq ft": the copy's table, row for row, matched to the pictures. */
const LAYOUT: readonly { section: string; size: string; facilities: string }[] = [
  {
    section: "Double-door equipment bay",
    size: "Approx. 12 × 12 ft",
    facilities: "Equipment servicing space, anchor plate and lifting beam provision",
  },
  {
    section: "Workbench area",
    size: "Approx. 20 ft along the wall",
    facilities: "Two 8 ft benches, vices, drawers, shelves and shadow boards",
  },
  { section: "Spare parts bay", size: "Approx. 8 × 12 ft", facilities: "Heavy-duty open shelving and component bins" },
  {
    section: "Supervisor’s area",
    size: "Approx. 6 × 12 ft",
    facilities: "Desk, chair, manuals shelf, job-card board and PC bracket",
  },
  {
    section: "Welding corner",
    size: "Within the equipment bay",
    facilities: "Steel-faced wall, curtain rail, cylinder bracket and power provision",
  },
  {
    section: "Access and ventilation",
    size: "As per approved layout",
    facilities: "Personnel door, two sliding windows with security grilles and two exhaust fans",
  },
];
const LAYOUT_NOTE = "Final internal dimensions and circulation areas will be confirmed in the approved layout.";

/** "Optional customisation": the lead and the options, matched to the pictures (shutter and mesh enclosure are options). */
const OPTIONAL_LEAD = "The following options can be quoted separately according to customer requirements:";
const OPTIONAL: readonly string[] = [
  "10 ft-wide galvanised roller shutter in place of the double doors, manually or electrically operated",
  "Upgraded 2-ton lifting beam, subject to engineering",
  "Industrial air compressor",
  "Bench grinder",
  "Drill press",
  "Chain block",
  "Oil interceptor for floor drainage",
  "Split AC for the supervisor’s area",
  "Additional workbenches and storage racks",
  "Mesh enclosure for the spare parts bay",
  "Custom electrical power distribution",
  "Larger 40 × 14 ft workshop configuration",
];

/** "Price and inclusions": what the base configuration includes, matched to the pictures. */
const INCLUDED: readonly string[] = [
  "Complete prefabricated workshop structure",
  "Wide double steel doors with a chequer-plate access ramp",
  "Chequered steel flooring",
  "Runway beam",
  "Two fitted workbenches",
  "Spare parts bay with open shelving",
  "Supervisor’s furniture",
  "Compressed air pipework",
  "Electrical wiring, lighting and ventilation",
];

/** "Applications", in the copy's order. */
const APPLICATIONS_LEAD = "The Portable Maintenance Workshop is suitable for:";
const APPLICATIONS: readonly string[] = [
  "Construction and infrastructure projects",
  "Manufacturing and industrial facilities",
  "Mining and quarry operations",
  "Crusher plants",
  "Logistics parks and warehouses",
  "Bus depots and fleet maintenance facilities",
  "Solar power projects",
  "Wind energy projects",
  "Mechanical maintenance contractors",
  "Industrial equipment servicing companies",
];

/** "Manufacturing and delivery process": each step's lead (bold in the copy), then its text. */
const STEPS: readonly { lead: string; text: string }[] = [
  {
    lead: "Requirement discussion",
    text: "Confirm machinery dimensions, equipment weights, servicing requirements and access requirements.",
  },
  {
    lead: "Layout approval",
    text: "Prepare the workshop layout, equipment positions, electrical schedule and structural design.",
  },
  {
    lead: "Manufacturing",
    text: "Fabricate the structure and complete the approved interior fittings. Estimated manufacturing period is 5–6 weeks, subject to scope.",
  },
  {
    lead: "Quality inspection",
    text: "Inspect the structure, electrical installation, door operation and specified fittings before dispatch.",
  },
  { lead: "Transportation", text: "Confirm route feasibility, trailer requirements and transport charges." },
  {
    lead: "Installation",
    text: "Position the workshop on the prepared foundation and complete utility connections and commissioning.",
  },
];

/** The owner's FAQs, in order. The first is matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can a vehicle enter the workshop?",
    a: "The standard configuration has wide hinged double steel doors with a chequer-plate ramp for bringing suitable machinery and components inside. For small vehicles, a 10 ft-wide roller shutter can be fitted in place of the doors as an option; entry remains subject to the vehicle’s dimensions, weight and required clearances. A larger 40 × 14 ft version with a 12 ft shutter can also be discussed.",
  },
  {
    q: "What is the floor load capacity?",
    a: "The proposed standard floor loading is 500 kg/m² uniformly distributed. Concentrated machine loads, wheel loads and loads from material-handling equipment require separate structural verification.",
  },
  {
    q: "Can the lifting beam capacity be increased?",
    a: "A 2-ton lifting beam can be considered as an optional engineered upgrade. The final lifting capacity must be supported by structural design and load testing.",
  },
  {
    q: "Can welding be carried out inside the workshop?",
    a: "A designated welding area can be provided. Welding operations are subject to an approved fire-safe construction and ventilation design, suitable extraction and the customer’s hot-work permit procedures.",
  },
  {
    q: "Are machinery and tools included?",
    a: "The standard configuration includes the specified workbenches, vices and storage fittings. Machine tools, compressors and chain blocks are optional equipment.",
  },
  {
    q: "Can the workshop be relocated?",
    a: "Yes. The workshop is designed for relocation, subject to its approved lifting arrangements, transport requirements and securing or removal of equipment before movement.",
  },
  {
    q: "Is transportation included in the price?",
    a: "No. Transportation is confirmed separately with the transporter according to cabin dimensions, delivery location and route feasibility.",
  },
];

/** The listing the copy asks this page to link to, for customers who need a smaller, dedicated tool storage solution. */
const TOOL_STORAGE_ID = "54";

/** A listing's name as body copy says it: without a trailing size ("…, 20 × 8 ft" → "…"). */
const proseName = (name: string) => name.replace(/(?:,|\s[–—])\s*\d[\s\S]*$/, "");

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";
const LIST = "list-disc space-y-2 pl-5 text-muted-foreground";

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className={LIST}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export const PortableMaintenanceWorkshopContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  const toolStorage = getProductById(TOOL_STORAGE_ID);
  return (
    <div className="space-y-16">
      <section aria-label="About the Portable Maintenance Workshop" className="text-muted-foreground">
        <p>{INTRO}</p>
      </section>

      <section id="workshop-layout" aria-labelledby="workshop-layout-heading">
        <h2 id="workshop-layout-heading" className={HEADING}>
          Workshop layout – 480 sq ft
        </h2>
        {/* The copy's three-column table, as one card per section: the facilities text is long, and three
            columns would be too narrow on a 320 px phone. */}
        <ul className="grid gap-4 sm:grid-cols-2" data-workshop-layout={SKU}>
          {LAYOUT.map((row) => (
            <li key={row.section} className="bg-card rounded-xl shadow-card border border-border p-5">
              <h3 className="font-semibold text-foreground">{row.section}</h3>
              <dl className="mt-2 space-y-1 text-muted-foreground">
                <div>
                  <dt className="inline font-medium text-foreground">Proposed size: </dt>
                  <dd className="inline">{row.size}</dd>
                </div>
                <div>
                  <dt className="inline font-medium text-foreground">Facilities: </dt>
                  <dd className="inline">{row.facilities}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm italic text-muted-foreground">{LAYOUT_NOTE}</p>
      </section>

      <section id="optional-customisation" aria-labelledby="optional-customisation-heading">
        <h2 id="optional-customisation-heading" className={HEADING}>
          Optional customisation
        </h2>
        <p className="mb-4 text-muted-foreground">{OPTIONAL_LEAD}</p>
        <BulletList items={OPTIONAL} />
      </section>

      <section id="price-and-inclusions" aria-labelledby="price-and-inclusions-heading">
        <h2 id="price-and-inclusions-heading" className={HEADING}>
          Price and inclusions
        </h2>
        <p className="text-lg text-muted-foreground" data-listed-price-line={SKU}>
          {price ? (
            <>
              <strong className="font-display text-2xl sm:text-3xl font-bold text-foreground" data-listed-price={SKU}>
                {packagePriceInclGst(price)}
              </strong>{" "}
              including {GST_PERCENT_LABEL} GST
            </>
          ) : (
            "Price on quotation"
          )}
        </p>
        <h3 className={`mt-8 ${SUBHEADING}`}>Included in the base configuration</h3>
        <BulletList items={INCLUDED} />
        {price && (
          <div className="mt-6 space-y-4 text-muted-foreground">
            <p>{price.covers}</p>
            <p>{price.quotedSeparately}</p>
          </div>
        )}
        <Link
          href="/contact"
          aria-label="Request a Quote for the Portable Maintenance Workshop"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="applications" aria-labelledby="applications-heading">
        <h2 id="applications-heading" className={HEADING}>
          Applications
        </h2>
        <p className="mb-4 text-muted-foreground">{APPLICATIONS_LEAD}</p>
        <ul className="grid gap-x-8 gap-y-2 pl-5 text-muted-foreground list-disc sm:grid-cols-2">
          {APPLICATIONS.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </section>

      <section id="manufacturing-and-delivery" aria-labelledby="manufacturing-and-delivery-heading">
        <h2 id="manufacturing-and-delivery-heading" className={HEADING}>
          Manufacturing and delivery process
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {STEPS.map((step) => (
            <li key={step.lead}>
              <strong className={STRONG}>{step.lead}:</strong> {step.text}
            </li>
          ))}
        </ol>
      </section>

      <section id="maintenance-workshop-faq" aria-labelledby="maintenance-workshop-faq-heading">
        <h2 id="maintenance-workshop-faq-heading" className={HEADING}>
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
        {toolStorage && (
          <p className="mt-8 text-muted-foreground" data-related-units>
            For smaller, dedicated tool storage, see the{" "}
            <Link href={getProductDetailPath(toolStorage)} className="font-semibold text-accent hover:underline">
              {proseName(toolStorage.name)}
            </Link>
            .
          </p>
        )}
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const MAINTENANCE_WORKSHOP_INTRO = INTRO;
export const MAINTENANCE_WORKSHOP_LAYOUT = LAYOUT;
export const MAINTENANCE_WORKSHOP_LAYOUT_NOTE = LAYOUT_NOTE;
export const MAINTENANCE_WORKSHOP_OPTIONAL = OPTIONAL;
export const MAINTENANCE_WORKSHOP_INCLUDED = INCLUDED;
export const MAINTENANCE_WORKSHOP_APPLICATIONS = APPLICATIONS;
export const MAINTENANCE_WORKSHOP_STEPS = STEPS;
export const MAINTENANCE_WORKSHOP_FAQS = FAQS;
export const MAINTENANCE_WORKSHOP_TOOL_STORAGE_ID = TOOL_STORAGE_ID;
export const MAINTENANCE_WORKSHOP_PROSE_NAME = proseName;
