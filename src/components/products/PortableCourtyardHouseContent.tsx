import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { getProductById, getProductDetailPath } from "@/data/products";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Courtyard House, Two 30 × 12 ft Modules (id 60, POC-PCH-2x3012): the owner's page copy,
 * 2026-12-18, below the gallery.
 *
 * The copy's first paragraph is the product description (the introduction beside the gallery), its
 * base price is also in the price box there (quoteOnlyPackagePrices.ts), and every row of its
 * specification table is in the page's Specifications table (products.ts), which the page template
 * renders above this component. This component holds the rest of the owner's copy, word for word and in
 * the owner's order: "Two modules with a covered sit-out between them" (its second paragraph and the size
 * table), "Module A · Living and kitchen", "Module B · Two bedrooms and bathroom", "The covered sit-out",
 * "Base price and site quotation" with the "Request a Site Quote" button, "Where it fits", "How delivery
 * works" and the five FAQs. Corrections, 2026-12-18 (owner): fabrication is at our factory near Hosur,
 * and the kitchen counter sits over base cabinets, which the base price includes (upper cabinets are not).
 *
 * The copy's publishing notes ask for one link to the 1BHK House for buyers who want a single module. That
 * listing (id 58) is built on its own branch, so the closing line that links it appears only while it is
 * in the catalogue, and names it without its size ("Portable 1BHK House, 40 × 12 ft" → "Portable 1BHK
 * House"), as body copy does.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the house is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's gallery list and publishing notes are instructions, not page copy.
 * src/data/portableCourtyardHouse.test.ts guards it.
 */
const ID = "60";
const SKU = "POC-PCH-2x3012";

/** The Portable 1BHK House (id 58), linked once in the closing line; undefined until that listing is in the catalogue. */
const ONE_BHK = getProductById("58");

/** A listing's name as body copy says it: without a trailing size ("Portable 1BHK House, 40 × 12 ft" → "Portable 1BHK House"). */
const proseName = (name: string) => name.replace(/,\s*\d[\s\S]*$/, "");

/** A paragraph or list item of the owner's copy, with the words the owner set in bold. */
type Para = { text: string; bold: readonly string[] };

/** The second paragraph under "Two modules with a covered sit-out between them" (the first is the description). */
const LAYOUT: Para = {
  text: "The layout separates the living and sleeping areas. The modules are transported separately, then positioned on the prepared base and joined by the sit-out roof on site. We plan the gap between the modules and the orientation of the openings around your plot.",
  bold: [],
};

/** The owner's size table: one row. */
const SIZE_ROW = {
  configuration: "Two 30 × 12 ft modules",
  floorArea: "720 sq ft",
  sitOut: "Typically 10–12 ft wide, open at both ends",
} as const;

const PRICE_HEADING = `Base price including ${GST_PERCENT_LABEL} GST`;

/** "Module A · Living and kitchen", in order. */
const MODULE_A: readonly Para[] = [
  { text: "Open living and dining area, approximately 18 × 12 ft.", bold: ["18 × 12 ft"] },
  { text: "Kitchen area, approximately 12 × 12 ft, with a granite counter over base cabinets, sink, two-burner provision and exhaust fan.", bold: ["12 × 12 ft"] },
  { text: "Full-height glazed door opening onto the sit-out, with windows on the outer long wall for cross-ventilation.", bold: [] },
  { text: "Wiring for fans, lights, a refrigerator point and a 16 A kitchen point.", bold: [] },
];

/** "Module B · Two bedrooms and bathroom", in order, and the note under it. */
const MODULE_B: readonly Para[] = [
  { text: "Two bedrooms, approximately 11 × 12 ft and 12 × 12 ft, each with a window and wardrobe.", bold: ["11 × 12 ft", "12 × 12 ft"] },
  { text: "Bathroom, approximately 7 × 5 ft, with a Western WC, wash basin, shower, geyser point and exhaust fan.", bold: ["7 × 5 ft"] },
  { text: "A short internal passage provides access to the bathroom. Bedroom doors open on the sit-out side.", bold: [] },
];
const ROOM_SIZES_NOTE = "Room dimensions are indicative. Your final drawing confirms room sizes, door positions and circulation.";

/** "The covered sit-out". */
const SIT_OUT =
  "A steel-framed roof with insulated panels spans the gap between the two modules. Both ends are open, so you can orient the sit-out towards the garden or approach. Paving or decking can be quoted after reviewing the ground levels.";

/**
 * "Base price and site quotation": the first sentence is built around the price (bold, with the words
 * the copy sets in bold after it), the second is the price record's own wording, and the third follows.
 */
const PRICE_BOLD_AFTER = "GST-inclusive base price";
const PRICE_COVERS = "covers both fitted modules and the covered sit-out roof.";
const QUOTED_SEPARATELY_NOTE = "Paving or decking, foundation work, freight and crane hire are quoted separately.";
const TRANSPORT: Para = {
  text: "Each module is 12 ft wide, so we confirm the route, site access and delivery arrangements with the transporter before accepting the order.",
  bold: ["12 ft wide"],
};

/** The words under "Request a Site Quote". */
const SITE_QUOTE =
  "Share your delivery PIN code, plot dimensions and a photo of the access road. We’ll confirm the layout, sit-out width, foundation drawing and site-specific charges in your written quotation.";

/** "Where it fits", in order. */
const WHERE_IT_FITS: readonly string[] = [
  "Weekend houses on farmhouse plots.",
  "Resort guest accommodation with a private outdoor seating area.",
  "On-site living during a main-house build, with later use as a guest house.",
  "Accommodation for an estate caretaker and family.",
];

/** "How delivery works": each step's lead (bold in the copy), then its text. */
const DELIVERY_STEPS: readonly { lead: string; para: Para }[] = [
  { lead: "Review the plot and access.", para: { text: "Share the site dimensions and approach-road photos.", bold: [] } },
  { lead: "Confirm the drawings.", para: { text: "We provide the module layout, sit-out dimensions and foundation drawing.", bold: [] } },
  {
    lead: "Build the modules.",
    para: {
      text: "Fabrication takes place at our factory near Hosur. The indicative build window is 6–8 weeks, subject to the agreed specification and schedule.",
      bold: ["6–8 weeks"],
    },
  },
  {
    lead: "Place and connect.",
    para: {
      text: "The modules arrive on separate trailers. Crane placement, roof-link assembly and utility connections follow the agreed site schedule.",
      bold: [],
    },
  },
];

/** The owner's FAQs, in order. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Can the modules be placed in an L-shape?",
    a: "Yes. We can redraw the roof link for an L-shaped layout. A link extending beyond 12 ft is priced in the revised quotation.",
  },
  {
    q: "Can I order one module now and add the second later?",
    a: "Yes. Module A can be planned for standalone use with an added toilet. Tell us before fabrication so the wall panel and wiring can be prepared for the second module.",
  },
  {
    q: "Can I add a second bathroom?",
    a: "Yes. A second bathroom can be planned at the kitchen end of Module A. Allow approximately 35 sq ft from the kitchen area, subject to the final layout.",
  },
  {
    q: "Can the house be moved to another plot?",
    a: "The modules are designed to be lifted separately, and the roof link can be unbolted for relocation. The relocation quotation confirms access, transport, lifting and reconnection for the new plot.",
  },
  {
    q: "Can I protect the sit-out from wind-driven rain?",
    a: "A 3 ft roof overhang on the exposed side or a sliding glass screen at one end can be quoted as an option.",
  },
];

/** The one link out of the copy (publishing notes: "Link once to the 1BHK House for buyers looking for a single module"). */
const CLOSING = (name: string) => ({ before: "Looking for a single module? See the ", link: name, after: "." }) as const;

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

export const PortableCourtyardHouseContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  const closing = ONE_BHK ? CLOSING(proseName(ONE_BHK.name)) : undefined;
  return (
    <div className="space-y-16">
      <section id="two-modules" aria-labelledby="two-modules-heading">
        <h2 id="two-modules-heading" className={HEADING}>
          Two modules with a covered sit-out between them
        </h2>
        <p className="text-muted-foreground">
          <WithBold para={LAYOUT} />
        </p>
        {/* On phones the row stacks as configuration, floor area, sit-out and price, so nothing scrolls sideways. */}
        <div className="mt-6 bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Courtyard House: configuration, enclosed floor area, covered sit-out and base price</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Configuration</th>
                <th scope="col" className="py-3 px-4 text-right font-semibold text-foreground">Enclosed floor area</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Covered sit-out</th>
                <th scope="col" className="py-3 pl-4 text-right font-semibold text-foreground">{PRICE_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              <tr data-size-row={SKU} className="block py-4 sm:table-row sm:py-0">
                <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top">
                  {SIZE_ROW.configuration}
                </th>
                <td className="block mt-1 sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
                  <span className="sm:hidden text-muted-foreground">Enclosed floor area: </span>
                  <strong className={STRONG}>{SIZE_ROW.floorArea}</strong>
                </td>
                <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                  <span className="sm:hidden">Covered sit-out: </span>
                  {SIZE_ROW.sitOut}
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
      </section>

      <section id="module-a" aria-labelledby="module-a-heading">
        <h2 id="module-a-heading" className={HEADING}>
          Module A · Living and kitchen
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {MODULE_A.map((item) => (
            <li key={item.text}>
              <WithBold para={item} />
            </li>
          ))}
        </ul>
      </section>

      <section id="module-b" aria-labelledby="module-b-heading">
        <h2 id="module-b-heading" className={HEADING}>
          Module B · Two bedrooms and bathroom
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {MODULE_B.map((item) => (
            <li key={item.text}>
              <WithBold para={item} />
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm italic text-muted-foreground">{ROOM_SIZES_NOTE}</p>
      </section>

      <section id="covered-sit-out" aria-labelledby="covered-sit-out-heading">
        <h2 id="covered-sit-out-heading" className={HEADING}>
          The covered sit-out
        </h2>
        <p className="text-muted-foreground">{SIT_OUT}</p>
      </section>

      <section id="base-price" aria-labelledby="base-price-heading">
        <h2 id="base-price-heading" className={HEADING}>
          Base price and site quotation
        </h2>
        <p className="text-muted-foreground" data-listed-price-line={SKU}>
          {price ? (
            <>
              The <strong className={STRONG}>{`${packagePriceInclGst(price)} ${PRICE_BOLD_AFTER}`}</strong> {PRICE_COVERS}
            </>
          ) : (
            <>The base price {PRICE_COVERS}</>
          )}{" "}
          {QUOTED_SEPARATELY_NOTE} <WithBold para={TRANSPORT} />
        </p>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Courtyard House"
          data-site-quote="portable-courtyard-house"
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
        <p className="mt-4 text-muted-foreground">{SITE_QUOTE}</p>
      </section>

      <section id="where-it-fits" aria-labelledby="where-it-fits-heading">
        <h2 id="where-it-fits-heading" className={HEADING}>
          Where it fits
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {WHERE_IT_FITS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section id="how-delivery-works" aria-labelledby="how-delivery-works-heading">
        <h2 id="how-delivery-works-heading" className={HEADING}>
          How delivery works
        </h2>
        <ol className="list-decimal space-y-3 pl-5 text-muted-foreground">
          {DELIVERY_STEPS.map((step) => (
            <li key={step.lead}>
              <strong className={STRONG}>{step.lead}</strong> <WithBold para={step.para} />
            </li>
          ))}
        </ol>
      </section>

      <section id="courtyard-house-faq" aria-labelledby="courtyard-house-faq-heading">
        <h2 id="courtyard-house-faq-heading" className={HEADING}>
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
        {ONE_BHK && closing && (
          <p className="mt-8 text-muted-foreground" data-single-module-link>
            {closing.before}
            <Link href={getProductDetailPath(ONE_BHK)} className="font-semibold text-accent hover:underline">
              {closing.link}
            </Link>
            {closing.after}
          </p>
        )}
      </section>
    </div>
  );
};

/** The owner's copy, for tests. */
export const PORTABLE_COURTYARD_LAYOUT = LAYOUT;
export const PORTABLE_COURTYARD_SIZE_ROW = SIZE_ROW;
export const PORTABLE_COURTYARD_MODULE_A = MODULE_A;
export const PORTABLE_COURTYARD_MODULE_B = MODULE_B;
export const PORTABLE_COURTYARD_ROOM_SIZES_NOTE = ROOM_SIZES_NOTE;
export const PORTABLE_COURTYARD_SIT_OUT = SIT_OUT;
export const PORTABLE_COURTYARD_PRICE_TEXT = {
  boldAfterPrice: PRICE_BOLD_AFTER,
  covers: PRICE_COVERS,
  quotedSeparately: QUOTED_SEPARATELY_NOTE,
  transport: TRANSPORT,
} as const;
export const PORTABLE_COURTYARD_SITE_QUOTE = SITE_QUOTE;
export const PORTABLE_COURTYARD_WHERE_IT_FITS = WHERE_IT_FITS;
export const PORTABLE_COURTYARD_DELIVERY_STEPS = DELIVERY_STEPS;
export const PORTABLE_COURTYARD_FAQS = FAQS;
export const PORTABLE_COURTYARD_CLOSING = CLOSING;
export const PORTABLE_COURTYARD_PROSE_NAME = proseName;
