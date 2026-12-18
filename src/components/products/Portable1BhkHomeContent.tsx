import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable 1BHK House, 40 × 12 ft (id 58, POC-P1BHK-4012): the owner's page copy, 2026-12-17, below the gallery.
 *
 * The introduction is the product description, and the base price is also in the price box beside the
 * gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy, word for
 * word and in the owner's order: the size table, the "Request a Site Quote" button and the ex-works note,
 * then "Inside the home", "Standard fit-out", "Optional upgrades", "Delivery and site preparation", the
 * two FAQs and the closing line that links the Family Prefab Home 2BHK once. Two owner-approved changes
 * (2026-12-17): the kitchenette sits "along one long wall" (the copy said "the far wall"; the interior
 * view shows it along the side), and the deck sentence says "exterior pictures" (no image label wording).
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the home is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published, and the four upgrades carry no price (quoted on request). The owner's "Publishing notes"
 * are instructions, not page copy. src/data/portable1bhkHome.test.ts guards it.
 */
const ID = "58";
const SKU = "POC-P1BHK-4012";

/** The one link out of the copy: the Family Prefab Home 2BHK (id 4), named in the closing line. */
const TWO_BHK_PATH = "/products/family-prefab-home-2bhk";
const TWO_BHK_NAME = "Family Prefab Home 2BHK";

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "40 × 12 ft",
  floorArea: "480 sq ft",
  layout: "1 private bedroom, living room, kitchenette, and bathroom",
} as const;

const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's note under the size table. The first sentence is shown only beside the price. */
const EX_WORKS_NOTE = "The base price is ex-works.";
const QUOTED_SEPARATELY_NOTE =
  "Transport, unloading and placement, foundation, site utility connections, and optional upgrades are quoted separately.";

/** A paragraph of the owner's copy, with the words the owner set in bold. */
type Para = { text: string; bold: readonly string[] };

/** The owner's "Inside the home" paragraphs ("along one long wall": owner, 2026-12-17). */
const INSIDE: readonly Para[] = [
  {
    text: "The entrance opens into a living room approximately 16 ft long, with a kitchenette along one long wall. The kitchenette includes a counter, sink, hob provision, and countertop sockets. A short passage leads to a tiled bathroom with a WC, shower, and washbasin.",
    bold: ["16 ft long"],
  },
  {
    text: "The bedroom is approximately 12 × 11 ft and has its own door. Windows on two walls provide cross-ventilation, and the room has space for a double bed and wardrobe. Final room dimensions are confirmed on the approved layout.",
    bold: ["12 × 11 ft"],
  },
];

/** The owner's "Standard fit-out" list, in order. */
const FIT_OUT: readonly string[] = [
  "Insulated sandwich-panel walls and roof, with finished flooring over a cement-board deck.",
  "Lockable entrance door and windows with mesh screens and grilles.",
  "Kitchenette counter with sink, hob provision, and countertop sockets.",
  "Tiled bathroom with WC, shower, washbasin, and internal plumbing.",
  "Lights, fans, switches, and sockets wired to an MCB distribution board, plus an AC provision in the bedroom.",
];

/** The owner's upgrades table, in order. No prices: each is quoted on request. */
const UPGRADES: readonly { upgrade: string; adds: string }[] = [
  { upgrade: "Kitchen cabinetry", adds: "Wall and base cabinets around the kitchenette counter" },
  { upgrade: "Bedroom AC", adds: "Air-conditioning equipment for the bedroom" },
  { upgrade: "Furniture package", adds: "Bed, wardrobe, sofa, table, and chairs" },
  { upgrade: "Front deck", adds: "A verandah with steps and railing" },
];

/** The owner's line under the upgrades table ("exterior pictures": owner, 2026-12-17). */
const UPGRADES_NOTE: Para = {
  text: "All upgrades are quoted on request. The deck shown in the exterior pictures is optional.",
  bold: ["quoted on request"],
};

/** The owner's "Delivery and site preparation" paragraph. */
const SITE_PREPARATION: Para = {
  text: "The home needs a prepared level base, water supply, a drain or septic connection, and single-phase power. Share your delivery PIN code, plot dimensions, and vehicle access details so we can confirm the layout, placement method, and site requirements. We provide the base and utility connection drawing with the quotation.",
  bold: ["delivery PIN code, plot dimensions, and vehicle access details"],
};

/** The owner's FAQs. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can I make the bedroom larger or the living room smaller?",
    a: "Yes. We can adjust the room proportions within the 40 ft length, subject to the bathroom and kitchenette service positions. The final layout is agreed at the quotation stage.",
  },
  {
    q: "Does it come furnished?",
    a: "Furniture is available as an optional factory-fitted package. The base price includes the standard fit-out listed above.",
  },
];

/** The owner's closing line; the 2BHK's name is the link. */
const CLOSING = { before: "Need a second bedroom? See our ", link: TWO_BHK_NAME, after: "." } as const;

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** A paragraph's text with the owner's bold phrases wrapped in place. */
function WithBold({ para }: { para: Para }) {
  const parts: (string | { b: string })[] = [para.text];
  for (const phrase of para.bold) {
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (typeof part !== "string") continue;
      const at = part.indexOf(phrase);
      if (at < 0) continue;
      parts.splice(i, 1, part.slice(0, at), { b: phrase }, part.slice(at + phrase.length));
      break;
    }
  }
  return (
    <>
      {parts.map((part, i) =>
        typeof part === "string" ? (
          part
        ) : (
          <strong key={i} className={STRONG}>
            {part.b}
          </strong>
        ),
      )}
    </>
  );
}

export const Portable1BhkHomeContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-price" aria-labelledby="size-and-price-heading">
        <h2 id="size-and-price-heading" className={HEADING}>
          Size and price
        </h2>
        {/* On phones the row stacks as size, floor area, layout and price, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable 1BHK House: size, floor area, layout and base price</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground">Floor area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Layout</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground">{PRICE_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                  {SIZE_ROW.size}
                </th>
                <td className="block mt-1 sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">Floor area: </span>
                  <strong className={STRONG}>{SIZE_ROW.floorArea}</strong>
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                  <span className="sm:hidden">Layout: </span>
                  {SIZE_ROW.layout}
                </td>
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">{`${PRICE_HEADING}: `}</span>
                  {price ? (
                    <strong className={STRONG} data-listed-price={SKU}>{packagePriceInclGst(price)}</strong>
                  ) : (
                    "On quotation"
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable 1BHK House"
          data-site-quote="portable-1bhk-home"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
        <p className="mt-4 text-sm italic text-muted-foreground" data-listed-price-line={SKU}>
          {price && <>{EX_WORKS_NOTE} </>}
          {QUOTED_SEPARATELY_NOTE}
        </p>
      </section>

      <section id="inside-the-home" aria-labelledby="inside-the-home-heading">
        <h2 id="inside-the-home-heading" className={HEADING}>
          Inside the home
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {INSIDE.map((p) => (
            <p key={p.text}>
              <WithBold para={p} />
            </p>
          ))}
        </div>
      </section>

      <section id="standard-fit-out" aria-labelledby="standard-fit-out-heading">
        <h2 id="standard-fit-out-heading" className={HEADING}>
          Standard fit-out
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {FIT_OUT.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section id="optional-upgrades" aria-labelledby="optional-upgrades-heading">
        <h2 id="optional-upgrades-heading" className={HEADING}>
          Optional upgrades
        </h2>
        {/* On phones each row stacks as the upgrade and what can be added, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">Optional upgrades for the Portable 1BHK House, each quoted on request</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Upgrade</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">What can be added</th>
              </tr>
            </thead>
            <tbody>
              {UPGRADES.map((u) => (
                <tr key={u.upgrade} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                    {u.upgrade}
                  </th>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">{u.adds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-muted-foreground">
          <WithBold para={UPGRADES_NOTE} />
        </p>
      </section>

      <section id="delivery-and-site-preparation" aria-labelledby="delivery-and-site-preparation-heading">
        <h2 id="delivery-and-site-preparation-heading" className={HEADING}>
          Delivery and site preparation
        </h2>
        <p className="text-muted-foreground">
          <WithBold para={SITE_PREPARATION} />
        </p>
      </section>

      <section id="faq" aria-labelledby="portable-1bhk-home-faq-heading">
        <h2 id="portable-1bhk-home-faq-heading" className={HEADING}>
          FAQs
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <p className="mt-8 text-muted-foreground">
          {CLOSING.before}
          <Link href={TWO_BHK_PATH} className="font-semibold text-accent hover:underline">
            {CLOSING.link}
          </Link>
          {CLOSING.after}
        </p>
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const PORTABLE_1BHK_SIZE_ROW = SIZE_ROW;
export const PORTABLE_1BHK_NOTES = { exWorks: EX_WORKS_NOTE, quotedSeparately: QUOTED_SEPARATELY_NOTE } as const;
export const PORTABLE_1BHK_INSIDE = INSIDE;
export const PORTABLE_1BHK_FIT_OUT = FIT_OUT;
export const PORTABLE_1BHK_UPGRADES = UPGRADES;
export const PORTABLE_1BHK_UPGRADES_NOTE = UPGRADES_NOTE;
export const PORTABLE_1BHK_SITE_PREPARATION = SITE_PREPARATION;
export const PORTABLE_1BHK_FAQS = FAQS;
export const PORTABLE_1BHK_CLOSING = CLOSING;
