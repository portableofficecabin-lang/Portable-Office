import { Check, Zap, Shield, Settings, Thermometer, RotateCcw, Users, Building2, HardHat, Leaf, ClipboardCheck, Phone } from "lucide-react";
import { BuyNowCTA } from "@/components/products/BuyNowCTA";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { OptimizedImage } from "@/components/OptimizedImage";
import labourHutments2 from "@/assets/products/labour-hutments-staff-accommodation-2.webp";
import labourHutments3 from "@/assets/products/labour-hutments-staff-accommodation-3.webp";

export function LabourHutmentsStaffAccommodationContent() {
  // No "cost per bed" row: this page sells one unit at one fixed, GST-inclusive price, and a
  // per-bed range beside it would contradict the cart, the JSON-LD offer and the feed.
  const comparisonRows = [
    ["Installation time", "Far shorter — set out in your written quotation", "4–6 months"],
    ["Foundation needs", "Simple plinth", "Full RCC footings"],
    ["Reusability", "3–5 sites", "Fixed location"],
    ["Monsoon delays", "Minimal", "Significant"],
  ];

  const layoutRows = [
    ["50 beds", "0.25 acre", "Basic dorms"],
    ["100 beds", "0.4 acre", "G+1 with canteen"],
    ["250 beds", "0.6 acre", "Zoned with recreation"],
    ["500 beds", "1+ acre", "G+2 with STP"],
  ];


  const productComparison = [
    { product: "Labour Hutments", use: "Worker dormitories", diff: "Bunk-optimised, hygiene-focused" },
    { product: "Container Offices", use: "Site administration", diff: "Partition-heavy, furniture-ready" },
    { product: "Portable Toilets", use: "Sanitation", diff: "Standalone FRP units" },
    { product: "PEB Warehouses", use: "Material storage", diff: "Large-span, open layouts" },
  ];

  const faqs = [
    { q: "How quickly can a 100-bed labour colony be installed?", a: "For a 100-bed G+1 modular labour hutment colony, your written quotation sets out factory preparation and site installation, which starts once civil work is ready. Work progresses parallel to main site mobilisation, saving valuable project time." },
    { q: "What does the labour hutment unit on this page cost?", a: "It is sold at the single price shown at the top of this page, inclusive of 18% GST, with transport and optional installation calculated at checkout from your delivery pincode. Full colony packages are sized to the brief — configuration, panel thickness, and amenities all change the build — so those are quoted separately. Either way, it carries the added benefit of reusability across 3–5 project sites." },
    { q: "Can labour hutments be relocated to another project site?", a: "Yes. Bolt-together assembly allows easy dismantling for transport and reinstallation at subsequent sites, making them highly cost-effective over multiple project cycles." },
    // 2026-12-15 (owner): was "What compliance standards do your labour hutments meet?", answered with
    // BOCW Act / NBC 2016 compliance and test certificates that no record supports. Replaced with the
    // product's own documented specification (products.ts id 22 specifications).
    { q: "What are your labour hutments built from?", a: "A modular steel frame with 3–5mm sections, clad in 40–60mm PUF/EPS insulated sandwich panels (0.4–0.5mm PPGI), for an ambient range of -5°C to 50°C. They are built as G, G+1 and G+2 dormitory and staff blocks, for 8–24 persons per module in a bunk bed layout." },
    // 2026-12-15: "designed for Zone V earthquake compliance" removed. No record supports it; the
    // page's other Zone V lines are removed in the #107 claims PR.
    { q: "Do you offer multi-storey labour accommodation?", a: "Yes, we offer G+1 and G+2 configurations that maximise space on land-scarce urban sites. Multi-storey units use heavy-duty steel framing." },
    { q: "What is the design life of prefab labour hutments?", a: "Design life depends on specification and maintenance. The steel keeps a salvage value at end of life, panels can be individually replaced without full disassembly, and repainting is recommended every 3–5 years." },
    { q: "Can you supply integrated colony packages with canteen and toilets?", a: "Absolutely. We supply complete colony packages including dormitory blocks, staff quarters, prefab canteens (50–200 pax), first-aid centres, portable toilets, and security cabins — all from one location for uniform quality." },
    /* #107 Q7, owner 2026-12-16: "check it from saman website". No supplier data sheet of ours gives
       these figures, so they follow SAMAN's published PUF panel specification
       (samanportable.com/product/puf-panel, read 16 Dec 2026: "PUF (PUR), 40 ± 2 kg/m³ density",
       "0.022–0.024 W/m·K"; thicknesses 30–200 mm, so 80 mm is a standard size). Was "density
       32–40 kg/m³" and "0.022–0.028 W/mK". The figures describe a PUF core, not EPS. */
    { q: "What insulation options are available for extreme climates?", a: "Panel thickness ranges from 40–80mm based on climate zone. A PUF core of 40 ± 2 kg/m³ has a thermal conductivity of 0.022–0.024 W/m·K, keeping interiors comfortable from -5°C to 50°C ambient temperatures." },
  ];

  return (
    <div className="space-y-16">
      {/* Introduction */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Prefabricated Labour Hutments & Staff Accommodation by Portable Office Cabin
        </h2>
        <p className="text-muted-foreground text-lg leading-relaxed mb-4">
          India's infrastructure push — driven by Bharatmala, Sagarmala, and metro expansions — demands housing for millions of migrant workers. Prefabricated labour hutments and staff accommodation offer modular, factory-built housing solutions designed for rapid deployment at construction sites, industrial plants, and infrastructure development projects. These structures address a critical gap: without proper facilities, construction companies face higher workforce attrition.
        </p>
        <p className="text-muted-foreground leading-relaxed">
          Portable Office Cabin is a manufacturer and supplier of prefabricated labour colonies, portable cabins, and modular staff housing solutions across India. Our systems use insulated sandwich panels, steel frames, PEB structures, container conversions, and plug-and-play MEP fittings. This guide helps buyers compare options, understand technical features, and plan complete labour and staff colony layouts for metro rail projects, highway packages, refineries, mining sites, and large real-estate townships.
        </p>
      </section>

      {/* Image Gallery */}
      <section className="grid md:grid-cols-2 gap-6">
        <OptimizedImage
          src={labourHutments2}
          alt="G+2 prefabricated labour hutments with external staircase at construction site by Portable Office Cabin"
          className="rounded-xl w-full h-auto"
        />
        <OptimizedImage
          src={labourHutments3}
          alt="Construction workers walking past numbered portable labour accommodation units at industrial project site"
          className="rounded-xl w-full h-auto"
        />
      </section>

      {/* Why Choose Prefab over Traditional */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Why Choose Prefabricated Labour Hutments over Traditional Construction?
        </h2>
        <p className="text-muted-foreground mb-6">
          Prefabricated labor hutments deliver measurable advantages over traditional construction methods:
        </p>
        <div className="overflow-x-auto mb-8">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-accent/10">
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Factor</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Prefab Hutments</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Traditional RCC/Brick</th>
              </tr>
            </thead>
            <tbody>
              {comparisonRows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : ""}>
                  <td className="px-4 py-3 font-medium text-foreground border border-border">{row[0]}</td>
                  <td className="px-4 py-3 text-accent font-semibold border border-border">{row[1]}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="font-display text-lg font-semibold text-foreground mb-4">Key Advantages</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { title: "Rapid Deployment", desc: "A G+1 labour colony for 100–300 workers needs far less time on site than RCC structures" },
            { title: "Cost Effective Solution", desc: "Savings from minimal foundations, no curing time, and reusability across multiple sites" },
            { title: "Easy Relocation", desc: "Dismantling via bolted joints lets the units move to subsequent project sites" },
            { title: "Reduced Dependency", desc: "Minimal reliance on local material supply and skilled masons — crucial for remote work sites" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">{item.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Key Features */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-8">
          Key Features of Portable Office Cabin Labour & Staff Accommodation
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: Shield,
              title: "Structural System",
              desc: "Heavy-duty modular steel framing (3–5mm sections). 40–60mm PUF/EPS insulated panels providing thermal insulation from -5°C to 50°C. GI/PPGI roofing with weather resistant specifications.",
            },
            {
              icon: Settings,
              title: "Interior Finishes",
              desc: "Vinyl/cement board flooring (anti-slip, 2–3mm thick). Washable emulsion walls for minimal maintenance. LED batten lights, ceiling fans, MCB-protected distribution boards.",
            },
            {
              icon: Zap,
              title: "Safety & Comfort",
              desc: "Fire-retardant panel options. Concealed FRLS wiring in PVC conduits. Cross-ventilation with MS grill windows and mosquito nets. Provisions for air coolers or split ACs in staff blocks.",
            },
          ].map((feature) => (
            <div key={feature.title} className="bg-card rounded-xl p-6 shadow-card border border-border">
              <feature.icon className="h-8 w-8 text-accent mb-4" />
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Types of Accommodation */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Types of Prefabricated Labour & Staff Accommodation Solutions
        </h2>
        <p className="text-muted-foreground mb-6">
          Portable Office Cabin offers flexible design options covering both workers and staff housing needs:
        </p>
        <div className="space-y-4">
          {[
            { icon: Users, title: "Standard Labour Hutments", desc: "Dormitory-style blocks with bunk beds for 8–24 persons per module, shared toilets, common wash areas" },
            { icon: Building2, title: "Staff Accommodation", desc: "1BHK and 2BHK prefab structures for engineers and supervisors with attached toilets and kitchenettes" },
            { icon: HardHat, title: "Container-Based Units", desc: "20ft and 40ft container cabins for quick installation and weather protection" },
            { icon: Building2, title: "Multi-Storey Hutments", desc: "G+1 and G+2 solutions maximising space availability on land-scarce urban sites" },
            { icon: Settings, title: "Support Buildings", desc: "Prefab canteens (50–200 pax), first-aid centres, portable toilets, security cabins" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-4 p-5 bg-card rounded-xl border border-border">
              <item.icon className="h-6 w-6 text-accent shrink-0 mt-1" />
              <div>
                <h3 className="font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4 italic">
          All modules interconnect via covered walkways for monsoon-proof circulation, optimising land at 4–6 sqm/person including amenities.
        </p>
      </section>

      {/* Comfort, Safety & Hygiene */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Comfort, Safety & Hygiene Standards
        </h2>
        <p className="text-muted-foreground mb-6">
          Our prefabricated workers accommodation exceeds minimum standards to retain workers and reduce attrition:
        </p>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-semibold text-foreground mb-3">Sleeping Arrangements</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Ergonomic triple bunks (1.8m height, 0.6×2m mattresses)</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />0.9m wide aisle spacing between bunks</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Individual storage provisions and adequate natural light</li>
            </ul>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-semibold text-foreground mb-3">Sanitation Facilities</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Segregated male/female toilets</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Exhaust fans (50 CFM/toilet) preventing odour buildup</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Connection provisions for septic tanks or STPs</li>
            </ul>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-semibold text-foreground mb-3">Worker Safety</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Non-slip chequered plate flooring</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Glow-in-the-dark emergency signage</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Fire extinguishers and smoke detectors</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Design & Layout Planning */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Design, Customization & Layout Planning
        </h2>
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-foreground mb-3">Need Assessment Covers</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Bed count and staff/worker ratio (typically 80:20)", "Project duration (6–36 months)", "Climate zone and statutory requirements"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3">Layout Planning Includes</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Zoning for labour quarters, staff blocks, kitchens, dining, recreation", "Proper circulation and emergency egress", "Adequate design for phased occupancy"].map((item) => (
                <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
          </div>
        </div>

        <h3 className="font-semibold text-foreground mb-3">Customization Options</h3>
        <ul className="grid sm:grid-cols-2 gap-2 text-sm text-muted-foreground mb-8">
          {["Panel thickness (40–80mm based on climate)", "Window sizes, floor finishes, furniture packages", "Vertical expansion provisions (G to G+1/G+2)", "Corporate branding and colour schemes"].map((item) => (
            <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
          ))}
        </ul>

        <h3 className="font-semibold text-foreground mb-3">Typical Colony Layouts</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-accent/10">
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Colony Size</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Land Required</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Configuration</th>
              </tr>
            </thead>
            <tbody>
              {layoutRows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : ""}>
                  <td className="px-4 py-3 text-foreground border border-border">{row[0]}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row[1]}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Materials & Technical Specs */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Materials & Technical Specifications
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          {[
            /* "IS 2062 grade (Fy 250 MPa)" replaced 2026-12-04 by the record's own frame row: no mill
               certificate supports the grade (docs/claims/sitewide-claims-2026-11-26.md, E10). */
            { title: "Structural Steel", specs: ["Modular steel frame, 3–5mm sections", "Epoxy primer (80 microns) + PU topcoat (50 microns) for sturdy construction"] },
            /* PUF figures per SAMAN's published panel spec (#107 Q7; see the FAQ note above). */
            { title: "Wall Panels", specs: ["40–60mm EPS/PUF core (PUF core density 40 ± 2 kg/m³)", "PUF core thermal conductivity 0.022–0.024 W/m·K", "0.4–0.5mm pre-painted GI sheets"] },
            { title: "Electrical", specs: ["Concealed 2.5 sqmm copper wiring", "ISI-marked switches, 6A MCBs", "20 lux minimum lighting levels"] },
            { title: "Plumbing", specs: ["CPVC/uPVC piping", "Standard sanitary fittings (Jaquar/equivalent)", "Hot water line readiness available"] },
          ].map((group) => (
            <div key={group.title} className="bg-card rounded-xl p-6 border border-border">
              <h3 className="font-semibold text-foreground mb-3">{group.title}</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {group.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{spec}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Installation & Timeline */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Speed of Delivery, Installation Process & Project Timelines
        </h2>
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-semibold text-foreground mb-3">Factory Fabrication</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />CNC panel cutting</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Frame welding and pre-finishing</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Door-window fitting with electrical cutouts</li>
            </ul>
          </div>
          <div className="bg-card rounded-xl p-6 border border-border">
            <h3 className="font-semibold text-foreground mb-3">Site Installation</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Crane-lift module placement</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />Bolt/weld connections</li>
              <li className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />MEP final connections</li>
            </ul>
          </div>
        </div>
        <div className="bg-accent/10 rounded-xl p-6">
          <p className="text-foreground font-semibold mb-1">Sample Timeline</p>
          <p className="text-muted-foreground text-sm">
            For a 100-bed G+1 modular labour hutment colony, your written quotation sets out factory preparation and site installation, which starts once civil work is ready. Work progresses parallel to main site mobilisation, saving valuable time.
          </p>
        </div>
      </section>

      {/* Durability & Lifecycle */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Durability, Maintenance & Lifecycle Costs
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { label: "Reuse Potential", value: "3–5 project cycles, with steel salvage value at end of life" },
            { label: "Repainting", value: "Every 3–5 years (coastal/industrial areas)" },
            { label: "Panel Replacement", value: "Individual sections replaceable without full disassembly" },
            { label: "Warranty", value: "As per our published warranty policy (structural cover by material)" },
            { label: "AMC", value: "Annual maintenance contracts available for large colonies" },
          ].map((item) => (
            <div key={item.label} className="bg-card rounded-lg p-4 border border-border">
              <p className="font-semibold text-foreground text-sm">{item.label}</p>
              <p className="text-muted-foreground text-sm mt-1">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sustainability */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Sustainability & Energy Efficiency
        </h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            { icon: Leaf, title: "Energy Reduction", desc: "Insulated panels cut cooling loads" },
            { icon: Zap, title: "Solar Integration", desc: "Rooftop PV provisions (1kW/100 beds)" },
            { icon: Thermometer, title: "Water Management", desc: "Low-flow fixtures (4–6L flush), rainwater harvesting options" },
            { icon: RotateCcw, title: "Material Efficiency", desc: "Less waste than conventional construction; recyclable steel" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
              <item.icon className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-foreground">{item.title}</h4>
                <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Applications */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Typical Applications & Industry Segments Served
        </h2>
        <ul className="grid sm:grid-cols-2 gap-3">
          {[
            "Highway and expressway packages (NH, Bharatmala)",
            "Metro rail corridors and airports",
            "Power plants, refineries, oil & gas installations",
            "Steel and cement plants",
            "Mining operations",
            "Smart city and irrigation projects",
            "Educational campus expansions",
            "Large warehousing and logistics parks",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Comparison with Other Products */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Comparison with Other Prefab Options
        </h2>
        <div className="overflow-x-auto mb-4">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-accent/10">
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Product</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Primary Use</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground border border-border">Key Difference</th>
              </tr>
            </thead>
            <tbody>
              {productComparison.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : ""}>
                  <td className="px-4 py-3 font-medium text-foreground border border-border">{row.product}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row.use}</td>
                  <td className="px-4 py-3 text-muted-foreground border border-border">{row.diff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground italic">
          Benefits of sourcing from one location: uniform quality, faster coordination, consistent aesthetics. Consider integrated site packages combining all elements.
        </p>
      </section>

      {/* Specification & QA */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Specification & Quality Assurance
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-foreground mb-3">Specification</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {/* Was "Standards Compliance": "IS 456/800/875 structural standards" (removed 2026-12-04)
                  and "BOCW Act requirements for worker housing", "NBC 2016 fire safety and egress norms",
                  "Client-specific HSE requirements" (removed 2026-12-15, owner). No record supports a
                  compliance claim (docs/claims/sitewide-claims-2026-11-26.md, E10). These rows are the
                  product's documented specification, word for word (products.ts id 22). */}
              {["Structure: Modular steel frame, 3–5mm sections", "Panels: 40–60mm PUF/EPS insulated sandwich panels (0.4–0.5mm PPGI)", "Configurations: G, G+1, G+2 dormitory and staff blocks", "Capacity: 8–24 persons per module (bunk bed layout)"].map((item) => (
                <li key={item} className="flex items-start gap-2"><ClipboardCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3">Quality Assurance Includes</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {["Raw material inspection and UT testing for welds", "Factory-stage QA with panel fire/load certifications", "Site-stage QC during erection", "Complete documentation: drawings, test certificates, O&M manuals"].map((item) => (
                <li key={item} className="flex items-start gap-2"><ClipboardCheck className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How to Order */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          How to Specify & Order Prefabricated Labour Hutments
        </h2>
        <p className="text-muted-foreground mb-4">
          To receive an expertly designed, customizable quotation, provide:
        </p>
        <ul className="space-y-2 text-sm text-muted-foreground mb-6">
          {[
            "Required bed count and bunk configuration (single/double/triple)",
            "Number of floors needed (G, G+1, G+2)",
            "Project duration and expected occupancy date",
            "Site location, climate zone, land availability",
            "Panel thickness preference and MEP load requirements",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2"><Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />{item}</li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground italic">
          Early engagement with our engineering team optimises layouts to reduce costs. Include future expansion or relocation needs in initial discussions to maximise asset utilisation.
        </p>
      </section>

      {/* Why Work With Us */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Why Work with Portable Office Cabin
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            "In-house design, manufacturing & installation",
            "A written quotation for every order",
            "Track record in labour colonies, container offices, PEB structures",
            "Commitment to quality, worker well-being & sustainable construction",
          ].map((item) => (
            <div key={item} className="flex items-start gap-2 p-3 bg-muted/50 rounded-lg">
              <Check className="h-4 w-4 text-accent shrink-0 mt-1" />
              <span className="text-sm text-muted-foreground">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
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
          Ready to Order Your Labour Hutments?
        </h2>
        <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
          Buy the labour hutment unit on this page online with secure payment — transport and optional installation are calculated at checkout from your delivery pincode. For complete colony packages, share your project location, required bed count, and preferred timeline, and our engineering team provides preliminary layout suggestions once it has your inputs.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <BuyNowCTA productId="22" />
          <a href="tel:+919731897976" className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 font-semibold text-foreground hover:bg-muted transition-colors">
            <Phone className="h-4 w-4 mr-2" />
            Call Us Now
          </a>
        </div>
      </section>
    </div>
  );
}
