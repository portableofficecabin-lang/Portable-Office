import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Weighbridge Operator Cabin, 10 × 8 ft (id 63, POC-WOC-1008): the owner's page copy, 2026-12-19, below the
 * gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This component
 * holds the rest of the owner's copy, in the owner's order: "Size and base price" (the size table), "Layout
 * and included fit-out", "Delivery and site quotation" with the "Request a Site Quote" button, and the five
 * FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy put a full-width console beneath a deck-facing
 * front window with a 2 ft sliding section, and the entrance door in the rear wall. The pictures show the
 * console desk along the back wall (no window there), a two-panel sliding window onto the weighing deck in
 * the side wall beside it, the steel door beside a wide sliding window in the front wall, a sliding window
 * in the opposite side wall, and a three-drawer pedestal; the owner chose "Match the pictures". So the
 * layout list and the first FAQ describe that arrangement. The copy's fittings stay as listed: the
 * stainless-steel document tray (at the deck-side window), the printer shelf, the UPS bay, the cabin
 * fittings and the cable ducts.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's gallery and publishing notes and its internal price check are instructions, not
 * page copy. src/data/weighbridgeOperatorCabin.test.ts guards it.
 */
const ID = "63";
const SKU = "POC-WOC-1008";
const SLUG = "weighbridge-operator-cabin";

/** "Size and base price": the one size the copy lists. */
const SIZE = { external: "10 × 8 ft", footprint: "80 sq ft" } as const;

/** "Layout and included fit-out": each item's lead (bold in the copy), then its text. Matched to the pictures. */
const FIT_OUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Operator console",
    text: "A full-width, 30 in-deep desk along the back wall, with cable cut-outs, a printer shelf, a floor-level UPS bay and a three-drawer pedestal.",
  },
  {
    lead: "Deck-facing window",
    text: "A toughened-glass, two-panel sliding window in the side wall beside the desk, overlooking the weighing deck, with a stainless-steel document tray for handing weighing slips to drivers.",
  },
  {
    lead: "Front and side visibility and access",
    text: "A steel entrance door with a lever lock in the front wall, beside a wide two-panel sliding window, and a sliding window in the opposite side wall.",
  },
  {
    lead: "Cabin fittings",
    text: "A wall-mounted file rack, coat hook and first-aid box bracket.",
  },
  {
    lead: "Cable routing",
    text: "Two 50 mm floor ducts with a weatherproof gland plate for the load-cell and network cables. A frame-bonded earth stud is provided for coordination with the weighbridge supplier.",
  },
];

/** "Delivery and site quotation": the paragraph after the price sentences (which are read from the price record). */
const SITE_QUOTE =
  "Share your delivery PIN code, cabin position, direction of truck travel and equipment layout. We’ll confirm the window orientation, console arrangement and cable entry positions in your written quotation. The indicative fabrication period is 2–3 weeks, subject to the agreed fit-out and production schedule.";

/** The owner's FAQs, in order. The first is matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Which way should the cabin face?",
    a: "The side window beside the desk should face the weighing deck. Share the traffic direction and the side on which you plan to hand slips to drivers so we can orient the document tray and mirror the layout if needed.",
  },
  {
    q: "Can the cabin sit at ground level?",
    a: "Yes, if it gives the operator a clear view of the deck and vehicle approach. Where a raised position suits the site, we can quote a plinth or a steel stand with steps.",
  },
  {
    q: "Does it include a toilet?",
    a: "A separate toilet unit can be quoted for sites that require one.",
  },
  {
    q: "Can two operators use the cabin?",
    a: "The full-width desk can be configured for two operators, subject to the size and placement of the equipment. Ask for the 10 × 10 ft option if you also need visitor seating.",
  },
  {
    q: "Can the cabin be relocated?",
    a: "The cabin is designed to lift as one unit with the fitted desk and wiring in place. The relocation quote confirms lifting, transport and reconnection.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const WeighbridgeOperatorCabinContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and base price
        </h2>
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Weighbridge Operator Cabin’s size, footprint and base price</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-3 font-semibold text-foreground">External size</th>
                <th scope="col" className="py-3 px-3 text-right font-semibold text-foreground">Gross footprint</th>
                <th scope="col" className="py-3 pl-3 text-right font-semibold text-foreground">
                  Base price incl. {GST_PERCENT_LABEL} GST
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className={`py-3 pr-3 whitespace-nowrap ${STRONG}`}>{SIZE.external}</th>
                <td className={`py-3 px-3 text-right whitespace-nowrap ${STRONG}`}>{SIZE.footprint}</td>
                <td className={`py-3 pl-3 text-right ${STRONG}`} data-listed-price-line={SKU}>
                  {price ? (
                    <span className="whitespace-nowrap" data-listed-price={SKU}>
                      {packagePriceInclGst(price)}
                    </span>
                  ) : (
                    "Price on quotation"
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="layout-and-fit-out" aria-labelledby="layout-and-fit-out-heading">
        <h2 id="layout-and-fit-out-heading" className={HEADING}>
          Layout and included fit-out
        </h2>
        <ul className="list-disc space-y-3 pl-5 text-muted-foreground">
          {FIT_OUT.map((item) => (
            <li key={item.lead}>
              <strong className={STRONG}>{item.lead}.</strong> {item.text}
            </li>
          ))}
        </ul>
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {price && <p>{`${price.covers} ${price.quotedSeparately}`}</p>}
          <p>{SITE_QUOTE}</p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Weighbridge Operator Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="weighbridge-cabin-faq" aria-labelledby="weighbridge-cabin-faq-heading">
        <h2 id="weighbridge-cabin-faq-heading" className={HEADING}>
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

/** The owner's copy, for tests. */
export const WEIGHBRIDGE_CABIN_SIZE = SIZE;
export const WEIGHBRIDGE_CABIN_FIT_OUT = FIT_OUT;
export const WEIGHBRIDGE_CABIN_SITE_QUOTE = SITE_QUOTE;
export const WEIGHBRIDGE_CABIN_FAQS = FAQS;
