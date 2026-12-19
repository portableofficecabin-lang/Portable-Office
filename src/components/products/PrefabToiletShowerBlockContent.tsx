import { Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/**
 * Prefab Toilet & Bathroom Block for Labour Camps (id 53, POC-PTSB-4010): the owner's page copy, 2026-12-17,
 * below the gallery.
 *
 * The introduction is the product description, and "Choose your layout" with its prices, its "Request a
 * Site Quote" button and the note is the price box beside the gallery (quoteOnlyLayoutPrices.ts,
 * QuoteOnlyLayoutChooser.tsx), so this component holds the rest of the owner's copy, word for word and in
 * the owner's order: "What’s included", "Delivery and site connections" and the two FAQs.
 *
 * ENQUIRY-ONLY: no price is repeated here, and nothing here makes the product purchasable.
 * src/data/prefabToiletShowerBlock.test.ts guards it.
 */
const INCLUDED = [
  "Separate entrances, enclosed WC cubicles, and a full-height partition between the men’s and ladies’ sections.",
  "Factory-fitted plumbing and electricals, including lighting, exhaust fans, and an MCB distribution board.",
  "Washable lower wall finishes and waterproof flooring sloped toward trapped floor drains.",
  "High-level ventilation with privacy screening.",
  "On the shower layout, individual shower cubicles with doors, hooks, and floor drainage.",
] as const;

const FAQS = [
  {
    q: "Can the men’s and ladies’ sections be different sizes?",
    a: "Yes. The partition and fixture arrangement can be adjusted at the quotation stage. Each section keeps its own entrance.",
  },
  {
    q: "Does the price include the water tank or septic tank?",
    a: "The base price covers the factory-fitted plumbing inside the block. Water storage, the tank stand, and septic or sewer connections are quoted for your site.",
  },
] as const;

const HEADING = "text-2xl sm:text-3xl font-display font-bold text-foreground mb-6";

export const PrefabToiletShowerBlockContent = () => (
  <div className="space-y-16">
    <section id="whats-included" aria-labelledby="whats-included-heading">
      <h2 id="whats-included-heading" className={HEADING}>
        What’s included
      </h2>
      <ul className="space-y-3">
        {INCLUDED.map((item) => (
          <li key={item} className="flex items-start gap-3 text-muted-foreground">
            <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>

    <section
      id="delivery-and-site-connections"
      aria-labelledby="delivery-and-site-connections-heading"
      className="bg-muted/30 rounded-2xl p-6 sm:p-10"
    >
      <h2 id="delivery-and-site-connections-heading" className={HEADING}>
        Delivery and site connections
      </h2>
      <div className="space-y-4 text-muted-foreground">
        <p>
          The base price covers the block and the fixtures in the agreed layout. Transport, unloading and placement on a prepared level base, the water tank and stand, hot-water equipment, and external water and waste connections are quoted separately.
        </p>
        <p>
          Share your{" "}
          <strong className="font-semibold text-foreground">
            delivery PIN code, expected users for each section, preferred layout, and available water and drainage connections
          </strong>{" "}
          so we can confirm the fixture arrangement and prepare your site quote.
        </p>
      </div>
    </section>

    <section id="faq" aria-labelledby="prefab-toilet-shower-block-faq-heading">
      <h2 id="prefab-toilet-shower-block-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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

/** The owner's FAQs and "What’s included" list, for tests. */
export const PREFAB_TOILET_SHOWER_BLOCK_FAQS = FAQS;
export const PREFAB_TOILET_SHOWER_BLOCK_INCLUDED = INCLUDED;
