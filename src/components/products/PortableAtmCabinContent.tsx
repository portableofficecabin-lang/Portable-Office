import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { DELIVERY_SENTENCES, DISPATCH_WINDOW_TEXT, INSTALLATION_NAME, fixedPriceText } from "@/data/productBuyingFacts";
import { ONE_PER_ORDER_TERMS, isSingleUnitOfferSku } from "@/lib/pricing/singleUnitOffers";
import { packagePriceInclGst, quoteOnlyPackagePrice, type QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable ATM Cabin, 8 × 8 ft (id 80, POC-ATM-0808): the owner's page copy, 2026-12-24, below the gallery.
 *
 * The overview is the product description (beside the gallery), the key features are the page's "Key
 * Features" list and the construction and technical specifications are the page's Specifications table
 * (products.ts), which the page template renders above this component. The standard package price, with
 * what is confirmed for the delivery PIN code, is in the price box beside the gallery
 * (quoteOnlyPackagePrices.ts). This component holds the rest of the owner's copy, word for word and in the
 * owner's order: the sentence that closes the specifications table, "Internal Layout", "Standard Package
 * Includes", "Items Not Included", "Price and Delivery", "Suitable Applications", "Site Preparation and
 * Installation", the six FAQs and "Request a Quotation" with its button.
 *
 * PRICE: the "Price and Delivery" line shows the price box's own record: atmCabinPackagePrice() makes the
 * same call ProductDetailServer makes for the price box (quoteOnlyPackagePrice with the SKU and whether it is
 * sold online), so the two figures can never differ, and this file types no figure. The page renders the
 * component with no props, the one render-line form the page-branch auto-updater accepts
 * (scripts/ci/page-branch-rules.mjs DETAIL_SERVER_LINES). Nothing here charges a price or makes the ATM
 * cabin purchasable: the commerce record does (see SOLD ONLINE below), and quoteOnlyPackagePrice() returns no
 * display-only record for a purchasable SKU, so the line then reads fixedPriceText instead.
 * src/data/portableAtmCabin.test.ts (enquiry-only) and portableAtmCabinOnline.test.ts (sold online) guard it.
 *
 * SCOPE (owner's draft-PR instruction, 2026-12-24): the price box and "Price and Delivery" say that the ATM
 * machine, UPS equipment, CCTV cameras, the split AC unit and bank branding are not in the standard price;
 * door hardware and the front rolling shutter are not promised until confirmed (they are confirmed in the
 * written quotation), so the copy's "Rolling grille shutter." left the package list and its "lockable grille
 * shutter" left the security FAQ. MACHINE BAY LOAD (owner, 2026-12-24): the owner confirmed that the
 * reinforced machine bay is designed for an ATM machine of up to 1,200 kg, replacing the earlier removal of
 * the copy's proposed figure. The Internal Layout, the "Machine Bay Load Capacity" row (products.ts) and the
 * first FAQ state it in the owner's words, always with its conditions (the approved structural design, the
 * machine footprint, load distribution and anchoring), and only for the machine bay, never the whole cabin floor.
 * The layout's separate "Reinforced floor construction." point repeated it, so the owner had it removed (2026-12-24).
 *
 * SOLD ONLINE (owner's final approval, 2026-12-25, for this SKU only): a Merchant conversion candidate, so the
 * commerce record makes the cabin purchasable only in an isolated test environment that passes every activation
 * check (src/lib/commerce/conversionActivation.ts); everywhere else, production included, this renders the
 * enquiry-only release, line for line. When purchasable, the ONLINE_ lines below replace the quotation-only ones,
 * and the one-per-order sentence is added, so the page can never say "confirmed in
 * your written quotation" beside an Add to Cart button, nor offer online buying while it is enquiry-only. The
 * price line then reads the commerce record (fixedPriceText: the buy box, cart, checkout, Razorpay, JSON-LD and
 * feed figure); the dispatch window is the shared one the owner approved (7–10 working days, Monday to
 * Saturday, from the required advance payment and confirmation of specifications; transit additional), and the
 * transport and installation facts are the shared ones checkout uses (productBuyingFacts.ts). No rupee figure is
 * typed. One cabin per order (singleUnitOffers.ts): the page says so, and the cart, checkout and order route
 * enforce it.
 */
const ID = "80";
const SKU = "POC-ATM-0808";
const SLUG = "portable-atm-cabin";

/** The price box's record for this page (ProductDetailServer: quoteOnlyPackagePrice(sku, purchasable)); none once it is sold online. */
export const atmCabinPackagePrice = (): QuoteOnlyPackagePrice | null => quoteOnlyPackagePrice(SKU, isPurchasable(ID)) ?? null;

/** The sentence under the copy's specifications table, as written. */
const SPECIFICATIONS_NOTE =
  "Final structural, electrical and equipment installation details are subject to the approved ATM machine model and site requirements.";

/** "Internal Layout": each area and its points, as written. */
const INTERNAL_LAYOUT: readonly { area: string; points: readonly string[] }[] = [
  {
    area: "ATM Machine Bay",
    points: [
      "Proposed 3 ft deep machine bay along the rear wall.",
      "Reinforced floor section designed for a machine load of up to 1,200 kg, subject to the approved structural design, machine footprint, load distribution and anchoring requirements.",
      "Cable conduit and machine anchoring provisions.",
    ],
  },
  {
    area: "Customer Lobby",
    points: [
      "Approximately 5 × 8 ft customer area.",
      "Anti-skid vinyl flooring.",
      "Proposed 900 mm clear entrance width.",
      "LED ceiling lighting.",
    ],
  },
  {
    area: "UPS Cabinet Space",
    points: ["Approximately 2 ft wide cabinet space.", "Ventilated cabinet arrangement.", "Dedicated 16 A electrical point."],
  },
  {
    area: "CCTV Provision",
    points: [
      "Two camera installation points.",
      "Concealed conduit and junction box.",
      "Provision for monitoring the ATM machine and entrance.",
    ],
  },
  {
    area: "Signage",
    points: [
      "Illuminated front signage band.",
      "Approximately 1 ft 6 in high.",
      "Plain signage panel suitable for the customer's branding.",
    ],
  },
  {
    area: "Air Conditioning Provision",
    points: [
      "Mounting bracket for a 1-ton split AC.",
      "Drain sleeve and dedicated 16 A electrical point.",
      "AC unit available at an additional quoted price.",
    ],
  },
];

/** "Standard Package Includes", as written. */
const PACKAGE_INCLUDES: readonly string[] = [
  "Complete prefabricated ATM cabin.",
  "Insulated walls and roof.",
  "Toughened glass frontage and entrance door.",
  "Reinforced ATM machine bay.",
  "Anti-skid flooring.",
  "Standard electrical wiring and lighting.",
  "Distribution board with electrical protection.",
  "UPS cabinet space.",
  "CCTV wiring provisions.",
  "Illuminated signage panel.",
  "AC mounting and electrical provision.",
];

/** Under the package list (owner, 2026-12-24): door hardware and the shutter are not promised until confirmed. */
const PACKAGE_INCLUDES_NOTE = "Door hardware, and a front rolling shutter if required, are confirmed in your written quotation.";

/** Sold online: door hardware and the shutter are confirmed with the specifications, before manufacturing. */
const ONLINE_PACKAGE_INCLUDES_NOTE =
  "Door hardware, and a front rolling shutter if required, are confirmed with you when the specifications are confirmed, before manufacturing.";

/** "Items Not Included", as written. */
const NOT_INCLUDED: readonly string[] = [
  "ATM machine.",
  "UPS equipment.",
  "CCTV cameras and recording equipment.",
  "Split air conditioning unit.",
  "Bank-specific branding and signage graphics.",
  "External power supply connection.",
  "Site foundation and earthing system.",
  "Transportation, unloading and placement charges.",
];

/** The sentence after "Items Not Included", as written. */
const NOT_INCLUDED_NOTE = "Additional equipment and services can be quoted separately.";

/**
 * "Price and Delivery": after the price line, what the standard price leaves out (owner, 2026-12-24), then the
 * copy's two sentences, as written. The price box note is the first two (quoteOnlyPackagePrices.ts).
 */
const PRICE_AND_DELIVERY: readonly string[] = [
  "The standard package price does not include the ATM machine, UPS equipment, CCTV cameras, the split AC unit or bank branding.",
  "Transportation, unloading and placement charges are confirmed according to the delivery PIN code and site conditions.",
  "Manufacturing, dispatch and installation timelines are confirmed in your written quotation.",
];

/**
 * "Price and Delivery" when sold online: what the price covers and leaves out (owner, 2026-12-25), the dispatch
 * window and its conditions (owner, 2026-12-25), then transport by PIN zone and unloading, as checkout charges them.
 */
const ONLINE_PRICE_AND_DELIVERY: readonly string[] = [
  "The price covers the standard cabin enclosure and the standard fittings listed above. It does not include the ATM machine, banking equipment, UPS equipment, CCTV cameras, the split AC unit, bank branding and signage, specialised security equipment or bank-specific customisations.",
  `Dispatched within ${DISPATCH_WINDOW_TEXT} (Monday to Saturday), counted from receipt of the required advance payment and confirmation of specifications. Transit time to your PIN code is additional.`,
  `${DELIVERY_SENTENCES} Unloading is not part of the transport charge: add the optional ${INSTALLATION_NAME} at checkout, which includes a crane or hydra for a standard single-unit placement, or arrange unloading at your site.`,
];

/** "Suitable Applications", as written. */
const APPLICATIONS: readonly string[] = [
  "Bank ATM installations.",
  "White-label ATM operators.",
  "Petrol pumps and highway facilities.",
  "Hospitals and healthcare campuses.",
  "Colleges and educational institutions.",
  "Industrial factories.",
  "Commercial buildings.",
  "Apartment complexes and housing societies.",
  "Bus terminals and public facilities.",
];

/** "Site Preparation and Installation", as written. */
const SITE_PREPARATION: readonly string[] = [
  "Share the delivery PIN code, site photographs and ATM machine model.",
  "Our team reviews the cabin layout and equipment installation requirements.",
  "We confirm pricing, transportation and dispatch timelines in writing.",
  "Prepare the foundation, electrical connection and earthing arrangements according to the approved drawings.",
  "The completed cabin is transported to the site for placement.",
  "The bank's authorized equipment installer installs and commissions the ATM machine, UPS and other equipment.",
];

/** "Site Preparation and Installation" when sold online: the third step states the dispatch window instead. */
const ONLINE_SITE_PREPARATION: readonly string[] = SITE_PREPARATION.map((step) =>
  step === "We confirm pricing, transportation and dispatch timelines in writing."
    ? `We confirm the specifications with you; the cabin is dispatched within ${DISPATCH_WINDOW_TEXT} (Monday to Saturday).`
    : step,
);

/** The owner's FAQs, in order, as written. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the cabin support an ATM machine?",
    a: "The cabin includes a reinforced machine bay: a reinforced floor section designed for a machine load of up to 1,200 kg, subject to the approved structural design, machine footprint, load distribution and anchoring requirements. This capacity applies to the machine bay only, not to the rest of the cabin floor.",
  },
  {
    q: "Is the cabin suitable for bank ATM installations?",
    a: "It is designed to accommodate common ATM installation requirements, including glass frontage, UPS space, electrical provisions, CCTV points and signage. Bank-specific requirements are reviewed before manufacturing.",
  },
  {
    q: "Is air conditioning included in the price?",
    a: "The standard package includes AC mounting, drainage and electrical provisions. The split AC unit can be supplied at an additional quoted price.",
  },
  {
    q: "Can two ATM machines fit inside this cabin?",
    a: "The 8 × 8 ft model is intended for one ATM machine. Larger 10 × 8 ft or 12 × 8 ft cabins can be quoted for multiple-machine arrangements.",
  },
  {
    q: "What security features are provided?",
    a: "The cabin includes toughened glass frontage and CCTV wiring provisions. A front rolling shutter and additional security equipment can be specified according to the bank's requirements and are confirmed in your written quotation.",
  },
  {
    q: "Can the ATM cabin be relocated?",
    a: "Yes. After the ATM equipment and service connections are safely removed, the cabin can be transported to another suitable location.",
  },
];

/** Sold online: the security answer without the written quotation; specialised security equipment is excluded. */
const SECURITY_Q = "What security features are provided?";
const ONLINE_SECURITY_A =
  "The cabin includes toughened glass frontage and CCTV wiring provisions. A front rolling shutter, if required, is confirmed with you when the specifications are confirmed, before manufacturing. Specialised security equipment is not included and can be quoted separately.";
const ONLINE_FAQS: readonly { q: string; a: string }[] = FAQS.map((faq) => (faq.q === SECURITY_Q ? { q: faq.q, a: ONLINE_SECURITY_A } : faq));

/** "Request a Quotation", as written. */
const REQUEST_A_QUOTATION =
  "Contact us with your ATM machine specification, required fittings and delivery location for a detailed quotation.";

/** Sold online: the quotation route stays, for what is not sold online (two or more cabins, or other products with it). */
const ONLINE_REQUEST_A_QUOTATION =
  "For two or more cabins, other products in the same order, or bank-specific fittings, contact us with your ATM machine specification, required fittings and delivery location for a detailed quotation.";

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** `packagePrice` is for tests only (null = no record); the page passes nothing and gets the price box's record. */
export const PortableAtmCabinContent = ({ packagePrice = atmCabinPackagePrice() }: { packagePrice?: QuoteOnlyPackagePrice | null }) => {
  const onlinePrice = isPurchasable(ID) ? fixedPriceText(ID) : undefined;
  const online = onlinePrice !== undefined;
  return (
    <div className="space-y-16">
      {/* Directly under the template's Specifications table, as the copy places it. */}
      <p data-specifications-note={SLUG} className="-mt-10 text-sm text-muted-foreground">
        {SPECIFICATIONS_NOTE}
      </p>

      <section id="internal-layout" aria-labelledby="internal-layout-heading">
        <h2 id="internal-layout-heading" className={HEADING}>
          Internal Layout
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {INTERNAL_LAYOUT.map((block) => (
            <div key={block.area} data-internal-layout-area={block.area} className="bg-card rounded-xl shadow-card border border-border p-5 sm:p-6">
              <h3 className="font-display text-lg font-semibold text-foreground mb-3">{block.area}</h3>
              <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
                {block.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          ))}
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
        <p data-package-hardware-note={SLUG} className="mt-4 text-muted-foreground">{online ? ONLINE_PACKAGE_INCLUDES_NOTE : PACKAGE_INCLUDES_NOTE}</p>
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
          {online ? (
            <p data-pricing-sentence={SLUG}>
              <strong className={STRONG}>{`Standard package price: ${onlinePrice} inclusive of GST.`}</strong>
            </p>
          ) : (
            packagePrice && (
              <p data-pricing-sentence={SLUG}>
                <strong className={STRONG}>{`Standard package price: ${packagePriceInclGst(packagePrice)} inclusive of GST.`}</strong>
              </p>
            )
          )}
          {(online ? ONLINE_PRICE_AND_DELIVERY : PRICE_AND_DELIVERY).map((line) => (
            <p key={line}>{line}</p>
          ))}
          {online && isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}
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

      <section id="site-preparation" aria-labelledby="site-preparation-heading">
        <h2 id="site-preparation-heading" className={HEADING}>
          Site Preparation and Installation
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {(online ? ONLINE_SITE_PREPARATION : SITE_PREPARATION).map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>

      <section id="portable-atm-cabin-faq" aria-labelledby="portable-atm-cabin-faq-heading">
        <h2 id="portable-atm-cabin-faq-heading" className={HEADING}>
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {(online ? ONLINE_FAQS : FAQS).map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section id="request-a-quotation" aria-labelledby="request-a-quotation-heading">
        <h2 id="request-a-quotation-heading" className={HEADING}>
          Request a Quotation
        </h2>
        <p className="text-muted-foreground">{online ? ONLINE_REQUEST_A_QUOTATION : REQUEST_A_QUOTATION}</p>
        <Link
          href="/contact"
          aria-label="Request a Quote for the Portable ATM Cabin"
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
export const ATM_CABIN_SPECIFICATIONS_NOTE = SPECIFICATIONS_NOTE;
export const ATM_CABIN_INTERNAL_LAYOUT = INTERNAL_LAYOUT;
export const ATM_CABIN_PACKAGE_INCLUDES = PACKAGE_INCLUDES;
export const ATM_CABIN_PACKAGE_INCLUDES_NOTE = PACKAGE_INCLUDES_NOTE;
export const ATM_CABIN_NOT_INCLUDED = NOT_INCLUDED;
export const ATM_CABIN_NOT_INCLUDED_NOTE = NOT_INCLUDED_NOTE;
export const ATM_CABIN_PRICE_AND_DELIVERY = PRICE_AND_DELIVERY;
export const ATM_CABIN_APPLICATIONS = APPLICATIONS;
export const ATM_CABIN_SITE_PREPARATION = SITE_PREPARATION;
export const ATM_CABIN_FAQS = FAQS;
export const ATM_CABIN_REQUEST_A_QUOTATION = REQUEST_A_QUOTATION;
export const ATM_CABIN_ONLINE_PACKAGE_INCLUDES_NOTE = ONLINE_PACKAGE_INCLUDES_NOTE;
export const ATM_CABIN_ONLINE_PRICE_AND_DELIVERY = ONLINE_PRICE_AND_DELIVERY;
export const ATM_CABIN_ONLINE_SITE_PREPARATION = ONLINE_SITE_PREPARATION;
export const ATM_CABIN_ONLINE_FAQS = ONLINE_FAQS;
export const ATM_CABIN_ONLINE_REQUEST_A_QUOTATION = ONLINE_REQUEST_A_QUOTATION;
