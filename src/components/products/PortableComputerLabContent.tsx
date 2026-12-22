import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Computer Lab, 40 × 12 ft, 20 Workstations (id 74, POC-PCL-4012): the owner's page copy,
 * 2026-12-19, below the gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the copy's specification table (less its
 * "Options" row) is in the page's Specifications table (products.ts), which the page template renders
 * above this component. This component holds the rest of the owner's copy, in the owner's order: "Size and
 * base price", "Layout and included fit-out", the options from the specification table, "Delivery and
 * site quotation" with "Request a Site Quote", and the five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19: "Match the pictures"). The copy described high-level windows
 * with mesh over both workstation runs, a 3 ft door at each end (the entrance at the teacher's end), a
 * grid false ceiling with LED panels and a keyboard shelf at each position. The pictures show four
 * sliding windows with security grilles in the front long wall only (the back long wall is solid), one
 * steel entrance door with a vision panel, a door closer and steel steps, a white panelled ceiling with
 * LED batten lights and keyboards on the counter top. So the fit-out names one entrance door and the
 * grilled windows, the price sentence names the panelled ceiling, and a second door and keyboard shelves
 * join the copy's options. The copy's other fittings stay as written: the teacher's station with its
 * whiteboard, projector point and master switches, the network and UPS bay, the trunking and the student
 * circuits. One gallery note (productGalleryNotes) says what the pictures show that the standard price
 * leaves out: the computers, chairs, cupboard and AC units.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the lab is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's internal pricing note and its gallery and publishing notes are instructions, not
 * page copy. src/data/portableComputerLab.test.ts guards it.
 */
const ID = "74";
const SKU = "POC-PCL-4012";
const SLUG = "portable-computer-lab";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "40 × 12 ft" },
  { label: "Gross footprint", value: "480 sq ft" },
  { label: "Standard layout", value: "20 workstation positions, teacher’s station, network rack provision and UPS bay" },
];

/** "Layout and included fit-out": each item's lead (bold in the copy), then its text. Matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Two workstation runs",
    text: "Ten positions along each long wall, with approximately 2 × 2 ft of desk space per position. Each has a CPU bay, one socket pair and one RJ45 point. The continuous counters are 29 in high.",
  },
  {
    lead: "Central aisle",
    text: "The proposed layout allows for a 5 ft clear aisle. The final drawing confirms the aisle and circulation using the selected chairs and equipment.",
  },
  {
    lead: "Teacher’s station",
    text: "A desk with space for a monitor, a whiteboard, a projector power point and master switches for the student socket circuits.",
  },
  {
    lead: "Network and UPS bay",
    text: "Provision for a wall-mounted 9U rack and a shelf for the proposed 10 kVA UPS, with a dedicated 32 A feed. Confirm equipment dimensions, weight and electrical requirements before fabrication.",
  },
  {
    lead: "Door and windows",
    text: "A 3 ft steel entrance door with a vision panel and a door closer, reached by steel steps. Four sliding windows with security grilles along the front long wall bring daylight in over one workstation run; the back long wall is solid.",
  },
];

/** The specification table's "Options" row, as a list, with the two fittings the pictures do not show. */
const OPTIONS: readonly string[] = [
  "Split AC units",
  "UPS",
  "Network switch and patching",
  "Projector and screen",
  "Smart board",
  "A revised 24-workstation layout",
  "A 40 × 14 ft version with a centre island",
  "A second 3 ft door at the far end",
  "Keyboard shelves at the workstation positions",
];

/** "Delivery and site quotation": the paragraph after the price sentences (which are read from the price record). */
const SITE_QUOTE =
  "Share your delivery PIN code, workstation count, computer specifications and incoming power location. We’ll confirm the layout, cable-entry points and electrical load schedule. Allow an indicative 5–6 weeks for fabrication, subject to the agreed fit-out and production schedule. Placement, utility connections and IT commissioning are scheduled for your site.";

/** The owner's FAQs, in order, as written. */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "How many students can use the lab?",
    a: "The standard layout provides 20 individual workstation positions. A 24-position layout with narrower desks can be reviewed against your equipment dimensions and circulation requirements.",
  },
  {
    q: "What power supply does it need?",
    a: "The incoming supply depends on the combined load of the computers, lighting, network equipment and air conditioning. We provide a load schedule with the layout. Confirm which equipment will need UPS backup so the system can be sized accordingly.",
  },
  {
    q: "Are the computers and networking equipment included?",
    a: "The base fit-out includes the desks, sockets, data points and space for rack and UPS equipment. Computers are customer-supplied. A network switch, UPS and final patching can be quoted separately.",
  },
  {
    q: "How is air conditioning selected?",
    a: "The cabin includes provision for two split AC units. Confirm the final cooling capacity using the equipment heat load, expected occupancy and site conditions.",
  },
  {
    q: "Can the lab be moved to another campus?",
    a: "The cabin is designed to lift as one unit with its fitted desks, trunking and wiring in place. Computers and removable IT equipment are packed separately. The relocation quotation confirms access, lifting, transport and reconnection.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

export const PortableComputerLabContent = () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID));
  return (
    <div className="space-y-16">
      <section id="size-and-base-price" aria-labelledby="size-and-base-price-heading">
        <h2 id="size-and-base-price-heading" className={HEADING}>
          Size and base price
        </h2>
        {/* The copy's one-row table, turned on its side so it never runs wider than a 320 px phone. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">The Portable Computer Lab’s size, standard layout and base price</caption>
            <tbody>
              {SIZE_ROWS.map((row) => (
                <tr key={row.label} className="border-b border-border">
                  <th scope="row" className="w-2/5 py-3 pr-3 align-top font-normal text-muted-foreground">{row.label}</th>
                  <td className={`py-3 pl-3 align-top ${STRONG}`}>{row.value}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="w-2/5 py-3 pr-3 align-top font-normal text-muted-foreground">
                  Base price incl. {GST_PERCENT_LABEL} GST
                </th>
                <td className="py-3 pl-3 align-top" data-listed-price-line={SKU}>
                  {price ? (
                    <strong className="font-display text-xl sm:text-2xl font-bold text-foreground" data-listed-price={SKU}>
                      {packagePriceInclGst(price)}
                    </strong>
                  ) : (
                    <span className={STRONG}>Price on quotation</span>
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
          {LAYOUT.map((item) => (
            <li key={item.lead}>
              <strong className={STRONG}>{item.lead}.</strong> {item.text}
            </li>
          ))}
        </ul>
      </section>

      <section id="computer-lab-options" aria-labelledby="computer-lab-options-heading">
        <h2 id="computer-lab-options-heading" className={HEADING}>
          Options
        </h2>
        <ul className="grid gap-x-8 gap-y-2 pl-5 text-muted-foreground list-disc sm:grid-cols-2">
          {OPTIONS.map((option) => (
            <li key={option}>{option}</li>
          ))}
        </ul>
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          {price && (
            <>
              <p>{price.covers}</p>
              <p>{price.quotedSeparately}</p>
            </>
          )}
          <p>{SITE_QUOTE}</p>
        </div>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Computer Lab"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="computer-lab-faq" aria-labelledby="computer-lab-faq-heading">
        <h2 id="computer-lab-faq-heading" className={HEADING}>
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
export const COMPUTER_LAB_SIZE_ROWS = SIZE_ROWS;
export const COMPUTER_LAB_LAYOUT = LAYOUT;
export const COMPUTER_LAB_OPTIONS = OPTIONS;
export const COMPUTER_LAB_SITE_QUOTE = SITE_QUOTE;
export const COMPUTER_LAB_FAQS = FAQS;
