import Link from "next/link";
import { OptimizedImage } from "@/components/OptimizedImage";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Truck, IndianRupee, Recycle, Clock, Wrench, MapPin, Building2, Factory, Leaf, Lock, Users, Anchor, Home, Phone, MessageCircle } from "lucide-react";
import chennaiPort from "@/assets/products/shipping-container-chennai-port.webp";
import chennaiOffice from "@/assets/products/shipping-container-chennai-office.webp";
import chennaiYard from "@/assets/products/shipping-container-chennai-yard.webp";
import chennaiWet from "@/assets/products/shipping-container-chennai-wet.webp";
import chennaiDock from "@/assets/products/shipping-container-chennai-dock.webp";
import chennaiStorage from "@/assets/products/shipping-container-chennai-storage.webp";
import { resolveImageUrl } from "@/utils/resolveImageUrl";
import { BuyNowCTA } from "@/components/products/BuyNowCTA";
import { getCommerce } from "@/data/productCommerce";
import { formatINR, sellPrice } from "@/lib/pricing/gst";

/** The on-page display price, from the same record as the price box. Enquiry-only (owner, 2026-12-24). */
const chennaiPrice = formatINR(sellPrice(getCommerce("32")!.basePrice));


const highlights = [
  { icon: Anchor, title: "Chennai Port Proximity", description: "Containers supplied from yards near Chennai Port, Ennore, and Kattupalli" },
  { icon: Clock, title: "Clear Timelines", description: "Dispatch date confirmed in your written quotation; fitted offices and homes follow the same quotation" },
  { icon: IndianRupee, title: "Displayed Price", description: `${chennaiPrice} incl. GST, on enquiry — availability and transport confirmed in your written quotation` },
  { icon: Truck, title: "Turnkey Delivery", description: "20–40 ton trailers with Hydra crane placement across North and South Chennai" },
  { icon: Factory, title: "Industrial Coverage", description: "Sriperumbudur, Oragadam, OMR, ECR, Ennore, Kattupalli — all zones served" },
  { icon: Lock, title: "Coastal-Grade Build", description: "Corten steel with marine-grade epoxy coatings (120 microns DFT) for Chennai's salinity" },
  { icon: Home, title: "Homes & Cafés", description: "Container homes along ECR, farm houses near Mahabalipuram, rooftop studios in the city" },
  { icon: Leaf, title: "Eco Friendly", description: "Reuse shipping containers, reduce on-site waste, and lower environmental impact" },
];

const sizeTable = [
  { type: "20 ft GP", dims: "6.06m × 2.44m × 2.59m", volume: "33 m³", bestFor: "General storage, small offices" },
  { type: "40 ft GP", dims: "12.19m × 2.44m × 2.59m", volume: "67 m³", bestFor: "Large storage, multi-room setups" },
  { type: "40 ft HC", dims: "12.19m × 2.44m × 2.90m", volume: "76 m³", bestFor: "Conversions requiring extra height" },
  { type: "10 ft / 8 ft", dims: "Various", volume: "Compact", bestFor: "Security cabins, kiosks" },
];

const grades = [
  { grade: "Cargo-worthy", description: "CSC-certified for sea transport, ideal for transporting goods over long distances" },
  { grade: "Wind & Water Tight (WWT)", description: "Seals intact, recommended for dry storage without leaks" },
  { grade: "One-trip", description: "Near-new condition, best for conversions due to pristine walls and floors" },
];

const officeSpecs = [
  "GI C-channel framework (75×50×2mm studs)",
  "Insulation: PUF panels (50–100mm) or Rockwool for fire resistance",
  "Interior: moisture-resistant MDF or PVC panels",
  "Vinyl or laminate flooring over marine plywood",
  "4–6 LED batten lights, 5–15A power sockets",
  "1.5–2 ton split AC points with MCB/ELCB distribution board",
  "External 32A IP44 inlet for industrial connection",
];

const specializedSolutions = [
  { title: "Container Cafés & Canteens", desc: "SS serving counters, kitchen zoning, exhaust hoods (1500 CFM), ventilation — for IT parks, colleges, and highway outlets along OMR" },
  { title: "Container Laboratories", desc: "HEPA filtration, vibration-damped benches, controlled interiors for QA facilities and testing rooms" },
  { title: "Mobile Workshops", desc: "Workbenches, tool racks, 63A genset hookups, secure storage for port and factory equipment maintenance" },
  { title: "Labour Colonies", desc: "Bunk beds, toilets, communal dining meeting ILO norms — recently supplied 40-man setup near Kattupalli" },
  { title: "Shops & Retail", desc: "Pop-up stores, kiosks, and commercial outlets from repurposed shipping containers" },
];

const techSpecs = [
  { component: "Wall thickness", spec: "1.6–2mm Corten steel" },
  { component: "Flooring", spec: "28mm marine-grade plywood (IS 710 BWR)" },
  { component: "Door hardware", spec: "4–6 locking bars with handles" },
  { component: "Ventilation", spec: "2–4 louvres (0.3 sqm total area)" },
  { component: "Anti-corrosion", spec: "Sandblasting SA2.5 + marine epoxy 120 microns DFT" },
  { component: "Insulation (PUF)", spec: "50–100mm, R-value ~5–7 m²K/W" },
  { component: "Insulation (Rockwool)", spec: "80–100 kg/m³, non-combustible A1 class" },
];

const faqs = [
  { q: "What sizes of shipping containers are available in Chennai?", a: "We supply 10 ft, 20 ft, 40 ft GP and 40 ft HC containers. Custom sizes can be fabricated. The most common lengths are 20 ft and 40 ft, designed for transporting goods over long distances." },
  { q: "How much does a used shipping container cost in Chennai?", a: `Our used shipping container is shown at ${chennaiPrice} including GST and is supplied on enquiry, subject to availability. One-trip containers offer near-new condition; contact us for current grade availability.` },
  { q: "Can containers withstand Chennai's coastal climate?", a: "Absolutely. Our containers use Corten (weathering) steel with corrosion resistance suited to Chennai's coastal salinity. We apply marine-grade epoxy coatings (120 microns DFT) and recommend 1–2m roof overhangs for monsoon protection." },
  { q: "How quickly can you deliver containers in Chennai?", a: "The dispatch date and delivery for the standard container are confirmed in your written quotation once availability is checked. Fitted container offices and container homes with full interiors follow the timeline in that quotation." },
  { q: "Do I need approvals for container structures in Chennai?", a: "Temporary structure permits (valid 1–3 years, renewable) may be required. Setback requirements are typically 3–5m. We guide clients on CMDA bylaws and Chennai Corporation documentation." },
  { q: "Can you convert containers into homes and cafés?", a: "Yes. We design container homes with partitioned bedrooms, pantry, attached toilets, and large sliding glass windows. Container cafés include SS counters, kitchen zoning, and exhaust hoods." },
  { q: "Which areas in Chennai do you cover?", a: "We cover all of Chennai including OMR, ECR, Ennore, Kattupalli, Sriperumbudur, Oragadam, Mahabalipuram, and surrounding industrial zones. Site visits are available for large or complex setups." },
];

export function ShippingContainerChennaiContent() {
  return (
    <div className="space-y-16">
      {/* Hero Images — 6 images in responsive grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="rounded-xl overflow-hidden col-span-2 lg:col-span-2">
          <OptimizedImage
            src={resolveImageUrl(chennaiPort)}
            alt="Reference image of a container port from above, with rows of stacked shipping containers, gantry cranes and trucks on the quay"
            title="Reference image: container port with stacked containers and gantry cranes"
            productName="Shipping Container in Chennai"
            className="w-full h-auto"
            aspectRatio="16/9"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(chennaiOffice)}
            alt="Reference image of a white container office with a glass front and a split AC unit, on a construction site"
            title="Reference image: white container office with a glass front"
            productName="Shipping Container in Chennai"
            className="w-full h-auto"
            aspectRatio="16/9"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(chennaiYard)}
            alt="Reference image of a blue shipping container with its cargo doors closed, in front of stacked containers"
            title="Reference image: blue shipping container in a container yard"
            productName="Shipping Container in Chennai"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(chennaiWet)}
            alt="Reference image of a blue shipping container with its cargo doors closed, standing on a wet yard surface"
            title="Reference image: blue shipping container on a wet yard"
            productName="Shipping Container in Chennai"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(chennaiDock)}
            alt="Reference image of a blue shipping container with its cargo doors closed, at a port with gantry cranes behind"
            title="Reference image: blue shipping container at a port"
            productName="Shipping Container in Chennai"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
      </div>

      {/* Introduction — what this page sells, where it delivers, and how to buy it. */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Used 20 ft Wind &amp; Water Tight Container for Chennai
        </h2>
        <p className="text-muted-foreground mb-4">
          The container on this page is a used 20 ft × 8 ft shipping container graded wind &amp; water tight (WWT): Corten steel, with its door seals intact, for dry storage. It is shown at {chennaiPrice} including GST and supplied on enquiry. Around Chennai Port, Ennore and Kattupalli it serves as a lock-up for cargo, spares and equipment; on OMR and ECR projects it keeps tools and materials secure on site.
        </p>
        <p className="text-muted-foreground mb-4">
          Call or WhatsApp us with the delivery PIN code: your written quotation confirms availability, the dispatch date, transport and the optional on-site installation &amp; positioning. Fitted offices, homes and cafés are built to order and quoted in writing: for a finished office in the city, see our{" "}
          <Link href="/cities-we-serve/container-office-in-chennai" className="text-accent hover:underline">container office in Chennai</Link>. Every container we sell is listed under{" "}
          <Link href="/products/category/cargo-storage-shipping-containers" className="text-accent hover:underline">cargo storage and shipping containers</Link>.
        </p>
        <p className="text-muted-foreground mb-4">
          Portable Office Cabin supplies shipping containers for storage, offices, and modular buildings across Chennai. We serve both B2B clients — project developers, manufacturers, logistics firms — and B2C customers seeking container homes or farm houses. Our coverage extends to Ennore, Kattupalli, and surrounding industrial zones with quick delivery and turnkey solutions.
        </p>
      </section>

      {/* Highlights */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Why Choose Shipping Containers in Chennai?
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {highlights.map((item) => (
            <Card key={item.title} className="border-border">
              <CardContent className="p-5">
                <item.icon className="h-8 w-8 text-accent mb-3" />
                <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Sizes Table */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Available Sizes & Types
        </h2>
        <div className="bg-card rounded-xl shadow-card overflow-hidden overflow-x-auto">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="bg-muted">
                <th className="px-6 py-3 text-left font-semibold text-foreground">Type</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">External Dimensions</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Internal Volume</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Best For</th>
              </tr>
            </thead>
            <tbody>
              {sizeTable.map((row, i) => (
                <tr key={row.type} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-6 py-3 font-medium text-foreground">{row.type}</td>
                  <td className="px-6 py-3 text-muted-foreground">{row.dims}</td>
                  <td className="px-6 py-3 text-muted-foreground">{row.volume}</td>
                  <td className="px-6 py-3 text-muted-foreground">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Grades */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Container Grades Available
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {grades.map((g) => (
            <Card key={g.grade} className="border-border">
              <CardContent className="p-5">
                <h3 className="font-semibold text-foreground mb-2">{g.grade}</h3>
                <p className="text-sm text-muted-foreground">{g.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-4">
          Every used container undergoes inspection for Corten steel integrity, door alignment, locking bars, floor condition, and rust treatment before sale. It is shown at {chennaiPrice} including GST, on enquiry. Prefer renting instead? See our <Link href="/rental-service" className="text-accent hover:underline">rental service</Link>.
        </p>
      </section>

      {/* Container Offices */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Container Offices & Prefab Site Cabins
        </h2>
        <p className="text-muted-foreground mb-4">
          We convert standard shipping containers into fully finished office cabins for construction sites, corporate backup offices, and industrial plants. These turnkey solutions arrive ready for immediate use, cutting setup time from months to weeks.
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-foreground mb-3">Internal Specifications</h3>
            <ul className="space-y-2">
              {officeSpecs.map((spec) => (
                <li key={spec} className="flex items-start gap-2">
                  <Wrench className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{spec}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3">Common Chennai Layouts</h3>
            <ul className="space-y-2">
              {[
                "20 ft single cabin (12–15 sqm)",
                "40 ft multi-room office (2–3 partitioned spaces)",
                "40 ft site office with attached meeting room",
                "Stackable double-storey via twistlock corner fittings",
                "Project manager offices and QA/QC labs",
              ].map((layout) => (
                <li key={layout} className="flex items-start gap-2">
                  <Building2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{layout}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Homes & Cafés */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Container Homes, Farm Houses & Rooftop Conversions
        </h2>
        <p className="text-muted-foreground mb-4">
          Shipping containers now serve as residential and leisure spaces across Chennai — farm houses along ECR, weekend homes near Mahabalipuram, and rooftop studios in urban areas. Available in 20×10 ft and 40×10 ft formats with scope for decks, verandahs, pergolas, and roof overhangs.
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Faster installation", desc: "Than brick construction" },
            { label: "Full relocatability", desc: "Move via crane to new site" },
            { label: "Lower material waste", desc: "Reuse existing steel containers" },
            { label: "Premium finishes", desc: "Double-glazed low-E glass, SS sinks" },
          ].map((b) => (
            <div key={b.label} className="p-4 bg-muted/30 rounded-lg text-center">
              <div className="font-bold text-foreground mb-1">{b.label}</div>
              <div className="text-sm text-muted-foreground">{b.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Specialized Solutions */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Specialized Container Solutions in Chennai
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {specializedSolutions.map((sol) => (
            <Card key={sol.title} className="border-border">
              <CardContent className="p-5">
                <h3 className="font-semibold text-foreground mb-2">{sol.title}</h3>
                <p className="text-sm text-muted-foreground">{sol.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Technical Specs */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Technical Specifications & Quality Standards
        </h2>
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted">
                <th className="px-6 py-3 text-left font-semibold text-foreground">Component</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Specification</th>
              </tr>
            </thead>
            <tbody>
              {techSpecs.map((row, i) => (
                <tr key={row.component} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-6 py-3 font-medium text-foreground">{row.component}</td>
                  <td className="px-6 py-3 text-muted-foreground">{row.spec}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground mt-3">
          Optional add-ons: HVAC systems, solar panels, security grills, ABC fire extinguishers, and data cabling provisions.
        </p>
      </section>

      {/* Delivery & Installation */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Delivery, Installation & Approvals in Chennai
        </h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-foreground mb-3">Site Survey Process</h3>
            <ul className="space-y-2">
              {[
                "Assess approach roads (minimum 4–6m width)",
                "Confirm crane/Hydra access requirements",
                "Identify placement location and foundation blocks (150mm concrete)",
                "Check gradient (ideal <1:10)",
              ].map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <MapPin className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{step}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-3">Timelines &amp; Site Rules</h3>
            <ul className="space-y-2">
              {[
                "Standard container: dispatch date confirmed in your written quotation",
                "Fitted container offices and homes: timeline set out in your written quotation",
                "Setback requirements: typically 3–5m",
                "Temporary permits valid 1–3 years (renewable)",
              ].map((timeline) => (
                <li key={timeline} className="flex items-start gap-2">
                  <Clock className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <span className="text-sm text-muted-foreground">{timeline}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Service Areas */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Areas We Serve in Chennai
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            "Chennai Port & Harbour",
            "Ennore & Kattupalli",
            "OMR (Old Mahabalipuram Road)",
            "ECR (East Coast Road)",
            "Sriperumbudur",
            "Oragadam",
            "Mahabalipuram",
            "North & South Chennai",
          ].map((area) => (
            <div key={area} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
              <MapPin className="h-4 w-4 text-accent shrink-0" />
              <span className="text-sm text-foreground font-medium">{area}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Why Choose Portable Office Cabin in Chennai?
        </h2>
        <ul className="space-y-3">
          {[
            "In-house design team with CAD capabilities — not a broker or trader",
            "Dedicated fabrication facility with QC protocols and on-time completion",
            "Experience across industrial, educational, and government segments in Chennai",
            "Container offices for major construction firms, prefab school rooms, warehouse offices",
            "Turnkey service including maintenance, relocation support, and future upgrades",
            "Solutions reuse shipping containers, reduce on-site waste, and deliver projects faster",
          ].map((point) => (
            <li key={point} className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* FAQs */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Frequently Asked Questions
        </h2>
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger className="text-left font-semibold text-foreground">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* How to Get Started */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          How to Get Started
        </h2>
        <p className="text-muted-foreground mb-4">Ask about the standard container at the GST-inclusive price shown above, or share these details for a customized proposal:</p>
        <ul className="space-y-2 mb-4">
          {[
            "Intended use (storage, office, home, café, workshop, lab)",
            "Required size (20 ft, 40 ft, HC, or custom)",
            "Number of units required",
            "Site location and project timeline",
            "Any specific features or modifications needed",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-accent font-bold">•</span>
              <span className="text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* CTA */}
      <section className="bg-muted/30 rounded-xl p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground mb-3">
          Enquire About Your Shipping Container in Chennai
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
          Call or WhatsApp us about the container shown at {chennaiPrice} including GST, subject to availability, or about turnkey container construction. Our team delivers the ideal solution for storage, offices, homes, cafés, and labour accommodation across Chennai, Ennore, Kattupalli, OMR, ECR, Sriperumbudur, and Oragadam.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <BuyNowCTA productId="32" />
          <Link
            href="/contact"
            aria-label="Request a Quote for the Used 20 ft Shipping Container, Wind and Water Tight"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-8 py-3 font-semibold text-accent-foreground transition-opacity hover:opacity-90"
          >
            Request a Quote
          </Link>
          <a href="tel:+919731897976" className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-8 py-3 font-semibold text-foreground transition-colors hover:bg-muted">
            <Phone className="h-4 w-4" />
            Call Us Now
          </a>
          <a href="https://wa.me/919731897976" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-8 py-3 font-semibold text-foreground transition-colors hover:bg-muted">
            <MessageCircle className="h-4 w-4" />
            WhatsApp Us
          </a>
        </div>
      </section>
    </div>
  );
}
