import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { formatINR, GST_PERCENT_LABEL, gstAmount } from "@/lib/pricing/gst";

/**
 * Portable Flower Shop, 10 × 10 ft (id 84, POC-PFS-1010): the owner's page copy, 2026-12-24, below the gallery.
 *
 * The "Product Overview" is the product description (beside the gallery), the "Key Features" are the page's
 * Key Features list and the "Technical Specification Table" is the page's Specifications table (products.ts),
 * which the page template renders above this component. The standard package price, with its GST breakdown,
 * the price basis and what is confirmed for the delivery PIN code, is in the price box beside the gallery
 * (quoteOnlyPackagePrices.ts). This component holds the rest of the owner's copy, word for word and in the
 * owner's order: "Standard Interior Layout", "Construction and Material Specifications", "Standard Package
 * Price" with "Included in the Price" and "Not Included in the Price", "Suitable Applications", "Benefits of a
 * Portable Flower Shop", "Order and Delivery Process" (with the page's one Request a Quote button) and the nine
 * FAQs.
 *
 * OWNER'S CORRECTIONS, 2026-12-24, matching the specification to the four views: the fold-out awning is a
 * fixed front canopy (its projection as per the approved drawing, with no opening mechanism or folded
 * position); the outdoor display shelf and the rolling shutter are not part of the standard package and are
 * listed under "Not Included in the Price" as optional, quoted separately (the owner's final decisions); the
 * two rear louvre ventilators stay. The manufacturing step names no period (the schedules are confirmed in the
 * written quotation), and transportation, unloading and positioning charges are confirmed for the delivery
 * PIN code. The price is unchanged.
 *
 * PRICE: the copy's price table and its GST answer show the price box's own record: flowerShopPackagePrice()
 * makes the same call ProductDetailServer makes for the price box (quoteOnlyPackagePrice with the SKU and
 * whether it is sold online), and the table's three rows are that record's stored amount, its GST and its
 * GST-inclusive total, from the one GST arithmetic the whole site uses. So the figures can never differ, and
 * this file types no figure. The page renders the component with no props, the one render-line form the
 * page-branch auto-updater accepts (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES). ENQUIRY-ONLY:
 * nothing here charges a price or makes the flower shop purchasable. src/data/portableFlowerShop.test.ts
 * guards it.
 */
const ID = "84";
const SKU = "POC-PFS-1010";
const SLUG = "portable-flower-shop";

/** The price box's record for this page (ProductDetailServer: quoteOnlyPackagePrice(sku, purchasable)); none once it is sold online. */
export const flowerShopPackagePrice = (): QuoteOnlyPackagePrice | null => quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null;

/** "Standard Interior Layout": each area and its configuration, as written with the owner's corrections (above). */
const INTERIOR_LAYOUT: readonly { area: string; configuration: string }[] = [
  { area: "Total floor area", configuration: "100 sq. ft." },
  { area: "Glass entrance", configuration: "3 ft clear opening" },
  { area: "Front display", configuration: "Full-height glass frontage" },
  { area: "Front canopy", configuration: "Fixed, projection as per approved drawing" },
  { area: "Wet preparation area", configuration: "4 × 10 ft" },
  { area: "Washing station", configuration: "Stainless steel conditioning sink with pull-out spray" },
  { area: "Bucket filling", configuration: "Separate water tap" },
  { area: "Bucket storage", configuration: "Two-tier shelf" },
  { area: "Chiller bay", configuration: "4 ft with 16 A socket and condensate drain" },
  { area: "Workstation", configuration: "4 ft bouquet and garland preparation bench" },
  { area: "Wrapping station", configuration: "Ribbon rail and wrap-roll holder" },
  { area: "Wall displays", configuration: "Three shelf tiers along the front portion of both side walls" },
  { area: "Billing station", configuration: "Counter ledge with POS socket and cash drawer space" },
];

/** "Construction and Material Specifications": each part and its points, as written with the owner's corrections (above). */
const CONSTRUCTION: readonly { part: string; points: readonly string[] }[] = [
  {
    part: "Structural Framework",
    points: [
      "Mild steel structural frame.",
      "50 × 50 mm MS columns.",
      "50 × 50 mm roof members.",
      "Protective primer and exterior paint finish.",
      "Final structural sections as per approved manufacturing drawing.",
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
    part: "Glass Frontage and Entrance",
    points: [
      "10 mm toughened glass frontage.",
      "Powder-coated aluminium glazing frames.",
      "Glass entrance door with closer.",
      "Dedicated front signage fascia.",
    ],
  },
  {
    part: "Front Canopy",
    points: [
      "Galvanised steel canopy framework.",
      "Metal sheet canopy cover.",
    ],
  },
  {
    part: "Flooring and Drainage",
    points: [
      "18 mm cement board over steel floor joists.",
      "Anti-skid ceramic tile flooring.",
      "Wet-area floor slope of 1:100 towards the floor trap.",
      "Leaf and debris strainer.",
      "Washable flooring suitable for regular flower preparation activities.",
    ],
  },
  {
    part: "Plumbing System",
    points: [
      "Stainless steel conditioning sink.",
      "Pull-out spray fitting.",
      "Dedicated bucket-filling tap.",
      "Water inlet connection.",
      "UPVC drainage piping.",
      "Single external drainage outlet.",
    ],
  },
  {
    part: "Electrical and Lighting",
    points: [
      "Concealed electrical wiring.",
      "Two LED panel lights.",
      "Two daylight-tone display lamps.",
      "Six electrical power points.",
      "Dedicated 16 A chiller socket.",
      "Distribution board with earth leakage protection.",
      "Provision for one 1-ton split AC.",
    ],
  },
  {
    part: "Ventilation",
    points: [
      "Two high-level rear louvre ventilators.",
      "Exhaust fan electrical provision.",
      "Air-conditioning provision for temperature management.",
    ],
  },
];

/** The first row of the copy's price table, as written. */
const PRICE_TABLE_ITEM = "Portable Flower Shop – 10 × 10 ft";

/** The copy's price basis, as written. */
const PRICE_BASIS = "Ex-works, standard configuration.";

/** "Included in the Price", as written with the owner's corrections (above). */
const INCLUDED: readonly string[] = [
  "Complete prefabricated steel structure.",
  "Insulated walls and roof.",
  "Toughened glass frontage and entrance.",
  "Fixed front canopy.",
  "Anti-skid tiled flooring with drainage.",
  "Stainless steel conditioning sink.",
  "Bucket-filling water tap.",
  "Chiller bay with electrical and drainage provisions.",
  "Bouquet preparation workstation.",
  "Ribbon rail and wrap-roll holder.",
  "Flower display shelves.",
  "Internal electrical wiring and lighting.",
  "Plumbing arrangements.",
  "Air-conditioning provision.",
  "Exterior and interior finishing.",
];

/**
 * "Not Included in the Price", as written; its last line names positioning, and the outdoor display shelf and
 * the rolling shutter are listed as optional, quoted separately (owner's final decisions, 2026-12-24).
 */
const NOT_INCLUDED: readonly string[] = [
  "Floral display chiller.",
  "Air-conditioning unit.",
  "Flowers, plants and stock.",
  "Flower buckets and decorative accessories.",
  "POS machine and computer.",
  "Custom signage lettering.",
  "Outdoor display shelf (optional, quoted separately).",
  "Rolling shutter (optional, quoted separately).",
  "Civil foundation work.",
  "External utility connections.",
  "Transportation, unloading and positioning.",
];

/** The sentence after "Not Included in the Price", in the owner's words of 2026-12-24. */
const TRANSPORT_NOTE = "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code.";

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Independent flower businesses.",
  "Florists and bouquet makers.",
  "Garland preparation businesses.",
  "Pooja flower sellers.",
  "Temple entrance flower counters.",
  "Hospital entrance flower businesses.",
  "Wedding and function hall flower counters.",
  "Nursery and cut-flower sales points.",
  "Residential township flower businesses.",
  "Roadside and commercial market florists.",
];

/** "Benefits of a Portable Flower Shop": each benefit and its sentence, as written. */
const BENEFITS: readonly { title: string; text: string }[] = [
  {
    title: "Quick Installation",
    text: "Factory-built construction reduces the on-site work required to establish a permanent-looking flower business.",
  },
  {
    title: "Professional Product Display",
    text: "The glass frontage and dedicated display shelves provide visibility for flower arrangements, bouquets and potted plants.",
  },
  {
    title: "Easy Cleaning",
    text: "The tiled wet floor, drainage system and stainless steel sink simplify daily cleaning and flower preparation.",
  },
  {
    title: "Floral Refrigeration Provision",
    text: "The dedicated chiller bay allows customers to install suitable refrigeration equipment for their flower inventory.",
  },
  {
    title: "Compact Business Space",
    text: "The 100 sq. ft. layout makes efficient use of available commercial land.",
  },
  {
    title: "Relocatable Construction",
    text: "The unit can be disconnected, transported and positioned at another suitable location if business requirements change.",
  },
];

/** "Order and Delivery Process": each step's lead and its sentence, in order; the manufacturing sentence is the owner's of 2026-12-24. */
const ORDER_PROCESS: readonly { step: string; text: string }[] = [
  { step: "Submit your enquiry:", text: "Share your delivery PIN code, site photographs and business requirements." },
  {
    step: "Quotation and layout confirmation:",
    text: "We confirm the package price, specifications, transportation costs and delivery schedule.",
  },
  {
    step: "Site preparation:",
    text: "Prepare the required foundation, water connection, drainage and electrical supply according to the approved drawing.",
  },
  { step: "Manufacturing:", text: "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability." },
  { step: "Delivery and placement:", text: "The unit is transported to your site and positioned on the prepared foundation." },
  {
    step: "Handover:",
    text: "Complete the agreed installation and connection work before fitting your floral equipment and stocking the unit.",
  },
];

/**
 * The owner's FAQs, in order, as written; the potted-plants answer no longer names the outdoor display shelf
 * (owner, 2026-12-24). The ninth, on GST, names the price, so it is built from the record (gstFaq).
 */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Why does the flower shop have tiled flooring and drainage?",
    a: "Flower preparation involves changing bucket water, cutting stems, watering plants and cleaning. The anti-skid ceramic flooring and integrated drain help maintain a clean and practical working environment.",
  },
  {
    q: "Is the floral display chiller included?",
    a: "No. A dedicated 4 ft chiller bay, 16 A power socket and condensate drain are included. Customers can purchase a suitable floral display chiller separately.",
  },
  {
    q: "Can flowers be stored during hot weather?",
    a: "The insulated walls and roof help reduce heat transfer. Air-conditioning and suitable floral refrigeration can be installed according to the type of flowers and storage requirements.",
  },
  {
    q: "Can I sell potted plants along with flowers?",
    a: "Yes. The internal lower shelves can accommodate suitable potted plants. Larger configurations can be manufactured according to your requirements.",
  },
  {
    q: "Is the workstation suitable for garland making?",
    a: "Yes. The 4 ft workstation includes a preparation surface, ribbon rail, wrapping material holder and storage space suitable for bouquet and garland preparation.",
  },
  {
    q: "Can the exterior colour be customised?",
    a: "Yes. Exterior colours, decorative cladding and signage designs can be customised before manufacturing.",
  },
  {
    q: "Can the Portable Flower Shop be relocated?",
    a: "Yes. After disconnecting water, drainage and electrical services, the unit can be lifted and transported to another suitable location.",
  },
  {
    q: "Is air conditioning included?",
    a: "No. Provision for a 1-ton split AC is included, but the air-conditioning equipment is excluded.",
  },
];

/** The copy's ninth FAQ, with the price box's own GST-inclusive figure. */
const gstFaq = (price: QuoteOnlyPackagePrice): { q: string; a: string } => ({
  q: "Does the price include GST?",
  a: `Yes. The standard package price of ${packagePriceInclGst(price)} includes ${GST_PERCENT_LABEL} GST.`,
});

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "font-display text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";
const CARD = "bg-card rounded-xl shadow-card border border-border";

/** `packagePrice` is for tests only (null = no record); the page passes nothing and gets the price box's record. */
export const PortableFlowerShopContent = ({ packagePrice = flowerShopPackagePrice() }: { packagePrice?: QuoteOnlyPackagePrice | null }) => {
  const faqs = packagePrice ? [...FAQS, gstFaq(packagePrice)] : FAQS;
  return (
    <div className="space-y-16">
      <section id="standard-interior-layout" aria-labelledby="standard-interior-layout-heading">
        <h2 id="standard-interior-layout-heading" className={HEADING}>
          Standard Interior Layout
        </h2>
        {/* On phones each row stacks as the area, then its configuration, so nothing scrolls sideways. */}
        <div className={`${CARD} px-4 sm:px-6`}>
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Flower Shop’s standard interior layout: each area and its configuration</caption>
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
            <div key={block.part} data-construction-part={block.part} className={`${CARD} p-5 sm:p-6`}>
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
        {packagePrice && (
          <div data-price-table={SLUG} className={`${CARD} mb-4 px-4 sm:px-6`}>
            <table className="w-full text-left text-sm sm:text-base">
              <caption className="sr-only">The Portable Flower Shop’s standard package price, its GST and the total including GST</caption>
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
            <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
              {INCLUDED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={SUBHEADING}>Not Included in the Price</h3>
            <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
              {NOT_INCLUDED.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6 text-muted-foreground">{TRANSPORT_NOTE}</p>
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

      <section id="flower-shop-benefits" aria-labelledby="flower-shop-benefits-heading">
        <h2 id="flower-shop-benefits-heading" className={HEADING}>
          Benefits of a Portable Flower Shop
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
          aria-label="Request a Quote for the Portable Flower Shop"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="portable-flower-shop-faq" aria-labelledby="portable-flower-shop-faq-heading">
        <h2 id="portable-flower-shop-faq-heading" className={HEADING}>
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
export const FLOWER_SHOP_INTERIOR_LAYOUT = INTERIOR_LAYOUT;
export const FLOWER_SHOP_CONSTRUCTION = CONSTRUCTION;
export const FLOWER_SHOP_PRICE_TABLE_ITEM = PRICE_TABLE_ITEM;
export const FLOWER_SHOP_PRICE_BASIS = PRICE_BASIS;
export const FLOWER_SHOP_INCLUDED = INCLUDED;
export const FLOWER_SHOP_NOT_INCLUDED = NOT_INCLUDED;
export const FLOWER_SHOP_TRANSPORT_NOTE = TRANSPORT_NOTE;
export const FLOWER_SHOP_APPLICATIONS = APPLICATIONS;
export const FLOWER_SHOP_BENEFITS = BENEFITS;
export const FLOWER_SHOP_ORDER_PROCESS = ORDER_PROCESS;
export const FLOWER_SHOP_FAQS = FAQS;
