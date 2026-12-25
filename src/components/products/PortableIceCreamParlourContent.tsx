import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { formatINR, GST_PERCENT_LABEL, gstAmount } from "@/lib/pricing/gst";

/**
 * Portable Ice Cream Parlour, 20 × 10 ft (id 86, POC-ICP-2010): the owner's page copy, 2026-12-24, below the
 * gallery.
 *
 * The product overview is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the technical specifications are the page's Specifications table (products.ts), which
 * the page template renders above this component. The standard package price, with its price basis and the
 * transport sentence, is in the price box beside the gallery (quoteOnlyPackagePrices.ts). This component
 * holds the rest of the owner's copy, word for word and in the owner's order: "Standard Interior Layout",
 * "Construction and Material Specifications", "Standard Package Price" with "Included in the Price" and "Not
 * Included in the Price", "Suitable Business Applications", "Benefits of a Portable Ice Cream Parlour",
 * "Order and Delivery Process" and the ten FAQs.
 *
 * PRICE: the "Standard Package Price" table and the GST answer show the price box's own record: the
 * component's default `packagePrice` makes the same call ProductDetailServer makes for the price box
 * (quoteOnlyPackagePrice with the SKU and whether it is sold online), and the table's three rows are that
 * record's price before GST, its GST and its total (gstAmount() and sellPrice(), the arithmetic every price
 * on the site uses), so no figure can differ from the price box and this file types none. Without a record
 * (once the parlour is sold online) the table and the GST answer are left out rather than show a stale
 * figure. The page renders the component with no props, the one render-line form the page-branch
 * auto-updater accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES). ENQUIRY-ONLY: nothing here
 * charges a price or makes the parlour purchasable. src/data/portableIceCreamParlour.test.ts guards it.
 *
 * OWNER'S CORRECTIONS, 2026-12-25 (release approval). The roof matches the views and the owner's approved
 * standard roof specification: "50 mm insulated roofing panels. Charcoal-grey pre-painted profiled steel
 * outer sheet. No separate white cool-roof coating." It replaces the copy's "White cool-roof coating". The furniture matches them too:
 * two tables and four chairs instead of three tables and 12 chairs, which the unchanged package price already
 * covered. The GST answer says "approved standard package price" instead of "proposed". The manufacturing
 * step keeps its quotation-based wording (2026-12-24).
 */
const ID = "86";
const SKU = "POC-ICP-2010";
const SLUG = "portable-ice-cream-parlour";
/** The first row of the copy's price table, as written. */
const PRICE_TABLE_ITEM = "Portable Ice Cream Parlour – 20 × 10 ft";

/** "Standard Interior Layout": each area and its configuration, as written. */
const INTERIOR_LAYOUT: readonly { area: string; configuration: string }[] = [
  { area: "Total floor area", configuration: "200 sq. ft." },
  { area: "Entrance", configuration: "Glass door with 3 ft clear opening" },
  { area: "Frontage", configuration: "Panoramic toughened glass" },
  { area: "Freezer bay", configuration: "8 ft with condensate drainage channel" },
  { area: "Serving counter", configuration: "8 ft long" },
  { area: "Billing station", configuration: "POS socket and cash drawer space" },
  { area: "Topping station", configuration: "4 ft" },
  { area: "Soft-serve provision", configuration: "Dedicated 20 A socket, water inlet and drain" },
  { area: "Scoop washing", configuration: "Dip-well sink with running-water tap" },
  { area: "Washing station", configuration: "Two-basin stainless steel sink" },
  { area: "Hand-wash station", configuration: "Separate basin" },
  { area: "Customer seating area", configuration: "Proposed 10 × 10 ft" },
  { area: "Furniture package", configuration: "Two tables and four chairs, subject to approved layout" },
  { area: "Storage", configuration: "Cup, cone and dry-stock shelves and cupboard" },
  { area: "Menu-board rail", configuration: "8 ft with concealed power point" },
];

/** "Construction and Material Specifications": each subsection and its points, as written. */
const CONSTRUCTION: readonly { heading: string; points: readonly string[] }[] = [
  {
    heading: "Structural Framework",
    points: [
      "Mild steel structural framework.",
      "50 × 50 mm MS columns.",
      "75 × 40 mm roof members.",
      "Protective primer and exterior paint finish.",
      "Final structural member sizes as per approved manufacturing drawings.",
    ],
  },
  {
    heading: "Walls and Roofing",
    points: [
      "50 mm insulated sandwich panels.",
      "Pre-painted steel finish on both sides.",
      "Weather-resistant exterior cladding.",
      "50 mm insulated roofing panels.",
      "Charcoal-grey pre-painted profiled steel outer sheet, as specified in the standard package.",
      "Internal clear height of 8 ft 6 in.",
    ],
  },
  {
    heading: "Exterior and Glass Frontage",
    points: [
      "10 mm toughened glass frontage.",
      "Powder-coated aluminium glazing frames.",
      "Glass entrance door with floor spring and closer.",
      "Solar-control film on glazing.",
      "Lockable rolling shutter.",
      "2 ft high illuminated aluminium composite signage fascia.",
      "Decorative wooden cladding.",
    ],
  },
  {
    heading: "Refrigeration Bay",
    points: [
      "Dedicated 8 ft freezer installation area.",
      "Anti-skid tiled floor.",
      "Integrated condensate drainage channel.",
      "Four dedicated 16 A refrigeration sockets.",
      "Individual circuit protection.",
      "Low-level ventilation provision behind equipment.",
      "Final freezer quantity according to equipment dimensions and required clearances.",
    ],
  },
  {
    heading: "Customer Service Counter",
    points: [
      "8 ft laminate-finished service counter.",
      "Dedicated POS power point.",
      "Cash drawer provision.",
      "Scoop-rinse facility.",
      "Under-counter cup storage.",
      "Commercial serving and preparation space.",
    ],
  },
  {
    heading: "Topping Station",
    points: [
      "4 ft dedicated preparation workstation.",
      "Six-bin topping well cut-out.",
      "Cone and cup storage shelves.",
      "Sauce pump shelf.",
      "Waffle-cone machine electrical provision.",
    ],
  },
  {
    heading: "Soft-Serve Machine Provision",
    points: [
      "Dedicated 20 A electrical socket with separate circuit protection.",
      "Water inlet connection.",
      "Floor drain connection.",
      "Equipment placement as per approved layout.",
    ],
  },
  {
    heading: "Washing and Plumbing",
    points: [
      "Dip-well sink with running-water tap.",
      "Two-basin stainless steel wash sink with drain-board.",
      "Separate hand-wash basin.",
      "Water inlet provisions.",
      "UPVC drainage piping.",
      "Single external drainage outlet.",
    ],
  },
  {
    heading: "Flooring and Wet-Area Finish",
    points: [
      "18 mm cement board over steel floor joists.",
      "Anti-skid ceramic tile flooring.",
      "Sloped wet-area flooring towards the floor trap.",
      "Condensate drainage channel along the freezer bay.",
      "Stainless steel wall lining up to 4 ft behind the counter and sinks.",
      "Washable laminate finish above the stainless steel lining.",
    ],
  },
  {
    heading: "Electrical System",
    points: [
      "Concealed electrical wiring in conduits.",
      "12 electrical power points.",
      "Four dedicated 16 A refrigeration sockets.",
      "One dedicated 20 A soft-serve socket.",
      "Individual equipment circuit protection.",
      "LED panel lights in the customer seating area.",
      "LED display lighting over the freezer bay.",
      "Separate signage circuit.",
      "Proposed 63 A distribution board with MCBs and earth leakage protection.",
      "Final electrical capacity according to connected equipment loads.",
    ],
  },
  {
    heading: "Air Conditioning and Ventilation",
    points: [
      "Provision for two 1.5-ton split AC units.",
      "AC mounting brackets.",
      "Condensate drain sleeves.",
      "Two high-level louvre ventilators.",
      "Low-level extract grille near the freezer bay.",
      "Exhaust fan provision.",
    ],
  },
  {
    heading: "Customer Seating",
    points: [
      "Dedicated indoor dining area.",
      "Two tables and four chairs in the proposed furniture package.",
      "Final furniture placement subject to approved circulation and equipment layout.",
      "Sliding-glass window provision as per final design.",
      "Neutral interior wall finishes.",
      "Warm customer-area lighting.",
    ],
  },
];

/** "Price basis", as written. */
const PRICE_BASIS = "Ex-works, standard configuration.";

/** "Included in the Price", as written. */
const INCLUDED: readonly string[] = [
  "Complete prefabricated steel structure.",
  "Insulated walls and roofing.",
  "Toughened glass frontage and entrance.",
  "Lockable rolling shutter.",
  "Illuminated signage fascia.",
  "Dedicated freezer installation bay.",
  "Refrigeration socket and drainage provisions.",
  "8 ft service counter.",
  "4 ft topping station.",
  "Soft-serve equipment provisions.",
  "Dip-well sink.",
  "Two-basin stainless steel wash sink.",
  "Separate hand-wash basin.",
  "Storage shelves and cupboard.",
  "Menu-board mounting rail.",
  "Anti-skid tiled flooring.",
  "Two tables and four chairs, subject to layout approval.",
  "Internal electrical wiring and lighting.",
  "Internal plumbing and drainage.",
  "Provision for two split AC units.",
  "Interior and exterior finishing.",
];

/** "Not Included in the Price", as written. */
const NOT_INCLUDED: readonly string[] = [
  "Ice cream display freezers.",
  "Dipping cabinets.",
  "Chest freezers.",
  "Soft-serve machine.",
  "Waffle and dessert preparation equipment.",
  "Air-conditioning units.",
  "POS machine and computer.",
  "Commercial equipment and utensils.",
  "Ice cream, toppings and consumable stock.",
  "Brand signage lettering and graphics.",
  "Civil foundation work.",
  "External utility connections.",
  "Transportation, unloading and placement.",
];

/** The sentence after "Not Included in the Price", as written. */
const TRANSPORT_NOTE = "Transportation and unloading charges are confirmed separately according to the delivery location.";

/** "Suitable Business Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Ice cream brands and franchises.",
  "Independent ice cream businesses.",
  "Gelato businesses.",
  "Frozen dessert businesses.",
  "Soft-serve ice cream counters.",
  "Dessert and takeaway businesses.",
  "Resorts and holiday destinations.",
  "Parks and recreational spaces.",
  "Highway commercial premises.",
  "Petrol stations.",
  "Tourist destinations.",
  "Shopping complexes.",
  "Residential townships.",
];

/** "Benefits of a Portable Ice Cream Parlour": each heading and its paragraph, as written. */
const BENEFITS: readonly { heading: string; text: string }[] = [
  {
    heading: "Refrigeration-Ready Design",
    text: "Dedicated electrical circuits and condensate drainage provisions support the installation of commercial refrigeration equipment.",
  },
  {
    heading: "Professional Customer Experience",
    text: "The premium glass frontage, serving counter and comfortable seating area create an attractive commercial environment.",
  },
  {
    heading: "Hygienic Preparation Areas",
    text: "Stainless steel-lined wet areas, washing facilities and drained tiled flooring simplify routine cleaning and maintenance.",
  },
  {
    heading: "Customisable Interior",
    text: "Freezer placement, furniture, equipment positions and signage can be adjusted according to business and franchise requirements before production.",
  },
  {
    heading: "Insulated Construction",
    text: "Insulated walls and roofing help reduce heat transfer, while dedicated air-conditioning provisions support indoor climate management.",
  },
  {
    heading: "Relocatable Commercial Space",
    text: "The structure can be relocated to another suitable site after disconnecting its external utility services.",
  },
];

/**
 * "Order and Delivery Process": each step's bold lead and its text, as written, but for the manufacturing
 * step. The owner, 2026-12-24: "Keep manufacturing and dispatch wording quotation-based, without unconfirmed
 * delivery commitments". So the copy's "15–20 working days" estimate is replaced by the quotation-based
 * sentence the live Portable Flower Shop page uses.
 */
const ORDER_PROCESS: readonly { step: string; text: string }[] = [
  { step: "Submit your enquiry:", text: "Share your delivery PIN code, site photographs and proposed equipment requirements." },
  {
    step: "Layout and quotation approval:",
    text: "We confirm the specifications, freezer arrangement, equipment circuits, furniture layout, transportation costs and manufacturing schedule.",
  },
  {
    step: "Site preparation:",
    text: "Prepare the foundation, water inlet, drainage and appropriate electrical supply according to the approved drawing.",
  },
  {
    step: "Factory manufacturing:",
    text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
  },
  { step: "Transportation and placement:", text: "The completed unit is transported and positioned on the prepared foundation." },
  {
    step: "Handover:",
    text: "Complete the agreed installation and utility connections before installing and commissioning the refrigeration equipment.",
  },
];

/** The owner's FAQs, in order, as written, but for the last one (its price is the record's, below). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Are the ice cream freezers included in the price?",
    a: "No. The package includes the freezer bay, electrical connections and condensate drainage provisions. Customers can choose suitable commercial freezers separately.",
  },
  {
    q: "Why are separate refrigeration circuits provided?",
    a: "Commercial refrigeration equipment has specific electrical loads, including compressor starting currents. Individual circuit protection helps isolate equipment faults and supports appropriate electrical load management.",
  },
  {
    q: "How many freezers can be installed?",
    a: "The standard package provides an 8 ft freezer bay. The final number depends on the width, ventilation requirements and servicing clearances of the selected equipment.",
  },
  {
    q: "Are two air-conditioning units necessary?",
    a: "The package provides connections for two 1.5-ton split AC units. The actual cooling capacity should be selected according to the local climate, glazing, refrigeration equipment and customer occupancy.",
  },
  {
    q: "Can the design be customised for a franchise brand?",
    a: "Yes. The exterior colour, signage fascia, freezer arrangement, service counter and interior layout can be customised according to the franchise brand's approved requirements.",
  },
  {
    q: "Can a waffle or dessert preparation station be added?",
    a: "Yes. Additional equipment points, preparation surfaces and ventilation can be configured according to the equipment requirements and quoted separately where necessary.",
  },
  {
    q: "Is customer seating included?",
    a: "The proposed package includes two tables and four chairs, subject to the final approved interior layout.",
  },
  {
    q: "Does the flooring accommodate melted ice cream and spills?",
    a: "The anti-skid tiled flooring and integrated drainage are designed to support regular cleaning and management of spills.",
  },
  {
    q: "Can the unit be relocated?",
    a: "Yes. After disconnecting the external utility connections and preparing the equipment for transport, the unit can be moved to another suitable location.",
  },
];

/** The copy's last FAQ: its question as written, and its answer with the record's GST-inclusive price. */
const GST_FAQ_QUESTION = "Is the price inclusive of GST?";
const gstFaqAnswer = (price: QuoteOnlyPackagePrice): string =>
  `Yes. The approved standard package price of ${packagePriceInclGst(price)} includes ${GST_PERCENT_LABEL} GST.`;

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "font-display text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

/**
 * `packagePrice` is for tests only (null = no record). The page passes nothing and gets the price box's own
 * record (ProductDetailServer: quoteOnlyPackagePrice(sku, purchasable)), none once the parlour is sold online.
 */
export const PortableIceCreamParlourContent = ({
  packagePrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null,
}: {
  packagePrice?: QuoteOnlyPackagePrice | null;
}) => {
  const faqs = packagePrice ? [...FAQS, { q: GST_FAQ_QUESTION, a: gstFaqAnswer(packagePrice) }] : FAQS;
  return (
    <div className="space-y-16">
      <section id="standard-interior-layout" aria-labelledby="standard-interior-layout-heading">
        <h2 id="standard-interior-layout-heading" className={HEADING}>
          Standard Interior Layout
        </h2>
        {/* On phones each row stacks as the area, then its configuration, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Ice Cream Parlour’s standard interior layout: each area and its configuration</caption>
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

      <section id="construction-and-material-specifications" aria-labelledby="construction-and-material-specifications-heading">
        <h2 id="construction-and-material-specifications-heading" className={HEADING}>
          Construction and Material Specifications
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {CONSTRUCTION.map((block) => (
            <div key={block.heading} data-construction-block={block.heading} className="bg-card rounded-xl shadow-card border border-border p-5 sm:p-6">
              <h3 className={SUBHEADING}>{block.heading}</h3>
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
        {packagePrice && (
          <div data-price-table={SLUG} className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="sr-only">The Portable Ice Cream Parlour’s standard package price before GST, the GST and the total including GST</caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Description</th>
                  <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 font-normal text-muted-foreground">{PRICE_TABLE_ITEM}</th>
                  <td className="whitespace-nowrap py-3 pl-4 text-right text-muted-foreground">{formatINR(packagePrice.basePrice)}</td>
                </tr>
                <tr className="border-b border-border">
                  <th scope="row" className="py-3 pr-4 font-normal text-muted-foreground">{`GST @ ${GST_PERCENT_LABEL}`}</th>
                  <td className="whitespace-nowrap py-3 pl-4 text-right text-muted-foreground">{formatINR(gstAmount(packagePrice.basePrice))}</td>
                </tr>
                <tr>
                  <th scope="row" className={`py-3 pr-4 ${STRONG}`}>Total price including GST</th>
                  <td className={`whitespace-nowrap py-3 pl-4 text-right ${STRONG}`}>{packagePriceInclGst(packagePrice)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
        <p data-price-basis={SLUG} className="mt-4 text-muted-foreground">
          <strong className={STRONG}>Price basis:</strong> {PRICE_BASIS}
        </p>

        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className={SUBHEADING}>Included in the Price</h3>
            <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
              {INCLUDED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={SUBHEADING}>Not Included in the Price</h3>
            <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
              {NOT_INCLUDED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6 text-muted-foreground">{TRANSPORT_NOTE}</p>
      </section>

      <section id="suitable-business-applications" aria-labelledby="suitable-business-applications-heading">
        <h2 id="suitable-business-applications-heading" className={HEADING}>
          Suitable Business Applications
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {APPLICATIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="ice-cream-parlour-benefits" aria-labelledby="ice-cream-parlour-benefits-heading">
        <h2 id="ice-cream-parlour-benefits-heading" className={HEADING}>
          Benefits of a Portable Ice Cream Parlour
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {BENEFITS.map((b) => (
            <div key={b.heading} className="bg-card rounded-xl shadow-card border border-border p-5 sm:p-6">
              <h3 className={SUBHEADING}>{b.heading}</h3>
              <p className="text-muted-foreground">{b.text}</p>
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
      </section>

      <section id="portable-ice-cream-parlour-faq" aria-labelledby="portable-ice-cream-parlour-faq-heading">
        <h2 id="portable-ice-cream-parlour-faq-heading" className={HEADING}>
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
export const ICE_CREAM_PARLOUR_INTERIOR_LAYOUT = INTERIOR_LAYOUT;
export const ICE_CREAM_PARLOUR_CONSTRUCTION = CONSTRUCTION;
export const ICE_CREAM_PARLOUR_PRICE_TABLE_ITEM = PRICE_TABLE_ITEM;
export const ICE_CREAM_PARLOUR_PRICE_BASIS = PRICE_BASIS;
export const ICE_CREAM_PARLOUR_INCLUDED = INCLUDED;
export const ICE_CREAM_PARLOUR_NOT_INCLUDED = NOT_INCLUDED;
export const ICE_CREAM_PARLOUR_TRANSPORT_NOTE = TRANSPORT_NOTE;
export const ICE_CREAM_PARLOUR_APPLICATIONS = APPLICATIONS;
export const ICE_CREAM_PARLOUR_BENEFITS = BENEFITS;
export const ICE_CREAM_PARLOUR_ORDER_PROCESS = ORDER_PROCESS;
export const ICE_CREAM_PARLOUR_FAQS = FAQS;
export const ICE_CREAM_PARLOUR_GST_FAQ_QUESTION = GST_FAQ_QUESTION;
