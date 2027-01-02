import { Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

/**
 * Portable Canteen Cabin for Workers (id 52, POC-WDH): the owner's page copy, 2026-12-17, below the size selector.
 *
 * The introduction is the product description, and the "Choose your size" table, its "Request a Site
 * Quote" button and its footnote are the size selector beside the gallery and the "Compare sizes" block
 * under it (quoteOnlyPriceOptions.ts, workmenDiningHall.ts). This component holds the rest of the owner's
 * copy, word for word and in the owner's order: "What’s included", "Serving and site setup" and the two
 * FAQs. ENQUIRY-ONLY: no price is repeated here, and nothing here makes the product purchasable.
 * src/data/prefabWorkmenDiningHall.test.ts guards it.
 *
 * Owner, 2026-12-22 ("Text: stainless steel"): the serving counter is stainless steel, as both sizes'
 * interiors show it; the copy said "laminated" until then. No price or layout changed with it.
 */
const INCLUDED = [
  "Factory-built mild steel frame, insulated sandwich panels, and a sloped sheet roof.",
  "Fixed bench seating, a stainless-steel serving counter, and washable floor and lower-wall finishes.",
  "Handwash fittings with taps, basins, and trapped drainage to a common outlet.",
  "Lights, fans, sockets, an MCB distribution board, and mesh-screened windows.",
] as const;

const FAQS = [
  {
    q: "Does the base price include fixed seating?",
    a: "Yes. Both sizes include fixed bench seating, a serving counter, handwash fittings, and the listed electrical fittings.",
  },
  {
    q: "How many workers can eat in one sitting?",
    a: "Seating capacity is confirmed with the final layout, including bench lengths and aisle clearance. Share your expected headcount per sitting so we can size the hall accordingly.",
  },
] as const;

export const PrefabWorkmenDiningHallContent = () => (
  <div className="space-y-16">
    <section id="whats-included" aria-labelledby="whats-included-heading">
      <h2 id="whats-included-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
        What’s included
      </h2>
      <ul className="space-y-3">
        {INCLUDED.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
            <span className="text-muted-foreground">{item}</span>
          </li>
        ))}
      </ul>
    </section>

    <section
      id="serving-and-site-setup"
      aria-labelledby="serving-and-site-setup-heading"
      className="bg-muted/30 rounded-2xl p-6 sm:p-10"
    >
      <h2 id="serving-and-site-setup-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
        Serving and site setup
      </h2>
      <div className="space-y-4 text-muted-foreground">
        <p>
          The dining hall is designed to stand beside your existing food preparation area. The serving hatch on the{" "}
          <strong className="font-semibold text-foreground">40 × 12 ft</strong> model allows meals to pass directly to the counter. Your site team or caterer arranges cooking equipment separately.
        </p>
        <p>
          For a site quote, share your{" "}
          <strong className="font-semibold text-foreground">delivery PIN code, crew headcount, number of meal sittings, and available space</strong>. We’ll confirm the layout and quote transport, placement, and connections for your site.
        </p>
      </div>
    </section>

    <section id="faq" aria-labelledby="prefab-workmen-dining-hall-faq-heading">
      <h2 id="prefab-workmen-dining-hall-faq-heading" className="text-2xl font-display font-bold text-foreground mb-6">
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
    </section>
  </div>
);

/** The owner's "What’s included" list and FAQs, for tests. */
export const PREFAB_WORKMEN_DINING_HALL_INCLUDED = INCLUDED;
export const PREFAB_WORKMEN_DINING_HALL_FAQS = FAQS;
