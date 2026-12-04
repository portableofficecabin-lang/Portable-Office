import Link from "next/link";
import {
  Bath,
  BedDouble,
  Blend,
  Building,
  CheckCircle,
  DoorOpen,
  Factory,
  Flame,
  GraduationCap,
  HardHat,
  Home,
  IndianRupee,
  Layers3,
  Paintbrush,
  Phone,
  ShieldCheck,
  Store,
  TentTree,
  Truck,
  Warehouse,
  Wrench,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BuyNowCTA } from "@/components/products/BuyNowCTA";
import { JsonLd } from "@/components/JsonLd";
import { generateFAQSchema } from "@/lib/seo/structured-data";
import { OptimizedImage } from "@/components/OptimizedImage";
import { PRICED_BUILDS } from "@/data/pricedBuilds";
import { INSTALLATION_OPTIONAL_LINE } from "@/data/deliveryCopy";

/* ── "STEEL PORTABLE CABIN": HISTORY AND THE CURRENT SPLIT ───────────────────────────────────
 * On 2026-09-04 /products/steel-portable-cabin was 301'd here (same material, same price) and this
 * page absorbed the phrase as a secondary keyword. On 2026-09-05 the owner RESTORED the steel page
 * as its own live product (id 46, POC-PC-STEEL); that redirect no longer exists. From 2026-10-10
 * the two pages were told apart by what they sold (steel page = the standard 20 × 10 ft build,
 * this page = the same construction made to size). On 2026-12-04 the owner confirmed they are the
 * SAME product: this page now sells that standard 20 ft × 10 ft × 8.5 ft build too, at the same
 * price, and is the one listing submitted to Google Shopping (POC-PC-MSPC). Other sizes stay
 * available as made-to-order work, quoted separately. The owner's brief of the same day asked for
 * the steel URL to be folded in here: /products/steel-portable-cabin 301s to this page
 * (src/data/redirectedProducts.ts; the id 46 record is kept for carts and orders). So this page now
 * answers "steel portable cabin" itself: the section and FAQ below say it is the same cabin, the
 * "What the Price Covers" list and two FAQs come from the steel page's owner-supplied copy, and the
 * six owner-supplied renders stay here as editorial figures.
 *
 * The figures deliberately do NOT go into products.ts `images[]`: that array drives the gallery,
 * the OG image and the Merchant feed's <g:image_link> for a LIVE offer (POC-PC-MSPC). Changing
 * the primary image of a fed SKU is a separate decision from adding illustrations to the copy. */

/** What the fixed price buys — the list the price box shows too (src/data/pricedBuilds.ts). */
const PRICED_BUILD = PRICED_BUILDS["POC-PC-MSPC"];

function Figure({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (
    <figure className="my-8">
      <div className="overflow-hidden rounded-2xl border border-border/60">
        <OptimizedImage src={src} alt={alt} aspectRatio="4/3" className="w-full" />
      </div>
      <figcaption className="mt-2.5 text-sm text-muted-foreground italic">{caption}</figcaption>
    </figure>
  );
}

const advantages = [
  "Speed: Ready-to-use cabins arrive at your site, eliminating months of construction time",
  "Portability: Relocate the same cabin multiple times across project sites",
  "Customisation: Interior layouts, finishes and services tailored to your requirements",
  "Cost efficiency: Lower capital expenditure compared to permanent structures",
];

const materialComparison = [
  {
    title: "MS (Mild Steel) cabins",
    description:
      "Strongest and most cost-effective option for most applications. Best for heavy-duty use, frequent relocation and rough site conditions. Requires periodic repainting for corrosion protection.",
  },
  {
    title: "GI (Galvanised Iron) cabins",
    description:
      "Pre-coated zinc layer improves corrosion resistance and reduces repainting needs. Better for coastal and high-humidity locations, usually at a slightly higher cost.",
  },
  {
    title: "FRP cabins",
    description:
      "Lightweight and corrosion resistant. Best suited for portable toilets and compact kiosks where structural demands are lower than office or accommodation cabins.",
  },
];

const buildSystem = [
  "Structural frame: MS C-channel or RHS tubes forming the primary skeleton",
  "Wall panels: 1–2 mm MS sheets externally with 30–50 mm insulated core",
  "Roof construction: Sloping or flat MS roof panels with insulation and waterproof membrane",
  "Doors and windows: Steel or aluminium section doors with aluminium sliding windows and tinted glass",
  "Flooring: 18 mm cement board or plywood with vinyl or epoxy finish",
  "Services: Pre-wired electrical points, LED lighting, AC provision, and plumbing where required",
];

const keyFeatures = [
  {
    icon: Paintbrush,
    title: "Weather and environmental resistance",
    description:
      "Epoxy zinc phosphate primer with PU top coat helps MS cabins withstand monsoon rain, summer heat, dust, and everyday job-site wear across most Indian regions.",
  },
  {
    icon: Wrench,
    title: "Durability and lifespan",
    description:
      "A well-maintained mild steel portable cabin tolerates repeated relocation without structural compromise.",
  },
  {
    icon: Blend,
    title: "Aesthetic and functional flexibility",
    description:
      "Choose custom colours, ACP cladding, tinted glazing, branded graphics, interior upgrades, and layout changes to suit office, security, or accommodation use.",
  },
  {
    icon: Flame,
    title: "Operational essentials",
    description:
      "Insulation, sound reduction, secure entry, ventilation, concealed electrical systems, and optional fire-safety treatments make cabins practical for real daily use.",
  },
];

// The 20 × 10 × 8.5 ft card is the build sold at the fixed price (owner, 2026-12-04). It used to
// appear twice (as "10’ x 20’" and "20’ x 10’", the same 200 sq ft footprint, one of them called
// "luxury"); it is now one card that says it is the priced build. The others are made to order.
const sizeExamples = [
  {
    size: "8’ x 20’ x 8.5’",
    area: "160 sq ft",
    use: "Made to order: 2–4 person site office, QC room, or compact meeting space",
  },
  {
    size: "20’ x 10’ x 8.5’",
    area: "200 sq ft",
    use: "The standard build sold on this page at the price shown: a project office for 4–6 people, a staff room or a security post",
  },
  {
    size: "40’ x 10’ x 8.5’",
    area: "400 sq ft",
    use: "Made to order: large office, training room, or bunk house for 8–12 workers",
  },
];

// The priced 20 × 10 × 8.5 ft build, in the same words as its spec rows (products.ts id 11 = the
// owner-supplied id 46 record). The old "50 mm PUF/glass wool" wall and "50 mm" roof rows
// contradicted the listing's "30–50 mm glass wool or rock wool" (claims issue #107, M4b).
const technicalSpecs = [
  ["Frame material", "Welded MS C-channel 75 × 40 mm or RHS 50 × 50 × 3 mm, galvanised C and Z purlins"],
  ["Wall panels", "1.5–2 mm MS sheet outside, 30–50 mm glass wool or rock wool insulation, interior finish sheet"],
  ["Roof type", "Sloping insulated MS roof with EPDM waterproofing"],
  ["Flooring", "18 mm cement board base with 2 mm vinyl finish"],
  ["Windows", "Aluminium sliding 3 × 4 ft, tinted glass, mosquito mesh on request"],
  ["Door", "MS flush door 3 × 7 ft with lock, handle and stopper"],
  ["Electrical", "6–10 points per 200 sq ft, concealed wiring, MCB board, LED lights, modular switches"],
  ["Paint system", "Epoxy zinc phosphate primer + PU topcoat, in the colour of your choice"],
];

const cabinTypes = [
  { icon: Building, title: "MS Portable Office Cabin", desc: "For construction sites, temporary offices, project management centres, and sales offices." },
  { icon: HardHat, title: "MS Portable Site Office Cabin", desc: "Rugged layouts for infrastructure and construction environments with durable finishes." },
  { icon: BedDouble, title: "Staff & Labour Accommodation Cabin", desc: "Bunk houses and worker housing layouts with ventilation and utility planning." },
  { icon: ShieldCheck, title: "Security / Guard Cabin", desc: "Compact visibility-focused units for gates, entrances, and checkpoint operations." },
  { icon: Bath, title: "Portable Toilets & Washroom Blocks", desc: "Single-unit to multi-seater sanitation cabins with plumbing integration." },
  { icon: GraduationCap, title: "Classroom & Training Cabins", desc: "Portable education and training spaces with lighting, ventilation, and acoustic comfort." },
  { icon: Store, title: "Shop, Kiosk & Café Cabins", desc: "Retail, pantry, ticket counter, and food-service cabins with custom fronts." },
  { icon: Home, title: "Rooftop Shed Cabins", desc: "Lightweight office or storage solutions designed for terrace installation." },
];

// Size reference only — no price column. The cabin sold on this page has one fixed,
// GST-inclusive price (shown in the header above), so publishing ranges beside it would
// contradict the cart, the JSON-LD offer and the Merchant Center feed.
const cabinTypeRows = [
  ["Basic security cabin", "4’ x 4’"],
  ["Standard security cabin", "6’ x 6’"],
  ["Basic office cabin", "8’ x 10’"],
  ["Standard office cabin", "10’ x 20’"],
  ["Enhanced office cabin", "10’ x 30’"],
  ["Large staff / bunk cabin", "40’ x 10’"],
];

const industries = [
  { icon: HardHat, title: "Construction & Infrastructure", desc: "Site offices, labour colonies, QC labs, and equipment shelters." },
  { icon: Factory, title: "Manufacturing & Warehousing", desc: "Security cabins, temporary admin offices, canteens, and visitor points." },
  { icon: GraduationCap, title: "Education", desc: "Portable classrooms, exam centres, training rooms, and admin cabins." },
  { icon: TentTree, title: "Healthcare & Emergency", desc: "Temporary clinics, vaccination booths, waiting zones, and triage cabins." },
  { icon: Store, title: "Retail & Food Service", desc: "Portable shops, cafés, kiosks, and ticket counters." },
  { icon: Warehouse, title: "Government, Utilities & Remote Ops", desc: "Checkpoint cabins, field offices, crew accommodation, and maintenance shelters." },
];

const WARRANTY_QUESTION = "Is there a warranty?";

const faqs = [
  {
    q: "What is an MS portable cabin?",
    a: "An MS portable cabin is a factory-built relocatable structure made with a mild steel frame and insulated wall and roof systems. It is transported to site ready for quick installation and immediate use.",
  },
  {
    q: "How long does an MS portable cabin last?",
    a: "Service life depends on fabrication quality and periodic repainting, and the cabins can be shifted between multiple sites.",
  },
  {
    q: "What sizes are commonly available?",
    a: "The cabin sold on this page at the fixed price is the standard 20 ft × 10 ft × 8.5 ft build. 8x20 ft, 10x30 ft and 40x10 ft cabins, and other lengths and widths within transport limits, are made to order and quoted separately.",
  },
  {
    q: "Are MS cabins better than GI or FRP cabins?",
    a: "MS cabins are usually the strongest and most cost-effective for offices, security cabins, and accommodation. GI is better for corrosion-prone locations, while FRP suits lightweight toilet or kiosk use cases.",
  },
  {
    q: "How fast can installation happen on site?",
    a: "Single cabins arrive factory-finished, so once the site is level and service connection points are ready, they need only placement and connection.",
  },
  {
    q: "What information is needed for an accurate quote?",
    a: "You should share required size, quantity, usage type, occupancy, site location, timeline, duration of use, and any special needs like attached toilets, premium finishes, or extra insulation.",
  },
  /* The owner confirmed on 2026-12-04 that the Steel Portable Cabin and MS Portable Cabin are the
   * same product, so the answer says so plainly. This array is rendered on the page AND emitted as
   * the FAQPage schema, so the two always agree. */
  {
    q: "Is a steel portable cabin the same as an MS portable cabin?",
    a: "Yes. MS stands for mild steel, so a steel portable cabin and an MS portable cabin are the same cabin. This page sells our standard 20 ft × 10 ft × 8.5 ft build at the fixed price shown; other sizes and layouts are made to order and quoted separately.",
  },
  /* The next three are carried over from the steel page's owner-supplied FAQ (2026-09-04), now that
   * its URL 301s here. Add-ons are stated as made to order, because the fixed price is for the
   * standard build only (src/data/pricedBuilds.ts). */
  {
    q: "Can I move the cabin to another site later?",
    a: "Yes. The cabin is a single rigid unit with lifting points at the corners. A crane or hydra lifts it onto a trailer and it goes to the next site.",
  },
  {
    q: "Can you add a toilet or a partition?",
    a: "Yes, as made-to-order work quoted separately: attached toilets, pantries, partition walls, extra doors and windows, false ceilings, AC points and inverter wiring are common additions. The fixed price on this page is for the standard 20 × 10 ft build without them.",
  },
  {
    q: WARRANTY_QUESTION,
    a: "Yes. The terms are set out in full on our Warranty page.",
  },
  {
    q: "Does a steel cabin get hot inside?",
    a: "A bare steel box would. Ours carry 30–50 mm of glass wool or rock wool insulation in the walls and roof, which keeps the inside noticeably cooler and makes air conditioning effective. For a room that will be air-conditioned all day, the PUF panel version holds temperature better still.",
  },
  {
    q: "What about rain and rust?",
    a: "The roof slopes and is waterproofed, and every steel surface gets an epoxy zinc phosphate primer before the PU topcoat. Rust is a sign of a cheap cabin built with no primer — not something you should see on a properly finished one.",
  },
  {
    q: "What do I need ready on site before delivery?",
    a: "Very little. A level base — compacted ground, a PCC bed or concrete blocks at the corners — truck access for a 20 or 40 ft trailer, and a clear spot for the crane or hydra to set the cabin down. Then connect a single power line. Water and drainage apply only if you have chosen an attached toilet or pantry.",
  },
];

/* The FAQ block above is rendered verbatim into FAQPage structured data below, so the two can
 * never drift. Added with the steel-page consolidation: that page carried FAQ schema and this
 * one did not, so without it the merge would have lost the markup. */
const faqSchema = generateFAQSchema(faqs.map((f) => ({ question: f.q, answer: f.a })));

export function MSPortableCabinContent() {
  return (
    <div className="space-y-14">
      <JsonLd data={faqSchema} />
      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-1 w-12 rounded-full bg-accent" />
          <span className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">PORTABLE CABINS</span>
        </div>
        <div className="space-y-4">
          <h2 className="font-display text-3xl font-bold text-foreground sm:text-4xl">
            MS Portable Cabins: Complete Guide to Mild Steel Portable Cabins in India
          </h2>
          <p className="text-lg leading-relaxed text-muted-foreground">
            The Indian construction and infrastructure sector adopted MS portable cabins because they solve a real problem fast: creating durable offices, accommodation, security points, classrooms, and sanitation blocks without waiting months for conventional construction.
          </p>
          <p className="leading-relaxed text-muted-foreground">
            Portable Office Cabin manufactures and supplies MS portable cabins, container offices, and prefab buildings for both B2B and B2C requirements across India. This guide explains what an MS portable cabin is, typical sizes, major applications, and how MS compares with GI, FRP, and shipping container conversions.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {advantages.map((item) => (
            <div key={item} className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground shadow-sm">
              <CheckCircle className="mb-2 h-5 w-5 text-accent" />
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* Answers the first question a visitor arriving on "steel portable cabin" has — including
          everyone the old /products/steel-portable-cabin URL now 301s here. The owner confirmed on
          2026-12-04 that the two names are the same product, so it says so; the size quoted is the
          commerce record's own `size` field. */}
      <section className="space-y-6 rounded-3xl border border-border bg-secondary p-6 md:p-8">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
          Steel Portable Cabin or MS Portable Cabin — Is There a Difference?
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          No. If you searched for a <strong className="font-semibold text-foreground">steel portable
          cabin</strong>, this is it: MS stands for mild steel, so a steel portable cabin and an MS
          portable cabin are the same thing — a welded mild steel frame carrying insulated steel wall
          and roof panels, built complete in the factory and delivered ready to use. We sell it as one
          listing: the standard 20 ft × 10 ft × 8.5 ft build at the fixed price shown at the top of
          this page, and you can order it online here.
        </p>
        <p className="leading-relaxed text-muted-foreground">
          If you need a different footprint, a partition layout or an attached toilet, tell us the
          size: those cabins are made to order and quoted separately. Other wall systems — galvanised
          sheet for coastal humidity, or PUF sandwich panel for rooms that are air-conditioned all
          day — are made to order too, and are compared further down the page. If you want a steel
          unit in container form instead, see the{" "}
          <Link href="/products/steel-portable-office-container" className="font-medium text-accent underline-offset-4 hover:underline">
            steel portable office container
          </Link>
          .
        </p>
        <Figure
          src="/images/products/steel-portable-cabin/steel-portable-cabin-front.webp"
          alt="Illustrative render of a dark grey steel portable cabin from the front, with a wood-finish door, two windows with steel grilles and outdoor wall lights"
          caption="Illustrative render of a steel (MS) portable cabin, not a photograph of a delivered unit. The priced 20 × 10 ft build has an MS flush door and aluminium sliding windows (see the specifications)."
        />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">What is an MS Portable Cabin?</h2>
        <p className="leading-relaxed text-muted-foreground">
          An MS portable cabin is a relocatable prefabricated structure built with a mild steel frame, insulated wall and roof systems, factory-finished interiors, and ready-to-connect services. It offers the right balance of strength, fabrication ease, portability, and cost-efficiency for Indian construction, industrial, educational, and commercial projects.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          {materialComparison.map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-secondary p-5">
              <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-foreground">How the build system typically works</h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {buildSystem.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-muted-foreground">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Key Features of MS Portable Cabins</h2>
        <div className="grid gap-5 md:grid-cols-2">
          {keyFeatures.map((feature) => (
            <div key={feature.title} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-3">
                <div className="rounded-lg bg-accent/10 p-3">
                  <feature.icon className="h-5 w-5 text-accent" />
                </div>
                <h3 className="font-semibold text-foreground">{feature.title}</h3>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Thermal insulation: 30–50 mm glass wool or rock wool",
            "Sound reduction for office and classroom comfort",
            "Steel doors with secure locking hardware",
            "Concealed wiring with modular switches and MCB boards",
          ].map((item) => (
            <div key={item} className="rounded-xl bg-accent/5 p-4 text-sm font-medium text-foreground">{item}</div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">MS Portable Cabin Specifications (Standard Sizes & Materials)</h2>
        <p className="leading-relaxed text-muted-foreground">
          Portable Office Cabin typically offers dimensions that balance usable floor area with transport practicality. Standard lengths usually include 8 ft, 10 ft, 20 ft, 30 ft, and 40 ft, with widths of 8 ft or 10 ft and an overall height close to 8.5 ft. The cabin sold on this page at the fixed price is the 20 ft × 10 ft × 8.5 ft build; the other sizes are made to order and quoted separately.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {sizeExamples.map((item) => (
            <div key={item.size} className="rounded-2xl border border-border bg-card p-5">
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="font-semibold text-foreground">{item.size}</h3>
                <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">{item.area}</span>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.use}</p>
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full text-sm">
            <tbody>
              {technicalSpecs.map(([label, value], index) => (
                <tr key={label} className={index % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-5 py-4 font-medium text-foreground">{label}</td>
                  <td className="px-5 py-4 text-muted-foreground">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Types of MS Portable Cabins Offered</h2>
        <Figure
          src="/images/products/steel-portable-cabin/steel-portable-cabin-ventilated-unit.webp"
          alt="Illustrative render of a two-tone green and grey steel site cabin with louvred windows and a door, in a yard beside stacked containers"
          caption="Illustrative render of a plainer site finish — louvred ventilation instead of glazing, made to order for stores, plant rooms and worker accommodation."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cabinTypes.map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <item.icon className="mb-3 h-5 w-5 text-accent" />
              <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6 rounded-3xl border border-border bg-secondary p-6 md:p-8">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">MS Portable Cabins vs Other Materials</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl bg-card p-5">
            <h3 className="mb-2 font-semibold text-foreground">MS vs GI</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              MS cabins usually cost less than GI versions for similar layouts. GI performs better in coastal and high-humidity conditions, while MS remains the practical value choice for most inland projects. Our{" "}
              <Link href="/products/metal-portable-cabin" className="font-medium text-accent underline-offset-4 hover:underline">
                guide to choosing the metal
              </Link>{" "}
              compares MS, galvanised and colour-coated skins side by side.
            </p>
          </div>
          <div className="rounded-2xl bg-card p-5">
            <h3 className="mb-2 font-semibold text-foreground">MS vs FRP</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              FRP is lighter and corrosion resistant, but it does not match the structural strength and impact resistance of mild steel for offices, security cabins, and accommodation blocks.
            </p>
          </div>
          <div className="rounded-2xl bg-card p-5">
            <h3 className="mb-2 font-semibold text-foreground">MS vs container conversion</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Converted shipping containers are strong but width-limited. Purpose-built MS cabins allow more layout freedom, easier window placement, and 10 ft width options for more usable interiors.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Design, Customisation and Interior Options</h2>
        <Figure
          src="/images/products/steel-portable-cabin/steel-portable-cabin-interior-office.webp"
          alt="Illustrative render of a steel portable cabin fitted out as an office, with desks, office chairs, a storage unit and grilled windows"
          caption="Illustrative render of a cabin fitted out inside — lined walls, vinyl flooring, concealed wiring and LED lighting. Furniture is not part of the priced build."
        />
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5">
            <Layers3 className="mb-3 h-5 w-5 text-accent" />
            <h3 className="mb-2 font-semibold text-foreground">Layout customisation</h3>
            <p className="text-sm text-muted-foreground">Partitions, attached toilets, pantry zones, meeting rooms, storage areas, and multi-cabin combinations.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <DoorOpen className="mb-3 h-5 w-5 text-accent" />
            <h3 className="mb-2 font-semibold text-foreground">Service integration</h3>
            <p className="text-sm text-muted-foreground">Higher electrical loads, data cabling, AC drain routing, extra insulation, and upgraded glazing for climate and use-case performance.</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <Paintbrush className="mb-3 h-5 w-5 text-accent" />
            <h3 className="mb-2 font-semibold text-foreground">Exterior branding</h3>
            <p className="text-sm text-muted-foreground">Corporate colours, signage, ACP façades, glass fronts, canopies, and custom graphic finishes for retail or executive presentation.</p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <div className="flex items-center gap-3">
          <IndianRupee className="h-6 w-6 text-accent" />
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Price & Standard Cabin Types</h2>
        </div>
        <p className="leading-relaxed text-muted-foreground">
          The MS (steel) portable cabin listed on this page is the standard {PRICED_BUILD.size} build, sold at the single price shown at the top, inclusive of 18% GST. Transport and optional installation are calculated at checkout from your delivery pincode. The table further down is a size reference for the other cabin types we build — those sizes and finishes are made to order and quoted separately.
        </p>
        {/* The same list the price box shows (src/data/pricedBuilds.ts), so the two cannot disagree.
            Carried over from the steel page's "What the Price Covers" (owner-supplied copy,
            2026-09-04): one door, two windows and the full electrical fit-out of the 20 × 10 ft build. */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <h3 className="mb-4 font-semibold text-foreground">What the price covers</h3>
          <ul className="grid gap-3 md:grid-cols-2">
            {PRICED_BUILD.included.map((item) => (
              <li key={item} className="flex gap-3 text-sm text-muted-foreground">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            <span className="font-medium text-foreground">Not in this price:</span> {PRICED_BUILD.notIncluded}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Transport is calculated from your delivery PIN code. {INSTALLATION_OPTIONAL_LINE}. Both are
            shown at checkout before you pay.
          </p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-accent/10">
                <th className="px-5 py-4 text-left font-semibold text-foreground">Cabin type</th>
                <th className="px-5 py-4 text-left font-semibold text-foreground">Size</th>
              </tr>
            </thead>
            <tbody>
              {cabinTypeRows.map(([type, size], index) => (
                <tr key={type} className={index % 2 === 0 ? "bg-card" : "bg-muted/30"}>
                  <td className="px-5 py-4 font-medium text-foreground">{type}</td>
                  <td className="px-5 py-4 text-muted-foreground">{size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Installation, Transport and Site Requirements</h2>
        <Figure
          src="/images/products/steel-portable-cabin/steel-portable-cabin-angled-exterior.webp"
          alt="Illustrative render of the steel portable cabin at an angle, showing its full length, grilled windows, a small high window at one end and an equipment box"
          caption="Illustrative render. The cabin is craned into place as one rigid unit — the corner lifting points are what let the same cabin move between sites for years."
        />
        <div className="grid gap-4 md:grid-cols-2">
          {[
            "Level, compacted ground or simple concrete block supports",
            "Truck access with checked turning radius and overhead clearance",
            "Electrical, water, and sewage points ready before delivery",
            "Crane or hydra access for unloading and positioning",
            "Single units arrive factory-finished, ready for placement and service connections",
            "Integral lifting points allow repeated relocation across sites",
          ].map((item) => (
            <div key={item} className="flex gap-3 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Industries and Applications Using MS Portable Cabins</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((item) => (
            <div key={item.title} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <item.icon className="mb-3 h-5 w-5 text-accent" />
              <h3 className="mb-2 font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6 rounded-3xl border border-border bg-card p-6 shadow-sm md:p-8">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Why Choose Portable Office Cabin?</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {[
            "In-house design and fabrication for better quality control",
            "Strong material and component standards across fabrication, insulation, and electrical systems",
            "Custom engineering support for complex layouts and multi-cabin projects",
            "Single-source execution from design through delivery and installation guidance",
            "Support for single-unit requirements and full labour colony deployments",
            "Pan-India supply approach for construction, education, corporate, and government buyers",
          ].map((item) => (
            <div key={item} className="flex gap-3 text-sm text-muted-foreground">
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">How to Get a Quotation or Technical Consultation</h2>
        <p className="leading-relaxed text-muted-foreground">
          For an accurate quotation, share the required size, quantity, usage, occupancy, site location, project timeline, expected duration of use, and any special requirements such as toilets, extra insulation, premium finishes, or branding. That helps the team recommend the right cabin specification instead of a generic estimate.
        </p>
        <div className="rounded-2xl bg-accent/10 p-6">
          <h3 className="mb-3 font-semibold text-foreground">Best information to share upfront</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              "Required dimensions and quantity",
              "Usage: office, security, accommodation, toilet, or classroom",
              "City / district for delivery",
              "Expected installation date",
              "Temporary or semi-permanent project duration",
              "Budget range and finish expectations",
            ].map((item) => (
              <div key={item} className="flex gap-2 text-sm text-foreground">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-foreground sm:text-3xl">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={faq.q} value={`ms-portable-faq-${index}`}>
              <AccordionTrigger>{faq.q}</AccordionTrigger>
              <AccordionContent>
                {faq.a}
                {faq.q === WARRANTY_QUESTION && (
                  <>
                    {" "}
                    <Link href="/warranty" className="font-medium text-accent underline-offset-4 hover:underline">
                      Read the warranty terms
                    </Link>
                    .
                  </>
                )}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      <section className="rounded-3xl bg-accent/10 p-8 text-center md:p-10">
        <h2 className="mb-3 text-2xl font-bold text-foreground md:text-3xl">Ready to Order Your MS Portable Cabin?</h2>
        <p className="mx-auto mb-6 max-w-3xl text-muted-foreground">
          Buy online with secure payment and delivery across India, or call us to discuss office cabins, security cabins, accommodation blocks, toilet cabins, or complete labour colony setups.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <BuyNowCTA productId="11" />
          <a href="tel:+919731897976" className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-8 py-3 font-semibold text-foreground transition-colors hover:bg-muted">
            <Phone className="h-4 w-4" />
            Call Us Now
          </a>
        </div>
      </section>
    </div>
  );
}
