import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getProductById, getProductDetailPath } from "@/data/products";

/**
 * Standalone Sleeping Cabin (id 49, POC-SSC): the owner's page copy, 2026-12-15, below the gallery.
 *
 * The introduction is the product description and the size table is in the price box beside the
 * gallery (quoteOnlyPriceOptions.ts, QuoteOnlyPriceOptionsTable.tsx), so this component holds the rest of
 * the owner's copy, word for word and in the owner's order: "Inside the cabin", "Delivery and site
 * preparation" with its "Request a Site Quote" button, and the two FAQs. It links once to the Labour
 * Hutments page for larger camps (owner: "link to them once"). ENQUIRY-ONLY: no price is repeated here,
 * and nothing here makes the product purchasable. src/data/standaloneSleepingCabin.test.ts guards it.
 */
const LABOUR_HUTMENTS = getProductById("24");

const FAQS = [
  {
    q: "Does the cabin have a toilet?",
    a: "The cabin is designed as a sleeping room. A separate portable toilet cabin can be quoted if the site needs one.",
  },
  {
    q: "Can I extend the 20 ft cabin to 30 ft later?",
    a: "Each size has a fixed-length welded frame. If your crew grows, you can add a second cabin alongside the first, subject to available site space.",
  },
] as const;

export const StandaloneSleepingCabinContent = () => (
  <div className="space-y-16">
    <section id="inside-the-cabin" aria-labelledby="inside-the-cabin-heading">
      <h2 id="inside-the-cabin-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
        Inside the cabin
      </h2>
      <div className="space-y-4 text-muted-foreground">
        <p>
          Both sizes use an MS frame, insulated sandwich-panel walls, a sloped sheet roof and a cement-board floor with a vinyl finish. The standard cabin includes a lockable steel door, mesh-screened windows, a fan, LED lights, sockets and an MCB distribution board.
        </p>
        <p>
          The <strong className="font-semibold text-foreground">20 × 10 ft</strong> cabin provides a compact sleeping room with windows on both long sides for cross-ventilation. The{" "}
          <strong className="font-semibold text-foreground">30 × 10 ft</strong> cabin adds a third bay, which can accommodate another bunk or leave room for a small table, depending on the layout. Optional bunks and lockers can be fitted at the factory.
        </p>
      </div>
    </section>

    <section
      id="delivery-and-site-preparation"
      aria-labelledby="delivery-and-site-preparation-heading"
      className="bg-muted/30 rounded-2xl p-6 sm:p-10"
    >
      <h2 id="delivery-and-site-preparation-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
        Delivery and site preparation
      </h2>
      <div className="space-y-4 text-muted-foreground">
        <p>
          Share your site PIN code, truck access details and proposed placement area when requesting a quote. Transport, unloading, placement and any base preparation are confirmed separately for your site.
        </p>
        <p>
          The cabin has a dedicated sleeping layout. Use existing site washrooms and cooking facilities or request a separate portable toilet cabin. For larger crews or multiple rows of rooms, see our{" "}
          {LABOUR_HUTMENTS ? (
            <Link href={getProductDetailPath(LABOUR_HUTMENTS)} className="font-semibold text-accent hover:underline">
              Labour Hutments
            </Link>
          ) : (
            <strong className="font-semibold text-foreground">Labour Hutments</strong>
          )}{" "}
          page.
        </p>
      </div>
      <Link
        href="/contact"
        aria-label="Request a Site Quote for the Standalone Sleeping Cabin"
        data-site-quote="standalone-sleeping-cabin"
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
      >
        Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
      </Link>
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
