import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { getProductById, getProductDetailPath, type Product } from "@/data/products";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store (id 62, POC-PLR-2010): the owner's page copy,
 * 2026-12-18, below the gallery.
 *
 * The introduction's first paragraph is the product description (beside the gallery), the base price is
 * also in the price box there (quoteOnlyPackagePrices.ts), and every row of the technical specification
 * table is in the page's Specifications table (products.ts), which the page template renders above this
 * component. This component holds the rest of the owner's copy, in the owner's order: the introduction's
 * other two paragraphs, "Interior layout – 200 sq ft" (the layout strip, its note and the area table, then
 * the three areas), "Designed for wet-area operations" (with the specification table's closing note),
 * "Price and inclusions" with the "Request a Site Quote" button, "Suitable applications", "Manufacturing,
 * delivery and installation" and the six FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-18). The copy specified a separate, enclosed 5 × 10 ft linen
 * room with its own door; the pictures show open steel shelving beside the folding table and one entrance
 * door, and the owner chose "Match the pictures". So the third area is the "Linen shelving area", open to
 * the folding area: its "enclosed" and "Separate access door" lines are gone, the introduction says
 * "dedicated linen shelving" (the copy's own category-table words) instead of "a separate linen storage
 * area", the included list says "Linen shelving area and racks", and the linen FAQ asks about the storage
 * area and offers the enclosed room as an option. The copy's price-section note about machines in the
 * pictures is replaced by the gallery note the owner chose (productGalleryNotes), so it is said once.
 * Final corrections (owner, 2026-12-18): the open shelving stays the standard configuration, and the
 * enclosed linen room is listed under "Optional accessories and customisations" (the copy's heading,
 * extended) as well as in that FAQ. The door ("Wide steel door") and window count ("2 nos.") stay as the
 * copy wrote them: the owner confirmed both.
 *
 * The copy's development notes ask for links to the Prefab Workers' Camp Package (id 50, still named
 * "Compact Workforce Site" on main), the Farm Stay Cottage (id 59) and the Resort Reception Cabin (id 61).
 * 59 and 61 are built on their own branches, so each link appears only while its listing is in the
 * catalogue, under the listing's current name without a trailing size.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's pricing comparison, image list, keyword and cannibalisation tables and
 * development instructions are instructions, not page copy. src/data/prefabLaundryRoomCabin.test.ts
 * guards it.
 */
const ID = "62";
const SKU = "POC-PLR-2010";
const SLUG = "prefab-laundry-room-cabin";

/** The introduction's second and third paragraphs (the first is the product description). */
const INTRO: readonly string[] = [
  "Designed for resorts, hospitality properties and workforce accommodation facilities, the cabin combines washer connections, a dryer provision, a utility sink, a folding counter and dedicated linen shelving.",
  "The unit is manufactured with insulated wall panels, moisture-resistant flooring, plumbing connections, electrical provisions and ventilation systems, ready for connection to site utilities.",
];

/** The three areas along the 20 ft length, in order: the strip's label, the table's name, size and floor area. */
const AREAS: readonly { strip: string; name: string; size: string; floorArea: string; lengthFt: number }[] = [
  { strip: "Wet area", name: "Wet laundry area", size: "8 × 10 ft", floorArea: "80 sq ft", lengthFt: 8 },
  { strip: "Folding area", name: "Folding and ironing area", size: "7 × 10 ft", floorArea: "70 sq ft", lengthFt: 7 },
  { strip: "Linen shelving", name: "Linen shelving area", size: "5 × 10 ft", floorArea: "50 sq ft", lengthFt: 5 },
];
const AREA_TOTAL = { size: "20 × 10 ft", floorArea: "200 sq ft" } as const;
const LAYOUT_NOTE = "Proposed conceptual layout. Final dimensions and machine clearances are subject to drawing approval.";

/** The three areas' lists, in order. */
const WET_AREA: readonly string[] = [
  "Two washing machine bays.",
  "Hot and cold water connections.",
  "Individual water isolation valves.",
  "Washing machine drainage connections.",
  "One dryer bay with external vent sleeve.",
  "Deep utility washing sink.",
  "Floor drainage provision.",
  "Wide steel entrance door for equipment movement.",
];
const FOLDING_AREA: readonly string[] = [
  "6 ft laminate folding counter.",
  "Counter height of approximately 36 inches.",
  "Electrical ironing point.",
  "Shelf for ironing equipment.",
  "Hanging rail for pressed clothes and uniforms.",
  "Adequate lighting and ventilation.",
];
/** Matched to the pictures (owner, 2026-12-18): open shelving, no enclosure and no separate door. */
const LINEN_AREA: readonly string[] = [
  "Dedicated 5 × 10 ft linen shelving area, open to the folding area.",
  "Four-tier slatted shelving on both walls.",
  "Storage for clean bedsheets, towels, uniforms and other linen.",
];

/** "Designed for wet-area operations": the lead sentence, the list, and the specification table's closing note. */
const WET_OPERATIONS_LEAD =
  "The laundry cabin includes provisions specifically intended for regular washing operations and moisture exposure.";
const WET_OPERATIONS: readonly string[] = [
  "Welded steel floor tray with seamless anti-slip vinyl flooring.",
  "Flooring with 4-inch coved edges.",
  "Floor slope towards the drainage point.",
  "Washable PVC wall lining up to 4 ft in the wet area.",
  "CPVC water supply piping.",
  "Individual isolation valves for washing machines.",
  "75 mm PVC common drainage outlet.",
  "Dedicated machine electrical circuits with RCD protection.",
  "Electrical and plumbing provisions for a 25-litre geyser.",
  "Two exhaust fans for moisture and heat removal.",
];
const SPEC_NOTE =
  "Final electrical and plumbing specifications should be confirmed against the selected machine models and site requirements.";

/** "Price and inclusions": the three lists, in order. */
const INCLUDED: readonly string[] = [
  "Complete 20 × 10 ft prefabricated cabin.",
  "MS structural framework.",
  "Insulated wall and roof panels.",
  "Moisture-resistant flooring.",
  "Doors and windows.",
  "Washer and dryer connections.",
  "Utility sink.",
  "Internal water supply and drainage provisions.",
  "Electrical wiring and distribution board.",
  "Lighting and exhaust fans.",
  "Laminate folding counter.",
  "Ironing and hanging provisions.",
  "Linen shelving area and racks.",
];
const OPTIONAL: readonly string[] = [
  "Washing machines and dryer.",
  "Additional washing machine bay.",
  "Stainless steel folding counter.",
  "Split air conditioner.",
  "Geyser.",
  "Additional storage racks.",
  "Commercial laundry equipment connections.",
  "Enclosed linen room with its own door, in place of the open shelving area.",
];
const QUOTED_SEPARATELY: readonly string[] = [
  "Transportation.",
  "Crane hire and placement.",
  "Civil foundation.",
  "External water supply connection.",
  "External drainage connection.",
  "External electrical connection.",
];

/** "Suitable applications", in order. */
const APPLICATIONS: readonly { title: string; text: string }[] = [
  { title: "Resorts and hospitality properties", text: "Washing, folding and storing guest linen and towels." },
  { title: "Hostels and PG accommodation", text: "Centralised laundry facilities for residents." },
  { title: "Workforce accommodation sites", text: "Washing uniforms, bedding and staff clothing." },
  {
    title: "Healthcare facilities",
    text: "Customised laundry facilities, subject to applicable hygiene and infection-control requirements.",
  },
];

/** "Manufacturing, delivery and installation": each step's lead (bold in the copy), then its text. */
const STEPS: readonly { lead: string; text: string }[] = [
  {
    lead: "Requirement confirmation",
    text: "Confirm the number of users, laundry equipment, washing capacity and hot-water availability.",
  },
  {
    lead: "Layout approval",
    text: "Finalise the machine positions, folding counter, storage layout and utility connection points.",
  },
  {
    lead: "Factory manufacturing",
    text: "Manufacture and complete the cabin fit-out at our Bengaluru facility, typically within 3–4 weeks.",
  },
  {
    lead: "Transportation and placement",
    text: "Transport the completed cabin to the customer location and position it using suitable lifting equipment.",
  },
  {
    lead: "Utility connections",
    text: "Connect the cabin to the site’s water, drainage and electrical systems. Installation time depends on site readiness.",
  },
];

/** The owner's FAQs, in order. The fifth is matched to the pictures (owner, 2026-12-18). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How many beds can one laundry cabin serve?",
    a: "The laundry capacity depends on machine load capacity, cycle duration, operating hours and the amount of linen generated. The two-washer configuration can be customised according to the number of beds served.",
  },
  {
    q: "Are washing machines and dryers included in the price?",
    a: "No. The standard price includes machine connection provisions. Washing machines and dryers can be supplied and installed at an additional cost.",
  },
  {
    q: "Can commercial washing machines be installed?",
    a: "Yes. Plumbing connections, electrical circuits, structural support and equipment clearances can be customised to suit the selected commercial machine models.",
  },
  {
    q: "Where does the wastewater go?",
    a: "The cabin has a common drainage outlet that connects to the customer’s approved wastewater drainage or treatment system.",
  },
  {
    q: "Can the linen storage area be enlarged?",
    a: "Yes. The internal layout can be modified to increase linen storage capacity, or the shelving area can be enclosed as a separate linen room. An additional dedicated linen cabin can also be supplied.",
  },
  {
    q: "Does the cabin require a foundation?",
    a: "Yes. Suitable concrete plinth blocks or a concrete base are required. We provide the foundation drawing based on the final cabin configuration and site conditions.",
  },
];

/** The listings the copy asks this page to link to, in the copy's order: Workers' Camp Package, Farm Stay Cottage, Resort Reception Cabin. */
const RELATED_IDS = ["50", "59", "61"] as const;

/** A listing's name as body copy says it: without a trailing size ("Resort Reception Cabin, 20 × 10 ft, …" → "Resort Reception Cabin"). */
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

export const PrefabLaundryRoomCabinContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  const related = RELATED_IDS.map((id) => getProductById(id)).filter((p): p is Product => p !== undefined);
  return (
    <div className="space-y-16">
      <section aria-label="About the Prefab Laundry Room Cabin" className="space-y-4 text-muted-foreground">
        {INTRO.map((para) => (
          <p key={para}>{para}</p>
        ))}
      </section>

      <section id="interior-layout" aria-labelledby="interior-layout-heading">
        <h2 id="interior-layout-heading" className={HEADING}>
          Interior layout – 200 sq ft
        </h2>
        {/* The three areas along the cabin's 20 ft length, drawn to scale (8 : 7 : 5). The table below says the same in text. */}
        <div aria-hidden="true" className="flex h-24 overflow-hidden rounded-xl border-2 border-foreground/70 bg-card" data-layout-strip={SKU}>
          {AREAS.map((area, i) => (
            <div
              key={area.name}
              style={{ flexGrow: area.lengthFt, flexBasis: 0 }}
              className={`flex min-w-0 items-center justify-center px-1 text-center text-xs font-semibold leading-tight text-foreground sm:text-sm ${
                i > 0 ? "border-l border-dashed border-foreground/50" : ""
              } ${i === 0 ? "bg-accent/10" : i === 2 ? "bg-muted" : ""}`}
            >
              {area.strip}
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm italic text-muted-foreground">{LAYOUT_NOTE}</p>
        <div className="mt-6 bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Prefab Laundry Room Cabin’s three areas: approximate size and floor area</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-3 font-semibold text-foreground">Section</th>
                <th scope="col" className="py-3 px-3 font-semibold text-foreground">Approximate size</th>
                <th scope="col" className="py-3 pl-3 text-right font-semibold text-foreground">Floor area</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area.name} className="border-b border-border">
                  <th scope="row" className="py-3 pr-3 font-normal text-muted-foreground">{area.name}</th>
                  <td className="py-3 px-3 text-muted-foreground whitespace-nowrap">{area.size}</td>
                  <td className="py-3 pl-3 text-right text-muted-foreground whitespace-nowrap">{area.floorArea}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className={`py-3 pr-3 ${STRONG}`}>Total</th>
                <td className={`py-3 px-3 whitespace-nowrap ${STRONG}`}>{AREA_TOTAL.size}</td>
                <td className={`py-3 pl-3 text-right whitespace-nowrap ${STRONG}`}>{AREA_TOTAL.floorArea}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className={SUBHEADING}>Wet laundry area</h3>
            <BulletList items={WET_AREA} />
          </div>
          <div>
            <h3 className={SUBHEADING}>Folding and ironing area</h3>
            <BulletList items={FOLDING_AREA} />
          </div>
          <div>
            <h3 className={SUBHEADING}>Linen shelving area</h3>
            <BulletList items={LINEN_AREA} />
          </div>
        </div>
      </section>

      <section id="wet-area-operations" aria-labelledby="wet-area-operations-heading">
        <h2 id="wet-area-operations-heading" className={HEADING}>
          Designed for wet-area operations
        </h2>
        <p className="mb-4 text-muted-foreground">{WET_OPERATIONS_LEAD}</p>
        <BulletList items={WET_OPERATIONS} />
        <p className="mt-4 text-sm italic text-muted-foreground">{SPEC_NOTE}</p>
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
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <h3 className={SUBHEADING}>Included in the price</h3>
            <BulletList items={INCLUDED} />
          </div>
          <div>
            <h3 className={SUBHEADING}>Optional accessories and customisations</h3>
            <BulletList items={OPTIONAL} />
          </div>
          <div>
            <h3 className={SUBHEADING}>Quoted separately</h3>
            <BulletList items={QUOTED_SEPARATELY} />
          </div>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Prefab Laundry Room Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="suitable-applications" aria-labelledby="suitable-applications-heading">
        <h2 id="suitable-applications-heading" className={HEADING}>
          Suitable applications
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {APPLICATIONS.map((a) => (
            <div key={a.title} className="bg-card rounded-xl shadow-card border border-border p-5">
              <h3 className="font-semibold text-foreground">{a.title}</h3>
              <p className="mt-2 text-muted-foreground">{a.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="manufacturing-delivery-installation" aria-labelledby="manufacturing-delivery-installation-heading">
        <h2 id="manufacturing-delivery-installation-heading" className={HEADING}>
          Manufacturing, delivery and installation
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {STEPS.map((step) => (
            <li key={step.lead}>
              <strong className={STRONG}>{step.lead}.</strong> {step.text}
            </li>
          ))}
        </ol>
      </section>

      <section id="laundry-room-faq" aria-labelledby="laundry-room-faq-heading">
        <h2 id="laundry-room-faq-heading" className={HEADING}>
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
        {related.length > 0 && (
          <p className="mt-8 text-muted-foreground" data-related-units>
            See also:{" "}
            {related.map((p, i) => (
              <span key={p.id}>
                {i > 0 && (i === related.length - 1 ? " and " : ", ")}
                <Link href={getProductDetailPath(p)} className="font-semibold text-accent hover:underline">
                  {proseName(p.name)}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const PREFAB_LAUNDRY_INTRO = INTRO;
export const PREFAB_LAUNDRY_AREAS = AREAS;
export const PREFAB_LAUNDRY_AREA_TOTAL = AREA_TOTAL;
export const PREFAB_LAUNDRY_LAYOUT_NOTE = LAYOUT_NOTE;
export const PREFAB_LAUNDRY_WET_AREA = WET_AREA;
export const PREFAB_LAUNDRY_FOLDING_AREA = FOLDING_AREA;
export const PREFAB_LAUNDRY_LINEN_AREA = LINEN_AREA;
export const PREFAB_LAUNDRY_WET_OPERATIONS = { lead: WET_OPERATIONS_LEAD, items: WET_OPERATIONS, specNote: SPEC_NOTE } as const;
export const PREFAB_LAUNDRY_INCLUSIONS = { included: INCLUDED, optional: OPTIONAL, quotedSeparately: QUOTED_SEPARATELY } as const;
export const PREFAB_LAUNDRY_APPLICATIONS = APPLICATIONS;
export const PREFAB_LAUNDRY_STEPS = STEPS;
export const PREFAB_LAUNDRY_FAQS = FAQS;
export const PREFAB_LAUNDRY_RELATED_IDS = RELATED_IDS;
export const PREFAB_LAUNDRY_PROSE_NAME = proseName;
