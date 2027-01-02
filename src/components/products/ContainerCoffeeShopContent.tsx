import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Container Coffee Shop, 20 × 10 ft (id 77, POC-CCS-2010): the owner's page copy, 2026-12-24, below the
 * gallery.
 *
 * The introduction is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the technical specifications are the page's Specifications table (products.ts), which
 * the page template renders above this component. The ex-works price, with what it covers and what is quoted
 * separately, is in the price box beside the gallery (quoteOnlyPackagePrices.ts). This component holds the
 * rest of the owner's copy, word for word and in the owner's order: "Interior Layout", "Standard Package
 * Includes", "Items Not Included", "Applications", "Pricing and Delivery", "Ordering Process", the eight FAQs
 * and "Request a Quote" with its button.
 *
 * PRICE: the "Pricing and Delivery" sentence shows the price-box record, read with the same call the page
 * template makes for the price box (quoteOnlyPackagePrice of this SKU while it is not purchasable), so the two
 * figures can never differ; this file types no figure. The page template renders it as a bare
 * <ContainerCoffeeShopContent /> (the line the page-branch auto-updater accepts). ENQUIRY-ONLY: nothing here
 * charges a price or makes the coffee shop purchasable. src/data/containerCoffeeShop.test.ts guards it.
 */
const SLUG = "container-coffee-shop";
const ID = "77";
const SKU = "POC-CCS-2010";

/** "Interior Layout": each component and its specification, as written. */
const INTERIOR_LAYOUT: readonly { component: string; specification: string }[] = [
  { component: "Service counter", specification: "7 ft laminate-finish counter with glass display box" },
  { component: "Espresso bench", specification: "6 ft preparation bench" },
  { component: "Takeaway hatch", specification: "Lockable serving hatch with external shelf" },
  { component: "Seating", specification: "Two tables and eight chairs" },
  { component: "Storage", specification: "3 × 3 ft storage cupboard" },
  { component: "Washing area", specification: "Two-basin sink" },
  { component: "Exhaust", specification: "Provision for a 6-inch exhaust duct" },
  { component: "Air conditioning", specification: "Provision for one 1.5-ton split AC" },
];

/** "Standard Package Includes", as written. */
const PACKAGE_INCLUDES: readonly string[] = [
  "Complete prefabricated steel cabin",
  "Insulated walls and roofing",
  "Decorative exterior cladding",
  "Glass entrance door and window",
  "Coffee service counter",
  "Glass display box",
  "Espresso preparation bench",
  "Takeaway serving hatch and shelf",
  "Two-basin sink",
  "Storage cupboard",
  "Two tables and eight chairs",
  "Standard electrical fittings",
  "LED lighting",
  "Internal plumbing provisions",
  "Exhaust and air-conditioning provisions",
];

/** "Items Not Included", as written. */
const NOT_INCLUDED: readonly string[] = [
  "Espresso coffee machine",
  "Coffee grinder",
  "Refrigerator and freezer",
  "Commercial cooking appliances",
  "Air-conditioning unit",
  "Exhaust fan equipment",
  "Custom signage lettering",
  "Civil foundation work",
  "Transportation, unloading and positioning",
  "External utility connections",
];

/** "Applications": "Suitable for:", then the list, as written. */
const APPLICATIONS: readonly string[] = [
  "Independent coffee shops",
  "Coffee franchise outlets",
  "Petrol stations",
  "IT parks and corporate campuses",
  "Shopping complexes",
  "Colleges and universities",
  "Hospitals",
  "Resorts and farm stays",
  "Highway commercial properties",
  "Takeaway coffee outlets",
  "Industrial and commercial parks",
];

/** "Pricing and Delivery": the two sentences after the price sentence, as written. */
const PRICING_AND_DELIVERY: readonly string[] = [
  "Transportation, unloading, positioning and any additional customisation will be quoted separately based on the delivery location and site requirements.",
  "Manufacturing and dispatch schedules will be confirmed at the time of order.",
];

/** "Ordering Process", as written. */
const ORDERING_PROCESS: readonly string[] = [
  "Submit your requirement and delivery PIN code.",
  "Confirm the interior layout, exterior colour and specifications.",
  "Receive the quotation with applicable transportation charges.",
  "Approve the design and release the advance payment.",
  "Begin manufacturing according to the approved configuration.",
  "Arrange delivery and positioning at the prepared site.",
  "Complete applicable utility connections and handover.",
];

/** The owner's FAQs, in order, as written. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the coffee shop be customised?",
    a: "Yes. Counter arrangements, exterior colours, signage, electrical provisions and seating layouts can be customised before manufacturing.",
  },
  {
    q: "How many customers can it accommodate?",
    a: "The proposed standard layout accommodates up to eight seated customers, subject to final layout approval.",
  },
  {
    q: "Is the coffee machine included?",
    a: "No. The espresso machine, grinder, refrigerator and other commercial appliances are not included in the standard package.",
  },
  {
    q: "Can I serve takeaway coffee?",
    a: "Yes. The dedicated serving hatch allows customers to order and collect beverages from outside the cabin.",
  },
  {
    q: "Can I serve light food?",
    a: "The unit can accommodate selected light-food preparation equipment, subject to electrical load, ventilation and equipment requirements.",
  },
  {
    q: "Can the coffee shop be relocated?",
    a: "Yes. It is designed as a portable structure that can be relocated after disconnecting utilities and arranging suitable lifting and transportation.",
  },
  {
    q: "Do I need business licences?",
    a: "Applicable food-business registrations, local permissions and safety requirements should be confirmed with the relevant authorities before commencing operations.",
  },
  {
    q: "Is air conditioning included?",
    a: "No. Electrical and installation provisions for one 1.5-ton split AC are included, but the AC unit is excluded.",
  },
];

/** "Request a Quote", as written. */
const REQUEST_A_QUOTE =
  "Contact Portable Office Cabin for a customised Container Coffee Shop with specifications, transportation and delivery details according to your project location.";

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const ContainerCoffeeShopContent = () => {
  // The record the price box beside the gallery shows, from the same call ProductDetailServer makes for it (this
  // page is its own offer, so its `buyable` is isPurchasable of this id): undefined once the coffee shop is sold
  // online, and the sentence is then left out rather than show a stale figure.
  const packagePrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="interior-layout" aria-labelledby="interior-layout-heading">
        <h2 id="interior-layout-heading" className={HEADING}>
          Interior Layout
        </h2>
        {/* On phones each row stacks as the component, then its specification, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Container Coffee Shop’s interior layout: each component and its specification</caption>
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
      </section>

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
      </section>

      <section id="applications" aria-labelledby="applications-heading">
        <h2 id="applications-heading" className={HEADING}>
          Applications
        </h2>
        <p className="mb-4 text-muted-foreground">Suitable for:</p>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {APPLICATIONS.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section id="pricing-and-delivery" aria-labelledby="pricing-and-delivery-heading">
        <h2 id="pricing-and-delivery-heading" className={HEADING}>
          Pricing and Delivery
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {packagePrice && (
            <p data-pricing-sentence={SLUG}>
              The standard 20 × 10 ft Container Coffee Shop is available at{" "}
              <strong className={STRONG}>{`${packagePriceInclGst(packagePrice)} inclusive of GST`}</strong>, ex-works.
            </p>
          )}
          {PRICING_AND_DELIVERY.map((line) => (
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

      <section id="container-coffee-shop-faq" aria-labelledby="container-coffee-shop-faq-heading">
        <h2 id="container-coffee-shop-faq-heading" className={HEADING}>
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
        <p className="text-muted-foreground">{REQUEST_A_QUOTE}</p>
        <Link
          href="/contact"
          aria-label="Request a Quote for the Container Coffee Shop"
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
export const COFFEE_SHOP_INTERIOR_LAYOUT = INTERIOR_LAYOUT;
export const COFFEE_SHOP_PACKAGE_INCLUDES = PACKAGE_INCLUDES;
export const COFFEE_SHOP_NOT_INCLUDED = NOT_INCLUDED;
export const COFFEE_SHOP_APPLICATIONS = APPLICATIONS;
export const COFFEE_SHOP_PRICING_AND_DELIVERY = PRICING_AND_DELIVERY;
export const COFFEE_SHOP_ORDERING_PROCESS = ORDERING_PROCESS;
export const COFFEE_SHOP_FAQS = FAQS;
export const COFFEE_SHOP_REQUEST_A_QUOTE = REQUEST_A_QUOTE;
