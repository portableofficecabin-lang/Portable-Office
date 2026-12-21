import Link from "next/link";
import { Building2, Users, Shield, Wrench, Clock, IndianRupee, Truck, Thermometer, Droplets, Zap, Leaf, HardHat, Phone, MessageCircle, CheckCircle2, Home, LayoutGrid, Layers } from "lucide-react";
import { COMPANY } from "@/lib/company";
import { OptimizedImage } from "@/components/OptimizedImage";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { BuyNowCTA } from "@/components/products/BuyNowCTA";
import { FloorArea } from "@/components/products/LabourColony120x24G2Content";
import { getCommerce, isPurchasable } from "@/data/productCommerce";
import { getProductById, getProductDetailPath } from "@/data/products";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import labourColonyAerial from "@/assets/products/labour-colony-aerial.png";
import labourColonyCamp from "@/assets/products/labour-colony-camp.webp";
import labourColonyG1 from "@/assets/products/labour-colony-g1.webp";
import labourColonyModular from "@/assets/products/labour-colony-modular.webp";
import labourColonySite from "@/assets/products/labour-colony-site.webp";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

const LABOUR_COLONY_ID = "40";
// Single source of truth for the customer price — same figure the buy box shows.
const listedPrice = formatINR(sellPrice(getCommerce(LABOUR_COLONY_ID)!.basePrice));

/**
 * "Labour Colony Sizes" (owner, 2026-12-16, with the 120 × 24 ft G+2 listing copy): the 80 × 24 ft G+2
 * configuration this page sells, and the 120 × 24 ft G+2 block, which has its own enquiry-only listing
 * (id 51). No row shows a price: this page's one ₹ figure stays the 80 ft block's fixed price above, and
 * the 120 ft row points to its listing "for pricing" (no second ₹ figure on a Merchant-fed page). The
 * 120 ft wording is the owner's, word for word ("proposed" kept, owner 2026-12-16).
 */
const LARGE_BLOCK = getProductById("51");
const sizeRows = [
  {
    id: "80x24-g2",
    size: "80 × 24 ft, G+2",
    floorArea: "1,920 sq ft per floor · 5,760 sq ft total",
    purpose: isPurchasable(LABOUR_COLONY_ID)
      ? "The configuration listed on this page, available to buy online."
      : "The configuration listed on this page.",
    listing: undefined,
  },
  {
    id: "120x24-g2",
    size: "120 × 24 ft, G+2",
    floorArea: "2,880 sq ft per floor · 8,640 sq ft total",
    purpose:
      "Our largest proposed three-storey Labour Colony block, designed for projects that need to house a large workforce on a compact footprint.",
    listing: LARGE_BLOCK ? { href: getProductDetailPath(LARGE_BLOCK), text: "View the dedicated listing for pricing." } : undefined,
  },
] as const;

const materialRows = [
  ["Economy EPS Panel", "Budget-friendly", "Short-term projects (3–5 years)"],
  ["Standard PUF Panel", "Mid-range", "Metro, highway, industrial sites"],
  ["Premium PEB Systems", "Premium", "Long-life installations"],
];

const highlights = [
  { icon: Clock, title: "Quick Installation", desc: "Factory-built units mean far less time on site than conventional construction" },
  { icon: IndianRupee, title: "Cost Effective", desc: "Savings versus RCC from recyclable steel structures and relocatable modules" },
  { icon: Users, title: "Scalable Capacity", desc: "From 50-bed single-storey to 500+ bed G+2 configurations with modular expansion" },
  // Was "Compliance Ready": "Designs aligned with BIS standards, NBC 2016, BOCW Act, and client EHS/ESG audits".
  // Removed 2026-12-18 (owner): no record supports the compliance claim (docs/claims/sitewide-claims-2026-11-26.md).
  { icon: Shield, title: "Documented Specification", desc: "Every configuration comes with a written specification your site safety team can check against its own requirements" },
  { icon: Truck, title: "Pan-India Delivery", desc: "Turnkey installation across 20+ states — Mumbai, Ahmedabad, Hyderabad, Kanpur, and remote sites" },
  { icon: Leaf, title: "Sustainable Build", desc: "Recyclable steel, factory-controlled fabrication, reduced construction waste, and solar-ready rooftops" },
];

const applications = [
  "Metro rail and highway construction packages",
  "Refinery and petrochemical plant expansions",
  "Power plants, steel mills, and cement factories",
  "Large residential townships and industrial parks",
  "Remote mining operations and solar parks",
  "Government infrastructure and PSU tenders",
];

const faqs = [
  { q: "What is a labour colony?", a: "A labour colony is a structured worker accommodation facility deployed near project sites, factories, and infrastructure works. It includes dormitories, kitchens, toilets, dining halls, and recreation spaces designed for large workforces." },
  { q: "How quickly can a prefab labour colony be installed?", a: "Installation time depends on the number of workers housed, site preparation and layout complexity; your written quotation sets out the programme for your camp." },
  { q: "What materials are used for labour colony construction?", a: "We use mild steel structural frames with PUF/EPS sandwich panels, PPGI sheets, or Aerocon panels for walls and roofs. All materials are corrosion-resistant with anti-rust coatings for coastal and humid locations." },
  { q: "Can labour colonies be relocated to another project site?", a: "Yes. Prefab labour colonies are designed for disassembly and relocation. Modular panels and steel frames can be transported and reinstalled at new sites, so the materials are reused rather than demolished." },
  { q: "What is the cost of a prefab labour colony?", a: `The listed 80 ft × 24 ft G+2 labour colony configuration has a fixed price of ${listedPrice} including 18% GST and can be purchased online with secure payment. Custom capacities, configurations, insulation, and fit-out levels are priced separately — contact us for a tailored proposal.` },
  // Was "What compliance standards do your labour colonies meet?" answered with a BIS / NBC 2016 / BOCW Act /
  // EHS-ESG compliance claim and a documentation promise. Removed 2026-12-18 (owner): no record supports either.
  { q: "Can your labour colonies meet our site's compliance requirements?", a: "Labour, fire and safety requirements differ by state, site and client, and we do not claim certification against any particular standard. Share your requirements before ordering: the specification on this page, or your written quotation for a custom configuration, states exactly what is built, so your safety team can check it." },
  { q: "Do you provide integrated facilities like kitchens and toilets?", a: "Yes. We deliver complete labour colony ecosystems including dormitories, prefab canteens, portable toilets, kitchens, dining halls, recreation rooms, first-aid cabins, and security cabins." },
  { q: "What is the lifespan of a prefab labour colony?", a: "Service life depends on the panel system, the site and maintenance, including periodic repainting and fastener checks." },
];

export function LabourColonyContent() {
  return (
    <div className="space-y-16">
      {/* Introduction */}
      <section>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-6">
          Labour Colony – Prefabricated Labour Accommodation
        </h2>
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>
              A labour colony is a structured worker accommodation facility deployed near project sites, factories, and infrastructure works. In India's construction industry, housing large workforces efficiently directly impacts project timelines, worker retention, and operational costs.
            </p>
            <p>
              Portable Office Cabin is a manufacturer of prefabricated labour colonies, serving construction firms, industrial plants, and government tenders across Mumbai, Thane, Ahmedabad, Hyderabad, Kanpur, and remote project sites. Our modular structures offer quick installation, cost-effective pricing, relocatability, and hygienic living conditions—advantages traditional brick-and-mortar camps cannot match.
            </p>
          </div>
          <OptimizedImage
            src={resolveImageUrl(labourColonyAerial)}
            alt="Prefabricated labour colony with G+1 modular dormitory blocks at industrial construction site by Portable Office Cabin"
            className="rounded-xl shadow-lg w-full"
          />
        </div>
      </section>

      {/* Image Gallery */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Labour Colony Gallery</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <OptimizedImage src={resolveImageUrl(labourColonyCamp)} alt="Large-scale prefab labour camp with multiple G+1 blocks at highway construction site by Portable Office Cabin" className="rounded-lg shadow-md w-full aspect-square object-cover" />
          <OptimizedImage src={resolveImageUrl(labourColonyG1)} alt="G+1 double-storey labour colony with steel staircase and external corridor at metro rail project by Portable Office Cabin" className="rounded-lg shadow-md w-full aspect-square object-cover" />
          <OptimizedImage src={resolveImageUrl(labourColonyModular)} alt="Modular prefab worker accommodation with blue steel frame and PUF sandwich panels by Portable Office Cabin" className="rounded-lg shadow-md w-full aspect-square object-cover" />
          <OptimizedImage src={resolveImageUrl(labourColonySite)} alt="Active construction site labour colony with overhead water tanks and worker facilities by Portable Office Cabin" className="rounded-lg shadow-md w-full aspect-square object-cover" />
        </div>
      </section>

      {/* Key Highlights */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-8">Why Choose Prefab Labour Colonies?</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {highlights.map((h) => (
            <div key={h.title} className="bg-card rounded-xl p-6 shadow-card border border-border">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4">
                <h.icon className="w-6 h-6 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{h.title}</h3>
              <p className="text-sm text-muted-foreground">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing & Material Guidance */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Labour Colony Pricing & Material Options</h2>
        <p className="text-muted-foreground leading-relaxed mb-6">
          The 80 ft × 24 ft Ground + 2 Floors (G+2) labour colony listed on this page is available for direct online purchase at a fixed price of <span className="font-semibold text-foreground">{listedPrice} including 18% GST</span>. The comparison below shows how material choice positions overall cost and lifespan when planning a custom configuration.
        </p>
        <div className="bg-card rounded-xl shadow-card overflow-hidden border border-border">
          <table className="w-full">
            <thead>
              <tr className="bg-accent/10">
                <th className="px-6 py-4 text-left font-semibold text-foreground">Material Type</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Cost Positioning</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Typical Use</th>
              </tr>
            </thead>
            <tbody>
              {materialRows.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-6 py-4 font-medium text-foreground">{row[0]}</td>
                  <td className="px-6 py-4 text-accent font-semibold">{row[1]}</td>
                  <td className="px-6 py-4 text-muted-foreground">{row[2]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground mt-3">* The listed configuration has a fixed all-inclusive price and can be ordered online. Custom capacities, materials, and fit-out levels are priced separately — contact us for a tailored proposal.</p>
      </section>

      {/* Sizes (owner, 2026-12-16). No price in this table; on phones each row stacks, so nothing scrolls sideways. */}
      <section id="labour-colony-sizes" aria-labelledby="labour-colony-sizes-heading">
        <h2 id="labour-colony-sizes-heading" className="text-2xl font-bold text-foreground mb-6">Labour Colony Sizes</h2>
        <div className="bg-card rounded-xl shadow-card border border-border px-4 sm:px-6">
          <table className="w-full text-left text-sm sm:text-base">
            <caption className="sr-only">Labour Colony sizes: floor area and what each size is for</caption>
            <thead className="hidden sm:table-header-group">
              <tr className="border-b border-border">
                <th scope="col" className="py-3 pr-4 font-semibold text-foreground">Size</th>
                <th scope="col" className="py-3 px-4 font-semibold text-foreground">Floor area</th>
                <th scope="col" className="py-3 pl-4 font-semibold text-foreground">What it is for</th>
              </tr>
            </thead>
            <tbody>
              {sizeRows.map((row) => (
                <tr key={row.id} data-size-row={row.id} className="block border-b border-border/60 py-4 last:border-b-0 sm:table-row sm:py-0">
                  <th scope="row" className="block font-semibold text-foreground sm:table-cell sm:py-4 sm:pr-4 sm:align-top sm:whitespace-nowrap">
                    {row.size}
                  </th>
                  <td className="block mt-1 text-foreground sm:table-cell sm:mt-0 sm:py-4 sm:px-4 sm:align-top">
                    <FloorArea text={row.floorArea} />
                  </td>
                  <td className="block mt-1 text-muted-foreground sm:table-cell sm:mt-0 sm:py-4 sm:pl-4 sm:align-top">
                    {row.purpose}
                    {row.listing && (
                      <>
                        {" "}
                        <Link href={row.listing.href} className="font-medium text-accent hover:underline">
                          {row.listing.text}
                        </Link>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Types of Labour Colonies */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Types of Prefabricated Labour Colonies</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Home className="w-6 h-6 text-accent" />
              <h3 className="font-semibold text-foreground">Basic Single-Storey Hutments</h3>
            </div>
            <p className="text-muted-foreground text-sm">EPS or metal sheet sandwich panels for small construction teams, offering economical shelter with sturdy construction. Ideal for 50–150 workers.</p>
          </div>
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Layers className="w-6 h-6 text-accent" />
              <h3 className="font-semibold text-foreground">G+1 and G+2 PUF Panel Colonies</h3>
            </div>
            <p className="text-muted-foreground text-sm">Dense configurations for land-constrained urban sites—common on metro rail and highway projects. Engineered staircases with external corridors for 300–500 beds.</p>
          </div>
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <LayoutGrid className="w-6 h-6 text-accent" />
              <h3 className="font-semibold text-foreground">Container-Based Units</h3>
            </div>
            <p className="text-muted-foreground text-sm">20 ft or 40 ft containers converted into dormitories for ultra-fast deployment and easy transport between locations. Ideal for remote highway and solar projects.</p>
          </div>
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <div className="flex items-center gap-3 mb-4">
              <Building2 className="w-6 h-6 text-accent" />
              <h3 className="font-semibold text-foreground">Integrated Facilities</h3>
            </div>
            <p className="text-muted-foreground text-sm">Supervisor rooms, prefab canteens, portable toilets, first-aid cabins, recreation rooms, and security cabins—all manufactured off site for quick installation.</p>
          </div>
        </div>
      </section>

      {/* Materials & Technical Specifications */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Materials & Technical Specifications</h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Wrench className="w-5 h-5 text-accent mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">Structural Frames</h4>
                <p className="text-sm text-muted-foreground">Mild steel columns and rafters with nut-bolt connections, or PEB structures—factory fabricated with anti-rust coatings for harsh weather conditions.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-accent mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">Wall Systems</h4>
                <p className="text-sm text-muted-foreground">50–100 mm PUF or EPS sandwich panels, Aerocon panel assemblies, or metal sheets. Standard finishes include off-white and white-blue combinations.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Thermometer className="w-5 h-5 text-accent mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">Insulation & Comfort</h4>
                <p className="text-sm text-muted-foreground">EPS, rock wool, or PUF (50–100mm) reducing heat gain. Operable windows, roof vents, and exhaust fans in kitchens for cross-ventilation.</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-accent mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">Electrical Systems</h4>
                <p className="text-sm text-muted-foreground">Concealed conduits, LED lighting, distribution boards with earthing, ceiling fans, AC provisions, and backup generator integration.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Droplets className="w-5 h-5 text-accent mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">Plumbing & Sanitation</h4>
                <p className="text-sm text-muted-foreground">Freshwater inlets, 2,000–10,000L storage tanks, Indian/Western WCs, and sewage connections or septic systems.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <HardHat className="w-5 h-5 text-accent mt-1 shrink-0" />
              <div>
                <h4 className="font-semibold text-foreground">Roofing & Flooring</h4>
                <p className="text-sm text-muted-foreground">Sloped steel roofs with PUF/EPS insulation, ridge vents, gutters. Flooring options include cement board with vinyl or raised steel deck—all termite resistant.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lifespan Table */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Durability & Maintenance</h2>
        <p className="text-muted-foreground text-sm">Protective measures include anti-rust coatings (275 gsm zinc), proper flashing, and sealants at joints. Maintenance involves periodic repainting every 4–5 years and quarterly fastener checks. After-sales support available for repairs, expansion, and relocation.</p>
      </section>

      {/* Installation Process */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Installation Process & Project Timelines</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { step: "1", title: "Design & Approval", desc: "Requirement capture, CAD layouts, BOQ, and structural checks for wind and seismic loads" },
            { step: "2", title: "Factory Fabrication", desc: "Manufacturing of steel structures and panels at our facility" },
            { step: "3", title: "Logistics & Foundation", desc: "Transport coordination, on-site RCC pedestal preparation, and services planning" },
            { step: "4", title: "Structure Erection", desc: "Panel installation, staircase fitting, and corridor assembly at the project site" },
            { step: "5", title: "Services Fit-Out", desc: "Electrical, plumbing, furnishings (bunk beds, mattresses), and utility connections" },
            { step: "6", title: "Quality Check & Handover", desc: "Final walkthrough, as-built documentation, maintenance guidelines, and support contacts" },
          ].map((item) => (
            <div key={item.step} className="bg-card rounded-xl p-5 shadow-card border border-border">
              <div className="w-10 h-10 rounded-full bg-accent text-accent-foreground flex items-center justify-center font-bold text-lg mb-3">{item.step}</div>
              <h4 className="font-semibold text-foreground mb-2">{item.title}</h4>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Applications */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Applications & Industry Use Cases</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {applications.map((app) => (
            <div key={app} className="flex items-center gap-3 bg-card rounded-lg p-4 shadow-card border border-border">
              <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              <span className="text-sm text-foreground">{app}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Sustainability & Safety */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Sustainability, Safety & Compliance</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <Leaf className="w-8 h-8 text-accent mb-4" />
            <h3 className="font-semibold text-foreground mb-2">Sustainability</h3>
            <p className="text-sm text-muted-foreground">Reduced construction waste, lower site disturbance, recyclable steel, improved energy performance, and potential for solar rooftop integration.</p>
          </div>
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <Shield className="w-8 h-8 text-accent mb-4" />
            <h3 className="font-semibold text-foreground mb-2">Safety</h3>
            <p className="text-sm text-muted-foreground">Fire-resistant panel options, emergency exits, secure electrical installations meeting industry standards, and non-slip finishes.</p>
          </div>
          <div className="bg-card rounded-xl p-6 shadow-card border border-border">
            <Droplets className="w-8 h-8 text-accent mb-4" />
            <h3 className="font-semibold text-foreground mb-2">Hygiene</h3>
            <p className="text-sm text-muted-foreground">Adequate toilets with 1:15–1:20 sanitary ratios, clean drinking water stations, proper drainage, and lighting for safe movement.</p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section>
        <h2 className="text-2xl font-bold text-foreground mb-6">Frequently Asked Questions</h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left font-medium">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* CTA */}
      <section className="bg-accent/5 rounded-2xl p-8 md:p-12 text-center border border-accent/20">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
          Ready to Order Your Labour Colony?
        </h2>
        <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
          Buy the listed G+2 labour colony online with secure payment and pan-India delivery, or talk to our team about custom capacities, layouts, materials, and turnkey site requirements.
        </p>
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center items-center">
          <BuyNowCTA productId={LABOUR_COLONY_ID} />
          <Button size="lg" variant="outline" asChild>
            <a
              href={`${COMPANY.whatsapp.url}?text=${encodeURIComponent("Hi, I'm interested in a labour colony setup")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              WhatsApp Us
            </a>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="tel:+919731897976">
              <Phone className="mr-2 h-5 w-5" />
              Call +91-9731897976
            </a>
          </Button>
        </div>
      </section>
    </div>
  );
}
