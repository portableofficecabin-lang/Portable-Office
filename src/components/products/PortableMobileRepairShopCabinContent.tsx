import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Portable Mobile Repair Shop Cabin, 10 × 10 ft (id 71, POC-MRS-1010): the owner's page copy, 2026-12-19,
 * below the gallery.
 *
 * The introduction is the product description (beside the gallery), the base price is also in the price
 * box there (quoteOnlyPackagePrices.ts), and every row of the copy's specification table is in the page's
 * Specifications table (products.ts), which the page template renders above this component. This
 * component holds the rest of the owner's copy, in the owner's order: "Size and base price", "Layout and
 * included fit-out", "Where it fits", "Delivery and site quotation" with "Request a Site Quote", and the
 * five FAQs.
 *
 * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy put a 5 ft customer service counter with a
 * glass-top display case, cash drawer, card-machine shelf and price board at the front, a 7 ft slatwall
 * with track lighting, a 6 ft rear bench with a magnifier lamp and an overhead parts cabinet, a six-drawer
 * steel handset unit, a technician's stool, a white interior and a full-width roller shutter. The pictures
 * show none of the counter, slatwall, shutter or white interior: they show an L-shaped bench along the
 * side and rear walls with drawers, open shelves and a four-drawer pedestal, a parts organiser and a plain
 * lamp arm on the bench, a hook rail for phone cases above it, a swivel chair, a wood-grain interior, a
 * display window and glazed door under a bracketed canopy, two chequer-plate steps and a sliding side
 * window. The owner chose "Match the pictures": the counter, slatwall and shutter are options (the
 * Specifications table's Options row), the side window and steps are standard, and one gallery note
 * (productGalleryNotes) says what the pictures show that the standard price leaves out: the tools, the
 * test equipment and the phone cases.
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the cabin is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published. The copy's internal pricing note and its gallery and publishing notes are instructions, not
 * page copy. src/data/portableMobileRepairShopCabin.test.ts guards it.
 */
const ID = "71";
const SKU = "POC-MRS-1010";
const SLUG = "portable-mobile-repair-shop-cabin";

/** "Size and base price": the copy's one-row table, as label and value pairs (the price is read below). */
const SIZE_ROWS: readonly { label: string; value: string }[] = [
  { label: "External size", value: "10 × 10 ft" },
  { label: "Gross footprint", value: "100 sq ft" },
  { label: "Standard layout", value: "One technician’s L-shaped repair bench, accessory display and lockable storage" },
];

/** "Layout and included fit-out": each area's lead (bold in the copy), then its text, matched to the pictures. */
const LAYOUT: readonly { lead: string; text: string }[] = [
  {
    lead: "Glass frontage",
    text: "An aluminium-framed toughened-glass display window over a solid lower panel and a full-height glazed door at one side, under a bracketed canopy with an LED light and power provision for signage. Two chequer-plate steps lead up to the door, and a sliding window is fitted in the side wall.",
  },
  {
    lead: "Accessory display",
    text: "A hook rail on slotted wall uprights above the bench, for cases, chargers, cables and earphones.",
  },
  {
    lead: "Repair bench",
    text: "An L-shaped bench along the side and rear walls, with an anti-static mat and earth point, an articulated lamp, a parts organiser and a socket on a dedicated circuit for a soldering station.",
  },
  {
    lead: "Handset and parts storage",
    text: "Lockable drawers under the bench and a four-drawer pedestal for customer handsets, open shelves under the bench for parts, and one technician’s swivel chair.",
  },
];

/** "Where it fits", word for word. */
const WHERE_IT_FITS: readonly string[] = [
  "Use it as a first mobile phone repair outlet, a service point beside an electronics store, or a repair-and-accessories outlet at a mall, market, tech park or bus stand. The frontage and display can be planned around the way customers approach the site.",
];

/** "Delivery and site quotation": what the price covers, then the "Request a Site Quote" paragraph. */
const DELIVERY =
  "The base price covers the fitted cabin ex-works from our Bangalore yard, including the glass front, canopy, side window, entrance steps, accessory display, repair bench and storage. Tools, soldering equipment, POS machine and split AC are customer-supplied or quoted as options. Transport, lifting, placement and plinth work are quoted for your location.";
const SITE_QUOTE =
  "Share your delivery PIN code, plot layout, footpath-facing side and repair equipment list. We’ll confirm the frontage, bench, sockets and customer circulation in the layout. The indicative fabrication period is 2–3 weeks, subject to the agreed fit-out and production schedule.";

/** The owner's FAQs, in order, matched to the pictures (owner, 2026-12-19). */
const FAQS: readonly { q: string; a: string }[] = [
  {
    q: "Is 100 sq ft enough for a phone repair business?",
    a: "The standard layout is designed for one technician, an L-shaped repair bench and an accessory display. Ask about the 10 × 12 ft option if you need two work positions.",
  },
  {
    q: "Can customers come inside?",
    a: "Yes. Customers come in through the glazed door to the bench and accessory display. The final layout confirms how much waiting space is available beside the entrance.",
  },
  {
    q: "Where are customer handsets stored?",
    a: "Lockable drawers under the bench and in the four-drawer pedestal can be tagged by job. A parts organiser on the bench holds small parts, and the glazed door locks after hours.",
  },
  {
    q: "Can I use the cabin for laptop repairs?",
    a: "Yes. A laptop bench extension can be added to the L-shaped bench. Share your equipment list so the work surface and electrical requirements can be confirmed.",
  },
  {
    q: "Can the cabin be moved later?",
    a: "The cabin is designed to lift as one unit with the fitted bench, storage and wiring in place. The relocation quotation confirms site access, lifting, transport and reconnection.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const SUBHEADING = "text-lg font-semibold text-foreground mb-3";
const STRONG = "font-semibold text-foreground";

export const PortableMobileRepairShopCabinContent = () => {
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
            <caption className="sr-only">The Portable Mobile Repair Shop Cabin’s size, standard layout and base price</caption>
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
        <div className="grid gap-4 sm:grid-cols-2">
          {LAYOUT.map((area) => (
            <div key={area.lead} className="bg-card rounded-xl shadow-card border border-border p-5">
              <h3 className={SUBHEADING}>{area.lead}</h3>
              <p className="text-muted-foreground">{area.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="where-it-fits" aria-labelledby="where-it-fits-heading">
        <h2 id="where-it-fits-heading" className={HEADING}>
          Where it fits
        </h2>
        {WHERE_IT_FITS.map((para) => (
          <p key={para} className="text-muted-foreground">
            {para}
          </p>
        ))}
      </section>

      <section id="delivery-and-site-quotation" aria-labelledby="delivery-and-site-quotation-heading">
        <h2 id="delivery-and-site-quotation-heading" className={HEADING}>
          Delivery and site quotation
        </h2>
        <p className="text-muted-foreground">{DELIVERY}</p>
        <h3 className={`mt-8 ${SUBHEADING}`}>Request a Site Quote</h3>
        <p className="text-muted-foreground">{SITE_QUOTE}</p>
        <Link
          href="/contact"
          aria-label="Request a Site Quote for the Portable Mobile Repair Shop Cabin"
          data-site-quote={SLUG}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      <section id="mobile-repair-shop-faq" aria-labelledby="mobile-repair-shop-faq-heading">
        <h2 id="mobile-repair-shop-faq-heading" className={HEADING}>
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
export const MOBILE_REPAIR_SHOP_SIZE_ROWS = SIZE_ROWS;
export const MOBILE_REPAIR_SHOP_LAYOUT = LAYOUT;
export const MOBILE_REPAIR_SHOP_WHERE_IT_FITS = WHERE_IT_FITS;
export const MOBILE_REPAIR_SHOP_DELIVERY = { delivery: DELIVERY, siteQuote: SITE_QUOTE } as const;
export const MOBILE_REPAIR_SHOP_FAQS = FAQS;
