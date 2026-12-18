import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { isPurchasable } from "@/data/productCommerce";
import { getProductById, getProductDetailPath } from "@/data/products";
import { GST_PERCENT_LABEL } from "@/lib/pricing/gst";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/**
 * Prefab Farm Stay Cottage (id 59, POC-PFSR-2012): the owner's page copy, 2026-12-17, below the gallery.
 * (Drafted as "Portable Farm Stay Room"; the keyword-led name was approved on 2026-12-17.)
 *
 * The introduction is the product description, and the ex-works base price is also in the price box
 * beside the gallery (quoteOnlyPackagePrices.ts), so this component holds the rest of the owner's copy,
 * word for word and in the owner's order: the size table row, the "Request a Site Quote" button and the
 * ex-works note, "Inside the guest room", "Standard fit-out", "Optional upgrades", "Site setup and
 * multiple units" and the two FAQs. One word differs: the copy's "shown in the exterior concept" reads
 * "shown in the exterior views", because no picture is labelled concept, AI or real (owner rule,
 * 2026-12-15 and 2026-12-17).
 *
 * The first FAQ names the Portable 1BHK Home (id 58), built on its own branch: the sentence that points
 * to it, with its link, appears only while that page is in the catalogue, so the page never names a
 * listing it cannot link to. It uses that listing's current name without a trailing size: the owner's
 * keyword-led name (2026-12-17) is "Portable 1BHK House, 40 × 12 ft", which body copy calls "the
 * Portable 1BHK House".
 *
 * ENQUIRY-ONLY: the price is read from quoteOnlyPackagePrices.ts (never typed here) and shows only while
 * the room is not sold online; nothing here makes it purchasable. Only the GST-inclusive price is
 * published, and the three upgrades carry no price (quoted on request). The owner's "Before publishing"
 * notes are instructions, not page copy. src/data/portableFarmStayRoom.test.ts guards it.
 */
const ID = "59";
const SKU = "POC-PFSR-2012";

/** The Portable 1BHK Home (id 58), named in the first FAQ; undefined until that listing is in the catalogue. */
const ONE_BHK = getProductById("58");

/** A listing's name as body copy says it: without a trailing size ("Portable 1BHK House, 40 × 12 ft" → "Portable 1BHK House"). */
const proseName = (name: string) => name.replace(/,\s*\d[\s\S]*$/, "");
const ONE_BHK_NAME = ONE_BHK ? proseName(ONE_BHK.name) : undefined;

/** The owner's size table: one row. */
const SIZE_ROW = {
  size: "20 × 12 ft",
  floorArea: "240 sq ft",
  layout: "Private guest room with attached bathroom",
} as const;

const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** The owner's "Inside the guest room" paragraphs; the room size in the first is bold, as in the copy. */
const INSIDE_BOLD = "14 × 12 ft";
const INSIDE: readonly string[] = [
  "The sleeping area is approximately 14 × 12 ft, with space for a double bed, bedside tables, a wardrobe, and a luggage bench. A large window faces the view, with a smaller opposite window for cross-ventilation. The attached bathroom includes a WC, shower, washbasin, frosted window, and exhaust fan.",
  "The layout is designed for properties that serve meals in a shared dining area. Room dimensions and window positions are confirmed on the final drawing.",
];

/** The owner's "Standard fit-out" list, in order. */
const STANDARD_FIT_OUT: readonly string[] = [
  "Insulated sandwich-panel walls and roof, finished flooring, and a lockable entrance door.",
  "Windows with mesh screens and grilles, plus a room-number plate holder beside the entrance.",
  "Tiled bathroom with factory-fitted plumbing and designated water inlet and waste outlet.",
  "Lights, fan, switches, sockets, and an MCB distribution board, with provision for AC.",
];

/** The owner's optional upgrades, in order. No prices: each is quoted on request. */
const UPGRADES: readonly { name: string; adds: string }[] = [
  { name: "Covered sit-out", adds: "An approximately 6 ft deep front deck with steps and a railing" },
  { name: "Air conditioning", adds: "AC equipment for the guest room" },
  { name: "Furniture package", adds: "Bed, wardrobe, luggage bench, and chairs" },
];

/** The owner's first "Site setup and multiple units" paragraph. */
const SITE_SETUP =
  "Each room needs a prepared level base, a water supply, a drain or septic connection, and single-phase power. For multiple rooms, we can prepare a site layout showing unit spacing, pedestrian paths, and shared utility routes where the plot allows.";

/** The words of the second paragraph that the copy sets in bold. */
const SHARE_BOLD = "delivery PIN code, starting room count, plot dimensions, and site access details";

type Faq = { q: string; a: string; link?: { text: string; href: string } };

/** The first FAQ's last sentence, shown with its link only while the Portable 1BHK Home is listed. */
const ONE_BHK_SENTENCE = (name: string) => ` For guests who need a separate living room and kitchenette, see the ${name}.`;

/** The owner's FAQs. `link` names the words in the answer that link to another page. */
const FAQS: readonly Faq[] = [
  {
    q: "Can two rooms share a sit-out for a family booking?",
    a:
      "Yes. Two rooms can be placed side by side with a shared sit-out, while each keeps its own entrance and bathroom." +
      (ONE_BHK && ONE_BHK_NAME ? ONE_BHK_SENTENCE(ONE_BHK_NAME) : ""),
    link: ONE_BHK && ONE_BHK_NAME ? { text: ONE_BHK_NAME, href: getProductDetailPath(ONE_BHK) } : undefined,
  },
  {
    q: "How are multiple rooms quoted?",
    a: "The base price is per room. For a multi-unit order, we provide a combined quote showing the rooms, selected upgrades, transport, and placement.",
  },
];

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";
const STRONG = "font-semibold text-foreground";

/** `text` with the first occurrence of `bold` set in bold. */
function WithBold({ text, bold }: { text: string; bold: string }) {
  const at = text.indexOf(bold);
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className={STRONG}>{bold}</strong>
      {text.slice(at + bold.length)}
    </>
  );
}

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

export const PortableFarmStayRoomContent = () => {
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
            <caption className="sr-only">The Prefab Farm Stay Cottage: size, floor area, layout and base price per unit</caption>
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
                <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top sm:text-right sm:whitespace-nowrap">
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
                    <strong className={STRONG} data-listed-price={SKU}>{`${packagePriceInclGst(price)} per unit`}</strong>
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
          aria-label="Request a Site Quote for the Prefab Farm Stay Cottage"
          data-site-quote="portable-farm-stay-room"
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
        >
          Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
        <p className="mt-6 text-sm italic text-muted-foreground" data-listed-price-line={SKU}>
          {price && <>The base price is ex-works. </>}
          Transport, unloading and placement, the foundation, and site utility connections are quoted separately.
        </p>
      </section>

      <section id="inside-the-guest-room" aria-labelledby="inside-the-guest-room-heading">
        <h2 id="inside-the-guest-room-heading" className={HEADING}>
          Inside the guest room
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            <WithBold text={INSIDE[0]} bold={INSIDE_BOLD} />
          </p>
          {INSIDE.slice(1).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      </section>

      <section id="standard-fit-out" aria-labelledby="standard-fit-out-heading">
        <h2 id="standard-fit-out-heading" className={HEADING}>
          Standard fit-out
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          {STANDARD_FIT_OUT.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section id="optional-upgrades" aria-labelledby="optional-upgrades-heading">
        <h2 id="optional-upgrades-heading" className={HEADING}>
          Optional upgrades
        </h2>
        {/* On phones each row stacks as the upgrade, then what it adds, so nothing scrolls sideways. */}
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">Optional upgrades for the Prefab Farm Stay Cottage, quoted on request</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Upgrade</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">What can be added</th>
              </tr>
            </thead>
            <tbody>
              {UPGRADES.map((u) => (
                <tr key={u.name} className="block border-b border-border py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                    {u.name}
                  </th>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">{u.adds}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-muted-foreground">
          Upgrades are <strong className={STRONG}>quoted on request</strong>. The covered sit-out shown in the exterior views is optional.
        </p>
      </section>

      <section id="site-setup" aria-labelledby="site-setup-heading">
        <h2 id="site-setup-heading" className={HEADING}>
          Site setup and multiple units
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>{SITE_SETUP}</p>
          <p>
            Share your <strong className={STRONG}>{SHARE_BOLD}</strong>. We’ll confirm the layout, delivery, placement, and utility requirements in your quote.
          </p>
        </div>
      </section>

      <section id="faq" aria-labelledby="portable-farm-stay-room-faq-heading">
        <h2 id="portable-farm-stay-room-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
          FAQs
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
export const PORTABLE_FARM_STAY_FAQS = FAQS;
export const PORTABLE_FARM_STAY_INSIDE = INSIDE;
export const PORTABLE_FARM_STAY_FIT_OUT = STANDARD_FIT_OUT;
export const PORTABLE_FARM_STAY_UPGRADES = UPGRADES;
export const PORTABLE_FARM_STAY_SITE_SETUP = SITE_SETUP;
export const PORTABLE_FARM_STAY_SIZE_ROW = SIZE_ROW;
export const PORTABLE_FARM_STAY_ONE_BHK_SENTENCE = ONE_BHK_SENTENCE;
export const PORTABLE_FARM_STAY_PROSE_NAME = proseName;
