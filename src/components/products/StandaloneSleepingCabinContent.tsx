import Link from "next/link";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getProductById, getProductDetailPath } from "@/data/products";

/**
 * Standalone Workmen Sleeping Cabin (id 49, POC-SSC): the owner's page copy below the size selector
 * (2026-12-15, replaced by the owner's copy of 2026-12-17).
 *
 * The introduction is the product description, and "Sizes and furnished prices" (the size, floor area,
 * sleeps, furnishings, price incl. 18% GST, the "Request a Site Quote" button and the note under the
 * price) is the size selector beside the gallery and the "Compare sizes" table under it
 * (standaloneSleepingCabinSizes.ts, quoteOnlyPriceOptions.ts). Its button sends the selected size with
 * the enquiry, so this component has no quote button of its own: one without the size would not carry
 * it. This component holds the rest of the owner's copy, word for word and in the owner's order: "Cabin
 * specifications", "Delivery and site setup" with its one link to the Labour Hutments range, and the two
 * FAQs. ENQUIRY-ONLY: no price is repeated here, and nothing here makes the product purchasable.
 * src/data/standaloneSleepingCabin.test.ts guards it.
 */
const LABOUR_HUTMENTS = getProductById("24");

const FAQS = [
  {
    q: "Can I order the cabin without beds and lockers?",
    a: "Yes. The displayed prices cover the furnished packages above. Request a separate quote if you already have your own furniture.",
  },
  {
    q: "Does the cabin include a toilet?",
    a: "The cabin is a dedicated sleeping room. A separate toilet unit can be quoted if needed.",
  },
] as const;

export const StandaloneSleepingCabinContent = () => (
  <div className="space-y-16">
    <section id="cabin-specifications" aria-labelledby="cabin-specifications-heading">
      <h2 id="cabin-specifications-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
        Cabin specifications
      </h2>
      <div className="space-y-4 text-muted-foreground">
        <p>
          Each cabin is built on a mild steel frame with insulated sandwich panels, a sloped sheet roof, and vinyl flooring over cement board. A lockable steel entrance door and mesh-screened windows on both long walls provide access and cross-ventilation. Factory-fitted electricals include a fan, LED lights, sockets, and an MCB distribution board.
        </p>
        <p>The steel bunks and lockers are fitted at the factory. Each locker has a hasp for a personal padlock.</p>
      </div>
    </section>

    <section
      id="delivery-and-site-setup"
      aria-labelledby="delivery-and-site-setup-heading"
      className="bg-muted/30 rounded-2xl p-6 sm:p-10"
    >
      <h2 id="delivery-and-site-setup-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
        Delivery and site setup
      </h2>
      <div className="space-y-4 text-muted-foreground">
        <p>
          Share your{" "}
          <strong className="font-semibold text-foreground">delivery PIN code, crew size, and site access details</strong>{" "}
          so we can confirm transport, placement, and base requirements. The cabin is configured for sleeping. Where the site needs toilets or cooking facilities, those can be arranged separately.
        </p>
        <p>
          For larger crews or multiple sleeping rooms, see the{" "}
          {LABOUR_HUTMENTS ? (
            <Link href={getProductDetailPath(LABOUR_HUTMENTS)} className="font-semibold text-accent hover:underline">
              Labour Hutments
            </Link>
          ) : (
            <strong className="font-semibold text-foreground">Labour Hutments</strong>
          )}{" "}
          range.
        </p>
      </div>
    </section>

    <section id="faq" aria-labelledby="standalone-sleeping-cabin-faq-heading">
      <h2 id="standalone-sleeping-cabin-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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

/** The owner's FAQs, for tests. */
export const STANDALONE_SLEEPING_CABIN_FAQS = FAQS;
