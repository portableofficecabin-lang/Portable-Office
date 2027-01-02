import { OptimizedImage } from "@/components/OptimizedImage";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { ReactNode } from "react";
import { Building2, Clock, Shield, Users, Wrench, Leaf, MapPin, CheckCircle2, ChevronRight, Home, Truck, MessageCircle, Phone } from "lucide-react";
import workmenMain from "@/assets/products/workmen-accommodation-main.webp";
import workmenDouble from "@/assets/products/workmen-accommodation-double-storey.webp";
import workmenModular from "@/assets/products/workmen-accommodation-modular.webp";
import workmenSite from "@/assets/products/workmen-accommodation-site.webp";
import { resolveImageUrl } from "@/utils/resolveImageUrl";
import { primaryPhone, whatsappUrl } from "@/lib/site-navigation";
import {
  BLOCK_100X24_SECTION_IMAGES,
  BLOCK_120X24_SECTION_IMAGES,
  BLOCK_40X24_SECTION_IMAGES,
  BLOCK_80X24_SECTION_IMAGES,
  BLOCK_90X24_SECTION_IMAGES,
  blockLabel,
  formatSqFt,
  grossAreaPerFloorSqFt,
  totalGrossAreaSqFt,
  workmenBlockSize,
} from "@/data/workmenAccommodationSizes";
import { getImageAltText } from "@/data/productImageCaptions";
import { getCommerce, isPurchasable } from "@/data/productCommerce";
import { quoteOnlyPriceOption, quoteOnlyPriceOptions } from "@/data/quoteOnlyPriceOptions";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import Link from "next/link";

/** The six blocks the page lists; each section's figures are computed from them. */
const BLOCK_40 = workmenBlockSize("40x24-g1");
const BLOCK_60 = workmenBlockSize("60x24-g1");
const BLOCK_80 = workmenBlockSize("80x24-g1");
const BLOCK_90 = workmenBlockSize("90x24-g1");
const BLOCK_100 = workmenBlockSize("100x24-g1");
const BLOCK_120 = workmenBlockSize("120x24-g1");

/**
 * The owner's base building prices (quoteOnlyPriceOptions.ts, display only). They apply only while
 * Workmen Accommodation (id 39) is not purchasable, the same rule as the size selector and the
 * comparison table at the top of the page, so if it is ever sold online again its page shows that one
 * checkout price and none of these.
 */
const WORKMEN_ID = "39";
const PRICE_OPTIONS = quoteOnlyPriceOptions(getCommerce(WORKMEN_ID)?.sku, isPurchasable(WORKMEN_ID));

/**
 * A size's GST-inclusive base building price, followed immediately by the owner's note. Nothing for a
 * size listed without a price (none since the owner priced the 40 × 24 ft block, 2026-12-25).
 */
const SizePrice = ({ blockId }: { blockId: string }) => {
  const option = quoteOnlyPriceOption(PRICE_OPTIONS, blockId);
  if (!PRICE_OPTIONS || !option || option.basePrice === undefined) return null;
  return (
    <div className="bg-muted rounded-xl p-5 sm:p-6 mt-6" data-size-price={blockId}>
      <div className="text-sm font-medium text-muted-foreground">Base price including GST</div>
      <div className="mt-1 font-display text-3xl font-bold text-foreground">{formatINR(sellPrice(option.basePrice))}</div>
      <p className="text-sm text-muted-foreground mt-1">{PRICE_OPTIONS.priceNote}</p>
    </div>
  );
};

/** The "Request a Site Quote" button of one size section (owner: the same label for each size). */
const SiteQuoteButton = ({ blockId }: { blockId: string }) => (
  <Link
    href="/contact"
    aria-label={`Request a Site Quote for the ${blockLabel(workmenBlockSize(blockId))}`}
    data-site-quote={blockId}
    className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-center font-semibold text-accent-foreground transition-opacity hover:opacity-90 sm:inline-flex sm:w-auto"
  >
    Request a Site Quote <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
  </Link>
);

/**
 * Workmen Accommodation (id 39, POC-WA-G1) is ENQUIRY-ONLY (owner, 2026-12-08, #431): it has no cart
 * buttons, no JSON-LD offer and no Merchant feed item. Since the owner's briefs of 2026-12-13/14 the page
 * shows each size's GST-inclusive base building price (the size selector and the "Compare sizes" table at
 * the top of the page, ProductDetailServer.tsx, and each size section below), always followed by the owner's
 * note that freight, crane unloading and on-site stacking are quoted by site. Those prices are display
 * only (quoteOnlyPriceOptions.ts).
 *
 * Owner's page copy, 2026-12-13: the page leads with the 60 × 24 ft G+1 block (size and floor area,
 * floor layout, construction and installation, the layout-and-quotation request and the owner's FAQs,
 * merged first into the FAQ list). The earlier sections follow, kept as they were except where they
 * said the dimensions come with the quotation. The room and bed layout, fittings, delivery and
 * installation scope (including the crane and upper-floor stacking) are still confirmed in the
 * written quotation. src/data/workmenAccommodation.test.ts guards this.
 *
 * Owner's 80 × 24 ft copy, 2026-12-13: the 80 × 24 ft G+1 block is the second row of the size table
 * and has its own section below the 60 × 24 ft one, with its own images (no visible label, owner);
 * its two FAQs follow the 60 × 24 ft ones in the same FAQ list.
 *
 * Owner's three-size brief, 2026-12-14: H1 "G+1 Workmen Accommodation"; the owner's comparison table
 * (configuration, gross area per floor, total gross floor area, base price including GST) near the top,
 * in the price box beside the gallery, where "Contact us for pricing" used to be (it replaces this
 * content's earlier "Size and floor area" table, so the sizes are tabled once); then, here, the 60, 80
 * and 100 × 24 ft sections in that order, each with its price, the owner's note and a
 * "Request a Site Quote" button; the 100 × 24 ft copy and two FAQs as the owner wrote them; the
 * Labour Colony product page (80 × 24 ft G+2) linked once.
 *
 * Owner's 40 × 24 ft copy, 2026-12-15: "Add the row and section before the 60 × 24 ft option". The
 * 40 × 24 ft G+1 sleeping block is the first row of the comparison table, with "Request a Site Quote" in
 * its price column (no price), and the first size section here, with its own images (no visible label),
 * no price, and its own "Request a Site Quote" button; its two FAQs lead the FAQ list. Owner, 2026-12-25:
 * it now shows its approved price in the row and the section, like the other sizes; the button stays.
 *
 * Owner's selector brief, 2026-12-15: the top of the page is a size selector (WorkmenSizeSelector.tsx):
 * the gallery on the left, one card per size, the selected size's dimensions, floor area, price and
 * "Request a Site Quote" on the right (the cards above the image on mobile). The comparison table moved
 * from the price box beside the gallery to a "Compare sizes" block under the selector, unchanged. The
 * size sections here are unchanged.
 *
 * Owner's 90 × 24 ft copy, 2026-12-16: the 90 × 24 ft G+1 block for length-constrained sites, between
 * the 80 and 100 × 24 ft options: a fifth selector card and comparison-table row, and its own section
 * here with the owner's price (from quoteOnlyPriceOptions.ts, display only), images (no
 * visible label) and "Request a Site Quote"; its two FAQs follow the 80 × 24 ft ones. The owner asked to
 * keep the section on fitting a constrained plot (the three-storey reference stays with the 80 ft block
 * and the camp-wing layout with the 100 ft one), with no city names and no unverified performance claim.
 *
 * Owner's 120 × 24 ft copy, 2026-12-16: the 120 × 24 ft G+1 block for long, narrow sites, after the
 * 100 × 24 ft option: a sixth selector card and comparison-table row, and its own section here with the
 * owner's approved price (from quoteOnlyPriceOptions.ts, display only), images
 * (no visible label) and "Request a Site Quote"; its two FAQs follow the 100 × 24 ft ones. The owner asked
 * to keep the section on long plots and two-storey accommodation and to mention the Labour Colony page
 * once, in the FAQ. The 100 × 24 ft section no longer calls itself the largest option.
 */
export const WorkmenAccommodationContent = () => {
  const keyFeatures = [
    // Owner brief 2026-12-04: no wind-speed figure or building-code claim. No document for this build supports them.
    { icon: Building2, title: "Steel & PEB Framework", desc: "Modular steel frame with PUF/EPS sandwich panels and PPGI sheets" },
    { icon: Clock, title: "Rapid Deployment", desc: "Factory-built units mean far less time on site than conventional construction" },
    { icon: Shield, title: "Fire & Safety Provisions", desc: "Extinguisher points and emergency exits planned into the camp layout" },
    { icon: Leaf, title: "Sustainable Build", desc: "Recyclable steel, factory-controlled fabrication, solar rooftop integration options" },
  ];

  /** Custom camps: designed for the buyer's headcount and site and quoted separately. */
  const customCampFeatures = [
    { icon: Users, title: "Scalable Capacity", desc: "From 50-bed single-storey to 500-bed double-storey modular colonies" },
    { icon: Wrench, title: "Complete Ecosystem", desc: "Dormitories, kitchens, dining halls, toilets, recreation rooms, security cabins" },
  ];

  const benefits = [
    { label: "Time Savings", value: "Far less time on site than RCC for a 10,000 sq ft camp" },
    { label: "Cost Optimisation", value: "Savings through lower cost per bed and relocatable structures" },
    { label: "Worker Wellbeing", value: "Better ventilation, lighting, and sanitation help reduce absenteeism" },
    { label: "Sustainability", value: "Recyclable steel, reduced material wastage, solar rooftop integration" },
  ];

  /** What can be specified for a custom camp (no wind-speed or zinc-coating figure: none is documented). */
  const specRows = [
    ["Structural System", "Steel framework, PEB structures, containerized modules"],
    ["Wall/Roof Materials", "PUF/EPS sandwich panels, PPGI sheets, Aerocon panels, insulated roofs"],
    ["Thermal Insulation", "40–60 mm PUF for hot climates and coastal humidity"],
    ["Electrical", "Concealed wiring, LED fittings, ceiling fans, AC provisions in offices"],
    ["Windows/Doors", "Powder-coated steel or UPVC doors, MS/aluminium windows with grills & mosquito mesh"],
    ["Hygiene", "Toilet blocks with Indian/Western WCs, 2,000–10,000 L overhead tanks, septic/STP"],
    ["Fire Safety", "Extinguisher points, emergency exits, fire-resistant materials"],
    ["Flooring", "Cement boards on steel joists, PVC vinyl in dormitories, anti-skid tiles in toilets"],
    ["Corrosion Protection", "Epoxy primer + PU topcoat for coastal locations"],
    ["Roof Drainage", "PVC gutters (150mm diameter) with flashings for heavy monsoon rainfall"],
  ];

  const accommodationTypes = [
    "Single-storey labour colonies for 50–150 workers at mid-size project sites",
    "Double-storey modular camps for 300–500 beds on land-constrained urban sites",
    "ISO container-frame dormitory units (8–12 beds) for remote highway and solar projects",
    "Dormitory blocks, supervisors' rooms, engineers' container offices",
    "Kitchen-dining halls, recreation rooms, first-aid cabins",
    "Security cabins at entry gates and portable toilet blocks",
  ];

  const sectors = [
    "Building construction and real estate",
    "Roads and highways (NHAI projects)",
    "Metro rail (Mumbai Metro, Delhi Metro extensions)",
    "Refineries and steel plants",
    "Power projects and solar parks in Rajasthan and Gujarat",
    "Mining operations in Odisha and Jharkhand",
  ];

  const cities = [
    "Delhi NCR (Gurugram, Noida, Greater Noida)",
    "Mumbai-Pune belt",
    "Ahmedabad-Vadodara corridor",
    "Chennai & Coimbatore",
    "Bengaluru & Hyderabad",
    "Kolkata, Jaipur, Surat",
  ];

  /**
   * The owner's two 40 × 24 ft FAQs (2026-12-15) first, as its section leads the sizes, then the owner's
   * two 60 × 24 ft FAQs (2026-12-13), then the owner's two 80 × 24 ft FAQs (same day; their figures are
   * computed from the size table), then the owner's two 90 × 24 ft FAQs (2026-12-16), then the owner's
   * two 100 × 24 ft FAQs (2026-12-14), then the owner's two 120 × 24 ft FAQs (2026-12-16), then the page's
   * earlier FAQs. The Labour Colony product page is linked once, from the G+2 FAQ (owner, 2026-12-14:
   * "Link to it once for buyers who need three storeys"); the 120 × 24 ft FAQ names it without a second
   * link, as the third-floor FAQ does.
   */
  const faqs: { q: string; a: ReactNode }[] = [
    {
      q: "Which option should I choose if I need a kitchen or store in the same building?",
      a: (
        <>
          Choose the <strong className="font-semibold text-foreground">60 × 24 ft G+1</strong> if you want sleeping rooms, dining and storage under one roof. The 40 ft block is designed around sleeping rooms on both floors.
        </>
      ),
    },
    {
      q: "Can I add the 40 × 24 ft G+1 block to an existing site?",
      a: "Yes. It can serve an additional crew using your existing shared facilities. We’ll review the proposed location, prepared base, power connection and crane access when planning the installation.",
    },
    { q: "Can both floors be used for sleeping rooms?", a: "Yes. If your site already has a kitchen, dining area and storage, both floors can be planned as dormitories. We’ll confirm the room and bed layout in your quotation." },
    {
      q: "When should I choose the 80 × 24 ft G+2 block?",
      a: (
        <>
          Choose the 60 × 24 ft G+1 when you need one two-storey building for a single crew. For a larger project that needs a three-storey block, see our{" "}
          <Link href="/products/labour-colony" className="font-medium text-accent hover:underline">Prefabricated Labour Colony</Link>{" "}
          page.
        </>
      ),
    },
    {
      q: "When should I choose one 80 ft block instead of two 60 ft blocks?",
      a: (
        <>
          Choose one 80 ft block if you want rooms and shared facilities in a single building and{" "}
          <strong className="font-semibold text-foreground">{formatSqFt(totalGrossAreaSqFt(BLOCK_80))}</strong> of gross floor area meets your needs. Two 60 ft G+1 blocks give you{" "}
          <strong className="font-semibold text-foreground">{formatSqFt(2 * totalGrossAreaSqFt(BLOCK_60))}</strong> in total, with a combined building footprint of{" "}
          <strong className="font-semibold text-foreground">{formatSqFt(2 * grossAreaPerFloorSqFt(BLOCK_60))}</strong> before allowing for access and space between the blocks.
        </>
      ),
    },
    {
      q: "Can I add a third floor later?",
      a: (
        <>
          The 80 × 24 ft G+1 is designed as a two-storey block. If you need three floors, specify that at the quotation stage and see our Prefabricated Labour Colony page for the separately engineered 80 × 24 ft G+2 option.
        </>
      ),
    },
    {
      q: "How much space should I allow for the 90 × 24 ft block?",
      a: (
        <>
          Allow approximately <strong className="font-semibold text-foreground">95 × 28 ft</strong> of level space for preliminary planning. We confirm the final space required for the stairs, access and crane setup once we review your site. The 80 ft option uses {BLOCK_90.lengthFt - BLOCK_80.lengthFt} ft less building length if space is tight.
        </>
      ),
    },
    {
      q: "When should I choose the 90 ft block over the 100 ft option?",
      a: "Choose the 90 ft block if your available length is below approximately 105 ft or your crew can be accommodated with one fewer bay per floor. It costs less and leaves more of the yard available for materials or site access.",
    },
    {
      q: "When should I choose one 100 ft block over two shorter blocks?",
      a: "A single block suits a continuous plot when you want sleeping rooms and shared facilities in one building. Two shorter blocks may work better if a road or slope divides the site, or if one block needs to move to another project earlier.",
    },
    {
      q: "Does a 100 ft block need a different foundation?",
      a: "Foundation requirements depend on ground conditions, site levels, building loads and the module support layout. Share any available soil report or site survey so the foundation scope can be confirmed for your project.",
    },
    {
      q: "When should I choose the 120 ft two-storey block?",
      a: (
        <>
          Choose this size when your site can accommodate a long footprint and you need {formatSqFt(totalGrossAreaSqFt(BLOCK_120))} across two floors. If available ground area is the main constraint, see our Labour Colony page for the three-storey option.
        </>
      ),
    },
    {
      q: "Can the block be installed and handed over in stages?",
      a: "Phased installation can be planned at the quotation stage. We can assess whether one section can be handed over first, taking into account safe access, services and separation from the remaining lifting and installation work.",
    },
    { q: "How quickly can a workmen accommodation camp be installed?", a: "A prefabricated labour camp needs far less time on site than conventional RCC or brick structures; installation time depends on the camp's size, layout and site readiness, and your written quotation sets out the programme and whether foundations, crane hire, stacking of the upper floor, structure erection, utility connections and furnishings are included." },
    { q: "What is the capacity range for prefab labour colonies?", a: "Custom camps range from 50-bed single-storey setups for small projects to 500+ bed double-storey modular colonies for large infrastructure, metro rail, and refinery projects, and are quoted separately. Capacity depends on land availability and layout design. For the G+1 accommodation on this page, the room and bed capacity is confirmed in your written quotation." },
    { q: "Can workmen accommodation be relocated to another project site?", a: "Yes. Prefabricated and container-based accommodation is designed for disassembly, transport, and reinstallation. This eliminates demolition waste and preserves your capital investment across multiple projects." },
    { q: "Can you provide compliance documents for a tender or site audit?", a: "This page does not claim certification or code compliance for the accommodation listed here. If your contract or client audit needs particular documents or standards, tell us when you enquire, and your written quotation will state which documents are provided." },
    { q: "What materials are used for insulation in hot Indian climates?", a: "We use 40–60 mm PUF (Polyurethane Foam) or EPS sandwich panels for thermal insulation, suitable for both hot dry climates like Rajasthan and humid coastal conditions in Mumbai, Chennai, and Mangaluru." },
    { q: "Do you provide complete turnkey solutions including furniture?", a: "For a custom camp, yes: the quotation can include bunk beds, mattresses, dining tables, kitchen equipment, sanitary fittings and utility connections, with as-built documentation and maintenance guidelines. For the G+1 accommodation on this page, the fittings and installation scope, including crane and stacking, are confirmed in your written quotation." },
    { q: "What is the typical cost saving compared to traditional construction?", a: "Savings come from lower upfront cost per bed, reduced rework, minimal on-site labour requirements, and the ability to relocate structures to the next project instead of abandoning sunk civil works." },
    { q: "Which regions across India do you serve?", a: "Portable Office Cabin delivers workmen accommodation across India, including Delhi NCR, Mumbai-Pune, Chennai, Bengaluru, Hyderabad, Ahmedabad, Kolkata, Jaipur, and remote project locations in Odisha, Jharkhand, Rajasthan, and Gujarat." },
  ];

  return (
    <div className="space-y-16">
      {/* The owner's comparison table (2026-12-14) is the "Compare sizes" block under the size selector
          at the top of the page (ProductDetailServer.tsx, from quoteOnlyPriceOptions.ts), with its note;
          the selector states the base package and the gross-area note. Each of its rows links to the
          size section below. */}

      {/* ── Owner's 40 × 24 ft copy, 2026-12-15: "Add the row and section before the 60 × 24 ft option".
          The owner's copy as written; the figures are computed from the size table. Its price
          (owner, 2026-12-25) is shown like the other sizes', in the comparison table and here.
          Its "best suited for" line, from the owner's table row, is here, as for the 80 × 24 ft block, and its two FAQs lead the FAQ list below. The images are treated as AI-generated and carry
          no visible label (owner); their alts are in productImageCaptions.ts. ── */}
      <section id="workmen-accommodation-40x24-g1" aria-labelledby="workmen-accommodation-40x24-g1-heading">
        <h2 id="workmen-accommodation-40x24-g1-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
          40 × 24 ft G+1 Workmen Accommodation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The 40 × 24 ft G+1 is our compact two-storey sleeping block. Both floors are dedicated to sleeping rooms, giving you{" "}
            <strong className="font-semibold text-foreground">{formatSqFt(totalGrossAreaSqFt(BLOCK_40))} of gross floor area</strong> on a{" "}
            <strong className="font-semibold text-foreground">{formatSqFt(grossAreaPerFloorSqFt(BLOCK_40))} building footprint</strong>. It suits sites that already have a canteen, washrooms and a site office, or projects that need additional rooms as a new crew arrives.
          </p>
          <p>
            <strong className="font-semibold text-foreground">Best suited for:</strong> a compact, sleeping-only block for sites with existing dining, toilets and bathing facilities.
          </p>
        </div>
        <SizePrice blockId="40x24-g1" />
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {/* 3:2, as supplied (a 4:3 crop would cut the staircase from the front views). The first
              exterior view spans both columns, then two rows of two. */}
          {BLOCK_40X24_SECTION_IMAGES.map((src, i) => (
            <OptimizedImage
              key={src}
              src={src}
              alt={getImageAltText(src) ?? ""}
              className={i === 0 ? "rounded-xl sm:col-span-2" : "rounded-xl"}
              aspectRatio="3/2"
              sizes={i === 0 ? "(max-width: 1280px) 100vw, 1280px" : "(max-width: 640px) 100vw, 50vw"}
            />
          ))}
        </div>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Floor layout and fittings
        </h3>
        <p className="text-muted-foreground">
          Sleeping rooms open onto covered walkways. An external steel staircase at one end gives direct access to the upper floor. Rooms are fitted at the factory with mesh-screened windows, lockable doors, fans, lights and sockets. Workers use the site’s existing toilets and bathing facilities or a separate washroom block nearby.
        </p>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Construction and installation
        </h3>
        <p className="text-muted-foreground">
          The block is factory-built in sections using a modular steel frame, insulated sandwich panels and a sloped sheet roof. The modules are placed on a prepared base, with the upper floor stacked by crane. If the project changes, the modular sections can be dismantled and relocated.
        </p>

        <div className="bg-muted/30 rounded-2xl p-6 sm:p-10 mt-8">
          <h3 className="font-display font-semibold text-foreground text-lg mb-4">
            Request a site quote
          </h3>
          <p className="text-muted-foreground mb-6">
            <strong className="font-semibold text-foreground">Share your crew headcount, available plot dimensions and delivery PIN code.</strong>{" "}
            We’ll check how the block fits alongside your existing facilities. Your written quotation will confirm the room and bed layout, fittings, freight, crane and installation scope.
          </p>
          <SiteQuoteButton blockId="40x24-g1" />
        </div>
      </section>

      {/* ── Owner's page copy, 2026-12-13: the 60 × 24 ft G+1 block (its images are the product
          gallery at the top of the page); the 2026-12-14 brief presents it as the compact block. ── */}
      <section id="workmen-accommodation-60x24-g1" aria-labelledby="workmen-accommodation-60x24-g1-heading">
        <h2 id="workmen-accommodation-60x24-g1-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
          60 × 24 ft G+1 Workmen Accommodation
        </h2>
        <p className="text-muted-foreground">
          The 60 × 24 ft G+1 is our 60 × 24 ft two-storey block for sleeping rooms and shared facilities, with{" "}
          <strong className="font-semibold text-foreground">{formatSqFt(grossAreaPerFloorSqFt(BLOCK_60))} of gross area per floor</strong>{" "}
          and {formatSqFt(totalGrossAreaSqFt(BLOCK_60))} in total. Its images are in the gallery at the top of this page.
        </p>
        <SizePrice blockId="60x24-g1" />

        <div id="floor-layout">
          <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
            Floor layout
          </h3>
          <ul className="space-y-3 text-muted-foreground">
            {[
              ["Upper floor:", "Sleeping rooms open onto a covered walkway accessed by an external steel staircase."],
              ["Ground floor:", "Choose additional sleeping rooms or allocate space for a kitchen and dining area, a lockable store, a supervisor’s room or a first-aid room."],
              ["Toilets and bathing facilities:", "These can be planned in a separate block near the accommodation."],
            ].map(([lead, text]) => (
              <li key={lead} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-foreground">{lead}</strong> {text}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div id="construction-and-installation">
          <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
            Construction and installation
          </h3>
          <p className="text-muted-foreground">
            The modules are factory-built with a steel frame, insulated sandwich panels and a sloped sheet roof. Windows, doors, fans, lights and wiring are fitted at the factory according to the agreed specification. The upper-floor modules are lifted and stacked by crane on site. The modular design allows the block to be dismantled and relocated when the project ends.
          </p>
        </div>

        {/* The owner's request box, with the 2026-12-14 brief's "Request a Site Quote" and its list of
            what to share (delivery PIN code, peak headcount, plot dimensions, required facilities). */}
        <div id="request-layout-quotation" className="bg-muted/30 rounded-2xl p-6 sm:p-10 mt-8">
          <h3 className="font-display font-semibold text-foreground text-lg mb-4">
            Request a site quote
          </h3>
          <p className="text-muted-foreground mb-6">
            <strong className="font-semibold text-foreground">Share your delivery PIN code, peak workforce headcount, available plot dimensions and required facilities.</strong>{" "}
            We’ll suggest a floor layout based on how much space you need for sleeping rooms and shared facilities. Your written quotation will confirm the room and bed layout, fittings, delivery and installation scope, including who arranges the crane and upper-floor stacking.
          </p>
          <SiteQuoteButton blockId="60x24-g1" />
        </div>
      </section>

      {/* ── Owner's 80 × 24 ft copy, 2026-12-13: "Add this section below the 60 × 24 ft option" ──────────
          Its size row is in the comparison table at the top of the page (its "best suited for" line is
          here instead) and its two FAQs are in the FAQ list below, after the 60 × 24 ft ones.
          The images are AI-generated and carry no visible label (owner); their alts are in
          productImageCaptions.ts. */}
      <section id="workmen-accommodation-80x24-g1" aria-labelledby="workmen-accommodation-80x24-g1-heading">
        <h2 id="workmen-accommodation-80x24-g1-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
          80 × 24 ft G+1 Workmen Accommodation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The 80 × 24 ft G+1 is our larger two-storey workmen accommodation block. It adds{" "}
            <strong className="font-semibold text-foreground">
              {formatSqFt(grossAreaPerFloorSqFt(BLOCK_80) - grossAreaPerFloorSqFt(BLOCK_60))} of gross area per floor
            </strong>{" "}
            compared with the 60 × 24 ft option. The extra length gives you more flexibility to keep sleeping rooms, dining and storage in one building.
          </p>
          <p>
            <strong className="font-semibold text-foreground">Best suited for:</strong> a larger crew or a ground-floor layout that combines sleeping rooms with dining, storage and other shared facilities.
          </p>
        </div>
        <SizePrice blockId="80x24-g1" />
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {BLOCK_80X24_SECTION_IMAGES.map((src) => (
            <OptimizedImage
              key={src}
              src={src}
              alt={getImageAltText(src) ?? ""}
              className="rounded-xl"
              aspectRatio="4/3"
              sizes="(max-width: 640px) 100vw, 50vw"
            />
          ))}
        </div>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Floor layout
        </h3>
        <ul className="space-y-3 text-muted-foreground">
          {[
            ["Upper floor:", "Sleeping rooms open onto a covered walkway with external steel stair access. Staircase locations and the number of stairs are confirmed for the final layout."],
            ["Ground floor:", "Use it for additional sleeping rooms, a kitchen and dining area, a store and a supervisor’s room, or a combination of these."],
          ].map(([lead, text]) => (
            <li key={lead} className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-foreground">{lead}</strong> {text}
              </span>
            </li>
          ))}
        </ul>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Construction and installation
        </h3>
        <p className="text-muted-foreground">
          The modules are factory-built with a steel frame, insulated sandwich panels and a sloped sheet roof. Windows, doors, fans, lights and wiring are fitted in line with the agreed specification. A crane places and stacks the upper-floor modules on site. The modules retain their lifting lugs for future relocation.
        </p>

        <div className="bg-muted/30 rounded-2xl p-6 sm:p-10 mt-8">
          <h3 className="font-display font-semibold text-foreground text-lg mb-4">
            Request a site quote
          </h3>
          <p className="text-muted-foreground mb-6">
            <strong className="font-semibold text-foreground">Share your delivery PIN code, peak workforce headcount, available plot dimensions and required facilities.</strong>{" "}
            We’ll help you choose between the 60 × 24 ft and 80 × 24 ft G+1 blocks. Your written quotation will confirm the room and bed layout, fittings, delivery and installation scope, including who arranges the crane and stacking.
          </p>
          <SiteQuoteButton blockId="80x24-g1" />
        </div>
      </section>

      {/* ── Owner's 90 × 24 ft copy, 2026-12-16: the block for length-constrained sites, between the 80 and
          100 ft options. The owner's copy as written (the figures computed from the size table); its
          "best suited for" line, from the owner's table row, is here, as for the 40 and 80 × 24 ft blocks,
          and its two FAQs are in the FAQ list below, after the 80 × 24 ft ones. Owner, 2026-12-17: every
          image of the owner's drop is shown, with the three-quarter view with a staircase at each end. Owner,
          2026-12-17, on the staircases: the floor-layout text carries the owner's two sentences as written
          (one end or both ends, confirmed on the final layout drawing), so every view matches it.
          The images are AI-generated and carry no visible label (owner); their alts are in
          productImageCaptions.ts. ── */}
      <section id="workmen-accommodation-90x24-g1" aria-labelledby="workmen-accommodation-90x24-g1-heading">
        <h2 id="workmen-accommodation-90x24-g1-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
          90 × 24 ft G+1 Workmen Accommodation for Length-Constrained Sites
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            A strip beside a boundary wall or between two existing sheds may give you around 95 ft of clear length. The{" "}
            <strong className="font-semibold text-foreground">90 × 24 ft G+1</strong> block is designed for that space. It provides{" "}
            <strong className="font-semibold text-foreground">
              {formatSqFt(grossAreaPerFloorSqFt(BLOCK_90))} per floor and {formatSqFt(totalGrossAreaSqFt(BLOCK_90))} across two floors
            </strong>
            . It adds one bay per floor over the 80 ft option and uses {BLOCK_100.lengthFt - BLOCK_90.lengthFt} ft less building length than the 100 ft option.
          </p>
          <p>
            <strong className="font-semibold text-foreground">Best suited for:</strong> sites with about 95 ft of clear length that need more accommodation than the 80 ft block provides.
          </p>
        </div>
        <SizePrice blockId="90x24-g1" />
        {/* Each image at its supplied shape, so no staircase or block end is cropped: the front and rear
            views are 2:1, the other three 16:9. From 768 px the two 2:1 views share the first row and
            the three 16:9 views the second; from 640 px, two columns with the room view across both;
            stacked on phones. */}
        <div className="grid sm:grid-cols-2 md:grid-cols-6 gap-4 mt-6">
          {BLOCK_90X24_SECTION_IMAGES.map((src, i) => (
            <OptimizedImage
              key={src}
              src={src}
              alt={getImageAltText(src) ?? ""}
              className={i < 2 ? "rounded-xl md:col-span-3" : i === BLOCK_90X24_SECTION_IMAGES.length - 1 ? "rounded-xl sm:col-span-2" : "rounded-xl md:col-span-2"}
              aspectRatio={i < 2 ? "2/1" : "16/9"}
              sizes={
                i < 2
                  ? "(max-width: 640px) 100vw, 50vw"
                  : i === BLOCK_90X24_SECTION_IMAGES.length - 1
                    ? "(max-width: 768px) 100vw, 33vw"
                    : "(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
              }
            />
          ))}
        </div>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Floor layout
        </h3>
        <p className="text-muted-foreground">
          Upper-floor sleeping rooms open onto a covered walkway. The 90 × 24 ft G+1 block can be configured with an external steel staircase at one end or staircases at both ends. The staircase arrangement is confirmed on the final layout drawing. The ground floor can be laid out entirely as sleeping rooms or include a dining area, store and supervisor’s room. We confirm the room and bed layout with you on the drawing.
        </p>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Construction and installation
        </h3>
        <p className="text-muted-foreground">
          We manufacture the modules at our factory using a steel frame, insulated sandwich panels and a sloped sheet roof. The modules arrive with doors, windows, fans, lights and wiring fitted. A crane stacks the upper-floor modules on site. Each module retains its lifting lugs for future relocation.
        </p>

        <div className="bg-muted/30 rounded-2xl p-6 sm:p-10 mt-8">
          <h3 className="font-display font-semibold text-foreground text-lg mb-4">
            Request a site quote
          </h3>
          <p className="text-muted-foreground mb-6">
            The displayed price covers the block as specified. Your written quotation confirms the room and bed count, fittings, transport charges and installation scope, including crane and stacking arrangements. Share your{" "}
            <strong className="font-semibold text-foreground">available plot dimensions and peak crew headcount</strong>{" "}
            so we can confirm whether this size suits your site.
          </p>
          <SiteQuoteButton blockId="90x24-g1" />
        </div>
      </section>

      {/* ── Owner's three-size brief, 2026-12-14: "Publish this complete 100 × 24 ft section below the
          80 ft option". The owner's copy as written; the figures are computed from the size table; its two
          FAQs are in the FAQ list below, after the 80 × 24 ft ones. The front view comes first (the
          owner's representative image; no floor plan was supplied). The images are treated as
          AI-generated and carry no visible label (owner); their alts are in productImageCaptions.ts. */}
      <section id="workmen-accommodation-100x24-g1" aria-labelledby="workmen-accommodation-100x24-g1-heading">
        <h2 id="workmen-accommodation-100x24-g1-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-2">
          100 × 24 ft G+1 Workmen Accommodation
        </h2>
        <p className="text-lg font-display font-semibold text-foreground mb-6">A workforce wing in one building</p>
        <p className="text-muted-foreground">
          The 100 ft two-storey option in our Workmen Accommodation range provides{" "}
          <strong className="font-semibold text-foreground">{formatSqFt(grossAreaPerFloorSqFt(BLOCK_100))} per floor</strong> and{" "}
          <strong className="font-semibold text-foreground">{formatSqFt(totalGrossAreaSqFt(BLOCK_100))} of total gross floor area</strong>. Its 100 ft length lets you bring sleeping rooms, dining and site support into one building, with separate zones for each function.
        </p>
        <SizePrice blockId="100x24-g1" />
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {/* Square, as supplied: a 4:3 crop would cut the staircase foot from the aerial view and the
              roof ridge or the stair foot from the end view. */}
          {BLOCK_100X24_SECTION_IMAGES.map((src) => (
            <OptimizedImage
              key={src}
              src={src}
              alt={getImageAltText(src) ?? ""}
              className="rounded-xl"
              aspectRatio="square"
              sizes="(max-width: 640px) 100vw, 50vw"
            />
          ))}
        </div>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Floor layout
        </h3>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The upper floor can be planned with sleeping rooms opening onto a covered walkway. Staircases at both ends can be considered, with their locations and exit routes confirmed in the final layout.
          </p>
          <p>
            On the ground floor, one end can house additional sleeping rooms while the other can accommodate a kitchen, dining area, lockable store, supervisor’s office or first-aid room. Where two crews or separate men’s and women’s accommodation are needed, we can review a layout with distinct zones and separate access.
          </p>
        </div>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Construction and installation
        </h3>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The sections are factory-built with a modular steel frame, insulated sandwich panels and a sloped sheet roof. Doors, windows, fans, lights and wiring are fitted according to the agreed specification.
          </p>
          <p>
            On site, the ground-floor modules are placed on the prepared base, the upper-floor modules are stacked by crane, and the stairs and walkway are assembled. The modules retain their lifting lugs for future dismantling and relocation.
          </p>
        </div>

        <div className="bg-muted/30 rounded-2xl p-6 sm:p-10 mt-8">
          <h3 className="font-display font-semibold text-foreground text-lg mb-4">
            Request a site quote
          </h3>
          <p className="text-muted-foreground mb-6">
            <strong className="font-semibold text-foreground">Share your delivery PIN code, peak headcount, plot dimensions, required facilities and a site sketch if available.</strong>{" "}
            We’ll help you compare one 100 ft block with two shorter blocks. Your written quotation will confirm the room and bed layout, fittings, access arrangement and installation scope.
          </p>
          <SiteQuoteButton blockId="100x24-g1" />
        </div>
      </section>

      {/* ── Owner's 120 × 24 ft copy, 2026-12-16: the block for long, narrow sites, after the 100 ft option.
          The owner's copy as written (the figures computed from the size table); its "best suited for"
          line, from the owner's table row, is here, as for the 40, 80 and 90 × 24 ft blocks, and its two
          FAQs are in the FAQ list below, after the 100 × 24 ft ones. Owner, 2026-12-17: all four images of
          the owner's drop are shown, and the copy keeps its three staircases (one at each end and one in
          the centre) as written. The images are AI-generated and carry no visible label (owner); their
          alts are in productImageCaptions.ts. ── */}
      <section id="workmen-accommodation-120x24-g1" aria-labelledby="workmen-accommodation-120x24-g1-heading">
        <h2 id="workmen-accommodation-120x24-g1-heading" className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
          120 × 24 ft G+1 Workmen Accommodation for Long, Narrow Sites
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            The <strong className="font-semibold text-foreground">120 × 24 ft G+1 block</strong> provides{" "}
            <strong className="font-semibold text-foreground">
              {formatSqFt(grossAreaPerFloorSqFt(BLOCK_120))} per floor and {formatSqFt(totalGrossAreaSqFt(BLOCK_120))} across two storeys
            </strong>
            . Its extended footprint suits projects with a long strip of available land and a two-storey height limit. It can run parallel to a highway, canal, pipeline or rail alignment, or along an industrial compound wall.
          </p>
          <p>
            Allow approximately <strong className="font-semibold text-foreground">125 × 28 ft of clear space</strong> for preliminary planning. We confirm the final clearance for stair access, crane setup and installation after reviewing your site.
          </p>
          <p>
            <strong className="font-semibold text-foreground">Best suited for:</strong> long, narrow sites that need more space for a larger crew within two storeys.
          </p>
        </div>
        <SizePrice blockId="120x24-g1" />
        {/* Each image at its supplied shape, so no staircase or block end is cropped: the front view (2:1)
            across the full width, the three-quarter view and the room (both 16:9) side by side from
            640 px, then the rear view (3:1) across the full width; stacked on phones. */}
        <div className="grid sm:grid-cols-2 gap-4 mt-6">
          {BLOCK_120X24_SECTION_IMAGES.map((src, i) => {
            const fullWidth = i === 0 || i === BLOCK_120X24_SECTION_IMAGES.length - 1;
            return (
              <OptimizedImage
                key={src}
                src={src}
                alt={getImageAltText(src) ?? ""}
                className={fullWidth ? "rounded-xl sm:col-span-2" : "rounded-xl"}
                aspectRatio={i === 0 ? "2/1" : fullWidth ? "3/1" : "16/9"}
                sizes={fullWidth ? "(max-width: 1280px) 100vw, 1280px" : "(max-width: 640px) 100vw, 50vw"}
              />
            );
          })}
        </div>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Floor layout
        </h3>
        <p className="text-muted-foreground">
          Three external steel staircases serve the covered upper walkway, with one at each end and one in the centre. This gives occupants several access points along the length of the block and allows the layout to be organised into two sections if required. The ground floor can be used for sleeping rooms throughout or can include a dining area, store and supervisor’s room. We confirm the layout with you on the drawing.
        </p>

        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Construction and installation
        </h3>
        <p className="text-muted-foreground">
          We manufacture the modules at our factory using a steel frame, insulated sandwich panels and a sloped sheet roof. The modules arrive with windows, doors, fans, lights and wiring fitted. On site, we position the ground-floor modules on the prepared base, stack the upper-floor modules by crane, and then fit the stairs and walkway. Each module retains its lifting lugs for future relocation.
        </p>

        <div className="bg-muted/30 rounded-2xl p-6 sm:p-10 mt-8">
          <h3 className="font-display font-semibold text-foreground text-lg mb-4">
            Request a site quote
          </h3>
          <p className="text-muted-foreground mb-6">
            The displayed price covers the block as specified. Your written quotation confirms the room and bed count, fittings, transport charges and installation scope, including crane and stacking arrangements. Share your{" "}
            <strong className="font-semibold text-foreground">available plot dimensions and peak crew headcount</strong>{" "}
            so we can confirm whether this size fits your site.
          </p>
          <SiteQuoteButton blockId="120x24-g1" />
        </div>
      </section>

      {/* FAQ: the owner's questions first (two each for the 40, 60, 80, 90, 100 and 120 × 24 ft blocks),
          then the page's earlier ones (owner, 2026-12-13/14/15/16). */}
      <section id="faq">
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Frequently asked questions
        </h2>
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="bg-card rounded-xl shadow-card border border-border px-6">
              <AccordionTrigger className="text-left font-semibold text-foreground hover:text-accent">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* ── The page's earlier sections ─────────────────────────────────────────────────────── */}
      {/* Introduction */}
      <section>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-foreground mb-6">
          Prefab Labour Colonies & Portable Camps for Indian Projects
        </h2>
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4 text-muted-foreground">
            {/* What this page lists (#415's opening paragraph, reworded for enquiry-only in #431, for the
                owner's 60 × 24 ft and 80 × 24 ft blocks on 2026-12-13, for the 100 × 24 ft block on
                2026-12-14, for the 40 × 24 ft block on 2026-12-15 and for the 90 × 24 ft and
                120 × 24 ft blocks on 2026-12-16). The base building prices are in the
                comparison table and the size sections above; the room and bed layout, fittings and
                installation are set by the written quotation. */}
            <p>
              This page lists 40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft and 120 × 24 ft G+1 (two-storey) workmen accommodation blocks built on a steel frame, supplied on enquiry. The room and bed layout, fittings and installation scope, including crane and stacking of the upper floor, are confirmed in your written quotation, so call or WhatsApp us with your headcount and site. Compare our{" "}
              <Link href="/products/category/g1-workmen-accommodation" className="font-medium text-accent hover:underline">G+1 workmen accommodation</Link>{" "}
              and{" "}
              <Link href="/products/category/labour-colony" className="font-medium text-accent hover:underline">labour colony</Link>{" "}
              ranges, or read about{" "}
              <Link href="/blog/labour-shed-prefabricated-structures" className="font-medium text-accent hover:underline">prefabricated labour sheds</Link>
              .
            </p>
            <p>
              In the Indian construction and industrial context, workmen accommodation refers to temporary and semi-permanent housing for site workers, technicians, labourers, and support staff. These facilities are essential on construction sites, metro rail developments, highways, refineries, and power projects where a skilled workforce migrates from rural areas and requires on-site living arrangements.
            </p>
            <p>
              Portable Office Cabin designs, manufactures, and installs prefabricated workmen accommodation across India. Delivery and installation time for camps of 100–300 workers depends on location and layout complexity. Key benefits include quick installation, cost-effective construction and better worker retention.
            </p>
            <p>
              Prefab labour camps provide sleeping quarters, restrooms, kitchens, and communal areas with waste management systems, sanitation facilities, and clean water supplies. These structures are built with sturdy materials and construction techniques to withstand diverse environmental conditions.
            </p>
          </div>
          <div className="rounded-xl overflow-hidden">
            <OptimizedImage
              src={resolveImageUrl(workmenMain)}
              alt="Two-storey prefab accommodation blocks with upper walkways and external steps, beside floodlit paving"
              title="Two-storey prefab accommodation blocks"
              className="rounded-xl"
              aspectRatio="4/3"
            />
          </div>
        </div>
      </section>

      {/* Image Gallery */}
      <section>
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Workmen Accommodation Gallery
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          <OptimizedImage src={resolveImageUrl(workmenDouble)} alt="Two-storey prefab accommodation block with an external steel staircase, behind temporary site fencing" className="rounded-xl" aspectRatio="4/3" />
          <OptimizedImage src={resolveImageUrl(workmenModular)} alt="Two-storey prefab units with balconies, an external staircase and a covered upper walkway" className="rounded-xl" aspectRatio="4/3" />
          <OptimizedImage src={resolveImageUrl(workmenSite)} alt="A row of two-storey prefab accommodation blocks with blue trim, with workers in safety vests on site" className="rounded-xl" aspectRatio="4/3" />
        </div>
      </section>

      {/* Labour Accommodation Introduction */}
      <section className="bg-muted/30 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">
          Introduction to Labour Accommodation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            Labour accommodation is a vital component of successful industrial projects, ensuring that workers, technicians, and support staff have access to safe, comfortable, and well-equipped living spaces during their time on site. Prefabricated labour camps and prefab labour hutments have emerged as the preferred solution for both temporary and semi-permanent worker housing in India's fast-paced construction and infrastructure sectors.
          </p>
          <p>
            These structures are engineered with sturdy construction materials and assembled by a skilled workforce, built for durability and resilience against diverse environmental conditions. The versatile range of prefabricated labour camps available today allows clients to select options that perfectly match their site requirements, workforce size, and project timelines.
          </p>
          <p>
            One of the standout advantages of prefab labour hutments is their quick installation and easy construction, making them ideal for projects with tight deadlines or limited land availability. Their economical nature ensures that clients can provide high-quality accommodation without exceeding budget constraints. Furthermore, these structures can be customized to meet specific requirements, offering flexibility in layout, amenities, and finishes.
          </p>
        </div>
      </section>

      {/* Key Features */}
      <section>
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Key Features of Prefabricated Workmen Accommodation
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {keyFeatures.map((feature) => (
            <div key={feature.title} className="bg-card rounded-xl p-6 shadow-card border border-border">
              <feature.icon className="h-10 w-10 text-accent mb-4" />
              <h3 className="font-display font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Custom camps (owner brief 2026-12-04): worker ranges, single-storey options, turnkey camp
          contents and construction options sit here, apart from the G+1 accommodation this page
          lists, because no record states which of them a single package includes. */}
      <section id="custom-camps" className="bg-muted/30 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">
          Larger Camps and Custom Layouts (Quoted Separately)
        </h2>
        <p className="text-muted-foreground mb-6">
          Beyond the G+1 accommodation listed on this page, we design complete camps around your headcount and site. Everything in this section is quoted separately in writing.
        </p>
        <div className="grid sm:grid-cols-2 gap-6">
          {customCampFeatures.map((feature) => (
            <div key={feature.title} className="bg-card rounded-xl p-6 shadow-card border border-border">
              <feature.icon className="h-10 w-10 text-accent mb-4" />
              <h3 className="font-display font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Types of Workmen Accommodation We Quote
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {accommodationTypes.map((type, i) => (
            <div key={i} className="flex items-start gap-3 bg-card rounded-xl p-4 shadow-card">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{type}</span>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground mt-4">
          These structures accommodate both short-term (3–12 months) and long-term (1–5 years) deployments with durability designed accordingly.
        </p>
        <h3 className="font-display font-semibold text-foreground text-lg mt-8 mb-4">
          Construction Options for Custom Camps
        </h3>
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-primary text-primary-foreground">
                <th className="px-6 py-3 text-left font-semibold">Specification</th>
                <th className="px-6 py-3 text-left font-semibold">Details</th>
              </tr>
            </thead>
            <tbody>
              {specRows.map(([label, value], i) => (
                <tr key={label} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-6 py-4 font-medium text-foreground">{label}</td>
                  <td className="px-6 py-4 text-muted-foreground">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Benefits */}
      <section className="bg-accent/5 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Benefits of Prefab Workmen Accommodation for Projects
        </h2>
        <div className="space-y-4">
          {benefits.map((benefit) => (
            <div key={benefit.label} className="flex items-start gap-4 bg-card rounded-xl p-5 shadow-card">
              <CheckCircle2 className="h-6 w-6 text-accent shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-foreground">{benefit.label}</h3>
                <p className="text-sm text-muted-foreground mt-1">{benefit.value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Design & Layout */}
      <section>
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Design & Layout Considerations for Workmen Colonies
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4 text-muted-foreground">
            <h3 className="font-semibold text-foreground">Zoning Principles</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Separate sleeping areas from cooking/dining zones (minimum 50m)</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Position toilets and washing zones away from dormitories</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Locate office/admin blocks near entry gates</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Wide 4–6m internal pathways for worker movement and vehicles</li>
            </ul>
            <h3 className="font-semibold text-foreground mt-4">Bed Density</h3>
            <p>6–12 beds per dormitory with adequate aisle space (4–6 sqm per worker), storage shelves, and personal lockers where feasible.</p>
          </div>
          <div className="space-y-4 text-muted-foreground">
            <h3 className="font-semibold text-foreground">Climate-Responsive Design</h3>
            <ul className="space-y-2">
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Orient buildings east-west to reduce solar heat gain</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Provide 2–3m verandas for shade</li>
              <li className="flex items-start gap-2"><CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> Ensure 20% wall openings for cross-ventilation</li>
            </ul>
            <h3 className="font-semibold text-foreground mt-4">Utilities Planning</h3>
            <p>Water supply lines, power cable routing, sloped drainage, septic tanks or STP, and waste-collection points with clear maintenance access.</p>
          </div>
        </div>
      </section>

      {/* Portable Camps for Remote Locations */}
      <section className="bg-muted/30 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">
          Portable Camps for Remote Locations
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>
            Portable camps for remote locations have become an essential solution for industrial projects across India, where access to traditional infrastructure is often limited. These prefabricated labour camps are specifically designed to provide comfortable, durable, and efficient accommodation for workers stationed far from urban centres.
          </p>
          <p>
            One of the standout features is their quick installation and easy construction, allowing clients to rapidly establish a fully functional site even in the most inaccessible areas. The versatile range includes dormitories, kitchens, dining halls, and recreation spaces—all customizable to meet the unique requirements of each project.
          </p>
          <p>
            The labour colony concept is fully integrated into these portable camps, providing comprehensive living solutions including water supply systems, sanitation facilities, and electricity generation. This self-sufficiency is particularly valuable in remote locations where access to basic services may be limited.
          </p>
        </div>
      </section>

      {/* Regions & Sectors */}
      <section>
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Workmen Accommodation Across Indian Cities & Sectors
        </h2>
        <div className="grid sm:grid-cols-2 gap-8">
          <div>
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-accent" /> Key Regions
            </h3>
            <ul className="space-y-2">
              {cities.map((city) => (
                <li key={city} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> {city}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-accent" /> Sector Applications
            </h3>
            <ul className="space-y-2">
              {sectors.map((sector) => (
                <li key={sector} className="flex items-start gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" /> {sector}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Product Range */}
      <section>
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Portable Office Cabin Product Range for Workmen Facilities
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: Home, label: "Prefab dormitory blocks & container sleeping units" },
            { icon: Building2, label: "Portable site offices for engineers & managers" },
            { icon: Users, label: "Modular kitchens, dining halls & container cafés" },
            { icon: Shield, label: "Portable toilets & bath blocks (multi-cubicle)" },
            { icon: Truck, label: "Security guard rooms & rooftop sheds" },
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3 bg-card rounded-xl p-4 shadow-card border border-border">
              <item.icon className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-sm text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Project Process */}
      <section className="bg-accent/5 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">
          Project Process: From Enquiry to Handover
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { step: "1", title: "Requirement Capture", desc: "Workers count, site location, project duration, climatic zone, compliance standards" },
            { step: "2", title: "Concept Layout", desc: "CAD drawings showing dormitories, toilets, kitchen, admin areas with detailed BOQ" },
            { step: "3", title: "Design Finalisation", desc: "Layout, structure and finishes agreed in writing before fabrication" },
            { step: "4", title: "Manufacturing", desc: "Factory lead time depends on camp size and is set out in your written quotation" },
            { step: "5", title: "Logistics & Installation", desc: "Transport to site, foundation work, structure erection, utility connections" },
            { step: "6", title: "Handover", desc: "As-built documentation, maintenance guidelines, support contacts" },
          ].map((item) => (
            <div key={item.step} className="bg-card rounded-xl p-5 shadow-card border border-border">
              <div className="w-8 h-8 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold text-sm mb-3">
                {item.step}
              </div>
              <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Welfare requirements: what contractors ask for, not a compliance claim for this build. */}
      <section>
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">
          Welfare Requirements to Plan For
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>Many principal contractors set minimum welfare standards for labour accommodation, drawn from Indian labour welfare rules and their own health and safety policies. Share yours when you enquire so the layout and quotation can address them. Typical requirements include:</p>
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            {[
              "Adequate space per worker (3.5–4.5 sqm in dormitories)",
              "Proper ventilation and sanitation ratios (1:15–1:20)",
              "Potable water supply and adequate lighting",
              "Segregated sanitary facilities and safe cooking zones",
              "Emergency exits, assembly points, fire-safety provisions",
              "Non-slip finishes and proper documentation for audits",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose POC */}
      <section className="bg-muted/30 rounded-2xl p-6 sm:p-10">
        <h2 className="text-2xl font-display font-bold text-foreground mb-4">
          Why Choose Portable Office Cabin for Workmen Accommodation
        </h2>
        <div className="space-y-4 text-muted-foreground">
          <p>Portable Office Cabin is a specialised manufacturer and supplier of modular buildings focused on Indian project conditions, built at our own factory in Tamil Nadu.</p>
          <div className="grid sm:grid-cols-2 gap-3 mt-4">
            {[
              "In-house design and fabrication from raw material to finished product",
              "Integrated solutions: prefab buildings, container offices, portable toilets, PEB structures",
              "Transparent pricing with predictable timelines",
              "After-sales support for expansion or relocation",
              "Perfect alignment with economical project budgets",
              "Turnkey delivery for both private developers and government/PSU projects",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent shrink-0 mt-1" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The FAQ section moved up, after the owner's sections, with the owner's questions merged in first. */}

      {/* CTA */}
      <section className="bg-primary rounded-2xl p-8 sm:p-12 text-center">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-primary-foreground mb-4">
          Request a Quotation for Workmen Accommodation
        </h2>
        <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-6">
          Send us your project address, estimated workforce by category, land availability and planned camp lifespan on WhatsApp or by phone. Your written quotation confirms the room and bed layout, fittings and installation scope, including crane and stacking of the upper floor.
        </p>
        <div className="flex flex-col items-center sm:flex-row gap-4 justify-center">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 border-2 border-accent text-accent font-semibold px-6 py-3 rounded-full hover:bg-accent/10 transition-colors">
            <MessageCircle className="h-4 w-4" />
            WhatsApp Us
          </a>
          <a href={`tel:${primaryPhone.e164}`} className="inline-flex items-center justify-center gap-2 border-2 border-accent text-accent font-semibold px-6 py-3 rounded-full hover:bg-accent/10 transition-colors">
            <Phone className="h-4 w-4" />
            Call {primaryPhone.display}
          </a>
        </div>
      </section>
    </div>
  );
};
