// Labour Colony gallery (product id 40): only the image of the block sold (owner, 1 Dec 2026).
// The whole-camp images (labour-colony-aerial.png, -new-2, -new-3) and the roofless cutaway
// (-new-4) stay in src/assets/products/ but are not in this product's gallery.
import labourColonyNew1 from "@/assets/products/labour-colony-new-1.webp";
// Standard size variants. productFamilies.ts imports only TYPES from here, so there is no
// runtime cycle — see the COMMERCE BRIDGE note in that file.
import { getVariantById, variantAsProduct } from "@/data/productFamilies";
import { DELIVERY_WORKING_DAYS, DISPATCH_WORKING_DAYS, TRANSIT_WORKING_DAYS } from "@/data/shippingZones";

/**
 * The "Door-to-Door Lead Time" spec value, derived from the confirmed windows in shippingZones.ts
 * (dispatch + zone transit) so the spec table, the Delivery chip, the delivery line, the feed's
 * handling/transit times and the JSON-LD all state the same thing. Was a hand-typed
 * "7–21 working days", which no longer covered the rest-of-India zone.
 */
const DOOR_TO_DOOR_LEAD_TIME =
  `${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} working days — ` +
  `${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days dispatch, plus ` +
  `${TRANSIT_WORKING_DAYS.min}–${TRANSIT_WORKING_DAYS.max} working days transit by delivery zone`;

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  categorySlug: string;
  /** Optional canonical slug override. When set, this is THE single URL form for the
   *  product (used by static params, rel=canonical, sitemap, internal links and
   *  JSON-LD) instead of the name-derived slug. Use it to give a product a short,
   *  keyword-rich URL; 301 the old name-derived slug to it in next.config.ts. */
  slug?: string;
  /** PRODUCT CHILD PAGE: the slug of this product's PARENT product. When set, the
   *  canonical URL nests under the parent — /products/<parentSlug>/<slug> — served by
   *  the [slug]/[child] route (which unions these combos into its static params), while
   *  the flat /products/<slug> URL 308-redirects there. getProductDetailPath() is the
   *  single place that branches on this, so cards, sitemap, JSON-LD, breadcrumbs and
   *  the Merchant feed <g:link> all agree automatically. Unlike registry child pages
   *  (productChildPages.ts — informational, price-free), a product child is a full
   *  product: own SKU, commerce row, price box and cart CTAs. */
  parentSlug?: string;
  description: string;
  shortDescription: string;
  specifications: {
    label: string;
    value: string;
  }[];
  features: string[];
  /**
   * Either a public-path string ("/images/products/foo.webp") or a static import.
   *
   * Both forms have always been used here — a static import is what lets Next
   * fingerprint and optimize the asset — but the field was typed `string[]`, so every
   * static-import entry was a type error. The shape below matches what
   * resolveImageUrl() actually accepts (it reads `.src` when present), so the type
   * now describes the real contract instead of contradicting it.
   */
  images: Array<string | { src: string }>;
  price?: number;
  priceLabel?: string;
  featured: boolean;
  inStock: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  productCount: number;
}

export const categories: Category[] = [
  {
    id: "1",
    name: "Portable Cabins",
    slug: "portable-cabins",
    description: "Site offices, bunkhouses, storage — ready to move when you are",
    icon: "building",
    productCount: 9,
  },
  {
    id: "2",
    name: "Site Office Containers",
    slug: "site-office-containers",
    description: "Tough offices built from shipping containers for real site conditions",
    icon: "briefcase",
    productCount: 8,
  },
  {
    id: "3",
    name: "Container Offices",
    slug: "container-offices",
    description: "Modern workspaces that don't look like containers from inside",
    icon: "layout",
    // 5 since Marketing Office (43) and Prefab Marketing Office (44) moved to Prefab Building.
    productCount: 5,
  },
  {
    id: "4",
    name: "Prefab Homes",
    slug: "prefab-homes",
    description: "Full homes with far less time on site than conventional construction — actually liveable",
    icon: "home",
    productCount: 7,
  },
  {
    id: "5",
    name: "Portable Toilet Cabins",
    slug: "portable-toilet-cabins",
    description: "Clean, proper toilets for sites and events — not the kind you dread",
    icon: "bath",
    productCount: 4,
  },
  {
    id: "6",
    name: "Security Cabins",
    slug: "security-cabins",
    description: "Guard booths with good visibility and space to work",
    icon: "shield",
    productCount: 5,
  },
  {
    id: "7",
    name: "Cargo Storage & Shipping Containers",
    slug: "cargo-storage-shipping-containers",
    description: "Secure steel containers for material storage, warehousing, and logistics",
    icon: "container",
    productCount: 5,
  },
  {
    id: "8",
    name: "G+1 Workmen Accommodation",
    slug: "g1-workmen-accommodation",
    description: "Double-storey modular accommodation blocks for large workforce housing",
    icon: "building2",
    productCount: 2,
  },
  {
    // Sits here, after the populated categories, rather than at the end of the array: the
    // homepage grid renders in ARRAY order, and the seven ids below are still placeholders
    // with no products. The id is 16 because ids 9-15 are already taken — array position and
    // id are independent, nothing keys off the numbering.
    id: "16",
    name: "Prefab Building",
    slug: "prefab-building",
    description: "Panel-built structures raised on site in weeks — sales galleries, offices and multi-storey blocks",
    icon: "building2",
    productCount: 2,
  },
  {
    id: "9",
    name: "Labour Colony",
    slug: "labour-colony",
    description: "Complete prefab colony setups for worker housing at project sites",
    icon: "users",
    productCount: 0,
  },
  {
    id: "10",
    name: "Bunker Bed Container Cabin",
    slug: "bunker-bed-container-cabin",
    description: "Container cabins with built-in bunk beds for efficient worker accommodation",
    icon: "bedDouble",
    productCount: 0,
  },
  {
    id: "11",
    name: "PEB Building",
    slug: "peb-building",
    description: "Pre-engineered steel buildings for warehouses, factories, and commercial use",
    icon: "warehouse",
    productCount: 0,
  },
  {
    id: "12",
    name: "Storage Shed",
    slug: "storage-shed",
    description: "Durable steel storage sheds for equipment, materials, and inventory",
    icon: "archive",
    productCount: 0,
  },
  {
    id: "13",
    name: "Fabrication",
    slug: "fabrication",
    description: "Custom steel fabrication services for structural and industrial needs",
    icon: "hammer",
    productCount: 0,
  },
  {
    id: "14",
    name: "UPVC Windows & Doors",
    slug: "upvc-windows-doors",
    description: "Energy-efficient UPVC windows and doors for cabins and buildings",
    icon: "doorOpen",
    productCount: 0,
  },
  {
    // Added 2026-08-21 on owner request. Sits alongside Prefab Homes rather than replacing it:
    // Prefab Homes lists the finished units we sell, this is the build-to-plan home-construction
    // offer. Its first product is Construction Individual Building (id 45).
    id: "17",
    name: "Home Construction",
    slug: "home-construction",
    description: "Homes built to your plan — structure, roofing, interiors and finishing",
    icon: "home",
    productCount: 1,
  },
  {
    id: "15",
    name: "Modular Furniture",
    slug: "modular-furniture",
    description: "Ready-to-assemble furniture for offices, cabins, and accommodation units",
    icon: "armchair",
    productCount: 0,
  },
];

export const products: Product[] = [
  {
    id: "1",
    sku: "POC-PC-20EX",
    name: "Executive Portable Cabin 20ft",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "Built this one for clients who need a proper office feel, not just a tin box on site. We've used 50mm PUF panels that actually keep the heat out during summer — tried and tested across Karnataka's construction sites. The interiors are clean, the wiring is sorted, and you can move it whenever your project shifts. Most of our clients use these for site offices or temporary meeting spaces.",
    shortDescription: "Solid 20ft cabin that works as a real office — insulated, wired, ready to use",
    specifications: [
      { label: "Dimensions", value: "20ft x 10ft x 9.5ft" },
      { label: "Floor Area", value: "200 sq ft" },
      { label: "Wall Panels", value: "50mm PUF Insulated" },
      { label: "Flooring", value: "18mm Marine Plywood" },
      { label: "Electrical", value: "Complete wiring with MCB" },
      { label: "Windows", value: "Sliding aluminum with grill" },
    ],
    features: [
      "Handles monsoon and summer heat well",
      "AC point already fitted",
      "Fire-resistant wall panels",
      "Can be loaded on truck and moved easily",
      "We customise layouts based on your needs",
    ],
    // Owner-supplied photo set (Aug 2026) IS the gallery — the older renders/installed shots
    // were removed from display by owner decision (files kept on disk). FIRST image = the FRONT
    // photo: it is also the LCP preload, JSON-LD, OG and Merchant feed image for this feed SKU
    // (POC-PC-20EX, no FEED_IMAGE_POLICY entry). Interior sits last.
    images: [
      "/images/products/executive-portable-cabin-20ft-front-view.webp",
      "/images/products/executive-portable-cabin-20ft-right-side.webp",
      "/images/products/executive-portable-cabin-20ft-side-view.webp",
      "/images/products/executive-portable-cabin-20ft-back-side.webp",
      "/images/products/executive-portable-cabin-20ft-interior.webp",
    ],
    price: 285000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    // Catalog position 2 (owner request 2026-08-16: the new page "not showing under product
    // section") — /products paginates 12/page in ARRAY order, so the tail of this file is the
    // LAST page. Slot 2 puts the card on page 1 while the Executive Portable Cabin keeps the
    // stable first-card LCP preload. Array order also leads the Prefab Building category.
    //
    // Category (owner request 2026-08-16): this is a panel-built prefab structure, not a
    // container conversion — its own product child is described as "prefab building system,
    // not a container" — so it sits under Prefab Building, not Container Offices. Commerce
    // identity is untouched: id 43 / POC-MO-CNTR still key getCommerce(), pricing and the
    // feed, and <g:product_type> is read off the commerce record, not categorySlug.
    id: "43",
    sku: "POC-MO-CNTR",
    name: "Marketing Office",
    slug: "marketing-office",
    category: "Prefab Building",
    categorySlug: "prefab-building",
    description:
      "Marketing office containers that sell before the project does. We build marketing offices out of container modules and deliver them finished — insulated, air-conditioned, tile-floored, lit properly, and wrapped in your project branding inside and out. It arrives on a trailer, gets set down in a morning, and your sales team is closing in it the same week your hoarding goes up. Single-module sales offices, joined sales galleries, and double-storey gallery-plus-office configurations; when the project sells out, the office lifts onto a trailer and launches your next one.",
    shortDescription:
      "Finished container marketing offices for project launches — branded, air-conditioned sales galleries delivered in weeks, not months, and relocatable to your next launch.",
    specifications: [
      /* Owner-supplied footprint of the as-listed ₹84,00,000 compound (2026-08-16). The label reads
       * "Priced Configuration", not "Overall Size", because these rows are submitted to Google as
       * product highlights and details: beside four other layout rows, a bare size could be read as
       * one option among several at the listed price. The four below are therefore labelled as
       * general layout options — they are NOT included at ₹84,00,000. */
      { label: "Priced Configuration", value: "40 ft × 65 ft" },
      { label: "Other layout option — 20 ft single", value: "Plotted layouts — reception + 1 family at a time" },
      { label: "Other layout option — 40 ft single", value: "Single-tower or villa project — reception + 2–3 families" },
      { label: "Other layout option — 2–3 joined", value: "Full sales gallery with model area — walk-in weekend crowds" },
      { label: "Other layout option — stacked (double-storey)", value: "Gallery below, sales team & back office above" },
      { label: "Cooling", value: "Insulated PUF/rockwool panels, canopy roof, split AC standard" },
      { label: "Interior", value: "False ceiling, recessed lighting, vitrified tile or laminate floor" },
      { label: "Branding", value: "Exterior painted or vinyl-wrapped to your project creative" },
      { label: "Glass Front", value: "Optional full-height glazing on the entry face" },
      { label: "Electrical", value: "Concealed wiring, display/screen points, LED + floodlights" },
      { label: "Add-ons", value: "Washroom, pantry, deck/pergola, security cabin, CCTV & networking" },
    ],
    features: [
      "Fabricated off-site and delivered finished, on the timeline set out in your written quotation",
      "Insulated panels, canopy roof and split AC as standard — cool the moment buyers enter",
      "Finished like an interior: false ceiling, tiled floor, glass manager cabin, display walls",
      "Exterior painted or vinyl-wrapped in your project branding, end to end",
      "Optional full-height glass front that reads as a modern sales pavilion",
      "Layouts to match how you sell: single module, joined gallery, or double-storey",
      "Washroom, pantry, covered deck, matched security cabin and CRM wiring add-ons",
      "Relocatable — re-wrap in the next project's branding and launch again",
    ],
    // Hero = the branded three-quarter exterior; interiors and layout shots follow; the
    // double-storey and gallery-hall images match the layout sections of the content page.
    images: [
      "/images/products/marketing-office-main.webp",
      "/images/products/marketing-office-front-branded.webp",
      "/images/products/marketing-office-double-storey.webp",
      "/images/products/marketing-office-elevation.webp",
      "/images/products/marketing-office-interior.webp",
      "/images/products/marketing-office-gallery-hall.webp",
      "/images/products/marketing-office-lounge-view.webp",
      "/images/products/marketing-office-mezzanine.webp",
    ],
    // ₹84,00,000 incl. 18% GST — owner-supplied FINAL customer price (2026-08-16). This legacy
    // field mirrors the commerce base (sellPrice(7118644) = exactly ₹84,00,000); every customer
    // surface renders from productCommerce.ts, never from here.
    price: 7118644,
    priceLabel: "+ 18% GST — Total ₹84,00,000",
    featured: false,
    inStock: true,
  },
  {
    // PRODUCT CHILD of Marketing Office (owner request 2026-08-16): full product page at
    // /products/marketing-office/prefab-marketing-office (parentSlug drives the nested
    // canonical). Sits directly after its parent so the two cards appear together.
    // Category follows its parent into Prefab Building (2026-08-16). This one is the clearest
    // case in the catalogue: its own description opens "isn't a box that arrives on a trailer —
    // it's a building system". Leaving the child under Container Offices while the parent moved
    // would have split a parent/child pair across two categories.
    id: "44",
    sku: "POC-PMO-165",
    name: "Prefab Marketing Office",
    slug: "prefab-marketing-office",
    parentSlug: "marketing-office",
    category: "Prefab Building",
    categorySlug: "prefab-building",
    description:
      "A sales gallery built to your plan, with far less time on site than conventional construction. A prefab marketing office isn't a box that arrives on a trailer — it's a building system: insulated wall panels, a steel truss roof, doors, windows and flooring, all fabricated in our workshop and assembled on your site in far less time than conventional construction. Any footprint, any layout, one large open hall or a warren of cabins — the plan is yours, we build to it. Clear-span width for the scale model and Saturday footfall, ceiling height a container can't give, and access by hand to sites a trailer can't reach. When the project sells out, the same panels unbolt, load onto a truck, and stand up again at your next launch.",
    shortDescription:
      "Prefab sales galleries built to your floor plan — clear-span halls, steel truss roof, insulated panels, assembled on site in far less time than conventional construction, and relocatable to your next launch.",
    specifications: [
      // Owner-supplied footprint of the as-listed ₹1,16,00,000 build (2026-08-16).
      { label: "Overall Size", value: "165 ft × 58 ft" },
      { label: "Single hall", value: "~20 × 20 ft up — plotted layouts, early-stage launch presence" },
      { label: "Hall + cabins", value: "~20 × 40 ft up — apartment launches: gallery, closing rooms, pantry" },
      { label: "Full sales gallery", value: "~30 × 60 ft up — townships and villa projects with weekend crowds" },
      { label: "Custom plan", value: "To your drawing — anything the architect has already imagined" },
      { label: "Structure", value: "Steel frame and truss roof, anti-corrosive primer, industrial paint" },
      { label: "Walls & Roof", value: "PUF or rockwool insulated sandwich panels" },
      { label: "Roof Overhangs", value: "All sides, with verandah depth on the entry face if you want it" },
      { label: "Flooring", value: "Tile, vinyl or laminate" },
      { label: "Windows", value: "Powder-coated aluminium with grills and mesh, placed to your plan" },
      { label: "Electrical", value: "Concealed wiring, MCB board, LED lighting, screen & display points" },
      { label: "Assembly", value: "On-site time depends on the layout (single hall or multi-room gallery) and site readiness" },
    ],
    features: [
      "Clear-span open halls — 20, 30, 40 ft across without walls forced by a module",
      "Built to your floor plan: reception, model gallery, closing cabins, pantry, washrooms",
      "Panels come off a truck by hand — reaches sites a trailer and crane can't",
      "Truss-roof height and wall-to-wall windows that read as a pavilion, not a cabin",
      "Insulated walls and roof, wide shading overhangs, AC sized to the hall volume",
      "External floodlights along the roof line for evening walk-ins",
      "Exterior paint or vinyl wrap in your project's creative, end to end",
      "Unbolts, travels, stands up again — one structure across four or five launches",
    ],
    // Hero = the entrance-frontage exterior; the wide-overhang roofline and screened upper
    // floor follow; the two double-height interiors (hall + entry) close the gallery.
    images: [
      "/images/products/prefab-marketing-office-main.webp",
      "/images/products/prefab-marketing-office-roof-overhangs.webp",
      "/images/products/prefab-marketing-office-exterior-screen.webp",
      "/images/products/prefab-marketing-office-hall-interior.webp",
      "/images/products/prefab-marketing-office-entry-interior.webp",
    ],
    // ₹1,16,00,000 incl. 18% GST — owner-supplied FINAL customer price (2026-08-16). This
    // legacy field mirrors the commerce base (sellPrice(9830508.47) = exactly ₹1,16,00,000);
    // every customer surface renders from productCommerce.ts, never from here.
    price: 9830508.47,
    priceLabel: "+ 18% GST — Total ₹1,16,00,000",
    featured: false,
    inStock: true,
  },
  {
    id: "2",
    sku: "POC-SOC-20ST",
    name: "Standard Site Office Container",
    category: "Site Office Containers",
    categorySlug: "site-office-containers",
    description: "We build these from modified shipping containers — the same ones that survive ocean journeys. Tough as nails, perfect for construction sites where things get rough. Comes with proper insulation so your team isn't roasting inside. We've delivered hundreds of these across Bangalore and surrounding areas.",
    shortDescription: "Tough container office built for real site conditions",
    specifications: [
      { label: "Dimensions", value: "20ft x 8ft x 8.5ft" },
      { label: "Floor Area", value: "160 sq ft" },
      { label: "Frame", value: "Corten Steel" },
      { label: "Insulation", value: "Rockwool 50mm" },
      { label: "Door", value: "Steel security door" },
      { label: "Windows", value: "2x reinforced glass" },
    ],
    features: [
      "Built from shipping container steel",
      "Proper locks and security",
      "Wiring done and ready",
      "Forklift pockets for easy moving",
      "Can stack two high if needed",
    ],
    images: [
      "/images/products/standard-site-office-container-hero-1280.webp",
      "/images/products/standard-site-office-container-left.webp",
      "/images/products/standard-site-office-container-right.webp",
      "/images/products/standard-site-office-container-rear.webp",
      "/images/products/standard-site-office-container-rear-right.webp",
    ],
    price: 340000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "3",
    sku: "POC-CO-40MD",
    name: "Modern Container Office",
    category: "Container Offices",
    categorySlug: "container-offices",
    description: "This isn't your typical container — we've fitted it out like a proper modern office. Glass facade option, split AC already installed, acoustic panels so you can actually take calls without shouting. Popular with startups who want something different without the permanent construction hassle.",
    shortDescription: "Container transformed into a sleek modern workspace",
    specifications: [
      { label: "Dimensions", value: "40ft x 8ft x 9.5ft" },
      { label: "Floor Area", value: "320 sq ft" },
      { label: "Ceiling", value: "Acoustic panels" },
      { label: "Flooring", value: "Vinyl wood finish" },
      { label: "HVAC", value: "Split AC included" },
      { label: "Lighting", value: "LED panel lights" },
    ],
    features: [
      "Full glass front available",
      "Network cables already run",
      "Quiet enough for video calls",
      "Attached washroom option",
      "Reception counter can be added",
    ],
    images: [
      "/images/products/modern-container-office-40ft-front.webp",
      "/images/products/modern-container-office-40ft-installation.webp",
      "/images/products/modern-container-office-40ft-left-back.webp",
      "/images/products/modern-container-office-40ft-left-side.webp",
      "/images/products/modern-container-office-40ft-right-side.webp",
    ],
    price: 1600000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "4",
    sku: "POC-PH-2BHK",
    name: "Family Prefab Home 2BHK",
    category: "Prefab Homes",
    categorySlug: "prefab-homes",
    description: "We started making these when clients asked for something more permanent but without the year-long construction timeline. Full 2BHK — two bedrooms, hall, kitchen, bathroom. Installed on site once the foundation is ready; installation time depends on the layout and site readiness. Good for farmhouses, resort accommodations, or when you need a home fast.",
    shortDescription: "Complete 2BHK home, factory-built and installed on site",
    specifications: [
      { label: "Total Area", value: "800 sq ft" },
      { label: "Bedrooms", value: "2" },
      { label: "Bathrooms", value: "1" },
      { label: "Kitchen", value: "Modular fitted" },
      { label: "Structure", value: "Light gauge steel" },
      { label: "Roof", value: "Insulated metal" },
    ],
    features: [
      "Everything included — turnkey",
      "Lower electricity bills than brick homes",
      "On-site installation time depends on the layout and site readiness",
      "Structural warranty as set out on our Warranty page",
      "Pick your own interiors",
    ],
    images: [
      "/images/products/family-prefab-home-2bhk-rear.webp",
      "/images/products/family-prefab-home-2bhk-glass-facade.webp",
      "/images/products/family-prefab-home-2bhk-right-side.webp",
      "/images/products/family-prefab-home-2bhk-front-deck.webp",
      "/images/products/family-prefab-home-2bhk-interior.webp",
    ],
    price: 1800000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "5",
    sku: "POC-PT-4UT",
    name: "Portable Toilet Block - 4 Unit",
    category: "Portable Toilet Cabins",
    categorySlug: "portable-toilet-cabins",
    description: "Let's be honest — site toilets are usually terrible. We built these to be different. Proper ceramic fittings, exhaust fans that work, easy to clean surfaces. Four units with separate sections. Used at construction sites, outdoor events, even some factories.",
    shortDescription: "4 clean toilet units with real sanitary fittings",
    specifications: [
      { label: "Dimensions", value: "20ft x 8ft x 8ft" },
      { label: "Units", value: "4 toilets" },
      { label: "Water Tank", value: "500L overhead" },
      { label: "Septic Tank", value: "1000L" },
      { label: "Fittings", value: "Ceramic sanitaryware" },
      { label: "Ventilation", value: "Exhaust fans" },
    ],
    features: [
      "Surfaces that wipe clean easily",
      "No bad smells — ventilation sorted",
      "Wheelchair accessible option",
      "Low-flow taps and flushes",
      "LED lighting inside",
    ],
    images: [
      "/images/products/portable-toilet-block-4unit-front.webp",
      "/images/products/portable-toilet-block-4unit-left-side.webp",
      "/images/products/portable-toilet-block-4unit-right-angle.webp",
      "/images/products/portable-toilet-block-4unit-back.webp",
      "/images/products/portable-toilet-block-4unit-interior.webp",
    ],
    price: 580000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "6",
    sku: "POC-SC-6GD",
    name: "Guard Security Cabin",
    category: "Security Cabins",
    categorySlug: "security-cabins",
    description: "Compact cabin for your security guard — windows on all four sides so they can see everything. Built-in desk for the register, storage underneath for their stuff. We've installed these at factories, apartment complexes, and parking lots across the city.",
    shortDescription: "Compact guard cabin with 360° visibility",
    specifications: [
      { label: "Dimensions", value: "20ft x 10ft x 8ft" },
      { label: "Windows", value: "4-side sliding glass" },
      { label: "Desk", value: "Built-in workstation" },
      { label: "Lighting", value: "LED tube lights" },
      { label: "Electrical", value: "15A socket points" },
      { label: "Roof", value: "Insulated with slope" },
    ],
    features: [
      "Can see in all directions",
      "Handles rain and sun",
      "Lockable storage space",
      "AC can be added",
      "Move it with a pickup truck",
    ],
    images: [
      "/images/products/guard-security-cabin-front.webp",
      "/images/products/guard-security-cabin-angle.webp",
      "/images/products/guard-security-cabin-left-side.webp",
      "/images/products/guard-security-cabin-back.webp",
      "/images/products/guard-security-cabin-interior.webp",
    ],
    price: 480000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "7",
    sku: "POC-PC-40BH",
    name: "Portable Cabin 40ft Bunkhouse",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "When you have a team staying on site, they need proper rest. This 40ft bunkhouse sleeps 8-12 people with actual beds, not just floor mats. Attached bathroom with shower, small pantry area for making chai. We've set these up at remote project sites and mining locations.",
    shortDescription: "40ft accommodation for 8-12 workers with bathroom",
    specifications: [
      { label: "Dimensions", value: "40ft x 10ft x 9.5ft" },
      { label: "Capacity", value: "8-12 persons" },
      { label: "Bunks", value: "6 double bunks" },
      { label: "Bathroom", value: "Attached with shower" },
      { label: "Kitchen", value: "Pantry area" },
      { label: "AC", value: "2 x 1.5 ton split" },
    ],
    features: [
      "Meets worker welfare requirements",
      "Fire extinguisher and smoke detector",
      "Locker for each person",
      "Common sitting area",
      "Emergency exit on both ends",
    ],
    // First image = the owner-approved Google Shopping photo (#388): the single 40 ft x 10 ft
    // metal-clad cabin with no printed text (owner, 1 Dec 2026). "-front" (a timber garden pod, a
    // different model) is NOT in this gallery or its structured data; the file stays in
    // public/images/products/ (product cards and the cart thumbnail still use it via
    // productImages.ts, left for a separate review).
    images: [
      "/images/products/portable-cabin-40ft-bunkhouse-side.webp",
      "/images/products/portable-cabin-40ft-bunkhouse-angle.webp",
      "/images/products/portable-cabin-40ft-bunkhouse-dimensions.webp",
      "/images/products/portable-cabin-40ft-bunkhouse-rear-utilities.webp",
    ],
    price: 965000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "9",
    sku: "POC-PC-PORTA",
    name: "Porta Cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "A porta cabin is a steel-framed, insulated, factory-manufactured modular structure designed for quick assembly, easy transportation, and reuse across multiple sites. Available for site offices, accommodation, security, sanitation, and commercial applications across India.",
    shortDescription: "Portable, prefabricated modular cabin for offices, accommodation & more",
    specifications: [
      { label: "Dimensions", value: "L 40ft x W 12ft x H 9ft" },
      { label: "Frame", value: "MS steel (ISMC, RHS, SHS)" },
      { label: "Wall Panels", value: "40–50mm PUF/EPS/Rockwool sandwich panels" },
      { label: "Roofing", value: "Sloped PPGI sheets or insulated panels" },
      { label: "Flooring", value: "16–19mm marine plywood with vinyl/laminate" },
      { label: "Doors", value: "Powder-coated steel or flush doors" },
      // Grills confirmed standard by the owner (2026-12-02). That the gallery images do not show
      // them is said once, in the gallery note (productGalleryNotes), not in this spec row.
      { label: "Windows", value: "Aluminium or uPVC with MS grills (fitted as standard)" },
      { label: "Electrical", value: "MCB-protected circuits, LED lights, AC provision" },
    ],
    features: [
      "Optional on-site installation, added at checkout",
      "Easy relocation between project sites",
      "Thermal insulation for Indian climate",
      "Fully customizable layouts and finishes",
    ],
    // Four of the five are EDITED renders (owner, 2026-12-02): the lettering on a third-party-style
    // wall nameplate is blurred so the plate reads blank; nothing else in the image changed. They are
    // served under new "-v2" file names, so no browser, server or Merchant cache can keep showing the
    // old version under the same URL. The original files stay in public/images/products unchanged.
    images: [
      "/images/products/porta-cabin-front-v2.webp",
      "/images/products/porta-cabin-side.webp",
      "/images/products/porta-cabin-rear-v2.webp",
      "/images/products/porta-cabin-interior-office-v2.webp",
      "/images/products/porta-cabin-interior-kitchen-v2.webp",
    ],
    price: 1400000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "10",
    sku: "POC-CO-GEN",
    name: "Container Office",
    category: "Container Offices",
    categorySlug: "container-offices",
    description: "The way businesses approach workspace infrastructure has shifted dramatically. Our container offices deliver functional, professional workspaces in a fraction of the time and cost of conventional buildings. From metro construction sites in Mumbai to logistics parks in Gujarat, these modular workspaces are the preferred choice for organizations that need to move fast without compromising on quality.",
    shortDescription: "Modern workspace solution — rapid deployment, fully customizable, relocatable",
    /* The configuration sold at the fixed price (owner, 2026-12-04): 25 ft x 14 ft, 350 sq ft.
     * The external height is NOT stated: this row said "H 9 ft", the family standard is 8 ft 6 in,
     * and neither is confirmed for this unit; it is added only once verified (job card, drawing,
     * quotation or measurement). Other sizes — 20 ft x 8 ft, custom sizes, and the separate
     * 40 ft x 8 ft Modern Container Office — are listed under the table as enquiry options
     * (src/data/productEnquirySizes.ts), not in this table. */
    specifications: [
      { label: "Dimensions", value: "L 25 ft x W 14 ft" },
      { label: "Floor Area", value: "350 sq ft" },
      { label: "Frame", value: "High-tensile MS / Corten steel" },
      { label: "Wall Panels", value: "50mm PUF / EPS / Rockwool sandwich panels" },
      { label: "Flooring", value: "Vinyl or laminate finish on cement board" },
      { label: "Electrical", value: "Concealed copper wiring, MCB board, LED lighting" },
      { label: "HVAC", value: "Split AC sized to container volume" },
      { label: "Windows", value: "Powder-coated aluminium or uPVC with glass" },
    ],
    features: [
      "Dispatched within 7–10 working days of order confirmation",
      "Fully relocatable across project sites",
      "Reusable across multiple project cycles",
      "Integrates solar panels, LED & energy-efficient systems",
      "Wind-resistant, weatherproof all-steel construction",
    ],
    // 2026-12-01 owner decision: the previous five renders showed a dark timber/composite-clad
    // garden module, not an MS steel container office. These owner-supplied steel container-office
    // images show the right construction but a standard container body, not the 25 × 14 ft unit,
    // so each is labelled "Reference image" with a gallery note (productImageCaptions.ts) and
    // shown whole (productGalleryFit "contain"), as on the MS Container Office Cabin page. They are
    // not grounds for releasing POC-CO-GEN to the Merchant feed (merchantFeedPolicy.ts): that still
    // needs a photograph of an actual 25 × 14 ft unit.
    images: [
      "/images/products/container-office-3.webp",
      "/images/products/container-office-5.webp",
      "/images/products/container-office-2.webp",
      "/images/products/container-office-1.webp",
      "/images/products/container-office-4.webp",
    ],
    price: 1200000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "8",
    sku: "POC-PH-3LUX",
    name: "Luxury Prefab Villa G+1 Floors",
    category: "Prefab Homes",
    categorySlug: "prefab-homes",
    description: "Our top-end offering — 3 bedrooms, 2 bathrooms, big living room, full kitchen. We use premium wood finishes, proper ceiling height so it doesn't feel cramped. Suited to farmhouses and resort projects. Looks like a real home because it is one.",
    shortDescription: "Premium 3BHK villa with high-end finishes",
    specifications: [
      // Owner-supplied overall size (2026-08-19). 60 x 25 = 1,500 sq ft, which matches the
      // area figure this SKU was already priced against.
      { label: "Overall Size", value: "60 ft x 25 ft" },
      { label: "Total Area", value: "1,500 sq ft" },
      { label: "Bedrooms", value: "3" },
      { label: "Bathrooms", value: "2" },
      { label: "Living Room", value: "300 sq ft" },
      { label: "Deck", value: "Wraparound porch" },
      { label: "Ceiling Height", value: "10ft" },
      // Owner-supplied construction (2026-08-19). Thickness was not stated for the glasswool and
      // is deliberately NOT guessed here; frame sections, roof build-up and the first-floor deck
      // are still outstanding.
      { label: "External Wall", value: "ACP cladding" },
      { label: "Internal Finish", value: "WPC / PVC" },
      // Frame + roof build-up supplied by the owner 2026-08-19 as SHEET / SECTION THICKNESSES.
      // The frame MATERIAL (MS / GI) was not stated and is not assumed here.
      { label: "Structural Frame", value: "4 mm base frame, 2 mm top framing, 1.2 mm exterior framing" },
      { label: "Roof Structure", value: "1.2 mm" },
      { label: "Ceiling Finish", value: "MDF" },
      { label: "Insulation", value: "Glasswool 25 mm" },
      { label: "Roof Insulation", value: "Glasswool" },
      { label: "Flooring", value: "Tiles" },
    ],
    features: [
      "Real wood finish interiors",
      "Smart home wiring ready",
      "Solar panel mounting points",
      "Full modular kitchen included",
      "Garden landscaping available",
    ],
    /* Owner-supplied render set (2026-08-19), replacing the placeholder. Exterior first: the
     * FIRST entry is the LCP preload, the JSON-LD image, the OG image AND the Merchant feed's
     * primary image, so it must show the whole building rather than a room. All five were checked
     * by eye for baked-in text, logos and watermarks before being added. */
    images: [
      "/images/products/luxury-prefab-villa-g1-front-elevation.webp",
      "/images/products/luxury-prefab-villa-g1-hillside-view.webp",
      "/images/products/luxury-prefab-villa-g1-corner-pool.webp",
      "/images/products/luxury-prefab-villa-g1-poolside-living.webp",
      "/images/products/luxury-prefab-villa-g1-interior-living.webp",
    ],
    price: 3600000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "11",
    sku: "POC-PC-MSPC",
    name: "MS Portable Cabins",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    slug: "ms-portable-cabin",
    // Year-free since 2026-11-25 (product SEO pass): "for 2024–2025 buyers" dated the copy on every
    // card that shows it (/products and all category grids) and in <g:description>; "price ranges"
    // is gone too — this SKU is sold at one fixed GST-inclusive price.
    description: "Mild steel (MS) portable cabins built in India: how they are constructed, standard sizes, applications, customisation options and installation guidance.",
    shortDescription: "Insulated mild steel portable cabins: construction, sizes and uses",
    specifications: [
      { label: "Popular Sizes", value: "8x20 ft, 10x20 ft, 10x30 ft, 40x10 ft" },
      { label: "Frame Material", value: "MS C-channel 75x40 mm or RHS 50x50x3 mm" },
      { label: "Wall Panels", value: "1.5–2 mm MS sheet with 30–50 mm insulation" },
      { label: "Roofing", value: "Sloping MS roof with insulation and EPDM waterproofing" },
      { label: "Flooring", value: "18 mm cement board with 2 mm vinyl finish" },
      { label: "Windows", value: "Aluminium sliding windows with tinted glass" },
      { label: "Electrical", value: "6–10 points per 200 sq ft with MCB and LED lights" },
      { label: "Paint System", value: "Epoxy zinc phosphate primer with PU top coat" },
      { label: "Applications", value: "Office, security, labour accommodation, toilet, classroom" },
    ],
    features: [
      "Ready-to-use deployment with fast factory-built installation",
      "Relocatable structure for repeated use across project sites",
      "Custom layouts, finishes, windows, branding, and utilities",
      "Cost-efficient alternative to permanent construction",
      "Suitable for offices, security cabins, bunk houses, toilets, and classrooms",
    ],
    images: [
      "/images/products/ms-portable-cabin-front.webp",
      "/images/products/ms-portable-cabin-side.webp",
      "/images/products/ms-portable-cabin-back.webp",
      "/images/products/ms-portable-cabin-angle.webp",
      "/images/products/ms-portable-cabin-interior.webp",
    ],
    price: 440000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    /* STEEL PORTABLE CABIN (owner content + six renders supplied 2026-09-04).
     *
     * Sits immediately after MS Portable Cabin (id 11) because the two are deliberately
     * paired: this page is the broad "steel portable cabin" hub and links out to id 11 as
     * the standard MS build and to Steel Portable Office Container (id 28) as the
     * container-grade option, so the three support each other instead of competing.
     *
     * PRICE: the owner's content states ₹5,19,200 incl. 18% GST for the 20 × 10 ft build.
     * sellPrice(440000) = 519200 exactly, so basePrice is 440000 — the same base as id 11,
     * which is the same cabin sold under its material name. Because the two offers are
     * identical in price and specification, this SKU is held OUT of the automated Merchant
     * feed (see merchantFeedPolicy.ts) until the owner confirms how the two should be
     * distinguished for Shopping. It stays fully purchasable on-site.
     *
     * URL FOLDED INTO MS PORTABLE CABIN (owner brief 2026-12-04): the owner confirmed the two are
     * the same product, and /products/steel-portable-cabin now 301s to /products/ms-portable-cabin
     * (src/data/redirectedProducts.ts), which keeps the one Shopping offer (POC-PC-MSPC). THIS
     * RECORD IS KEPT ON PURPOSE — do not delete it as "unused": cart lines, checkout, the Razorpay
     * order route and order history resolve products by this static id, so a cart or order that
     * already holds the Steel cabin keeps its name and price. Listings and the sitemap leave it out.
     */
    id: "46",
    sku: "POC-PC-STEEL",
    name: "Steel Portable Cabin",
    slug: "steel-portable-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description:
      "Factory-built steel cabins for site offices, staff rooms, security posts and worker housing — delivered ready to use anywhere in India. The whole cabin is built in our factory — welded MS frame, insulated walls, sloping roof, flooring, wiring, doors and windows — then loaded onto a truck and placed on your site, arriving finished rather than built on site. A steel cabin takes monsoon rain, dust, forklifts brushing past and repeated crane lifts in its stride. When one site finishes, the same cabin goes on a truck to the next one.",
    shortDescription:
      "Factory-built insulated steel cabin, priced here as the 20 × 10 ft build — site offices, staff rooms, security posts and worker housing, delivered ready to use.",
    specifications: [
      { label: "Priced Configuration", value: "20 ft × 10 ft × 8.5 ft — 200 sq ft" },
      { label: "Structural Frame", value: "Welded MS C-channel 75 × 40 mm or RHS 50 × 50 × 3 mm, galvanised C and Z purlins" },
      { label: "Wall Panels", value: "1.5–2 mm MS sheet outside, 30–50 mm glass wool or rock wool insulation, interior finish sheet" },
      { label: "Roof", value: "Sloping insulated MS roof with EPDM waterproofing" },
      { label: "Flooring", value: "18 mm cement board base with 2 mm vinyl finish" },
      { label: "Windows", value: "Aluminium sliding 3 × 4 ft, tinted glass, mosquito mesh on request" },
      { label: "Doors", value: "MS flush door 3 × 7 ft with lock, handle and stopper" },
      { label: "Electricals", value: "6–10 points per 200 sq ft, concealed wiring, MCB board, LED lights, modular switches" },
      { label: "Paint System", value: "Epoxy zinc phosphate primer + PU topcoat, in the colour of your choice" },
      { label: "Standard Sizes Built", value: "10 × 8, 20 × 8, 20 × 10, 30 × 10 and 40 × 10 ft" },
      // Labelled door-to-door on purpose: the template renders a "Dispatch: Within 7–10 working
      // days" chip from DISPATCH_WORKING_DAYS, and JSON-LD handlingTime carries the same 7–10. An
      // unqualified "Lead Time" beside it read as a contradiction; door-to-door is dispatch + transit.
      { label: "Door-to-Door Lead Time", value: DOOR_TO_DOOR_LEAD_TIME },
    ],
    features: [
      "Built complete in the factory — frame, walls, roof, floor, wiring, doors and windows",
      "Takes site conditions: monsoon rain, dust, knocks and repeated crane lifts",
      "Relocatable — the same cabin moves from site to site across a decade of projects",
      "30–50 mm wall and roof insulation, so air conditioning actually works inside it",
      "Fixed price and a fixed delivery window — no site delays, no surprises in the bill",
      "Customisable: partitions, attached toilet or pantry, extra doors, windows and G+1 stacking",
      "Checked for square, weld quality, wiring and water-tightness before it leaves the factory",
    ],
    /* Gallery order: front elevation (hero, also the card / OG / feed image) → angled
       exterior showing full length → fitted-out interior → blank side and rear with
       ventilation louvres → the ventilated site-unit finish → roof plan. */
    images: [
      "/images/products/steel-portable-cabin/steel-portable-cabin-front.webp",
      "/images/products/steel-portable-cabin/steel-portable-cabin-angled-exterior.webp",
      "/images/products/steel-portable-cabin/steel-portable-cabin-interior-office.webp",
      "/images/products/steel-portable-cabin/steel-portable-cabin-side-rear.webp",
      "/images/products/steel-portable-cabin/steel-portable-cabin-ventilated-unit.webp",
      "/images/products/steel-portable-cabin/steel-portable-cabin-roof.webp",
    ],
    // Legacy mirror of the commerce base — every customer surface renders from
    // productCommerce.ts via sellPrice(), never from here. sellPrice(440000) = ₹5,19,200.
    price: 440000,
    priceLabel: "+ 18% GST — Total ₹5,19,200",
    featured: true,
    inStock: true,
  },
  {
    id: "12",
    sku: "POC-CSC-2040",
    // Renamed from "20ft & 40ft Storage Container" (owner, Aug 2026): the fixed price buys the
    // 20 ft unit, so the 40 ft mention read as a second size the price didn't cover. Explicit
    // slug keeps the long-standing URL (it also has a 301 pointing at it in next.config.ts).
    name: "20ft Storage Container – Corten Steel",
    slug: "20ft-40ft-storage-container-corten-steel",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    description: "Heavy-duty cargo storage container built to handle the toughest storage demands. Standard 20ft size with Corten steel construction for maximum weather resistance. Ideal for secure on-site material storage, warehousing, and logistics. These containers feature reinforced flooring, lockable cargo doors, and anti-corrosion treatment — ready to deploy at construction sites, factories, ports, and commercial facilities across India.",
    shortDescription: "20ft steel storage container — secure, weatherproof, relocatable",
    /* 20 ft only (owner, Oct 2026): the fixed price buys the 20 ft unit, so the 40 ft figures
       ("/ 40ft x 8ft x 8.5ft", "/ 320 sq ft", "Up to 30,000 kg (40ft)") were removed. These rows
       also feed g:product_highlight / g:product_detail in the Merchant feed. The size and floor
       area are the standard ISO 668 20 ft dry container and match what the site states elsewhere
       for 20 ft: external 6.06 x 2.44 x 2.59 m, internal about 5.90 x 2.35 x 2.39 m (about
       149 sq ft) (cityPages.ts).
       Load Capacity is deliberately NOT a number. The owner requires the payload and max gross
       weight to be confirmed against the supplied container's CSC plate or the manufacturer's
       documentation, and neither was available. Replace the row with the rated figures once
       they are confirmed. */
    specifications: [
      { label: "Sizes Available", value: "20ft x 8ft x 8.5ft" },
      { label: "Floor Area", value: "160 sq ft external (about 149 sq ft inside)" },
      { label: "Frame", value: "Corten steel (weathering steel)" },
      { label: "Flooring", value: "28mm marine-grade plywood" },
      { label: "Doors", value: "Double-leaf lockable cargo doors" },
      { label: "Roof", value: "Corrugated steel, watertight sealed" },
      { label: "Coating", value: "Anti-corrosion primer + industrial enamel" },
      { label: "Load Capacity", value: "Depends on the supplied container — please confirm the rated payload with us before ordering" },
    ],
    features: [
      "Corten steel construction for extreme durability",
      "Watertight and weatherproof sealed structure",
      "Double-leaf lockable doors for security",
      "Forklift pockets for easy handling and relocation",
      "Stackable up to 3 units high",
      "Customisable with shelving, lighting & ventilation",
    ],
    /* Owner-approved 20 ft renders (issue #100), copied from the Shipping Container in Athipattu
       page (PR #93). They replace a photo of a 40 ft box on a trailer that showed a leasing
       company's container number (TGHU 911633 9) and a truck plate. All three measure as a 20 ft
       x 8 ft x 8 ft 6 in box. The side elevation has one background marking removed; the
       container itself is untouched. images[0] is the card, page, og:image, JSON-LD and Merchant
       feed image and must stay identical to productImages.ts. */
    images: [
      "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-three-quarter.webp",
      "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-front.webp",
      "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-side-elevation.webp",
    ],
    price: 185000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "14",
    sku: "POC-SC-40HC",
    // Renamed from "New & Used Shipping Container for Sale in India" (owner, Aug 2026):
    // the fixed price buys the 20 ft GP unit, so the multi-size framing was narrowed to
    // match. Slug override keeps the canonical URL.
    name: "Shipping Container GP",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    slug: "shipping-container-for-sale",
    description: "Shipping containers for sale in India for storage, site offices, and modular buildings. Available in 20 ft with delivery, installation, and custom conversion support.",
    shortDescription: "New and used shipping containers for storage, offices, and modular projects",
    specifications: [
      { label: "Formats", value: "20 ft GP" },
      { label: "Primary Use", value: "Storage, site office, modular building, cargo support" },
      // "ISO-grade" and "certified" removed 2026-12-04: no record shows a grade or certification.
      { label: "Structure", value: "Corrugated steel container shell" },
      { label: "Coverage", value: "Pan-India supply, delivery, and installation support" },
      { label: "Condition Options", value: "Used storage grade / wind-and-water tight / one-trip / converted" },
      { label: "Customization", value: "Doors, windows, insulation, electrical, plumbing, interior fit-out" },
      { label: "Condition Options", value: "New and used 20 ft units — this listing is priced above" },
      { label: "Applications", value: "Storage, offices, homes, cafés, accommodation, security cabins" },
    ],
    features: [
      // 2026-12-04: was "20 ft, 40 ft, and high cube containers available". The fixed price buys the
      // 20 ft GP unit (commerce size "20 ft GP"); other formats are quoted separately (same wording as
      // POC-CC-FS, owner 2026-12-03). The SKU code keeps "40HC" because it is the item's identity.
      "This listing is one 20 ft GP container; 40 ft GP, 40 ft High Cube, and other formats are quoted separately",
      "Suitable for storage, offices, labour blocks, and modular buildings",
      "Available in used, one-trip, and converted grades",
      "Delivery and installation support across major Indian cities",
      "Can be customized with insulation, doors, windows, and electrical fit-out",
      "Backed by fabrication capability for turnkey container solutions",
    ],
    images: ["/placeholder.svg"],
    price: 135000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "17",
    sku: "POC-CC-FS",
    // Renamed from "Cargo Container – Buy, Rent or Convert" (Aug 2026, owner GMC correction):
    // a FEED item must read as a straightforward sale offer — no rental framing on the card,
    // cart line or landing page. The slug override below keeps the URL unchanged.
    name: "Cargo Container for Sale",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    slug: "cargo-container-for-sale",
    // Owner confirmed 2026-12-03: the listed price buys ONE used, cargo-worthy 20 ft container. The
    // description and the first spec rows say so (they become the feed's description, highlights
    // and details); other sizes and grades are kept, marked as quoted separately.
    description: "One used, cargo-worthy 20 ft cargo container for storage, transport, and modular conversions. New, one-trip, and other sizes (10 ft, 30 ft, 40 ft GP, 40 ft HC, and reefer) are quoted separately, with pan-India supply.",
    shortDescription: "Buy cargo containers across India with delivery and fabrication support",
    specifications: [
      { label: "Size", value: "20 ft" },
      { label: "Condition", value: "Used, cargo-worthy" },
      { label: "Construction", value: "Corten steel shell with marine plywood or chequered steel flooring" },
      { label: "Applications", value: "Storage, transport, office conversion, homes, cafés, labour accommodation" },
      { label: "Supply Model", value: "Outright sale and turnkey conversion" },
      { label: "Coverage", value: "Pan-India delivery from major ports and inland depots" },
      { label: "Other Sizes & Grades", value: "10 ft fabricated / 30 ft custom / 40 ft GP / 40 ft HC; new, one-trip, wind & water tight and as-is: quoted separately" },
    ],
    features: [
      "This listing is one used, cargo-worthy 20 ft container; new, one-trip, and other sizes are quoted separately",
      "Suitable for storage, shipping, offices, homes, and modular infrastructure",
      "Pan-India transport, unloading, and installation coordination",
      "In-house conversion for insulated offices and prefab structures",
      "Bulk supply support for contractors, factories, institutions, and government buyers",
      "Available on outright purchase with turnkey conversion support",
    ],
    images: ["/placeholder.svg"],
    price: 125000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "18",
    sku: "POC-SC-RENT",
    name: "Shipping Container Rental",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    description: "Shipping container rental in India for storage, site offices, labour accommodation, container cafés, and modular project spaces. Available in 10 ft, 20 ft, 40 ft, and 40 ft High Cube formats with flexible monthly terms and delivery support.",
    shortDescription: "Rent shipping containers for storage, offices, accommodation, and modular site use across India",
    specifications: [
      { label: "Rental Sizes", value: "10 ft / 20 ft / 40 ft / 40 ft High Cube" },
      { label: "Rental Terms", value: "From 1 month to 5 years depending on project profile" },
      { label: "Primary Use", value: "Storage, offices, labour accommodation, cafés, classrooms, security cabins" },
      { label: "Condition Options", value: "New / one-trip / cargo-worthy used / wind & water tight" },
      { label: "Fit-Out Options", value: "Insulation, windows, doors, electrical, AC provision, washroom, branding" },
      { label: "Monthly Rent", value: "₹14,000 + 18% GST for the 20 ft unit (booked online as the first month)" },
      { label: "Coverage", value: "Pan-India delivery with crane and trailer coordination" },
      { label: "Commercial Model", value: "Monthly rental, long-term lease, and rent-plus-buy options" },
    ],
    features: [
      "Fast deployment for project storage, offices, and accommodation",
      "Flexible lease terms for short-term and long-term requirements",
      "Available as plain storage units or fitted modular spaces",
      "Pan-India logistics support with delivery and pickup coordination",
      "Condition-inspected stock with documented handover process",
      "Ideal for EPC contractors, factories, logistics yards, schools, and events",
    ],
    images: ["/placeholder.svg"],
    price: 14000,
    priceLabel: "Starting Monthly Rent (Transport, GST & Setup Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "15",
    sku: "POC-SOC-CSPO",
    name: "Construction Site Portable Office",
    category: "Site Office Containers",
    categorySlug: "site-office-containers",
    /* Owner, 2026-12-08: this listing sells the same build as the Standard Site Office Container
     * (id 2, POC-SOC-20ST) at the same price, so the description, specification rows and features
     * below are that record's own text, not new claims. The old rows offered ranges (20 / 40 /
     * 55 ft; MS frame, panel or container; PUF or rockwool) that no single unit matched.
     * Owner, 2026-12-08 (approving #435): flooring, electrics and extras are listed as included only
     * once confirmed, so the SOC-20ST feature "Wiring done and ready" is NOT repeated here. */
    description: "A 20 ft x 8 ft x 8.5 ft construction site portable office, built from a modified shipping container in Corten steel and insulated with 50 mm rockwool. It is the same build as our Standard Site Office Container, at the same price, and gives contractors, developers, EPC firms and infrastructure teams a ready project office for planning, billing, meetings and documentation on site. 40 ft units, custom sizes and fit-outs such as toilets or a pantry are built to order and quoted separately.",
    shortDescription: "20 ft Corten steel container office for project control, meetings and daily coordination",
    specifications: [
      { label: "Dimensions", value: "20ft x 8ft x 8.5ft" },
      { label: "Floor Area", value: "160 sq ft" },
      { label: "Frame", value: "Corten Steel" },
      { label: "Insulation", value: "Rockwool 50mm" },
      { label: "Door", value: "Steel security door" },
      { label: "Windows", value: "2x reinforced glass" },
      { label: "Primary Use", value: "Project office, manager cabin, meeting room, office + storage" },
    ],
    features: [
      "Built from shipping container steel",
      "Proper locks and security",
      "Forklift pockets for easy moving",
      "Can stack two high if needed",
    ],
    images: ["/placeholder.svg"],
    price: 340000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "19",
    sku: "POC-SOC-MFR",
    name: "Site Office Container Manufacturers",
    category: "Site Office Containers",
    categorySlug: "site-office-containers",
    description: "Site office container manufacturers in India delivering prefabricated workspace solutions for construction, infrastructure, industrial, logistics, and real estate projects. These factory-built site office containers are designed for rapid deployment, thermal comfort, structural safety, and long-term reuse across demanding Indian project environments.",
    shortDescription: "Prefabricated site office containers for project offices, modular complexes, and turnkey workspace setups",
    specifications: [
      { label: "Popular Sizes", value: "10 ft / 20 ft / 40 ft / joined modular office blocks" },
      // "IS-grade" / "IS-marked" removed 2026-12-04: no record names a grade or BIS mark.
      { label: "Structure", value: "MS frame with insulated wall and roof systems" },
      { label: "Insulation", value: "PUF / rock wool / glass wool sandwich panel options" },
      { label: "Interior Options", value: "Workstations, partitions, toilet, pantry, storage, executive fit-out" },
      { label: "Electrical", value: "MCB DB, copper wiring, LED lights, AC provision" },
      { label: "Mobility", value: "Crane-liftable, transport-ready, reusable across projects" },
      { label: "Applications", value: "Construction, EPC, mining, logistics, real estate, government projects" },
    ],
    features: [
      "Factory-built site offices delivered ready for use",
      "Available in standard, executive, and multi-container complex formats",
      "Thermally insulated and weather-ready for Indian conditions",
      "Customizable with toilets, pantry, branding, and premium interiors",
      "Reusable across multiple projects with strong residual value",
      "Ideal for contractors, developers, industrial clients, and institutions",
    ],
    images: ["/placeholder.svg"],
    price: 280000,
    priceLabel: "Starting Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "13",
    sku: "POC-PC-PREFAB",
    name: "Prefabricated Portable Cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "High-quality prefabricated portable cabins designed for rapid deployment and long-term durability. These factory-built modular structures feature mild steel frame construction with insulated wall panels, offering versatile solutions for site office, accommodation units, security cabins, and storage units. Built with precision engineering and weather resistance materials for reliable performance across construction sites, industrial facilities, and commercial buildings.",
    shortDescription: "Factory-built modular cabin — quick install, weather-resistant, customizable",
    /* #107 Q7, owner 2026-12-16: ₹3,24,500 buys the build the PAGE describes
       (PrefabricatedPortableCabinContent: welded MS C-channel or RHS frame, MS / GI / PPGI sheet
       walls with 30–50 mm glass wool or rock wool, 18 mm cement board with 2 mm vinyl, PUF walls as
       an upgrade). These rows and features said "hot-dip galvanized framework", "PUF sandwich
       panels", "marine plywood" and "up to 40dB"; the rows reach the Merchant feed (product details
       and highlights), so they now state the page's build, and the unsupported 40 dB figure is gone.
       This page's Product JSON-LD carries no spec rows or features. */
    specifications: [
      { label: "Frame", value: "Welded MS C-channel 75 × 40 mm or RHS 50 × 50 × 3 mm, galvanised C and Z roof purlins" },
      { label: "Wall Panels", value: "1.5–2 mm MS sheet (or GI / PPGI) with an inner lining; PUF panel walls as an upgrade" },
      { label: "Sizes Available", value: "8x10 sq ft to 40x12 ft (L x W)" },
      { label: "Insulation", value: "30–50 mm glass wool or rock wool in the walls and roof" },
      { label: "Flooring", value: "18 mm cement board with 2 mm vinyl finish" },
      { label: "Doors", value: "Powder-coated steel or flush doors" },
      { label: "Windows", value: "Aluminium sliding with security grills" },
      { label: "Electrical", value: "Plug-and-play fittings, MCB protected" },
    ],
    features: [
      /* Was "2-4 hour on-site assembly — no foundation needed". That contradicted the page
         rewritten on 2026-09-05, whose whole point is that the cabin arrives FINISHED and is
         placed in a single lift — "some suppliers mean a kit of panels a crew bolts together
         on your land; we don't". Features render on the page AND in the Product JSON-LD, so
         the two cannot disagree. The no-foundation half was true and is kept. */
      "Arrives finished and placed in one crane lift — no on-site assembly, no foundation",
      "Epoxy zinc phosphate primer and PU topcoat on every steel surface",
      "Multiple layout options — partitioned, open, or multi-room",
      "Insulated walls and roof: steel outer sheet, 30–50 mm glass wool or rock wool, inner lining",
      "Stackable for multi-story configurations",
    ],
    /* FIRST real image for this SKU (2026-09-05). It was ["/placeholder.svg"], so the
     * Merchant feed had been borrowing the SIBLING product's photo
     * (prefab-porta-cabin-exterior.webp) as its g:image_link. Five of the six supplied
     * renders showed a furnished prefab HOUSE, not this site-office cabin, and were held
     * back — see scripts/convert-prefabricated-portable-cabin-images.mjs. */
    images: ["/images/products/prefabricated-portable-cabin/prefabricated-portable-cabin-factory-yard.webp"],
    price: 275000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "20",
    sku: "POC-CO-MSCO",
    name: "MS Container Office Cabin",
    category: "Container Offices",
    categorySlug: "container-offices",
    description: "Purpose-built MS container office cabin for Indian projects with insulated walls, office-ready electricals, strong mild steel construction, and quick relocation for site offices, industrial blocks, schools, and petrol bunks.",
    shortDescription: "Purpose-built mild steel office cabin for fast deployment and repeat relocation",
    specifications: [
      // Owner, 2026-12-04 (#426), restored 2026-12-10: the generic "Popular Sizes" list (10x10 to 10x40 ft)
      // is replaced while this listing is enquiry-only: no size is stated until the actual build is confirmed.
      { label: "Sizes", value: "Dimensions confirmed in your quotation." },
      { label: "Frame", value: "Heavy-duty MS sections using ISMB / ISMC profiles" },
      { label: "Walls", value: "MS or GI corrugated sheets with 40–60 mm insulation" },
      { label: "Roof", value: "Sloped double-skin roof with waterproof coating" },
      { label: "Flooring", value: "MS chequered base with 18 mm marine plywood and vinyl finish" },
      { label: "Electrical", value: "Concealed copper wiring, MCB board, LED lights, sockets, AC points" },
      { label: "Openings", value: "Powder-coated steel or aluminium windows with safety grills" },
      // Owner, 2026-12-04 (#426), restored 2026-12-10: enquiry-only until the actual build, fittings and
      // selling price are confirmed (productCommerce.ts). Neither the 15ft x 10ft pinned in 2026-07 nor the
      // 20 ft x 10 ft stated on 2026-12-10 is confirmed for this cabin, so no size is stated here.
      { label: "Configuration", value: "Size and fittings confirmed in your written quotation" },
    ],
    features: [
      // Owner, 2026-12-04 (#426): no fittings are stated as included until they are verified.
      "Flooring and electrical options can be specified in your quotation.",
      "Built for monsoons, heat, and frequent project relocation",
      "Custom layouts for offices, meeting rooms, pantries, and attached toilets",
      "Pan-India transport and hydra crane installation support",
      "Suitable for construction sites, schools, petrol bunks, and industrial projects",
      "Reusable asset with strong long-term value versus temporary site buildings",
    ],
    // The owner's five images (2026-10-19), uncropped: the exterior with the door first, the
    // interior second, then the other exterior views and the roof. The original "MST" render was
    // removed from the gallery on the owner's instruction (it still illustrates the content section).
    // 2026-12-03 (owner): shown as reference images (no camera original on record) — "Reference image" alts and one
    // gallery note that the cabin shown may differ in size and layout from the cabin quoted
    // (productImageCaptions.ts); displayed whole (productGalleryFit "contain"). The first image is
    // also the JSON-LD, OG and product-card image. This SKU stays OUT of the Merchant feed
    // (merchantFeedPolicy.ts) until the owner confirms the photos show the exact unit sold or
    // supplies matching photos; releasing it then needs its own Merchant-approved PR.
    images: [
      "/images/products/ms-container-office-cabin/container-office-cabin-exterior-door-side-example.webp",
      "/images/products/ms-container-office-cabin/container-office-cabin-interior-wide-example.webp",
      "/images/products/ms-container-office-cabin/container-office-cabin-exterior-end-view-example.webp",
      "/images/products/ms-container-office-cabin/container-office-cabin-exterior-long-side-example.webp",
      "/images/products/ms-container-office-cabin/container-office-cabin-roof-aerial-example.webp",
    ],
    price: 240000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "21",
    sku: "POC-PC-OFFICE",
    name: "Office Portable Cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "Fast, flexible office portable cabin built for Indian project sites, factories, campuses, and field operations with insulated panels, office-ready electricals, and easy relocation.",
    shortDescription: "Prefab office cabin for fast deployment, daily comfort, and repeat relocation",
    specifications: [
      { label: "Popular Sizes", value: "10x8 ft, 20x8 ft, 20x10 ft, 30x10 ft, 40x10 ft" },
      // "IS-standard" removed 2026-12-04: no record names the standard.
      { label: "Frame", value: "Mild steel frame with welded joints" },
      { label: "Panels", value: "40–50 mm PUF or EPS insulated sandwich panels" },
      { label: "Flooring", value: "18 mm marine plywood with vinyl or cement board finish" },
      { label: "Windows", value: "uPVC or aluminium sliding windows" },
      { label: "Electrical", value: "Concealed wiring, MCB box, LED lights, 5A/15A sockets, AC point" },
      { label: "Installation", value: "Optional — added at checkout" },
    ],
    features: [
      "Ready for occupancy with electrical fittings and insulation",
      "Relocatable across multiple projects with crane handling points",
      "Suitable for site offices, school admin blocks, factory cabins, and public-sector field offices",
      "Supports office + toilet, meeting room, and multi-cabin expansion layouts",
      "Built for Indian summers, monsoons, and high-mobility project environments",
    ],
    // 2026-12-04: the public file the Merchant feed already submits, so page and feed show one picture.
    // The bundled scene (fully glazed front, not in the Windows row) stays in OfficePortableCabinContent.
    images: ["/images/products/office-portable-cabin-main.webp"],
    price: 285000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "22",
    sku: "POC-LH-STAFF",
    name: "Prefabricated Labour Hutments & Staff Accommodation",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // 2026-12-04: "IS 800" removed everywhere (description, Structure row, features), and the
    // Compliance row ("BOCW Act, NBC 2016, IS 456/800/875") removed from the listing. No record
    // supports these standards claims (docs/claims/sitewide-claims-2026-11-26.md, E10). Spec rows
    // are submitted to Google as product highlights and details, so an unsupported compliance row
    // cannot stay there. `features` render on the page only: the BS 476 line stays there until the
    // owner sends evidence or approves its removal. The "Compliant with BOCW Act and NBC 2016"
    // feature was removed from the page on 2026-12-15 (owner), with the same wording in the page
    // content (LabourHutmentsStaffAccommodationContent) and the SEO keywords (productSEO.ts).
    description: "Modular, factory-built labour hutments and staff accommodation for rapid deployment at construction sites, industrial plants, and infrastructure projects. Insulated sandwich panels, modular steel frames, and plug-and-play MEP fittings. G+1/G+2 configurations available.",
    shortDescription: "Prefab worker dormitories & staff housing for construction and industrial projects",
    specifications: [
      { label: "Structure", value: "Modular steel frame, 3–5mm sections" },
      { label: "Panels", value: "40–60mm PUF/EPS insulated sandwich panels (0.4–0.5mm PPGI)" },
      { label: "Thermal Range", value: "-5°C to 50°C ambient" },
      { label: "Configurations", value: "G, G+1, G+2 dormitory and staff blocks" },
      { label: "Capacity", value: "8–24 persons per module (bunk bed layout)" },
      { label: "Installation", value: "Optional — on-site time depends on the number of units, the layout and site readiness" },
    ],
    features: [
      "A G+1 colony for 100–300 workers needs far less time on site than traditional construction",
      "Fire-retardant panel options with concealed FRLS wiring",
      "Cross-ventilation with MS grill windows, mosquito nets, and AC provisions",
      "Complete colony packages: dormitories, canteens, toilets, first-aid centres, security cabins",
    ],
    images: ["/images/products/labour-hutments-staff-accommodation-1.webp"], // = feed image (see productImages.ts)
    price: 250000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "23",
    // Was POC-PC-PREFAB, which collided with id 13. A duplicate SKU becomes a duplicate
    // <g:id> in the Merchant feed (automatic rejection) and a duplicate sku/mpn across two
    // product URLs in JSON-LD. Keep in step with src/data/productCommerce.ts.
    sku: "POC-PC-PPCB",
    name: "Prefab Porta Cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    /* PRICED CONFIGURATION (owner, 2026-12-04): ₹3,30,400 incl. GST buys ONE 20 × 20 ft (400 sq ft)
     * cabin made of two 20 × 10 ft modules joined together. Other sizes are made to order and quoted
     * separately. The description, the six specification rows and the illustration caption are the
     * owner's own text. Until then this record said "Custom sizes" / "8x10 ft to 20x40 ft", so it
     * never stated what the fixed price bought. The description lines are separate on purpose: the
     * page prints them on separate lines, so "Other sizes" sits directly below the priced
     * configuration. The feed joins them into one <g:description>. */
    description: "Prefab porta cabin sold at one fixed price as a 20 × 20 ft (400 sq ft) cabin.\nConfiguration: Two 20 × 10 ft modules joined to form one 20 × 20 ft cabin.\nOther sizes: Made to order and quoted separately.",
    shortDescription: "Prefab porta cabin, 20 × 20 ft (400 sq ft): two 20 × 10 ft modules joined to form one cabin",
    specifications: [
      // The owner's six rows, 2026-12-04. Panels, floor, doors, finishes and electrics are not stated
      // as fixed: no record names the build that ₹3,30,400 includes. The old rows offered them only as
      // options (50–75 mm PUF/EPS/Rockwool; cement board or marine plywood), so the written
      // quotation confirms them. "Wind Load", "Service Life" and "Relocations" stay removed
      // (#361, 2026-11-30): no record supports them.
      // Row 6 follows the existing records, not a quotation: foundation and civil work are never part
      // of the price or of the installation option and are quoted separately (INSTALLATION_NOT_COVERED,
      // owner 2026-10-19), and installation is a separate checkout line (orderTotals.ts). Keep
      // "Label: value" within 150 characters: the feed cuts a longer product_highlight.
      { label: "Overall size", value: "20 × 20 ft (400 sq ft)" },
      { label: "Module configuration", value: "Two joined 20 × 10 ft modules" },
      { label: "Wall panels", value: "Panel material and thickness are confirmed in the written quotation." },
      { label: "Flooring", value: "Floor base and finish are confirmed in the written quotation." },
      { label: "Doors, interior finishes and electrics", value: "Layout, materials and fittings are confirmed in the written quotation." },
      { label: "Foundation and installation", value: "Concrete pads are shown for illustration. Foundation and civil work are quoted separately. Installation costs extra." },
    ],
    features: [
      // The illustration features are worded as what the illustration shows (owner, 2026-12-04).
      // Removed the same day because the priced 20 × 20 ft cabin cannot support them: "40–60% lower
      // cost than conventional RCC construction" and "90% recyclable materials" (no record supports
      // either figure), "PUF insulation reduces AC loads by up to 30%" (the panel core is confirmed in
      // the quotation, and no record supports the figure), and "Available as … G+1 colonies" (other
      // made-to-order buildings, not this cabin).
      "Two 20 × 10 ft modules joined to form one 20 × 20 ft cabin",
      "Grey frame, as shown in the illustration",
      "White wall panels, as shown in the illustration",
      "Flat roof, as shown in the illustration",
      "Four visible windows, as shown in the illustration",
      "Far less time on site than traditional buildings",
      "Relocatable with bolted joint assembly",
    ],
    /* The lead image of the page, og:image, the Product JSON-LD image and the Merchant feed
     * <g:image_link>: the website's illustration of the two joined modules, published under its own
     * public name. The file is a byte-for-byte copy of src/assets/products/prefab-porta-cabin-exterior.webp,
     * which productImages.ts still uses for cards and the cart thumbnail. Until 2026-12-04 the
     * feed sent /images/products/prefab-porta-cabin-exterior.webp, which is a different picture (one small room)
     * under the same name. That public file is unchanged and the promotion pages still use it. */
    images: ["/images/products/prefab-porta-cabin-20x20-illustration.webp"],
    price: 280000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "24",
    sku: "POC-LH-WORKER",
    name: "Labor Hutments",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "Prefabricated labor hutments for construction sites, infrastructure projects, and industrial locations. PUF/EPS insulated panels, galvanized steel frames, move-in ready with electrical and sanitary fixtures. G+1/G+2 configurations for 50–1,000+ workers.",
    shortDescription: "Prefab worker accommodation with insulated panels and steel frames for construction and industrial sites",
    specifications: [
      { label: "Structure", value: "Galvanized steel frames" },
      { label: "Panels", value: "30–60mm PUF/EPS insulated sandwich panels" },
      { label: "Worker Density", value: "6–12 workers per room with bunk beds" },
      { label: "Configurations", value: "Single-story, G+1, G+2 with staircases and corridors" },
      { label: "Capacity", value: "50–1,000+ workers per colony" },
      { label: "Installation", value: "Optional — on-site time depends on the number of units, the layout and site readiness" },
      { label: "Reusability", value: "3–10 project cycles with 90–95% material recovery" },
    ],
    features: [
      "Far less time on site than masonry for a 100-person camp",
      "Reusable across projects — relocate the hutments to your next site",
      "30–60mm PUF/EPS insulation reduces indoor temperatures by 10–15°C",
      "Pre-planned toilets, bathing areas, water tanks, and septic systems",
      "Cross-ventilation, LED lighting, ceiling fans, and AC provisions",
      "100% project-based customization for layouts, finishes, and services",
    ],
    images: [],
    price: 200000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "25",
    sku: "POC-PC-CABPORT",
    name: "Cabin Portable",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "Complete cabin portable solutions including site offices, worker accommodation, security cabins, portable toilets, and container conversions. MS, GI, FRP, and sandwich panel construction.",
    shortDescription: "Complete guide to portable cabins, offices & site solutions – MS, GI, container-based units for construction, industrial & commercial projects across India.",
    specifications: [
      { label: "Structure Types", value: "MS Framed, GI Modular, Container Conversion, Sandwich Panel" },
      { label: "Standard Sizes", value: "4x4 ft to 40x8 ft; G+1 stacked configurations" },
      { label: "Frame Material", value: "Mild Steel / Galvanized Iron" },
      { label: "Wall Panels", value: "PUF/EPS/Rockwool Sandwich Panels (50-75mm)" },
      { label: "Flooring", value: "Vinyl, Laminated, Chequered Plate, Marine Plywood" },
      { label: "Insulation", value: "PUF/EPS/Rockwool – R-values up to 30" },
      { label: "Windows", value: "Powder-coated Aluminum or UPVC" },
      { label: "Electrical", value: "Pre-wired with MCBs, LED lighting, split AC provision" },
      { label: "Installation", value: "Optional — added at checkout" },
      { label: "Warranty", value: "As per our published warranty policy (structural cover by material)" },
    ],
    features: [
      "Optional on-site installation, added at checkout",
      "PUF/EPS/Rockwool insulated panels for climate control",
      "Pre-wired electrical systems with MCBs & LED lighting",
      "Relocatable design – shift across 3-5 projects",
      "MS, GI, container & sandwich panel options",
      "Fire-retardant panels available on demand",
      "90% recyclable steel content – eco-friendly",
      "Custom layouts for offices, accommodation, toilets & security",
    ],
    images: [],
    price: 280000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "26",
    sku: "POC-SC-SECAB",
    name: "Security Cabin",
    category: "Security Cabins",
    categorySlug: "security-cabins",
    /* ENQUIRY-ONLY (owner, 2026-12-08, #430; restored 2026-12-10). No quotation, drawing, job card or
     * written owner confirmation defines a sale package: not the earlier ₹3,30,400 one (the 8 ft × 8 ft
     * rental cabin is a different model, owner 2026-12-04), and not the 6 ft × 6 ft cabin at ₹72,000
     * ex-GST that 1d13bc77 sold online from 2026-12-09, a size and price taken from a competitor's
     * standard cabin with no record of what it includes. So this listing is not sold online
     * (productCommerce.ts, priceConfirmed false) and states no size, no included fittings and no price:
     * all three are confirmed in the buyer's written quotation. It states only its record's material,
     * and lists every other build and fitting as an option. `price` below keeps the 2026-12-09 figure
     * as a record only (nothing shows it while priceConfirmed is false). Only verified dimensions and
     * fittings come back here, with the online price, once a record defines them. */
    description: "Portable security guard cabin in MS steel with PUF insulation, for gate and watchman posts. Made to order: its size, fittings and price are confirmed in your written quotation. Call or WhatsApp us with your site, the number of guards and the fittings you need. GI, FRP, ACP and PVC builds, custom layouts and branding are also available.",
    shortDescription: "MS steel security guard cabin with PUF insulation for gate & watchman posts; size, fittings and price confirmed in your written quotation",
    specifications: [
      { label: "Material", value: "MS steel with PUF insulation" },
      { label: "Size", value: "Confirmed in your written quotation" },
      { label: "Fittings", value: "Confirmed in your written quotation" },
      { label: "Price", value: "Confirmed in your written quotation" },
      { label: "Flooring Options", value: "18mm plywood with FRP or vinyl coating" },
      { label: "Window Options", value: "Powder-coated aluminium or UPVC sliding, with grill" },
      { label: "Electrical Options", value: "MCB protection, LED lighting, AC provision" },
      { label: "Other Builds", value: "GI, FRP, ACP and PVC cabins, glass wool or mineral wool insulation, custom layouts" },
      { label: "Dispatch Time", value: "Confirmed in your written quotation" },
    ],
    features: [
      "MS steel security guard cabin with PUF insulation",
      "Made to order: size, fittings and price confirmed in your written quotation",
      "Fitting options: writing counter, sliding windows, plywood floor with FRP or vinyl coating, MCB electrics, LED lighting and AC provision",
      "Custom options: branding and corporate colours, other layouts, GI, FRP, ACP and PVC builds",
      "Police booth, toll booth and container office variants",
      "Transport and optional on-site installation quoted for your delivery location",
      "Pan-India delivery; dispatch date confirmed in your written quotation",
    ],
    /* The card image stays first, so the product cards, og:image and the cart thumbnail are unchanged.
     * The front, rear and roof views were supplied by the owner on 2026-12-08; their source files
     * carry OpenAI (ChatGPT) content credentials, so each is labelled "Concept view" and its
     * alt text says so (productImageCaptions.ts). */
    images: [
      "/images/products/security-cabin-residential-gate.webp",
      "/images/products/security-cabin-front-elevation.webp",
      "/images/products/security-cabin-rear-elevation.webp",
      "/images/products/security-cabin-roof-top-view.webp",
    ],
    price: 72000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "27",
    sku: "POC-CO-CABIN",
    name: "Cabins in Office",
    category: "Container Offices",
    categorySlug: "container-offices",
    description: "Modern modular office cabins — glass-and-steel prefabricated workspaces including manager cabins, team pods, phone booths, meeting rooms, and executive suites.",
    shortDescription: "Modern modular office cabins — glass partitions, acoustic booths, meeting pods & executive suites for hybrid workspaces",
    specifications: [
      { label: "Frame Material", value: "Powder-coated aluminium or steel" },
      { label: "Glass Options", value: "Clear, frosted, tinted — single or double-glazed" },
      { label: "Insulation", value: "PUF/EPS/Gypsum modular panels" },
      { label: "Lighting", value: "LED with motion sensors, 3000K warm tone" },
      { label: "Size Range", value: "1 m² phone booth to 18+ m² executive cabin" },
      { label: "Installation", value: "Depends on the number of cabins and the office layout" },
    ],
    features: [
      "Single or double-glazed glass options",
      "Powder-coated aluminium frames with slim modern profiles",
      "LED lighting with motion sensors at 3000K warm tones",
      "Floor/skirting trunking for power and data cabling",
      "Modular gypsum or PUF insulated privacy panels",
      "Soft-close doors with acoustic drop seals",
      "Relocatable and reconfigurable — ideal for leased spaces",
      "Fire-rated doors and emergency lighting provisions",
      "Biophilic design options with planters and timber textures",
      "Smart tech integration — occupancy sensors, booking apps",
    ],
    images: [],
    price: 150000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "28",
    sku: "POC-SOC-SPOC",
    name: "Steel Portable Office Container",
    category: "Site Office Containers",
    categorySlug: "site-office-containers",
    description: "Steel portable office container built from ISMC/RHS structural steel framing with 1.2–1.6 mm MS or GI cladding. Available in 10 ft, 20 ft, 30 ft, and 40 ft lengths. Factory-fitted electricals, PUF/EPS/rock wool insulation (40–60 mm), and modular furniture. Dispatched within 7–10 working days; on-site placement depends on site readiness. Reusable across multiple projects.",
    shortDescription: "Prefabricated steel office containers — 10 ft to 40 ft with factory-fitted interiors, insulation & rapid deployment",
    specifications: [
      { label: "Frame Material", value: "ISMC / RHS structural steel" },
      { label: "Cladding", value: "MS or galvanized steel sheets, 1.2–1.6 mm thickness" },
      { label: "Wall Insulation", value: "PUF, EPS, glass wool, or rock wool — 40–60 mm" },
      { label: "Floor", value: "Steel frame base with marine plywood/cement board + vinyl/PVC flooring" },
      { label: "Roof", value: "Insulated panels with slope for rainwater drainage" },
      { label: "Sizes Available", value: "10 ft, 20 ft, 30 ft, 40 ft lengths; 8.5–9.5 ft height" },
      { label: "Weight (20 ft)", value: "2000–2200 kg empty" },
      { label: "Electrical", value: "Factory-fitted copper wiring, MCB panel, 6–12 LEDs, 15A sockets" },
      { label: "Delivery", value: "Dispatched within 7–10 working days; on-site placement depends on site readiness" },
    ],
    features: [
      // "— IS 800 compliant" removed 2026-12-04: no record supports it (docs/claims E10).
      "ISMC/RHS structural steel framework",
      "PUF/EPS/rock wool insulation for Indian climate extremes",
      "Factory-fitted electricals with MCB panel and LED lighting",
      "1.5-ton split AC provision maintaining 24–28°C indoors",
      "Stackable G+1 and G+2 configurations with staircase",
      "Modular partitions for cabins, meeting rooms, and open-plan layouts",
      "Reusable across multiple projects",
      "Pre-dispatch quality: ultrasonic weld testing, rain leakage testing",
      "ACP facade and branding customization available",
    ],
    images: [],
    price: 160000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "29",
    sku: "POC-SC-KRMG",
    // Renamed + explicit slug (Aug 2026 GMC correction): distinct configuration per city SKU,
    // URL unchanged. Same pattern for the five sibling city products below.
    name: "Used 20 ft Shipping Container (As-Is Grade)",
    slug: "used-20ft-shipping-container-as-is-grade", // was "shipping-container-in-kormangala" (301 in next.config.ts; src/data/productSlugRenames.ts)
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    // 2026-11-15 owner decision: both descriptions name the unit, not Koramangala, whose shipping-container
    // query now belongs to /cities-we-serve/shipping-container-koramangala (the page body links there).
    // 2026-12-21 owner: ENQUIRY-ONLY (productCommerce.ts, priceConfirmed false), with no online sale. Same day,
    // owner brief: the page shows the owner's price, ₹1,65,200 incl. GST (₹1,40,000 + ₹25,200 GST at 18%), as
    // display-only content in its price box (quoteOnlyPackagePrices.ts); the "Price" row below repeats that
    // figure. Availability, dispatch date, transport, and unloading and positioning are confirmed in the buyer's
    // written quotation. `price` below is a record only (nothing shows it while priceConfirmed is false) and is
    // not the owner's price (see productCommerce.ts).
    shortDescription: "Used 20 ft shipping container in as-is grade for storage and offices; enquiry only, with transport and unloading confirmed in your written quotation.",
    // 2026-12-03 owner: one used 20 ft × 8 ft × 8 ft 6 in container in as-is grade; 12-month warranty on the
    // structure; delivery per the site rule. Once the SKU is fed (held until a verified photo of the unit,
    // merchantFeedPolicy.ts), the description and the first spec rows become the feed's description,
    // highlights and details. (The old feature list described the Koramangala service range.)
    description: "One used 20 ft × 8 ft × 8 ft 6 in Corten steel shipping container in as-is grade, sold in its current condition for storage and offices. Its structure (frame, corner posts and rails) has a 12-month warranty from delivery. It is not sold online: availability, the dispatch date, transport to your site, and crane or hydra unloading and positioning are confirmed in your written quotation. Fitted offices, cafés, homes and other conversions are quoted separately.",
    specifications: [
      { label: "Size", value: "20 ft × 8 ft × 8 ft 6 in (standard height)" },
      { label: "Condition", value: "Used, as-is grade" },
      { label: "Warranty", value: "12 months from delivery on the structure (frame, corner posts and rails)" },
      { label: "Material", value: "Corten steel" },
      // The price box's figure and breakdown (quoteOnlyPackagePrices.ts), word for word; krmgEnquiryOnly.test.ts
      // keeps the two identical.
      { label: "Price", value: "₹1,65,200 incl. GST: ₹1,40,000 base price + ₹25,200 GST (18%)" },
      { label: "Delivery", value: "Transport, unloading and positioning quoted for your site" },
      { label: "Dispatch Time", value: "Confirmed in your written quotation" },
    ],
    features: [
      "One used 20 ft × 8 ft × 8 ft 6 in Corten steel container in as-is grade, sold in its current condition",
      "12-month warranty from delivery on the structure: frame, corner posts and rails",
      "Enquiry only, not sold online: availability is confirmed in your written quotation",
      "Transport to your site quoted by delivery PIN code",
      "Crane or hydra unloading and positioning quoted on request; without it, the buyer arranges unloading",
      "Dispatch date confirmed in your written quotation",
      "Fitted offices, cafés, homes and other conversions are quoted separately",
    ],
    /* 2026-12-08 owner decision: the gallery is the four images supplied for #408, in this order:
     * three-quarter exterior, door end, rear, interior. They were generated with ChatGPT (gpt-image);
     * the originals carry signed OpenAI C2PA content credentials and stay in the owner's private
     * image-provenance records. Each file keeps the IPTC digital source type "trainedAlgorithmicMedia"
     * in its XMP, and each image is labelled "Concept view" (productImageDisclosure.ts,
     * productImageCaptions.ts). They are not photographs of the unit sold. Website only: POC-SC-KRMG
     * stays out of the Merchant feed (merchantFeedPolicy.ts), and these images are never its feed image. */
    images: [
      "/images/products/used-20ft-shipping-container-as-is-concept-three-quarter.webp",
      "/images/products/used-20ft-shipping-container-as-is-concept-door-end.webp",
      "/images/products/used-20ft-shipping-container-as-is-concept-rear-wall.webp",
      "/images/products/used-20ft-shipping-container-as-is-concept-interior-doors-open.webp",
    ],
    price: 50000,
    priceLabel: "Starting Price (Used Container, GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "30",
    sku: "POC-SC-KRSH",
    name: "Refurbished 20 ft Shipping Container (Premium)",
    slug: "refurbished-20ft-shipping-container-premium", // was "shipping-container-in-krishnagiri" (301 in next.config.ts; src/data/productSlugRenames.ts)
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    shortDescription: "Buy 20 ft & 40 ft shipping containers in Krishnagiri — storage, site offices, container homes, cafés & labour camps with delivery across Hosur, Rayakottai & Dharmapuri.",
    description: "Portable Office Cabin manufactures and supplies new and used 20 ft and 40 ft shipping containers in Krishnagiri, Tamil Nadu. From SIPCOT industrial storage to fully fitted container offices and modular homes, we deliver cost-effective solutions. Our Tamil Nadu factory near Hosur, backed by our Bangalore office, ensures fast site visits and comprehensive after-sales support across Krishnagiri, Hosur, Rayakottai, Vellore, and Dharmapuri.",
    specifications: [
      { label: "Sizes Available", value: "10 ft, 20 ft, 40 ft standard & high cube" },
      { label: "Grades", value: "Cargo-worthy, WWT, refurbished, one-trip" },
      { label: "Insulation", value: "PUF panels 50–100 mm" },
      { label: "AC Provision", value: "1.5–2 ton split AC" },
      { label: "Delivery Area", value: "Krishnagiri, Hosur, Rayakottai, Dharmapuri, Vellore" },
      { label: "Dispatch Time", value: "7–10 working days (bought online); custom builds per written quotation" },
    ],
    features: [
      "20 ft and 40 ft ISO containers — standard and high cube",
      "Used containers with rust treatment, repainting, and floor repairs",
      "Fully finished container offices with electrical wiring and AC",
      "Container homes with bedroom, toilet, and pantry",
      "Security cabins (4×4 ft and 6×6 ft) for industrial sites",
      "Container cafés for highway outlets and retail pop-ups",
      "Labour colonies with bunk layouts for worker housing",
      "SIPCOT industrial area coverage in Krishnagiri district",
      "Relocatable via crane and flatbed trailer",
      "Corten steel construction — corrosion-resistant for monsoons",
      "Dispatched within 7–10 working days when bought online",
    ],
    images: [],
    price: 150000,
    priceLabel: "Starting Price (Used Container, GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "31",
    sku: "POC-SC-SIPCOT",
    name: "Refurbished 20 ft Shipping Container (Industrial)",
    slug: "refurbished-20ft-shipping-container-industrial", // was "shipping-container-in-sipcot" (301 in next.config.ts; src/data/productSlugRenames.ts)
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    shortDescription: "Buy 20 ft & 40 ft shipping containers for SIPCOT industrial estates — storage, site offices, labour colonies & security cabins across Sriperumbudur, Oragadam, Hosur & Gummidipoondi.",
    description: "Portable Office Cabin manufactures and supplies shipping containers and container-based structures designed specifically for SIPCOT industrial estates across Tamil Nadu. From storage containers and site offices to prefab labour colonies and security cabins, we serve automotive, electronics, FMCG, and engineering companies in Sriperumbudur, Oragadam, Irungattukottai, Gummidipoondi, Ranipet, and Hosur, with 7–10 working-day dispatch for units bought online and estate-to-estate relocation support.",
    specifications: [
      { label: "Size", value: "20 ft" },
      { label: "Grade", value: "Refurbished (Industrial)" },
      { label: "Dispatch Time", value: "7–10 working days (bought online)" },
    ],
    features: [
      "20 ft and 40 ft ISO containers — standard and high cube",
      "Container offices with insulated walls, LED lighting, and split AC",
      "Storage containers with heavy-duty locks and weather-resistant doors",
      "Prefab labour colonies with G+1 stacking and attached amenities",
      "Portable security cabins with CCTV and AC provisions",
      "Portable toilets with bio-digesters for construction phases",
      "Prefab canteens with food-grade surfaces and exhaust systems",
      "Estate-to-estate relocation between Sriperumbudur and Oragadam",
      "Solar-ready roofs and ESG-compliant designs",
      "Rental packages: outbound and return freight are chargeable separately; loading and unloading at your site are your responsibility, factory handling is ours; installation scope is confirmed in your quotation",
      "Customization: partitions, restrooms, data cabling, corporate branding",
    ],
    images: [],
    price: 150000,
    priceLabel: "Starting Price (20 ft, GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "32",
    sku: "POC-SC-CHN",
    name: "Used 20 ft Shipping Container (WWT)",
    slug: "used-20ft-shipping-container-wind-water-tight", // was "shipping-container-in-chennai" (301 in next.config.ts; src/data/productSlugRenames.ts)
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    shortDescription: "Buy 20 ft & 40 ft shipping containers in Chennai — storage, offices, homes, cafés & labour camps, dispatched within 7–10 working days when bought online.",
    description: "Portable Office Cabin supplies new and used shipping containers across Chennai — from Chennai Port and Ennore to OMR, ECR, Sriperumbudur, and Oragadam. We offer sales, rentals, and turnkey modular conversions for container offices, homes, cafés, laboratories, and labour accommodation. With Corten steel construction, marine-grade anti-corrosion coatings, and PUF/Rockwool insulation suited to Chennai's coastal climate, our containers deliver fast deployment, cost savings, and eco-friendly construction.",
    specifications: [
      { label: "Sizes Available", value: "10 ft, 20 ft, 40 ft GP & 40 ft HC" },
      { label: "Grades", value: "Cargo-worthy, WWT, one-trip" },
      { label: "Wall Thickness", value: "1.6–2mm Corten steel" },
      { label: "Flooring", value: "28mm marine-grade plywood (IS 710 BWR)" },
      { label: "Insulation", value: "PUF 50–100mm or Rockwool 80–100 kg/m³" },
      { label: "Anti-Corrosion", value: "SA2.5 sandblasting + marine epoxy 120 microns DFT" },
      { label: "Service Area", value: "Chennai Port, Ennore, Kattupalli, OMR, ECR, Sriperumbudur, Oragadam" },
      { label: "Dispatch Time", value: "7–10 working days (bought online); fitted builds per written quotation" },
    ],
    features: [
      "20 ft, 40 ft GP and 40 ft HC ISO containers — new and used",
      "Dispatched within 7–10 working days when bought online",
      "Container offices with PUF insulation, split AC, and modular workstations",
      "Container homes and farm houses along ECR and near Mahabalipuram",
      "Container cafés with SS counters, exhaust hoods, and outdoor seating",
      "Labour colonies with bunk beds, toilets, and communal dining",
      "Corten steel with marine-grade epoxy coatings for coastal salinity",
      "Monthly rentals: outbound and return freight are chargeable separately; loading and unloading at your site are your responsibility, factory handling is ours; installation scope is confirmed in your quotation",
      "Stackable double-storey setups via twistlock corner fittings",
      "CMDA bylaw guidance and temporary structure permit support",
      "Site visits within Chennai for large or complex setups",
    ],
    images: [],
    price: 126271,
    priceLabel: "Starting Price (Used 20 ft, GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "33",
    sku: "POC-SC-NRSP",
    name: "Refurbished 20 ft Shipping Container",
    slug: "refurbished-20ft-shipping-container", // was "shipping-container-in-narsapura-industrial" (301 in next.config.ts; src/data/productSlugRenames.ts)
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    description: "Shipping containers for Narsapura Industrial Area — storage, offices, labour colonies, and modular solutions for KIADB plots along NH-75. New, used, and refurbished units from 10 ft to 40 ft with customization for Honda, Volvo, and Lumax corridor factories.",
    shortDescription: "Shipping containers for Narsapura KIADB — storage, offices & modular solutions along NH-75",
    specifications: [
      { label: "Sizes Available", value: "10 ft, 20 ft, 40 ft GP & 40 ft HC" },
      { label: "Material", value: "Corten steel — 350 MPa yield strength" },
      { label: "Insulation", value: "PUF 50–100mm or Rockwool (0.02 W/mK)" },
      { label: "Anti-Corrosion", value: "Epoxy paint with anti-rust primer" },
      { label: "Service Area", value: "Narsapura, Vemgal, Malur, Hoskote, Kolar, NH-75 corridor" },
      { label: "Dispatch Time", value: "7–10 working days from our Tamil Nadu factory (bought online)" },
    ],
    features: [
      "20 ft and 40 ft dry, high cube, reefer, and open-top containers",
      "Container offices with PUF insulation, UPVC windows, and split AC provisions",
      "Security cabins with 360° view windows for KIADB factory gates",
      "Prefab labour colonies with dormitories, dining halls, and sanitary blocks",
      "Container cafés and canteen units meeting industrial hygiene standards",
      "Portable toilets with septic connectivity for large plots",
      "KIADB plot-specific layout planning and design support",
      "Relocation support between Narsapura, Malur, and Hoskote — 80% material value retained",
      "Solar-ready rooftop configurations for ESG-compliant operations",
      "Volume discounts for large Narsapura campus orders",
    ],
    images: [],
    price: 125424,
    priceLabel: "Starting Price (Used 20 ft, GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "34",
    sku: "POC-SC-PNYA",
    name: "Used 20 ft Shipping Container (Cargo-Worthy)",
    slug: "used-20ft-shipping-container-cargo-worthy", // was "shipping-container-in-peenya-industrial" (301 in next.config.ts; src/data/productSlugRenames.ts)
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    // 2026-12-04: the description listed new and used 20 ft and 40 ft units; the price buys one used,
    // cargo-worthy 20 ft container (H1, owner Aug 2026). Other sizes and fit-outs are quoted separately.
    description: "One used, cargo-worthy 20 ft shipping container in Corten steel with a marine plywood floor, for storage at factories and warehouses in Peenya Industrial Area, Bengaluru. 40 ft and high-cube units, container offices, security cabins and other conversions are quoted separately.",
    shortDescription: "Shipping containers for Peenya Industrial Area — storage, offices & modular solutions along Tumkur Road",
    specifications: [
      { label: "Size", value: "20 ft" },
      { label: "Condition", value: "Used, cargo-worthy" },
      { label: "Sizes Available", value: "20 ft, 40 ft GP & 40 ft HC" },
      // "ISO-grade" removed 2026-12-04: ISO is not a steel grade and no record shows one (docs/claims).
      { label: "Material", value: "Corten steel with marine plywood flooring" },
      { label: "Insulation", value: "PUF 50–100mm or Rockwool for office conversions" },
      { label: "Anti-Corrosion", value: "Epoxy paint with anti-rust primer" },
      { label: "Service Area", value: "Peenya 1st–4th Phase, Rajajinagar, Yeshwanthpur, Tumkur Road corridor" },
      { label: "Dispatch Time", value: "7–10 working days from our Tamil Nadu factory (bought online)" },
    ],
    features: [
      "This listing is one used, cargo-worthy 20 ft container for raw materials, spares, and finished goods; 40 ft and high-cube units are quoted separately",
      "Container offices with PUF insulation, UPVC windows, split AC, and data cabling",
      "Portable security cabins with three-side windows, desk, and electrical fittings",
      "Labour accommodation blocks with bunk beds and ventilation for contract workers",
      "Portable toilet blocks for staff where permanent drainage is delayed",
      "Specialized conversions: workshops, maintenance rooms, prefab canteens, rooftop cafés",
      "Delivery via Tumkur Road / Outer Ring Road with crane/hydra unloading support",
      "Used containers inspected for flooring, doors, rust, and water tightness before delivery",
      "Full relocatability to Dobbaspet, Bidadi, Jigani, Nelamangala, or Hoskote",
      "B2B and B2C support for factories, contractors, and small business owners",
    ],
    images: [],
    price: 139830.51,
    priceLabel: "Starting Price (Used 20 ft, GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "35",
    sku: "POC-CSC-GUIDE",
    name: "Cargo Storage Containers",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    description: "Complete guide to cargo storage containers in India — standardized steel boxes for intermodal freight, on-site storage, modular offices, labour colonies, and prefab buildings. 20 ft, 40 ft, and high cube units in new, used, and converted configurations.",
    shortDescription: "Cargo storage containers for Indian buyers — 20 ft, 40 ft, high cube in new, used, and converted options for storage, offices, and modular buildings.",
    specifications: [
      { label: "20 ft GP External", value: "6.058 m L × 2.438 m W × 2.591 m H" },
      { label: "40 ft GP External", value: "12.192 m L × 2.438 m W × 2.591 m H" },
      { label: "40 ft HC Height", value: "2.896 m (9'6\") — +30.5 cm over standard" },
      { label: "20 ft Internal Volume", value: "~33 m³ (1,172 cu ft)" },
      { label: "40 ft Internal Volume", value: "~67 m³ (2,390 cu ft)" },
      { label: "Steel Type", value: "Corten steel, mild steel or stainless steel" },
      { label: "Floor", value: "28 mm marine-grade plywood over cross-members" },
      { label: "Corner Fittings", value: "ISO 1161, 300-ton lifting capacity" },
      { label: "Stacking", value: "192,000–216,000 kg MSM (9-high on vessels)" },
      { label: "Standards", value: "ISO 668, ISO 1496, CSC 1972" },
    ],
    features: [
      "Corten steel construction with self-passivating rust patina",
      "ISO 668 and ISO 1496 compliant for global intermodal transport",
      "CSC plate with unique BIC code and weight certifications",
      "Twist-lock corner fittings for stacking and crane handling",
      "28 mm marine plywood flooring with cross-member support",
      "Available in GP, HC, open top, flat rack, reefer, and tank configurations",
      "Convertible to offices, homes, cafés, labour colonies, and security cabins",
      "PAN-India delivery with crane positioning and grout foundations",
    ],
    images: [],
    price: 280000,
    priceLabel: "Starting Price (GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "36",
    sku: "POC-CC-GUIDE",
    name: "Cargo Containers",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    description: "Cargo Containers: Types, Uses & Modular Building Opportunities — comprehensive guide covering GP, High Cube, flat rack, open top, reefer, tank containers and modular building conversions by Portable Office Cabin.",
    shortDescription: "Complete guide to cargo container types, ISO specifications, and modular building conversions for Indian buyers.",
    specifications: [
      { label: "Standard Sizes", value: "20 ft GP, 40 ft GP, 40 ft High Cube" },
      { label: "Material", value: "Corten steel, mild steel or stainless steel" },
      { label: "20 ft Payload", value: "28–29 tonnes" },
      { label: "40 ft Payload", value: "26–27 tonnes" },
      { label: "40 ft HC Internal Height", value: "2.90 m (9 ft 6 in)" },
      { label: "Construction", value: "Corrugated walls, marine plywood floor, double door access" },
      { label: "Standards", value: "ISO 668, ISO 1496, CSC 1972" },
      { label: "Conversion Options", value: "Offices, homes, cafés, labour colonies, security cabins" },
    ],
    features: [
      "Corten steel structure with corrugated wall panels for maximum durability",
      "Available in GP, High Cube, flat rack, open top, reefer, and tank configurations",
      "Fully convertible to modular offices, container homes, cafés, and labour colonies",
      "20 ft and 40 ft sizes with High Cube option for extra volume",
      "Double door cargo access with locking bars and weather seals",
      "Corner castings and twist-lock fittings for safe stacking and crane handling",
      "Temperature-controlled options from +25°C to -60°C for perishables",
      "PAN-India delivery with crane positioning and installation support",
    ],
    images: [],
    price: 280000,
    priceLabel: "Starting Price (GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "37",
    sku: "POC-CSC-PINK",
    name: "Cargo Storage Containers Pink",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    // "ISO shipping containers" → "steel shipping containers" 2026-12-04: no record shows a certification.
    description: "Pink cargo storage containers — steel shipping containers finished in vibrant pink shades for branding, retail pop-ups, cafés, offices, and modular buildings. Available in 20ft and 40ft sizes with full customisation.",
    shortDescription: "Vibrant pink cargo containers for retail, cafés, offices, and branding — 20ft & 40ft sizes with full fit-out options.",
    specifications: [
      { label: "Sizes Available", value: "20ft x 8ft (this listing); 10ft / 40ft on quotation" },
      // "(IS 2062)" removed 2026-12-04: no mill certificate or record supports the grade.
      { label: "Material", value: "Corten Steel or Mild Steel" },
      { label: "Paint System", value: "Epoxy primer + PU topcoat" },
      { label: "Colour Options", value: "RAL 3015 Light Pink, Pantone Hot Pink, Custom Brand Match" },
      { label: "Floor Load", value: "250–500 kg/sqm" },
      { label: "20ft Volume", value: "~33 cubic metres" },
      { label: "40ft Volume", value: "~67 cubic metres" },
      { label: "Insulation", value: "PUF / EPS / Rockwool 50–100mm" },
    ],
    features: [
      "Vibrant pink finish with UV-resistant marine-grade polyurethane topcoat",
      "40% more visual attention than standard grey or blue containers",
      "Same structural strength as regular shipping containers",
      "Available as shops, cafés, offices, homes, security cabins, and washroom blocks",
      "Customisable in RAL 3015, Pantone hot pink, or brand-matched shades",
      "This listing is a used (second-hand) 20 ft × 8 ft container, finished in pink",
      "Rental option available for events and campaigns — quoted monthly",
      "PAN-India delivery with hydra crane setup and installation support",
    ],
    images: [],
    price: 250000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "38",
    sku: "POC-SC-CARGO",
    name: "Cargo Shipping Container",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    // "ISO standardized" / "ISO" removed from both descriptions 2026-12-04 (no CSC plate or certificate on
    // record for the unit sold); the material named instead is the Material row below.
    description: "Cargo shipping container — corten steel boxes for intermodal freight transport and modular building conversions. 20ft, 40ft, and 40ft High Cube units available for offices, homes, labour colonies, and site facilities across India.",
    shortDescription: "Corten steel cargo shipping containers for freight, storage, and modular conversions — 20ft, 40ft & HC sizes with pan-India delivery.",
    specifications: [
      { label: "Size (L × W)", value: "20 ft × 8 ft" },
      { label: "Standard Sizes", value: "20 ft GP, 40 ft GP, 40 ft High Cube" },
      // "Standards: ISO 668, ISO 6346, CSC 1972" removed from the listing 2026-12-04: no CSC plate or
      // certificate is on record for the unit sold. The page text explaining the standards stays.
      { label: "Material", value: "Corten Weathering Steel (2–4 mm sidewalls)" },
      { label: "20 ft Volume", value: "~33 m³ (1 TEU)" },
      // The 20 ft payload row sits here so that the feed's six highlights (the first six rows) stay
      // about the 20 ft unit sold, instead of promoting the 40 ft HC row when the Standards row went.
      { label: "Max Payload (20 ft)", value: "28,280 kg" },
      { label: "40 ft Volume", value: "~67 m³ (2 TEU)" },
      { label: "40 ft HC Volume", value: "~76 m³" },
      { label: "Floor Load", value: "7.1 tons/m²" },
      { label: "Stacking", value: "Up to 9 high with twistlocks" },
    ],
    features: [
      // "ISO 668 compliant" and "CSC-certified with safety plate" removed 2026-12-04, as the Standards row:
      // no CSC plate or certificate is on record for the unit sold (docs/claims). The page text explaining
      // the standards stays.
      "Corten weathering steel construction with self-passivating rust patina",
      "Available as dry storage, high cube, reefer, open top, flat rack, and tank configurations",
      "Converts into offices, homes, labour colonies, cafés, security cabins, and rooftop sheds",
      "One-trip, cargo-worthy, WWT, and as-is condition grades available",
      "Pan-India delivery with crane installation from Portable Office Cabin",
    ],
    // Main image FIRST (unchanged) — it stays the LCP preload / JSON-LD / OG image, so the gallery
    // additions are presentation-only. The interior shot sits LAST by request. The fourth exterior
    // photo from the original upload batch (AI-generated, blue sky) was rejected and is not used.
    images: [
      "/images/products/cargo-shipping-container-main.webp",
      "/images/products/cargo-shipping-container-gallery-1.webp",
      "/images/products/cargo-shipping-container-gallery-2.webp",
      "/images/products/cargo-shipping-container-gallery-3.webp",
      "/images/products/cargo-shipping-container-interior.webp",
    ],
    price: 145000,
    priceLabel: "Starting Price (GST & Transport Extra)",
    featured: false,
    inStock: true,
  },
  {
    id: "39",
    sku: "POC-WA-G1",
    name: "Workmen Accommodation",
    category: "G+1 Workmen Accommodation",
    categorySlug: "g1-workmen-accommodation",
    // Owner, 2026-12-08 (#431): ENQUIRY-ONLY (productCommerce.ts). No document supports a BIS, NBC
    // 2016, BOCW Act or EHS/ESG claim for this build, so none is made.
    // Owner's page copy, 2026-12-13: the block is 60 × 24 ft, G+1 (1,440 sq ft gross per floor, 2,880 sq ft
    // gross in total), upper floor for sleeping rooms, ground floor for more rooms or shared facilities.
    // It is still supplied on enquiry: the room and bed layout, fittings, delivery and installation scope
    // (including who arranges the crane and upper-floor stacking) are confirmed in the written quotation.
    // Owner's 80 × 24 ft copy, 2026-12-13: the page also lists an 80 × 24 ft G+1 block (1,920 sq ft gross
    // per floor, 3,840 sq ft in total), so the size rows below name both blocks. Owner's three-size brief,
    // 2026-12-14: and a 100 × 24 ft G+1 block (2,400 sq ft gross per floor, 4,800 sq ft in total). Owner's
    // 40 × 24 ft copy, 2026-12-15: and, listed first, a 40 × 24 ft G+1 sleeping block (960 sq ft gross per
    // floor, 1,920 sq ft in total; quoted by site, no price). Owner's 90 × 24 ft copy, 2026-12-16: and a
    // 90 × 24 ft G+1 block for length-constrained sites (2,160 sq ft gross per floor, 4,320 sq ft in
    // total). Owner's 120 × 24 ft copy, 2026-12-16: and, listed last, a 120 × 24 ft G+1 block for long,
    // narrow sites (2,880 sq ft gross per floor, 5,760 sq ft in total). The base building prices are page
    // content only (quoteOnlyPriceOptions.ts), never in this record.
    // Worker ranges, single-storey options and turnkey camp contents are custom camps, quoted
    // separately on the page (WorkmenAccommodationContent.tsx). price/priceLabel below are the legacy
    // catalogue figure kept for the admin record; no customer-facing page shows them for this SKU.
    description: "A two-storey modular building for sleeping rooms and shared facilities on sites with limited space. The upper floor is arranged for sleeping rooms. The ground floor can accommodate additional rooms or a mix of dormitories, kitchen and dining space, storage and a supervisor’s room.",
    shortDescription: "40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft G+1 modular block for sleeping rooms and shared facilities, 1,920, 2,880, 3,840, 4,320, 4,800 or 5,760 sq ft gross over two floors, supplied on enquiry. Room and bed layout, fittings and installation are confirmed in your written quotation.",
    specifications: [
      { label: "Configuration", value: "G+1 (ground floor + one upper floor)" },
      // "Dimensions" in the label: the page's "Size:" line shows the first row whose label names
      // dimensions, size or floor area (ProductDetailServer sizeSpec), so it shows the footprint.
      { label: "Dimensions (Outside Footprint)", value: "40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft" },
      { label: "Gross Area per Floor", value: "960 sq ft (40 × 24 ft), 1,440 sq ft (60 × 24 ft), 1,920 sq ft (80 × 24 ft), 2,160 sq ft (90 × 24 ft), 2,400 sq ft (100 × 24 ft) or 2,880 sq ft (120 × 24 ft)" },
      { label: "Total Gross Floor Area", value: "1,920 sq ft (40 × 24 ft), 2,880 sq ft (60 × 24 ft), 3,840 sq ft (80 × 24 ft), 4,320 sq ft (90 × 24 ft), 4,800 sq ft (100 × 24 ft) or 5,760 sq ft (120 × 24 ft); usable room area depends on the final layout" },
      { label: "Upper Floor", value: "Sleeping rooms opening onto a covered walkway, reached by an external steel staircase" },
      { label: "Ground Floor", value: "Additional sleeping rooms, or kitchen and dining space, a lockable store, a supervisor’s room or a first-aid room" },
      { label: "Toilets & Bathing", value: "Can be planned in a separate block near the accommodation" },
      { label: "Frame", value: "Factory-built steel frame" },
      { label: "Walls & Roof", value: "Insulated sandwich panels and a sloped sheet roof" },
      { label: "Wall/Roof Panel Options", value: "PUF/EPS sandwich panels, PPGI sheets, Aerocon panels" },
      { label: "Insulation Options", value: "40–60 mm PUF for hot and coastal climates" },
      { label: "Fittings", value: "Windows, doors, fans, lights and wiring fitted at the factory to the agreed specification, confirmed in your written quotation" },
      { label: "Room & Bed Layout", value: "Confirmed in your written quotation" },
      { label: "Installation", value: "Upper-floor modules lifted and stacked by crane on site; your written quotation confirms the delivery and installation scope, including who arranges the crane and the stacking" },
      { label: "Relocation", value: "Can be dismantled and relocated when the project ends" },
    ],
    features: [
      "40 × 24 ft G+1 block: 960 sq ft gross per floor, 1,920 sq ft in total, with sleeping rooms on both floors for sites with existing dining, toilets and bathing facilities",
      "60 × 24 ft G+1 block: 1,440 sq ft gross per floor, 2,880 sq ft in total, for sites with limited space",
      "80 × 24 ft G+1 block: 1,920 sq ft gross per floor, 3,840 sq ft in total, to keep sleeping rooms, dining and storage in one building",
      "90 × 24 ft G+1 block: 2,160 sq ft gross per floor, 4,320 sq ft in total, for sites with about 95 ft of clear length",
      "100 × 24 ft G+1 block: 2,400 sq ft gross per floor, 4,800 sq ft in total, to bring sleeping rooms, dining and site support into one building",
      "120 × 24 ft G+1 block: 2,880 sq ft gross per floor, 5,760 sq ft in total, for long, narrow sites that need more space for a larger crew within two storeys",
      "Upper-floor sleeping rooms open onto a covered walkway reached by an external steel staircase",
      "Ground floor for more sleeping rooms, or kitchen and dining space, a store, a supervisor’s room or a first-aid room",
      "Factory-built steel frame, insulated sandwich panels and a sloped sheet roof",
      "Windows, doors, fans, lights and wiring fitted at the factory to the agreed specification",
      "Room and bed layout, fittings, delivery and installation scope (including the crane and upper-floor stacking) confirmed in your written quotation",
      "40–60 mm PUF insulation options for hot Rajasthan or coastal Chennai/Mumbai climates",
      "Relocatable: the block can be dismantled and moved to a new project site",
      "Complete camps with dormitories, kitchens and toilet blocks quoted to your headcount and site",
      "Pan-India delivery with after-sales expansion and relocation support",
    ],
    // Owner, 2026-12-13: the images supplied with the 60 × 24 ft page copy. All three are AI-generated
    // (C2PA in each original: Ideogram for the three-quarter view, Google for the front and room views),
    // so each carries the IPTC digital source type in its own XMP. The owner asked for no "concept" or
    // "illustrative" text on them, so they carry no visible label; nothing calls them photographs
    // (workmenAccommodation.test.ts). The earlier render (workmen-accommodation-g1-main.webp) left this
    // gallery; the file stays, still used by the Madurai labour colony city page.
    images: [
      "/images/products/workmen-accommodation-60x24-g1-three-quarter.webp",
      "/images/products/workmen-accommodation-60x24-g1-front.webp",
      "/images/products/workmen-accommodation-60x24-g1-room.webp",
    ],
    price: 2000000,
    priceLabel: "Starting Price (GST & Transport Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "40",
    sku: "POC-LC-PREFAB",
    name: "Labour Colony",
    category: "G+1 Workmen Accommodation",
    categorySlug: "g1-workmen-accommodation",
    description: "Prefabricated labour colony — structured worker accommodation for construction sites, metro rail projects, refineries, and industrial plants. Single-storey, G+1, and G+2 modular configurations with dormitories, kitchens, toilets, and dining halls.",
    shortDescription: "Prefab labour colonies for 50–500+ workers — G+1/G+2 modular blocks with turnkey delivery across India.",
    specifications: [
      // First row on purpose: this is the configuration the indicative price on the page
      // is quoted for. 80 × 24 ft = 1,920 sq ft per floor across 3 levels (G+2) = 5,760
      // sq ft, which puts ₹42,00,000 at ~₹729/sq ft — inside the Standard PUF band listed
      // below, so the figures on this page corroborate each other rather than conflict.
      { label: "Priced Configuration", value: "80 ft × 24 ft, Ground + 2 Floors (G+2) — 5,760 sq ft built-up" },
      { label: "Capacity Range", value: "50–500+ workers per colony" },
      { label: "Configurations", value: "Single-storey, G+1, G+2 modular blocks" },
      { label: "Structural System", value: "MS columns & rafters, PEB structures, container modules" },
      { label: "Wall Panels", value: "50–100 mm PUF/EPS sandwich panels, PPGI, Aerocon" },
      { label: "Roofing", value: "Sloped steel with PUF/EPS insulation, ridge vents, gutters" },
      // Per-sq-ft pricing tiers were removed here (Aug 2026): the product now sells online at
      // ONE fixed GST-inclusive price for the priced configuration above, and rate ranges in
      // the spec table would contradict it. Panel/build tiers live on as material options.
      { label: "Build Tiers", value: "Economy (EPS, 10–15 yr) · Standard (PUF, 15–25 yr) · Premium (PEB, 25–40+ yr)" },
      { label: "Installation", value: "On-site time depends on the camp size, layout and site readiness" },
    ],
    features: [
      "Single-storey, G+1, and G+2 configurations for projects of all scales — 50 to 500+ workers",
      "Complete integrated facilities — dormitories, canteens, kitchens, toilets, recreation rooms, security cabins",
      "PUF/EPS sandwich panels with 50–100 mm insulation for thermal comfort in extreme Indian climates",
      "Recyclable steel and relocatable modular structures",
      "Turnkey delivery including bunk beds, sanitary fittings, electrical systems, and plumbing connections",
      "Container-based dormitory units for ultra-fast deployment at remote highway and solar project sites",
      // Was "Compliance with BIS, NBC 2016, BOCW Act, and client EHS/ESG audit standards". Removed 2026-12-18
      // (owner): no record supports the compliance claim (docs/claims/sitewide-claims-2026-11-26.md).
      "Written specification for every configuration, for your site safety team to check against its requirements",
      "Pan-India delivery across Mumbai, Ahmedabad, Hyderabad, Kanpur, and 20+ states with after-sales support",
    ],
    // Only the image that represents the block sold (owner, 1 Dec 2026): the owner-approved Google
    // Shopping photo (#388), ONE 80 ft x 24 ft G+2 block. The whole-camp images and the cutaway
    // are not in this gallery or its structured data (files kept; see the import note above).
    images: [labourColonyNew1],
    price: 4200000,
    priceLabel: "Starting Price (GST & Transport Extra)",
    featured: true,
    inStock: true,
  },
  {
    // Owner, 2026-12-04: the listed price includes the split AC; executive furniture is a paid add-on
    // (not "fully furnished"); built in-house. Sale only: rental is its own listing, not this page.
    // The overall size below is the existing record's; no drawing or measurement on file verifies it yet.
    id: "41",
    sku: "POC-VIP-40",
    name: "VIP Container Office",
    category: "Container Offices",
    categorySlug: "container-offices",
    slug: "vip-container-office",
    description:
      "The VIP Container Office is a premium portable office built on a heavy-gauge 40 ft steel container footprint and finished to executive standards. Air-conditioned, insulated and fitted with a glass façade, modern interiors and a false ceiling with concealed lighting, it delivers the polish of a permanent office with the flexibility of a relocatable one. Built in-house by Portable Office Cabin and sold across India, every unit arrives finished with its split AC fitted, and the AC is included in the listed price; executive furniture is available as a paid add-on. Ideal for project offices, real estate sales lounges, corporate meeting rooms and executive cabins.",
    shortDescription:
      "Premium VIP container office, built in-house — split AC fitted and included in the price, insulated, glass façade and executive interiors; executive furniture is a paid add-on. 40×14×9 ft. For sale across India.",
    specifications: [
      { label: "Overall Size", value: "40 ft (L) × 14 ft (W) × 9 ft (H)" },
      { label: "Structure", value: "Heavy-gauge steel frame, corrosion-resistant" },
      { label: "Wall Panels", value: "Insulated PUF / rockwool sandwich panels" },
      { label: "Flooring", value: "Anti-skid vinyl or laminated wooden finish" },
      { label: "Ceiling", value: "False ceiling with concealed LED lighting" },
      { label: "Climate Control", value: "Split AC fitted as standard, included in the price" },
      { label: "Windows & Doors", value: "Glass façade / sliding glass windows, secure steel door" },
      { label: "Add-ons", value: "Executive furniture (paid add-on); washroom, pantry, partitions and branding on request" },
      { label: "Manufacturing", value: "Built in-house by Portable Office Cabin" },
    ],
    features: [
      "High-grade thermal insulation — PUF or rockwool sandwich panels for year-round comfort",
      "Premium interiors — laminated wall panelling, vinyl or wooden flooring, false ceiling with concealed lighting",
      "Split air conditioning fitted as standard and included in the price",
      "Ambient LED lighting and ample power points",
      "Glass façade / large windows for natural light and a contemporary, high-end look",
      "Executive furniture as a paid add-on — desks, conference table, cabinets and seating",
      "Attached washroom & pantry — self-contained configurations on request",
      "Branding-ready exterior — wrapped or painted in your company colours",
    ],
    // No photograph of this product exists yet (owner, 2026-12-04). The gallery shows the owner's
    // own five renders (owner, 2026-12-08: "it was our product"), with the "MODU-L" lettering an
    // earlier edit had put on them removed and nothing else changed. Each is labelled "Reference
    // image" (badge rule, owner 2026-12-08: no original with a C2PA or IPTC record is on file;
    // productImageDisclosure.ts / productImageCaptions.ts), and the gallery note says the unit sold
    // may differ. The lettered originals stay in public/images/products/
    // vip-container-office/, unused. productImageDisclosure.ts still lists id 41, so no image is
    // published as this product's photo (JSON-LD, og:image, cart thumbnail) until original camera
    // photographs of a finished 40 x 14 ft unit are supplied.
    images: [
      "/images/products/vip-container-office-render-front.webp",
      "/images/products/vip-container-office-render-angled.webp",
      "/images/products/vip-container-office-render-entrance.webp",
      "/images/products/vip-container-office-render-side.webp",
      "/images/products/vip-container-office-render-interior.webp",
    ],
    price: 800000,
    priceLabel: "Basic Price (GST, Transport & Installation Extra)",
    featured: true,
    inStock: true,
  },
  {
    id: "42",
    sku: "POC-CSO-4010",
    name: "Container Site Office",
    slug: "container-site-office",
    category: "Site Office Containers",
    categorySlug: "site-office-containers",
    description:
      "The Container Site Office by Portable Office Cabin is a ready-to-use office built inside a strong 40 ft x 10 ft MS (mild steel) container structure. It is made for project sites where a proper working office is needed quickly, without any civil construction.\n\n" +
      "The cabin comes fully fitted from the factory. Inside, there are 15 workstation tables, each with its own overhead file cabinet so drawings, bills and registers stay organised at every seat. All 15 workstations come with revolving chairs, so a full site team of engineers, supervisors and admin staff can be seated comfortably.\n\n" +
      "A half-portion partition inside the cabin creates a separate enclosed space, which works well as a project manager's cabin or a small meeting room for private discussions.\n\n" +
      "The cabin has provision for 2 air conditioners, with openings and electrical points ready. Every workstation table is fitted with 2 sockets and 5A switches for laptops, chargers and desk equipment. The complete internal wiring is done neatly at the factory, so only the main power connection is needed at site.\n\n" +
      "The heavy MS frame handles rough site conditions, rain, heat and transport without trouble. The whole unit can be lifted onto a truck and shifted when the project moves to a new location, so the same office serves project after project. Only a simple levelled surface is needed at site, with no foundation work.\n\n" +
      "Key details: size 40 ft x 10 ft, MS container structure, 15 workstation tables with overhead file cabinets, 15 revolving chairs, 1 half-portion partition cabin, provision for 2 ACs, 2 sockets with 5A switches on each table. Suitable for construction sites, highway and infrastructure projects, builder sites, factories, warehouses, solar and power projects and mining sites. Layout can be customised on request.",
    shortDescription:
      "Ready-to-use 40 ft × 10 ft MS container site office — 15 workstations with overhead file cabinets and revolving chairs, manager cabin, provision for 2 ACs. Factory-wired, no foundation needed, shifts with your project.",
    specifications: [
      { label: "Size (L × W)", value: "40 ft × 10 ft" },
      { label: "Structure", value: "MS (Mild Steel) container" },
      { label: "Workstations", value: "15 tables, each with overhead file cabinet" },
      { label: "Seating", value: "15 revolving chairs" },
      { label: "Manager Cabin", value: "1 half-portion partition cabin / meeting room" },
      { label: "Air Conditioning", value: "Provision for 2 ACs (openings + points ready)" },
      { label: "Power per Table", value: "2 sockets with 5A switches" },
      { label: "Wiring", value: "Complete internal wiring factory-fitted" },
      { label: "Foundation", value: "None — simple levelled surface only" },
      { label: "Relocation", value: "Craneable — lifts onto a truck and shifts with the project" },
    ],
    features: [
      "Ready-to-use office in a strong 40 ft × 10 ft MS container — no civil construction needed",
      "15 workstation tables, each with its own overhead file cabinet for drawings, bills and registers",
      "15 revolving chairs — seats a full site team of engineers, supervisors and admin staff",
      "Half-portion partition creates a project manager's cabin or private meeting room",
      "Provision for 2 air conditioners with openings and electrical points ready",
      "2 sockets and 5A switches at every workstation for laptops, chargers and desk equipment",
      "Complete internal wiring done at the factory — only the main power connection needed at site",
      "Heavy MS frame handles rough site conditions, rain, heat and transport; relocates project after project",
    ],
    // Main exterior FIRST (clean front elevation — the GMC/JSON-LD/OG primary), then the two
    // three-quarter views and the rear; the 15-workstation interior sits LAST as the closer.
    images: [
      "/images/products/container-site-office-main.webp",
      "/images/products/container-site-office-side.webp",
      "/images/products/container-site-office-side-angle.webp",
      "/images/products/container-site-office-rear.webp",
      "/images/products/container-site-office-interior.webp",
    ],
    price: 620000,
    priceLabel: "+ 18% GST — Total ₹7,31,600",
    featured: false,
    inStock: true,
  },
  {
    // CIVIL CONSTRUCTION SERVICE, not a manufactured unit — an RCC house cast on the customer's
    // own plot. kind:"service" + priceConfirmed:false in productCommerce.ts keep it out of
    // isPurchasable(), so no Add to Cart, no JSON-LD Offer price and no Merchant feed entry.
    // Priced per sq ft after a site visit; the rate band is NOT published until the owner
    // supplies it.
    // `name` is the breadcrumb leaf, the product-card title and the A-Z index label. Renamed
    // 2026-09-07 with the cluster retarget (see productCommerce.ts id "45"): "Construction
    // Individual Building" is a phrase almost nobody searches. The explicit `slug` below pins
    // the URL, so renaming this CANNOT move the page — leave that slug alone.
    id: "45",
    sku: "POC-CIB-RCC",
    name: "Individual House Construction",
    category: "Home Construction",
    categorySlug: "home-construction",
    slug: "construction-individual-building",
    description:
      "Individual house construction on your own plot, built in reinforced cement concrete. One house, one plot, one owner — footings, columns, beams and slabs cast in place, with block masonry walls between them. Floor plans, room sizes, floor count and finishes are decided by you at design stage rather than handed to you. G+1 through G+5 frames, designed against your plot size, the setbacks your local authority requires and the soil below it.",
    shortDescription:
      "RCC individual house construction on your plot — design, structure and finishing",
    specifications: [
      { label: "Construction Type", value: "RCC frame — footings, columns, beams and slabs" },
      { label: "Walls", value: "Block masonry between the frame" },
      { label: "Floors", value: "G+1 to G+5, subject to local building rules" },
      { label: "Built On", value: "Customer's own plot" },
      { label: "Pricing Basis", value: "Per sq ft of built-up area, quoted after site visit" },
      { label: "Scope Options", value: "Construction only, or design, drawings and approvals included" },
    ],
    features: [
      "Designed around your plot, its setbacks and the road it faces",
      "Structural drawings prepared before anything is cast",
      "G+1 to G+5 frames — sized at design stage for the final height",
      "Specification agreed in writing before work starts",
      "Electrical and plumbing points set against your furniture layout",
      "Handover with the drawings that describe what was actually built",
    ],
    images: [
      "/images/products/construction-individual-building-front-elevation.webp",
      "/images/products/construction-individual-building-street-view.webp",
      "/images/products/construction-individual-building-side-elevation.webp",
      "/images/products/construction-individual-building-entrance-hall.webp",
      "/images/products/construction-individual-building-living-room.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    // CONTAINER CAFE & RESTAURANT — a built-to-order project, QUOTE ONLY. kind:"custom" +
    // priceConfirmed:false in productCommerce.ts keep it out of isPurchasable(): no price, no Add
    // to Cart, no JSON-LD Offer (the schema helper emits a Service node) and no Merchant feed
    // entry. Copy is the owner's "Container Cafe & Restaurant · Product page content" document
    // (17 Oct 2026); the long-form sections live in ContainerCafeRestaurantContent.tsx.
    // Filed under Portable Cabins on the owner's instruction (2026-10-17) — no new category.
    // The explicit `slug` pins the canonical URL to the document's /container-cafe-restaurant.
    // Every image is an AI-generated render; the gallery note (productImageCaptions.ts) says so.
    // Display name "and", not "&" (owner, 2026-10-19), matching the title and H1 set in #152; it is
    // what the product card, the A–Z index and the breadcrumb show. id, sku and slug are unchanged.
    id: "47",
    sku: "POC-CCR-CUSTOM",
    name: "Container Cafe and Restaurant",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    slug: "container-cafe-restaurant",
    description:
      "Most cafe ideas don't stall because of the coffee. They stall at the building. You find a good spot, then spend months on deposits, interior contractors and a landlord who won't let you touch the walls. By the time the shutter finally goes up, half the budget is gone.\n\nA container cafe flips that around. We build the whole thing at our unit, from the kitchen counter to the lights and the signboard, while you work on your menu and hire your team. Then it arrives on a trailer, gets placed on site, and you're ready to open once the final connections are done. It also happens to look great, which is no small thing when half your customers will take a photo before they take a sip.",
    shortDescription:
      "Custom-built container cafes and restaurants — takeaway kiosks, dine-in cafes, full-kitchen restaurants and stacked designs, built to order.",
    specifications: [
      { label: "Sizes", value: "10 ft, 20 ft or 40 ft containers, 2 × 40 ft side by side, or stacked units" },
      { label: "Approx. Footprint", value: "10 × 8 ft to 40 × 16 ft on one level; two floors when stacked" },
      { label: "Headroom", value: "High cube containers give about a foot of extra headroom" },
      { label: "Formats", value: "Takeaway kiosk, dine-in cafe, restaurant with a full kitchen, two-storey or rooftop cafe, food court cluster" },
      { label: "Container Options", value: "Refurbished shipping container or a new container-style build" },
      { label: "Kitchen Planning", value: "Planned around your menu — power and plumbing sized to your equipment" },
      { label: "Site Base", value: "Usually a level concrete plinth or pedestals; the base drawing is confirmed for your site" },
      { label: "Delivery & Setup", value: "Transport, crane placement, utility connections, anchoring and final setup as set out in your approved quotation" },
      { label: "Pricing Basis", value: "Built to order — your itemised quotation lists exactly what is included" },
      { label: "Timeline", value: "Depends on size and interiors — a firm timeline comes with your quote" },
    ],
    features: [
      "Built off-site while your plot is prepared, so both jobs run at the same time",
      "No heavy civil work and no ripping out a previous tenant's interiors",
      "Can be lifted onto a trailer and moved if the lease ends or a better spot comes up",
      "Big glass windows, a deck and your branding — hard to walk past",
      "Works on highway plots, farm land, resort lawns, campuses and tech park courtyards",
      "Kitchen planned around your menu, from a coffee bar to a tandoor and two fryers",
      "Itemised quote, so nothing is hidden",
    ],
    // Hero = the container kitchen (a single-level fit-out every format shares); the stacked
    // concept's exterior views and its upper-floor dining room follow. All renders.
    images: [
      "/images/products/container-cafe-restaurant/container-cafe-restaurant-kitchen.webp",
      "/images/products/container-cafe-restaurant/container-cafe-restaurant-front-exterior.webp",
      "/images/products/container-cafe-restaurant/container-cafe-restaurant-staircase-deck.webp",
      "/images/products/container-cafe-restaurant/container-cafe-restaurant-aerial.webp",
      "/images/products/container-cafe-restaurant/container-cafe-restaurant-dining-interior.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /**
     * PORTABLE SHOP CABIN — 10 ft × 10 ft (id 48, SKU POC-PSC-1010), at
     * /products/portable-shop-cabin. Long-form sections live in PortableShopCabinContent.tsx.
     *
     * PRICE: owner-approved on 2026-10-18 for online sale at ₹1,77,000 incl. 18% GST.
     * sellPrice(150000) = 177000 exactly, so the commerce basePrice is 150000. The page, cart,
     * checkout, JSON-LD and feed all read that one row; no copy on the page types the figure.
     *
     * CONFIGURATION: glass front with a lockable entrance door — what every render shows. The
     * owner's draft described a rolling shutter; the owner chose the glazed configuration
     * instead (2026-10-18), so a shutter is offered only as a quoted alternative.
     *
     * CONFIRMED FACTS ONLY: height, wall/roof/floor materials, electrical point counts and the
     * standard colour were still placeholders in the owner's draft, so no row states them.
     * Add them here when the owner confirms the build. Every image is an AI-generated render;
     * the gallery note and alt text (productImageCaptions.ts) say so.
     *
     * `name` carries the size because the cart, checkout and order lines show `name`, and the
     * agreed 10 ft × 10 ft must read the same there as in the H1, JSON-LD and feed title. The
     * explicit `slug` pins the URL, so the name can change without moving the page.
     * Appended after the Container Cafe & Restaurant (id 47), so every existing product keeps its
     * position in the array; within Portable Cabins it is listed last.
     */
    id: "48",
    sku: "POC-PSC-1010",
    name: "Portable Shop Cabin — 10 ft × 10 ft",
    slug: "portable-shop-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description:
      "A compact retail space, built in our workshop and delivered to your site. The 10 ft × 10 ft cabin gives you 100 sq ft of floor area on an MS steel frame, with a glazed display front, a lockable entrance door, flooring, internal wiring and LED lights fitted before it leaves the workshop.\n\nOnce the cabin is placed on a prepared base and connected to the main power supply, you can fit it out and stock it. It suits a kirana counter, a mobile accessories shop, a small boutique or a ticket counter. If your business moves, the cabin can be lifted and taken to another prepared site.",
    shortDescription:
      "A 10 ft × 10 ft workshop-built shop cabin with a glazed display front and lockable door — 100 sq ft of retail space, delivered to your site.",
    specifications: [
      { label: "Size", value: "10 ft × 10 ft (L × W)" },
      { label: "Floor Area", value: "100 sq ft — usable internal space depends on wall thickness" },
      { label: "Frame", value: "MS steel structure, primed and painted" },
      { label: "Front", value: "Glazed display front with a lockable entrance door" },
      { label: "Flooring", value: "Fitted in the workshop before dispatch" },
      { label: "Electricals", value: "Internal wiring and LED lights, fitted in the workshop" },
      { label: "Relocatable", value: "Yes — can be lifted and moved to another prepared site" },
      // Labelled door-to-door on purpose, as on the Steel Portable Cabin: the template's
      // "Dispatch: Within 7–10 working days" chip and the JSON-LD handlingTime carry 7–10;
      // door-to-door is dispatch plus zone transit, matching the commerce deliveryDays.
      { label: "Door-to-Door Lead Time", value: DOOR_TO_DOOR_LEAD_TIME },
      { label: "Not in the Price", value: "Transport, installation, site base, mains connection, shelves, sales counter and AC" },
    ],
    features: [
      "Built in our workshop and delivered to your site",
      "100 sq ft of shop floor on a 10 × 10 ft footprint",
      "MS steel frame, primed and painted",
      "Glazed display front and a lockable entrance door",
      "Flooring, internal wiring and LED lights fitted before dispatch",
      "Relocatable — lift it onto a truck and set it up at a new site",
      "Shelves, sales counter, AC, brand colours and signboard available on quotation",
    ],
    /* Gallery order: three-quarter view of the glazed front and door (hero, also the card / OG /
       feed image) → the fully glazed side → overhead view → solid rear wall. All renders. */
    images: [
      "/images/products/portable-shop-cabin/portable-shop-cabin-front-three-quarter.webp",
      "/images/products/portable-shop-cabin/portable-shop-cabin-glazed-side.webp",
      "/images/products/portable-shop-cabin/portable-shop-cabin-overhead.webp",
      "/images/products/portable-shop-cabin/portable-shop-cabin-rear-wall.webp",
    ],
    // Legacy mirror of the commerce base — every customer surface renders from
    // productCommerce.ts via sellPrice(), never from here. sellPrice(150000) = ₹1,77,000.
    price: 150000,
    priceLabel: "+ 18% GST — Total ₹1,77,000",
    featured: false,
    inStock: true,
  },
  {
    /*
     * STANDALONE WORKMEN SLEEPING CABIN (owner's page copy and images, 2026-12-15; rewritten by the
     * owner's copy of 2026-12-17). A furnished, single-room sleeping cabin in two sizes, 20 × 10 ft for six
     * people and 30 × 10 ft for eight, each sold with its furnishing package (steel bunk beds, mattresses,
     * lockers and basic electrical fittings). ENQUIRY-ONLY: productCommerce.ts has priceConfirmed false (no
     * Add to Cart, no JSON-LD offer, no Merchant feed item). The owner approved one GST-inclusive furnished
     * price per size as page content only (quoteOnlyPriceOptions.ts); no price is stored here. The page
     * shows them in the size selector (standaloneSleepingCabinSizes.ts). Filed under Portable Cabins like
     * the 40ft Bunkhouse and the Labour Hutments, and grouped with them under Worker Accommodation in the
     * portable cabin range (portableCabinRange.ts). The slug is unchanged since #478, so the URL stays.
     */
    id: "49",
    sku: "POC-SSC",
    // The owner's page title (2026-12-17).
    name: "Portable Worker Sleeping Cabin",
    slug: "standalone-sleeping-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, word for word. It is also the meta and JSON-LD description (productSEO.ts).
    description:
      "A furnished, single-room cabin for small crews that need sleeping space on site. Choose the 20 × 10 ft cabin for six people or the 30 × 10 ft cabin for eight people. Both sizes include steel bunk beds, mattresses, individual lockers, and basic electrical fittings.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A furnished, single-room sleeping cabin in two sizes: 20 × 10 ft for six people or 30 × 10 ft for eight, with steel bunk beds, mattresses, individual lockers and basic electrical fittings. Supplied on enquiry.",
    // Only what the owner's copy states. "Dimensions" in the first label: the page's "Size:" line shows
    // the first row whose label names dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "20 × 10 ft or 30 × 10 ft" },
      { label: "Floor Area", value: "200 sq ft (20 × 10 ft) or 300 sq ft (30 × 10 ft)" },
      { label: "Sleeps", value: "6 people (20 × 10 ft) or 8 people (30 × 10 ft)" },
      {
        label: "Furnishings (20 × 10 ft)",
        value: "3 two-tier steel bunk beds, 6 mattresses, 6 steel lockers, 1 wall-mounted folding table and 1 hook per berth",
      },
      {
        label: "Furnishings (30 × 10 ft)",
        value: "4 two-tier steel bunk beds, 8 mattresses, 8 steel lockers, 1 folding table with 2 stools and 1 hook per berth",
      },
      { label: "Bunks & Lockers", value: "Fitted at the factory; each locker has a hasp for a personal padlock" },
      { label: "Layout", value: "One sleeping room" },
      { label: "Frame", value: "Mild steel frame" },
      { label: "Walls", value: "Insulated sandwich panels" },
      { label: "Roof", value: "Sloped sheet roof" },
      { label: "Floor", value: "Vinyl flooring over cement board" },
      { label: "Door", value: "Lockable steel entrance door" },
      { label: "Windows", value: "Mesh-screened windows on both long walls for cross-ventilation" },
      { label: "Electrical", value: "Fan, LED lights, sockets and an MCB distribution board, fitted at the factory" },
      { label: "Toilet", value: "Not included: a separate toilet unit can be quoted if needed" },
      { label: "Delivery & Placement", value: "Transport and placement are quoted separately for your site" },
    ],
    features: [
      "20 × 10 ft cabin for six people or 30 × 10 ft cabin for eight people",
      "Furnished: steel bunk beds, mattresses, individual lockers and basic electrical fittings in both sizes",
      "Steel bunks and lockers fitted at the factory; each locker has a hasp for a personal padlock",
      "Mild steel frame, insulated sandwich panels, a sloped sheet roof and vinyl flooring over cement board",
      "Lockable steel entrance door and mesh-screened windows on both long walls for cross-ventilation",
      "Fan, LED lights, sockets and an MCB distribution board fitted at the factory",
      "Transport and placement are quoted separately for your site",
    ],
    // The 20 × 10 ft cabin's views, in the owner's order: front corner, then full side (the owner's
    // 2026-12-17 copy: "Front corner → full side → bunk-and-locker interior → floor plan"; no floor plan
    // was supplied). Its interior view is not shown (owner, 2026-12-22: "Hide interior for 20×10"): it has
    // four double bunks and four lockers and no table, where the furnished package has three bunks, six
    // lockers and a folding table. The file stays in public/ for a matching view later. They are the size
    // selector's default size, so they are also the card, og:image and JSON-LD images. The 30 × 10 ft
    // cabin's views, with its own interior, are in standaloneSleepingCabinSizes.ts.
    // All AI-generated (ChatGPT gpt-image, signed C2PA in each original); each served file carries the
    // IPTC digital source type in its XMP. No visible caption or label (owner); alts in
    // productImageCaptions.ts.
    images: [
      "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-front-corner.webp",
      "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-side.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * COMPACT WORKFORCE SITE (owner's page copy and images, 2026-12-15). A package of three
     * prefabricated buildings planned around one site layout: a 60 × 24 ft G+1 sleeping block from the
     * Workmen Accommodation range (id 39), a 30 × 10 ft dining unit and a 24 × 12 ft washroom unit.
     * ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no
     * JSON-LD offer, no Merchant feed item). The owner approved showing ONE GST-inclusive base package
     * price as page content only (quoteOnlyPackagePrices.ts); no price is stored here. Filed under G+1
     * Workmen Accommodation with the sleeping block it is built around, so it also joins Worker
     * Accommodation in the portable cabin range (portableCabinRange.ts). Id 50, not 49: 49 is the
     * Portable Worker Sleeping Cabin on its own unmerged branch. Appended last, so every existing product
     * keeps its position in the array.
     */
    id: "50",
    sku: "POC-CWS",
    name: "Prefab Workers’ Camp Package",
    slug: "compact-workforce-site",
    category: "G+1 Workmen Accommodation",
    categorySlug: "g1-workmen-accommodation",
    // The owner's introduction, word for word. It is also the meta and JSON-LD description (productSEO.ts).
    description:
      "Bring sleeping rooms, dining and washrooms together in three prefabricated buildings planned around one site layout. The package suits projects setting up accommodation for their first crew, with the building positions, pedestrian routes and utility connections planned before delivery.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 60 × 24 ft G+1 sleeping block, a 30 × 10 ft dining unit and a 24 × 12 ft washroom unit, planned around one site layout and supplied on enquiry.",
    // Only what the owner's copy states. "Dimensions" in the first label: the page's "Size:" line shows
    // the first row whose label names dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "60 × 24 ft G+1 sleeping block, 30 × 10 ft dining unit and 24 × 12 ft washroom unit" },
      { label: "Buildings", value: "Three prefabricated buildings planned around one site layout" },
      { label: "G+1 Sleeping Block", value: "Two-storey accommodation from the Workmen Accommodation range" },
      { label: "Dining Unit", value: "Separate dining space with a serving hatch, wash points and a floor drain" },
      { label: "Washroom Unit", value: "WCs, bathing points and urinals with internal plumbing and grouped connection points" },
      { label: "Site Area", value: "Around 6,000 sq ft of level ground for initial planning; the final footprint depends on the plot shape, access and space needed between buildings" },
      { label: "Site Layout", value: "Supplied with your quotation: the three building footprints, staircase position, pedestrian route, utility connection points and unloading side" },
      { label: "Included in the Base Package", value: "The three buildings, including their specified internal wiring, plumbing and fittings" },
      { label: "Quoted Separately", value: "Foundations, water tanks, septic or sewer connections, external water, drainage and power connections, kitchen appliances, loose furniture, transport, unloading and installation" },
    ],
    features: [
      "Three prefabricated buildings planned around one site layout",
      "60 × 24 ft G+1 sleeping block from the Workmen Accommodation range",
      "30 × 10 ft dining unit with a serving hatch, wash points and a floor drain",
      "24 × 12 ft washroom unit with WCs, bathing points and urinals",
      "A pedestrian path connects the sleeping block’s staircase to the washroom and dining units",
      "Site layout supplied with your quotation, so your team can coordinate bases and external services before delivery",
      "The layout can allow for a second sleeping block if your workforce grows",
    ],
    // The owner's three views in the owner's numbering (2026-12-15): aerial (named in the owner's copy),
    // the sleeping block's rear wall, and a ground-level view of all three buildings. All three are
    // AI-generated (ChatGPT gpt-image, signed C2PA in each original); each served file carries the IPTC
    // digital source type in its XMP. No visible label, caption or gallery note (owner: "All 3, no
    // note"); alts in productImageCaptions.ts. They are wider than 4:3, so the gallery shows them whole
    // ("contain", productGalleryFit).
    images: [
      "/images/products/compact-workforce-site/compact-workforce-site-aerial.webp",
      "/images/products/compact-workforce-site/compact-workforce-site-sleeping-block-rear.webp",
      "/images/products/compact-workforce-site/compact-workforce-site-front.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * 120 × 24 FT G+2 LABOUR COLONY (owner's listing copy and images, 2026-12-16). One engineered
     * three-storey block on its own page: 2,880 sq ft per floor, 8,640 sq ft across the three floors.
     * A separate listing from the Labour Colony (id 40), whose page names this size in its size table
     * without a price and keeps its own 80 × 24 ft G+2 Merchant offer. ENQUIRY-ONLY: productCommerce.ts
     * has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed
     * item). The owner approved showing ONE GST-inclusive listed price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here. Filed under G+1 Workmen Accommodation with
     * the Labour Colony, so it also joins Worker Accommodation in the portable cabin range
     * (portableCabinRange.ts). The owner's copy uses "Labour Colony" and "G+2" throughout and names no
     * city, wind, seismic, certification or lifespan claim. Appended last, so every existing product
     * keeps its position in the array.
     */
    id: "51",
    sku: "POC-LC-120G2",
    name: "120 × 24 ft G+2 Labour Colony",
    slug: "labour-colony-120x24-g2",
    category: "G+1 Workmen Accommodation",
    categorySlug: "g1-workmen-accommodation",
    // The owner's introduction, word for word. It is also the meta and JSON-LD description (productSEO.ts).
    description:
      "The 120 × 24 ft G+2 is our largest proposed three-storey Labour Colony block. It provides 8,640 sq ft across three floors on a 2,880 sq ft building footprint. It suits projects such as metro depots, ports, refineries and township developments where workforce accommodation must fit alongside plant, storage and other site operations.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "One engineered three-storey Labour Colony block for sites with limited ground space and a large workforce: 8,640 sq ft across three floors on a 2,880 sq ft footprint, supplied on enquiry.",
    // Only what the owner's copy states. "Dimensions" in the first label: the page's "Size:" line shows
    // the first row whose label names dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "120 × 24 ft, G+2 (three storeys)" },
      { label: "Floor Area", value: "2,880 sq ft per floor · 8,640 sq ft total" },
      { label: "Staircases & Walkways", value: "Two external steel staircases, one at each end, with covered walkways on both upper floors; final positions are confirmed on the project drawing" },
      { label: "Ground Floor", value: "Sleeping rooms, or a dining area, stores and a supervisor’s office" },
      { label: "Rooms & Beds", value: "Room and bed counts are agreed when the layout is finalised" },
      { label: "Factory-Fitted", value: "Windows, doors, fans, lights and wiring" },
      { label: "Installation", value: "Ground-floor modules on the prepared base, two upper floors stacked by crane, staircases and walkways fitted last" },
      { label: "Relocation", value: "Modules keep their lifting lugs for dismantling and relocation to another site" },
      { label: "Ground Needed", value: "An indicative level strip of about 125 × 28 ft for initial planning, plus room for stair access, crane setup and lifting" },
      { label: "Site Quotation", value: "Confirms the room and bed count, fittings, base drawing, installation scope, crane and stacking requirements, and transport charges" },
    ],
    features: [
      "One three-storey Labour Colony block: 8,640 sq ft across three floors on a 2,880 sq ft building footprint",
      "Frame, columns and base designed for the three-storey configuration before fabrication",
      "Two external steel staircases, one at each end, with covered walkways on both upper floors",
      "Ground floor for sleeping rooms, or a dining area, stores and a supervisor’s office",
      "Windows, doors, fans, lights and wiring fitted at our factory",
      "Upper floors stacked by crane on site; the modules keep their lifting lugs for relocation",
      "Transport quoted for your site in the written site quotation",
    ],
    // All five of the owner's views (owner, 2026-12-17: "Add all 3, fix text"). The page launched with the
    // rear view and the room only, because the first copy stated a third staircase in the middle that no
    // exterior view shows; the copy now states two external staircases, one at each end, as every
    // exterior view shows. Exteriors first (the three-quarter view is the primary image, so the card and
    // OG image match images[0]), then the room. All are AI-generated (ChatGPT gpt-image, signed C2PA in
    // each original); each served file carries the IPTC digital source type in its XMP. No visible label
    // (owner rule, 2026-12-15); alts in productImageCaptions.ts. The front and rear views are 3:1 and the
    // aerial 2:1, so the gallery shows the images whole ("contain", productGalleryFit).
    images: [
      "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-three-quarter.webp",
      "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-front.webp",
      "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-rear.webp",
      "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-aerial.webp",
      "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-room.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PREFAB WORKMEN DINING HALL (owner's page copy and images, 2026-12-17). A mess room for construction
     * and industrial crews in two sizes, a 20 × 10 ft cabin and a 40 × 12 ft hall, with fixed bench
     * seating, a serving counter and handwash provision. ENQUIRY-ONLY ("Request a Site Quote"), so
     * productCommerce.ts has priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed
     * item). The owner's copy sets both GST-inclusive base prices; they are page content only
     * (quoteOnlyPriceOptions.ts), shown in the size selector (workmenDiningHall.ts). No price is stored
     * here. Filed under Portable Cabins like the Portable Worker Sleeping Cabin, and grouped with it under
     * Worker Accommodation in the portable cabin range (portableCabinRange.ts). Id 52: 51 is the
     * 120 × 24 ft G+2 Labour Colony (#483). Appended last, so every existing product
     * keeps its position in the array.
     */
    id: "52",
    sku: "POC-WDH",
    name: "Portable Canteen Cabin for Workers",
    slug: "prefab-workmen-dining-hall",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, word for word. It is also the meta and JSON-LD description (productSEO.ts).
    description:
      "A dedicated mess room for construction and industrial crews, with fixed bench seating, a serving counter, and handwash provision. Choose a 20 × 10 ft cabin for a smaller crew or a 40 × 12 ft hall for larger meal sittings.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A prefab mess room for construction and industrial crews, with fixed bench seating, a serving counter and handwash provision, in a 20 × 10 ft cabin or a 40 × 12 ft hall, supplied on enquiry.",
    // Only what the owner's copy states. "Dimensions" in the first label: the page's "Size:" line shows
    // the first row whose label names dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "20 × 10 ft or 40 × 12 ft" },
      { label: "Floor Area", value: "200 sq ft (20 × 10 ft) or 480 sq ft (40 × 12 ft)" },
      { label: "Layout (20 × 10 ft)", value: "Two bench tables, a serving counter at one end, and one handwash point near the entrance" },
      { label: "Layout (40 × 12 ft)", value: "Four bench tables with a central aisle, a longer serving counter with a hatch, and two handwash points" },
      { label: "Structure", value: "Factory-built mild steel frame, insulated sandwich panels and a sloped sheet roof" },
      { label: "Seating & Counter", value: "Fixed bench seating and a stainless-steel serving counter" },
      { label: "Finishes", value: "Washable floor and lower-wall finishes" },
      { label: "Handwash", value: "Handwash fittings with taps, basins and trapped drainage to a common outlet" },
      { label: "Electrical", value: "Lights, fans, sockets and an MCB distribution board" },
      { label: "Windows", value: "Mesh-screened windows" },
      { label: "Cooking Equipment", value: "Not included: your site team or caterer arranges cooking equipment separately" },
      { label: "Delivery & Connections", value: "Transport, unloading and placement, and site water and drain connections are quoted separately" },
    ],
    features: [
      "20 × 10 ft cabin for a smaller crew or 40 × 12 ft hall for larger meal sittings",
      "Fixed bench seating, a serving counter and handwash provision in both sizes",
      "Factory-built mild steel frame, insulated sandwich panels and a sloped sheet roof",
      "Stainless-steel serving counter, and washable floor and lower-wall finishes",
      "Handwash fittings with taps, basins and trapped drainage to a common outlet",
      "Lights, fans, sockets, an MCB distribution board and mesh-screened windows",
      "The 40 × 12 ft model’s serving hatch allows meals to pass directly to the counter",
      "Designed to stand beside your existing food preparation area",
    ],
    // The 40 × 12 ft hall's views, which the size selector shows for that size (selected on load), in the
    // owner's order "exterior first, then its interior" (2026-12-17): three-quarter exterior, entrance
    // end, top view, interior. The 20 × 10 ft cabin's interior view is in workmenDiningHall.ts. Shown with
    // alt text and no visible caption or label (owner); alts in productImageCaptions.ts. They are 16:9,
    // 3:2 and 3:1, so the gallery shows them whole ("contain").
    images: [
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-three-quarter.webp",
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-entrance.webp",
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-top.webp",
      "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-interior.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * 40 × 10 FT PREFAB TOILET & SHOWER BLOCK (owner's page copy and images, 2026-12-17). One 400 sq ft
     * washroom block with separate men's and ladies' sections, each with its own entrance at the opposite
     * end and a full-height partition between them, in a toilet-only or a toilet-plus-shower layout.
     * ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no
     * JSON-LD offer, no Merchant feed item). The owner approved showing both layouts' GST-inclusive base
     * prices as page content only (quoteOnlyLayoutPrices.ts); no price is stored here. Filed under
     * Portable Toilet Cabins beside the 4-unit block (id 5), so it also joins Toilets in the portable
     * cabin range (portableCabinRange.ts). Id 53: 51 is the 120 × 24 ft G+2 Labour Colony and 52 the
     * Portable Canteen Cabin for Workers, each on its own unmerged branch. Appended last, so every existing
     * product keeps its position in the array.
     */
    id: "53",
    sku: "POC-PTSB-4010",
    name: "Prefab Toilet & Bathroom Block for Labour Camps",
    slug: "prefab-toilet-shower-block-40x10",
    category: "Portable Toilet Cabins",
    categorySlug: "portable-toilet-cabins",
    // The owner's introduction, word for word. It is also the meta and JSON-LD description (productSEO.ts).
    description:
      "A single 400 sq ft prefab washroom block with separate men’s and ladies’ sections. Each section has its own entrance at the opposite end of the block, with a full-height partition between the two. Choose a toilet-only layout or a toilet-plus-shower layout for crews that need to wash and change after a shift.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 400 sq ft prefab washroom block with separate men’s and ladies’ sections, in a toilet-only or a toilet-plus-shower layout, supplied on enquiry.",
    // Only what the owner's copy states; no price (the toilet category's spec table shows these rows too).
    // "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "40 × 10 ft" },
      { label: "Floor Area", value: "400 sq ft" },
      { label: "Sections", value: "Separate men’s and ladies’ sections, each with its own entrance at the opposite end of the block, with a full-height partition between the two" },
      { label: "Toilet-only Layout", value: "Men’s section: 4 WCs, 2 urinals, 2 washbasins. Ladies’ section: 4 WCs, 2 washbasins" },
      { label: "Toilet-plus-shower Layout", value: "Men’s section: 3 WCs, 2 urinals, 3 showers, 2 washbasins. Ladies’ section: 3 WCs, 3 showers, 2 washbasins" },
      { label: "Plumbing and Electricals", value: "Factory-fitted, including lighting, exhaust fans and an MCB distribution board" },
      { label: "Finishes", value: "Washable lower wall finishes and waterproof flooring sloped toward trapped floor drains" },
      { label: "Ventilation", value: "High-level ventilation with privacy screening" },
      { label: "Quoted Separately", value: "Transport, unloading and placement on a prepared level base, the water tank and stand, hot-water equipment, and external water and waste connections" },
    ],
    features: [
      "400 sq ft block with separate men’s and ladies’ sections",
      "Each section has its own entrance, at opposite ends of the block",
      "Full-height partition between the two sections",
      "Toilet-only or toilet-plus-shower layout",
      "Factory-fitted plumbing, lighting, exhaust fans and MCB distribution board",
      "Waterproof flooring sloped toward trapped floor drains",
      "High-level ventilation with privacy screening",
    ],
    // The owner's three views (2026-12-17), in the order the owner chose ("Use all 3"): the long side with
    // the men's and ladies' entrances at opposite ends, the men's section inside, and the roof from above.
    // All three are AI-generated (ChatGPT gpt-image, signed C2PA in each original); each served file
    // carries the IPTC digital source type in its XMP. No visible label, caption or gallery note (owner
    // rule, 2026-12-15); alts in productImageCaptions.ts. They are wider than 4:3, so the gallery shows
    // them whole ("contain", productGalleryFit).
    images: [
      "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-side.webp",
      "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-interior.webp",
      "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-roof.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * TOOL CRIB & ISSUE COUNTER CONTAINER (owner's page copy and images, 2026-12-17). A lockable 20 × 8 ft
     * steel tool room (160 sq ft): five-tier shelving on both long walls, two separately lockable mesh
     * cages at the far end and a shuttered issue counter near the personnel door, for factory maintenance
     * teams and construction sites. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed
     * false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The owner approved showing ONE
     * GST-inclusive ex-works price as page content only (quoteOnlyPackagePrices.ts); no price is stored
     * here. Filed under Cargo Storage & Shipping Containers, the category of the bare 20 ft storage
     * containers it is built from. Id 54: 52 is the Portable Canteen Cabin for Workers on its own unmerged branch
     * and 53 the Prefab Toilet & Bathroom Block for Labour Camps. Appended last, so every existing product keeps
     * its position in the array.
     */
    id: "54",
    sku: "POC-TCIC-2008",
    name: "Tool Store Container with Issue Counter",
    slug: "tool-crib-issue-counter-container",
    category: "Cargo Storage & Shipping Containers",
    categorySlug: "cargo-storage-shipping-containers",
    // The owner's introduction, word for word. It is also the meta and JSON-LD description (productSEO.ts).
    description:
      "A lockable steel tool room with five-tier shelving, two separately lockable mesh cages and a shuttered counter for issuing and returning tools. Designed for factory maintenance teams and construction sites.",
    // Shown on related-product tiles on other pages too (the shipping container listings), so it carries no price.
    shortDescription:
      "A 20 × 8 ft lockable steel tool room with shelving, two lockable mesh cages and a shuttered issue counter, supplied on enquiry.",
    // Only what the owner's copy states; no price (the cargo category's comparison table shows these rows
    // too). "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "20 × 8 ft" },
      { label: "Floor Area", value: "160 sq ft" },
      { label: "Shelving", value: "Heavy-duty, five-tier boltless steel shelving along both long walls, for power tools, fixings and boxed consumables" },
      { label: "Mesh Cages", value: "Two, at the far end, one on each side of the aisle; each locks separately from the room" },
      { label: "Issue Counter", value: "A rolling shutter in the long wall opens onto a waist-height laminated counter near the personnel door, with a shelf below for the issue register or tablet and a pegboard behind" },
      { label: "Shell", value: "New 20 × 8 ft steel container with a lockable personnel door" },
      { label: "Ventilation", value: "Two high-level ventilators" },
      { label: "Electrical", value: "LED lighting, sockets along the counter wall and an MCB distribution board" },
      { label: "Floor", value: "Steel plate floor with a slip-resistant finish" },
      { label: "Placement", value: "Arrives with the shelving, cages and counter fitted; placed on a prepared level base or suitable support blocks, and lifted by a Hydra crane for relocation" },
      { label: "Included in the Price", value: "The container, shelving, cages, counter, shutter and electrical fit-out (ex-works)" },
      { label: "Quoted Separately", value: "Transport and placement" },
    ],
    features: [
      "Lockable 20 × 8 ft steel tool room with 160 sq ft of floor area",
      "Five-tier boltless steel shelving along both long walls",
      "Two mesh cages at the far end, each locking separately from the room",
      "Rolling shutter over a waist-height laminated issue counter near the personnel door",
      "Pegboard behind the counter and a shelf below for the issue register or tablet",
      "Two high-level ventilators, LED lighting, sockets along the counter wall and an MCB distribution board",
      "Arrives with the shelving, cages and counter fitted; relocatable by Hydra crane",
    ],
    // The owner's four views (2026-12-17), in the order the owner chose ("All 4: order 2, 3, 4, 1"): a
    // three-quarter view with the shutter open, the counter and the end door; the long side straight on
    // with the shutter open; the roof from above; and the plain opposite long wall. No original of these
    // views is on record, so the files are served exactly as the owner dropped them, with no source claimed
    // either way. No visible label, caption or gallery note (owner rule, 2026-12-15); alts in
    // productImageCaptions.ts. The owner kept the copy as written ("laminated counter", two cages at the
    // far end) although the views show a steel counter and one cage mid-room, so the alts name only what
    // is visible. They are wider than 4:3, so the gallery shows them whole ("contain", productGalleryFit).
    images: [
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-three-quarter.webp",
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-front.webp",
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-roof.webp",
      "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * DRIVER REST & DISPATCH CABIN (owner's page copy and images, 2026-12-17). A 20 × 10 ft insulated
     * cabin (200 sq ft inside), one room with a steel bench and charging points for drivers and a dispatch
     * counter at the far end, for warehouses, transport yards, depots and freight terminals. The layout
     * text was matched to the three views on 2026-12-22 (owner: "Text to match pictures"). ENQUIRY-ONLY:
     * productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no
     * Merchant feed item). The owner approved showing ONE GST-inclusive ex-works price as page content
     * only (quoteOnlyPackagePrices.ts); no price is stored here. Filed under Portable Cabins, so it joins
     * Office & Site in the portable cabin range (portableCabinRange.ts). Id 56: 54 is the Tool Crib &
     * Issue Counter Container and 55 the Site Induction & Training Cabin, each on its own unmerged branch.
     * Appended last, so every existing product keeps its position in the array.
     */
    id: "56",
    sku: "POC-DRDC-2010",
    name: "Driver Rest Room Cabin for Warehouses",
    slug: "driver-rest-dispatch-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, its middle sentence matched to the views (owner, 2026-12-22). It is also the
    // JSON-LD description (productSEO.ts).
    description:
      "Give drivers a shaded place to wait, charge their phones and collect paperwork while their vehicle is called forward. This 20 × 10 ft insulated cabin is one room, with a steel bench and charging points for drivers and a dispatch counter for the clerk at the far end. It suits warehouses, transport yards, depots and freight terminals.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft insulated cabin with a steel bench, charging points and a dispatch counter in one room, supplied on enquiry.",
    // Only what the owner's copy states; no price. "Dimensions" in the first label: the page's "Size:" line
    // shows the first row whose label names dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq ft inside, in one room" },
      { label: "Driver Waiting Area", value: "A perforated steel bench, a wall shelf below sockets with USB points for charging phones, and two barred sliding windows on the long wall" },
      { label: "Dispatch Counter", value: "A counter across the far end of the same room, with space for the clerk’s computer and paperwork (computer equipment not included)" },
      { label: "Entrance", value: "A door in the end wall under a small sheet canopy on steel brackets, with chequer-plate steel steps" },
      { label: "Structure", value: "Mild-steel frame, insulated sandwich panels and a sloped sheet roof" },
      { label: "Electrical", value: "Arrives wired with a tube light, a ceiling fan, sockets with USB points and an MCB distribution board" },
      { label: "Site Layout", value: "The final site layout confirms which way the door and windows face" },
      { label: "Included in the Price", value: "The cabin and its fit-out: the steel bench, charging shelf, dispatch counter, barred sliding windows, ceiling fan, tube light, and entrance steps and canopy (ex-works)" },
      { label: "Quoted Separately", value: "Transport, unloading and placement" },
    ],
    features: [
      "20 × 10 ft insulated cabin with 200 sq ft inside, in one room",
      "Perforated steel bench for waiting drivers",
      "Wall shelf below sockets with USB points for charging phones",
      "Dispatch counter across the far end of the room",
      "Two barred sliding windows on the long wall, and an end-wall door under a small sheet canopy with chequer-plate steel steps",
      "Mild-steel frame, insulated sandwich panels and a sloped sheet roof, wired with a tube light, a ceiling fan, sockets and an MCB distribution board",
    ],
    // The owner's three views (2026-12-17), in the order the owner chose ("All 3: order 3, 1, 2"): the
    // outside from a front corner, the waiting room inside, and the end door straight on. The copy also
    // asks for a dimensioned floor plan; none was supplied, so the gallery has three views. No original of
    // these views is on record, so the files are served exactly as the owner dropped them, with no source
    // claimed either way. No visible label, caption or gallery note (owner rule, 2026-12-15); alts in
    // productImageCaptions.ts. Since 2026-12-22 the copy names only what the views show (owner: "Text to
    // match pictures"): one room, no outdoor bench and no partition between the bench and the counter. The
    // alts name only what is visible. They are 16:9, 2:1 and 3:2, so the gallery shows them whole ("contain").
    images: [
      "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-three-quarter.webp",
      "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-interior.webp",
      "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-entrance.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE COURTYARD HOUSE (owner's page copy and images, 2026-12-18). Two 30 × 12 ft modules, one
     * with the living room and kitchen and one with two bedrooms and a bathroom, joined by a covered
     * sit-out: 720 sq ft of enclosed space, for weekend houses, resort guest accommodation, living on site
     * during a main-house build or an estate caretaker's family. ENQUIRY-ONLY: productCommerce.ts has kind
     * "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The
     * owner's copy shows ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts); no
     * price is stored here. Filed under Prefab Homes, as the copy's publishing notes say. Id 60 and the
     * SKU are the ones the copy suggests; 57 to 59 are the Studio, 1BHK and Farm Stay homes, each on its
     * own unmerged branch. Appended last, so every existing product keeps its position in the array.
     */
    id: "60",
    sku: "POC-PCH-2x3012",
    name: "Portable Courtyard House, Two 30 × 12 ft Modules",
    slug: "portable-courtyard-house",
    category: "Prefab Homes",
    categorySlug: "prefab-homes",
    // The first paragraph of the owner's copy, word for word: the page's introduction beside the gallery.
    // The second paragraph and the size table open the copy below the gallery (PortableCourtyardHouseContent).
    description:
      "One 30 × 12 ft module holds the living room and kitchen. The other holds two bedrooms and a bathroom. A covered sit-out connects the two, giving you 720 sq ft of enclosed space plus a shaded area for outdoor dining, morning tea or seating.",
    // Shown on related-product tiles on other pages too (the other prefab homes), so it carries no price.
    shortDescription:
      "Two 30 × 12 ft modules with 720 sq ft of enclosed space and a covered sit-out between them: a living room and kitchen, two bedrooms and a bathroom. Supplied on enquiry.",
    // Only what the owner's copy states; no price (the Prefab Homes comparison table shows these rows
    // too). "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "Two modules, each 30 × 12 ft" },
      { label: "Enclosed Floor Area", value: "720 sq ft" },
      { label: "Covered Sit-out", value: "Typically 10–12 ft wide, open at both ends, under a steel-framed roof with insulated panels" },
      { label: "Module A", value: "Living and dining area of approximately 18 × 12 ft, and a kitchen of approximately 12 × 12 ft" },
      { label: "Module B", value: "Two bedrooms of approximately 11 × 12 ft and 12 × 12 ft, and a bathroom of approximately 7 × 5 ft" },
      { label: "External and Internal Height", value: "9 ft 6 in external, approximately 8 ft 6 in internal clear height" },
      { label: "Frame", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels" },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl finish" },
      { label: "Doors", value: "Steel main door, glazed sit-out door per module and internal flush doors" },
      { label: "Windows", value: "UPVC sliding windows with mesh" },
      { label: "Electrical", value: "Concealed wiring, MCB distribution board in each module, fan and light points" },
      { label: "Plumbing", value: "CPVC supply and PVC drainage for the kitchen and bathroom, with site connection points" },
      // Base cabinets under the kitchen counter and a wardrobe in each bedroom are included; upper kitchen
      // cabinets are not (owner, 2026-12-18).
      { label: "Included Fit-out", value: "Kitchen counter with base cabinets and sink, bathroom sanitaryware and wardrobes in both bedrooms" },
      { label: "Foundation", value: "Site-prepared plinth blocks or a concrete base, coordinated using the foundation drawing" },
      { label: "Included in the Price", value: "Both fitted modules and the covered sit-out roof" },
      { label: "Quoted Separately", value: "Paving or decking, foundation work, freight and crane hire" },
    ],
    features: [
      "Two 30 × 12 ft modules with 720 sq ft of enclosed space",
      "Covered sit-out between the modules, typically 10–12 ft wide and open at both ends",
      "Living and dining area of approximately 18 × 12 ft, with a glazed door opening onto the sit-out",
      "Kitchen of approximately 12 × 12 ft with a granite counter over base cabinets, sink, two-burner provision and exhaust fan",
      "Two bedrooms, each with a window and wardrobe",
      "Bathroom with a Western WC, wash basin, shower, geyser point and exhaust fan",
      "Mild-steel tubular frame with 50 mm PUF-insulated sandwich-panel walls and roof",
      "Concealed wiring with an MCB distribution board in each module",
    ],
    // The owner's four views, in the owner's gallery order (corrections, 2026-12-18): the exterior
    // perspective (front corner), the front view, the top view, then the living room and kitchen looking
    // out to the sit-out. A bedroom interior goes after them once one is supplied; no bedroom view or floor
    // plan has been supplied yet. The files are served exactly as the owner dropped them. They are design
    // visualisations, and the owner chose to say so in each hidden alt text only ("Design visualisation of
    // …", productImageCaptions.ts): no visible label, caption or tooltip wording (owner, 2026-12-18). The
    // views show loose furniture, curtains, appliances, upper kitchen cabinets and a paved sit-out with steps
    // that the base price does not include, so the gallery carries one included-items note
    // (productGalleryNotes). They are 16:9, so the gallery shows them whole ("contain").
    images: [
      "/images/products/portable-courtyard-house/portable-courtyard-house-front-corner.webp",
      "/images/products/portable-courtyard-house/portable-courtyard-house-front.webp",
      "/images/products/portable-courtyard-house/portable-courtyard-house-aerial.webp",
      "/images/products/portable-courtyard-house/portable-courtyard-house-living-kitchen.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE STUDIO HOUSE, 30 × 12 FT (owner's page copy and images, 2026-12-17; keyword-led name
     * approved by the owner the same day, slug unchanged). A 360 sq ft studio
     * finished at our factory and delivered as one module: an open living and sleeping area, a
     * kitchenette and a separate bathroom, for farm stays, guest rooms and a first resort unit.
     * ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no
     * JSON-LD offer, no Merchant feed item). The owner approved showing ONE GST-inclusive ex-works price
     * as page content only (quoteOnlyPackagePrices.ts); no price is stored here. Filed under Prefab Homes
     * (owner, 2026-12-17), beside the Family Prefab Home 2BHK that its FAQ links to. Id 57: 55 and 56
     * are the Site Induction & Training Cabin and the Driver Rest & Dispatch Cabin on their own
     * unmerged branches. Appended last, so every existing product keeps its position in the array.
     */
    id: "57",
    sku: "POC-PSH-3012",
    name: "Portable Studio House, 30 × 12 ft",
    slug: "portable-studio-home-30x12",
    category: "Prefab Homes",
    categorySlug: "prefab-homes",
    // The owner's introduction, word for word. Its first sentence is the meta and JSON-LD description (productSEO.ts).
    description:
      "The 30 × 12 ft Portable Studio House gives you a place to stay on your own plot, with an open living and sleeping area, a kitchenette and a separate bathroom. It suits overnight stays on a farm, a guest room beside the family home, or a first unit for a resort property. We finish it at our factory and deliver it as one module.",
    // Shown on related-product tiles on other pages too (the other prefab homes), so it carries no price.
    shortDescription:
      "A 30 × 12 ft factory-finished studio with an open living and sleeping area, a kitchenette and a separate bathroom, supplied on enquiry.",
    // Only what the owner's copy states; no price (the Prefab Homes comparison table shows these rows
    // too). "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "30 × 12 ft" },
      { label: "Floor Area", value: "360 sq ft" },
      { label: "Layout", value: "An open living and sleeping area, a kitchenette and a separate bathroom" },
      { label: "Bathroom", value: "At one end, tiled and plumbed, with a WC, shower and washbasin" },
      { label: "Kitchenette", value: "Beside the bathroom: a counter, sink, hob provision, countertop sockets and a window above the counter" },
      { label: "Walls and Roof", value: "Insulated sandwich panels" },
      { label: "Floor", value: "Finished flooring over a cement-board deck" },
      { label: "Windows and Door", value: "Windows with mesh screens and grilles, and a lockable entrance door" },
      { label: "Electrical", value: "Lights, fans, switches and sockets, fitted and wired to an MCB distribution board" },
      { label: "Site Services Needed", value: "A level prepared base, a water supply, a drain or septic connection and single-phase power" },
      { label: "Delivery", value: "One module on one truck, lifted into place" },
      { label: "Included in the Price", value: "The standard studio, ex-works" },
      { label: "Quoted Separately", value: "Transport to your PIN code, unloading and placement, the base, utility connections and any upgrades you choose" },
      { label: "Optional Upgrades", value: "Upper and lower kitchen cabinets, an air-conditioning unit, a furniture package and a timber or composite front deck" },
    ],
    features: [
      "30 × 12 ft studio with 360 sq ft of floor area, finished at our factory",
      "Open living and sleeping area, a kitchenette and a separate bathroom",
      "Tiled and plumbed bathroom with a WC, shower and washbasin",
      "Kitchenette with a counter, sink, hob provision, countertop sockets and a window above the counter",
      "Insulated sandwich-panel walls and roof, and finished flooring over a cement-board deck",
      "Windows with mesh screens and grilles, and a lockable entrance door",
      "Lights, fans, switches and sockets wired to an MCB distribution board",
      "Delivered as one module on one truck and lifted into place",
    ],
    // The owner's four views (2026-12-17), in the order the owner chose ("All 4: order 1, 2, 4, 3"): the
    // front corner, the living area looking toward the kitchen, the front straight on and the plain back
    // wall. No original of these views is on record, so the files are served exactly as the owner dropped
    // them, with no source claimed either way. No visible label or caption (owner rule, 2026-12-15); alts
    // in productImageCaptions.ts. The interior view shows furniture, appliances and upper kitchen cabinets
    // that the standard price does not include, so the gallery carries one included-items note (owner,
    // 2026-12-17: "Add one included-items note"; productGalleryNotes). They are 2:1, so the gallery shows
    // them whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front-corner.webp",
      "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-living-kitchenette.webp",
      "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front.webp",
      "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE 1BHK HOUSE (owner's page copy and images, 2026-12-17). A 40 × 12 ft, 480 sq ft home with a
     * private bedroom, a separate living room, a kitchenette and a bathroom, for extended farmhouse stays,
     * homestay guests or a private living space on a family plot. ENQUIRY-ONLY: productCommerce.ts has
     * kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item).
     * The owner approved showing ONE GST-inclusive ex-works base price and the standard fit-out as page
     * content only (quoteOnlyPackagePrices.ts); no price is stored here. Filed under Prefab Homes, beside
     * the Family Prefab Home 2BHK that its closing line links to. Id 58: 57 is the 30 × 12 ft Portable
     * Studio House on its own unmerged branch. Appended last, so every existing product keeps its position
     * in the array.
     */
    id: "58",
    sku: "POC-P1BHK-4012",
    name: "Portable 1BHK House, 40 × 12 ft",
    slug: "portable-1bhk-home",
    category: "Prefab Homes",
    categorySlug: "prefab-homes",
    // The owner's introduction, word for word. Its first sentence is the meta and JSON-LD description (productSEO.ts).
    description:
      "A 40 × 12 ft portable home with a private bedroom, a separate living room, a kitchenette, and a bathroom. With 480 sq ft of floor area, it suits extended farmhouse stays, homestay guests, or a private living space on a family plot.",
    // Shown on related-product tiles on other pages too (the other prefab homes), so it carries no price.
    shortDescription:
      "A 40 × 12 ft, 480 sq ft portable home with a private bedroom, a separate living room, a kitchenette, and a bathroom. Supplied on enquiry.",
    // Only what the owner's copy states; no price (the Prefab Homes comparison table shows these rows
    // too). "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec). No delivery method: the owner's copy
    // confirms the placement method per site.
    specifications: [
      { label: "Dimensions", value: "40 × 12 ft" },
      { label: "Floor Area", value: "480 sq ft" },
      { label: "Layout", value: "1 private bedroom, living room, kitchenette, and bathroom; final room dimensions are confirmed on the approved layout" },
      { label: "Living Room", value: "Approximately 16 ft long, with a kitchenette along one long wall" },
      { label: "Bedroom", value: "Approximately 12 × 11 ft, with its own door, windows on two walls for cross-ventilation, and space for a double bed and wardrobe" },
      { label: "Kitchenette", value: "Counter with sink, hob provision, and countertop sockets" },
      { label: "Bathroom", value: "Tiled, with a WC, shower, washbasin, and internal plumbing" },
      { label: "Walls and Roof", value: "Insulated sandwich panels" },
      { label: "Floor", value: "Finished flooring over a cement-board deck" },
      { label: "Windows and Door", value: "Lockable entrance door, and windows with mesh screens and grilles" },
      { label: "Electrical", value: "Lights, fans, switches, and sockets wired to an MCB distribution board, plus an AC provision in the bedroom" },
      { label: "Site Services Needed", value: "A prepared level base, water supply, a drain or septic connection, and single-phase power" },
      { label: "Included in the Price", value: "The standard fit-out, ex-works" },
      { label: "Quoted Separately", value: "Transport, unloading and placement, foundation, site utility connections, and optional upgrades" },
      { label: "Optional Upgrades", value: "Kitchen cabinetry, bedroom AC, a furniture package, and a front deck, each quoted on request" },
    ],
    features: [
      "40 × 12 ft portable home with 480 sq ft of floor area",
      "Private bedroom of approximately 12 × 11 ft, with its own door and windows on two walls",
      "Living room approximately 16 ft long, with a kitchenette along one long wall",
      "Kitchenette counter with sink, hob provision, and countertop sockets",
      "Tiled bathroom with WC, shower, washbasin, and internal plumbing",
      "Insulated sandwich-panel walls and roof, with finished flooring over a cement-board deck",
      "Lockable entrance door and windows with mesh screens and grilles",
      "Lights, fans, switches, and sockets wired to an MCB distribution board, plus an AC provision in the bedroom",
    ],
    // The owner's four views (2026-12-17), in the order the owner chose ("All 4: order 2, 3, 1, 4"): the
    // front corner, the living room looking toward the kitchenette and the bedroom, the front straight on
    // and the plain back wall. The copy also asks for bedroom, bathroom and floor-plan views; none was
    // supplied. No original of these views is on record, so the files are served exactly as the owner
    // dropped them, with no source claimed either way. No visible label or caption (owner rule,
    // 2026-12-15); alts in productImageCaptions.ts. The views show furniture, appliances, kitchen cabinets
    // and a front deck that the standard price does not include, so the gallery carries one
    // included-items note (owner, 2026-12-17: "One note covering all"; productGalleryNotes). They are 3:1
    // and 2:1, so the gallery shows them whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-1bhk-home/portable-1bhk-home-front-corner.webp",
      "/images/products/portable-1bhk-home/portable-1bhk-home-living-kitchenette.webp",
      "/images/products/portable-1bhk-home/portable-1bhk-home-front.webp",
      "/images/products/portable-1bhk-home/portable-1bhk-home-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PREFAB LAUNDRY ROOM CABIN (owner's page copy and images, 2026-12-18). A 20 × 10 ft (200 sq ft)
     * prefabricated laundry room with a wet area (two washer bays, a dryer bay and a utility sink), a
     * folding and ironing area and a linen shelving area, for resorts, hostels, workforce accommodation
     * and healthcare facilities. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed
     * false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The owner's copy shows ONE
     * GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts); no price is stored here.
     * The copy specified an enclosed linen room with its own door; the owner chose to match the pictures
     * instead (2026-12-18), so the linen shelving is open to the folding area. Filed under Portable
     * Cabins, so it joins Office & Site in the portable cabin range (portableCabinRange.ts), as the copy
     * says. Id 62 and the SKU are the ones the copy sets; 59 and 61 are the Farm Stay Cottage and the
     * Resort Reception Cabin, each on its own unmerged branch. Appended last, so every existing product
     * keeps its position in the array.
     */
    id: "62",
    sku: "POC-PLR-2010",
    name: "Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store",
    slug: "prefab-laundry-room-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The first paragraph of the owner's introduction, word for word: the page's introduction beside the
    // gallery. The other two paragraphs open the copy below the gallery (PrefabLaundryRoomCabinContent).
    description:
      "The 20 × 10 ft Prefab Laundry Room Cabin provides a dedicated space for washing, drying, folding, ironing and storing linen within a single 200 sq ft prefabricated structure.",
    // The copy's category-table description, as a sentence. Shown on related-product tiles on other pages
    // too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft prefab laundry room with washer connections, a dryer provision, a folding counter and dedicated linen shelving for hospitality and workforce facilities. Supplied on enquiry.",
    // The owner's technical specification table, row for row, plus the layout from the copy's product
    // details. No price. "Dimensions" in the first label: the page's "Size:" line shows the first row
    // whose label names dimensions, size or floor area (ProductDetailServer sizeSpec). The two linen rows
    // follow the pictures (owner, 2026-12-18): open shelving beside the folding counter, not a separate room.
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq ft" },
      { label: "Configuration", value: "Washing area, folding and ironing area, and linen shelving" },
      { label: "External Height", value: "9 ft 6 in" },
      { label: "Internal Clear Height", value: "Approx. 8 ft 6 in" },
      { label: "Structural Framework", value: "MS tubular steel frame" },
      { label: "Steel Surface Finish", value: "Primer and enamel paint" },
      { label: "Wall Panels", value: "50 mm PUF-insulated sandwich panels" },
      { label: "Roof Panels", value: "50 mm PUF-insulated sandwich panels" },
      { label: "Wet-area Wall Lining", value: "Washable PVC lining up to 4 ft" },
      { label: "Flooring", value: "Steel tray with seamless anti-slip vinyl" },
      { label: "Floor Drainage", value: "One floor drain" },
      { label: "Main Door", value: "Wide steel door" },
      { label: "Windows", value: "2 nos." },
      { label: "Washing Machine Provisions", value: "2 nos." },
      { label: "Dryer Provision", value: "1 no. with wall vent sleeve" },
      { label: "Utility Sink", value: "1 no." },
      { label: "Folding Counter", value: "6 ft laminate counter" },
      { label: "Ironing Provision", value: "Electrical point and shelf" },
      { label: "Hanging Rail", value: "Included" },
      { label: "Linen Storage", value: "5 × 10 ft open shelving area beside the folding counter" },
      { label: "Storage Shelving", value: "Four-tier slatted racks" },
      { label: "Water Supply", value: "CPVC piping with isolation valves" },
      { label: "Drainage", value: "75 mm PVC outlet" },
      { label: "Geyser Provision", value: "25-litre geyser point" },
      { label: "Electrical Distribution", value: "MCB distribution board with RCD protection" },
      { label: "Machine Sockets", value: "3 nos., 16 A" },
      { label: "General Sockets", value: "4 nos., 6 A" },
      { label: "Lighting", value: "LED lights" },
      { label: "Exhaust Fans", value: "2 nos." },
      { label: "Foundation", value: "Concrete base or plinth blocks as per approved drawing" },
    ],
    // Drawn from the owner's copy only.
    features: [
      "20 × 10 ft cabin with 200 sq ft of floor area",
      "Two washing machine bays with hot and cold water connections and individual isolation valves",
      "One dryer bay with an external vent sleeve",
      "Deep utility washing sink and floor drainage provision",
      "6 ft laminate folding counter with an ironing point, shelf and hanging rail",
      "5 × 10 ft linen shelving area with four-tier slatted racks",
      "Steel floor tray with seamless anti-slip vinyl and washable PVC wall lining up to 4 ft in the wet area",
      "Dedicated machine circuits with RCD protection and two exhaust fans",
    ],
    // The owner's three views (2026-12-18), in the copy's gallery order: the main exterior view (the front
    // corner), the front straight on and the back. The copy also lists an interior view and a floor plan;
    // neither was supplied. No original of these views is on record, so the files are served exactly as
    // the owner dropped them, with no source claimed either way. No visible label or caption (owner rule,
    // 2026-12-15); the alts are the owner's (productImageCaptions.ts). The views show washing machines, a
    // stainless-steel table and linen that the standard price does not include, so the gallery carries the
    // one included-items note the owner chose (productGalleryNotes). They are 16:9, so the gallery shows
    // them whole ("contain").
    // Main image since 2026-12-23: a cleaned copy of the front corner, as a new file (-v2) so no cached copy
    // of the old URL survives. Same camera, cabin, door, window, vent, roof and linen shelving (shown empty);
    // the washing machines, the stainless-steel table and the linen (not in the standard price:
    // productGalleryNotes) are removed. Re-encoded once at the same size with the same IPTC AI source type:
    // an edited AI picture is still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter-v2.webp",
      "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-front.webp",
      "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PREFAB FARM STAY COTTAGE (owner's page copy and images, 2026-12-17). A private 20 × 12 ft guest room
     * (240 sq ft) with an attached bathroom, for farm stays, homestays and small resorts, ordered as one
     * room or as several matching units. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and
     * priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The owner approved
     * showing ONE GST-inclusive ex-works price per unit as page content only (quoteOnlyPackagePrices.ts);
     * no price is stored here. Filed under Prefab Homes (owner, 2026-12-17), beside the Portable Studio
     * Home and the Portable 1BHK Home that its FAQ links to. Id 59: 57 is the Portable Studio Home and 58
     * the Portable 1BHK Home, each on its own unmerged branch. Appended last, so every existing product
     * keeps its position in the array. Named for the phrase buyers search (owner, 2026-12-17: "Apply the
     * names"; drafted as "Portable Farm Stay Room"); the slug keeps the draft's words.
     */
    id: "59",
    sku: "POC-PFSR-2012",
    name: "Prefab Farm Stay Cottage",
    slug: "portable-farm-stay-room",
    category: "Prefab Homes",
    categorySlug: "prefab-homes",
    // The owner's introduction, word for word. Its first sentence is the meta and JSON-LD description (productSEO.ts).
    description:
      "A private 20 × 12 ft guest room with an attached bathroom, designed for farm stays, homestays, and small resorts. Order one room to start or plan several matching units with the same exterior finish, doors, and windows.",
    // Shown on related-product tiles on other pages too (the other prefab homes), so it carries no price.
    shortDescription:
      "A 20 × 12 ft guest room with an attached bathroom for farm stays, homestays and small resorts, supplied on enquiry.",
    // Only what the owner's copy states; no price (the Prefab Homes comparison table shows these rows
    // too). "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Dimensions", value: "20 × 12 ft" },
      { label: "Floor Area", value: "240 sq ft" },
      { label: "Layout", value: "Private guest room with attached bathroom" },
      { label: "Sleeping Area", value: "Approximately 14 × 12 ft, with space for a double bed, bedside tables, a wardrobe and a luggage bench" },
      { label: "Windows", value: "A large window facing the view and a smaller opposite window for cross-ventilation, with mesh screens and grilles" },
      { label: "Bathroom", value: "Attached and tiled, with a WC, shower, washbasin, frosted window and exhaust fan; factory-fitted plumbing with a designated water inlet and waste outlet" },
      { label: "Walls and Roof", value: "Insulated sandwich panels" },
      { label: "Floor", value: "Finished flooring" },
      { label: "Door", value: "A lockable entrance door, with a room-number plate holder beside it" },
      { label: "Electrical", value: "Lights, fan, switches, sockets and an MCB distribution board, with provision for AC" },
      { label: "Site Services Needed", value: "A prepared level base, a water supply, a drain or septic connection and single-phase power" },
      { label: "Included in the Price", value: "One room with the standard fit-out, ex-works" },
      { label: "Quoted Separately", value: "Transport, unloading and placement, the foundation, and site utility connections" },
      { label: "Optional Upgrades", value: "A covered sit-out, air conditioning and a furniture package, quoted on request" },
    ],
    features: [
      "20 × 12 ft guest room with 240 sq ft of floor area and an attached bathroom",
      "Sleeping area of approximately 14 × 12 ft, with space for a double bed, bedside tables, a wardrobe and a luggage bench",
      "A large window facing the view and a smaller opposite window for cross-ventilation",
      "Tiled bathroom with a WC, shower, washbasin, frosted window and exhaust fan, and factory-fitted plumbing",
      "Insulated sandwich-panel walls and roof, finished flooring and a lockable entrance door",
      "Windows with mesh screens and grilles, and a room-number plate holder beside the entrance",
      "Lights, fan, switches, sockets and an MCB distribution board, with provision for AC",
      "Order one room or several matching units with the same exterior finish, doors and windows",
    ],
    // The owner's four views (2026-12-17), in the order the owner chose ("All 4: order 2, 1, 3, 4"): the
    // front corner with the optional covered sit-out, the guest room from the entrance with the bathroom
    // door open, the front straight on and the plain back wall. The copy also names a three-unit view, a
    // bathroom view and a floor plan; none was supplied, so the gallery has four views. No original of
    // these views is on record, so the files are served exactly as the owner dropped them, with no source
    // claimed either way. No visible label or caption (owner rule, 2026-12-15); alts in
    // productImageCaptions.ts. The views show the optional sit-out, furniture and furnishings, so the
    // gallery carries one included-items note (owner, 2026-12-17: "Add one included-items note";
    // productGalleryNotes). They are about 5:3 and 16:9, so the gallery shows them whole ("contain",
    // productGalleryFit).
    images: [
      "/images/products/portable-farm-stay-room/portable-farm-stay-room-front-corner.webp",
      "/images/products/portable-farm-stay-room/portable-farm-stay-room-bedroom.webp",
      "/images/products/portable-farm-stay-room/portable-farm-stay-room-front.webp",
      "/images/products/portable-farm-stay-room/portable-farm-stay-room-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * WEIGHBRIDGE OPERATOR CABIN (owner's page copy and images, 2026-12-19). A 10 × 8 ft (80 sq ft) fitted
     * cabin for the operator of a truck weighbridge: a full-width console desk, sliding windows on three
     * sides with a document tray at the deck-side window, and floor cable ducts for the load-cell and
     * network cables. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to
     * Cart, no JSON-LD offer, no Merchant feed item). The owner's copy shows ONE GST-inclusive base price as
     * page content only (quoteOnlyPackagePrices.ts); no price is stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy put the console under a deck-facing front window
     * and the door in the rear wall; the pictures show the desk along the back wall (no window there), a
     * sliding window onto the deck in the side wall beside it, and the steel door beside a wide sliding
     * window in the front wall, with a three-drawer pedestal. The layout text follows the pictures; the
     * copy's fittings (document tray, printer shelf, UPS bay, cable ducts) stay as listed.
     * Filed under Portable Cabins, so it joins Office & Site in the portable cabin range
     * (portableCabinRange.ts), as the copy says. Id 63 and the SKU are the ones the copy sets. Appended
     * last, so every existing product keeps its position in the array.
     */
    id: "63",
    sku: "POC-WOC-1008",
    name: "Weighbridge Operator Cabin, 10 × 8 ft",
    slug: "weighbridge-operator-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the page's introduction
    // beside the gallery.
    description:
      "This 10 × 8 ft fitted cabin puts the truck platform and weighing equipment in the operator’s line of sight. A full-width console desk runs along the back wall, a sliding window beside it overlooks the weighing deck, and a stainless-steel tray at that window lets the operator hand weighing slips to drivers.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 10 × 8 ft weighbridge operator cabin with a full-width console desk, sliding windows on three sides, floor cable ducts and a document tray. Supplied on enquiry.",
    // The owner's size table and specification table, row for row, plus the layout as the pictures show
    // it (owner, 2026-12-19: "Match the pictures"). No price. "Dimensions" in the first label: the page's
    // "Size:" line shows the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "10 × 8 ft" },
      { label: "Gross Footprint", value: "80 sq ft" },
      { label: "Height", value: "8 ft 6 in external, approximately 7 ft 8 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels" },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl finish" },
      { label: "Operator Desk", value: "Full-width, 30 in-deep console desk along the back wall, with a three-drawer pedestal" },
      { label: "Windows", value: "Two-panel sliding windows in the front wall, the deck-side wall and the opposite side wall" },
      { label: "Entrance", value: "Steel door with a lever lock in the front wall" },
      { label: "Cable Entry", value: "Two 50 mm floor ducts with a weatherproof gland plate" },
      { label: "Electrical", value: "MCB board, LED lights, fan, AC point, six sockets and a three-outlet surge-protected strip" },
      {
        label: "Options",
        value:
          "Split AC, 2 ft 6 in bolt-on steel stand with steps, CCTV monitor bracket, rear-wall traffic-light switch panel, or a 10 × 10 ft configuration with visitor seating",
      },
    ],
    // Drawn from the owner's copy only, with the layout matched to the pictures.
    features: [
      "10 × 8 ft fitted cabin with an 80 sq ft footprint",
      "Full-width, 30 in-deep console desk along the back wall, with cable cut-outs, a printer shelf, a floor-level UPS bay and a three-drawer pedestal",
      "Toughened-glass sliding window in the deck-side wall, with a stainless-steel document tray for handing weighing slips to drivers",
      "Sliding windows in the front wall and the opposite side wall",
      "Steel entrance door with a lever lock",
      "Two 50 mm floor ducts with a weatherproof gland plate for the load-cell and network cables, and a frame-bonded earth stud",
      "50 mm PUF-insulated wall and roof panels on a mild-steel tubular frame",
      "Lifts as one unit with the fitted desk and wiring in place",
    ],
    // The owner's five views (2026-12-19), in the order the owner chose ("All 5: order 2, 1, 3, 4, 5"): the
    // exterior from the front corner beside the weighbridge, the interior, the front straight on, the back
    // and the roof from above. The copy also lists a floor plan; none was supplied. No original of these
    // views is on record, so the files are served exactly as the owner dropped them, with no source claimed
    // either way. No visible label or caption (owner rule, 2026-12-15); the alts describe only what each
    // view shows (productImageCaptions.ts). The views show a computer, a weighing indicator and an office
    // chair that the standard price does not include, so the gallery carries the one included-items note
    // the owner chose (productGalleryNotes). The roof view is a little taller than 4:3, so the gallery shows
    // every view whole ("contain", productGalleryFit).
    // Main image since 2026-12-23: a cleaned copy of the front corner, as a new file (-v2) so no cached copy
    // of the old URL survives. Same camera, cabin, door, windows and console desk (all included), and the
    // weighbridge site behind it; the computer, weighing indicator and office chair seen through the
    // windows (not part of the standard cabin price: productGalleryNotes) are removed.
    // Re-encoded once at the same size with the same IPTC AI source type: an edited AI picture is still
    // AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter-v2.webp",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-interior.webp",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-front.webp",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-rear.webp",
      "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-roof.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PREFABRICATED CLASSROOM (owner's page copy and images, 2026-12-19). A 30 × 20 ft (600 sq ft) classroom
     * building planned for up to 40 students: a teaching wall, a student area, windows on both long walls,
     * six ceiling fans and a rear shelf run, assembled on a customer-prepared plinth. ENQUIRY-ONLY:
     * productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no
     * Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy described two doors, six windows, a 12 ft
     * whiteboard with pin-up boards and a projector screen bracket, and a teacher's platform; the pictures
     * show one steel door with a vision panel at the rear of the front long wall, eight grilled sliding
     * windows (three on each long wall and two in the rear end wall), a green chalkboard and the teacher's
     * desk at floor level. The text follows the pictures; the second door, platform, pin-up boards and
     * projector screen bracket are options, and the copy's other fittings stay as listed.
     * The copy said "List under Institutional", which the range does not have; the owner chose Portable
     * Cabins → Office & Site, the category's default group (portableCabinRange.ts). Id 73 and the SKU are
     * the ones the copy sets. Appended last, so every existing product keeps its position in the array.
     */
    id: "73",
    sku: "POC-PCR-3020",
    name: "Prefabricated Classroom, 30 × 20 ft, for Up to 40 Students",
    slug: "prefabricated-classroom",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the page's introduction
    // beside the gallery.
    description:
      "Add a 600 sq ft classroom for a new section or the next student intake. The 30 × 20 ft building uses an insulated panel system on a steel frame, assembled on a prepared plinth at your site. The layout includes a dedicated teaching wall, windows on both long sides and in the rear end wall, and a steel door at the rear of the room.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 30 × 20 ft prefabricated classroom for up to 40 students, with a teaching wall, eight windows, six ceiling fans and a rear storage shelf. Supplied on enquiry.",
    // The owner's size table and specification table, row for row, with the doors, windows and teaching
    // wall as the pictures show them (owner, 2026-12-19: "Match the pictures"). No price. "Dimensions" in
    // the first label: the page's "Size:" line shows the first row whose label names dimensions, size or
    // floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "30 × 20 ft" },
      { label: "Gross Footprint", value: "600 sq ft" },
      { label: "Planned Seating", value: "Up to 40 students, subject to the final furniture and aisle layout" },
      { label: "Height", value: "10 ft at the eaves, approximately 9 ft internal clear height" },
      { label: "Structure", value: "Mild-steel portal frame with primer and enamel finish, bolted to the prepared plinth" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels with a light-coloured interior finish, pitched roof with gutters and downpipes along both long walls" },
      { label: "Floor", value: "Steel floor frame with cement fibre board and washable vinyl finish" },
      { label: "Teaching Wall", value: "Wall-mounted teaching board on the front end wall, with space and a socket for the teacher’s desk" },
      { label: "Windows", value: "Eight UPVC sliding windows with clear glazing, mesh and grilles: three on each long wall and two in the rear end wall" },
      { label: "Door", value: "One 3 ft-wide outward-opening steel door with a vision panel and a lever lock, at the rear of the room" },
      { label: "Electrical", value: "MCB board with RCD protection, six ceiling fans, two rows of LED tube lights, projector point, teacher’s socket and two spare sockets" },
      {
        label: "Options",
        value:
          "Second door, pin-up boards, projector screen bracket, raised teacher’s platform, split AC, false ceiling, smart-board power and conduit, veranda, attached toilet block, 40 × 20 ft classroom or two classrooms with a shared veranda",
      },
    ],
    // Drawn from the owner's copy only, with the doors, windows and teaching wall matched to the pictures.
    features: [
      "30 × 20 ft classroom building with a 600 sq ft footprint, planned for up to 40 students",
      "Teaching wall with a wall-mounted board, space and a socket for the teacher’s desk, and a projector point",
      "Approximately 24 × 20 ft student area for five rows of eight or four rows of ten, confirmed on the final drawing",
      "Eight sliding windows with grilles, three on each long wall and two in the rear end wall, for daylight and cross-ventilation",
      "Six ceiling fans and two rows of LED tube lights on an MCB board with RCD protection",
      "10 ft rear shelf run for bags and books, a notice board and space for a wall clock",
      "Outward-opening steel door with a vision panel and a lever lock at the rear of the room",
      "50 mm PUF-insulated panels on a bolted mild-steel portal frame that can be dismantled and reassembled",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 2, 3, 4, 1"): the
    // front corner with the door and the rear end wall, the interior, the front long wall straight on and
    // the back long wall. The copy also lists a floor plan; none was supplied. No original of these views
    // is on record, so the files are served exactly as the owner dropped them, with no source claimed
    // either way. No visible label or caption (owner rule, 2026-12-15); the alts describe only what each
    // view shows (productImageCaptions.ts). The views show desks, benches and teacher's furniture that the
    // standard price does not include, and the customer-built plinth and steps, so the gallery carries one
    // included-items note (productGalleryNotes). The views are 16:9 and 3:2, so the gallery shows every
    // view whole ("contain", productGalleryFit).
    images: [
      "/images/products/prefabricated-classroom/prefabricated-classroom-front-corner.webp",
      "/images/products/prefabricated-classroom/prefabricated-classroom-interior.webp",
      "/images/products/prefabricated-classroom/prefabricated-classroom-front.webp",
      "/images/products/prefabricated-classroom/prefabricated-classroom-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE BAKERY OUTLET CABIN (owner's page copy and images, 2026-12-19). A 20 × 10 ft (200 sq ft)
     * bakery retail outlet with a glass front along its long side, one display and billing counter run, a
     * hand-wash basin and preparation top behind the counter and stock shelving at the far end, for bakery
     * brands, home bakers and township, petrol station and highway sales points.
     * ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD
     * offer, no Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here. MATCHED TO THE PICTURES (owner, "Match the
     * pictures + note", 2026-12-19): the copy's 10 ft glazed front, L-shaped counter, 6 × 10 ft customer area
     * and 4 × 10 ft rear stock room became the long-side glazing with a canopy, the straight counter run with
     * a customer aisle along the glass, and stock shelving with a cupboard at the far end that the pictures
     * show; a partitioned stock room with a rear door is listed as an option. The copy files the cabin under
     * "Commercial", which the site does not have: the owner chose Portable Cabins, in the Shops group of the
     * portable cabin range (portableCabinRange.ts GROUP_BY_ID). Id 72 and SKU POC-BKO-2010 are the copy's.
     * Ids 63–71 are other new pages, each on its own unmerged branch. Appended last, so every existing
     * product keeps its position.
     */
    id: "72",
    sku: "POC-BKO-2010",
    name: "Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter",
    slug: "portable-bakery-outlet-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (glazing along the long side, one straight counter
    // run, stock shelving at the far end).
    description:
      "This 20 × 10 ft bakery outlet gives bakeries and central kitchens a dedicated retail counter for cakes, breads and savouries. The glass frontage along the long side puts the display in view from the street. Inside, one straight counter run brings chilled display provision, dry display, billing and packing together, with a hand-wash basin behind the counter and stock shelving at the far end.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft portable bakery outlet cabin with a glass front, a display and billing counter, a hand-wash basin and stock shelving. Supplied on enquiry.",
    // The copy's size table and specification table, row for row, matched to the pictures. No price.
    // "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Gross Footprint", value: "200 sq ft" },
      { label: "Standard Layout", value: "Glass frontage, display and billing counter, hand-wash station and stock shelving" },
      { label: "Height", value: "9 ft 6 in external, approximately 8 ft 6 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      {
        label: "Walls and Roof",
        value: "50 mm PUF-insulated sandwich panels with a cream interior finish and washable PVC lining up to 4 ft at the counter and stock shelving",
      },
      {
        label: "Floor",
        value: "Steel chassis, cement fibre board and washable vinyl, with coved edges along the service side and a floor drain at the basin",
      },
      {
        label: "Frontage",
        value: "Aluminium-framed toughened-glass door and three fixed display panes along the 20 ft side, door closer, canopy with downlights, signage fascia with a power point and a sliding window in the end wall",
      },
      {
        label: "Electrical and Ventilation",
        value: "MCB board with RCD protection, ten sockets including a display-counter circuit, warm 3,000 K LED lights, a 1.5-ton AC point and a mesh-screened exhaust fan",
      },
      { label: "Plumbing", value: "CPVC supply with isolation valve and a 40 mm drain to a single rear outlet" },
      {
        label: "Options",
        value: "Chilled display unit, split AC, roller shutter, two-seat window bench, coffee-machine point, brand-colour cladding, a partitioned stock room with a rear door or a 30 × 10 ft layout with seating",
      },
    ],
    // Drawn from the owner's copy only, matched to the pictures. The counter run is listed in the order the
    // pictures show it, from the far end: dry display, chilled-display bay, billing counter (2026-12-21).
    features: [
      "20 × 10 ft bakery outlet with a 200 sq ft gross footprint",
      "Three fixed display panes and a glazed entrance along the 20 ft front, under a canopy with downlights",
      "Counter run with a 5 ft glass-fronted dry display, a 5 ft chilled-display bay and a 4 ft billing counter by the entrance",
      "Cash drawer, card-machine shelf and packing shelf at the billing counter",
      "Stainless-steel preparation top and hand-wash basin with a mixer tap behind the counter",
      "Wall shelving for bread, trays and packaging, with a storage cupboard at the far end",
      "Ten sockets including a display-counter circuit, warm 3,000 K LED lights and a 1.5-ton AC point",
      "Washable vinyl floor with coved edges along the service side and a floor drain at the basin",
    ],
    // The owner's four views in the order the owner chose (2026-12-19, "All 4: order 2, 1, 3, 4"): the front
    // corner, the interior, the front straight on and the back. The copy also lists a service-side view and a
    // floor plan; neither was supplied. The originals were found with their content credentials, so each
    // file is the owner's picture byte for byte plus the IPTC AI source type (2026-12-21). No visible label or
    // caption (owner rule, 2026-12-15); the alts follow the copy's wording (productImageCaptions.ts). The views
    // show a chilled display unit, a computer, a receipt printer and baked goods that the standard price does not
    // include, so the gallery carries the one included-items note the owner chose (productGalleryNotes). They
    // are 2:1, so the gallery shows them whole ("contain").
    // Main image since 2026-12-22 (owner's choice, version B): a cleaned copy of the front corner, as a new
    // file (-v2) so no cached copy of the old URL survives. Same camera, cabin, glazing and canopy; the
    // included dry display is shown empty, and the optional chilled display unit, the baked goods, the
    // computer, the receipt printer and the entrance steps are removed (whether the steps are included is
    // still being confirmed by production). Re-encoded once at the same size with the same IPTC AI source type:
    // an edited AI picture is still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front-corner-v2.webp",
      "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-interior.webp",
      "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front.webp",
      "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE SCHOOL LIBRARY (owner's page copy and images, 2026-12-19). A 30 × 12 ft (360 sq ft) fitted
     * library for schools: adjustable book shelving planned for approximately 2,500 books, two reading tables
     * with eight chairs, a librarian's desk and issue counter, and a children's corner with low picture-book
     * shelves. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no
     * JSON-LD offer, no Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page
     * content only (quoteOnlyPackagePrices.ts); no price is stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19: "Match pictures + note"). The copy described high-level
     * windows with mesh, a glazed entrance door, a 20 ft and a 12 ft shelving run, and two tables with six
     * chairs each. The pictures show two-panel sliding windows with security grilles (three in the front wall,
     * one in each end wall), a steel door with a vision panel and a closer under a small canopy with two steel
     * steps, shelving along the windowless back wall with a bookcase at the far end, two tables with four
     * chairs each, and the librarian's desk at the far end. The text follows the pictures. The capacity
     * (approximately 2,500 books) and the fittings the views do not show (the children's corner, issue
     * counter, periodicals rack and notice board at the entrance end, and the ceiling fans) stay as listed.
     * Filed under Portable Cabins, so it joins Office & Site in the portable cabin range
     * (portableCabinRange.ts) by the category default (owner, 2026-12-19; the copy's "Institutional" group
     * does not exist). Id 75 and the SKU are the ones the copy sets. Appended last, so every existing product
     * keeps its position in the array.
     */
    id: "75",
    sku: "POC-PSL-3012",
    name: "Portable School Library, 30 × 12 ft, Approx. 2,500 Books",
    slug: "portable-school-library",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the page's introduction
    // beside the gallery.
    description:
      "This 30 × 12 ft fitted library gives schools a dedicated room for lending books, quiet reading and younger readers. It combines adjustable shelving for approximately 2,500 books, two reading tables with eight chairs, a librarian’s desk and issue counter, and a children’s corner with low picture-book shelves.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 30 × 12 ft portable school library with shelving for approximately 2,500 books, eight reading seats, a librarian’s desk and issue counter, and a children’s corner. Supplied on enquiry.",
    // The owner's size table and specification table, row for row, plus the layout as the pictures show
    // it (owner, 2026-12-19: "Match pictures + note"). No price. "Dimensions" in the first label: the page's
    // "Size:" line shows the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "30 × 12 ft" },
      { label: "Gross Footprint", value: "360 sq ft" },
      { label: "Height", value: "10 ft external, approximately 9 ft internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish, with floor stiffening beneath the shelving runs" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels with a light interior finish" },
      {
        label: "Floor",
        value: "Steel chassis with cement fibre board and vinyl finish. The final drawing confirms the shelving loads and support positions.",
      },
      {
        label: "Shelving",
        value:
          "Adjustable shelving along the windowless back wall and a bookcase at the far end, in 18 mm pre-laminated boards fixed back to the frame. Includes low picture-book shelves and a periodicals rack.",
      },
      { label: "Reading Area", value: "Two reading tables with four chairs each" },
      { label: "Librarian’s Station", value: "Desk with drawers at the far end, and an issue counter with a returns slot near the entrance" },
      { label: "Windows", value: "Two-panel sliding windows with security grilles: three in the front wall and one in each end wall" },
      { label: "Entrance", value: "Steel door with a vision panel and a closer, under a small canopy, with two steel steps" },
      {
        label: "Electrical",
        value: "MCB board, LED lighting, three ceiling fans, AC point, dehumidifier point, six sockets and a data point for the catalogue computer",
      },
      {
        label: "Options",
        value:
          "Split AC, glass-fronted reference shelving, an additional 20 ft shelving run, catalogue computer and scanner, or a 40 × 12 ft version with a planned 24-seat reading area",
      },
    ],
    // Drawn from the owner's copy only, with the layout matched to the pictures.
    features: [
      "30 × 12 ft fitted library with a 360 sq ft footprint",
      "Adjustable shelving along the windowless back wall and a bookcase at the far end, planned for approximately 2,500 books",
      "Two reading tables with four chairs each in the central reading area",
      "Librarian’s desk with drawers at the far end, and an issue counter with a returns slot, a scanner shelf and a new-arrivals stand near the entrance",
      "Children’s corner at the entrance end with two tiers of low, front-facing picture-book shelves",
      "Two-panel sliding windows with security grilles: three in the front wall and one in each end wall",
      "Steel entrance door with a vision panel and a closer, under a small canopy, with two steel steps",
      "50 mm PUF-insulated wall and roof panels on a mild-steel tubular frame",
      "AC and dehumidifier points, and a data point for the catalogue computer",
      "Lifts as one unit once the books are removed",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 2, 4, 3, 1"): the
    // exterior from the front corner, the interior, the front straight on and the back. The copy also lists
    // a children's-corner view and a floor plan; neither was supplied. No original of these views is on
    // record, so the files are served exactly as the owner dropped them, with no source claimed either way.
    // No visible label or caption (owner rule, 2026-12-15); the alts describe only what each view shows
    // (productImageCaptions.ts). The views show books the standard price does not include, and no view
    // shows the entrance end, so the gallery carries the one note the owner chose (productGalleryNotes). The
    // views are about 2.5:1, so the gallery shows every view whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-school-library/portable-school-library-front-corner.webp",
      "/images/products/portable-school-library/portable-school-library-interior.webp",
      "/images/products/portable-school-library/portable-school-library-front.webp",
      "/images/products/portable-school-library/portable-school-library-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE CCTV MONITORING ROOM CABIN (owner's page copy and images, 2026-12-19). A 20 × 10 ft
     * (200 sq ft) room for watching camera feeds: a two-seat operator console below a monitor wall on one
     * 10 ft end wall, an equipment corner beside the console with a rack bay, a UPS shelf and a cable
     * tray, a supervisor's area and pre-fitted cable routes. ENQUIRY-ONLY: productCommerce.ts has kind
     * "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The
     * owner's copy shows ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts); no
     * price is stored here. The copy also specified a rear entrance with a lobby strip, two small windows,
     * a mid-grey interior, a 3 × 10 ft equipment bay along a side wall and a 10 ft-wide console with drawer
     * pedestals; the owner chose to match the pictures instead (2026-12-19): a steel door with a viewing
     * port on the front long wall beside one wide sliding window with a blackout blind, light wood-finish
     * walls, and the rack bay and a two-door cupboard beside the desk. Filed under Portable Cabins, so it
     * joins Office & Site in the portable cabin range (portableCabinRange.ts), as the copy says. Id 68 and
     * the SKU are the ones the copy suggests; 63 to 67 are the other new pages on their own unmerged
     * branches. Appended last, so every existing product keeps its position in the array.
     */
    id: "68",
    sku: "POC-CMR-2010",
    name: "Portable CCTV Monitoring Room Cabin, 20 × 10 ft",
    slug: "portable-cctv-monitoring-room-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the equipment sits in a corner
    // beside the console, and the walls are a light wood finish, not mid-grey. The page's introduction
    // beside the gallery.
    description:
      "Give your operators a dedicated room to watch camera feeds, log incidents and coordinate responses. This 20 × 10 ft CCTV monitoring cabin pairs a two-seat console with a monitor wall and an equipment corner beside it. A blackout blind and dimmable lights help reduce glare. Internal wiring and cable routes are fitted before delivery so your integrator can connect the equipment on site.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft portable CCTV monitoring room with a two-seat console, a monitor wall, a rack bay with a UPS shelf and pre-fitted cable ducts.",
    // The copy's size table and specification table, row for row, matched to the pictures (owner,
    // 2026-12-19): light wood-finish walls, and a window row for the one wide sliding window. No price.
    // "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Gross Footprint", value: "200 sq ft" },
      { label: "Height", value: "9 ft 6 in external, approximately 8 ft 6 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels with a light wood-finish interior" },
      { label: "Floor", value: "Steel chassis, cement fibre board and anti-static vinyl, with a floor duct to the rack bay" },
      { label: "Lighting and Power", value: "MCB board, separate RCD-protected equipment circuit, twelve sockets, dimmable LED ceiling lights and a desk light strip" },
      { label: "Cooling and Ventilation", value: "AC connection point and an exhaust fan above the equipment corner. AC capacity is confirmed against the selected equipment’s heat load." },
      { label: "Door and Access Provision", value: "Steel door with lever lock, hasp and viewing port, plus conduit for an access-control reader" },
      { label: "Window", value: "One wide two-panel sliding window with a blackout blind" },
      { label: "Options", value: "Split AC, 24U or 42U equipment rack, UPS, second rack bay, raised floor, toilet in place of the supervisor’s area or a 30 × 10 ft configuration" },
    ],
    // Drawn from the owner's copy only, matched to the pictures.
    features: [
      "20 × 10 ft cabin with a 200 sq ft gross footprint",
      "Two-seat operator console below the monitor wall",
      "VESA mounts for up to six 32 in monitors or two 55 in screens",
      "Equipment corner with a rack bay, UPS shelf and cable tray",
      "Floor duct from the rear cable entry, with a gland plate for 50 mm conduits",
      "Separate RCD-protected equipment circuit and twelve sockets",
      "Blackout blind and dimmable LED lighting to help reduce glare",
      "Steel door with a viewing port and conduit for an access-control reader",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 2, 3, 4, 1"): the
    // front three-quarter view, the interior with the console and monitor wall, the front straight on and
    // the back. The copy's equipment-bay and floor-plan views were not supplied. The originals were found
    // with their content credentials, so each file is the owner's picture plus the IPTC AI source type
    // (2026-12-21). No visible label or caption (owner rule, 2026-12-15); the alts name only what each view
    // shows (productImageCaptions.ts). The
    // views show monitors, computers, a rack, a split AC, a dome camera, operator chairs and entrance steps
    // that the standard price does not include, so the gallery carries the one included-items note the
    // owner chose (productGalleryNotes). They are 16:9, so the gallery shows them whole ("contain"). The
    // interior is the owner's view mirrored (-v2, 2026-12-21) so its door, hinges and window sit where both
    // exterior views put them; the unmirrored file stays in place, unreferenced.
    // Main image since 2026-12-22: a cleaned copy of the front three-quarter view, as a new file (-v2) so no
    // cached copy of the old URL survives. Same camera, cabin, steel door with its viewing port and sliding
    // window; the optional split-AC outdoor unit with its pipe and bracket, the dome camera and the entrance
    // steps with their top landing plate (none of them in the standard price: productGalleryNotes) are
    // removed. Re-encoded once at the same size with the same IPTC AI source type: an edited AI picture is
    // still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-three-quarter-v2.webp",
      "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-interior-v2.webp",
      "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-front.webp",
      "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE MOBILE REPAIR SHOP CABIN (owner's page copy and images, 2026-12-19). A 10 × 10 ft (100 sq ft)
     * fitted phone repair cabin with an L-shaped repair bench, lockable handset storage and an accessory
     * display behind a glass front, for first mobile phone repair outlets, service points beside electronics
     * stores and repair-and-accessories outlets at malls, markets, tech parks and bus stands. ENQUIRY-ONLY:
     * productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no
     * Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here. MATCHED TO THE PICTURES (owner, "Match the
     * pictures", 2026-12-19): the pictures show an L-shaped bench, a four-drawer pedestal, a hook rail for
     * phone cases, a display window and glazed door under a bracketed canopy, two chequer-plate steps, a
     * sliding side window, a wood-grain interior and a swivel chair, and none of the copy's customer service
     * counter, slatwall with track lighting, roller shutter or white interior. Those three fittings became
     * options, and the side window and steps the pictures show are standard. The copy files the cabin under
     * "Commercial", which the site does not have: the owner chose Portable Cabins, in the Shops group of the
     * portable cabin range (portableCabinRange.ts GROUP_BY_ID), beside the Portable Shop Cabin. Id 71 and SKU
     * POC-MRS-1010 are the copy's. Ids 63 to 70 are other new pages, each on its own unmerged branch.
     * Appended last, so every existing product keeps its position.
     */
    id: "71",
    sku: "POC-MRS-1010",
    name: "Portable Mobile Repair Shop Cabin, 10 × 10 ft",
    slug: "portable-mobile-repair-shop-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures: lockable handset storage where the copy had a
    // service counter, and the glazed door locking after hours where it had a roller shutter.
    description:
      "This 10 × 10 ft fitted cabin combines an accessory display, lockable handset storage and a dedicated phone repair bench. Customers can drop off handsets and browse accessories inside the glazed door while the technician works at the L-shaped bench. The glazed door locks after hours.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 10 × 10 ft portable mobile repair shop cabin with an L-shaped repair bench, lockable handset storage, an accessory display and a glass front. Supplied on enquiry.",
    // The copy's size table and specification table, row for row, matched to the pictures. No price.
    // "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "10 × 10 ft" },
      { label: "Gross Footprint", value: "100 sq ft" },
      { label: "Standard Layout", value: "One technician’s L-shaped repair bench, accessory display and lockable storage" },
      { label: "Height", value: "9 ft external, approximately 8 ft internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels with a wood-grain interior finish" },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl finish" },
      {
        label: "Frontage",
        value: "Aluminium-framed toughened-glass display window and full-height glazed door under a bracketed canopy, with two chequer-plate entrance steps",
      },
      { label: "Side Window", value: "Sliding aluminium window in the side wall" },
      {
        label: "Lighting and Power",
        value: "4,000 K LED ceiling panel, fan, AC point, eight sockets, MCB board with RCD protection and a surge-protected bench strip",
      },
      { label: "Cabling Provision", value: "CCTV conduit at the front and POS conduit to the bench" },
      {
        label: "Options",
        value: "Split AC, a glass-top service counter, a 7 ft slatwall with track lighting, a full-width roller shutter, a second technician’s chair, brand-colour cladding, a laptop bench extension or a 10 × 12 ft configuration",
      },
    ],
    // Drawn from the owner's copy only, matched to the pictures.
    features: [
      "10 × 10 ft phone repair cabin with a 100 sq ft gross footprint",
      "Toughened-glass display window and full-height glazed door under a bracketed canopy, with power provision for signage",
      "L-shaped repair bench with an anti-static mat and earth point, an articulated lamp and a parts organiser",
      "Socket on a dedicated circuit for a soldering station and a surge-protected bench strip",
      "Lockable handset drawers under the bench and a four-drawer pedestal",
      "Accessory hook rail for cases, chargers, cables and earphones",
      "Sliding side window and two chequer-plate entrance steps",
      "CCTV and POS conduit provision",
    ],
    // The owner's four views in the order the owner chose (2026-12-19, "All 4: order 2, 4, 3, 1"): the front
    // corner, the interior, the front straight on and the back. The copy also lists a service-and-display
    // view and a floor plan; neither was supplied. The originals were found with their content credentials,
    // so each file is the owner's picture byte for byte plus the IPTC AI source type (2026-12-21). No visible
    // label or caption (owner rule, 2026-12-15); the alts follow the copy's wording (productImageCaptions.ts).
    // The views show tools, test equipment and phone cases that the standard price does not include, so the
    // gallery carries the one included-items note the owner chose (productGalleryNotes). They are 4:3 and
    // nearly square, so the gallery shows them whole ("contain").
    // Main image since 2026-12-22: a cleaned copy of the front corner, as a new file (-v2) so no cached copy
    // of the old URL survives. Same camera, cabin, canopy and its light, glazing, steps, bench, lamp, parts
    // organiser, chair and drawers (all included); the phone cases on the accessory hook rail (shown empty),
    // the loose tools, the board holder, the bench power supply and the boxed stock under the bench
    // (customer-supplied: productGalleryNotes) are removed. Re-encoded once at the same size with the same
    // IPTC AI source type: an edited AI picture is still AI-generated. The unedited file stays in place,
    // unreferenced.
    images: [
      "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front-corner-v2.webp",
      "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-interior.webp",
      "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front.webp",
      "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE COMPUTER LAB (owner's page copy and images, 2026-12-19). A 40 × 12 ft (480 sq ft) fitted
     * computer lab for schools, colleges and skill centres: 20 workstation positions on two counter runs
     * along the long walls, a central aisle, separate power and data trunking, a teacher's station and a
     * network and UPS bay. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no
     * Add to Cart, no JSON-LD offer, no Merchant feed item). The owner approved showing ONE GST-inclusive
     * ex-works base price as page content only (quoteOnlyPackagePrices.ts); no price is stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19: "Match the pictures"). The copy named high-level windows
     * with mesh over both workstation runs, a 3 ft door at each end, a grid false ceiling with LED panels
     * and a keyboard shelf at each position. The pictures show four sliding windows with security grilles
     * in the front long wall only (the back long wall is solid), one steel entrance door with a vision
     * panel, a door closer and steel steps, a white panelled ceiling with LED batten lights, light
     * wood-grain walls and keyboards on the counter top. So the specifications follow the pictures, and a
     * second door and keyboard shelves are options. The copy's other fittings (the teacher's station with
     * its whiteboard, projector point and master switches, the rack and UPS bay, the trunking and the
     * student circuits) stay as written, although the pictures do not show them all.
     * Filed under Portable Cabins, so it joins Office & Site in the portable cabin range
     * (portableCabinRange.ts) by the category default: the copy's "Institutional" group does not exist,
     * and the owner chose Office & Site (2026-12-19). Id 74 and the SKU are the ones the copy suggests
     * (70 to 73 are on other branches). Appended last, so every existing product keeps its position.
     */
    id: "74",
    sku: "POC-PCL-4012",
    name: "Portable Computer Lab, 40 × 12 ft, 20 Workstations",
    slug: "portable-computer-lab",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The copy's introduction, as written (nothing in it differs from the pictures): the page's
    // introduction beside the gallery.
    description:
      "This 40 × 12 ft portable computer lab gives schools, colleges and skill centres a fitted space for 20 workstations. Desks run along both long walls, leaving a central aisle for the teacher to reach each student. Separate power and data trunking keeps cables off the floor, and a dedicated bay beside the teacher’s station provides space for network equipment and a UPS.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 40 × 12 ft portable computer lab with 20 workstation positions along both long walls, a central aisle, separate power and data trunking, a teacher’s station and a network and UPS bay. Supplied on enquiry.",
    // The copy's size table and specification table, row for row, matched to the pictures (owner,
    // 2026-12-19): the ceiling, lighting and finish rows follow the pictures, the copy's "Layout and
    // included fit-out" items give the workstation, aisle, teacher, rack, entrance and window rows, and
    // its "Options" row is the page's options list. No price. "Dimensions" in the first label: the
    // page's "Size:" line shows the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "40 × 12 ft" },
      { label: "Gross Footprint", value: "480 sq ft" },
      { label: "Standard Layout", value: "20 workstation positions, teacher’s station, network rack provision and UPS bay" },
      {
        label: "Height",
        value: "10 ft external, approximately 9 ft internal before the panelled ceiling, with a finished ceiling height of approximately 8 ft 6 in",
      },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      {
        label: "Walls and Roof",
        value: "50 mm PUF-insulated sandwich panels with a light wood-grain interior finish and a white panelled ceiling",
      },
      { label: "Floor", value: "Steel chassis with cement fibre board and anti-static vinyl" },
      {
        label: "Workstations",
        value: "Ten positions along each long wall on continuous 29 in-high counters, with approximately 2 × 2 ft of desk space, a CPU bay, one socket pair and one RJ45 point per position",
      },
      { label: "Central Aisle", value: "Proposed 5 ft clear aisle, confirmed in the final drawing with the selected chairs and equipment" },
      {
        label: "Teacher’s Station",
        value: "Desk with space for a monitor, a whiteboard, a projector power point and master switches for the student socket circuits",
      },
      {
        label: "Network and UPS Bay",
        value: "Provision for a wall-mounted 9U rack and a shelf for the proposed 10 kVA UPS, with a dedicated 32 A feed",
      },
      { label: "Entrance", value: "One 3 ft steel door with a vision panel and door closer, with steel steps" },
      { label: "Windows", value: "Four sliding windows with security grilles along the front long wall; the back long wall is solid" },
      {
        label: "Cable Management",
        value: "Separate power and data compartments in the wall trunking, with 20 socket pairs and 20 RJ45 points routed to the rack bay",
      },
      {
        label: "Electrical",
        value: "Distribution board, four RCD-protected student circuits, LED batten lighting and provision for two 2-ton split AC units",
      },
    ],
    // The copy's included fit-out as Key Features, matched to the pictures (owner, 2026-12-19).
    features: [
      "20 workstation positions, ten along each long wall",
      "Continuous 29 in-high counters with a CPU bay at each position",
      "One socket pair and one RJ45 point at every position",
      "Separate power and data compartments in the wall trunking",
      "Proposed 5 ft clear central aisle",
      "Teacher’s station with monitor space, whiteboard, projector power point and master switches",
      "Network and UPS bay with 9U rack provision and a dedicated 32 A feed",
      "Four RCD-protected student socket circuits",
      "Four sliding windows with security grilles",
      "Steel entrance door with a vision panel, door closer and steel steps",
      "50 mm PUF-insulated walls and roof",
      "Anti-static vinyl flooring",
      "LED batten lighting and provision for two 2-ton split AC units",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 2, 4, 1, 3"): the
    // front three-quarter view with the AC end wall, the interior, the front straight on and the plain
    // back wall. The copy also lists a teacher and equipment view and a floor plan; neither was supplied.
    // No original of these views is on record, so the files are served exactly as the owner dropped them,
    // with no source claimed either way. No visible label or caption (owner rule, 2026-12-15); the alts
    // describe only what each view shows (productImageCaptions.ts). The views show computers, chairs, a
    // cupboard and AC units that the standard price does not include, so the gallery carries the one
    // included-items note the owner chose (productGalleryNotes). The views are 3:1, so the gallery shows
    // every view whole ("contain", productGalleryFit). The originals were later found with their content
    // credentials, so each file carries the IPTC AI source type (2026-12-22). The interior is the owner's
    // view mirrored (-v2, 2026-12-22) so the door, its hinges and the four-window wall sit where the outside
    // views put them; the unmirrored file stays in place, unreferenced.
    // Main image since 2026-12-23: a cleaned copy of the front three-quarter view, as a new file (-v2) so no
    // cached copy of the old URL survives. Same camera, cabin, windows with grilles, steel door and its steel
    // steps (included in the specification); the split-AC outdoor units and their pipework on the end wall,
    // a small dome camera under the fascia (in no list of what the price includes) and the computers, chairs
    // and cupboard seen through the windows (not part of the standard price: productGalleryNotes) are
    // removed. Re-encoded once at the same size with the same IPTC AI source type: an edited AI picture is
    // still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/portable-computer-lab/portable-computer-lab-front-corner-v2.webp",
      "/images/products/portable-computer-lab/portable-computer-lab-interior-v2.webp",
      "/images/products/portable-computer-lab/portable-computer-lab-front.webp",
      "/images/products/portable-computer-lab/portable-computer-lab-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE MAINTENANCE WORKSHOP (owner's page copy and images, 2026-12-19). A 40 × 12 ft (480 sq ft)
     * prefabricated workshop for equipment servicing, mechanical repairs and routine maintenance: an
     * equipment bay behind wide double steel doors with a chequer-plate ramp, two workbenches with vices, a
     * spare parts bay with open shelving, a supervisor's area and a designated welding corner. ENQUIRY-ONLY:
     * productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no
     * Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy named a 10 ft-wide roller shutter, a
     * mesh-enclosed parts store, high-level windows and steel-top benches; the pictures show hinged double
     * steel doors with a ramp, open shelving with bins, two sliding windows with security grilles and
     * hardwood-top benches on steel frames. The owner chose "Match pictures: double doors" and "Match the
     * pictures", so the name, layout and specifications follow the pictures, and the roller shutter and the
     * mesh enclosure are options. The copy's other fittings (runway beam, supervisor's desk, welding corner,
     * exhaust fans, compressed air) stay as listed, although the pictures do not show them.
     * Filed under Portable Cabins, so it joins Office & Site in the portable cabin range
     * (portableCabinRange.ts), as the copy says. Id 69 and the SKU are the ones the copy sets (68 is the
     * CCTV Monitoring Room Cabin, on its own branch). Appended last, so every existing product keeps its
     * position in the array.
     */
    id: "69",
    sku: "POC-PMW-4012",
    name: "Portable Maintenance Workshop, 40 × 12 ft, Double Doors",
    slug: "portable-maintenance-workshop",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The copy's first two introduction paragraphs, matched to the pictures (owner, 2026-12-19): the page's
    // introduction beside the gallery. The third paragraph opens the page's own copy below the gallery.
    description:
      "A purpose-built, prefabricated maintenance workshop designed for industrial facilities, construction projects, mining operations and infrastructure sites. This 480 sq ft workshop provides a dedicated enclosed workspace for equipment servicing, mechanical repairs and routine maintenance. Wide double steel doors with a chequer-plate ramp allow suitable machinery and components to be brought inside, while two heavy-duty workbenches with vices provide organised working areas for maintenance personnel.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 40 × 12 ft portable maintenance workshop with wide double steel doors and a ramp, two workbenches with vices, an open-shelved parts bay, a supervisor’s area and a welding corner. Supplied on enquiry.",
    // The copy's technical specification table, row for row, matched to the pictures (owner, 2026-12-19):
    // "Main Entrance" replaces the copy's shutter rows, and the windows, workbenches and parts store follow
    // the pictures. No price. "Dimensions" in the first label: the page's "Size:" line shows the first row
    // whose label names dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "40 × 12 ft" },
      { label: "Floor Area", value: "480 sq ft" },
      { label: "External Height", value: "10 ft 6 in" },
      { label: "Internal Clear Height", value: "Approx. 9 ft 6 in" },
      { label: "Structure", value: "Heavy-duty MS tubular steel frame with stiffened chassis" },
      { label: "Paint Finish", value: "Primer and enamel finish" },
      { label: "Wall Insulation", value: "50 mm PUF sandwich panels" },
      { label: "Roof Insulation", value: "50 mm PUF sandwich panels" },
      { label: "Internal Wall Protection", value: "Steel sheet facing up to 5 ft in designated working areas" },
      { label: "Flooring", value: "5 mm chequered steel plate" },
      { label: "Proposed Floor Loading", value: "500 kg/m² UDL, subject to structural verification" },
      { label: "Floor Upstand", value: "3 inches" },
      {
        label: "Main Entrance",
        value: "Wide hinged double steel doors with a chequer-plate access ramp; opening width confirmed in the approved layout",
      },
      { label: "Personnel Access", value: "Separate personnel door" },
      { label: "Windows", value: "Two sliding windows with security grilles" },
      { label: "Lifting Beam", value: "Proposed 1-ton rated runway beam, subject to engineering and load testing" },
      { label: "Workbenches", value: "2 nos., each 8 ft long and 34 in high, with hardwood tops on steel frames" },
      { label: "Workbench Accessories", value: "Vices, drawer units, shadow boards and shelves" },
      { label: "Spare Parts Store", value: "8 × 12 ft bay with heavy-duty open shelving" },
      { label: "Storage Fittings", value: "Four-tier shelving and component bin rack" },
      { label: "Supervisor Furniture", value: "Desk, chair, manuals shelf and PC bracket" },
      { label: "Electrical Distribution", value: "Separate lighting and machine power boards" },
      { label: "Power Outlets", value: "16 A and 32 A with suitable protection" },
      { label: "Lighting", value: "LED lights, target 500 lux over workbenches" },
      { label: "Ventilation", value: "2 exhaust fans" },
      { label: "Compressed Air", value: "Pipework with 2 outlet provisions" },
      { label: "Drainage", value: "Floor drain provision" },
    ],
    // The copy's key features, in order, matched to the pictures (owner, 2026-12-19). The beam line follows
    // the Lifting Beam row and says the chain block is optional, as the FAQ and the price note do
    // (2026-12-22); the copy's "chain-block runway beam" read as if the chain block were included.
    features: [
      "Heavy-duty MS steel structural frame",
      "Wide hinged double steel doors with a chequer-plate access ramp",
      "Two 8 ft hardwood-top workbenches on steel frames, with engineer’s vices",
      "Spare parts bay with heavy-duty open shelving and component bins",
      "Proposed 1-ton rated runway beam; the chain block is optional",
      "5 mm chequered steel plate flooring",
      "Separate lighting and machine power distribution boards",
      "16 A and 32 A electrical outlet provisions",
      "Compressed air pipework with two outlets",
      "LED lighting and two exhaust fans",
      "Floor drainage provision",
      "Supervisor’s desk and documentation area",
      "Eye-wash station and fire extinguisher mounting brackets",
      "Dedicated oil-spill kit storage provision",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 2, 4, 3, 1"): the
    // front three-quarter view with the double doors open, the interior, the front straight on and the
    // plain back wall. The copy also lists a parts-store view and a floor plan; neither was supplied. No
    // original of these views is on record, so the files are served exactly as the owner dropped them,
    // with no source claimed either way. No visible label or caption (owner rule, 2026-12-15); the alts
    // describe only what each view shows (productImageCaptions.ts). The views show hand tools, tool boxes,
    // a tool trolley and spare parts that the standard price does not include, so the gallery carries the
    // one included-items note the owner chose (productGalleryNotes). The views are 3:1 and about 2:1, so
    // the gallery shows every view whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-three-quarter.webp",
      "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-interior.webp",
      "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-front.webp",
      "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE TICKET COUNTER CABIN (owner's page copy and images, 2026-12-19). A 10 × 8 ft (80 sq ft) fitted
     * ticket and billing cabin: a wide sliding service window facing the queue, a full-width billing counter
     * with lockable cash storage, a night shutter, and a staff door in the end wall. ENQUIRY-ONLY:
     * productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no
     * Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy described two 3 ft service windows, two staff
     * positions and a rear door; the pictures show one wide two-panel sliding window with a canopy above
     * and a stainless-steel ledge below, one staff chair at a counter with a drawer-and-cupboard pedestal,
     * and the steel door with a louvred window in the end wall. The text follows the pictures; a second
     * service window and staff position are an option, and the copy's other fittings stay as listed.
     * The copy said "List under Commercial", which the range does not have; the owner chose Portable
     * Cabins → Shops (portableCabinRange.ts GROUP_BY_ID). Id 70 and the SKU are the ones the copy sets.
     * Appended last, so every existing product keeps its position in the array.
     */
    id: "70",
    sku: "POC-TCC-1008",
    name: "Portable Ticket Counter Cabin, 10 × 8 ft",
    slug: "portable-ticket-counter-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the page's introduction
    // beside the gallery.
    description:
      "Take payments and issue tickets or receipts from a 10 × 8 ft fitted ticket and billing cabin. A wide sliding service window in the front wall faces the queue, with a canopy above and a stainless-steel ledge below. A door in the end wall lets staff enter away from the queue, and a night shutter closes over the service window after hours.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 10 × 8 ft ticket counter cabin with a wide sliding service window, a fitted billing counter, lockable cash storage and a night shutter. Supplied on enquiry.",
    // The owner's size table and specification table, row for row, with the layout as the pictures show
    // it (owner, 2026-12-19: "Match the pictures"). No price. "Dimensions" in the first label: the page's
    // "Size:" line shows the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "10 × 8 ft" },
      { label: "Gross Footprint", value: "80 sq ft" },
      { label: "Height", value: "8 ft 6 in external, approximately 7 ft 8 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels" },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl finish" },
      { label: "Service Window", value: "Wide two-panel sliding window in the front wall at a 42 in sill height, with a canopy above and a stainless-steel ledge below" },
      { label: "Billing Counter", value: "Full-width, 24 in-deep laminate counter with a drawer-and-cupboard pedestal and a lockable cash drawer" },
      { label: "Staff Access and Ventilation", value: "Steel door with a lever lock and a louvred window in the end wall" },
      { label: "Electrical", value: "MCB board, LED lights, fan, AC point, six sockets and conduits for POS, CCTV and a turnstile or barrier controller" },
      {
        label: "Options",
        value:
          "Split AC, a second service window and staff position, roller shutters, upgraded service-window glazing, barrier-controller mounting, brand-colour cladding or a 10 × 10 ft version with a toilet",
      },
    ],
    // Drawn from the owner's copy only, with the layout matched to the pictures.
    features: [
      "10 × 8 ft fitted cabin with an 80 sq ft footprint",
      "Wide two-panel sliding service window at a 42 in sill height, with a speech grille, a canopy above and a full-width stainless-steel ledge below",
      "Full-width, 24 in-deep laminate billing counter with a drawer-and-cupboard pedestal, a lockable cash drawer and a lockable drop box",
      "Staff chair, coat hook, personal-items shelf and a lockable back-wall cabinet for the float, ticket rolls and registers",
      "Galvanised-steel night shutter that locks from inside, and a front fascia for the venue name and queue signage",
      "Steel door with a lever lock and a louvred window in the end wall, away from the queue",
      "50 mm PUF-insulated wall and roof panels on a mild-steel tubular frame",
      "Lifts as one unit with the fitted counter and wiring in place",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 2, 4, 3, 1"): the
    // front corner with the service window and the door end, the interior, the front straight on and the
    // back. The copy also lists a "shutters closed" view and a floor plan; neither was supplied. No
    // original of these views is on record, so the files are served exactly as the owner dropped them,
    // with no source claimed either way. No visible label or caption (owner rule, 2026-12-15); the alts
    // describe only what each view shows (productImageCaptions.ts). The views show a computer, a receipt
    // printer and a cash box that the standard price does not include, so the gallery carries one
    // included-items note (productGalleryNotes). The front and back views are nearly square, so the
    // gallery shows every view whole ("contain", productGalleryFit).
    // Main image since 2026-12-23: a cleaned copy of the front corner, as a new file (-v2) so no cached copy
    // of the old URL survives. Same camera, cabin, service window with its canopy and ledge, counter, staff
    // chair, door and vent (all included); the computer, keyboard, cables and receipt printer seen through
    // the service window (not part of the standard cabin price: productGalleryNotes) are removed. Re-encoded
    // once at the same size with the same IPTC AI source type: an edited AI picture is still AI-generated.
    // The unedited file stays in place, unreferenced.
    images: [
      "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front-corner-v2.webp",
      "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-interior.webp",
      "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front.webp",
      "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE FIRST AID ROOM CABIN (owner's page copy and images, 2026-12-19). A 20 × 10 ft (200 sq ft)
     * fitted first aid room with a treatment area, a hand-wash station, an attendant's desk and rear
     * equipment storage, for construction sites, factories, warehouses, quarries and plantations, and as a
     * sick room at schools, hostels and event venues. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and
     * priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The owner's copy shows
     * ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts); no price is stored
     * here. Matched to the pictures (owner, 2026-12-19, "Match the pictures"): two sliding windows with
     * frosted lower panes on the entrance side instead of one window at each end, an entrance door with a
     * frosted vision panel, a stainless-steel dressing trolley instead of the dressing counter, and a
     * visitor chair at the attendant's desk instead of the two-seat waiting bench and the stool. Filed under
     * Portable Cabins, so it joins Office & Site in the portable cabin range (portableCabinRange.ts), as the
     * copy says. Id 67 and the SKU are the copy's; ids 63–66 are the Weighbridge Operator Cabin, the
     * Electrical Control Room Cabin, the Portable Retail Showroom and the Portable Salon Cabin, each on its
     * own unmerged branch. Appended last, so every existing product keeps its position in the array.
     */
    id: "67",
    sku: "POC-FAR-2010",
    name: "Portable First Aid Room Cabin, 20 × 10 ft",
    slug: "portable-first-aid-room-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (a dressing trolley and an attendant's desk with a
    // visitor chair where the copy had a dressing counter and a two-seat waiting bench).
    description:
      "This 20 × 10 ft fitted first aid room gives site teams a dedicated space to assess an injury, provide first aid and record the incident. It includes an examination bed with provision for a privacy curtain, a stainless-steel dressing trolley, a hand-wash basin and an attendant’s desk with a visitor chair. The cabin arrives with internal plumbing and wiring ready for connection to site services.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft portable first aid room with an examination bed, a hand-wash basin, a lockable medicine cabinet and an attendant’s desk. Supplied on enquiry.",
    // The copy's size table and specification table, row for row, matched to the pictures. No price.
    // "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Gross Footprint", value: "200 sq ft" },
      { label: "Standard Layout", value: "Treatment area, hand-wash station, attendant’s desk, visitor chair and storage" },
      { label: "Height", value: "9 ft 6 in external, approximately 8 ft 6 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      {
        label: "Walls and Roof",
        value: "50 mm PUF-insulated sandwich panels, with washable PVC lining up to 4 ft behind the bed and around the basin",
      },
      { label: "Floor", value: "Steel chassis, cement fibre board and seamless vinyl with coved edges" },
      {
        // The green cross on the door and the outdoor light above it are included (owner, 2026-12-23).
        label: "Door and Windows",
        value: "3 ft 6 in steel entrance door with a lever lock, a frosted vision panel and a green first aid cross, and two sliding windows with frosted lower panes on the entrance side",
      },
      {
        label: "Electrical",
        value: "MCB board, 4,000 K LED panels, an outdoor light above the entrance, exhaust fan, six sockets, provision for a 1.5-ton split AC and a geyser point",
      },
      { label: "Plumbing", value: "CPVC water supply with an isolation valve and a 40 mm drain to a single rear outlet" },
      {
        label: "Options",
        value: "Split AC, geyser, second examination bed, attached toilet or a 30 × 10 ft layout with a separate consultation room",
      },
    ],
    // Drawn from the owner's copy only, matched to the pictures.
    features: [
      "20 × 10 ft first aid room with a 200 sq ft gross footprint",
      "Treatment area with a steel examination bed, wipe-clean mattress and privacy curtain rail",
      "Stainless-steel dressing trolley and a lockable medicine cabinet",
      "Hand-wash station with a stainless-steel basin and an elbow-operated tap",
      "Attendant’s desk near the entrance with a visitor chair, register shelf and emergency-contact notice board",
      "Rear equipment storage with shelving, stretcher hooks and an oxygen cylinder bracket",
      "Seamless vinyl floor with coved edges, and washable PVC lining behind the bed and around the basin",
      "Internal CPVC plumbing to a single rear 40 mm drain, with split AC and geyser provisions",
    ],
    // The owner's four views in the order the owner chose (2026-12-19, "All 4: order 2, 3, 4, 1"): the front
    // corner, the interior, the front straight on and the back. The copy also lists a floor plan; none was
    // supplied. No original of these views is on record, so the files are served exactly as the owner
    // dropped them, with no source claimed either way. No visible label or caption (owner rule, 2026-12-15);
    // the alts follow the copy's wording (productImageCaptions.ts). The views show a split AC unit, entrance
    // steps and medical supplies that the standard price does not include, so the gallery carries the one
    // included-items note the owner chose (productGalleryNotes). They are 16:9, so the gallery shows them
    // whole ("contain"). The originals were later found with their content credentials, so each file carries
    // the IPTC AI source type (2026-12-22). The interior is the owner's view mirrored (-v2, 2026-12-22) so the
    // door, its hinges, the two windows and the AC beside the door sit where the outside views put them; the
    // unmirrored file stays in place, unreferenced.
    // Main image since 2026-12-23: a cleaned copy of the front corner, as a new file (-v2) so no cached copy
    // of the old URL survives. Same camera, cabin, door, windows, frame, roof, the green cross on the door and
    // the outdoor light above it (both included: owner, 2026-12-23); the split-AC outdoor unit with its
    // bracket and pipe (an option) and the entrance steps (not part of the standard price: productGalleryNotes)
    // are removed. Re-encoded once at the same size with the same IPTC AI source type: an edited AI picture is
    // still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front-corner-v2.webp",
      "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-interior-v2.webp",
      "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front.webp",
      "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE SALON CABIN (owner's page copy and images, 2026-12-19). A 20 × 10 ft (200 sq ft) fitted salon
     * with two styling stations, a shampoo area, a reception counter and a utility corner behind a glazed
     * front, for first salons, neighbourhood grooming outlets, resort and club salons and township services.
     * ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD
     * offer, no Merchant feed item). The owner's copy shows ONE GST-inclusive base price as page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here. The copy's waiting bench and sized mirrors became
     * the reception counter and backlit mirrors the pictures show (owner, "Match the pictures + note",
     * 2026-12-19). The copy files the cabin under "Commercial", which the site does not have: the owner chose
     * Portable Cabins, in the Shops group of the portable cabin range (portableCabinRange.ts GROUP_BY_ID),
     * beside the Portable Shop Cabin and the Container Cafe and Restaurant. Id 66 is the copy's; the SKU is
     * POC-SLN-2010 rather than the copy's suggested POC-PSC-2010, so it cannot be read as a size of the
     * Portable Shop Cabin (POC-PSC-1010, which is in the Merchant feed; owner, 2026-12-19). Ids 63, 64 and 65
     * are the Weighbridge Operator Cabin, the Electrical Control Room Cabin and the Portable Retail Showroom,
     * each on its own unmerged branch. Appended last, so every existing product keeps its position.
     */
    id: "66",
    sku: "POC-SLN-2010",
    name: "Portable Salon Cabin, 20 × 10 ft, Two Styling Stations",
    slug: "portable-salon-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (a reception counter where the copy had guest
    // seating). Its first sentence opens the meta description's wording (productSEO.ts).
    description:
      "This 20 × 10 ft fitted salon cabin brings two styling stations, a shampoo area and a reception counter into one unit. The glazed front brings daylight into the salon and makes the styling area visible from the approach. The cabin comes with internal wiring and plumbing for connection to your site services.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft portable salon cabin with two styling stations, a shampoo basin, a reception counter and a glazed front. Supplied on enquiry.",
    // The copy's size table and specification table, row for row. No price. "Dimensions" in the first label:
    // the page's "Size:" line shows the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Gross Footprint", value: "200 sq ft" },
      { label: "Standard Layout", value: "Two styling stations, one shampoo basin and a reception counter" },
      { label: "Height", value: "9 ft 6 in external, approximately 8 ft 6 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels with a white interior face" },
      { label: "Floor", value: "Steel chassis, cement fibre board and waterproof vinyl" },
      { label: "Frontage", value: "Aluminium-framed toughened-glass door and display pane, with a signage fascia" },
      {
        label: "Electrical",
        value: "MCB board with RCD, 4,000 K ceiling and station lighting, eight sockets, a dedicated 16 A styling circuit, two AC points and an exhaust fan",
      },
      { label: "Plumbing", value: "CPVC supply with an isolation valve and a single 50 mm rear drainage outlet" },
      // The salon chairs and the geyser are options too: the page's price note and its "Delivery and site
      // quotation" paragraph say so (2026-12-22).
      {
        label: "Options",
        value: "Salon chairs, a geyser, split ACs, a third styling station, pedicure point, facial-bed layout, roller shutter, brand-colour cladding or a 30 × 10 ft configuration",
      },
    ],
    // Drawn from the owner's copy only, matched to the pictures.
    features: [
      "20 × 10 ft salon cabin with a 200 sq ft gross footprint",
      "Two styling stations with backlit mirrors, a shared styling counter and a dryer socket each",
      "Shampoo area with a backwash basin, hot-and-cold mixer, geyser point and towel shelf",
      "Glazed entrance and display pane below a fascia with power provision for signage",
      "Curved reception counter with retail display shelving",
      "Waterproof vinyl wet area with coved edges, a floor drain and an exhaust fan",
      "Dedicated 16 A styling circuit, eight sockets and two AC points",
      "Single 50 mm rear drainage outlet for connection to your site drainage",
    ],
    // The owner's four views in the order the owner chose (2026-12-19, "All 4: order 2, 3, 4, 1"): the front
    // corner, the front straight on, the back and the roof from above. The copy also lists a styling-area
    // view, a shampoo-area view and a floor plan; none was supplied. No original of these views is on
    // record, so the files are served exactly as the owner dropped them, with no source claimed either way.
    // No visible label or caption (owner rule, 2026-12-15); the alts follow the copy's wording
    // (productImageCaptions.ts). The views show salon chairs, a split AC unit, plants and hair products that
    // the standard price does not include, so the gallery carries the one included-items note the owner
    // chose (productGalleryNotes). They are 3:2 and 2:1, so the gallery shows them whole ("contain").
    // The originals were later found with their content credentials, so each file carries the IPTC AI source
    // type (2026-12-22). Main image since 2026-12-22: a cleaned copy of the front corner, as a new file (-v2) so
    // no cached copy of the old URL survives. Same camera, cabin, glazing, styling stations, mirrors, counters
    // and shelving (the retail shelving shown empty); the optional salon chairs and split AC, the hair products,
    // the indoor plants and a loose waste bin (not in the specification; the layout text gives a cupboard
    // "space for a laundry bin") are removed. Re-encoded once at the same size with the same IPTC AI source
    // type: an edited AI picture is still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner-v2.webp",
      "/images/products/portable-salon-cabin/portable-salon-cabin-front.webp",
      "/images/products/portable-salon-cabin/portable-salon-cabin-rear.webp",
      "/images/products/portable-salon-cabin/portable-salon-cabin-roof.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE RETAIL SHOWROOM (owner's page copy and images, 2026-12-19). A 30 × 12 ft (360 sq ft)
     * glass-front showroom: a display floor behind a glazed frontage, a billing counter and a stock room,
     * for roadside product displays, vehicle displays beside a service yard, furniture or appliance
     * outlets and site sales galleries. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and
     * priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The owner's copy
     * shows ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts); no price is
     * stored here.
     * MATCHED TO THE PICTURES (owner, 2026-12-19). The copy described a 12 ft-wide glass end with the
     * counter near the entrance, a rear stock room and a rear service door; the pictures show the glazing
     * along the 30 ft side with a central double door, the counter on the back wall facing it and a plain
     * rear wall, so the frontage, counter, stock room and service door follow the pictures, and the 12 ft
     * glass end becomes the FAQ option. The owner also chose the pictures' fittings (garment rails, open
     * display shelving and three plinths in place of the copy's slatwall, shelf run and two plinths).
     * Filed under Portable Cabins; the copy's "Commercial" listing is the range's Shops group
     * (portableCabinRange.ts), as the owner chose. Id 65 and the SKU are the ones the copy sets; 63 and
     * 64 (Weighbridge Operator Cabin, Electrical Control Room Cabin) are on their own unmerged branches.
     * Appended last, so every existing product keeps its position in the array.
     */
    id: "65",
    sku: "POC-PRS-3012",
    name: "Portable Retail Showroom, 30 × 12 ft, Glass Front",
    slug: "portable-retail-showroom",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the glazing is on the 30 ft
    // side, the counter faces the entrance, and the stock room and its service door are at one end.
    description:
      "This 30 × 12 ft showroom gives customers a clear view of your products from the road. A full-height glazed frontage along the 30 ft side opens onto the display floor, with a billing counter facing the entrance and a separate stock room at one end. A service door in the stock room's end wall lets staff bring in stock without taking deliveries through the customer entrance.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 30 × 12 ft portable retail showroom with a glass frontage, track lighting, a billing counter and a separate stock room. Supplied on enquiry.",
    // The owner's size table and specification table, row for row, with the layout from the copy's
    // "Layout and included fit-out" matched to the pictures. No price. "Dimensions" in the first label: the
    // page's "Size:" line shows the first row whose label names dimensions, size or floor area
    // (ProductDetailServer sizeSpec). No floor-load figure: the owner confirms the rating first.
    specifications: [
      { label: "External Dimensions", value: "30 × 12 ft" },
      { label: "Gross Footprint", value: "360 sq ft" },
      { label: "Configuration", value: "Display floor, billing counter and stock room" },
      { label: "Glass Frontage", value: "Along the 30 ft side: four fixed toughened-glass display panes and a central glazed double door" },
      { label: "Display Floor", value: "Approx. 24 × 12 ft" },
      { label: "Stock Room", value: "Approx. 6 × 12 ft at one end, with an internal door and a service door" },
      { label: "Height", value: "10 ft external, approximately 9 ft internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels with a white interior face" },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl plank finish" },
      { label: "Electrical", value: "MCB board, LED ceiling panels, track lights, ten sockets and provision for two 1.5-ton split AC units" },
      { label: "Low-voltage Provision", value: "Conduits for CCTV, POS and audio cabling" },
      { label: "Front Shutter Provision", value: "Roller-shutter track above the glass frontage" },
      { label: "Options", value: "Roller shutter, split AC units, changing cubicle, pantry corner, entrance ramp, brand-colour cladding or a 40 × 12 ft configuration" },
    ],
    // Drawn from the owner's copy only, matched to the pictures.
    features: [
      "30 × 12 ft showroom with a 360 sq ft gross footprint",
      "Aluminium-framed toughened-glass frontage along the 30 ft side, with a central glazed double door",
      "Approximately 24 × 12 ft display floor with garment rails, open display shelving and three display plinths",
      "Two track-lighting circuits, so the window display can be lit on its own",
      "5 ft billing counter facing the entrance, with a drawer, a card-machine shelf and two nearby sockets",
      "Approximately 6 × 12 ft stock room with three-tier shelving and a service door for deliveries",
      "50 mm PUF-insulated sandwich panels, a vinyl plank floor and provision for two 1.5-ton split AC units",
      "Conduits for CCTV, POS and audio cabling, and a roller-shutter track above the frontage",
    ],
    // The owner's four views (2026-12-19), in the order the owner chose ("All 4: order 1, 4, 3, 2"): the
    // front corner, the front straight on, the plain rear wall and the roof from above. No interior-only,
    // counter, stock-room or floor-plan view was supplied. No original of these views is on record, so the
    // files are served exactly as the owner dropped them, with no source claimed either way. No visible
    // label or caption (owner rule, 2026-12-15); alts in productImageCaptions.ts, each naming only what is
    // visible. The views show stock, computer equipment, plants and the optional entrance ramp, so the
    // gallery carries one included-items note (productGalleryNotes). They are 3:2 and 2:1, so the gallery
    // shows them whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-retail-showroom/portable-retail-showroom-three-quarter.webp",
      "/images/products/portable-retail-showroom/portable-retail-showroom-front.webp",
      "/images/products/portable-retail-showroom/portable-retail-showroom-rear.webp",
      "/images/products/portable-retail-showroom/portable-retail-showroom-roof.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * RESORT RECEPTION CABIN, 20 × 10 FT, WITH CHECK-IN COUNTER (owner's page copy and images,
     * 2026-12-18). A 20 × 10 ft cabin (200 sq ft gross footprint) with a fitted check-in counter, a
     * waiting area and a lockable storeroom, for resorts, farm stays, campsites and visitor sites.
     * ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart, no
     * JSON-LD offer, no Merchant feed item). The owner's copy sets ONE GST-inclusive ex-works base price
     * for display only (quoteOnlyPackagePrices.ts); no price is stored here. Filed under Portable Cabins,
     * so it joins Office & Site in the portable cabin range (portableCabinRange.ts), as the copy asks.
     * Id 61: 57–59 are the Studio, 1BHK and Farm Stay guest units and 60 the Courtyard House, each on
     * its own unmerged branch. Appended last, so every existing product keeps its position in the array.
     *
     * Owner decisions (2026-12-18): the text matches the pictures ("Match the pictures": two armchairs
     * and a side table in the waiting area, a glazed door between two wide front windows, so seating for
     * two guests everywhere); the storeroom and its two FAQs stay as written ("Keep the storeroom").
     */
    id: "61",
    sku: "POC-RRC-2010",
    name: "Resort Reception Cabin, 20 × 10 ft, with Check-in Counter",
    slug: "resort-reception-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, with the seat count matched to the pictures (owner, 2026-12-18).
    description:
      "Give arriving guests a dedicated place to check in, collect keys and wait. This 20 × 10 ft Resort Reception Cabin combines a fitted front desk, seating for two guests and a lockable storeroom. It suits resorts, farm stays, campsites and visitor sites with a shared arrival point.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft reception cabin with a fitted check-in counter, seating for two guests and a lockable storeroom.",
    // The owner's specifications table, in order; no price. The copy's first row ("External size and
    // height") is split into "Dimensions" and "Height" with the same facts: the page's "Size:" line shows
    // the first row whose label names dimensions, size or floor area (ProductDetailServer sizeSpec). The
    // front elevation matches the pictures (owner, 2026-12-18).
    specifications: [
      { label: "Dimensions", value: "20 × 10 ft footprint (200 sq ft)" },
      { label: "Height", value: "9 ft 6 in external height and approximately 8 ft 6 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels" },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl finish" },
      { label: "Front Elevation", value: "Glazed aluminium entrance door between two wide fixed windows" },
      // The outdoor light above the entrance is included (owner, 2026-12-23).
      { label: "Electrical", value: "Concealed wiring, MCB board, LED lights, an outdoor light above the entrance, two fans, six sockets and one AC point" },
      { label: "Network Provision", value: "Two conduits with pull wires for LAN and CCTV" },
      { label: "Optional Fit-out", value: "Split AC, exterior signage panel, cladding to match guest units or a compact WC and basin in part of the store" },
    ],
    features: [
      "20 × 10 ft reception cabin with a 200 sq ft footprint",
      "Glazed entrance opening into a waiting area with two armchairs and a side table",
      "6 ft laminate check-in counter with a lower work surface, two storage drawers and a lockable cash drawer",
      "Desk return with space for a printer and key cabinet",
      "Two wide front windows, one on each side of the entrance, facing the approach",
      "Lockable storeroom behind the counter with a steel door, three shelves and a hanging rail",
      "50 mm PUF-insulated sandwich panels on a mild-steel tubular frame, with concealed wiring, LED lights, an outdoor light above the entrance, two fans and an AC point",
    ],
    // The owner's four views (2026-12-18), in the order the owner chose ("All 4: order 2, 3, 1, 4"): the
    // outside from a front corner, the reception inside, the front straight on and the plain back wall.
    // The copy also lists a storeroom view and a floor plan; neither was supplied. No original of these
    // views is on record, so the files are served exactly as the owner dropped them, with no source
    // claimed either way. No visible label or caption (owner rule, 2026-12-15); alts in
    // productImageCaptions.ts, and one included-items note under the gallery (productGalleryNotes, owner
    // "Add one note"). They are 3:2 and 2:1, so the gallery shows them whole ("contain").
    // Main image since 2026-12-23: a cleaned copy of the front corner, as a new file (-v2) so no cached copy
    // of the old URL survives. Same camera, cabin, glazed door, both front windows, side window, roof, the
    // outdoor light above the entrance (included: owner, 2026-12-23), and inside the check-in counter,
    // storeroom door, two armchairs and side table; the timber-look cladding (an option), the entrance steps
    // and doormat, the potted plants and the computer equipment (not part of the standard price:
    // productGalleryNotes) and two loose vases are removed, with plain cream panels in place of the cladding.
    // Re-encoded once at the same size with the same IPTC AI source type: an edited AI picture is still
    // AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter-v2.webp",
      "/images/products/resort-reception-cabin/resort-reception-cabin-interior.webp",
      "/images/products/resort-reception-cabin/resort-reception-cabin-front.webp",
      "/images/products/resort-reception-cabin/resort-reception-cabin-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * ELECTRICAL CONTROL ROOM CABIN (owner's page copy and images, 2026-12-19). A 20 × 10 ft (200 sq ft)
     * prefabricated panel room for LT panels, motor control centres (MCCs) and distribution boards: a
     * window-free panel wall, an outward-opening double equipment-entry door with a sliding window beside
     * it, an operating aisle and one high-level louvred vent. SOLD ONLINE, one cabin per
     * order (owner brief 2026-12-24; enquiry-only before): productCommerce.ts has kind "product" and
     * priceConfirmed true (Available to Order, Add to Cart, Buy Now, a JSON-LD offer and a Merchant feed
     * item at the owner's GST-inclusive price, the figure the page showed while enquiry-only); no price is
     * stored here. PANEL-READY (owner, 2026-12-24): the price does not include LT panels, MCC panels,
     * distribution boards, specialised switchgear or split AC, which can be supplied separately on
     * quotation; the introduction and the Options row say so (the feed submits both), and the copy's
     * measurements production has not confirmed (door size, aisle width, panel count and width, trench
     * depth, earthing-stud size) are gone, and so is the door hardware it named (a panic bar and an
     * external hasp; owner, later on 2026-12-24: specialised door hardware can be quoted separately).
     * The copy also specified a second door and an
     * operator's area at one end, a covered floor cable trench with an aisle mat, and two exhaust fans
     * with two low-level inlets; the owner chose to match the pictures instead (2026-12-19), so the
     * standard build has none of them (the trench is listed as an option, with the copy's own FAQ answer).
     * Filed under Portable Cabins, so it joins Office & Site in the portable cabin range
     * (portableCabinRange.ts), as the copy says. Id 64 and the SKU are the ones the copy suggests; 63 is
     * the Weighbridge Operator Cabin on its own unmerged branch. Appended last, so every existing product
     * keeps its position in the array.
     */
    id: "64",
    sku: "POC-ECR-2010",
    name: "Electrical Control Room Cabin, 20 × 10 ft",
    slug: "electrical-control-room-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-19): the floor cable trench and the
    // separate operator's area are not part of the standard build, so their words are gone. The page's
    // introduction beside the gallery, and the feed's description. Its last sentence is the owner's
    // clarification of 2026-12-24: what the price does not include.
    description:
      "This 20 × 10 ft panel-ready cabin gives LT panels, motor control centres (MCCs) and distribution boards a dedicated room. The layout brings the panel wall and equipment-entry doors together. The panels, specialised switchgear and split AC are not included in the price and can be supplied separately to suit your electrical requirements, on quotation.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft prefab electrical control room with a window-free panel wall, a double equipment-entry door, earthing studs and a louvred vent.",
    // The copy's size table and specification table, row for row, matched to the pictures (owner,
    // 2026-12-19): one double door, a sliding window and one louvred vent; no second door, no operator's
    // furniture and no trench as standard (the trench moves to the copy's options). No price. Owner,
    // 2026-12-24: the door size and the earthing-stud size are gone (production has not confirmed them),
    // and the Options row leads with the panels, switchgear and split AC, on quotation. Owner, later on
    // 2026-12-24: the door hardware the copy named (a panic bar and an external hasp) is gone too, as
    // production has not confirmed it, with the copy's "final hardware" sentence; the Door row keeps the
    // verified double outward-opening door and says specialised door hardware can be quoted separately.
    // The Door row is one of the feed's six highlights, so it stays within Google's 150 characters.
    // "Dimensions" in the first label: the page's "Size:" line shows the first row whose label names
    // dimensions, size or floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Gross Footprint", value: "200 sq ft" },
      { label: "Height", value: "9 ft 6 in external, approximately 8 ft 6 in internal clear height" },
      { label: "Structure", value: "Mild-steel tubular frame with primer and enamel finish, with two earthing studs bonded to the chassis" },
      { label: "Walls and Roof", value: "50 mm PUF-insulated sandwich panels. Rock-wool panels can be quoted to suit the project specification." },
      { label: "Floor", value: "Steel chassis, cement fibre board and vinyl finish" },
      { label: "Door", value: "Outward-opening double equipment-entry door. Specialised door hardware can be quoted separately to suit your requirements." },
      { label: "Window", value: "One sliding window beside the door" },
      { label: "Ventilation", value: "One high-level louvred vent with a weather hood in the end wall" },
      { label: "Electrical", value: "FRLS copper wiring in conduit, MCB board, LED and emergency lighting, four 6 A sockets, one 16 A socket and an AC point" },
      { label: "Fittings", value: "Extinguisher and first-aid brackets, electrical danger board and shock-treatment chart" },
      { label: "Options", value: "On quotation: LT panels, MCC panels, distribution boards, specialised switchgear and split AC to your electrical requirements; covered floor cable trench, rear cable tray, battery rack bay, alternate louvred opening or a 30 × 10 ft configuration" },
    ],
    // Drawn from the owner's copy only, matched to the pictures, without the measurements production has not
    // confirmed (owner, 2026-12-24).
    features: [
      "20 × 10 ft cabin with a 200 sq ft gross footprint",
      "Window-free long wall for LT panels, MCCs and distribution boards",
      "Outward-opening double door for moving panels into the room",
      "Two earthing studs bonded to the chassis",
      "50 mm PUF-insulated sandwich panels on a mild-steel tubular frame",
      "One high-level louvred vent and a pre-wired AC point",
      "FRLS copper wiring with LED and emergency lighting and socket outlets",
    ],
    // The owner's five views (2026-12-19), in the order the owner chose ("All 5: order 2, 3, 4, 5, 1"):
    // the front three-quarter view, the interior panel wall, the front straight on, the back and the roof
    // from above. The copy's operator's-area and floor-plan views were not supplied, and the roof view is
    // not a plan. The files are served exactly as the owner dropped them, with no source claimed either
    // way. No visible label or caption (owner rule, 2026-12-15); the alts name only what each view shows
    // (productImageCaptions.ts). The views show electrical panels and a split air conditioner that the
    // standard price does not include, so the gallery carries the one included-items note the owner chose
    // (productGalleryNotes). They are 16:9 and 2:1, so the gallery shows them whole ("contain"). The
    // originals were later found with their content credentials, so each file carries the IPTC AI source
    // type (2026-12-22). The interior is the owner's view mirrored (-v2, 2026-12-22) so the double door, the
    // window and the end wall with the louvre and AC sit where the outside views put them; the unmirrored
    // file stays in place, unreferenced.
    // Main image since 2026-12-22: a cleaned copy of the front three-quarter view, as a new file (-v2) so no
    // cached copy of the old URL survives. Same camera, cabin, double door, sliding window and the one hooded
    // louvred vent in the end wall; the optional split-AC outdoor unit with its pipe and bracket, and the
    // switchgear seen through the window (not in the price, owner 2026-12-24; the louvred block
    // at the left end of that line-up is a switchgear cubicle, not a cabin vent: the specification has one
    // vent, in the end wall), are removed. Re-encoded once at the same size with the same IPTC AI source type:
    // an edited AI picture is still AI-generated. The unedited file stays in place, unreferenced.
    images: [
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter-v2.webp",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-interior-v2.webp",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-front.webp",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-rear.webp",
      "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-roof.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE GLASS OFFICE CABIN (owner's page copy and images, 2026-12-23). A 40 × 10 ft (400 sq ft)
     * office with a floor-to-ceiling toughened glass front: a meeting room and a private office either side
     * of a central entrance lobby with a pantry. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and
     * priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The owner's copy shows
     * ONE GST-inclusive ex-works price as page content only (quoteOnlyPackagePrices.ts); no price is stored
     * here.
     * MATCHED TO THE PICTURES (owner, 2026-12-23: "Match the pictures" for the layout and for the front).
     * The copy described a meeting room, an open workspace for eight to ten desks and a pantry, glass
     * across the front and the meeting-room end, a 2 ft band above the glazing, one
     * glazed door and a 300 mm front overhang. The pictures show a meeting room and a private office either
     * side of a recessed glazed double door, floor-to-ceiling glass on the front only under a narrow band,
     * wood-finish slat panels beside the entrance, solid end walls and no overhang. The text follows the
     * pictures: a meeting room, an entrance lobby and a private office, with no room lengths until a
     * measured plan confirms them (owner, 2026-12-23). The pantry counter, sink,
     * water point and storage cupboard stay in the price, in the lobby, which no view shows (gallery note).
     * Filed under Portable Cabins, so it joins Office & Site in the portable cabin range
     * (portableCabinRange.ts) by the category default, as the copy's "Office & Site" asks. Id 76 and the SKU
     * are the ones the copy suggests. Appended last, so every existing product keeps its position.
     */
    id: "76",
    sku: "POC-PGO-4010",
    name: "Portable Glass Office Cabin, 40 × 10 ft",
    slug: "portable-glass-office-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, matched to the pictures (owner, 2026-12-23): the page's introduction
    // beside the gallery.
    description:
      "This 40 × 10 ft portable glass office cabin gives you 400 sq ft of workspace with a floor-to-ceiling glazed front, a meeting room, a private office and a pantry. The glass brings daylight into both rooms, while the insulated rear wall provides privacy and has two sliding windows for ventilation.\n\n" +
      "The glazed double door opens into a central entrance lobby, with the meeting room on one side and the private office on the other, so visitors can be received without walking through either room. The pantry in the lobby has a counter, sink, water point and storage cupboard.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 40 × 10 ft portable glass office cabin with a floor-to-ceiling toughened glass front, a meeting room, a private office and a pantry. Supplied on enquiry.",
    // The owner's specification table, row for row, with the front matched to the pictures (owner,
    // 2026-12-23: "Match the pictures"): glass on the front only, floor to ceiling, a narrow band above it,
    // the glazed double door in its own row, solid end walls and no front overhang. "LED lighting" in place
    // of "LED panel lights": the views show linear ceiling lights. No price. "Dimensions" in the first
    // label (the copy's "Cabin size"): the page's "Size:" line shows the first row whose label names
    // dimensions, starts with size or names a floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "Cabin Dimensions", value: "40 × 10 ft, 400 sq ft, 9 ft clear internal height" },
      { label: "Frame", value: "Primed and painted mild steel, with 50 × 50 mm columns and 75 × 40 mm roof members" },
      {
        label: "Glazing",
        value: "12 mm toughened glass, floor to ceiling, in powder-coated aluminium frames across the front, with two openable panels",
      },
      { label: "Entrance", value: "Glazed double door in a recessed entrance with downlights, between wood-finish slat panels" },
      { label: "Upper Band", value: "Narrow insulated band above the glazing, with space to conceal AC pipework" },
      {
        label: "Solid Walls",
        value: "50 mm insulated sandwich panels with pre-painted steel on both faces, on the rear wall and both end walls",
      },
      { label: "Rear Windows", value: "Two sliding windows" },
      { label: "Roof", value: "Profile-sheet roof over an insulated ceiling" },
      { label: "Floor", value: "18 mm cement board on steel joists, finished in vinyl plank" },
      { label: "Electrical", value: "Concealed wiring, LED lighting, 12 power points, six data points and a distribution board" },
      { label: "AC Provision", value: "Space and connections for two 1.5-ton split ACs" },
      { label: "Glass Finish", value: "Sun film included, blinds available separately" },
      { label: "Approximate Weight", value: "5.5 tonnes" },
      { label: "Site Base", value: "Level plinth or six concrete pads, subject to the approved drawing" },
      { label: "Transport", value: "Planned for one 40 ft trailer, subject to route and access confirmation" },
    ],
    // Drawn from the owner's copy only, with the layout and the front matched to the pictures.
    features: [
      "40 × 10 ft glass office cabin with 400 sq ft of workspace and 9 ft clear internal height",
      "Floor-to-ceiling 12 mm toughened glass across the front, in powder-coated aluminium frames, with two openable panels",
      "Glazed double door in a recessed entrance with downlights, between wood-finish slat panels",
      "Central entrance lobby with the meeting room on one side and the private office on the other",
      "Pantry counter with a sink, water point and storage cupboard in the lobby",
      "Insulated rear and end walls, with two sliding windows in the rear wall for ventilation",
      "Sun film on the glass, with blinds available separately",
      "Concealed wiring, 12 power points, six data points and provision for two 1.5-ton split ACs",
      "Lifts as one unit for relocation",
    ],
    // The owner's four views (2026-12-23), in the order the owner chose ("2, 1, 4, 3"): the front
    // three-quarter view, the front straight on, the view from above and the back. The copy's interior
    // views were not supplied. Each served file is the owner's dropped picture with its VP8 data kept byte
    // for byte, plus the IPTC AI source type: the supplied originals carry content credentials recording
    // AI generation (provenance kept privately). No visible label or caption (owner rule, 2026-12-15); the
    // alts describe only what each view shows (productImageCaptions.ts). The views show furniture, a wall
    // screen, lamps and plants that the price does not include, and no view shows the pantry, so the
    // gallery carries one note of what is included (productGalleryNotes, as the copy asks). The views are
    // 16:9 and 2:1, so the gallery shows every view whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front-corner.webp",
      "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front.webp",
      "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-aerial.webp",
      "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE FLOWER SHOP, 10 × 10 ft (owner's page copy and images, 2026-12-24). A prefabricated flower shop
     * with a toughened glass front and entrance, a fixed front canopy, a tiled wet
     * floor with drainage, a stainless steel conditioning sink, a bucket-filling tap, a chiller bay and a
     * bouquet and garland workstation. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed
     * false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The copy's standard package price, with
     * its GST breakdown, is page content only (quoteOnlyPackagePrices.ts); no price is stored here. The copy's
     * "Order and Delivery Process" (an enquiry, then a quotation confirming the price, transport and delivery
     * schedule) is a quotation route, not an online sale.
     * The text is the owner's copy, word for word, with the owner's corrections of 2026-12-24 matching the
     * four views: a fixed front canopy, and no rolling shutter or outdoor display shelf in the standard package
     * (both optional, quoted separately, on the page's "Not Included in the Price" list).
     * Specification labels are in Title Case like every other
     * page, and the copy's "External dimensions" row comes first, so the page's "Size:" line reads 10 × 10 ft
     * (ProductDetailServer sizeSpec). The four views are the copy's "Image File Names and Alt Text", in its
     * order and under its file names. Filed under Portable Cabins and moved to Shops in the portable cabin
     * range (portableCabinRange.ts). Appended last, so every existing product keeps its position.
     */
    id: "84",
    sku: "POC-PFS-1010",
    name: "Portable Flower Shop – 10 × 10 ft",
    slug: "portable-flower-shop",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's "Product Overview", word for word: the page's introduction beside the gallery.
    description:
      "Start your flower business with a compact, attractive and fully functional Portable Flower Shop designed specifically for florists, bouquet makers, garland sellers and cut-flower businesses.\n\n" +
      "Our 10 × 10 ft prefabricated flower shop provides 100 sq. ft. of commercial space, combining a modern glass frontage with dedicated flower display areas, a bouquet preparation workstation and provisions for floral refrigeration.\n\n" +
      "The insulated structure features a washable, anti-skid tiled floor with integrated drainage, a stainless steel conditioning sink, a bucket-filling tap and a dedicated chiller bay.\n\n" +
      "Designed for installation near temples, hospitals, wedding halls, markets, residential developments and commercial streets, the unit provides a professional and relocatable alternative to temporary roadside stalls.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 10 × 10 ft portable flower shop with a toughened glass front, fixed front canopy, tiled wet floor with drainage, stainless steel conditioning sink and chiller bay. Supplied on enquiry.",
    // The owner's "Technical Specification Table", row for row and word for word (labels in Title Case), with the
    // owner's 2026-12-24 corrections: "Front Canopy" for the awning row, and no shutter or outdoor display row. The
    // page's "Size:" line shows the first row whose label names dimensions (ProductDetailServer sizeSpec). No price.
    specifications: [
      { label: "External Dimensions", value: "10 × 10 ft" },
      { label: "Floor Area", value: "100 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Frame", value: "Mild steel, painted" },
      { label: "Wall Insulation", value: "50 mm sandwich panel" },
      { label: "Roof Insulation", value: "50 mm sandwich panel" },
      { label: "Glass Frontage", value: "10 mm toughened glass" },
      { label: "Entrance Door", value: "Glass door with closer" },
      { label: "Front Canopy", value: "Fixed front canopy" },
      { label: "Floor Base", value: "18 mm cement board" },
      { label: "Flooring", value: "Anti-skid ceramic tile" },
      { label: "Drainage", value: "Sloped wet floor with strained floor trap" },
      { label: "Washing Station", value: "SS conditioning sink and bucket tap" },
      { label: "Chiller Provision", value: "4 ft bay, 16 A socket and condensate drain" },
      { label: "Work Bench", value: "4 ft laminate-finished bench" },
      { label: "Display Shelving", value: "Three-tier wall shelves" },
      { label: "Electrical Sockets", value: "Six power points" },
      { label: "Lighting", value: "LED panels and daylight-tone lamps" },
      { label: "Electrical Protection", value: "DB with earth leakage protection" },
      { label: "AC Provision", value: "One 1-ton split AC" },
      { label: "Ventilation", value: "Two louvres and exhaust fan point" },
      { label: "Approximate Weight", value: "1.6 tonnes" },
      { label: "Foundation", value: "Concrete support pads or level plinth" },
      { label: "Transportation", value: "Single light truck with suitable deck size" },
    ],
    // The owner's "Key Features", word for word and in order (the canopy line corrected, owner 2026-12-24).
    features: [
      "Compact 10 × 10 ft commercial structure.",
      "Modern toughened glass frontage.",
      "Decorative wooden exterior cladding.",
      "Insulated walls and roofing.",
      "Dedicated flower display shelving.",
      "Fixed front canopy.",
      "Anti-skid tiled flooring with drainage.",
      "Stainless steel flower conditioning sink.",
      "Dedicated floral chiller bay.",
      "Bouquet and garland preparation workstation.",
      "Daylight-tone display lighting.",
      "Billing and POS provision.",
      "Air-conditioning and ventilation provisions.",
      "Relocatable prefabricated construction.",
    ],
    // The owner's four views (2026-12-24), in the copy's order and under its file names: the perspective (front
    // three-quarter) view first (the card and share image), then the front, the back and the top. Each served
    // file is the owner's dropped picture with its VP8 data kept byte for byte, plus the IPTC AI source type: the
    // supplied originals carry content credentials recording AI generation (provenance kept privately). No
    // visible label or caption (owner rule, 2026-12-15); the alts are the copy's own (productImageCaptions.ts).
    // The views show flowers, buckets, signage lettering and a computer that the standard package does not
    // include, so the gallery carries one note of what is included (productGalleryNotes). The views are 16:9,
    // so the gallery shows them whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-flower-shop/portable-flower-shop-10x10.webp",
      "/images/products/portable-flower-shop/portable-flower-shop-front-view.webp",
      "/images/products/portable-flower-shop/portable-flower-shop-back-view.webp",
      "/images/products/portable-flower-shop/portable-flower-shop-top-view.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE RESTAURANT CABIN (owner's page copy and images, 2026-12-24). A 40 × 12 ft (480 sq ft)
     * restaurant with a dining room for 24 at six tables, a dedicated 12 × 12 ft kitchen with a stainless
     * steel exhaust hood, a service pass and a customer hand-wash station. ENQUIRY-ONLY: productCommerce.ts
     * has kind "custom" and priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item);
     * the copy ends in "Request a Quote", transport is quoted for the delivery PIN code, and freight for
     * 40 ft and 12 ft-wide units is not yet confirmed. The owner's copy shows ONE GST-inclusive ex-works
     * price as page content only (quoteOnlyPackagePrices.ts); no price is stored here.
     * THE COPY AS WRITTEN (owner, 2026-12-24: "Copy + one note"). The dining view shows more tables than
     * the standard six, no kitchen, and two wall-mounted split AC units; the outside views show sign
     * lettering. The copy, the layout and the specification table stay word for word; the alts name only
     * what each view shows, and one gallery note states what the standard package includes
     * (productGalleryNotes). Filed under Portable Cabins and moved to Shops in the portable cabin range
     * (portableCabinRange.ts), beside the Container Cafe and Restaurant (id 47) and the Bakery Outlet
     * (id 72). Id 77 is taken by the Container Coffee Shop on its own branch, so this is id 78. Appended
     * last, so every existing product keeps its position.
     */
    id: "78",
    sku: "POC-PRC-4012",
    name: "Portable Restaurant Cabin – 40 × 12 ft",
    slug: "portable-restaurant-cabin",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, word for word: the page's introduction beside the gallery.
    description:
      "Establish your restaurant with our premium 40 × 12 ft Portable Restaurant Cabin, designed with a dedicated kitchen, modern dining area and comfortable seating for up to 24 customers.\n\n" +
      "Manufactured with a durable mild steel structure, insulated walls, panoramic glass windows and attractive exterior finishes, this prefabricated restaurant provides a practical alternative to conventional construction.\n\n" +
      "The 480 sq. ft. restaurant cabin features a dedicated cooking and food preparation area, stainless steel exhaust hood, service counter, hand-wash station and customer dining area. It is suitable for commercial properties, highway restaurants, resorts, industrial facilities and independent food businesses.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 40 × 12 ft portable restaurant cabin with a dedicated 12 × 12 ft kitchen, seating for 24 customers and panoramic glass windows. Supplied on enquiry.",
    // The owner's "Technical Specifications" table, row for row and word for word (labels in the site's
    // title case). No price. "External Dimensions" comes first: the page's "Size:" line shows the first row
    // whose label names dimensions, starts with size or names a floor area (ProductDetailServer sizeSpec).
    specifications: [
      { label: "External Dimensions", value: "40 × 12 ft" },
      { label: "Total Floor Area", value: "480 sq. ft." },
      { label: "Internal Clear Height", value: "9 ft" },
      { label: "Structural Framework", value: "Mild steel, primed and painted" },
      { label: "Proposed MS Columns", value: "50 × 50 mm, subject to structural design" },
      { label: "Proposed Roof Members", value: "75 × 40 mm, subject to structural design" },
      { label: "Wall Insulation", value: "50 mm insulated sandwich panels" },
      { label: "Exterior Cladding", value: "Pre-painted corrugated steel sheets" },
      { label: "Entrance Cladding", value: "Decorative wood-finish panels" },
      { label: "Kitchen Wall Lining", value: "Stainless steel lining up to 4 ft, washable finish above" },
      { label: "Roofing", value: "Profiled metal sheets with insulated ceiling" },
      { label: "Glass Windows", value: "10 mm toughened glass in powder-coated aluminium frames" },
      { label: "Main Entrance", value: "Double glass entrance doors" },
      { label: "Kitchen Service Door", value: "Separate rear service door provision" },
      { label: "Entrance Canopy", value: "450 mm projection" },
      { label: "Floor Base", value: "18 mm cement board on steel joists" },
      { label: "Dining Flooring", value: "Anti-skid vinyl" },
      { label: "Kitchen Flooring", value: "Anti-skid ceramic tiles with floor trap" },
      { label: "Service Pass", value: "4 ft counter with shelf" },
      { label: "Kitchen Exhaust", value: "8 ft stainless steel exhaust hood with duct provision" },
      { label: "Electrical Wiring", value: "Concealed wiring" },
      { label: "Power Points", value: "14 Nos., including four 16 A sockets" },
      { label: "Distribution Board", value: "Proposed 63 A DB, subject to load assessment" },
      { label: "Lighting", value: "LED panels and decorative lighting points" },
      { label: "Air Conditioning", value: "Provision for two 1.5-ton split AC units" },
      { label: "Plumbing", value: "Water inlet and drainage provisions" },
      { label: "Grease Trap", value: "Kitchen drainage grease trap chamber" },
      { label: "Fire Safety", value: "Two extinguisher mounting provisions" },
      { label: "Approximate Weight", value: "6.5 tonnes, subject to final design" },
      { label: "Transportation", value: "Suitable trailer, subject to route and load confirmation" },
      { label: "Foundation", value: "Concrete plinth or approved concrete support pads" },
    ],
    // The owner's "Key Features", in order and word for word.
    features: [
      "480 sq. ft. of floor area",
      "Heavy-duty mild steel framework",
      "Premium corrugated steel exterior",
      "Decorative wooden entrance cladding",
      "Insulated walls and roofing",
      "Large panoramic toughened glass windows",
      "Double glass entrance doors",
      "Entrance canopy",
      "Customer seating for up to 24 people",
      "Dedicated 12 × 12 ft kitchen",
      "Stainless steel exhaust hood",
      "Food preparation counters",
      "Customer hand-wash station",
      "Electrical and plumbing provisions",
      "Air-conditioning provisions",
      "Customisable interior and exterior finishes",
    ],
    // The owner's four views (2026-12-24), in the order the owner chose ("2, 1, 3, 4"): the front
    // three-quarter view, the front straight on, the dining interior and the rear wall. Each served file is
    // the owner's dropped picture, byte for byte; no supplied original carries content credentials, so no
    // source metadata is added. No visible label or caption (owner rule, 2026-12-15); the alts describe
    // only what each view shows (productImageCaptions.ts), and the one gallery note says what the standard
    // package includes. The views are 16:9 and about 3:1, so the gallery shows every view whole
    // ("contain", productGalleryFit).
    images: [
      "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front-corner.webp",
      "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front.webp",
      "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-interior.webp",
      "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-rear.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE CLOUD KITCHEN, 20 × 10 ft (owner's page copy and images, 2026-12-24). A 200 sq ft commercial
     * kitchen for delivery-only food operations: a 10 ft cooking line under an 8 ft stainless steel exhaust
     * hood, a preparation counter, pot-wash and hand-wash sinks, a cold-storage bay, a packing counter and a
     * lockable rider dispatch hatch. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed
     * false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The copy's ONE GST-inclusive ex-works
     * price is page content only (quoteOnlyPackagePrices.ts); no price is stored here. The copy's ordering
     * process (a quotation with the transportation charges, then drawing approval and an advance payment) and
     * its "Request a Quote" are a quotation route, not an online sale.
     * The text is the owner's copy, word for word. The four views (the front three-quarter view, the front,
     * the roof from above and the back) show what it describes: the corrugated exterior, the insulated steel
     * door with its vision panel and closer, the lift-up dispatch hatch with its external shelf, the sliding
     * window and the roof exhaust duct. Labels are in Title Case like every other page, and the copy's
     * "External size" row is labelled "External Dimensions", so the page's "Size:" line reads 20 × 10 ft
     * (ProductDetailServer sizeSpec). Filed under Portable Cabins and moved to Shops in the portable cabin
     * range (portableCabinRange.ts), beside the other food-business cabins. Appended last, so every existing
     * product keeps its position.
     */
    id: "79",
    sku: "POC-PCK-2010",
    name: "Portable Cloud Kitchen – 20 × 10 ft",
    slug: "portable-cloud-kitchen",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, word for word: the page's introduction beside the gallery.
    description:
      "Establish your food delivery business with our fully fitted 20 × 10 ft Portable Cloud Kitchen, designed for commercial food preparation, takeaway services and delivery-only restaurant operations.\n\n" +
      "Manufactured with a durable mild steel structure, insulated walls, stainless steel kitchen lining and dedicated cooking facilities, this 200 sq. ft. portable kitchen provides a practical alternative to conventional commercial kitchen construction.\n\n" +
      "The cabin features a dedicated cooking line, stainless steel exhaust hood with extraction fan, preparation counter, washing facilities, cold-storage provision and a separate food dispatch hatch for delivery partners.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft portable cloud kitchen with a 10 ft cooking line, stainless steel exhaust hood, preparation and washing areas and a rider dispatch hatch. Supplied on enquiry.",
    // The owner's technical specifications, row for row and word for word. "External Dimensions" is the
    // copy's "External size": the page's "Size:" line shows the first row whose label names dimensions,
    // starts with size or names a floor area (ProductDetailServer sizeSpec). No price.
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Framework", value: "Mild steel, primed and painted" },
      { label: "Proposed MS Columns", value: "50 × 50 mm, subject to structural design" },
      { label: "Proposed Roof Members", value: "75 × 40 mm, subject to structural design" },
      { label: "Wall Insulation", value: "50 mm insulated sandwich panels" },
      { label: "External Finish", value: "Pre-painted corrugated steel" },
      { label: "Internal Lining", value: "Stainless steel and washable laminate" },
      { label: "Cooking Wall", value: "Full-height stainless steel lining" },
      { label: "Other Internal Walls", value: "Stainless steel lining up to 4 ft" },
      { label: "Roof", value: "Insulated metal roofing system" },
      { label: "Floor Base", value: "18 mm cement board on steel joists" },
      { label: "Flooring Finish", value: "Anti-skid ceramic tiles" },
      { label: "Floor Drainage", value: "Two floor traps with grease trap chamber" },
      { label: "Entry Door", value: "Insulated steel door with vision panel and closer" },
      { label: "Window", value: "Aluminium sliding window with mesh" },
      { label: "Ventilation", value: "Louvre ventilators and fresh-air provision" },
      { label: "Exhaust Hood", value: "8 ft stainless steel hood" },
      { label: "Exhaust Duct", value: "Proposed 12-inch roof duct with extraction fan, subject to ventilation design" },
      { label: "Cooking Platform", value: "10 ft commercial cooking line" },
      { label: "Preparation Counter", value: "8 ft stainless steel counter with under-shelf" },
      { label: "Packing Counter", value: "4 ft with order shelf" },
      { label: "Electrical Wiring", value: "Concealed wiring in conduit" },
      { label: "Power Points", value: "10 Nos., including six 16 A sockets" },
      { label: "Distribution Board", value: "Proposed 63 A DB with MCB and earth leakage protection, subject to load assessment" },
      { label: "Lighting", value: "LED batten lights" },
      { label: "Plumbing", value: "CPVC water lines and UPVC drainage" },
      { label: "Gas Provision", value: "Wall sleeve and external cylinder cage" },
      { label: "Fire Safety Provisions", value: "Extinguisher bracket and fire blanket hook" },
      { label: "Approximate Weight", value: "3.2 tonnes, subject to final configuration" },
      { label: "Transportation", value: "Suitable flatbed truck" },
      { label: "Foundation", value: "Level concrete plinth or approved support pads" },
    ],
    // The owner's key features, word for word and in order.
    features: [
      "200 sq. ft. commercial kitchen area",
      "Heavy-duty mild steel framework",
      "Premium corrugated steel exterior",
      "Insulated walls and roofing",
      "Stainless steel internal kitchen lining",
      "Dedicated 10 ft cooking platform",
      "8 ft stainless steel exhaust hood",
      "Commercial extraction fan and roof duct",
      "Stainless steel food preparation counter",
      "Separate pot-wash and hand-wash facilities",
      "Food packing and dispatch counter",
      "Lockable delivery rider hatch",
      "External gas cylinder cage provision",
      "Cold-storage equipment provision",
      "Electrical and plumbing fittings",
      "Anti-skid kitchen flooring",
      "Grease trap and floor drainage",
    ],
    // The owner's four views (2026-12-24): the front three-quarter view first (the card and share image),
    // then the front straight on, the roof from above and the back. Each served file is the owner's dropped
    // picture with its VP8 data kept byte for byte, plus the IPTC AI source type: the supplied originals carry
    // content credentials recording AI generation (provenance kept privately). No visible label or caption
    // (owner rule, 2026-12-15); the alts describe only what each view shows (productImageCaptions.ts). The
    // views show signage lettering, utensils, equipment and food packaging that the standard package does not
    // include, so the gallery carries one note of what is included (productGalleryNotes). The views are 16:9
    // and 2:1, so the gallery shows every view whole ("contain", productGalleryFit).
    images: [
      "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front-corner.webp",
      "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front.webp",
      "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-aerial.webp",
      "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * CONTAINER COFFEE SHOP, 20 × 10 ft (owner's page copy and images, 2026-12-24). A 200 sq ft coffee outlet
     * with a service counter, an espresso preparation bench, a takeaway serving hatch under a protective
     * canopy and seating for up to eight customers. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and
     * priceConfirmed false (no Add to Cart, no JSON-LD offer, no Merchant feed item). The copy's ONE
     * GST-inclusive ex-works price is page content only (quoteOnlyPackagePrices.ts); no price is stored here.
     * The copy's ordering process (a quotation with the transportation charges, then an advance payment) and
     * its "Request a Quote" are a quotation route, not an online sale.
     * The text is the owner's copy, word for word. The three views (the front three-quarter view, the front
     * and the back) show what it describes: the corrugated exterior, the wood-finish front cladding, the
     * serving hatch with its canopy and external shelf, the glass window and the full-height glass door.
     * Labels are in Title Case like every other page, and the copy's "External size" row is labelled
     * "External Dimensions", so the page's "Size:" line reads 20 × 10 ft (ProductDetailServer sizeSpec).
     * Filed under Portable Cabins and moved to Shops in the portable cabin range (portableCabinRange.ts),
     * beside the other shop cabins. Appended last, so every existing product keeps its position. A single
     * fixed model, separate from the custom builds of the Container Cafe and Restaurant page (id 47).
     */
    id: "77",
    sku: "POC-CCS-2010",
    name: "Container Coffee Shop – 20 × 10 ft",
    slug: "container-coffee-shop",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's introduction, word for word: the page's introduction beside the gallery.
    description:
      "Establish your own coffee outlet with our premium 20 × 10 ft Container Coffee Shop, designed for quick installation, takeaway service and comfortable customer seating.\n\n" +
      "Manufactured with a durable mild steel framework, insulated walls, attractive exterior cladding and modern interiors, this portable coffee shop provides a practical solution for independent businesses, coffee brands, commercial properties and high-footfall locations.\n\n" +
      "The cabin includes a dedicated service counter, espresso preparation bench, takeaway serving hatch, plumbing provisions, electrical fittings and seating for up to eight customers, subject to the approved layout.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft container coffee shop with a service counter, espresso bench, takeaway serving hatch and seating for up to eight customers. Supplied on enquiry.",
    // The owner's technical specifications, row for row and word for word. "External Dimensions" is the
    // copy's "External size": the page's "Size:" line shows the first row whose label names dimensions,
    // starts with size or names a floor area (ProductDetailServer sizeSpec). No price.
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Floor Area", value: "200 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Framework", value: "Mild steel, primed and painted" },
      { label: "MS Columns", value: "50 × 50 mm, subject to structural design" },
      { label: "Roof Members", value: "75 × 40 mm, subject to structural design" },
      { label: "Wall Insulation", value: "50 mm insulated sandwich panels" },
      { label: "Exterior Finish", value: "Pre-painted steel with decorative cladding" },
      { label: "Roofing", value: "Profiled metal sheet with insulated ceiling" },
      { label: "Flooring", value: "18 mm cement board with anti-skid vinyl finish" },
      { label: "Window", value: "10 mm toughened glass with powder-coated frame" },
      { label: "Entrance", value: "Full-height glass door" },
      { label: "Serving Canopy", value: "Metal canopy above takeaway counter" },
      { label: "Electrical Wiring", value: "Concealed wiring" },
      { label: "Power Points", value: "8 Nos., including two 16 A sockets" },
      { label: "Lighting", value: "LED lighting and pendant light points" },
      { label: "Distribution Board", value: "MCB-protected electrical DB" },
      { label: "Plumbing", value: "CPVC water inlet and UPVC drainage" },
      { label: "Signage", value: "Customisable front signage band" },
      { label: "Approximate Weight", value: "3 tonnes, subject to final configuration" },
      { label: "Transportation", value: "Suitable flatbed truck, subject to route confirmation" },
      { label: "Foundation", value: "Level concrete plinth or approved support pads" },
    ],
    // The owner's key features, word for word and in order.
    features: [
      "200 sq. ft. of floor area",
      "Premium corrugated steel exterior",
      "Decorative wood-finish front cladding",
      "Insulated walls and ceiling",
      "Glass entrance door and window",
      "Dedicated coffee service counter",
      "Takeaway serving hatch with protective canopy",
      "Espresso preparation bench",
      "Two-basin wash sink",
      "Customer seating for up to eight people",
      "Electrical and plumbing provisions",
      "Air-conditioning provision",
      "Customisable exterior colour and signage",
    ],
    // The owner's three views (2026-12-24): the front three-quarter view first (the card and share image),
    // then the front straight on and the back. Each served file is the owner's dropped picture with its VP8
    // data kept byte for byte, plus the IPTC AI source type: the supplied originals carry content credentials
    // recording AI generation (provenance kept privately). No visible label or caption (owner rule,
    // 2026-12-15); the alts describe only what each view shows (productImageCaptions.ts). The views show an
    // espresso machine, a grinder, bar stools, planters and signage lettering that the standard package does
    // not include, so the gallery carries one note of what is included (productGalleryNotes). The views are
    // 3:2, so the gallery shows every view whole ("contain", productGalleryFit).
    images: [
      "/images/products/container-coffee-shop/container-coffee-shop-front-corner.webp",
      "/images/products/container-coffee-shop/container-coffee-shop-front.webp",
      "/images/products/container-coffee-shop/container-coffee-shop-back.webp",
    ],
    featured: false,
    inStock: true,
  },
  {
    /*
     * PORTABLE ICE CREAM PARLOUR, 20 × 10 ft (owner's page copy and images, 2026-12-24). A 200 sq ft
     * prefabricated ice cream parlour with a panoramic toughened glass frontage, a glass entrance door, an
     * illuminated signage fascia, an 8 ft freezer bay with dedicated refrigeration circuits, an 8 ft service
     * counter, a 4 ft topping station, soft-serve machine provisions, washing facilities and indoor customer
     * seating. ENQUIRY-ONLY: productCommerce.ts has kind "custom" and priceConfirmed false (no Add to Cart,
     * no JSON-LD offer, no Merchant feed item). The copy's standard package price is page content only
     * (quoteOnlyPackagePrices.ts); no price is stored here. The copy's "Order and Delivery Process" (an
     * enquiry, then layout and quotation approval) is a quotation route, not an online sale.
     * The text is the owner's copy, word for word. Labels are in Title Case like every other page, so the
     * copy's "External dimensions" row reads "External Dimensions" and the page's "Size:" line reads
     * 20 × 10 ft (ProductDetailServer sizeSpec). The four views (the perspective view, the front, the back
     * and the top) show the glass frontage and entrance, the signage fascia, the mint-green side and rear
     * walls and the profiled steel roof.
     * Filed under Portable Cabins and moved to Shops in the portable cabin range (portableCabinRange.ts).
     * Appended last, so every existing product keeps its position.
     */
    id: "86",
    sku: "POC-ICP-2010",
    name: "Portable Ice Cream Parlour – 20 × 10 ft",
    slug: "portable-ice-cream-parlour",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    // The owner's product overview, word for word: the page's introduction beside the gallery.
    description:
      "Establish a premium ice cream and frozen dessert business with our modern, factory-built Portable Ice Cream Parlour.\n\n" +
      "Designed specifically for ice cream brands, gelato businesses, dessert sellers and independent entrepreneurs, this 20 × 10 ft prefabricated unit provides 200 sq. ft. of commercial space with dedicated serving, refrigeration, preparation and customer seating areas.\n\n" +
      "The modern exterior features panoramic toughened glass frontage, decorative wooden cladding, a separate glass entrance door and an illuminated signage fascia for customised business branding.\n\n" +
      "Inside, the unit includes a dedicated freezer bay, a customer service counter, a topping station, soft-serve machine provisions, washing facilities and a comfortable customer seating area.\n\n" +
      "The insulated structure incorporates dedicated electrical circuits and air-conditioning provisions to support commercial refrigeration equipment and indoor customer comfort.\n\n" +
      "Its relocatable construction makes it suitable for commercial plots, resorts, parks, tourist destinations, petrol stations, highway plazas and residential developments.",
    // Shown on related-product tiles on other pages too, so it carries no price.
    shortDescription:
      "A 20 × 10 ft portable ice cream parlour with a toughened glass frontage, an 8 ft freezer bay, a topping station, soft-serve provisions and indoor seating. Supplied on enquiry.",
    // The owner's technical specifications, row for row and word for word. "External Dimensions" is the
    // copy's "External dimensions": the page's "Size:" line shows the first row whose label names
    // dimensions, starts with size or names a floor area (ProductDetailServer sizeSpec). No price.
    specifications: [
      { label: "External Dimensions", value: "20 × 10 ft" },
      { label: "Total Floor Area", value: "200 sq. ft." },
      { label: "Internal Clear Height", value: "8 ft 6 in" },
      { label: "Structural Frame", value: "Mild steel, primed and painted" },
      { label: "Wall Insulation", value: "50 mm sandwich panels" },
      { label: "Roofing", value: "50 mm insulated roofing panels with a charcoal-grey pre-painted profiled steel outer sheet" },
      { label: "Glass Frontage", value: "10 mm toughened glass" },
      { label: "Entrance", value: "Glass door with closer" },
      { label: "Security", value: "Lockable rolling shutter" },
      { label: "Signage Fascia", value: "2 ft illuminated ACP fascia" },
      { label: "Freezer Bay", value: "8 ft with condensate channel" },
      { label: "Refrigeration Circuits", value: "Four 16 A sockets with separate breakers" },
      { label: "Main Counter", value: "8 ft laminate-finished counter" },
      { label: "Topping Station", value: "4 ft with six-bin provision" },
      { label: "Soft-Serve Point", value: "Dedicated 20 A socket, water inlet and drain" },
      { label: "Dip-Well Sink", value: "One with running-water tap" },
      { label: "Washing Sink", value: "Two-basin SS sink with drain-board" },
      { label: "Hand-Wash Basin", value: "One separate basin" },
      { label: "Seating Package", value: "Two tables and four chairs, subject to final layout" },
      { label: "Flooring", value: "Anti-skid ceramic tiles" },
      { label: "Wet-Area Lining", value: "Stainless steel up to 4 ft" },
      { label: "Floor Drainage", value: "Floor trap and condensate channel" },
      { label: "Electrical Power Points", value: "12" },
      { label: "Distribution Board", value: "Proposed 63 A DB with protective breakers" },
      { label: "Lighting", value: "LED panels and display lights" },
      { label: "AC Provision", value: "Two 1.5-ton split AC units" },
      { label: "Ventilation", value: "Two louvres, extract grille and exhaust fan point" },
      { label: "Fire Safety Provision", value: "Fire extinguisher mounting bracket" },
      { label: "Approximate Weight", value: "3.2 tonnes" },
      { label: "Foundation", value: "Concrete support pads or level plinth" },
      { label: "Transportation", value: "Suitable flatbed truck, subject to route requirements" },
    ],
    // The owner's key features, word for word and in order.
    features: [
      "Spacious 20 × 10 ft prefabricated structure.",
      "200 sq. ft. commercial floor area.",
      "Modern mint-green and ivory exterior.",
      "Charcoal-grey structural framework.",
      "Decorative wooden cladding.",
      "Panoramic toughened glass frontage.",
      "Illuminated signage fascia.",
      "Dedicated 8 ft freezer bay.",
      "Customer service and billing counter.",
      "Ice cream topping station.",
      "Dedicated soft-serve machine provision.",
      "Dip-well sink and washing facilities.",
      "Separate customer hand-wash basin.",
      "Dedicated refrigeration circuits.",
      "Provision for two split air-conditioning units.",
      "Anti-skid tiled flooring with drainage.",
      "Indoor customer seating.",
      "Relocatable construction.",
    ],
    // The owner's four views (2026-12-24), in the order of the copy's image table: the perspective view first
    // (the card and share image), then the front, the back and the top. Each served file is the owner's
    // dropped picture with its VP8 data kept byte for byte, under the copy's own file name, plus the IPTC AI
    // source type: the supplied originals carry content credentials recording AI generation (provenance kept
    // privately). No visible badge, label or overlay: the owner's final image display policy for this page
    // (25 Dec 2026), which supersedes every earlier request for visible Concept view badges, keeps the four
    // views clean and keeps their internal AI classification and provenance. The alts are the copy's own alt
    // texts (productImageCaptions.ts). The views show a display freezer, a billing terminal, a machine on the counter
    // and signage lettering that the standard package does not include, so the gallery carries one note of
    // what is included (productGalleryNotes). The views are 16:9, so the gallery shows each one whole
    // ("contain", productGalleryFit).
    images: [
      "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-20x10.webp",
      "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-front-view.webp",
      "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-back-view.webp",
      "/images/products/portable-ice-cream-parlour/portable-ice-cream-parlour-top-view.webp",
    ],
    featured: false,
    inStock: true,
  },
];

/**
 * `productCount` is DERIVED here, never hand-maintained.
 *
 * It used to be typed by hand in each category literal and had drifted on six of them at once
 * (portable-cabins 9 vs 10, site-office 8 vs 5, prefab-homes 7 vs 2, toilet 4 vs 1, security
 * 5 vs 2, cargo 5 vs 14) — the homepage was advertising counts the catalogue did not have.
 * Computing it from the single source of truth means adding, moving or removing a product can
 * never leave a stale number behind. The literals above are now only a starting value.
 */
for (const c of categories) {
  c.productCount = products.filter((p) => p.categorySlug === c.slug).length;
}

export const getProductsByCategory = (categorySlug: string): Product[] => {
  return products.filter((p) => p.categorySlug === categorySlug);
};

export const getFeaturedProducts = (): Product[] => {
  return products.filter((p) => p.featured);
};

/**
 * A STANDARD SIZE VARIANT, shaped as a `Product`.
 *
 * Size variants (src/data/productFamilies.ts) are not rows in the `products` array — that
 * would put every size into the marketplace grid, the category counts and the related-
 * product rails as if it were a separate product, which is precisely the duplication the
 * family system exists to prevent. They are instead SYNTHESISED from their family's parent
 * product, so a variant always inherits the family's real gallery, features and spec rows.
 *
 * Returns undefined for anything that is not a published variant of a published family.
 */
const buildVariantProduct = (id: string): Product | undefined => {
  const hit = getVariantById(id);
  if (!hit) return undefined;
  const parent = products.find((p) => p.id === hit.family.parentProductId);
  if (!parent) return undefined;
  return variantAsProduct(hit, parent);
};

/**
 * Resolve a product id.
 *
 * Falls back to the size-variant synthesiser so that a variant id coming out of the cart,
 * the guest-cart localStorage line or the Razorpay order route resolves to a real product
 * with the right name, SKU, image and nested canonical URL. Purely additive: an id that
 * already matched a catalogue row behaves exactly as before.
 */
export const getProductById = (id: string): Product | undefined => {
  return products.find((p) => p.id === id) ?? buildVariantProduct(id);
};

/** The `Product` view of a published size variant, or undefined. Used by the variant route. */
export const getVariantProduct = (variantId: string): Product | undefined => buildVariantProduct(variantId);

export const getProductSlug = (product: Product): string => {
  // An explicit `slug` override always wins — it is the product's single canonical URL.
  if (product.slug) return product.slug;
  const slug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const hasDuplicate = products.filter(p => p.name === product.name).length > 1;
  return hasDuplicate ? `${slug}-${product.id}` : slug;
};

export const getProductDetailPath = (product: Product): string => {
  // Clean URL (no `.html`) — this is the single canonical product URL form used by
  // internal links, the sitemap and JSON-LD, matching the `rel=canonical` tag.
  // Legacy `.html` URLs 301-redirect here (see next.config.ts redirects).
  // A product child (parentSlug set) canonically nests under its parent; the flat
  // slug URL redirects there (app/(site)/products/[slug]/page.tsx).
  if (product.parentSlug) return `/products/${product.parentSlug}/${getProductSlug(product)}`;
  return `/products/${getProductSlug(product)}`;
};

export const getProductBySlug = (slug: string): Product | undefined => {
  const normalizedSlug = slug.replace(/\.html$/i, "");
  const legacySlugMap: Record<string, string> = {
    "shipping-container": "14",
    "shipping-container-for-sale": "14",
    "cargo-storage-container-shipping-container": "12",
    "cargo-container-for-sale": "17",
  };

  return products.find((p) => getProductSlug(p) === normalizedSlug || p.id === legacySlugMap[normalizedSlug]);
};
