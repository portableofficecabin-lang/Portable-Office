import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Cloud Kitchen, 20 × 10 ft (id 79, POC-PCK-2010): the owner's page copy, 2026-12-24, below the
 * gallery.
 *
 * The introduction is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the technical specifications are the page's Specifications table (products.ts), which
 * the page template renders above this component. The ex-works price, with what it covers and what is quoted
 * separately, is in the price box beside the gallery (quoteOnlyPackagePrices.ts). This component holds the
 * rest of the owner's copy, word for word and in the owner's order: "Proposed Interior Layout", "Standard
 * Package Includes" with its five groups, "Items Not Included", "Optional Customisation", "Applications",
 * "Pricing", "Manufacturing and Delivery", "Ordering Process", the nine FAQs and "Request a Quote" with its
 * button.
 *
 * PRICE: the first "Pricing" sentence shows the price box's own record: cloudKitchenPackagePrice() makes the
 * same call ProductDetailServer makes for the price box (quoteOnlyPackagePrice with the SKU and whether it is
 * sold online), so the two figures can never differ, and this file types no figure. The page renders the
 * component with no props, the one render-line form the page-branch auto-updater accepts
 * (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES). ENQUIRY-ONLY: nothing here charges a price or makes
 * the cloud kitchen purchasable. src/data/portableCloudKitchen.test.ts guards it.
 */
const ID = "79";
const SKU = "POC-PCK-2010";
const SLUG = "portable-cloud-kitchen";

/** The price box's record for this page (ProductDetailServer: quoteOnlyPackagePrice(sku, purchasable)); none once it is sold online. */
const cloudKitchenPackagePrice = (): QuoteOnlyPackagePrice | null => quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null;

/** "Proposed Interior Layout": each component and its specification, as written. */
const INTERIOR_LAYOUT: readonly { component: string; specification: string }[] = [
  { component: "Total cabin", specification: "20 × 10 ft" },
  { component: "Cooking line", specification: "10 ft" },
  { component: "Exhaust hood", specification: "8 ft" },
  { component: "Preparation counter", specification: "8 ft" },
  { component: "Pot-wash sink", specification: "600 × 600 mm with drainboard" },
  { component: "Hand-wash basin", specification: "1 No." },
  { component: "Cold-storage bay", specification: "4 ft" },
  { component: "Dry storage rack", specification: "3 ft wide, four tiers" },
  { component: "Packing counter", specification: "4 ft" },
  { component: "Dispatch hatch", specification: "Lockable hatch with external shelf" },
  { component: "External cylinder cage", specification: "Provision for two commercial cylinders" },
  { component: "Staff entrance", specification: "Insulated steel door" },
];

/** The sentence after the layout table, as written. */
const LAYOUT_NOTE = "The final equipment arrangement will be manufactured according to the approved kitchen layout.";

/** "Standard Package Includes": the five groups, each as written. */
const PACKAGE_INCLUDES: readonly { group: string; items: readonly string[] }[] = [
  {
    group: "Cabin Structure",
    items: [
      "Complete prefabricated steel cabin",
      "Insulated walls and roof",
      "Stainless steel kitchen wall lining",
      "Washable interior finishes",
      "Anti-skid ceramic tile flooring",
      "Insulated staff entrance door",
      "Sliding glass window",
      "Ventilation provisions",
    ],
  },
  {
    group: "Cooking Area",
    items: [
      "10 ft cooking platform",
      "8 ft stainless steel exhaust hood",
      "Extraction fan",
      "Roof exhaust duct",
      "Stainless steel splashback",
      "External cylinder cage",
      "Gas line sleeve provision",
    ],
  },
  {
    group: "Preparation and Washing Area",
    items: [
      "8 ft stainless steel preparation counter",
      "Under-counter storage shelf",
      "Pot-wash sink with drainboard",
      "Separate hand-wash basin",
      "Dry storage rack",
      "Internal water supply provisions",
      "Grease trap and floor drainage",
    ],
  },
  {
    group: "Packing and Dispatch Area",
    items: ["4 ft packing counter", "Order storage shelf", "Lockable rider dispatch hatch", "External stainless steel serving shelf"],
  },
  {
    group: "Electrical Fittings",
    items: [
      "Internal concealed electrical wiring",
      "LED lighting",
      "10 electrical power points",
      "Electrical distribution board",
      "MCB and earth leakage protection",
      "Refrigerator and freezer power provisions",
    ],
  },
];

/** "Items Not Included", as written. */
const NOT_INCLUDED: readonly string[] = [
  "Commercial cooking stove",
  "Gas cylinders and external gas supply installation",
  "Griddle, fryer and oven",
  "Refrigerator and freezer",
  "Cooking utensils and equipment",
  "Fire extinguisher and fire blanket",
  "Food storage ingredients",
  "Custom branding and signage lettering",
  "External civil foundation work",
  "External utility connections",
  "Transportation, unloading and positioning",
];

/** "Optional Customisation", as written. */
const OPTIONAL_CUSTOMISATION: readonly string[] = [
  "Additional stainless steel preparation counters",
  "Additional cooking equipment provisions",
  "Second food dispatch hatch",
  "Additional sinks and washing facilities",
  "Custom electrical connections",
  "Additional ventilation and filtration",
  "Separate cold-room module",
  "Additional dry storage racks",
  "Custom exterior colour and branding",
  "Modified kitchen layout for specific menus",
];

/** "Applications": the lead-in, then the list, as written. */
const APPLICATIONS_LEAD = "Our portable cloud kitchens are suitable for:";
const APPLICATIONS: readonly string[] = [
  "Independent cloud kitchen businesses",
  "Delivery-only restaurants",
  "Online food delivery businesses",
  "Catering companies",
  "Tiffin service operators",
  "Central food preparation units",
  "Food franchise businesses",
  "Corporate meal preparation facilities",
  "Industrial food service operators",
  "Commercial takeaway outlets",
  "Multi-brand delivery kitchens",
];

/** "Pricing": the two paragraphs after the price sentence, as written. */
const PRICING: readonly string[] = [
  "The standard package includes the cabin structure, stainless steel kitchen lining, exhaust hood and fan, cooking platform, preparation counters, washing facilities, external cylinder cage, grease trap, storage rack and food dispatch hatch.",
  "Transportation, unloading, positioning and additional customisation charges will be quoted separately according to the delivery location and project requirements.",
];

/** "Manufacturing and Delivery", as written. */
const MANUFACTURING_AND_DELIVERY: readonly string[] = [
  "The proposed manufacturing period is 15–20 working days from advance payment and drawing approval, subject to confirmation at the time of order.",
  "The cabin is manufactured in our factory and transported to the customer’s prepared location.",
];

/** "Ordering Process", as written. */
const ORDERING_PROCESS: readonly string[] = [
  "Submit your kitchen requirements, delivery PIN code and site photographs.",
  "Confirm the cooking equipment requirements and internal layout.",
  "Receive the quotation with transportation and additional customisation charges.",
  "Approve the technical drawings and release the advance payment.",
  "Manufacturing begins according to the approved configuration.",
  "Prepare the foundation and required utility connections.",
  "Arrange delivery, unloading and positioning.",
  "Complete service connections, equipment installation and applicable safety inspections.",
];

/** The owner's FAQs, in order, as written. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Does the cloud kitchen include commercial cooking appliances?",
    a: "No. The cabin includes the cooking platform, exhaust hood, extraction fan, preparation counters and other specified fittings. Cooking appliances, refrigerators and freezers are excluded.",
  },
  {
    q: "Can I operate multiple food brands from the same kitchen?",
    a: "Yes, subject to the approved kitchen layout, available equipment, staffing and operational requirements.",
  },
  {
    q: "How many food orders can it handle per day?",
    a: "Order capacity depends on the menu, cooking equipment, staffing, preparation workflow and operating hours.",
  },
  {
    q: "Is the kitchen suitable for online food delivery businesses?",
    a: "Yes. The dedicated packing counter and rider dispatch hatch are designed to allow food collection without delivery personnel entering the main cooking area.",
  },
  {
    q: "Does the cloud kitchen comply with FSSAI requirements?",
    a: "The proposed design includes washable surfaces, separate hand-wash facilities, drainage, kitchen ventilation and grease management provisions. Applicable food-business licences and compliance requirements must be confirmed for the actual equipment, operations and installation location.",
  },
  {
    q: "Can I add a cold room?",
    a: "Yes. A separate cold-room module can be supplied as an additional customised option.",
  },
  {
    q: "Can the exhaust system be customised?",
    a: "Yes. The extraction system can be designed according to cooking equipment, ventilation load, operating conditions and site requirements.",
  },
  {
    q: "Can the cloud kitchen be relocated?",
    a: "Yes. The portable structure can be relocated after safely disconnecting utilities and arranging suitable lifting and transportation.",
  },
  {
    q: "Can I customise the cabin colour and branding?",
    a: "Yes. External colours, signage, dispatch hatch arrangements and interior layouts can be customised before manufacturing.",
  },
];

/** "Request a Quote": its two paragraphs, as written. */
const REQUEST_A_QUOTE: readonly string[] = [
  "Contact Portable Office Cabin for your customised 20 × 10 ft Portable Cloud Kitchen, including technical specifications, kitchen layout, manufacturing details, transportation charges and optional equipment provisions.",
  "Manufactured according to your approved project requirements.",
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg sm:text-xl font-display font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

const List = ({ items }: { items: readonly string[] }) => (
  <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
    {items.map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ul>
);

export const PortableCloudKitchenContent = ({ packagePrice = cloudKitchenPackagePrice() }: { packagePrice?: QuoteOnlyPackagePrice | null }) => (
  <div className="space-y-16">
    <section id="interior-layout" aria-labelledby="interior-layout-heading">
      <h2 id="interior-layout-heading" className={HEADING}>
        Proposed Interior Layout
      </h2>
      {/* On phones each row stacks as the component, then its specification, so nothing scrolls sideways. */}
      <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
        <table className="w-full text-left text-sm sm:text-base">
          <caption className="sr-only">The Portable Cloud Kitchen’s proposed interior layout: each component and its specification</caption>
          <thead className="hidden sm:table-header-group">
            <tr className="border-b border-border">
              <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Component</th>
              <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Specification</th>
            </tr>
          </thead>
          <tbody>
            {INTERIOR_LAYOUT.map((row) => (
              <tr key={row.component} data-interior-layout-row={row.component} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                <th scope="row" className={`block sm:table-cell sm:py-4 sm:pr-4 sm:align-top ${STRONG}`}>
                  {row.component}
                </th>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">{row.specification}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-muted-foreground">{LAYOUT_NOTE}</p>
    </section>

    <section id="standard-package" aria-labelledby="standard-package-heading">
      <h2 id="standard-package-heading" className={HEADING}>
        Standard Package Includes
      </h2>
      <div className="grid gap-8 sm:grid-cols-2">
        {PACKAGE_INCLUDES.map((g) => (
          <div key={g.group} data-package-group={g.group}>
            <h3 className={SUBHEADING}>{g.group}</h3>
            <List items={g.items} />
          </div>
        ))}
      </div>
    </section>

    <section id="items-not-included" aria-labelledby="items-not-included-heading">
      <h2 id="items-not-included-heading" className={HEADING}>
        Items Not Included
      </h2>
      <List items={NOT_INCLUDED} />
    </section>

    <section id="optional-customisation" aria-labelledby="optional-customisation-heading">
      <h2 id="optional-customisation-heading" className={HEADING}>
        Optional Customisation
      </h2>
      <List items={OPTIONAL_CUSTOMISATION} />
    </section>

    <section id="applications" aria-labelledby="applications-heading">
      <h2 id="applications-heading" className={HEADING}>
        Applications
      </h2>
      <p className="mb-4 text-muted-foreground">{APPLICATIONS_LEAD}</p>
      <List items={APPLICATIONS} />
    </section>

    <section id="pricing" aria-labelledby="pricing-heading">
      <h2 id="pricing-heading" className={HEADING}>
        Pricing
      </h2>
      <div className="space-y-4 text-muted-foreground">
        {packagePrice && (
          <p data-pricing-sentence={SLUG}>
            The standard 20 × 10 ft Portable Cloud Kitchen is available at{" "}
            <strong className={STRONG}>{`${packagePriceInclGst(packagePrice)} inclusive of GST`}</strong>, ex-works.
          </p>
        )}
        {PRICING.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </section>

    <section id="manufacturing-and-delivery" aria-labelledby="manufacturing-and-delivery-heading">
      <h2 id="manufacturing-and-delivery-heading" className={HEADING}>
        Manufacturing and Delivery
      </h2>
      <div className="space-y-4 text-muted-foreground">
        {MANUFACTURING_AND_DELIVERY.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </section>

    <section id="ordering-process" aria-labelledby="ordering-process-heading">
      <h2 id="ordering-process-heading" className={HEADING}>
        Ordering Process
      </h2>
      <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
        {ORDERING_PROCESS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>

    <section id="portable-cloud-kitchen-faq" aria-labelledby="portable-cloud-kitchen-faq-heading">
      <h2 id="portable-cloud-kitchen-faq-heading" className={HEADING}>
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
        {REQUEST_A_QUOTE.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
      <Link
        href="/contact"
        aria-label="Request a Quote for the Portable Cloud Kitchen"
        data-site-quote={SLUG}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
      >
        Request a Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
    </section>
  </div>
);

/** The owner's copy, for tests. */
export const CLOUD_KITCHEN_INTERIOR_LAYOUT = INTERIOR_LAYOUT;
export const CLOUD_KITCHEN_LAYOUT_NOTE = LAYOUT_NOTE;
export const CLOUD_KITCHEN_PACKAGE_INCLUDES = PACKAGE_INCLUDES;
export const CLOUD_KITCHEN_NOT_INCLUDED = NOT_INCLUDED;
export const CLOUD_KITCHEN_OPTIONAL_CUSTOMISATION = OPTIONAL_CUSTOMISATION;
export const CLOUD_KITCHEN_APPLICATIONS_LEAD = APPLICATIONS_LEAD;
export const CLOUD_KITCHEN_APPLICATIONS = APPLICATIONS;
export const CLOUD_KITCHEN_PRICING = PRICING;
export const CLOUD_KITCHEN_MANUFACTURING_AND_DELIVERY = MANUFACTURING_AND_DELIVERY;
export const CLOUD_KITCHEN_ORDERING_PROCESS = ORDERING_PROCESS;
export const CLOUD_KITCHEN_FAQS = FAQS;
export const CLOUD_KITCHEN_REQUEST_A_QUOTE = REQUEST_A_QUOTE;
