import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Franchise Outlet, 20 × 10 ft (id 83, POC-PFO-2010): the owner's page copy, 2026-12-24, below the
 * gallery.
 *
 * The overview is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the construction and technical specifications are the page's Specifications table
 * (products.ts), which the page template renders above this component. The standard package price, with what
 * it covers and what is confirmed separately, is in the price box beside the gallery (quoteOnlyPackagePrices.ts).
 * This component holds the rest of the owner's copy, word for word and in the owner's order: the sentence that
 * closes the specifications, "Internal Layout", "Customer Service Counter", "Back-of-House Preparation Area",
 * "Delivery Collection Hatch", "Branding Fascia", "Standard Package Includes", "Items Not Included", "Price and
 * Delivery", "Suitable Applications", "Customization Options", "Order and Installation Process", the six FAQs
 * and "Request a Quotation" with its button.
 *
 * OWNER'S INSTRUCTIONS OF 2026-12-24 (after the copy), applied here:
 *   - The fixed GST-inclusive display price (the price-box record) is approved; the outlet stays enquiry-only.
 *   - The wood-finish front cladding of the views is kept and included in that price ("Wood-Finish Front
 *     Cladding", a spec row, a key feature and a package line; the price is unchanged).
 *   - The food-franchise and non-food franchise fit-outs are shown as alternatives ("Fit-Out Configurations",
 *     after "Internal Layout"): the food-franchise configuration is the standard package the copy lists, at
 *     the standard package price; the non-food configuration, which the views show, is priced in the written
 *     quotation (the copy's FAQ: "Revised configurations are quoted separately"). No approved inclusion is
 *     removed: the non-food column says which items the quotation confirms.
 *   - The shutter, menu-board rail, delivery hatch and back-of-house area, which the views do not show, are
 *     placed in their configuration and said to be out of view (here and in the gallery note).
 *   - "Price and Delivery" carries the owner's manufacturing and dispatch sentence word for word, and transport,
 *     unloading and positioning are confirmed separately by delivery PIN code and route.
 *
 * PRICE: the "Price and Delivery" line shows the price-box record, read with the same call the page template
 * makes for the price box (quoteOnlyPackagePrice of this SKU while it is not purchasable), so the two figures
 * can never differ; this file types no figure. The page template renders it as a bare
 * <PortableFranchiseOutletContent /> (the line the page-branch auto-updater accepts). ENQUIRY-ONLY: nothing
 * here charges a price or makes the outlet purchasable. src/data/portableFranchiseOutlet.test.ts guards it.
 */
const SLUG = "portable-franchise-outlet";
const ID = "83";
const SKU = "POC-PFO-2010";

/** The sentence after "Construction and Technical Specifications", as written. */
const SPECIFICATIONS_NOTE =
  "Final structural, electrical, ventilation, fire safety and equipment arrangements are subject to approved drawings and the intended business operations.";

/** "Internal Layout": each area, its proposed dimensions and its features, as written. */
const INTERNAL_LAYOUT: readonly { area: string; dimensions: string; features: string }[] = [
  { area: "Customer area", dimensions: "8 × 10 ft", features: "Glass frontage, entrance and standing ledge" },
  { area: "Service counter", dimensions: "8 ft long", features: "POS bay, sockets, cash drawer space and shelf" },
  { area: "Menu-board rail", dimensions: "8 ft long", features: "Mounting and concealed electrical provision" },
  { area: "Back-of-house", dimensions: "8 × 10 ft", features: "Food preparation and equipment space" },
  { area: "Preparation bench", dimensions: "6 ft long", features: "Stainless steel work surface" },
  { area: "Dry storage", dimensions: "3 × 3 ft", features: "Storage cupboard" },
  { area: "Delivery collection hatch", dimensions: "2 × 2 ft", features: "Service shelf and lockable shutter" },
  { area: "Front signage fascia", dimensions: "3 ft high", features: "Illuminated brand signage provision" },
  { area: "Hand-wash area", dimensions: "Integrated", features: "Wash basin" },
];

/** The sentence after the layout table, as written. */
const LAYOUT_NOTE = "The final layout can be adapted according to the approved franchise fit-out requirements.";

/** Above the layout table (owner, 2026-12-24): the table is the food-franchise configuration. */
const INTERNAL_LAYOUT_LEAD = "The layout below is the food-franchise configuration supplied in the standard package.";

/**
 * "Fit-Out Configurations" (owner, 2026-12-24): the food-franchise and non-food franchise fit-outs as
 * alternatives on the same cabin. The food column is the copy's standard package; the non-food column is
 * the configuration the views show, priced in the written quotation. The price row is rendered from the
 * price-box record, so this file types no figure.
 */
const FIT_OUT_INTRO: readonly string[] = [
  "The Portable Franchise Outlet is offered in two alternative fit-out configurations on the same 20 × 10 ft cabin.",
  "The food-franchise configuration is the standard package described on this page, at the standard package price.",
  "The non-food franchise configuration, shown in the images, uses the back-of-house area for stock and storage instead of food preparation. It is priced in your written quotation.",
];
const FIT_OUT_ROWS: readonly { item: string; food: string; nonFood: string }[] = [
  { item: "Cabin, insulated walls and roof, toughened glass frontage and entrance door", food: "Included", nonFood: "Included" },
  { item: "Rolling security shutter", food: "Included", nonFood: "Included" },
  { item: "Illuminated ACP branding fascia", food: "Included", nonFood: "Included" },
  { item: "Wood-finish front cladding", food: "Included", nonFood: "Included" },
  {
    item: "8 ft service counter with POS and electrical provisions",
    food: "Included, for ordering, billing and food collection",
    nonFood: "Included, as the billing counter",
  },
  { item: "Back-of-house area, 8 × 10 ft", food: "Food preparation area", nonFood: "Stock and storage area" },
  {
    item: "Preparation bench, two-basin sink, hand-wash basin, hood and duct provisions, fuel supply provision and refrigeration points",
    food: "Included",
    nonFood: "Kept or left out, as confirmed in your written quotation",
  },
  {
    item: "Menu-board mounting rail and delivery collection hatch",
    food: "Included",
    nonFood: "Kept or left out, as confirmed in your written quotation",
  },
  { item: "Dry storage cupboard", food: "Included", nonFood: "Included" },
  {
    item: "LED lighting, wiring and distribution board, air conditioning provision and standard finishes",
    food: "Included",
    nonFood: "Included",
  },
  { item: "Display shelving", food: "Optional, quoted separately", nonFood: "Optional, quoted separately" },
];
const FIT_OUT_PRICE_ITEM = "Price";
const FIT_OUT_QUOTED = "Confirmed in your written quotation";
const FIT_OUT_NOTES: readonly string[] = [
  "The images show the non-food configuration. The rolling security shutter, included in both configurations, is not visible in them, and nor are the food-franchise configuration's menu-board rail, delivery collection hatch and back-of-house preparation area.",
  "The display shelving, stock, computer screen, planters and fascia lettering shown in the images are not included in either configuration. Display shelving is available as an optional fit-out, quoted separately; POS systems, brand signage and stock are supplied by the franchise operator.",
];

/** "Customer Service Counter": the introduction, then "It includes:" and the list, as written. */
const SERVICE_COUNTER_INTRO =
  "The 8 ft service counter provides a dedicated area for customer ordering, billing and food collection.";
const SERVICE_COUNTER_INCLUDES: readonly string[] = [
  "Neutral laminate countertop.",
  "POS equipment space.",
  "Cash drawer provision.",
  "Under-counter storage shelf.",
  "Two 6 A electrical points.",
  "Two 16 A electrical points.",
  "Menu-board mounting rail above the counter.",
  "Concealed electrical provision for menu displays.",
];

/** "Back-of-House Preparation Area": the introduction, "It includes:", the list and the closing sentence, as written. */
const BACK_OF_HOUSE_INTRO =
  "The proposed 8 × 10 ft preparation area provides space for the franchise operator's food preparation equipment.";
const BACK_OF_HOUSE_INCLUDES: readonly string[] = [
  "6 ft stainless steel preparation bench.",
  "Two-basin stainless steel sink.",
  "Proposed 4 ft hood opening.",
  "Ventilation duct sleeve provision.",
  "Provision for a separately designed fuel supply arrangement, if required.",
  "Cold storage equipment space.",
  "Two proposed 16 A refrigeration points.",
  "Dry storage cupboard.",
  "Separate hand-wash basin.",
  "Washable interior wall finishes.",
];
const BACK_OF_HOUSE_NOTE =
  "Cooking appliances, extraction hood equipment, gas systems and refrigeration equipment are supplied separately according to the approved fit-out requirements.";

/** "Delivery Collection Hatch": the introduction, then "The hatch includes:" and the list, as written. */
const HATCH_INTRO = "A dedicated 2 × 2 ft service hatch is provided for takeaway orders and delivery collection.";
const HATCH_INCLUDES: readonly string[] = [
  "External service shelf.",
  "Lockable shutter.",
  "Convenient access from the preparation area.",
];

/** "Branding Fascia", as written. */
const BRANDING_FASCIA: readonly string[] = [
  "The front elevation includes a proposed 3 ft high illuminated aluminium composite panel fascia.",
  "The fascia is supplied in a neutral finish, allowing the franchise operator to install its own brand name, graphics, menu signage and other visual identity elements.",
];

/** "Wood-Finish Front Cladding" (owner, 2026-12-24: keep the cladding the views show, within the approved price). */
const FRONT_CLADDING: readonly string[] = [
  "Wood-finish WPC slatted cladding panels frame the glass frontage on both sides, from the floor line up to the fascia, as shown in the images.",
  "The cladding is included in the standard package price and in both fit-out configurations.",
];

/** "Standard Package Includes", as written. */
const PACKAGE_INCLUDES: readonly string[] = [
  "Complete prefabricated franchise outlet cabin.",
  "Insulated walls and roof.",
  "Toughened glass frontage and entrance door.",
  "Rolling security shutter.",
  "Illuminated ACP branding fascia.",
  "Wood-finish front cladding.",
  "8 ft service counter.",
  "POS and electrical provisions.",
  "Menu-board mounting rail.",
  "Stainless steel preparation bench.",
  "Two-basin sink.",
  "Kitchen hood and ducting provisions.",
  "Fuel supply provision, subject to approved design.",
  "Refrigeration equipment space and electrical provisions.",
  "Dry storage cupboard.",
  "Hand-wash basin.",
  "Delivery collection hatch.",
  "LED interior lighting.",
  "Standard electrical wiring and distribution board.",
  "Air conditioning provision.",
  "Standard interior and flooring finishes.",
];

/** "Items Not Included", then its closing sentence, as written. */
const NOT_INCLUDED: readonly string[] = [
  "Franchise-specific cooking equipment.",
  "Fryers, ovens, grills and beverage machines.",
  "Commercial extraction hood and exhaust equipment.",
  "LPG cylinders and gas supply equipment.",
  "Refrigerators and freezers.",
  "POS machines and billing systems.",
  "Digital menu displays.",
  "Air conditioning unit.",
  "Tables, chairs and additional furniture.",
  "Brand signage, logos and graphics.",
  "Fire extinguishers and additional fire protection equipment.",
  "External electrical, water and drainage connections.",
  "Site foundation work.",
  "Transportation, unloading and positioning.",
];
const NOT_INCLUDED_NOTE = "Additional equipment and customized franchise fittings are available through separate quotations.";

/**
 * "Price and Delivery": the sentences after the price line. Owner, 2026-12-24: the non-food configuration is
 * priced in the quotation; transport, unloading and positioning are confirmed separately by delivery PIN code
 * and route (the copy's "site conditions" kept); the manufacturing and dispatch sentence is the owner's, word
 * for word; and the copy's installation timeline stays with the quotation.
 */
const PRICE_AND_DELIVERY: readonly string[] = [
  "The non-food franchise configuration is priced in your written quotation.",
  "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code, route and site conditions.",
  "Manufacturing and dispatch schedules will be confirmed in your written quotation, based on the approved specifications and production availability.",
  "Installation timelines are also confirmed in your written quotation.",
];

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Quick-service food franchises.",
  "Ice cream and dessert franchises.",
  "Tea and beverage brands.",
  "Juice and smoothie businesses.",
  "Pizza and takeaway food brands.",
  "Pharmacy franchises.",
  "Cosmetics and personal care brands.",
  "Mobile accessories franchises.",
  "Petrol pump commercial facilities.",
  "Highway commercial outlets.",
  "College and hospital campuses.",
  "Residential communities and townships.",
];

/** "Customization Options": the introduction, "Available options include:", the list and the closing sentence, as written. */
const CUSTOMIZATION_INTRO = "The Portable Franchise Outlet can be customized according to the approved brand requirements.";
const CUSTOMIZATION_OPTIONS: readonly string[] = [
  "Custom front elevation.",
  "Brand-specific fascia design.",
  "Additional service counters.",
  "Display shelving.",
  "Customized electrical point positions.",
  "Specialized food preparation equipment.",
  "Additional refrigeration space.",
  "Alternative interior finishes.",
  "Additional storage units.",
  "Air conditioning installation.",
];
const CUSTOMIZATION_NOTE = "Customized configurations and additional equipment are quoted separately.";

/** "Order and Installation Process", as written. */
const ORDER_PROCESS: readonly string[] = [
  "Share your delivery PIN code, site photographs and franchise fit-out requirements.",
  "Review the proposed counter layout, branding fascia and equipment provisions.",
  "Confirm transportation, installation scope and pricing in writing.",
  "Approve manufacturing drawings and arrange suitable site preparation.",
  "Manufacture the cabin according to the agreed design.",
  "Transport and position the cabin at the approved site.",
  "Complete the agreed electrical and plumbing connections.",
  "The franchise's authorized fit-out team installs its equipment, signage and branding.",
];

/** The owner's FAQs, in order, as written; an answer of two paragraphs is two strings. */
const FAQS: readonly { q: string; a: readonly string[] }[] = [
  {
    q: "Can the outlet match my franchise brand's requirements?",
    a: [
      "Yes. We can review the brand's fit-out drawings and customize the cabin layout, service counter, menu-board positions and equipment provisions. Any additional costs are confirmed before manufacturing.",
    ],
  },
  {
    q: "Is brand signage included?",
    a: [
      "The standard package includes a blank illuminated fascia. Brand-specific logos, lettering and graphics are supplied separately.",
    ],
  },
  {
    q: "Can the cabin be used for non-food franchises?",
    a: [
      "Yes. The preparation area can be redesigned with display shelving, storage units or additional service counters for non-food businesses. Revised configurations are quoted separately.",
    ],
  },
  {
    q: "Are cooking equipment and extraction systems included?",
    a: [
      "No. The standard package includes the specified preparation bench, sink and equipment provisions. Cooking appliances, complete extraction systems and fuel supply equipment are supplied separately.",
      "The final installation must be designed and approved for the selected appliances and business operations.",
    ],
  },
  {
    q: "Can I install the outlet on leased land?",
    a: [
      "Yes, subject to the property owner's permission, suitable site conditions and any applicable local approvals.",
    ],
  },
  {
    q: "Can the franchise outlet be relocated?",
    a: [
      "The cabin is designed for possible relocation after disconnecting utilities and removing loose equipment, following an approved lifting and transportation procedure.",
    ],
  },
];

/** "Request a Quotation", as written. */
const REQUEST_A_QUOTATION =
  "Share your franchise brand requirements, preferred layout and delivery location with our team for a detailed proposal.";

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";
const LIST = "list-disc space-y-3 pl-5 text-muted-foreground";

export const PortableFranchiseOutletContent = () => {
  // The record the price box beside the gallery shows, from the same call ProductDetailServer makes for it (this
  // page is its own offer, so its `buyable` is isPurchasable of this id): undefined once the outlet is sold
  // online, and the price line is then left out rather than show a stale figure.
  const packagePrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      {/* The copy's closing sentence of "Construction and Technical Specifications", directly under that table. */}
      <p data-specifications-note={SLUG} className="-mt-10 text-sm text-muted-foreground">
        {SPECIFICATIONS_NOTE}
      </p>

      <section id="internal-layout" aria-labelledby="internal-layout-heading">
        <h2 id="internal-layout-heading" className={HEADING}>
          Internal Layout
        </h2>
        <p data-internal-layout-lead={SLUG} className="mb-4 text-muted-foreground">
          {INTERNAL_LAYOUT_LEAD}
        </p>
        {/* On phones each row stacks as the area, then its labelled dimensions and features, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Franchise Outlet’s internal layout: each area, its proposed dimensions and its features</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Proposed dimensions</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Features</th>
              </tr>
            </thead>
            <tbody>
              {INTERNAL_LAYOUT.map((row) => (
                <tr key={row.area} data-internal-layout-row={row.area} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                    {row.area}
                  </th>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                    <span className="font-medium text-foreground sm:hidden">Proposed dimensions: </span>
                    {row.dimensions}
                  </td>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                    <span className="font-medium text-foreground sm:hidden">Features: </span>
                    {row.features}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-muted-foreground">{LAYOUT_NOTE}</p>
      </section>

      <section id="fit-out-configurations" aria-labelledby="fit-out-configurations-heading">
        <h2 id="fit-out-configurations-heading" className={HEADING}>
          Fit-Out Configurations
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {FIT_OUT_INTRO.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        {/* On phones each row stacks as the item, then each configuration with its label, so nothing scrolls sideways. */}
        <div className="mt-6 bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">
              The Portable Franchise Outlet’s two fit-out configurations: what each includes, and its price
            </caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Item</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Food-franchise configuration (standard package)</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Non-food franchise configuration (shown in the images)</th>
              </tr>
            </thead>
            <tbody>
              {[
                ...FIT_OUT_ROWS,
                {
                  item: FIT_OUT_PRICE_ITEM,
                  food: packagePrice
                    ? `Standard package price: ${packagePriceInclGst(packagePrice)} inclusive of GST`
                    : FIT_OUT_QUOTED,
                  nonFood: FIT_OUT_QUOTED,
                },
              ].map((row) => (
                <tr key={row.item} data-fit-out-row={row.item} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                    {row.item}
                  </th>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                    <span className="font-medium text-foreground sm:hidden">Food-franchise configuration: </span>
                    {row.food}
                  </td>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                    <span className="font-medium text-foreground sm:hidden">Non-food franchise configuration: </span>
                    {row.nonFood}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 space-y-4 text-muted-foreground">
          {FIT_OUT_NOTES.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="customer-service-counter" aria-labelledby="customer-service-counter-heading">
        <h2 id="customer-service-counter-heading" className={HEADING}>
          Customer Service Counter
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>{SERVICE_COUNTER_INTRO}</p>
          <p>It includes:</p>
        </div>
        <ul className={`mt-4 ${LIST}`}>
          {SERVICE_COUNTER_INCLUDES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="back-of-house" aria-labelledby="back-of-house-heading">
        <h2 id="back-of-house-heading" className={HEADING}>
          Back-of-House Preparation Area
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>{BACK_OF_HOUSE_INTRO}</p>
          <p>It includes:</p>
        </div>
        <ul className={`mt-4 ${LIST}`}>
          {BACK_OF_HOUSE_INCLUDES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-4 text-muted-foreground">{BACK_OF_HOUSE_NOTE}</p>
      </section>

      <section id="delivery-collection-hatch" aria-labelledby="delivery-collection-hatch-heading">
        <h2 id="delivery-collection-hatch-heading" className={HEADING}>
          Delivery Collection Hatch
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>{HATCH_INTRO}</p>
          <p>The hatch includes:</p>
        </div>
        <ul className={`mt-4 ${LIST}`}>
          {HATCH_INCLUDES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="branding-fascia" aria-labelledby="branding-fascia-heading">
        <h2 id="branding-fascia-heading" className={HEADING}>
          Branding Fascia
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {BRANDING_FASCIA.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="front-cladding" aria-labelledby="front-cladding-heading">
        <h2 id="front-cladding-heading" className={HEADING}>
          Wood-Finish Front Cladding
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {FRONT_CLADDING.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      </section>

      <section id="standard-package" aria-labelledby="standard-package-heading">
        <h2 id="standard-package-heading" className={HEADING}>
          Standard Package Includes
        </h2>
        <ul className={LIST}>
          {PACKAGE_INCLUDES.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="items-not-included" aria-labelledby="items-not-included-heading">
        <h2 id="items-not-included-heading" className={HEADING}>
          Items Not Included
        </h2>
        <ul className={LIST}>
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
          {packagePrice && (
            <p data-pricing-sentence={SLUG}>
              <strong className={STRONG}>{`Standard package price (food-franchise configuration): ${packagePriceInclGst(packagePrice)} inclusive of GST.`}</strong>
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
        <ul className={LIST}>
          {APPLICATIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="customization-options" aria-labelledby="customization-options-heading">
        <h2 id="customization-options-heading" className={HEADING}>
          Customization Options
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>{CUSTOMIZATION_INTRO}</p>
          <p>Available options include:</p>
        </div>
        <ul className={`mt-4 ${LIST}`}>
          {CUSTOMIZATION_OPTIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="mt-4 text-muted-foreground">{CUSTOMIZATION_NOTE}</p>
      </section>

      <section id="order-and-installation" aria-labelledby="order-and-installation-heading">
        <h2 id="order-and-installation-heading" className={HEADING}>
          Order and Installation Process
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {ORDER_PROCESS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section id="portable-franchise-outlet-faq" aria-labelledby="portable-franchise-outlet-faq-heading">
        <h2 id="portable-franchise-outlet-faq-heading" className={HEADING}>
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <div className="space-y-3">
                  {faq.a.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section id="request-a-quotation" aria-labelledby="request-a-quotation-heading">
        <h2 id="request-a-quotation-heading" className={HEADING}>
          Request a Quotation
        </h2>
        <p className="text-muted-foreground">{REQUEST_A_QUOTATION}</p>
        <Link
          href="/contact"
          aria-label="Request a Quote for the Portable Franchise Outlet"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const FRANCHISE_OUTLET_COPY = {
  specificationsNote: SPECIFICATIONS_NOTE,
  internalLayoutLead: INTERNAL_LAYOUT_LEAD,
  internalLayout: INTERNAL_LAYOUT,
  layoutNote: LAYOUT_NOTE,
  fitOutIntro: FIT_OUT_INTRO,
  fitOutRows: FIT_OUT_ROWS,
  fitOutPriceItem: FIT_OUT_PRICE_ITEM,
  fitOutQuoted: FIT_OUT_QUOTED,
  fitOutNotes: FIT_OUT_NOTES,
  frontCladding: FRONT_CLADDING,
  serviceCounterIntro: SERVICE_COUNTER_INTRO,
  serviceCounterIncludes: SERVICE_COUNTER_INCLUDES,
  backOfHouseIntro: BACK_OF_HOUSE_INTRO,
  backOfHouseIncludes: BACK_OF_HOUSE_INCLUDES,
  backOfHouseNote: BACK_OF_HOUSE_NOTE,
  hatchIntro: HATCH_INTRO,
  hatchIncludes: HATCH_INCLUDES,
  brandingFascia: BRANDING_FASCIA,
  packageIncludes: PACKAGE_INCLUDES,
  notIncluded: NOT_INCLUDED,
  notIncludedNote: NOT_INCLUDED_NOTE,
  priceAndDelivery: PRICE_AND_DELIVERY,
  applications: APPLICATIONS,
  customizationIntro: CUSTOMIZATION_INTRO,
  customizationOptions: CUSTOMIZATION_OPTIONS,
  customizationNote: CUSTOMIZATION_NOTE,
  orderProcess: ORDER_PROCESS,
  faqs: FAQS,
  requestAQuotation: REQUEST_A_QUOTATION,
} as const;
