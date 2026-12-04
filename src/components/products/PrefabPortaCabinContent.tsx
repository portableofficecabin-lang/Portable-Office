import Link from "next/link";
import { Check, Zap, Shield, Settings, Thermometer, RotateCcw, Building2, HardHat, Users, Leaf, ClipboardCheck, Phone, Home, Box, Wrench } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TechnicalSpecsPreset } from "./TechnicalSpecsPreset";
import { OptimizedImage } from "@/components/OptimizedImage";
import { BuyNowCTA } from "@/components/products/BuyNowCTA";
import prefabPortaCabinExterior from "@/assets/products/prefab-porta-cabin-exterior.webp";
import prefabPortaCabinBunkhouse from "@/assets/products/prefab-porta-cabin-bunkhouse.webp";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

export function PrefabPortaCabinContent() {
  const sizeRows = [
    ["8x10 ft", "80 sq ft", "Security cabin (1–2 guards)"],
    ["10x15 ft", "150 sq ft", "Small office (2–3 persons)"],
    ["10x20 ft", "200 sq ft", "Standard site office (4–6 persons)"],
    ["12x30 ft", "360 sq ft", "Meeting room (8–10 persons)"],
    ["12x40 ft", "480 sq ft", "Dormitory (20–30 persons)"],
    ["20x40 ft", "800 sq ft", "Large office or 2 BHK cottage"],
  ];

  const faqs = [
    {
      q: "How long does delivery take?",
      a: "Standard cabins bought online are dispatched within 7–15 working days of order confirmation. Custom or larger units follow the timeline in your written quotation.",
    },
    {
      q: "Can porta cabins be relocated?",
      a: "Yes. The bolted construction enables disassembly and reassembly at new locations.",
    },
    {
      q: "Do I need a permanent foundation?",
      a: "No. Simple PCC blocks or levelled concrete plinths suffice for most applications. Only G+1 structures require engineered foundations.",
    },
    {
      q: "Are these suitable for extreme Indian climates?",
      a: "Absolutely. PUF insulation handles Jaipur's 45°C+ summers by reducing AC loads, while weatherproof construction manages Mumbai's humid monsoons effectively.",
    },
    {
      q: "What customization options are available?",
      a: "Layout partitioning, window and door placement, flooring types, exterior colours, integrated furniture, toilets, and specialized electrical fittings can all be customized to space needs.",
    },
    {
      q: "How do porta cabins compare to shipping containers?",
      a: "Purpose-built porta cabins offer better insulation, more innovative design flexibility, proper ventilation, and stylish finishes. Office containers converted from shipping containers often lack these features.",
    },
  ];

  return (
    <div className="space-y-16">
      {/* Introduction */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Prefab Porta Cabin: Complete Guide to Types, Specifications & Selection in India
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed mb-4">
          Prefab porta cabins have become essential infrastructure across India's booming construction, education, and industrial sectors. These factory-fabricated modular buildings combine steel frameworks with insulated sandwich panels, enabling rapid deployment that traditional construction simply cannot match.
        </p>
        {/* Reciprocal link to the process page. This page owns the BUYER'S GUIDE intent; the
            other owns HOW IT IS MADE, step by step. Keeping them pointed at each other is what
            stops the two ranking against each other for the same queries. */}
        <p className="text-muted-foreground leading-relaxed mb-4">
          Already decided on a prefab cabin and want to know how one is actually built? Our{" "}
          <Link href="/products/prefabricated-portable-cabin" className="font-medium text-accent underline-offset-4 hover:underline">
            prefabricated portable cabin process page
          </Link>{" "}
          walks through the factory sequence day by day, from your approved drawing to the crane
          setting the finished cabin down on site.
        </p>
        <p className="text-muted-foreground leading-relaxed mb-4">
          Demand for portable cabins continues to grow. Metro expansions in Delhi and Mumbai, highway projects under Bharatmala, and rural development initiatives all require fast, flexible structures. Whether you need site offices for a 6-month project or semi-permanent labour accommodation for a decade, prefab porta cabins save much of the time and civil work of conventional RCC construction.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          This guide covers everything procurement teams and project managers need: features, types (from compact security cabins to G+1 labour colonies), specifications, and how to choose the right prefab porta cabin for your specific requirements.
        </p>
      </section>

      {/* Image Gallery */}
      <section className="grid md:grid-cols-2 gap-6">
        <OptimizedImage
          src={resolveImageUrl(prefabPortaCabinExterior)}
          alt="Modern prefab porta cabin exterior with glass facade and insulated panel cladding by Portable Office Cabin"
          className="rounded-xl w-full h-auto"
        />
        <OptimizedImage
          src={resolveImageUrl(prefabPortaCabinBunkhouse)}
          alt="Interior view of prefab porta cabin bunkhouse dormitory with triple-tier bunk beds for labour accommodation"
          className="rounded-xl w-full h-auto"
        />
      </section>

      {/* What Is a Prefab Porta Cabin */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          What Is a Prefab Porta Cabin?
        </h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          A prefab porta cabin is a pre-engineered, factory-fabricated modular structure built from mild steel (MS) framework and insulated panels. Unlike traditional construction requiring months of on-site work, these portable office cabins arrive ready to install or in knock-down form for quick assembly.
        </p>
        <p className="text-muted-foreground leading-relaxed mb-6">
          Common materials include MS frames using ISMC/ISMB sections, wall panels of PUF (polyurethane foam), EPS, or rockwool sandwich construction at 50–75mm thickness, and cement board or marine plywood flooring finished with vinyl. Roofing typically features insulated panels with proper slopes and gutters for monsoon weather protection.
        </p>

        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Standard Sizes Used Across India</h3>
        <div className="grid sm:grid-cols-2 gap-3 mb-6">
          {[
            { size: "8x10 ft (80 sq ft)", use: "Security cabins and guard rooms" },
            { size: "10x20 ft (200 sq ft)", use: "Site offices and portable office units" },
            { size: "12x40 ft (480 sq ft)", use: "Labour bunkhouses and dormitories" },
            { size: "20x40 ft (800 sq ft)", use: "Large offices and storage units" },
          ].map((item) => (
            <div key={item.size} className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-foreground text-sm">{item.size}</p>
                <p className="text-sm text-muted-foreground">{item.use}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground italic">
          Assembly relies on bolted joints rather than on-site welding. Most installations require only simple concrete plinths or PCC blocks as foundation, which keeps on-site work short.
        </p>
      </section>

      {/* Key Benefits */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-8">
          Key Benefits of Prefab Porta Cabins
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: Zap, title: "Rapid Deployment", desc: "Far less time on site than RCC buildings" },
            { icon: Shield, title: "Cost Effectiveness", desc: "Less civil work and less waste than conventional construction" },
            { icon: RotateCcw, title: "Relocatable Design", desc: "The bolted construction enables disassembly and reassembly at new locations" },
            { icon: Thermometer, title: "Energy Efficiency", desc: "PUF insulation cuts heat gain, so the AC works less in extreme heat" },
            { icon: Settings, title: "Weather Resistance", desc: "Anti-corrosion coatings and proper drainage handle monsoons" },
            { icon: Leaf, title: "Eco Friendly Construction", desc: "Recyclable steel, minimal construction debris, solar panel compatibility" },
          ].map((feature) => (
            <div key={feature.title} className="bg-card rounded-xl p-6 shadow-card border border-border">
              <feature.icon className="h-8 w-8 text-accent mb-4" />
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Applications */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Applications of Prefab Porta Cabins
        </h2>
        <p className="text-muted-foreground mb-6">
          The same structural system adapts to diverse applications through different interior layouts:
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              icon: HardHat,
              title: "Construction & Infrastructure",
              items: ["Metro rail project offices in Delhi and Mumbai", "Labour colonies for NHAI highway projects", "Material storage units on remote sites"],
            },
            {
              icon: Building2,
              title: "Education & Healthcare",
              items: ["Temporary classrooms in remote villages lacking school buildings", "Mobile clinic cabins with integrated plumbing for rural areas"],
            },
            {
              icon: Home,
              title: "Hospitality & Residential",
              items: ["Farm stay cottages in Himachal Pradesh (320–800 sq ft modules)", "Resort accommodations requiring quick installation", "Portable farm houses for weekend retreats"],
            },
            {
              icon: Box,
              title: "Industrial & Commercial",
              items: ["Factory offices and quality control rooms", "Toll plaza guard cabins across national highways", "Retail kiosks and exhibition structures"],
            },
          ].map((category) => (
            <div key={category.title} className="bg-card rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3 mb-4">
                <category.icon className="h-6 w-6 text-accent" />
                <h3 className="font-semibold text-foreground">{category.title}</h3>
              </div>
              <ul className="space-y-2">
                {category.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4 italic">
          These modular structures serve temporary accommodation needs lasting 6 months or semi-permanent installations.
        </p>
      </section>

      {/* Types of Prefab Porta Cabins */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Types of Prefab Porta Cabins
        </h2>
        <p className="text-muted-foreground mb-6">
          Porta cabins come in specialized functional types. Below are the most in-demand models across India, each adaptable as single-storey or G+1 configurations with proper structural design.
        </p>

        <div className="space-y-8">
          {/* Site Office */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Site Office Porta Cabins</h3>
            <p className="text-muted-foreground mb-4">
              Site office cabins serve as project management hubs on construction and industrial sites. Common sizes include 10x20 ft and 12x30 ft units, with larger offices created by joining multiple modules.
            </p>
            <h4 className="font-semibold text-foreground mb-2">Typical Features:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Manager cabin and open workstation area", "Provision for AC, electrical points, and data cabling", "Vinyl flooring and wall panelling for professional appearance", "LED lighting and modular furniture options", "Windows positioned for natural light and ventilation"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3 italic">
              These offices suit project managers, engineering teams, and client meetings throughout project duration.
            </p>
          </div>

          {/* Labour Accommodation */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Labour Accommodation & Bunkhouse Cabins</h3>
            <p className="text-muted-foreground mb-4">
              Bunkhouse porta cabins house 6–40 workers per unit depending on size and bunk configuration. A standard 12x40 ft bunkhouse with triple-tier bunks accommodates 24–30 persons.
            </p>
            <p className="text-muted-foreground">
              G+1 labour colonies combine multiple cabins with central corridors, shared toilet-bathroom blocks, and mess areas. Key features include durable flooring, adequate ventilation, safety exits, and easy-clean surfaces prioritizing hygiene for EPC contractors and corporate clients.
            </p>
          </div>

          {/* Security Cabins */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Security Cabins & Guard Rooms</h3>
            <p className="text-muted-foreground mb-4">
              Compact guard cabins (4x4 ft, 6x6 ft, or 8x6 ft) provide shelter at factory gates, residential societies, parking lots, and toll plazas. Design elements include:
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["360-degree window placement for visibility", "Small counter for documentation", "Provision for fan, light, and storage", "Simple foundation allowing quick installation and relocation"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3 italic">
              These cabins suit warehouses, schools, commercial complexes, and any location requiring manned security points.
            </p>
          </div>

          {/* Prefab Toilet */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Prefab Toilet & Sanitation Cabins</h3>
            <p className="text-muted-foreground mb-4">
              Portable toilets address sanitation needs at construction sites, industrial facilities, and events. Options include single WC units, multi-cabin blocks with separate sections for men and women, and combined toilet-shower units.
            </p>
            <p className="text-muted-foreground">
              Standard features cover water tank provisions, plumbing connections, ventilation, and easy-to-clean finishes. These sustainable solutions ensure compliance with sanitation norms for road projects, fairs, and factory expansions.
            </p>
          </div>

          {/* Prefab Homes */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Prefab Homes, Cottages & Farmhouse Cabins</h3>
            <p className="text-muted-foreground mb-4">
              Porta cabins configured as prefab homes appeal to farm owners, homestay operators, and resort developers seeking fast installation without heavy civil work.
            </p>
            <h4 className="font-semibold text-foreground mb-2">Size Examples:</h4>
            <ul className="space-y-2 text-sm text-muted-foreground mb-3">
              {["320 sq ft single-room cottage", "500–600 sq ft 1 BHK module", "700–800 sq ft 2 BHK weekend home"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">
              Interiors include bedrooms, living areas, kitchenettes, attached bathrooms, UPVC windows, and insulation suited for hill or coastal climates — delivering modern living without months of construction.
            </p>
          </div>

          {/* Storage */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-xl font-semibold text-foreground mb-3">Storage, Warehouse & Container-Type Porta Cabins</h3>
            <p className="text-muted-foreground mb-4">
              Steel container-style cabins provide secure storage rooms for tools, materials, and equipment. Unlike shipping containers, these prefab storage units include ventilation, optional insulation, and shelving.
            </p>
            <p className="text-muted-foreground">
              Common sizes (20 ft and 40 ft units) serve material stores and temporary mini-warehouses. Security features include heavy-duty doors, robust locking systems, and corrosion protection for site conditions.
            </p>
          </div>
        </div>
      </section>

      {/* The shared preset (corrugated 1.2 mm MS sheet walls, sloped roof, glass-wool insulation,
          cement-board floor, fully furnished) is NOT the cabin sold here at the fixed price. Its
          illustration shows flat white wall panels and a flat roof, and its panels, floor and
          fittings are confirmed in the written quotation (owner, 2026-12-04). So the intro marks
          the table as a reference build. The table is kept. Whether it stays on this page is the
          owner's decision. */}
      <TechnicalSpecsPreset description="For reference: our premium fitted-out build preset. It is not the specification of the 20 × 20 ft cabin sold at the price on this page. That cabin's wall panels, flooring, doors, interior finishes and electrics are confirmed in your written quotation." />


      {/* Sizes & Layout Ideas */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Prefab Porta Cabin Sizes & Layout Ideas
        </h2>
        <p className="text-muted-foreground mb-6">
          The cabin sold on this page at the fixed price is 20 × 20 ft (400 sq ft): two 20 × 10 ft modules joined to form one cabin. The footprints below are made to order and quoted separately:
        </p>
        <div className="overflow-x-auto mb-4">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-accent/10">
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Size</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Area</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Typical Use</th>
              </tr>
            </thead>
            <tbody>
              {sizeRows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : ""}>
                  <td className="px-4 py-3 font-medium text-foreground border border-border">{row[0]}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row[1]}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground italic">
          Multiple cabins can be joined side-by-side or stacked for larger complexes. Proper window and corridor placement ensures ventilation and natural light — critical for Indian climate functionality.
        </p>
      </section>

      {/* Price & what changes it */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Price of This Prefab Porta Cabin
        </h2>
        <p className="text-muted-foreground mb-6">
          This 20 × 20 ft (400 sq ft) cabin, two 20 × 10 ft modules joined to form one cabin, is sold at the single price shown at the top of this page, inclusive of 18% GST. Transport is calculated at checkout from your delivery pincode, and optional installation is a separate fixed line — both are shown before you pay.
        </p>

        <h3 className="font-semibold text-foreground mb-3">Options that change the specification (and are quoted separately):</h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground">
          {["Thicker insulation panels", "Branded UPVC windows and doors", "Modular furniture and electrical fittings", "Attached toilets and AC provisions", "Staircases for G+1 structures"].map((item) => (
            <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground mt-4 italic">
          Anything outside the standard build above is a made-to-order cabin. Send us the brief and we will quote it — the listed unit itself stays at the price shown.
        </p>
      </section>

      {/* Process */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          How the Prefab Porta Cabin Process Works
        </h2>
        <p className="text-muted-foreground mb-6">
          The entire process from enquiry to handover follows a streamlined workflow designed for efficiency.
        </p>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-lg font-semibold text-foreground mb-3">1. Site Assessment & Preparation</h3>
            <p className="text-muted-foreground mb-3">Before delivery, a quick site evaluation covers:</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Access for trucks and crane reach", "Ground level and drainage conditions", "Available electrical and water connections", "Foundation requirements (typically compacted ground with PCC blocks or simple plinth)"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3 italic">
              For semi-permanent installations, check local regulations regarding modular structures.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-lg font-semibold text-foreground mb-3">2. Design, Customisation & Approvals</h3>
            <p className="text-muted-foreground mb-3">
              Clients select cabin type, size, and interior layout based on application and budget. Manufacturers prepare 2D layouts (optionally 3D views) to finalize:
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Partition positions and door/window placement", "Toilet locations and furniture arrangement", "Exterior paint colours and logo branding", "Specialized fittings (acoustic panels, extra windows)"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3 italic">
              Once drawings receive approval, manufacturing slots and delivery timelines are confirmed.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-display text-lg font-semibold text-foreground mb-3">3. Manufacturing, Delivery & Installation</h3>
            <p className="text-muted-foreground mb-3">
              Factory fabrication involves cutting, welding, panel preparation, painting, and pre-fitting doors, windows, and electrical conduits. Quality control checks occur before dispatch.
            </p>
            <p className="text-muted-foreground mb-3">
              Cabins ship as fully built units or knock-down components depending on road access. On-site activities include:
            </p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Unloading with crane or hydra", "Positioning on prepared foundation", "Bolting sections together", "Utility connections and final checks"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground mt-3 italic">
              Standard cabins arrive factory-finished, so installation causes minimal disruption to ongoing site work.
            </p>
          </div>
        </div>
      </section>

      {/* Quality & Safety */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Quality, Safety & Performance Considerations
        </h2>
        <p className="text-muted-foreground mb-6">Professional prefab porta cabins meet rigorous standards:</p>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { title: "Structural Safety", desc: "Design for wind loads, proper anchoring, safe stairs and railings for G+1" },
            { title: "Fire Safety", desc: "Fire-rated panels, safe electrical layouts, appropriate insulation materials" },
            { title: "Thermal Performance", desc: "Insulation achieving R-values comparable to brick walls" },
            { title: "Acoustic Comfort", desc: "Rockwool variants offering up to 40dB noise reduction" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <ClipboardCheck className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">{item.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4 italic">
          Premium materials and factory quality control distinguish professional solutions from makeshift structures.
        </p>
      </section>

      {/* Maintenance & Lifespan */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Maintenance & Lifespan of Porta Cabins
        </h2>
        <p className="text-muted-foreground mb-6">
          Routine maintenance includes:
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            "Checking sealants at joints and windows annually",
            "Repainting exposed steel every 2–5 years",
            "Inspecting roof joints, gutters, and drainage",
            "Servicing electrical and plumbing systems",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
              <Wrench className="h-4 w-4 text-accent shrink-0 mt-1" />
              <span className="text-sm text-muted-foreground">{item}</span>
            </div>
          ))}
        </div>
        <p className="text-muted-foreground mt-4">
          Proper siting (avoiding waterlogging) and basic upkeep significantly extend service life. Older cabins can be refurbished with new paint, panel replacement, and interior upgrades rather than scrapping — delivering ongoing cost savings.
        </p>
      </section>

      {/* How to Choose Supplier */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          How to Choose the Right Prefab Porta Cabin Supplier
        </h2>
        <p className="text-muted-foreground mb-6">
          Evaluating leading manufacturers requires attention to several factors:
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { title: "Experience", desc: "Years in the industry and documented projects you can visit" },
            { title: "Capabilities", desc: "In-house design and fabrication versus outsourced work" },
            { title: "Quality Evidence", desc: "Visit existing installations to assess weld quality, panel fitment, and finishes" },
            { title: "Detailed Quotations", desc: "Specifications covering panel thickness, paint system, and inclusions" },
            { title: "Warranty Terms", desc: "Clear coverage for structural elements and finishes" },
            { title: "Deployment Capacity", desc: "Ability to handle large or multi-location projects across India" },
          ].map((item) => (
            <div key={item.title} className="bg-card rounded-lg p-4 border border-border">
              <h4 className="font-semibold text-foreground text-sm mb-1">{item.title}</h4>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4 italic">
          India trust in leading provider credentials comes from verifiable track records and customer satisfaction references.
        </p>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Frequently Asked Questions About Prefab Porta Cabins
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left font-semibold">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}
      <section className="bg-accent/10 rounded-2xl p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground mb-3">
          Get Your Prefab Porta Cabin Project Started
        </h2>
        <p className="text-muted-foreground mb-4 max-w-3xl mx-auto">
          Prefab porta cabins deliver what modern architecture and construction projects demand: rapid deployment, relocatable flexibility, significant cost effectiveness, and professional quality. From compact guard cabins to sophisticated G+1 office complexes, these modular structures solve space challenges across industries.
        </p>
        <p className="text-muted-foreground mb-6 max-w-3xl mx-auto">
          Ready to order? Buy the standard build online with secure payment. For a custom size or made-to-order specification, call us with your purpose, approximate size, location access, and timeline, and our team will help you configure the right cabin.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <div className="flex justify-center">
            <BuyNowCTA productId="23" />
          </div>
          <a href="tel:+919731897976" className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 font-semibold text-foreground hover:bg-muted transition-colors">
            <Phone className="h-4 w-4 mr-2" />
            Call Us Now
          </a>
        </div>
      </section>
    </div>
  );
}
