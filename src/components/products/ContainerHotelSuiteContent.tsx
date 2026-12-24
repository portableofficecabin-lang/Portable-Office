import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { formatINR, GST_PERCENT_LABEL, gstAmount } from "@/lib/pricing/gst";

/**
 * Container Hotel Suite – 40 × 12 ft (id 87, POC-CHS-4012): the owner's page copy, 2026-12-24, below the gallery.
 *
 * The "Product Overview" is the product description (beside the gallery), the "Key Features" are the page's
 * Key Features list and the "Technical Specifications" table is the page's Specifications table (products.ts),
 * which the page template renders above this component. The standard package price, with its GST breakdown,
 * the price basis and the transport sentence, is in the price box beside the gallery (quoteOnlyPackagePrices.ts).
 * This component holds the rest of the owner's copy, word for word and in the owner's order: "Proposed Interior
 * Layout" with its note, the seven room and deck lists, "Construction and Material Specifications", "Standard
 * Package Price" with "Included in the Price" and "Not Included in the Price", "Suitable Applications", "Benefits
 * of a Container Hotel Suite", "Order and Delivery Process" (with the page's one Request a Quote button) and the
 * eleven FAQs.
 *
 * PRICE: the copy's price table and its GST answer show the price box's own record: hotelSuitePackagePrice()
 * makes the same call ProductDetailServer makes for the price box (quoteOnlyPackagePrice with the SKU and
 * whether it is sold online), and the table's three rows are that record's stored amount, its GST and its
 * GST-inclusive total, from the one GST arithmetic the whole site uses. So the figures can never differ, and
 * this file types no figure. The page renders the component with no props, the one render-line form the
 * page-branch auto-updater accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES). ENQUIRY-ONLY:
 * nothing here charges a price or makes the suite purchasable. src/data/containerHotelSuite.test.ts guards it.
 */
const ID = "87";
const SKU = "POC-CHS-4012";
const SLUG = "container-hotel-suite";

/** The price box's record for this page (ProductDetailServer: quoteOnlyPackagePrice(sku, purchasable)); none once it is sold online. */
export const hotelSuitePackagePrice = (): QuoteOnlyPackagePrice | null => quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null;

/** "Proposed Interior Layout": each zone, its dimensions and its area, as written; the two totals are bold. */
const LAYOUT: readonly { zone: string; dimensions: string; area: string; total?: true }[] = [
  { zone: "Entry vestibule", dimensions: "4 × 12 ft", area: "48 sq. ft." },
  { zone: "Guest lounge", dimensions: "10 × 12 ft", area: "120 sq. ft." },
  { zone: "King-size bedroom", dimensions: "18 × 12 ft", area: "216 sq. ft." },
  { zone: "Ensuite shower room", dimensions: "8 × 6 ft", area: "48 sq. ft." },
  { zone: "Dressing area", dimensions: "8 × 6 ft", area: "48 sq. ft." },
  { zone: "Total enclosed area", dimensions: "40 × 12 ft", area: "480 sq. ft.", total: true },
  { zone: "External private deck", dimensions: "10 × 8 ft", area: "80 sq. ft." },
  { zone: "Total area including deck", dimensions: "", area: "560 sq. ft.", total: true },
];

/** The note under the layout table, as written. */
const LAYOUT_NOTE =
  "Room dimensions are indicative planning zones within the overall footprint. Actual usable internal dimensions depend on wall thickness, partitions and approved circulation requirements.";

/** The copy's seven room and deck sections, each heading with its list, as written and in order. */
const ROOMS: readonly { heading: string; items: readonly string[] }[] = [
  {
    heading: "Bedroom Configuration",
    items: [
      "King-size bed frame.",
      "Decorative timber-look headboard feature wall.",
      "Bedside ledges.",
      "Reading-light provisions.",
      "Bedside USB charging sockets.",
      "Panoramic bedroom window.",
      "Blackout curtain track.",
      "TV mounting wall with concealed wiring.",
      "Dedicated work ledge.",
      "Air-conditioning provision.",
      "Warm interior lighting.",
    ],
  },
  {
    heading: "Guest Lounge",
    items: [
      "Comfortable upholstered lounge seating.",
      "Dedicated relaxation area.",
      "Neutral interior wall finishes.",
      "Full-height black-framed sliding glass entrance.",
      "Direct access to the private outdoor deck.",
      "Warm ambient lighting.",
      "Space for a coffee table and decorative accessories.",
    ],
  },
  {
    heading: "Ensuite Bathroom",
    items: [
      "Proposed 8 × 6 ft bathroom layout.",
      "Walk-in shower.",
      "Toughened glass shower screen.",
      "Wall-hung western WC.",
      "Wash basin.",
      "Mirror cabinet.",
      "Hot and cold water connections.",
      "Geyser electrical provision.",
      "Exhaust fan.",
      "Anti-skid ceramic tile flooring.",
      "Floor trap and drainage.",
      "Towel rail and robe hooks.",
      "Obscure-glass window provision as per approved design.",
    ],
  },
  {
    heading: "Dressing Area and Storage",
    items: [
      "Proposed 8 × 6 ft dressing area.",
      "Built-in wardrobe.",
      "Full-length dressing mirror.",
      "Safe storage shelf with electrical socket.",
      "Iron and ironing-board niche.",
      "Dedicated storage for personal belongings.",
    ],
  },
  {
    heading: "Entry Vestibule",
    items: [
      "Key-card-ready insulated entry door, as per approved layout.",
      "Door closer and peephole.",
      "Built-in wardrobe.",
      "Luggage bench.",
      "Shoe storage shelf.",
      "Master electrical switch.",
    ],
  },
  {
    heading: "Mini-Bar and Beverage Station",
    items: [
      "Dedicated mini-bar refrigerator bay.",
      "16 A electrical socket.",
      "Beverage preparation ledge.",
      "Kettle power point.",
      "Cup and accessory storage provision.",
    ],
  },
  {
    heading: "Private Outdoor Deck",
    items: [
      "Proposed 10 × 8 ft deck.",
      "Galvanised steel supporting framework.",
      "Composite timber-finish decking boards.",
      "Adjustable support feet.",
      "Outdoor seating space for two guests.",
      "Entrance steps.",
      "Protective railing as per approved design.",
      "Warm overhead lighting.",
      "Access through the lounge sliding glass entrance.",
    ],
  },
];

/** "Construction and Material Specifications": each part and its points, as written. */
const CONSTRUCTION: readonly { part: string; points: readonly string[] }[] = [
  {
    part: "Structural Framework",
    points: [
      "Mild steel structural framework.",
      "Proposed 50 × 50 mm MS columns.",
      "Proposed 75 × 40 mm roof members.",
      "Protective primer and exterior paint finish.",
      "Structural members and lifting arrangements as per approved engineering drawings.",
    ],
  },
  {
    part: "Walls and Roofing",
    points: [
      "50 mm PUF insulated sandwich panels.",
      "Pre-painted steel finish on both sides.",
      "Weather-resistant exterior cladding.",
      "Decorative teak-finish exterior accents.",
      "White cool-roof coating as specified.",
      "Protective roof overhang on the deck side.",
      "Proposed 9 ft internal clear height.",
    ],
  },
  {
    part: "Glass and Window Systems",
    points: [
      "8 ft sliding glass entrance.",
      "Powder-coated aluminium glazing frames.",
      "Toughened glass glazing.",
      "Large bedroom picture window.",
      "Additional windows as per approved layout.",
      "Blackout curtain tracks.",
      "Insect mesh provisions for suitable opening windows.",
    ],
  },
  {
    part: "Flooring",
    points: [
      "18 mm cement board over steel floor joists.",
      "Premium laminate timber-finish flooring in dry areas.",
      "Anti-skid ceramic tiles in the ensuite bathroom.",
      "Integrated bathroom drainage system.",
    ],
  },
  {
    part: "Ceiling and Interior Finishing",
    points: [
      "Gypsum false ceiling.",
      "Concealed cove-lighting channel.",
      "Recessed LED downlights.",
      "Textured interior wall finish.",
      "Timber-look bedroom feature wall.",
      "Neutral hotel-oriented colour scheme.",
      "Ceiling fan provision.",
    ],
  },
  {
    part: "Electrical System",
    points: [
      "Concealed electrical wiring.",
      "14 electrical power points.",
      "Bedside USB charging provisions.",
      "Dedicated 16 A mini-bar socket.",
      "Television and communication provisions.",
      "Geyser electrical point.",
      "Provision for two split AC units.",
      "Master electrical switch near the entrance.",
      "Proposed 32 A distribution board with earth leakage protection.",
      "Final electrical capacity according to connected equipment loads.",
    ],
  },
  {
    part: "Plumbing System",
    points: [
      "Hot and cold CPVC water supply lines.",
      "Wash basin and shower connections.",
      "WC plumbing.",
      "Geyser water connections.",
      "UPVC drainage piping.",
      "Single external drainage outlet.",
      "Bathroom floor trap.",
    ],
  },
];

/** The first row of the copy's price table, as written. */
const PRICE_TABLE_ITEM = "Container Hotel Suite – 40 × 12 ft";

/** The copy's price basis, as written. */
const PRICE_BASIS = "Ex-works, standard configuration.";

/** "Included in the Price", as written. */
const INCLUDED: readonly string[] = [
  "Complete prefabricated steel structure.",
  "Insulated walls and roofing.",
  "Exterior decorative cladding.",
  "Glass entrance and windows.",
  "King-size bed frame.",
  "Lounge seating.",
  "Built-in wardrobes.",
  "Luggage bench.",
  "Work and dressing ledges.",
  "Ensuite bathroom fixtures.",
  "Glass shower screen.",
  "False ceiling.",
  "Cove lighting and LED downlights.",
  "Laminate timber-finish flooring.",
  "Bathroom ceramic tile flooring.",
  "Private outdoor composite deck.",
  "Internal electrical wiring.",
  "Internal plumbing and drainage.",
  "Air-conditioning provisions.",
  "Mini-bar and TV provisions.",
  "Key-card lock preparation.",
  "Interior and exterior finishing.",
];

/** "Not Included in the Price", as written. */
const NOT_INCLUDED: readonly string[] = [
  "Mattress and bedding.",
  "Curtains and soft furnishings.",
  "Air-conditioning units.",
  "Water geyser.",
  "Television.",
  "Mini-bar refrigerator.",
  "Electronic key-card lock equipment.",
  "Loose decorative furniture and accessories.",
  "Outdoor chairs and table unless separately agreed.",
  "Civil foundation work.",
  "External landscaping.",
  "External utility connections.",
  "Transportation, unloading and crane placement.",
];

/** The sentence after "Not Included in the Price", as written. */
const TRANSPORT_NOTE =
  "Transportation charges for the 40 × 12 ft over-width unit will be confirmed separately with the transporter according to the delivery route.";

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Boutique hotels.",
  "Hill resorts.",
  "Lakeside resorts.",
  "Beachside resorts.",
  "Estate accommodation projects.",
  "Wildlife and nature resorts.",
  "Glamping developments.",
  "Campsite accommodation upgrades.",
  "Holiday rental properties.",
  "Hospitality developments.",
  "Private retreat accommodation.",
  "Multi-unit hotel projects.",
];

/** "Benefits of a Container Hotel Suite": each benefit and its sentence, as written. */
const BENEFITS: readonly { title: string; text: string }[] = [
  {
    title: "Hotel-Oriented Interior Design",
    text: "Dedicated sleeping, relaxation, dressing and bathroom areas create a comfortable accommodation experience.",
  },
  {
    title: "Private Outdoor Space",
    text: "The external deck provides a dedicated relaxation area overlooking the surrounding landscape.",
  },
  {
    title: "Factory-Built Construction",
    text: "The majority of fabrication and interior finishing is completed in a controlled factory environment, reducing on-site construction requirements.",
  },
  {
    title: "Insulated Accommodation",
    text: "PUF-insulated walls and roofing help reduce heat transfer and support indoor temperature management.",
  },
  {
    title: "Expandable Hospitality Projects",
    text: "Additional suites can be manufactured using a repeatable approved design as accommodation requirements grow.",
  },
  {
    title: "Customisable Finishes",
    text: "Exterior colours, interior finishes, furniture specifications, deck arrangements and branding can be customised before production.",
  },
  {
    title: "Relocatable Construction",
    text: "The suite can be disconnected, lifted and transported to another suitable property, subject to site and transportation requirements.",
  },
];

/** "Order and Delivery Process": each step's lead and its text, as written and in order. The owner (2026-12-24) replaced
 *  the copy's "15–20 working days" manufacturing estimate with the standard sentence that manufacturing and dispatch
 *  schedules are confirmed in the written quotation, so the page states no time window. */
const ORDER_PROCESS: readonly { step: string; text: string }[] = [
  { step: "Submit your enquiry:", text: "Share your delivery PIN code, property photographs and approach-road details." },
  {
    step: "Design and quotation approval:",
    text: "We confirm your preferred bedroom layout, interior finishes, deck arrangement, package price and transportation requirements.",
  },
  {
    step: "Site preparation:",
    text: "Prepare the foundation, electrical supply, water inlet and drainage connections according to the approved drawings.",
  },
  {
    step: "Factory manufacturing:",
    text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
  },
  {
    step: "Transportation and placement:",
    text: "The completed suite is transported on a suitable trailer and positioned using appropriate lifting equipment. The deck is assembled according to the agreed installation scope.",
  },
  {
    step: "Handover:",
    text: "Complete the agreed installation work and prepare the suite for final equipment installation and hospitality operations.",
  },
];

/** The owner's FAQs, in order, as written. The eleventh, on GST, names the price, so it is built from the record (gstFaq). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Does the suite have a separate lounge and bedroom?",
    a: "Yes. The proposed configuration includes a king-size bedroom and a separate lounge with sliding glass access to the outdoor deck. The exact partition arrangement is confirmed before manufacturing.",
  },
  {
    q: "Is the private deck included in the price?",
    a: "Yes. The proposed standard package includes a 10 × 8 ft composite timber-finish deck on a steel framework.",
  },
  {
    q: "Does the suite include an attached bathroom?",
    a: "Yes. The ensuite includes a western WC, wash basin, walk-in shower, glass shower screen, plumbing and drainage provisions.",
  },
  {
    q: "Is the king-size bed included?",
    a: "The king-size bed frame is included. Mattress, pillows, linen and other soft furnishings are excluded.",
  },
  {
    q: "Is air conditioning included?",
    a: "No. The package includes electrical and installation provisions for two split AC units. Customers can select the appropriate equipment separately.",
  },
  {
    q: "How effective is the insulation?",
    a: "The walls and roof incorporate 50 mm PUF insulated sandwich panels to help reduce heat transfer. Acoustic performance and indoor cooling depend on glazing, seals, equipment and installation conditions.",
  },
  {
    q: "Can several hotel suites be installed together?",
    a: "Yes. Multiple suites can be installed as part of a hospitality development. Spacing, fire access, privacy, drainage and utility arrangements should be established through an approved site layout.",
  },
  {
    q: "Can a bathtub or outdoor shower be added?",
    a: "Yes. These can be considered as customised options, subject to available space, structural requirements and plumbing arrangements.",
  },
  {
    q: "Can the suite be relocated?",
    a: "Yes. External services and removable deck components can be disconnected before transporting the suite to another suitable property.",
  },
  {
    q: "Are transportation charges included?",
    a: "No. Transportation, unloading and placement are quoted separately based on the delivery route and site access.",
  },
];

/** The copy's eleventh FAQ, with the price box's own GST-inclusive figure. */
const gstFaq = (price: QuoteOnlyPackagePrice): { q: string; a: string } => ({
  q: "Is GST included in the package price?",
  a: `Yes. The proposed package price of ${packagePriceInclGst(price)} includes ${GST_PERCENT_LABEL} GST.`,
});

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "font-display text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";
const CARD = "bg-card rounded-xl shadow-card border border-border";

function BulletList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

/** `packagePrice` is for tests only (null = no record); the page passes nothing and gets the price box's record. */
export const ContainerHotelSuiteContent = ({ packagePrice = hotelSuitePackagePrice() }: { packagePrice?: QuoteOnlyPackagePrice | null }) => {
  const faqs = packagePrice ? [...FAQS, gstFaq(packagePrice)] : FAQS;
  return (
    <div className="space-y-16">
      <section id="proposed-interior-layout" aria-labelledby="proposed-interior-layout-heading">
        <h2 id="proposed-interior-layout-heading" className={HEADING}>
          Proposed Interior Layout
        </h2>
        {/* On phones each row stacks as the zone, then its dimensions and area, so nothing scrolls sideways. */}
        <div className={`${CARD} px-4 sm:px-6`}>
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Container Hotel Suite’s proposed interior layout: each zone, its dimensions and its area</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Dimensions</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground">Area</th>
              </tr>
            </thead>
            <tbody>
              {LAYOUT.map((row) => (
                <tr key={row.zone} data-layout-row={row.zone} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${row.total ? "font-bold text-foreground" : STRONG}`}>
                    {row.zone}
                  </th>
                  <td className={`${row.dimensions ? "block mt-1" : "hidden"} sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top ${row.total ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                    {row.dimensions && <span className="sm:hidden">Dimensions: </span>}
                    {row.dimensions}
                  </td>
                  <td className={`block mt-1 sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:text-right sm:align-top ${row.total ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                    <span className="sm:hidden">Area: </span>
                    {row.area}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm italic text-muted-foreground">{LAYOUT_NOTE}</p>
      </section>

      {ROOMS.map((room) => {
        const id = room.heading.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        return (
          <section key={room.heading} id={id} aria-labelledby={`${id}-heading`}>
            <h2 id={`${id}-heading`} className={HEADING}>
              {room.heading}
            </h2>
            <BulletList items={room.items} />
          </section>
        );
      })}

      <section id="construction-specifications" aria-labelledby="construction-specifications-heading">
        <h2 id="construction-specifications-heading" className={HEADING}>
          Construction and Material Specifications
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {CONSTRUCTION.map((block) => (
            <div key={block.part} data-construction-part={block.part} className={`${CARD} p-5 sm:p-6`}>
              <h3 className={SUBHEADING}>{block.part}</h3>
              <BulletList items={block.points} />
            </div>
          ))}
        </div>
      </section>

      <section id="standard-package-price" aria-labelledby="standard-package-price-heading">
        <h2 id="standard-package-price-heading" className={HEADING}>
          Standard Package Price
        </h2>
        {packagePrice && (
          <div data-price-table={SLUG} className={`${CARD} mb-4 px-4 sm:px-6`}>
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="sr-only">The Container Hotel Suite’s standard package price, its GST and the total including GST</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Description</th>
                  <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 align-top font-normal text-muted-foreground">{PRICE_TABLE_ITEM}</th>
                  <td className="py-3 pl-4 text-right align-top whitespace-nowrap text-muted-foreground">{formatINR(packagePrice.basePrice)}</td>
                </tr>
                <tr className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 align-top font-normal text-muted-foreground">{`GST @ ${GST_PERCENT_LABEL}`}</th>
                  <td className="py-3 pl-4 text-right align-top whitespace-nowrap text-muted-foreground">{formatINR(gstAmount(packagePrice.basePrice))}</td>
                </tr>
                <tr>
                  <th scope="row" className={`py-3 pr-4 align-top ${STRONG}`}>
                    Total price including GST
                  </th>
                  <td className={`py-3 pl-4 text-right align-top whitespace-nowrap ${STRONG}`}>{packagePriceInclGst(packagePrice)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <p className="text-muted-foreground">
          <strong className={STRONG}>Price basis:</strong> {PRICE_BASIS}
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className={SUBHEADING}>Included in the Price</h3>
            <BulletList items={INCLUDED} />
          </div>
          <div>
            <h3 className={SUBHEADING}>Not Included in the Price</h3>
            <BulletList items={NOT_INCLUDED} />
          </div>
        </div>
        <p className="mt-6 text-muted-foreground">{TRANSPORT_NOTE}</p>
      </section>

      <section id="suitable-applications" aria-labelledby="suitable-applications-heading">
        <h2 id="suitable-applications-heading" className={HEADING}>
          Suitable Applications
        </h2>
        <BulletList items={APPLICATIONS} />
      </section>

      <section id="hotel-suite-benefits" aria-labelledby="hotel-suite-benefits-heading">
        <h2 id="hotel-suite-benefits-heading" className={HEADING}>
          Benefits of a Container Hotel Suite
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} data-benefit={benefit.title} className={`${CARD} p-5 sm:p-6`}>
              <h3 className={SUBHEADING}>{benefit.title}</h3>
              <p className="text-muted-foreground">{benefit.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="order-and-delivery" aria-labelledby="order-and-delivery-heading">
        <h2 id="order-and-delivery-heading" className={HEADING}>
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
          aria-label="Request a Quote for the Container Hotel Suite"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="container-hotel-suite-faq" aria-labelledby="container-hotel-suite-faq-heading">
        <h2 id="container-hotel-suite-faq-heading" className={HEADING}>
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className={`${CARD} px-6`}>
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
export const HOTEL_SUITE_LAYOUT = LAYOUT;
export const HOTEL_SUITE_LAYOUT_NOTE = LAYOUT_NOTE;
export const HOTEL_SUITE_ROOMS = ROOMS;
export const HOTEL_SUITE_CONSTRUCTION = CONSTRUCTION;
export const HOTEL_SUITE_PRICE_TABLE_ITEM = PRICE_TABLE_ITEM;
export const HOTEL_SUITE_PRICE_BASIS = PRICE_BASIS;
export const HOTEL_SUITE_INCLUDED = INCLUDED;
export const HOTEL_SUITE_NOT_INCLUDED = NOT_INCLUDED;
export const HOTEL_SUITE_TRANSPORT_NOTE = TRANSPORT_NOTE;
export const HOTEL_SUITE_APPLICATIONS = APPLICATIONS;
export const HOTEL_SUITE_BENEFITS = BENEFITS;
export const HOTEL_SUITE_ORDER_PROCESS = ORDER_PROCESS;
export const HOTEL_SUITE_FAQS = FAQS;
