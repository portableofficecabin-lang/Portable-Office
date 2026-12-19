import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getProductById, getProductDetailPath } from "@/data/products";
import { isPurchasable } from "@/data/productCommerce";
import { packagePriceLine, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Prefab Workers’ Camp Package (id 50, POC-CWS): the owner's page copy, 2026-12-15, below the gallery.
 *
 * The introduction is the product description, and the package price is also in the price box beside
 * the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy, word for
 * word and in the owner's order: "Package at a glance" (the sleeping block's name links to the
 * Workmen Accommodation page, as the owner asked), "How the three buildings fit together", "Package
 * price and scope" with its "Request a Site Quote" button, and the two FAQs.
 *
 * ENQUIRY-ONLY: the one price line is read from quoteOnlyPackagePrices.ts (never typed here) and shows
 * only while the package is not sold online; nothing here makes it purchasable. Only the package
 * total is published. src/data/compactWorkforceSite.test.ts guards it.
 */
const ID = "50";
const SKU = "POC-CWS";
const WORKMEN_ACCOMMODATION = getProductById("39");

const BUILDINGS = [
  {
    id: "sleeping-block",
    name: "G+1 sleeping block",
    size: "60 × 24 ft",
    purpose: "Two-storey accommodation from the Workmen Accommodation range",
  },
  {
    id: "dining-unit",
    name: "Dining unit",
    size: "30 × 10 ft",
    purpose: "Separate dining space with a serving hatch, wash points and a floor drain",
  },
  {
    id: "washroom-unit",
    name: "Washroom unit",
    size: "24 × 12 ft",
    purpose: "WCs, bathing points and urinals with internal plumbing and grouped connection points",
  },
] as const;

const FAQS = [
  {
    q: "Can I get a quote for just one of the buildings?",
    a: "Yes. Tell us which building you need, and we’ll prepare a separate quotation. The complete package includes a coordinated layout for all three buildings and their connections.",
  },
  {
    q: "Does the package include water tanks and the septic or sewer connection?",
    a: "The washroom unit includes its specified internal plumbing. Water tanks and the external septic or sewer connection are quoted separately based on your site and existing services.",
  },
] as const;

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";

export const CompactWorkforceSiteContent = () => {
  const packagePrice = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="package-at-a-glance" aria-labelledby="package-at-a-glance-heading">
        <h2 id="package-at-a-glance-heading" className={HEADING}>
          Package at a glance
        </h2>
        {/* On phones each building stacks as name, size and purpose, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The three buildings in the Prefab Workers’ Camp Package</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Building</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Purpose</th>
              </tr>
            </thead>
            <tbody>
              {BUILDINGS.map((building) => (
                <tr
                  key={building.id}
                  data-building={building.id}
                  className="block border-b border-border/60 py-4 last:border-b-0 sm:table-row sm:py-0"
                >
                  <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top">
                    {building.id === "sleeping-block" && WORKMEN_ACCOMMODATION ? (
                      <Link href={getProductDetailPath(WORKMEN_ACCOMMODATION)} className="text-accent hover:underline">
                        {building.name}
                      </Link>
                    ) : (
                      building.name
                    )}
                  </th>
                  <td className="block mt-1 font-medium text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:whitespace-nowrap">
                    {building.size}
                  </td>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                    {building.purpose}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="how-the-buildings-fit-together" aria-labelledby="how-the-buildings-fit-together-heading">
        <h2 id="how-the-buildings-fit-together-heading" className={HEADING}>
          How the three buildings fit together
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            A pedestrian path connects the sleeping block’s staircase to the washroom and dining units. Workers can reach the washrooms without passing through the dining area, and the site plan can keep pedestrian routes clear of vehicle access and unloading areas.
          </p>
          <p>
            Allow <strong className="font-semibold text-foreground">around 6,000 sq ft of level ground</strong> for initial planning. The final footprint depends on the plot shape, access and space needed between buildings. The layout supplied with your quotation shows the three building footprints, staircase position, pedestrian route, utility connection points and unloading side. Your site team can use it to coordinate bases and external services before delivery.
          </p>
          <p>
            If your workforce grows, the layout can allow for a second sleeping block. We’ll review whether the dining and washroom facilities need to expand with it.
          </p>
        </div>
      </section>

      <section
        id="package-price-and-scope"
        aria-labelledby="package-price-and-scope-heading"
        className="bg-muted/30 rounded-2xl p-6 sm:p-10"
      >
        <h2 id="package-price-and-scope-heading" className={HEADING}>
          Package price and scope
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {packagePrice && (
            <p className="text-lg font-semibold text-foreground" data-package-price-line={SKU}>
              {packagePriceLine(packagePrice)}
            </p>
          )}
          <p>
            The base package covers the three buildings, including their specified internal wiring, plumbing and fittings. Foundations, water tanks, septic or sewer connections, external water, drainage and power connections, kitchen appliances, loose furniture, transport, unloading and installation are quoted separately.
          </p>
          <p>
            Share your delivery PIN code, peak crew headcount and a plot sketch. We’ll confirm the site layout, building specifications and delivery and installation costs in your written quotation.
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Prefab Workers’ Camp Package"
          data-site-quote="compact-workforce-site"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="compact-workforce-site-faq-heading">
        <h2 id="compact-workforce-site-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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
      </section>
    </div>
  );
};

/** The owner's FAQs and buildings, for tests. */
export const COMPACT_WORKFORCE_SITE_FAQS = FAQS;
export const COMPACT_WORKFORCE_SITE_BUILDINGS = BUILDINGS;
