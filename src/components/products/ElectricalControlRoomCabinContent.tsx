import { Fragment } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { ONLINE_CABIN_BUYING_TERMS, fixedPriceText } from "@/data/productBuyingFacts";
import { ONE_PER_ORDER_TERMS, isSingleUnitOfferSku } from "@/lib/pricing/singleUnitOffers";

/**
 * Electrical Control Room Cabin, 20 × 10 ft (id 64, POC-ECR-2010): the owner's page copy, 2026-12-19,
 * below the gallery.
 *
 * The introduction is the product description (beside the gallery), the price is also in the buy box
 * there (productCommerce.ts), and every row of the specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price" (the size
 * table), "Layout and included fit-out", "Delivery and site quotation" with the "Request a Site Quote"
 * button, and the FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy specified a separate steel door and an
 * operator's area (desk, chair, logbook shelf, window and AC point) at one end, a covered floor cable
 * trench with gland plates along the panel wall, a rubber aisle mat, and two high-level exhaust fans with
 * two low-level louvred inlets. The pictures show one double equipment-entry door with a sliding window
 * beside it, panels along the window-free long wall, no trench covers or mat, and one high-level louvred
 * vent with a weather hood in the end wall, and the owner chose "Match the pictures". So the second door,
 * the operator's area and its furniture, the trench and the mat are gone from the standard build, and the
 * ventilation is the one louvred vent. The trench question in the FAQs now asks whether a trench can be
 * added, with the copy's own answer, and the trench joins the copy's list of options.
 *
 * SOLD ONLINE, one cabin per order (owner brief 2026-12-24; enquiry-only before). The price is read
 * from the commerce record (fixedPriceText: the buy box, cart, checkout, JSON-LD and feed figure), never
 * typed here, and only the GST-inclusive figure is published. The delivery paragraph states the shared
 * online buying terms (ONLINE_CABIN_BUYING_TERMS), so this page cannot promise other terms than checkout;
 * "Request a Site Quote" stays for layout changes and options. The copy's gallery and publishing notes and
 * its internal pricing are instructions, not page copy. src/data/electricalControlRoomCabin.test.ts guards
 * it.
 *
 * PANEL-READY (owner, 2026-12-24). The price is for the panel-ready cabin: LT panels, MCC panels,
 * distribution boards, specialised switchgear and split AC are not included and can be supplied separately
 * to the customer's electrical requirements, on quotation. The delivery paragraph and the first FAQ say so
 * here; the introduction and the Options row say so in products.ts (the feed submits both), and so does the
 * JSON-LD description in productSEO.ts. The copy's panel count, and the measurements production has not
 * confirmed (the door size, the aisle width, the panel width, the trench depth and the earthing-stud size),
 * are gone; no new specification replaces them. The dispatch location the owner confirmed follows the
 * online buying terms.
 */
const ID = "64";
const SKU = "POC-ECR-2010";
const SLUG = "electrical-control-room-cabin";

/** "Size and base price": the size table's one row (the price is read from the price record). */
const SIZE = { externalSize: "20 × 10 ft", grossFootprint: "200 sq ft" } as const;

/**
 * "Layout and included fit-out", in the copy's order, matched to the pictures. Each item's lead is bold in
 * the copy; text between ** markers is bold too.
 */
const LAYOUT: readonly { lead: string; text: string }[] = [
  { lead: "Panel wall", text: "A window-free long wall for equipment." },
  {
    lead: "Equipment access",
    text: "An outward-opening **double door** gives access for moving panels into the room. A sliding window sits beside the door.",
  },
  {
    lead: "Operating aisle",
    text: "The final drawing confirms available clearance once panel depths, door swings and access needs are known.",
  },
  {
    lead: "Ventilation and cabin wiring",
    text: "One high-level louvred vent with a weather hood in the end wall. The cabin has its own lighting circuit, with LED lights, emergency lighting at the door and socket outlets.",
  },
];

/** "Delivery and site quotation": what the price covers and what it does not (owner, 2026-12-24), then
 *  (after the online buying terms and the dispatch location) the paragraph before the quote button, for
 *  layout changes and options. */
const DELIVERY =
  "The price covers the panel-ready cabin, earthing studs, ventilation and listed fit-out. **LT panels, MCC panels, distribution boards, specialised switchgear and split AC are not included**; they can be supplied separately to suit your electrical requirements, on quotation. Field cabling, earth pits and the incoming supply are supplied by your electrical contractor. Plinth work is not part of the price.";
/** Where the cabin is dispatched from (owner, 2026-12-24), after the online buying terms. */
const DISPATCH_FROM = "Dispatched from Bengaluru or Tamil Nadu, depending on the order.";
const SITE_QUOTE =
  "For a different layout or options, send your panel schedule with the **number of panels, their widths and depths, the cable-entry side and the delivery PIN code**. We’ll confirm the cable entry, doors and operating aisle on the layout before fabrication.";

/**
 * The owner's FAQs: first the panels question (owner, 2026-12-24), then the copy's five, in order. The
 * panel-count, trench and air-conditioning answers are matched to the pictures (owner, 2026-12-19); the
 * panel count, the panel width and the trench depth are gone, as production has not confirmed them.
 */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Are the electrical panels included?",
    a: "No. The price is for the panel-ready cabin. **LT panels, MCC panels, distribution boards, specialised switchgear and split AC are not included**; they can be supplied separately to suit your electrical requirements, on quotation.",
  },
  {
    q: "How many panels fit?",
    a: "The count depends on the panel widths and depths, access requirements and door swings. Send your panel schedule for a layout check.",
  },
  {
    q: "How is the operating aisle confirmed?",
    a: "Your electrical contractor should confirm the required working clearances for the selected equipment. We use those dimensions in the final drawing and can quote a larger configuration if the equipment needs more room.",
  },
  {
    q: "Can a cable trench be added?",
    a: "Yes. A covered floor trench can be reviewed with a raised chassis. We can also coordinate a floor opening with a trench in the customer’s plinth.",
  },
  {
    q: "Is air conditioning included?",
    a: "The base package includes a louvred vent and a pre-wired AC point. Split AC is available by quotation.",
  },
  {
    q: "Can the panels be fitted before dispatch?",
    a: "We can review factory fitting with your panel contractor. The quotation will confirm the mounting, cabling, transport and commissioning scope.",
  },
];

/** The copy's text without its ** bold markers, as a reader sees it. */
const plain = (text: string) => text.replace(/\*\*/g, "");

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** The copy's bold runs (between ** markers) in bold, the rest as plain text. */
function Emphasis({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className={STRONG}>
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export const ElectricalControlRoomCabinContent = () => {
  const price = fixedPriceText(ID);
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and price
        </h2>
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Electrical Control Room Cabin’s size, footprint and price</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-3 font-semibold text-foreground">External size</th>
                <th scope="col" className="py-3 px-3 text-right font-semibold text-foreground">Gross footprint</th>
                <th scope="col" className="py-3 pl-3 text-right font-semibold text-foreground">
                  Price incl. {GST_PERCENT_LABEL} GST
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row" className={`py-3 pr-3 whitespace-nowrap ${STRONG}`}>{SIZE.externalSize}</th>
                <td className={`py-3 px-3 text-right whitespace-nowrap ${STRONG}`}>{SIZE.grossFootprint}</td>
                <td className={`py-3 pl-3 text-right whitespace-nowrap ${STRONG}`} data-listed-price={SKU}>
                  {price ?? "Price on quotation"}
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
          {LAYOUT.map((item) => (
            <li key={item.lead}>
              <strong className={STRONG}>{item.lead}.</strong> <Emphasis text={item.text} />
            </li>
          ))}
        </ul>
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            <Emphasis text={DELIVERY} />
          </p>
          <p data-buying-terms={SKU}>{ONLINE_CABIN_BUYING_TERMS}</p>
          <p data-dispatch-from={SKU}>{DISPATCH_FROM}</p>
          {isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}
          <p>
            <Emphasis text={SITE_QUOTE} />
          </p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Electrical Control Room Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="electrical-control-room-faq" aria-labelledby="electrical-control-room-faq-heading">
        <h2 id="electrical-control-room-faq-heading" className={HEADING}>
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {FAQS.map((faq, i) => (
            <AccordionItem key={faq.q} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                <Emphasis text={faq.a} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </div>
  );
};

/** The owner's copy, for tests (as a reader sees it, without the bold markers). */
export const ELECTRICAL_CONTROL_ROOM_SIZE = SIZE;
export const ELECTRICAL_CONTROL_ROOM_LAYOUT = LAYOUT.map((item) => ({ lead: item.lead, text: plain(item.text) }));
export const ELECTRICAL_CONTROL_ROOM_DELIVERY = { price: plain(DELIVERY), dispatchFrom: DISPATCH_FROM, siteQuote: plain(SITE_QUOTE) } as const;
export const ELECTRICAL_CONTROL_ROOM_FAQS = FAQS.map((faq) => ({ q: faq.q, a: plain(faq.a) }));
