import Link from "next/link";

import { OptimizedImage } from "@/components/OptimizedImage";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, Truck, IndianRupee, Recycle, Clock, Wrench, MapPin, Building2, Phone, MessageCircle } from "lucide-react";
import { BuyNowCTA } from "@/components/products/BuyNowCTA";
import { getCommerce } from "@/data/productCommerce";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import krishnagiriStorage from "@/assets/products/shipping-container-krishnagiri-storage.webp";
import krishnagiriOffice from "@/assets/products/shipping-container-krishnagiri-office.webp";
import krishnagiriSite from "@/assets/products/shipping-container-krishnagiri-site.webp";
import krishnagiriYard from "@/assets/products/shipping-container-krishnagiri-yard.webp";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

// The GST-inclusive display price, from the same record as the price box. Enquiry-only (owner, 2026-12-24).
// Never hardcode a rupee figure beside it.
const displayPrice = formatINR(sellPrice(getCommerce("30")!.basePrice));


const highlights = [
  { icon: Shield, title: "Corten Steel Durability", description: "Corrosion-resistant steel withstands hot summers and monsoon rains in Krishnagiri" },
  { icon: Clock, title: "Clear Written Quotation", description: "Availability, dispatch date and transport confirmed in your written quotation; custom builds quoted to your specification" },
  { icon: IndianRupee, title: "Cost Savings", description: "Lower than RCC buildings with predictable budgeting and minimal civil work" },
  { icon: Truck, title: "Relocatable Units", description: "Move containers between Krishnagiri, Hosur, and Dharmapuri as projects shift" },
  { icon: Recycle, title: "Sustainable Choice", description: "Repurposing containers reduces construction waste and embodied carbon" },
  { icon: Wrench, title: "Full Customization", description: "Interior panels, insulation, electrical provisions, and security enhancements" },
  { icon: MapPin, title: "Local Coverage", description: "Serving Krishnagiri, Hosur, Rayakottai, Vellore, and surrounding districts" },
  { icon: Building2, title: "Diverse Applications", description: "Site offices, warehousing, labour camps, cafés, homes, and pop-up shops" },
];

const containerTypes = [
  { type: "Used 20 ft & 40 ft storage containers", use: "Warehousing cement, tools, and spares" },
  { type: "Customized storage containers", use: "Shelving, ventilation, and security locks" },
  { type: "Fully finished container offices", use: "Electrical wiring, AC provisions, workstations" },
  { type: "Container homes", use: "Bedroom, toilet, and pantry — residential use" },
  { type: "Portable security cabins", use: "4×4 ft or 6×6 ft guard rooms" },
  { type: "Container cafés", use: "Highway outlets and retail pop-up shops" },
  { type: "Labour colonies", use: "Worker housing with bunk layouts" },
];

const applications = [
  "Construction site offices in SIPCOT industrial areas",
  "Industrial warehouse storage for manufacturing plants",
  "Educational examination rooms and temporary classrooms",
  "Agricultural equipment storage on farmlands",
  "Retail pop-up shops along NH-44 and local markets",
  "Residential farm stays near Krishnagiri hills",
];

const pricingRows = [
  { type: "Shipping container (this page's offer)", range: `${displayPrice} — GST included, on enquiry (subject to availability)` },
  { type: "Finished 20 ft container office", range: "Custom quote" },
  { type: "Finished 40 ft container office", range: "Custom quote" },
  { type: "Container home (fully fitted)", range: "Custom quote" },
];

const faqs = [
  { q: "What sizes of shipping containers are available in Krishnagiri?", a: "We supply standard 10 ft, 20 ft, and 40 ft containers in both standard height (8.6 ft) and high cube (9.6 ft) variants. Custom sizes can be fabricated on request." },
  { q: "Can shipping containers be used as permanent structures?", a: "Yes. With proper foundation, insulation, anti-corrosive coatings, and periodic maintenance, containers can serve as permanent structures." },
  { q: "Do I need approvals for placing a container in Krishnagiri?", a: "Check with your local panchayat or municipal authority. Commercial uses and structures on agricultural land may require specific permissions. We provide AutoCAD drawings to support your application." },
  { q: "What is the delivery timeline for containers in Krishnagiri?", a: "The dispatch date and transport for this container are confirmed in your written quotation, once availability is checked. Custom-built containers with interior fit-out follow the timeline in that quotation." },
  { q: "Can I relocate the container later?", a: "Absolutely. Containers are designed for relocation via crane and flatbed trailer. We handle logistics for moves within Tamil Nadu and across India." },
  { q: "What is the difference between cargo-worthy and refurbished containers?", a: "Cargo-worthy containers have minor dents and are suitable for basic storage. Refurbished containers are sandblasted, repainted, and fitted with new flooring—ideal for offices and homes." },
  { q: "Can I get help with custom container requirements in Krishnagiri?", a: "Yes. Beyond the container on this page, our team supports custom sizes, fitted offices and container homes — call or WhatsApp us with your requirement." },
  { q: "What customization options are available?", a: "Full customization including PUF insulation (50–100 mm), electrical wiring, AC provisions, modular workstations, security locks, shelving, vinyl flooring, and external branding." },
];

export function ShippingContainerKrishnagiriContent() {
  return (
    <div className="space-y-16">
      {/* Hero Images */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(krishnagiriStorage)}
            alt="Reference image of a shipping container with orange and blue sides, its end open to show the empty interior and timber floor"
            title="Reference image: empty shipping container with its end open"
            productName="Shipping Container in Krishnagiri"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(krishnagiriOffice)}
            alt="Reference image of a blue shipping container with its end open, showing a clean empty interior with a timber floor"
            title="Reference image: blue shipping container, interior and floor"
            productName="Shipping Container in Krishnagiri"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(krishnagiriSite)}
            alt="Reference image of a blue shipping container with its cargo doors closed, in a port container yard"
            title="Reference image: blue shipping container with closed cargo doors"
            productName="Shipping Container in Krishnagiri"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
        <div className="rounded-xl overflow-hidden">
          <OptimizedImage
            src={resolveImageUrl(krishnagiriYard)}
            alt="Reference image of an orange shipping container with both cargo doors open, in a container yard"
            title="Reference image: orange shipping container with cargo doors open"
            productName="Shipping Container in Krishnagiri"
            className="w-full h-auto"
            aspectRatio="4/3"
          />
        </div>
      </div>

      {/* Introduction — what this page sells, where it delivers free, and how to buy it. */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Refurbished 20 ft Shipping Container for Krishnagiri
        </h2>
        <p className="text-muted-foreground mb-4">
          The container on this page is a refurbished 20 ft × 8 ft premium-grade shipping container in Corten steel, shown at {displayPrice} including GST and supplied on enquiry. In Krishnagiri it is bought as a lockable store for tools, spares, farm equipment and stock beside a factory, a farm or a building site, and it can be lifted onto a trailer and moved again when the work moves.
        </p>
        <p className="text-muted-foreground mb-4">
          This unit is supplied on enquiry: call or WhatsApp us, and your written quotation confirms its availability, the dispatch date, transport to your site and the optional on-site installation &amp; positioning.
        </p>
        <p className="text-muted-foreground mb-4">
          A 40 ft unit, a fitted container office or a container home is built to order and quoted in writing. For a finished office at the estate, see our{" "}
          <Link href="/cities-we-serve/container-office-in-sipcot-krishnagiri" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            container office in SIPCOT Krishnagiri
          </Link>
          ; for a gate or watchman post, the{" "}
          <Link href="/cities-we-serve/portable-security-cabin-krishnagiri" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            portable security cabin in Krishnagiri
          </Link>
          . Every container we sell is listed under{" "}
          <Link href="/products/category/cargo-storage-shipping-containers" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            cargo storage and shipping containers
          </Link>
          .
        </p>
      </section>

      {/* Why Choose */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Why Choose Shipping Containers in Krishnagiri?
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

      {/* Types of Solutions */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Types of Shipping Container Solutions We Offer
        </h2>
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted">
                <th className="px-6 py-3 text-left font-semibold text-foreground">Container Type</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Typical Use</th>
              </tr>
            </thead>
            <tbody>
              {containerTypes.map((row, i) => (
                <tr key={row.type} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-6 py-3 font-medium text-foreground">{row.type}</td>
                  <td className="px-6 py-3 text-muted-foreground">{row.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Used Containers */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Used Shipping Containers for Storage in Krishnagiri
        </h2>
        <p className="text-muted-foreground mb-4">
          Many customers prefer used shipping containers for cost-effective storage. We procure decommissioned ISO containers, then process refurbishment including rust treatment, repainting, and floor repairs. Standard sizes include 20 ft and 40 ft lengths with heavy-duty Corten steel construction, placed on simple PCC blocks.
        </p>
        <p className="text-muted-foreground">
          Used containers are available in cargo-worthy, wind & water tight (WWT), and fully refurbished grades — each suited for different applications from basic warehousing to long-term office conversions.
        </p>
      </section>

      {/* Applications */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Applications in Krishnagiri District
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {applications.map((app) => (
            <div key={app} className="flex items-start gap-3 p-4 bg-muted/30 rounded-lg">
              <Building2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{app}</span>
            </div>
          ))}
        </div>
        {/* Dharmapuri, Vellore and Mettur (Salem) have their own shipping-container pages (one
            product × place intent per page), so this page links to them instead of targeting them. */}
        <p className="text-muted-foreground mt-4">
          Buying for a site further out? See our shipping container pages for{" "}
          <Link href="/cities-we-serve/shipping-container-dharmapuri" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            Dharmapuri
          </Link>
          ,{" "}
          <Link href="/cities-we-serve/shipping-container-vellore" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            Vellore
          </Link>{" "}
          and{" "}
          <Link href="/cities-we-serve/shipping-container-in-mettur-salem" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            Mettur, Salem
          </Link>
          .
        </p>
        {/* Retail intent belongs to the Krishnagiri portable-shop page (2026-11-05); this page keeps
            storage and cargo containers, and hands shop buyers on with the anchor "container shop". */}
        <p className="text-muted-foreground mt-4">
          Opening a retail outlet rather than storing goods? See our{" "}
          <Link href="/cities-we-serve/portable-shop-krishnagiri" className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
            container shop
          </Link>{" "}
          and portable shop options for Krishnagiri.
        </p>
      </section>

      {/* Specifications */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Specifications & Customization Options
        </h2>
        <p className="text-muted-foreground mb-4">
          Choose from 10 ft, 20 ft, or 40 ft containers with interior panels, insulation (PUF 50–100 mm), electrical provisions including MCB panels and LED lighting, security enhancements with multi-point deadbolt locks, vinyl or PVC flooring, and modular furniture — all customizable to your requirements.
        </p>
      </section>

      {/* Pricing */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-6">
          Pricing
        </h2>
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-muted">
                <th className="px-6 py-3 text-left font-semibold text-foreground">Container Type</th>
                <th className="px-6 py-3 text-left font-semibold text-foreground">Price</th>
              </tr>
            </thead>
            <tbody>
              {pricingRows.map((row, i) => (
                <tr key={row.type} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-6 py-3 font-medium text-foreground">{row.type}</td>
                  <td className="px-6 py-3 text-muted-foreground">{row.range}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground mt-3">
          The displayed price includes GST. Transport to your site and the optional placement are quoted for your delivery location in your written quotation. Custom configurations are quoted individually after site assessment.
        </p>
      </section>

      {/* How We Work */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          How We Work
        </h2>
        <p className="text-muted-foreground mb-4">
          Our process covers requirement analysis, design proposals, manufacturing, quality checks, transportation, and after-sales support — ensuring customer satisfaction and meeting project timelines. From your initial enquiry to final handover, our Tamil Nadu factory team, coordinated from our Bangalore office, manages every step with clear communication and defined milestones.
        </p>
      </section>

      {/* Why Buy From Us */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          Why Buy from Portable Office Cabin?
        </h2>
        <ul className="space-y-3">
          {[
            "In-house manufacturing with end-to-end quality control",
            "Diverse project experience across construction, industrial, education, and government sectors",
            "Full customization strength — from basic storage to premium fitted offices",
            "Local understanding of Krishnagiri's terrain, climate, and logistics",
            "Tamil Nadu factory near Hosur with a Bangalore office — quicker site visits and delivery",
            "Sustainability: container reuse, minimal debris versus brick-and-mortar",
          ].map((point) => (
            <li key={point} className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* How to Order */}
      <section>
        <h2 className="font-display text-2xl font-bold text-foreground mb-4">
          How to Get Started
        </h2>
        <p className="text-muted-foreground mb-4">The standard container on this page is supplied on enquiry at the GST-inclusive price shown above, subject to availability. For custom builds, share these details with us for a detailed proposal:</p>
        <ul className="space-y-2 mb-4">
          {[
            "Intended use (storage, office, home, café, labour camp)",
            "Required size (10 ft / 20 ft / 40 ft / high cube)",
            "Number of units needed",
            "Site address in Krishnagiri district",
            "Ground or elevated placement",
            "Desired completion date",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <span className="text-accent font-bold">•</span>
              <span className="text-muted-foreground">{item}</span>
            </li>
          ))}
        </ul>
        <p className="text-muted-foreground">
          Custom-project quotations include container cost, fabrication charges, basic electrical/plumbing, delivery within Tamil Nadu, and optional installation. Site visits in Krishnagiri can be arranged for complex projects.
        </p>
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

      {/* Conclusion */}
      <section className="bg-muted/30 rounded-xl p-8 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground mb-3">
          Buy Your Shipping Container in Krishnagiri Today
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
          Call or WhatsApp us about the standard container ({displayPrice} incl. GST, subject to availability), custom sizes, fitted offices, and container homes. Mention "shipping container in Krishnagiri" so we can prioritise your local requirements.
        </p>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <BuyNowCTA productId="30" />
          <Link
            href="/contact"
            aria-label="Request a Quote for the Refurbished 20 ft Shipping Container, Premium"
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
