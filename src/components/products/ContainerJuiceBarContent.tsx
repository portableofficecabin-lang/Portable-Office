import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { DISPATCH_WORKING_DAYS } from "@/data/shippingZones";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";

/**
 * Container Juice Bar, 10 × 10 ft (id 85, POC-CJB-1010): the owner's page copy, 2026-12-24, below the gallery.
 *
 * The product overview is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the technical specifications are the page's Specifications table (products.ts), which
 * the page template renders above this component. The standard package price, its price basis and what is
 * confirmed for the delivery location are in the price box beside the gallery (quoteOnlyPackagePrices.ts).
 * This component holds the rest of the owner's copy, word for word and in the owner's order: "Standard
 * Interior Layout", "Construction and Material Specifications", "Standard Package Price" with "Included in
 * the Price" and "Not Included in the Price", "Suitable Applications", "Benefits of a Container Juice Bar",
 * "Order and Delivery Process" and the ten FAQs. The copy's image file names, alt texts and keywords are in
 * products.ts, productImageCaptions.ts and productSEO.ts, not on the page.
 *
 * OWNER'S CORRECTIONS (2026-12-24, before the draft PR): no production record confirms the rolling shutter,
 * so it is not in "Included in the Price" and is offered as an optional extra priced in the written
 * quotation (OPTIONAL_EXTRA and the Front Elevation point); the copy's production estimate is replaced by the
 * owner's sentence "Manufacturing, dispatch and delivery timelines are confirmed in your written quotation.";
 * the price line is followed by what the standard package leaves out (EXCLUSIONS, also in the price box);
 * and the process ends with "Request a Quote", the site's enquiry form (/contact), the link the other
 * enquiry-only pages use. The buy box keeps WhatsApp Us and Call Us.
 *
 * DISPATCH (owner, 2026-12-25): the manufacturing step now opens with the approved dispatch period, counted
 * Monday to Saturday and subject to confirmed production feasibility (DISPATCH, read from DISPATCH_WORKING_DAYS
 * in shippingZones.ts, the value the fed cabins use), before the owner's sentence of 2026-12-24. The buy box's
 * "Delivery" line keeps "Confirmed in your quotation", because transportation is confirmed according to the
 * delivery location (TRANSPORT_NOTE). No dispatch place is named.
 *
 * PRICE: the "Standard Package Price" line and the GST answer show the price box's own record:
 * juiceBarPackagePrice() makes the same call ProductDetailServer makes for the price box (quoteOnlyPackagePrice
 * with the SKU and whether it is sold online), so the figures can never differ, and this file types no figure.
 * Only the copy's GST-inclusive total is shown, as on every other enquiry-only page. The page renders the
 * component with no props, the one render-line form the page-branch auto-updater accepts
 * (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES). ENQUIRY-ONLY: nothing here charges a price or makes
 * the juice bar purchasable. src/data/containerJuiceBar.test.ts guards it.
 */
const ID = "85";
const SKU = "POC-CJB-1010";
const SLUG = "container-juice-bar";

/** The price box's record for this page (ProductDetailServer: quoteOnlyPackagePrice(sku, purchasable)); none once it is sold online. */
export const juiceBarPackagePrice = (): QuoteOnlyPackagePrice | null => quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null;

/** "Standard Interior Layout": each area and its configuration, as written. */
const INTERIOR_LAYOUT: readonly { area: string; configuration: string }[] = [
  { area: "Total floor area", configuration: "100 sq. ft." },
  { area: "Entrance door", configuration: "3 ft clear opening" },
  { area: "Serving hatch", configuration: "4 × 2 ft" },
  { area: "Serving counter", configuration: "6 ft long" },
  { area: "Blender and juicer bench", configuration: "5 ft stainless steel workstation" },
  { area: "Equipment sockets", configuration: "Four 16 A sockets" },
  { area: "Fruit display", configuration: "Three-tier stainless steel trays" },
  { area: "Washing station", configuration: "Two-basin stainless steel sink with drain-board" },
  { area: "Hand-wash station", configuration: "Separate hand-wash basin" },
  { area: "Chiller bay", configuration: "4 ft" },
  { area: "Storage shelf", configuration: "3 ft" },
  { area: "Menu-board rail", configuration: "6 ft" },
  { area: "Billing station", configuration: "POS socket and cash drawer provision" },
  { area: "Wet floor", configuration: "Anti-skid ceramic tiles with floor trap" },
];

/** "Construction and Material Specifications": each part and its points, as written. */
const CONSTRUCTION: readonly { part: string; points: readonly string[] }[] = [
  {
    part: "Structural Framework",
    points: [
      "Mild steel structural framework.",
      "50 × 50 mm MS columns.",
      "50 × 50 mm roof members.",
      "Protective primer and exterior paint finish.",
      "Structural member sizes subject to approved manufacturing drawings.",
    ],
  },
  {
    part: "Walls and Roofing",
    points: [
      "50 mm insulated sandwich panels.",
      "Pre-painted steel finish on both sides.",
      "Weather-resistant exterior cladding.",
      "Insulated roofing system.",
      "Internal clear height of 8 ft 6 in.",
    ],
  },
  {
    part: "Front Elevation",
    points: [
      "10 mm toughened glass.",
      "Powder-coated aluminium glazing frames.",
      "Separate glass entrance door with closer.",
      "Dedicated customer serving hatch.",
      "External serving shelf.",
      "Optional lockable rolling shutter, priced in your written quotation.",
      "2 ft high illuminated aluminium composite signage fascia.",
    ],
  },
  {
    part: "Serving Counter",
    points: [
      "6 ft customer service counter.",
      "Laminate-finished internal counter surface.",
      "Cup and straw storage shelf.",
      "POS power socket.",
      "Cash drawer provision.",
      "External stainless steel serving ledge as per approved design.",
    ],
  },
  {
    part: "Juice Preparation Workstation",
    points: [
      "5 ft stainless steel equipment bench.",
      "Four 16 A equipment sockets.",
      "Splash-resistant electrical socket board.",
      "Drip tray edge.",
      "Dedicated space for juicers, blenders and beverage preparation equipment.",
    ],
  },
  {
    part: "Fruit Display",
    points: [
      "Three-tier stainless steel display trays.",
      "Slanted display arrangement.",
      "Daylight-tone display lighting.",
      "Dedicated space for fresh fruit presentation.",
    ],
  },
  {
    part: "Washing and Plumbing",
    points: [
      "Two-basin stainless steel wash sink.",
      "Drain-board.",
      "Separate hand-wash basin.",
      "Soap and towel mounting provisions.",
      "Water inlet connections.",
      "UPVC drainage lines.",
      "Single external drainage outlet.",
    ],
  },
  {
    part: "Flooring and Wet-Area Finish",
    points: [
      "18 mm cement board over steel floor joists.",
      "Anti-skid ceramic tile flooring.",
      "Floor slope of 1:100 towards the floor trap.",
      "Pulp strainer for fruit debris and waste.",
      "Stainless steel wall lining up to 4 ft in wet preparation areas.",
      "Washable laminate finish above the stainless steel lining.",
    ],
  },
  {
    part: "Electrical System",
    points: [
      "Concealed electrical wiring.",
      "Two LED panel lights.",
      "One daylight-tone display lamp.",
      "Eight electrical power points.",
      "Four 16 A sockets at the equipment bench.",
      "One dedicated 16 A refrigeration socket.",
      "Distribution board with MCBs and earth leakage protection.",
      "Dedicated menu-board power provision.",
      "Provision for one 1-ton split AC.",
    ],
  },
  {
    part: "Ventilation and Refrigeration",
    points: [
      "Two louvre ventilators.",
      "Exhaust fan electrical provision.",
      "Dedicated 4 ft refrigeration bay.",
      "Condensate drainage provision.",
      "Space for an upright display chiller or chest freezer.",
    ],
  },
];

/** The copy's "Price basis" line, as written. */
const PRICE_BASIS = "Price basis: Ex-works, standard configuration.";

/** "Included in the Price", as written, less the rolling shutter (owner, 2026-12-24: an optional extra until
 *  production confirms it). */
const INCLUDED: readonly string[] = [
  "Complete prefabricated steel structure.",
  "Insulated walls and roofing.",
  "Toughened glass frontage.",
  "Separate glass entrance door.",
  "Customer serving hatch and shelf.",
  "Illuminated signage fascia.",
  "Customer service counter.",
  "Stainless steel preparation bench.",
  "Heavy-duty equipment socket board.",
  "Three-tier fruit display shelving.",
  "Two-basin stainless steel washing sink.",
  "Separate hand-wash basin.",
  "Chiller bay with electrical and drainage provisions.",
  "Storage shelving.",
  "Menu-board rail.",
  "Anti-skid tiled flooring.",
  "Internal drainage system.",
  "Internal electrical wiring and lighting.",
  "Air-conditioning provision.",
  "Exterior and interior finishing.",
];

/** "Not Included in the Price", as written. */
const NOT_INCLUDED: readonly string[] = [
  "Commercial juicers.",
  "Blenders and mixers.",
  "Sugarcane crushing machines.",
  "Refrigerators and display chillers.",
  "Ice machines and freezers.",
  "Air-conditioning unit.",
  "POS machine and computer.",
  "Fruits, beverages and consumable stock.",
  "Furniture and customer seating.",
  "Brand lettering and graphics.",
  "Civil foundation work.",
  "External utility connections.",
  "Transportation, unloading and placement.",
];

/** What the standard package leaves out (owner, 2026-12-24): under the price line, and in the price box
 *  (quoteOnlyPackagePrices.ts). */
const EXCLUSIONS =
  "The standard package price does not include juicers, blenders, refrigeration equipment, fruit, drinks or brand signage. The illuminated fascia is included without brand lettering or graphics.";

/** The rolling shutter, offered as an optional extra through the written quotation (owner, 2026-12-24). */
const OPTIONAL_EXTRA = "Optional extra: a lockable rolling shutter can be added and is priced in your written quotation.";

/** The sentence after "Not Included in the Price", as written. */
const TRANSPORT_NOTE = "Transportation and unloading charges will be confirmed separately according to the delivery location.";

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Fresh fruit juice businesses.",
  "Smoothie and milkshake businesses.",
  "Sugarcane juice counters.",
  "Fruit traders.",
  "Gym and fitness centres.",
  "Sports complexes.",
  "Swimming pools.",
  "Parks and recreational facilities.",
  "Colleges and universities.",
  "Hospitals and healthcare campuses.",
  "Tech parks and corporate campuses.",
  "Petrol stations and highway commercial premises.",
  "Tourist destinations and beachside businesses.",
];

/** "Benefits of a Container Juice Bar": each benefit and its sentence, as written. */
const BENEFITS: readonly { title: string; text: string }[] = [
  {
    title: "Compact Commercial Footprint",
    text: "The 100 sq. ft. layout provides dedicated preparation, washing and service areas within a compact unit.",
  },
  {
    title: "Walk-Up Customer Service",
    text: "The front serving hatch allows customers to place and collect orders without entering the preparation area.",
  },
  {
    title: "Easy Cleaning and Maintenance",
    text: "Stainless steel preparation surfaces, washable wall finishes and drained ceramic tile flooring simplify routine cleaning.",
  },
  {
    title: "Equipment-Ready Construction",
    text: "Dedicated electrical sockets, equipment benches and refrigeration provisions reduce additional fit-out work.",
  },
  {
    title: "Customisable Branding",
    text: "The exterior colour, signage fascia and interior equipment arrangement can be customised according to your business requirements.",
  },
  {
    title: "Relocatable Design",
    text: "The unit can be transported to another suitable location after disconnecting the external utility services.",
  },
];

/** The approved dispatch period (owner, 2026-12-25), counted Monday to Saturday: the site's own value. */
const DISPATCH = `${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days`;

/** "Order and Delivery Process": each step's lead and its text, as written, except the manufacturing step's text:
 *  the approved dispatch period with its condition (owner, 2026-12-25), then the owner's sentence of 2026-12-24,
 *  in place of the copy's unconfirmed production estimate. */
const ORDER_PROCESS: readonly { step: string; text: string }[] = [
  { step: "Submit your enquiry:", text: "Share your delivery PIN code, site photographs and equipment requirements." },
  {
    step: "Layout and quotation approval:",
    text: "We confirm the specifications, equipment socket positions, transportation charges and dispatch schedule.",
  },
  {
    step: "Site preparation:",
    text: "Prepare the foundation, electrical supply, water inlet and drainage arrangements according to the approved drawing.",
  },
  {
    step: "Factory manufacturing:",
    text: `Dispatch is within ${DISPATCH} (Monday to Saturday) of order confirmation, subject to confirmed production feasibility. Manufacturing, dispatch and delivery timelines are confirmed in your written quotation.`,
  },
  { step: "Transportation and placement:", text: "The completed unit is transported and positioned on the prepared foundation." },
  {
    step: "Handover:",
    text: "Complete the agreed installation and utility connection work. Customers can then install their beverage equipment and commence operations.",
  },
];

/** The owner's first nine FAQs, in order, as written. The tenth, on GST, names the price and is built below. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Are juicers and blenders included in the price?",
    a: "No. The package includes the stainless steel equipment bench, electrical sockets and necessary provisions. Customers can select their own commercial equipment.",
  },
  {
    q: "Why are four 16 A sockets provided?",
    a: "Commercial beverage preparation equipment may require higher electrical loads. The dedicated sockets provide suitable connection points, with circuit protection and incoming supply sized according to the selected equipment.",
  },
  {
    q: "Can customers order without entering the unit?",
    a: "Yes. The serving hatch is specifically designed for walk-up ordering and collection.",
  },
  {
    q: "Can a sugarcane juice machine be installed?",
    a: "Yes. The final equipment layout, electrical load and floor reinforcement can be customised according to the selected machine. Additional requirements may affect the price.",
  },
  {
    q: "Is refrigeration equipment included?",
    a: "No. The package includes a dedicated refrigeration bay with electrical and condensate drainage provisions. Refrigeration equipment must be purchased separately.",
  },
  {
    q: "Can I sell milkshakes and smoothies?",
    a: "Yes. The preparation bench, washing facilities and equipment provisions are suitable for various fruit-based beverage businesses.",
  },
  {
    q: "Does the unit include an FSSAI licence?",
    a: "No. The cabin includes features intended to support hygienic beverage preparation. Applicable registrations, licences and local authority approvals remain the operator's responsibility.",
  },
  {
    q: "Is air conditioning included?",
    a: "No. Electrical provision for one 1-ton split AC is included, but the equipment itself is excluded.",
  },
  {
    q: "Can the Juice Bar be relocated later?",
    a: "Yes. After disconnecting external services, the unit can be lifted and transported to another suitable location.",
  },
];

/** The copy's tenth FAQ, with the price box's own figure (left out, never stale, when there is no record). */
const gstFaq = (packagePrice: QuoteOnlyPackagePrice | null): { q: string; a: string } => ({
  q: "Is the price inclusive of GST?",
  a: `Yes. The standard package price${packagePrice ? ` of ${packagePriceInclGst(packagePrice)}` : ""} includes ${GST_PERCENT_LABEL} GST.`,
});

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "font-display text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";
const CARD = "bg-card rounded-xl shadow-card border border-border p-5 sm:p-6";

/** `packagePrice` is for tests only (null = no record); the page passes nothing and gets the price box's record. */
export const ContainerJuiceBarContent = ({ packagePrice = juiceBarPackagePrice() }: { packagePrice?: QuoteOnlyPackagePrice | null }) => {
  const faqs = [...FAQS, gstFaq(packagePrice)];
  return (
    <div className="space-y-16">
      <section id="standard-interior-layout" aria-labelledby="standard-interior-layout-heading">
        <h2 id="standard-interior-layout-heading" className={HEADING}>
          Standard Interior Layout
        </h2>
        {/* On phones each row stacks as the area, then its configuration, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Container Juice Bar’s standard interior layout: each area and its configuration</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Area</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Configuration</th>
              </tr>
            </thead>
            <tbody>
              {INTERIOR_LAYOUT.map((row) => (
                <tr key={row.area} data-interior-layout-row={row.area} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                    {row.area}
                  </th>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">{row.configuration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="construction-specifications" aria-labelledby="construction-specifications-heading">
        <h2 id="construction-specifications-heading" className={HEADING}>
          Construction and Material Specifications
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {CONSTRUCTION.map((block) => (
            <div key={block.part} data-construction-part={block.part} className={CARD}>
              <h3 className={SUBHEADING}>{block.part}</h3>
              <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
                {block.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section id="standard-package-price" aria-labelledby="standard-package-price-heading">
        <h2 id="standard-package-price-heading" className={HEADING}>
          Standard Package Price
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {packagePrice && (
            <p data-pricing-sentence={SLUG}>
              <strong className={STRONG}>{`Total price including GST: ${packagePriceInclGst(packagePrice)}`}</strong>
            </p>
          )}
          <p data-package-exclusions={SLUG}>{EXCLUSIONS}</p>
          <p>{PRICE_BASIS}</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className={CARD}>
            <h3 className={SUBHEADING}>Included in the Price</h3>
            <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
              {INCLUDED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div className={CARD}>
            <h3 className={SUBHEADING}>Not Included in the Price</h3>
            <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
              {NOT_INCLUDED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4 text-muted-foreground" data-optional-extra={SLUG}>
          {OPTIONAL_EXTRA}
        </p>
        <p className="mt-4 text-muted-foreground">{TRANSPORT_NOTE}</p>
      </section>

      <section id="suitable-applications" aria-labelledby="suitable-applications-heading">
        <h2 id="suitable-applications-heading" className={HEADING}>
          Suitable Applications
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground sm:columns-2 sm:gap-8">
          {APPLICATIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="juice-bar-benefits" aria-labelledby="juice-bar-benefits-heading">
        <h2 id="juice-bar-benefits-heading" className={HEADING}>
          Benefits of a Container Juice Bar
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} data-benefit={benefit.title} className={CARD}>
              <h3 className={SUBHEADING}>{benefit.title}</h3>
              <p className="text-muted-foreground">{benefit.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="order-and-delivery-process" aria-labelledby="order-and-delivery-process-heading">
        <h2 id="order-and-delivery-process-heading" className={HEADING}>
          Order and Delivery Process
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {ORDER_PROCESS.map((s) => (
            <li key={s.step}>
              <strong className={STRONG}>{s.step}</strong> {s.text}
            </li>
          ))}
        </ol>
        <Link
          href="/contact"
          aria-label="Request a Quote for the Container Juice Bar"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="container-juice-bar-faq" aria-labelledby="container-juice-bar-faq-heading">
        <h2 id="container-juice-bar-faq-heading" className={HEADING}>
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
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
export const JUICE_BAR_INTERIOR_LAYOUT = INTERIOR_LAYOUT;
export const JUICE_BAR_CONSTRUCTION = CONSTRUCTION;
export const JUICE_BAR_PRICE_BASIS = PRICE_BASIS;
export const JUICE_BAR_INCLUDED = INCLUDED;
export const JUICE_BAR_NOT_INCLUDED = NOT_INCLUDED;
export const JUICE_BAR_TRANSPORT_NOTE = TRANSPORT_NOTE;
export const JUICE_BAR_EXCLUSIONS = EXCLUSIONS;
export const JUICE_BAR_OPTIONAL_EXTRA = OPTIONAL_EXTRA;
export const JUICE_BAR_APPLICATIONS = APPLICATIONS;
export const JUICE_BAR_BENEFITS = BENEFITS;
export const JUICE_BAR_ORDER_PROCESS = ORDER_PROCESS;
export const JUICE_BAR_FAQS = FAQS;
export const juiceBarGstFaq = gstFaq;
