import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Studio House, 30 × 12 ft (id 57, POC-PSH-3012): the owner's page copy, 2026-12-17, below the
 * gallery.
 *
 * The introduction is the product description, and the ex-works price is also in the price box beside
 * the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy, word for
 * word and in the owner's order: the size table row, "Portable Studio House — 360 sq ft, factory-finished"
 * with its three parts (the last, "Delivery and site preparation", followed by the "Request a Site Quote"
 * button), and the two FAQs, the second of which links the Family Prefab Home 2BHK once.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the studio is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published, and the four upgrades carry no price (quoted on request). The owner's "Before publishing"
 * notes are instructions, not page copy. src/data/portableStudioHome.test.ts guards it.
 */
const ID = "57";
const SKU = "POC-PSH-3012";

/** The one link out of the copy: the Family Prefab Home 2BHK (id 4), named in the second FAQ. */
const TWO_BHK_PATH = "/products/family-prefab-home-2bhk";

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "30 × 12 ft",
  floorArea: "360 sq ft",
  bestFor:
    "Farm stays, guest accommodation and weekend use. Includes an open living and sleeping area, a kitchenette and a separate bathroom.",
} as const;

const PRICE_HEADING = `Price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's "Layout and standard fit-out" paragraphs. */
const LAYOUT: readonly string[] = [
  "The bathroom sits at one end and comes tiled and plumbed, with a WC, shower and washbasin. Beside it, the kitchenette includes a counter, sink, hob provision, countertop sockets and a window above the counter. The remaining open area gives you room to arrange a bed, sofa, table and wardrobe.",
  "The standard finish includes insulated sandwich-panel walls and roof, finished flooring over a cement-board deck, windows with mesh screens and grilles, and a lockable entrance door. Lights, fans, switches and sockets come fitted and wired to an MCB distribution board.",
];

/** The owner's optional upgrades, in order. No prices: each is quoted on request. */
const UPGRADES: readonly string[] = [
  "Upper and lower kitchen cabinets",
  "Air-conditioning unit, with an AC sleeve and power point provided",
  "Furniture package with a bed, wardrobe, table and chairs",
  "Timber or composite front deck with a step and railing",
];

/** The owner's first "Delivery and site preparation" paragraph. */
const SITE_PREPARATION =
  "The studio needs a level prepared base, a water supply, a drain or septic connection and single-phase power. We provide a base and service connection drawing with the quotation. The module travels on one truck and is lifted into place. We confirm the placement and connection schedule after reviewing access for the truck and lifting equipment, the base and utility readiness.";

/** The owner's FAQs. `link` names the words in the answer that link to another page. */
const FAQS: readonly { q: string; a: string; link?: { text: string; href: string } }[] = [
  {
    q: "Does the studio need building approval?",
    a: "Approval requirements depend on the plot, land use and local authority. Check the requirements for your site before placement. We can provide the drawings and specifications for your application.",
  },
  {
    q: "Can I place two studios together?",
    a: "Two studios can be arranged side by side or end to end, each with its own entrance, bathroom and kitchenette. For a single connected two-bedroom layout, see the Family Prefab Home 2BHK.",
    link: { text: "Family Prefab Home 2BHK", href: TWO_BHK_PATH },
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-xl font-display font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

/** An FAQ answer, with its link (if any) wrapped around the named words in place. */
function FaqAnswer({ a, link }: { a: string; link?: { text: string; href: string } }) {
  const at = link ? a.indexOf(link.text) : -1;
  if (!link || at < 0) return <>{a}</>;
  return (
    <>
      {a.slice(0, at)}
      <Link href={link.href} className="text-accent hover:underline font-medium">
        {link.text}
      </Link>
      {a.slice(at + link.text.length)}
    </>
  );
}

export const PortableStudioHomeContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-price" aria-labelledby="size-and-price-heading">
        <h2 id="size-and-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, floor area, price and use, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The 30 × 12 ft Portable Studio House: size, floor area, price and what it is best suited for</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Floor area</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground whitespace-nowrap">{PRICE_HEADING}</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">Best suited for</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                  {SIZE_ROW.size}
                </th>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">Floor area: </span>
                  {SIZE_ROW.floorArea}
                </td>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {price ? (
                    <strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(price)}</strong>
                  ) : (
                    "On quotation"
                  )}
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                  {SIZE_ROW.bestFor}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="studio-home" aria-labelledby="studio-home-heading">
        <h2 id="studio-home-heading" className={HEADING}>
          Portable Studio House — 360 sq ft, factory-finished
        </h2>
        <div className="space-y-10 text-muted-foreground">
          <div>
            <h3 className={SUBHEADING}>Layout and standard fit-out</h3>
            <div className="space-y-4">
              {LAYOUT.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>

          <div>
            <h3 className={SUBHEADING}>Optional upgrades</h3>
            <ul className="list-disc space-y-2 pl-5">
              {UPGRADES.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className={SUBHEADING}>Delivery and site preparation</h3>
            <div className="space-y-4">
              <p>{SITE_PREPARATION}</p>
              <p>
                {price && (
                  <>
                    The displayed price covers the standard studio{" "}
                    <strong className={STRONG} data-listed-price-line={SKU}>ex-works</strong>.{" "}
                  </>
                )}
                Your written quotation itemises transport to your PIN code, unloading and placement, the base, utility connections and any upgrades you choose.
              </p>
              <p>
                Share your <strong className={STRONG}>site PIN code, plot dimensions and intended use</strong> to receive the layout and an itemised quotation.
              </p>
            </div>
          </div>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the 30 × 12 ft Portable Studio House"
          data-site-quote="portable-studio-home-30x12"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="faq" aria-labelledby="portable-studio-home-faq-heading">
        <h2 id="portable-studio-home-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <FaqAnswer a={faq.a} link={faq.link} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const PORTABLE_STUDIO_FAQS = FAQS;
export const PORTABLE_STUDIO_LAYOUT = LAYOUT;
export const PORTABLE_STUDIO_UPGRADES = UPGRADES;
export const PORTABLE_STUDIO_SITE_PREPARATION = SITE_PREPARATION;
export const PORTABLE_STUDIO_SIZE_ROW = SIZE_ROW;
