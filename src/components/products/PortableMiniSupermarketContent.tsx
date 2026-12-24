import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Mini Supermarket, 40 × 12 ft, Fitted Shelving (id 82, POC-PMS-4012): the owner's page copy,
 * 2026-12-24, below the gallery.
 *
 * The overview is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the construction and technical specifications are the page's Specifications table
 * (products.ts), which the page template renders directly above this component; the copy's note under that
 * table opens this component, so it sits under the table. The standard package price, with what it covers
 * and what is quoted separately, is in the price box beside the gallery (quoteOnlyPackagePrices.ts). This
 * component holds the rest of the owner's copy, in the owner's order: "Internal Layout", "Sales Floor and
 * Shelving", "Billing Counter Area", "Chiller and Freezer Provision", "Stock Room", "Standard Package
 * Includes", "Items Not Included", "Price and Delivery", "Suitable Applications", "Order and Installation
 * Process", the seven FAQs and "Request a Site Quotation" with its "Request a Site Quote" button.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-24: "Match the pictures"). The copy placed the entrance on a 12 ft
 * end, with wall shelving along both long walls, a rear stock room and a rear service entrance. The three
 * outside views show the glass frontage and the double door along the 40 ft side, with a plain rear wall.
 * So only the lines that name a position change: the entrance row names the 40 ft side, the wall shelving
 * runs along the back wall and the far end wall, the stock room is at one end with its service entrance in
 * that end wall, and the security FAQ names the stock-room service door. Every other line is word for word.
 * What the views show that the package leaves out, and what no view shows, is said once, in the gallery
 * note (productGalleryNotes).
 *
 * PRICE: the "Price and Delivery" sentence shows the same record as the price box (quoteOnlyPackagePrice,
 * the call ProductDetailServer makes), so the two figures can never differ; this file types no figure, and
 * the sentence is left out once the SKU is sold online. ENQUIRY-ONLY: nothing here charges a price or makes
 * the supermarket purchasable. src/data/portableMiniSupermarket.test.ts guards it.
 */
const ID = "82";
const SKU = "POC-PMS-4012";
const SLUG = "portable-mini-supermarket";

/** The copy's note under its "Construction and Technical Specifications" table, as written. */
const SPECIFICATIONS_NOTE =
  "Structural sections, flooring loads, electrical capacities, foundation arrangements and final layouts are subject to approved technical drawings and site requirements.";

/** "Internal Layout": each area, its dimensions and features; the Entrance and Stock room rows are matched to the pictures. */
const INTERNAL_LAYOUT: readonly { area: string; dimensions: string; features: string }[] = [
  { area: "Entrance", dimensions: "6 ft proposed clear opening", features: "Double sliding glass door in the glass frontage on the 40 ft side" },
  { area: "Billing area", dimensions: "Two 5 ft counters", features: "POS provisions, cash drawer space and bag shelves" },
  { area: "Sales floor", dimensions: "28 × 12 ft", features: "Wall shelving and central gondola" },
  { area: "Central gondola", dimensions: "20 ft long", features: "Double-sided adjustable shelving" },
  { area: "Chiller bay", dimensions: "8 ft long", features: "Electrical and condensate drainage provisions" },
  { area: "Stock room", dimensions: "6 × 12 ft", features: "Storage racks and a service entrance in the end wall" },
  { area: "Signage band", dimensions: "2 ft high", features: "Illuminated front signage panel" },
];

/** The note under "Internal Layout", as written. */
const INTERNAL_LAYOUT_NOTE =
  "Final aisle widths, shelving capacity and counter positions are confirmed through the approved floor layout.";

/** "Sales Floor and Shelving": the introduction, "Standard shelving includes:", the list and the closing line. */
const SALES_FLOOR = {
  intro: "The supermarket's sales area is arranged for convenient product display and customer movement.",
  lead: "Standard shelving includes:",
  items: [
    "Wall-mounted shelving along the back wall and the far end wall.",
    "Proposed 5 ft high wall shelving with five adjustable tiers.",
    "20 ft long double-sided central gondola.",
    "Proposed 4 ft 6 in gondola height.",
    "Powder-coated steel construction.",
    "Adjustable merchandise display tiers.",
    "Factory-fitted shelving and anchoring arrangements.",
    "Proposed 3 ft customer aisles, subject to the final layout.",
  ],
  closing:
    "The shelving is suitable for displaying packaged groceries, toiletries, household goods and everyday consumer products, within the approved loading capacity.",
} as const;

/** "Billing Counter Area", as written. */
const BILLING_COUNTERS = {
  intro: "Two 5 ft billing counters are positioned near the main entrance.",
  lead: "Each counter includes:",
  items: [
    "Billing countertop.",
    "Bag storage shelf.",
    "Cash drawer space.",
    "Electrical provision for POS equipment.",
    "Barcode scanner provision.",
  ],
  closing: "POS machines, computers, printers and barcode scanners are not included in the standard package.",
} as const;

/** "Chiller and Freezer Provision", as written. */
const CHILLER_BAY = {
  intro: "An 8 ft dedicated chiller bay is provided along the sales floor.",
  lead: "The area includes:",
  items: [
    "Three proposed 16 A electrical points.",
    "Condensate drain sleeve.",
    "Space for upright commercial coolers.",
    "Provision for a deep freezer.",
  ],
  closing:
    "Coolers and freezers are supplied separately according to customer requirements. Electrical capacity is confirmed against the selected equipment.",
} as const;

/** "Stock Room": its position and service entrance are matched to the pictures. */
const STOCK_ROOM = {
  intro: "The 6 × 12 ft stock room at one end of the cabin provides a separate area for inventory management and incoming deliveries.",
  lead: "It includes:",
  items: [
    "Storage racking along two walls.",
    "Service entrance in the end wall.",
    "Internal access from the sales floor.",
    "Sliding ventilation windows with mesh.",
    "Exhaust fan provision.",
  ],
} as const;

/** "Standard Package Includes", as written; the stock room and its entrance lose "Rear" (matched to the pictures). */
const PACKAGE_INCLUDES: readonly string[] = [
  "Complete 40 × 12 ft prefabricated supermarket cabin.",
  "Insulated wall and roof panels.",
  "Toughened glass frontage.",
  "Double sliding glass entrance door.",
  "Lockable front rolling shutter.",
  "Wall-mounted merchandise shelving.",
  "Double-sided central gondola shelving.",
  "Two billing counters.",
  "Stock room with steel storage racks.",
  "Chiller bay wiring and drainage provisions.",
  "LED interior lighting.",
  "Standard electrical wiring and distribution board.",
  "Four CCTV wiring provisions.",
  "Air conditioning mounting and electrical provisions.",
  "Illuminated front signage panel.",
  "Stock room service entrance.",
  "Standard internal flooring and finishes.",
];

/** "Items Not Included", then its closing line, as written. */
const NOT_INCLUDED: readonly string[] = [
  "Commercial coolers and refrigerators.",
  "Deep freezers.",
  "Air conditioning units.",
  "POS machines and billing equipment.",
  "Barcode scanners.",
  "CCTV cameras and recording equipment.",
  "Grocery stock and merchandise.",
  "Business branding and signage lettering.",
  "External power connections.",
  "Site foundation work.",
  "Transportation, unloading and placement.",
];
const NOT_INCLUDED_NOTE = "Additional equipment and services can be quoted separately.";

/** "Price and Delivery": the three sentences after the price sentence, as written. */
const PRICE_AND_DELIVERY: readonly string[] = [
  "As this is a 12 ft wide cabin, transportation charges are confirmed with the transporter according to the delivery route, vehicle requirements and applicable permissions.",
  "Unloading, crane placement and installation are quoted separately.",
  "Manufacturing, dispatch and delivery timelines are confirmed in your written quotation.",
];

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Township and residential community supermarkets.",
  "Grocery businesses.",
  "Convenience stores.",
  "Industrial campus grocery facilities.",
  "Factory staff welfare stores.",
  "Gated community stores.",
  "Commercial developments.",
  "Grocery chain franchises.",
  "Educational and institutional campuses.",
  "Highway commercial facilities.",
  "Temporary grocery outlets on leased land.",
];

/** "Order and Installation Process", as written. */
const ORDER_PROCESS: readonly string[] = [
  "Share your delivery PIN code, site photographs and available installation space.",
  "Confirm the desired shelving layout, billing counters and refrigeration requirements.",
  "Review transportation access, site preparation and electrical supply requirements.",
  "Approve the quotation and manufacturing drawings.",
  "Prepare the foundation or support pads according to the approved design.",
  "Manufacture and fit the supermarket cabin.",
  "Transport, unload and position the unit at the prepared site.",
  "Complete the agreed connections and hand over the cabin for equipment installation and stocking.",
];

/** The owner's seven FAQs, in order; the security answer names the stock-room service door (matched to the pictures). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How much merchandise can the supermarket accommodate?",
    a: "The cabin includes wall shelving, double-sided central gondola shelving and separate stock-room racking. Final merchandise capacity depends on the approved shelving dimensions and load ratings.",
  },
  {
    q: "Can I customize the shelving layout?",
    a: "Yes. Shelving arrangements, billing counter positions, chiller space and stock-room fittings can be customized before manufacturing.",
  },
  {
    q: "Can the floor support loaded shelving and commercial freezers?",
    a: "The floor structure is designed according to the approved shelving and equipment requirements. Final load capacities are confirmed against the selected merchandise and refrigeration equipment.",
  },
  {
    q: "Are refrigerators and freezers included in the price?",
    a: "No. The standard package includes the electrical and drainage provisions. Refrigeration equipment is quoted separately.",
  },
  {
    q: "Does the supermarket have security features?",
    a: "The cabin includes a lockable rolling shutter, a stock-room service door and four CCTV wiring provisions. Additional security equipment can be supplied on request.",
  },
  {
    q: "Can it be installed in a residential community or factory campus?",
    a: "Yes, subject to suitable site access, foundation arrangements, electrical supply and applicable property permissions.",
  },
  {
    q: "Can the supermarket be relocated?",
    a: "The unit is designed for possible relocation following an approved lifting and transportation procedure. Merchandise and loose equipment must be removed before transportation.",
  },
];

/** "Request a Site Quotation", as written. */
const SITE_QUOTATION =
  "Contact us with your preferred supermarket layout, equipment requirements and delivery location for a detailed quotation.";

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** A section of the copy made of an introduction, a lead-in line, a list and an optional closing line. */
const ListSection = ({
  id,
  heading,
  block,
}: {
  id: string;
  heading: string;
  block: { intro: string; lead: string; items: readonly string[]; closing?: string };
}) => (
  <section id={id} aria-labelledby={`${id}-heading`}>
    <h2 id={`${id}-heading`} className={HEADING}>
      {heading}
    </h2>
    <div className="space-y-4 text-muted-foreground">
      <p>{block.intro}</p>
      <p>{block.lead}</p>
      <ul className="list-disc space-y-3 pl-5">
        {block.items.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      {block.closing && <p>{block.closing}</p>}
    </div>
  </section>
);

export const PortableMiniSupermarketContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      {/* The copy's note under its specification table: pulled up to sit under the template's Specifications table. */}
      <p data-specifications-note={SLUG} className="-mt-10 text-sm text-muted-foreground">
        {SPECIFICATIONS_NOTE}
      </p>

      <section id="internal-layout" aria-labelledby="internal-layout-heading">
        <h2 id="internal-layout-heading" className={HEADING}>
          Internal Layout
        </h2>
        {/* On phones each row stacks as the area, its dimensions, then its features, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Mini Supermarket’s internal layout: each area, its dimensions and its features</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Dimensions</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Features</th>
              </tr>
            </thead>
            <tbody>
              {INTERNAL_LAYOUT.map((row) => (
                <tr key={row.area} data-internal-layout-row={row.area} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                    {row.area}
                  </th>
                  <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">{row.dimensions}</td>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">{row.features}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{INTERNAL_LAYOUT_NOTE}</p>
      </section>

      <ListSection id="sales-floor-and-shelving" heading="Sales Floor and Shelving" block={SALES_FLOOR} />
      <ListSection id="billing-counter-area" heading="Billing Counter Area" block={BILLING_COUNTERS} />
      <ListSection id="chiller-and-freezer-provision" heading="Chiller and Freezer Provision" block={CHILLER_BAY} />
      <ListSection id="stock-room" heading="Stock Room" block={STOCK_ROOM} />

      <section id="standard-package" aria-labelledby="standard-package-heading">
        <h2 id="standard-package-heading" className={HEADING}>
          Standard Package Includes
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {PACKAGE_INCLUDES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="items-not-included" aria-labelledby="items-not-included-heading">
        <h2 id="items-not-included-heading" className={HEADING}>
          Items Not Included
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {NOT_INCLUDED.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-4 text-muted-foreground">{NOT_INCLUDED_NOTE}</p>
      </section>

      <section id="price-and-delivery" aria-labelledby="price-and-delivery-heading">
        <h2 id="price-and-delivery-heading" className={HEADING}>
          Price and Delivery
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {price && (
            <p data-pricing-sentence={SLUG}>
              <strong className={STRONG}>{`Standard package price: ${packagePriceInclGst(price)} inclusive of GST.`}</strong>
            </p>
          )}
          {PRICE_AND_DELIVERY.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="suitable-applications" aria-labelledby="suitable-applications-heading">
        <h2 id="suitable-applications-heading" className={HEADING}>
          Suitable Applications
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {APPLICATIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="order-and-installation-process" aria-labelledby="order-and-installation-process-heading">
        <h2 id="order-and-installation-process-heading" className={HEADING}>
          Order and Installation Process
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {ORDER_PROCESS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section id="mini-supermarket-faq" aria-labelledby="mini-supermarket-faq-heading">
        <h2 id="mini-supermarket-faq-heading" className={HEADING}>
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
        <p className="text-muted-foreground">{SITE_QUOTATION}</p>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Mini Supermarket"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const MINI_SUPERMARKET_SPECIFICATIONS_NOTE = SPECIFICATIONS_NOTE;
export const MINI_SUPERMARKET_INTERNAL_LAYOUT = INTERNAL_LAYOUT;
export const MINI_SUPERMARKET_INTERNAL_LAYOUT_NOTE = INTERNAL_LAYOUT_NOTE;
export const MINI_SUPERMARKET_SALES_FLOOR = SALES_FLOOR;
export const MINI_SUPERMARKET_BILLING_COUNTERS = BILLING_COUNTERS;
export const MINI_SUPERMARKET_CHILLER_BAY = CHILLER_BAY;
export const MINI_SUPERMARKET_STOCK_ROOM = STOCK_ROOM;
export const MINI_SUPERMARKET_PACKAGE_INCLUDES = PACKAGE_INCLUDES;
export const MINI_SUPERMARKET_NOT_INCLUDED = NOT_INCLUDED;
export const MINI_SUPERMARKET_NOT_INCLUDED_NOTE = NOT_INCLUDED_NOTE;
export const MINI_SUPERMARKET_PRICE_AND_DELIVERY = PRICE_AND_DELIVERY;
export const MINI_SUPERMARKET_APPLICATIONS = APPLICATIONS;
export const MINI_SUPERMARKET_ORDER_PROCESS = ORDER_PROCESS;
export const MINI_SUPERMARKET_FAQS = FAQS;
export const MINI_SUPERMARKET_SITE_QUOTATION = SITE_QUOTATION;
