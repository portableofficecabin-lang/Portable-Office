import Link from "next/link";
import { getCommerce, isPurchasable, priceUnitSuffix } from "@/data/productCommerce";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import {
  Sparkles, ShieldCheck, HardHat, Building2, Megaphone, Factory, PartyPopper,
  CheckCircle2, Phone, MessageCircle, ChevronRight, Truck, IndianRupee,
  ClipboardList, CalendarCheck, PackageCheck, Headset,
  type LucideIcon,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { JsonLd } from "@/components/JsonLd";
import { generateFAQSchema } from "@/lib/seo/structured-data";
import { DELIVERY_SENTENCES, DISPATCH_WINDOW_TEXT, INSTALLATION_NAME, fixedPriceText } from "@/data/productBuyingFacts";

// Rich, non-duplicative marketing content for the VIP Container Office PRODUCT page.
// The product template (ProductDetailServer) already renders the image gallery,
// visible price, specifications and key-features list, so this component deliberately
// omits those and adds the narrative sections + an FAQ (with FAQPage JSON-LD).

const CONTACT = {
  tel: "+919731897976",
  telDisplay: "+91 97318 97976",
  whatsapp: "https://wa.me/919731897976?text=Hi%2C%20I%27m%20interested%20in%20a%20VIP%20container%20office",
  email: "sales@portableofficecabin.com",
};

/**
 * This page's listed price as displayed ("₹9,44,000"): read from the commerce record with the same
 * GST rounding as the buy box, cart, checkout and Product JSON-LD, never typed by hand. Undefined if
 * the product ever stops being purchasable, so the FAQ then names no price.
 */
const VIP_LISTED_PRICE: string | undefined = (() => {
  const commerce = getCommerce("41");
  if (!commerce || !isPurchasable("41")) return undefined;
  return `${formatINR(sellPrice(commerce.basePrice))}${priceUnitSuffix("41")}`;
})();

export const VIP_FAQS: { question: string; answer: string }[] = [
  {
    question: "What is a VIP container office?",
    answer:
      "A VIP container office is a premium, fully finished portable office cabin with high-grade insulation, modern interiors, air conditioning, large glass windows, and optional executive furniture — built for client meetings, sales lounges, and leadership offices.",
  },
  /* Owner answers 2026-12-04: split AC is included in the listed price; executive furniture is an optional
     add-on. No quotation on file confirms the size the price buys, so the answer does not state it and the
     buyer confirms it first. */
  {
    question: "How much does the VIP container office on this page cost?",
    answer:
      "The VIP container office on this page is sold at the single price shown at the top of this page, inclusive of 18% GST, with split air conditioning included. Transport and optional installation are calculated at checkout from your delivery pincode. Call or WhatsApp us to confirm the size that price covers before you order; executive furniture is an optional add-on, and other sizes and finishes are quoted separately.",
  },
  {
    question: "Is the VIP container office air-conditioned?",
    // Owner, 2026-12-04: the split AC is included in the listed price; executive furniture is a paid add-on.
    answer: VIP_LISTED_PRICE
      ? `Yes. Split air conditioning is fitted as standard and included in the listed price of ${VIP_LISTED_PRICE} (inclusive of 18% GST), along with insulation for year-round comfort. Executive furniture is available as a paid add-on.`
      : "Yes. Split air conditioning is fitted as standard and included in the listed price, along with insulation for year-round comfort. Executive furniture is available as a paid add-on.",
  },
  {
    question: "Can the VIP container office be customised?",
    answer:
      "Absolutely. We offer custom sizes, interior finishes, washroom and pantry attachments, partitions, furniture, and brand wrapping.",
  },
  {
    question: "Do you deliver across India?",
    answer:
      "Yes, we provide delivery and installation across India. Transport cost is calculated based on your site's distance from our facility.",
  },
  {
    question: "How quickly can it be set up?",
    answer:
      "Standard products bought online are dispatched within 7–15 working days of order confirmation; delivery and installation then depend on customisation, location and site readiness, and custom builds follow your written quotation.",
  },
];

function SectionHeading({ id, icon: Icon, children }: { id: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 font-display text-2xl sm:text-3xl font-bold text-foreground mb-6 flex items-center gap-3">
      <Icon className="h-7 w-7 text-accent shrink-0" />
      {children}
    </h2>
  );
}

function QuoteCta() {
  return (
    <div className="flex flex-wrap gap-3">
      <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-accent text-white font-semibold px-6 py-3 rounded-full hover:bg-accent/90 transition-colors">
        <MessageCircle className="h-4 w-4" />
        WhatsApp Us
      </a>
      <a href={`tel:${CONTACT.tel}`} className="inline-flex items-center gap-2 border-2 border-accent text-accent font-semibold px-6 py-3 rounded-full hover:bg-accent/10 transition-colors">
        <Phone className="h-4 w-4" />
        Call {CONTACT.telDisplay}
      </a>
    </div>
  );
}

const USE_CASES = [
  { icon: HardHat, title: "Construction & infrastructure", desc: "Premium project offices for directors and client visits." },
  { icon: Building2, title: "Real estate", desc: "On-site booking offices and sales lounges that close deals." },
  { icon: Sparkles, title: "Corporate & startups", desc: "Modern meeting rooms and executive cabins." },
  { icon: Megaphone, title: "Marketing & exhibitions", desc: "Branded display units and hospitality lounges." },
  { icon: Factory, title: "Manufacturing", desc: "Executive administrative offices within plant premises." },
  { icon: PartyPopper, title: "Events", desc: "VIP hospitality, organiser, and registration offices." },
];

const COMPARISON = [
  { aspect: "Purpose", standard: "Basic site admin & shelter", vip: "Client-facing & executive use" },
  { aspect: "Insulation", standard: "Basic", vip: "High-grade PUF / rockwool" },
  { aspect: "Interiors", standard: "Functional", vip: "Premium finish & false ceiling" },
  { aspect: "Climate control", standard: "AC-ready", vip: "Split AC fitted" },
  { aspect: "Windows", standard: "Standard", vip: "Large glass / glass façade" },
  { aspect: "Furniture", standard: "Optional / basic", vip: "Executive furniture available" },
  { aspect: "Look & feel", standard: "Utilitarian", vip: "Modern & professional" },
];

const PROCESS = [
  { icon: ClipboardList, title: "Tell us your requirement", desc: "Location, size, finish level, and your delivery timeline." },
  { icon: IndianRupee, title: "Get transparent pricing", desc: "We recommend the right unit and send transparent pricing." },
  { icon: CalendarCheck, title: "Confirm & schedule", desc: "Approve the quote and pick your delivery date." },
  { icon: Truck, title: "Delivery & installation", desc: "We transport, place, and set up the unit at your site." },
  { icon: PackageCheck, title: "Move in & work", desc: "Your VIP container office is ready from day one." },
  { icon: Headset, title: "Support", desc: "After-sales servicing, modifications, and relocation assistance whenever you need it." },
];

const WHY_US = [
  "Premium build quality — executive finish, insulation, and AC as standard",
  "Full ownership — a premium, relocatable asset that serves project after project",
  "Pan-India delivery — units transported and installed across the country",
  "Full customisation — sizes, layouts, furniture, washrooms, and branding",
  "Transparent pricing — transport and installation shown separately from the price",
  "End-to-end service — design, delivery, installation, and support handled for you",
];

/** The listed price of this page's unit (undefined if it ever stops being purchasable). */
const listedPrice = fixedPriceText("41");

export function VipContainerOfficeContent() {
  return (
    <div className="space-y-16">
      <JsonLd data={generateFAQSchema(VIP_FAQS)} />

      {/* What is it */}
      <section>
        <SectionHeading id="what-is" icon={Sparkles}>What Is a VIP Container Office?</SectionHeading>
        <div className="space-y-4 text-muted-foreground leading-relaxed max-w-3xl">
          {/* What this page sells (its record's frame and panels), then how to buy it. Owner answers 2026-12-04:
              split AC is included in the listed price and executive furniture is an optional add-on. The size is
              not confirmed by any quotation on file, so the buyer confirms it first; nothing here states it. */}
          <p>
            The VIP container office on this page is an executive site office on a heavy-gauge, corrosion-resistant steel frame with insulated PUF or rockwool sandwich panels{listedPrice ? `, at a fixed ${listedPrice} including GST, with split air conditioning included; executive furniture is an optional add-on. Call or WhatsApp us to confirm the size this price covers before you order` : ""}. The specifications below describe the finish we build these offices to.
          </p>
          {listedPrice && (
            <p>
              {DELIVERY_SENTENCES} Once the size is agreed, add it to your cart, enter the site&apos;s PIN code at checkout, choose {INSTALLATION_NAME} if you need it, and pay online by UPI, card or net banking; it is dispatched in {DISPATCH_WINDOW_TEXT}. Compare it with our 25 ft × 14 ft{" "}
              <Link href="/products/container-office" className="font-medium text-accent hover:underline">container office</Link>
              .
            </p>
          )}
          <p>
            A <strong className="text-foreground">VIP container office</strong> is a premium grade of portable office cabin built on a durable steel frame and finished to executive standards. Unlike a basic site cabin meant only for shelter and storage, a VIP container office is engineered for comfort and presentation — high-grade insulation, modern interiors, climate control, and large glass windows that flood the space with natural light.
          </p>
          <p>
            Because it&apos;s prefabricated and modular, a VIP container office can be transported on a truck, placed on almost any flat surface, and relocated when your needs change. It gives you the polish of a permanent office with the flexibility of a portable one.
          </p>
        </div>
      </section>

      {/* Where used */}
      <section>
        <SectionHeading id="uses" icon={Building2}>Where a VIP Container Office Is Used</SectionHeading>
        <p className="text-muted-foreground mb-8 leading-relaxed max-w-3xl">
          A VIP container office is the right choice anywhere presentation matters as much as function:
        </p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {USE_CASES.map((u) => (
            <div key={u.title} className="flex items-start gap-3 bg-card border border-border rounded-xl p-5">
              <div className="bg-accent/10 rounded-lg p-2.5 shrink-0">
                <u.icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground text-sm mb-1">{u.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{u.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section>
        <SectionHeading id="vs-standard" icon={CheckCircle2}>VIP Container Office vs. Standard Site Cabin</SectionHeading>
        <div className="overflow-x-auto bg-card rounded-xl shadow-card border border-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-accent/10 text-left">
                <th className="px-5 py-3 font-semibold text-foreground">Aspect</th>
                <th className="px-5 py-3 font-semibold text-foreground">Standard Site Cabin</th>
                <th className="px-5 py-3 font-semibold text-foreground">VIP Container Office</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map((row, i) => (
                <tr key={row.aspect} className={i % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                  <td className="px-5 py-3 font-medium text-foreground">{row.aspect}</td>
                  <td className="px-5 py-3 text-muted-foreground">{row.standard}</td>
                  <td className="px-5 py-3 text-foreground">{row.vip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Why buy */}
      <section>
        <SectionHeading id="why-buy" icon={Building2}>Why Buy a VIP Container Office</SectionHeading>
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-display font-bold text-lg text-foreground mb-2">Own a premium asset</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              <Link href="/products/category/container-offices" className="text-accent hover:underline">Buying</Link> gives you a long-term, permanent workspace with full ownership — relocate it between projects, rebrand it, and use it for years.
            </p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-display font-bold text-lg text-foreground mb-2">One clear price, delivered</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Order at the fixed GST-inclusive price shown above, with transport and optional installation calculated at checkout — we deliver, place, and set up the unit at your site.
            </p>
          </div>
        </div>
      </section>

      {/* Process */}
      <section>
        <SectionHeading id="process" icon={ClipboardList}>Our Simple Process</SectionHeading>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PROCESS.map((step, i) => (
            <div key={step.title} className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <span className="bg-accent text-white rounded-full h-8 w-8 flex items-center justify-center shrink-0 font-bold text-sm">{i + 1}</span>
                <step.icon className="h-5 w-5 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground text-sm mb-1">{step.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why us */}
      <section className="bg-accent/5 border border-accent/15 rounded-2xl p-6 lg:p-8">
        <SectionHeading id="why-us" icon={ShieldCheck}>Why Choose Portable Office Cabin?</SectionHeading>
        <div className="grid sm:grid-cols-2 gap-3 mb-8">
          {WHY_US.map((w) => (
            <div key={w} className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-sm text-muted-foreground">{w}</span>
            </div>
          ))}
        </div>
        <QuoteCta />
        <p className="mt-4 text-sm text-muted-foreground">
          New to portable workspaces? Explore our <Link href="/" className="text-accent hover:underline">portable office cabin</Link> range or browse all <Link href="/products/category/container-offices" className="text-accent hover:underline">container offices</Link>.
        </p>
      </section>

      {/* FAQ */}
      <section>
        <SectionHeading id="faq" icon={CheckCircle2}>Frequently Asked Questions</SectionHeading>
        <Accordion type="multiple" className="space-y-3">
          {VIP_FAQS.map((faq, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="bg-card border border-border rounded-xl px-6">
              <AccordionTrigger className="text-foreground font-semibold hover:text-accent text-left">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed pb-4">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Footer CTA */}
      <section className="bg-gradient-to-br from-primary via-primary/95 to-secondary text-primary-foreground rounded-3xl p-8 lg:p-12 text-center">
        <h2 className="font-display text-2xl sm:text-3xl font-bold mb-4">Ready for Your VIP Container Office?</h2>
        <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-7">
          Get a premium, insulated workspace delivered to your site — without the cost and delay of construction. Portable Office Cabin builds VIP container offices that make the right impression.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <a href={`tel:${CONTACT.tel}`} className="inline-flex items-center gap-2 bg-white text-primary font-bold px-6 py-3 rounded-full hover:bg-white/90 transition-colors">
            <Phone className="h-4 w-4" /> Call {CONTACT.telDisplay}
          </a>
          <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-2 border-white text-white font-bold px-6 py-3 rounded-full hover:bg-white/10 transition-colors">
            <MessageCircle className="h-4 w-4" /> WhatsApp
          </a>
        </div>
        <p className="mt-5 text-sm text-primary-foreground/70">
          ✉ <a href={`mailto:${CONTACT.email}`} className="underline">{CONTACT.email}</a> · 🌐 portableofficecabin.com
        </p>
      </section>
    </div>
  );
}
