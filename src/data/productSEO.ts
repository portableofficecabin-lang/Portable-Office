import { DELIVERY_WORKING_DAYS } from "@/data/shippingZones";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";

/** Door-to-door window (dispatch + zone transit), the same 8–20 the Delivery chip shows. Was a hand-typed 7–21. */
const DOOR_TO_DOOR = `${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} working days`;

/** The Portable Courtyard House's display-only base price (id 60, enquiry-only), for its meta description below. */
const COURTYARD_HOUSE_PRICE = quoteOnlyPackagePrice("POC-PCH-2x3012", false);

/** The Prefab Laundry Room Cabin's display-only base price (id 62, enquiry-only), for its meta description below. */
const LAUNDRY_ROOM_PRICE = quoteOnlyPackagePrice("POC-PLR-2010", false);

/** The Weighbridge Operator Cabin's display-only base price (id 63, enquiry-only), for its meta description below. */
const WEIGHBRIDGE_CABIN_PRICE = quoteOnlyPackagePrice("POC-WOC-1008", false);

/** The Prefabricated Classroom's display-only base price (id 73, enquiry-only), for its meta description below. */
const CLASSROOM_PRICE = quoteOnlyPackagePrice("POC-PCR-3020", false);

/** The Portable Bakery Outlet Cabin's display-only base price (id 72, enquiry-only), for its meta description below. */
const BAKERY_OUTLET_PRICE = quoteOnlyPackagePrice("POC-BKO-2010", false);

/** The Portable School Library's display-only base price (id 75, enquiry-only), for its meta description below. */
const SCHOOL_LIBRARY_PRICE = quoteOnlyPackagePrice("POC-PSL-3012", false);

/** The Portable Mobile Repair Shop Cabin's display-only base price (id 71, enquiry-only), for its meta description below. */
const MOBILE_REPAIR_SHOP_PRICE = quoteOnlyPackagePrice("POC-MRS-1010", false);

/** The Portable Flower Shop's display-only standard package price (id 84, enquiry-only), for its meta description below. */
const FLOWER_SHOP_PRICE = quoteOnlyPackagePrice("POC-PFS-1010", false);

/** The Portable Computer Lab's display-only base price (id 74, enquiry-only), for its meta description below. */
const COMPUTER_LAB_PRICE = quoteOnlyPackagePrice("POC-PCL-4012", false);

/** The Portable Maintenance Workshop's display-only base price (id 69, enquiry-only), for its meta description below. */
const MAINTENANCE_WORKSHOP_PRICE = quoteOnlyPackagePrice("POC-PMW-4012", false);

/** The Portable Ticket Counter Cabin's display-only base price (id 70, enquiry-only), for its meta description below. */
const TICKET_COUNTER_PRICE = quoteOnlyPackagePrice("POC-TCC-1008", false);

/** The Portable First Aid Room Cabin's display-only base price (id 67, enquiry-only), for its meta description below. */
const FIRST_AID_ROOM_PRICE = quoteOnlyPackagePrice("POC-FAR-2010", false);

/** The Portable Salon Cabin's display-only base price (id 66, enquiry-only), for its meta description below. */
const SALON_CABIN_PRICE = quoteOnlyPackagePrice("POC-SLN-2010", false);

/** The Portable Ice Cream Parlour's display-only standard package price (id 86, enquiry-only), for its meta description below. */
const ICE_CREAM_PARLOUR_PRICE = quoteOnlyPackagePrice("POC-ICP-2010", false);

/** The Portable Retail Showroom's display-only base price (id 65, enquiry-only), for its meta description below. */
const RETAIL_SHOWROOM_PRICE = quoteOnlyPackagePrice("POC-PRS-3012", false);

/*
 * The CCTV Monitoring Room (68) and Resort Reception (61) cabins are sold online since the 20 × 10 ft Merchant
 * batch (2026-12-23), and the Electrical Control Room (64) since the owner's brief of 2026-12-24, so their
 * display-only price constants are gone: a purchasable page's meta description is built from the commerce record (productPageMeta.ts: price, delivery window and the buy-online line), and the
 * `description` below is the Product JSON-LD description, which carries no price of its own (the Offer does).
 */

/** The Portable Glass Office Cabin's display-only ex-works price (id 76, enquiry-only), for its meta description below. */
const GLASS_OFFICE_CABIN_PRICE = quoteOnlyPackagePrice("POC-PGO-4010", false);

/** The Portable Restaurant Cabin's display-only ex-works price (id 78, enquiry-only), for its meta description below. */
const RESTAURANT_CABIN_PRICE = quoteOnlyPackagePrice("POC-PRC-4012", false);

/** The Portable Cloud Kitchen's display-only ex-works price (id 79, enquiry-only), for its meta description below. */
const PORTABLE_CLOUD_KITCHEN_PRICE = quoteOnlyPackagePrice("POC-PCK-2010", false);

/** The Container Coffee Shop's display-only ex-works price (id 77, enquiry-only), for its meta description below. */
const CONTAINER_COFFEE_SHOP_PRICE = quoteOnlyPackagePrice("POC-CCS-2010", false);

// Unique, professionally written meta data for each product page
// Aligned with Google SEO guidelines: titles < 60 chars, descriptions < 160 chars

interface ProductSEOData {
  title: string;
  description: string;
  keywords: string;
  /** Optional H1 override. When omitted, the H1 is derived from `title` (brand
   *  suffix stripped). Set it to decouple a short on-page H1 from a longer,
   *  keyword-rich <title>. */
  h1?: string;
}

const productSEOMap: Record<string, ProductSEOData> = {
  /* Individual House Construction (id 45) — a civil-construction SERVICE. The generic fallback
   * described it as a "quality portable structure", which is wrong in kind: nothing is delivered,
   * it is cast on the customer's plot. No rate is stated because the owner prices per sq ft after
   * a site visit and has not supplied the band.
   *
   * RETARGETED 2026-09-07 to COST AND SPECIFICATION intent — see the note on id "45" in
   * productCommerce.ts. `title` must stay byte-identical to that record's feedTitle, which is
   * what actually renders (buildProductPageMetadata prefers feedTitle); this entry is the
   * fallback and the documentation. The contractor keywords that used to sit in `keywords` below
   * were pulled out: they belong to the two /home-construction/ contractor pages, and repeating
   * them here is what put four pages in one auction. Nothing in `keywords` is published any more
   * (buildPageMetadata stopped emitting meta keywords on 2026-09-07) — it is kept as the working
   * record of what this page is meant to rank for. */
  "45": {
    title: "Individual House Construction Cost & Specification | Portable Office Cabin",
    description: "What individual house construction includes and what sets the cost per sq ft: RCC frame, masonry, finishes, G+1 to G+5, and the specification you are quoted on.",
    keywords: "individual house construction cost, house construction cost per sq ft, house construction specification, what is included in house construction, G+1 house construction cost, G+2 house construction cost, 40x30 house construction cost, RCC house construction specification, house construction materials list",
  },
  // Executive Portable Cabin 20ft
  "1": {
    title: "Executive Portable Cabin 20ft | Portable Office Cabin",
    description: "20ft executive portable cabin with 50mm PUF insulation, complete wiring & AC provision. Ideal for site offices. Delivery across India. Call or WhatsApp us.",
    keywords: "executive portable cabin, 20ft portable cabin, portable site office, PUF insulated cabin, portable cabin price India, prefab office cabin, portable cabin manufacturer",
  },
  // Standard Site Office Container
  "2": {
    title: "Standard Site Office Container | Portable Office Cabin",
    description: "Heavy-duty 20ft site office container with Corten steel frame & Rockwool insulation. Built for tough construction sites. Stackable, secure & ready to deliver.",
    keywords: "site office container, 20ft container office, Corten steel container, construction site office, shipping container office India, portable office container price",
  },
  // Modern Container Office — INTENT: Premium/designer 40ft variant with glass facade
  "3": {
    title: "Modern Container Office 40ft | Portable Office Cabin",
    description: "Designer 40ft modern container office with full glass facade, acoustic panels & split AC. Premium corporate workspace for startups. Turnkey install in India.",
    keywords: "modern container office design, 40ft glass container office, designer container office India, premium container workspace, acoustic container office, corporate container office",
  },
  // Family Prefab Home 2BHK
  "4": {
    title: "2BHK Prefab Home | Portable Office Cabin",
    description: "Complete 2BHK prefab home with modular kitchen, bathroom & material-based warranty. Ideal for farmhouses & resorts. Call or WhatsApp us today!",
    keywords: "2BHK prefab home, prefab house India, prefabricated home price, modular home 2BHK, quick build home, farmhouse prefab, prefab home manufacturer India",
  },
  // Portable Toilet Block - 4 Unit
  "5": {
    title: "4-Unit Portable Toilet Block | Portable Office Cabin",
    description: "4-unit MS portable toilet block with ceramic fittings, exhaust fans & 500L water tank. Hygienic sanitation for construction sites & events. Call us today.",
    keywords: "portable toilet block, 4 unit portable toilet, MS toilet cabin, construction site toilet, mobile toilet India, portable sanitation unit, toilet cabin price",
  },
  // Guard Security Cabin
  "6": {
    title: "Guard Security Cabin – 360° View | Portable Office Cabin",
    description: "Compact security guard cabin with 4-side glass windows, built-in desk & weatherproof design. Ideal for factories & apartments. Fast delivery pan-India.",
    keywords: "security guard cabin, guard booth India, security cabin price, portable guard cabin, factory security cabin, 360 degree security cabin, guard booth manufacturer",
  },
  // Portable Cabin 40ft Bunkhouse
  "7": {
    title: "40ft Portable Bunkhouse – 12 Person | Portable Office Cabin",
    description: "40ft portable bunkhouse for 8–12 workers with attached bathroom, pantry & split AC. Meets welfare standards. Ideal for remote sites. Call us today!",
    keywords: "portable bunkhouse, 40ft bunkhouse, worker accommodation cabin, labour camp cabin, site accommodation India, portable bunkhouse price, prefab bunkhouse",
  },
  // Luxury Prefab Villa G+1 Floors
  "8": {
    title: "Luxury Prefab Villa 3BHK G+1 | Portable Office Cabin",
    description: "Premium 3BHK prefab villa with 1500 sq ft, real wood interiors & smart home wiring — far less time on site than conventional construction.",
    keywords: "luxury prefab villa, 3BHK prefab home, prefab villa India, G+1 prefab house, premium modular home, farmhouse villa prefab, prefab villa price India",
  },
  // Container Office — INTENT: Buy single standard unit (transactional)
  "10": {
    title: "Container Office for Sale in India | Portable Office Cabin",
    description: "Ready-to-deploy container offices in India — 20ft & 40ft units. Insulated, relocatable, 7–10 working-day dispatch. PAN-India shipping. Call or WhatsApp us.",
    keywords: "container office for sale India, buy container office, 20ft container office price, 40ft container office price, ready container office, container office delivery India",
  },
  // Porta Cabin
  "9": {
    title: "Porta Cabin Manufacturer India | Portable Office Cabin",
    description: "Porta cabin with MS steel frame, PUF insulated panels & quick on-site installation. Call or WhatsApp us!",
    keywords: "porta cabin, porta cabin price, porta cabin manufacturer India, portable cabin, prefab porta cabin, MS steel porta cabin, porta cabin for site office",
  },
  /* MS Portable Cabin (id 11). FALLBACK ONLY — the live <title> is the commerce feedTitle
   * (buildProductPageMetadata prefers it), so this record documents the page's intent.
   *
   * History: on 2026-09-04 /products/steel-portable-cabin was 301'd here and this title claimed
   * both terms ("MS & Steel …"). On 2026-09-05 the owner restored the steel page as its own product
   * (id 46), so that redirect no longer exists and the two pages were competing for the same
   * queries. Since 2026-10-10 they are split by what they SELL: the steel page is the standard
   * 20 × 10 ft build; this page is the same construction made to the buyer's size. The steel terms
   * belong to id 46 below and were removed from here. */
  "11": {
    title: "MS Portable Cabin Manufacturer in India | Portable Office Cabin",
    h1: "MS Portable Cabin",
    description: "MS steel portable cabin manufacturer in India — mild steel site offices, security and accommodation cabins, insulated walls, custom sizes, pan-India delivery.",
    keywords: "MS portable cabin, MS portable cabin manufacturer India, mild steel portable cabin, custom size portable cabin, insulated steel cabin, MS site office cabin, MS portable cabin price India, MS cabin sizes, portable office cabin India, site office cabin, security cabin, labour accommodation cabin",
  },
  /* Steel Portable Cabin (id 46) — RESTORED 2026-09-05. Owner-supplied meta title/description
   * from the original brief. Carries no ₹ figure so it cannot contradict the price box. */
  "46": {
    title: "Steel Portable Cabin Manufacturer in India | Portable Office Cabin",
    h1: "Steel Portable Cabin",
    description: `Factory-built steel portable cabins from 8×10 ft to 40×10 ft. Welded MS frame, insulated walls, ready electricals. Pan-India delivery in ${DOOR_TO_DOOR}.`,
    keywords: "steel portable cabin, steel portable cabin manufacturer India, steel cabin price, portable steel office cabin, insulated steel cabin, steel site office cabin, steel security cabin, steel bunkhouse, portable cabin manufacturer India, relocatable steel cabin",
  },
  /* Portable Shop Cabin (id 48). `title` mirrors productCommerce "48".feedTitle, which is what
   * renders. `description` is the Product JSON-LD description, so it carries no ₹ figure: the
   * schema Offer states the price. The owner's draft meta title put the price in the title,
   * which would also become the Merchant feed title, so it is left out here. */
  "48": {
    title: "Portable Shop Cabin 10 ft x 10 ft with Glass Front for Retail Shops | Portable Office Cabin",
    h1: "Portable Shop Cabin — 10 ft × 10 ft",
    description: "Workshop-built 10 × 10 ft portable shop cabin with an MS steel frame, glazed display front, lockable door, flooring, wiring and LED lights. Shelves, counter and AC on quotation.",
    keywords: "portable shop cabin, shop cabin 10x10, portable shop, readymade shop cabin, portable kiosk cabin, retail cabin, container shop, prefab shop cabin, kirana shop cabin, relocatable shop",
  },
  // 20ft Storage Container – Corten Steel. 20 ft only: the fixed price buys the 20 ft unit.
  // `description` and `keywords` are the Product JSON-LD description and keywords.
  "12": {
    title: "20ft Storage Container | Portable Office Cabin",
    description: "20ft Corten steel storage container with lockable doors & weatherproof construction. Stackable, secure on-site storage across India. Call us today!",
    keywords: "20ft storage container, Corten steel container, cargo storage container India, heavy duty storage container, site storage container price",
  },
  // Prefabricated Portable Cabin
  /* Prefabricated Portable Cabin (id 13) — the "HOW IT IS MADE" page. The buyer's GUIDE
   * intent belongs to /products/prefab-porta-cabin (id 23); this URL owns the factory process.
   * DROPPED from the previous description: "60% cheaper than construction", an unverified
   * savings claim nothing in this codebase supports, and it fed the Product JSON-LD. Also
   * dropped "2-4 hour assembly", which contradicts the page: the cabin arrives finished and is
   * placed in one lift. NO price here — this SKU is fed at Rs 3,24,500 and prose must not
   * carry a second figure. */
  "13": {
    title: "Prefabricated Portable Cabin — Factory-Built, Delivered Ready | Portable Office Cabin",
    description: `See how a prefabricated portable cabin is built, checked and delivered in ${DOOR_TO_DOOR}. Sizes from 8x8 to 40x10 ft, from our factory near Hosur, pan-India.`,
    keywords: "prefabricated portable cabin, how prefabricated cabins are made, prefab cabin manufacturing process, factory built portable cabin, prefabricated cabin India, modular cabin fabrication, prefab site office cabin, prefabricated cabin delivery time",
  },
  // New & Used Shipping Container for Sale in India
  "14": {
    title: "Shipping Container for Sale in India | Portable Office Cabin",
    h1: "Shipping Container for Sale",
    description: "New or used shipping containers in India – 20 ft, 40 ft & high cube. Storage, offices & modular buildings with delivery, installation & conversion support.",
    keywords: "shipping container for sale India, new shipping container price, used shipping container for sale, 20 ft shipping container, 40 ft shipping container, buy shipping container India, container for sale near me",
  },
  // Construction Site Portable Office
  "15": {
    title: "Construction Site Portable Office | Prefab Site Cabin",
    description: "Portable construction site office cabins & container offices for Indian projects. Insulated, relocatable & ready for meetings, planning & site coordination.",
    keywords: "construction site portable office, site office container India, portable site office cabin, construction office cabin, container site office, project office cabin, modular site office India",
  },
  // Used Shipping Container for Sale
  "16": {
    title: "Used Shipping Container for Sale | Portable Office Cabin",
    description: "Used shipping containers for sale or rent in India — storage, site offices, labour rooms & conversions. 20 ft, 40 ft and high-cube units with delivery support.",
    keywords: "used shipping container for sale, used shipping container price India, used container on rent, 20 ft used container, 40 ft used container, cargo worthy container, wind and watertight container",
  },
  // Cargo Container – Buy, Rent or Convert
  "17": {
    title: "Cargo Container for Sale in India | Portable Office Cabin",
    h1: "Cargo Container for Sale",
    description: "Cargo containers for sale, rent or lease in India. 10 ft to 40 ft HC & reefer formats with in-house conversion for offices, homes & modular infrastructure.",
    keywords: "cargo container for sale, cargo container on rent India, container rental India, cargo container conversion, 20 ft cargo container price, 40 ft container rent, reefer container India, container lease India",
  },
  // Shipping Container Rental
  "18": {
    title: "Shipping Container Rental | Portable Office Cabin",
    description: "Rent shipping containers in India for storage, site offices, labour accommodation & modular spaces. 10, 20, 40 ft & high cube units with delivery support.",
    keywords: "shipping container rental, container rental India, 20 ft container rental, 40 ft container rental, container office rental, storage container rental, shipping container on rent India",
  },
  // Site Office Container Manufacturers
  "19": {
    title: "Site Office Container Manufacturers | Portable Office Cabin",
    description: "Site office container manufacturers in India for prefabricated workspace solutions, project offices, modular complexes, and custom insulated site cabins.",
    keywords: "site office container manufacturers, site office container India, prefabricated site office, modular site office container, site office container supplier, portable office container manufacturer",
  },
  // MS Container Office Cabin — INTENT: Mild-steel material variant (heavy-duty)
  "20": {
    title: "MS Container Office Cabin | Portable Office Cabin",
    description: "Heavy-duty MS (mild steel) container office cabin with ISMB frame, insulated walls & corrugated cladding. Size, fittings & price confirmed in a written quote.",
    keywords: "MS container office cabin, mild steel container office, heavy duty container office cabin, ISMB frame office cabin, corrugated steel office cabin India, MS office cabin price",
  },
  // Office Portable Cabin
  "21": {
    title: "Office Portable Cabin – Insulated Prefab Site Office",
    description: "Office portable cabin in India with fast delivery, insulated panels, office-ready electricals & flexible layouts for sites, factories & project offices.",
    keywords: "office portable cabin, portable office cabin India, site office cabin, prefab office cabin, modular office cabin, portable cabin office, office cabin manufacturer India",
  },
  // Prefabricated Labour Hutments & Staff Accommodation
  "22": {
    title: "Prefab Labour Hutments & Staff Housing",
    description: "Prefabricated labour hutments & staff accommodation in India. Modular G+1/G+2 colonies for 50–500 workers. Call us today!",
    // "BOCW compliant housing" removed 2026-12-15 (owner): no record supports the compliance claim, and
    // these keywords are published in the meta keywords and the Product JSON-LD "keywords".
    keywords: "prefabricated labour hutments, staff accommodation, labour colony, worker housing India, prefab labour camp, modular staff quarters, construction worker accommodation",
  },
  // Prefab Porta Cabin
  "23": {
    title: "Prefab Porta Cabin – Types, Pricing & Guide",
    // The Product JSON-LD description. Since 2026-12-04 it describes the priced 20 × 20 ft configuration.
    // "PUF sandwich panels" and "40–60% cheaper than RCC" were removed: the panel core is confirmed in
    // the written quotation, and no record supports the comparison.
    description: "Prefab porta cabin, 20 × 20 ft (400 sq ft): two 20 × 10 ft modules joined to form one cabin. MS frame, bolted assembly. Price incl. GST, buy online.",
    keywords: "prefab porta cabin, porta cabin price India, portable cabin types, prefab cabin manufacturer, modular porta cabin, site office porta cabin, porta cabin sizes India",
  },
  // Labor Hutments
  "24": {
    title: "Labor Hutments – Prefab Worker Accommodation",
    description: "Prefabricated labor hutments in India for construction sites & industrial projects. Move-in ready with insulated panels. Call us!",
    keywords: "labor hutments, prefab labor hutments, worker accommodation India, labour hutment manufacturer, construction worker housing, prefabricated labour huts, labor camp India",
  },
  // Cabin Portable
  "25": {
    title: "Cabin Portable – Offices, Sites & Solutions",
    description: "Guide to portable cabin solutions in India — site offices, worker accommodation, security cabins, toilets & containers. Call us today!",
    keywords: "cabin portable, portable cabin India, portable office cabin, site office cabin, container office, security cabin, portable toilet, labour accommodation cabin, prefab cabin",
  },
  // Security Cabin
  "26": {
    title: "Portable Security Guard Cabin | Portable Office Cabin",
    description: "MS steel security & guard cabin with PUF insulation for gate & watchman posts, made to order. Size, fittings & price confirmed in your written quotation.",
    keywords: "security cabin, portable security cabin, security guard cabin, watchman cabin, GI security cabin, FRP security cabin, MS security cabin, steel security cabin, portable guard cabin, gate security cabin, toll booth cabin, police booth cabin, security cabin price, security cabin manufacturer India",
  },
  // Cabins in Office
  "27": {
    title: "Office Cabins – Modular Workspaces | Portable Office Cabin",
    description: "Modern modular office cabins — glass partitions, acoustic booths, meeting pods & executive suites. Get a quote!",
    keywords: "cabins in office, office cabin, modular office cabin, glass office partition, acoustic office booth, phone booth office, meeting pod, prefab office cabin, office cabin price India, modular workspace",
  },
  // Steel Portable Office Container — INTENT: Portability + ISMC/RHS structural steel + stackable G+1
  "28": {
    title: "Steel Office Container 10–40ft | Portable Office Cabin",
    description: "Portable steel office container with ISMC/RHS frame, stackable G+1 & G+2 setups, PUF insulation. Price incl. GST, buy online.",
    keywords: "portable steel office container, stackable container office, ISMC steel container office, G+1 container office, 10ft portable office container, RHS steel office container India",
  },
  /* Used 20 ft Shipping Container, As-Is Grade (id 29). REFOCUSED 2026-11-15 (owner decision): the
   * Koramangala query moved to /cities-we-serve/shipping-container-koramangala, so this entry names the
   * unit, not the place. `title` mirrors productCommerce "29".feedTitle, which is what renders. */
  "29": {
    title: "Used 20 ft Shipping Container As-Is Grade | Portable Office Cabin",
    // 2026-12-21 owner: enquiry-only (productCommerce.ts), so no online sale here. The page shows a display-only
    // price (quoteOnlyPackagePrices.ts), but this is also the JSON-LD description, and the owner's brief of the
    // same day keeps any price out of this SKU's structured data, so it carries no ₹ figure.
    description: "Used 20 ft shipping container in as-is grade: one Corten steel unit for storage and offices. Transport and unloading confirmed in your written quotation.",
    keywords: "used 20 ft shipping container, as-is grade shipping container, used shipping container for sale, 20 ft container for storage, used shipping container price",
  },
  "30": {
    title: "Shipping Container in Krishnagiri | Portable Office Cabin",
    description: "20 ft & 40 ft shipping containers in Krishnagiri for sale or rent — storage, offices, homes & modular solutions. Request a free quote.",
    keywords: "shipping container Krishnagiri, used shipping container Krishnagiri, container office Krishnagiri, container storage Hosur, shipping container Tamil Nadu, portable office Krishnagiri, container home Krishnagiri, modular container Krishnagiri",
  },
  "31": {
    title: "Shipping Container in SIPCOT | Portable Office Cabin",
    description: "Shipping containers for SIPCOT estates — Sriperumbudur, Oragadam, Hosur & Gummidipoondi. Storage, offices & labour camps. Request a free quote.",
    keywords: "shipping container SIPCOT, container office Sriperumbudur, container storage Oragadam, shipping container Hosur, SIPCOT container rental, prefab labour colony SIPCOT, portable office SIPCOT, container Gummidipoondi",
  },
  "32": {
    title: "Shipping Container in Chennai | Portable Office Cabin",
    description: "Shipping containers in Chennai for sale, rent or conversion — storage, offices, homes & cafés. 7–10 working-day dispatch. Request a free quote.",
    keywords: "shipping container Chennai, container office Chennai, used shipping container Chennai, container rental Chennai, container home ECR, shipping container Ennore, container café OMR, modular container Sriperumbudur",
  },
  "33": {
    title: "Shipping Container in Narsapura | Portable Office Cabin",
    description: "Shipping containers in Narsapura Industrial Area for sale or rent — storage, offices & labour colonies for KIADB plots. 7–10 working-day dispatch.",
    keywords: "shipping container Narsapura, container office KIADB, shipping container Narsapura Industrial Area, container storage Kolar, portable office Narsapura, container Vemgal, container Malur, modular container Hoskote",
  },
  "34": {
    title: "Shipping Container in Peenya | Portable Office Cabin",
    // 2026-12-08 (owner, option B in PR #432): the page sells one used, cargo-worthy 20 ft container
    // online (as Cargo Container for Sale), so the description no longer offers rent or a quote. No
    // figure here: the price appears on the page, read from the commerce catalogue.
    description: "Used, cargo-worthy 20 ft shipping container for factories in Peenya, Bengaluru. Buy online at a fixed price incl. GST; delivery to your PIN shown at checkout.",
    keywords: "shipping container Peenya, container office Peenya Industrial Area, shipping container Bengaluru, container storage Tumkur Road, portable office Peenya, container Peenya 2nd Stage, modular container Bengaluru, used shipping container Peenya",
  },
  "35": {
    title: "Cargo Storage Containers | Portable Office Cabin",
    // "ISO-certified" removed 2026-12-16 (#107 Q10): no record shows a certification for these units.
    description: "New or used cargo storage containers in India — 20 ft, 40 ft & HC. Steel units for storage, offices, homes & modular builds. Get a quote.",
    keywords: "cargo storage containers, cargo container India, 20 ft storage container, 40 ft container, shipping container for sale, used container India, container office, cargo container price, ISO container, corten steel container",
  },
  "36": {
    title: "Cargo Containers – Types, Uses & Modular Building",
    description: "Guide to cargo containers — GP, High Cube, flat rack, open top, reefer & tank types. Available for sale, rent or conversion for offices, homes & sites in India.",
    keywords: "cargo containers, cargo container types, shipping container guide, GP container, high cube container, flat rack container, open top container, reefer container, container office India, modular container building, cargo container price India",
  },
  "37": {
    title: "Pink Cargo Storage Containers | Portable Office Cabin",
    h1: "Pink Cargo Storage Containers",
    description: "Pink cargo storage containers for retail pop-ups, cafés, offices & branding. 20ft & 40ft ISO containers in vibrant pink. Custom shades & fit-out.",
    keywords: "pink shipping container, pink cargo container, pink container shop, pink container café, pink storage container India, pink container office, pink pop-up store, pink modular building, pink container price",
  },
  "38": {
    title: "Cargo Container for Sale Bangalore | Portable Office Cabin",
    // "ISO-certified" removed 2026-12-16 (#107 Q10): no record shows a certification for these units.
    description: "20ft & 40ft cargo shipping containers in Bangalore & across India. New & used units for storage, freight & office use. Contact us for pricing.",
    keywords: "cargo shipping container for sale Bangalore, buy cargo container India, 20ft shipping container price Bangalore, 40ft cargo container India, ISO shipping container Bangalore, used cargo container for sale, shipping container price India, cargo container manufacturer Bangalore",
  },
  /* Workmen Accommodation (id 39). `description` is what the Product JSON-LD and (for this quote-only
   * SKU) the meta description read, so it is the same text as the visible description in
   * products.ts (owner, 2026-12-08, #431: enquiry-only; no worker range, price or camp contents;
   * owner's page copy 2026-12-13: the 60 × 24 ft G+1 block; owner's 80 × 24 ft copy 2026-12-13: the
   * 80 × 24 ft G+1 block on the same page). The keywords leave "labour colony" and "labour hutments" to
   * the pages that own them, and the 80 × 24 ft keyword says G+1, because the Labour Colony page (id 40)
   * sells the 80 × 24 ft G+2 block (no keyword cannibalisation, owner rule 2026-11-05). Owner's
   * three-size brief, 2026-12-14: the 100 × 24 ft G+1 block joins the page (title and keyword). Owner's
   * 40 × 24 ft copy, 2026-12-15: the 40 × 24 ft G+1 block joins it too (no other page targets that size).
   * Owner's 90 × 24 ft copy, 2026-12-16: and the 90 × 24 ft G+1 block (no other page targets that size).
   * Owner's 120 × 24 ft copy, 2026-12-16: and the 120 × 24 ft G+1 block (no other page targets that size). */
  "39": {
    title: "G+1 Workmen Accommodation: 40, 60, 80, 90, 100 and 120 × 24 ft",
    description: "A two-storey modular building for sleeping rooms and shared facilities on sites with limited space. The upper floor is arranged for sleeping rooms. The ground floor can accommodate additional rooms or a mix of dormitories, kitchen and dining space, storage and a supervisor’s room.",
    keywords: "40 x 24 ft G+1 workmen accommodation, 60 x 24 ft workmen accommodation, 80 x 24 ft G+1 workmen accommodation, 90 x 24 ft G+1 workmen accommodation, 100 x 24 ft G+1 workmen accommodation, 120 x 24 ft G+1 workmen accommodation, G+1 workmen accommodation, two-storey workmen accommodation, workmen accommodation block, worker housing India, modular dormitory building, construction site accommodation",
  },
  "40": {
    title: "Labour Colony – Prefab Worker Accommodation",
    description: "Prefabricated labour colony for construction sites & industrial projects. G+1/G+2 modular camps for 50–500 workers. Request a free quote.",
    keywords: "labour colony, prefab labour colony, labour camp India, worker accommodation, prefab dormitory, G+1 labour colony, construction worker housing, labour hutments, modular labour colony, portable camp",
  },
  // VIP Container Office
  "41": {
    title: "VIP Container Office — Luxury Portable Office Cabin India",
    h1: "VIP Container Office",
    description: "Premium VIP container office for sale in India, built in-house. Split AC fitted and included in the price, insulated, glass façade & executive interiors; executive furniture is a paid add-on. Get a free quote from Portable Office Cabin.",
    keywords: "VIP container office, luxury container office, VIP portable office cabin, executive container office, premium office container, VIP container office price, modern container office, VIP office cabin India",
  },
  "42": {
    title: "Container Site Office 40x10 ft — 15 Workstations | Portable Office Cabin",
    h1: "Container Site Office",
    description: "Ready-to-use 40x10 ft MS container site office with 15 workstations, overhead file cabinets, revolving chairs, manager cabin & provision for 2 ACs. Factory-wired, no foundation needed — shifts with your project.",
    keywords: "container site office, site office container 40x10, MS container office, portable site office with workstations, project site office cabin, construction site office container, ready made site office, container office with manager cabin, site office container price India",
  },
  "43": {
    title: "Marketing Office Container for Project Sales | Portable Office Cabin",
    h1: "Marketing Office",
    description: "Branded container marketing offices & sales galleries for project launches — insulated, AC, tiled, delivered finished in weeks. Buy or rent, then relocate to your next launch.",
    keywords: "marketing office container, sales gallery container, real estate marketing office, project marketing office cabin, portable sales office, container sales gallery India, site marketing office on rent, relocatable marketing office, sales lounge container, property launch office",
  },
  "44": {
    title: "Prefab Marketing Office — Sales Gallery Built to Plan | Portable Office Cabin",
    h1: "Prefab Marketing Office",
    description: "Prefab marketing offices built to your floor plan — clear-span sales galleries with steel truss roofs and insulated panels, relocatable to your next launch — far less time on site than conventional construction.",
    keywords: "prefab marketing office, prefab sales gallery, prefabricated marketing office, sales gallery structure, real estate sales gallery, prefab sales office India, township launch gallery, relocatable sales gallery, prefab pavilion, project launch office",
  },
  /* Container Cafe & Restaurant (id 47) — quote-only. Keywords are the SEO setup in the owner's
   * product page content document (17 Oct 2026), verbatim. Owner revisions on 2026-10-18:
   *   · the description's closing clause — the document's "with kitchen, insulation and branding
   *     built in" read as standard inclusions, so it now names them as options set by the quotation;
   *   · title and H1 — both "Container Cafe and Restaurant", replacing the document's
   *     "Container Cafe & Restaurant | Custom-Built, Ready to Open" and its longer headline.
   * `title` must stay byte-identical to productCommerce "47".feedTitle, which is what actually
   * renders. */
  "47": {
    title: "Container Cafe and Restaurant",
    h1: "Container Cafe and Restaurant",
    description: "Custom shipping container cafes and restaurants: kiosks, dine-in cafes and stacked designs, with kitchen layout, insulation and branding to your quotation.",
    keywords: "container cafe, container restaurant, shipping container cafe, container cafe design, container cafe manufacturer, container cafe price, 20 ft container cafe, 40 ft container cafe, container kitchen, container coffee kiosk, modular restaurant",
  },
  /* Portable Worker Sleeping Cabin (id 49) — enquiry-only (owner's page copy, 2026-12-15; the owner's
   * copy of 2026-12-17 renamed it and made both sizes furnished packages). `description` is the visible
   * introduction in products.ts, word for word, as the meta and JSON-LD description. No other page
   * targets "sleeping cabin"; the keywords leave "bunkhouse", "labour hutments" and "workmen
   * accommodation" to the pages that own them (no keyword cannibalisation, owner rule 2026-11-05).
   * `title` must stay byte-identical to productCommerce "49".feedTitle, which is what renders (no brand
   * suffix, 60 characters). */
  "49": {
    title: "Portable Worker Sleeping Cabin, 20 × 10 & 30 × 10 ft",
    h1: "Portable Worker Sleeping Cabin",
    description: "A furnished, single-room cabin for small crews that need sleeping space on site. Choose the 20 × 10 ft cabin for six people or the 30 × 10 ft cabin for eight people. Both sizes include steel bunk beds, mattresses, individual lockers, and basic electrical fittings.",
    keywords: "portable worker sleeping cabin, worker sleeping cabin, portable sleeping cabin for workers, labour rest room cabin, workmen sleeping cabin, furnished sleeping cabin, sleeping cabin, portable sleeping cabin, sleeping cabin with bunk beds, 20 x 10 ft sleeping cabin, 30 x 10 ft sleeping cabin, sleeping cabin for workers, site crew sleeping cabin, sleeping cabin for construction site",
  },
  /* Prefab Workers’ Camp Package (id 50) — enquiry-only package (owner's page copy, 2026-12-15). `description`
   * is the visible introduction in products.ts, word for word, as the meta and JSON-LD description. No
   * other page targets "workforce site"; the keywords leave "workmen accommodation", "G+1", "labour
   * colony", "labour camp", "hutments" and "portable toilet" to the pages that own them (no keyword
   * cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "50".feedTitle, which is what renders (no brand suffix, 60 characters). */
  "50": {
    title: "Prefab Workers’ Camp Package: Block, Canteen, Toilets",
    h1: "Prefab Workers’ Camp Package",
    description: "Bring sleeping rooms, dining and washrooms together in three prefabricated buildings planned around one site layout. The package suits projects setting up accommodation for their first crew, with the building positions, pedestrian routes and utility connections planned before delivery.",
    keywords: "prefab workers camp package, workers camp package, prefab site camp package, ready workers camp, workers camp setup, workforce site package, workforce accommodation package, site accommodation package, sleeping block dining and washroom package, three-building workforce site, accommodation for a first crew",
  },
  /* 120 × 24 ft G+2 Labour Colony (id 51) — enquiry-only listing (owner's copy, 2026-12-16). `description`
   * is the visible introduction in products.ts, word for word, as the meta and JSON-LD description, like
   * the other owner-written enquiry pages. Every keyword names the 120 ft size, so the page claims only
   * its own size and leaves "labour colony", "prefab labour colony" and the 80 ft G+2 to the Labour Colony
   * page (id 40), which links here from its size table (no keyword cannibalisation, owner rule
   * 2026-11-05). `title` is the owner's heading and must stay byte-identical to productCommerce
   * "51".feedTitle, which is what renders (no brand suffix, 64 characters). */
  "51": {
    title: "120 × 24 ft G+2 Labour Colony for Sites with Limited Ground Space",
    h1: "120 × 24 ft G+2 Labour Colony",
    description: "The 120 × 24 ft G+2 is our largest proposed three-storey Labour Colony block. It provides 8,640 sq ft across three floors on a 2,880 sq ft building footprint. It suits projects such as metro depots, ports, refineries and township developments where workforce accommodation must fit alongside plant, storage and other site operations.",
    keywords: "120 × 24 ft G+2 labour colony, 120 x 24 ft G+2 labour colony, 120 ft G+2 labour colony, 120 ft three-storey labour colony block, 120 ft labour colony block",
  },
  /* Portable Canteen Cabin for Workers (id 52) — enquiry-only (owner's page copy, 2026-12-17). `description` is
   * the visible introduction in products.ts, word for word, as the meta and JSON-LD description. No other
   * page targets "dining hall" or "mess room"; the Prefab Workers’ Camp Package sells its dining unit only as
   * part of its package, and its keywords name none of these terms (no keyword cannibalisation, owner
   * rule 2026-11-05). `title` must stay byte-identical to productCommerce "52".feedTitle, which is what
   * renders (no brand suffix, 53 characters). */
  "52": {
    title: "Portable Canteen Cabin for Workers, 20 × 10 & 40 × 12 ft",
    h1: "Portable Canteen Cabin for Workers",
    description: "A dedicated mess room for construction and industrial crews, with fixed bench seating, a serving counter, and handwash provision. Choose a 20 × 10 ft cabin for a smaller crew or a 40 × 12 ft hall for larger meal sittings.",
    keywords: "portable canteen cabin for workers, portable canteen cabin, site canteen cabin, prefab canteen for workers, prefab mess hall, workmen dining hall, prefab dining hall, worker dining hall, mess room for workers, site mess room, construction site mess hall, 20 x 10 ft dining cabin, 40 x 12 ft dining hall",
  },
  /* Prefab Toilet & Bathroom Block for Labour Camps (id 53) — enquiry-only (owner's page copy, 2026-12-17).
   * `description` is the visible introduction in products.ts, word for word, as the meta and JSON-LD
   * description. No other page targets "shower block" or "toilet and shower block"; the keywords leave
   * "portable toilet", "portable toilet block", "toilet cabin" and "4 unit" to the 4-unit block (id 5),
   * the toilet category and the toilet city pages that own them (no keyword cannibalisation, owner rule
   * 2026-11-05). `title` must stay byte-identical to productCommerce "53".feedTitle, which is what
   * renders (no brand suffix, 58 characters). */
  "53": {
    title: "Prefab Toilet & Bathroom Block, 40 × 10 ft, Men’s & Ladies’",
    h1: "Prefab Toilet & Bathroom Block for Labour Camps",
    description: "A single 400 sq ft prefab washroom block with separate men’s and ladies’ sections. Each section has its own entrance at the opposite end of the block, with a full-height partition between the two. Choose a toilet-only layout or a toilet-plus-shower layout for crews that need to wash and change after a shift.",
    keywords: "prefab toilet and bathroom block, toilet and bathroom block, prefab bathroom block, labour camp toilet block, toilet and shower block, 40 x 10 ft toilet and shower block, prefab washroom block, men and ladies washroom block, toilet block with showers, shower block for construction site, separate men's and ladies' washrooms",
  },
  /* Tool Store Container with Issue Counter (id 54) — enquiry-only (owner's page copy, 2026-12-17).
   * `description` is the visible introduction in products.ts, word for word, as the meta and JSON-LD
   * description. No other page targets "tool crib", "tool room container" or "issue counter"; the
   * keywords leave "shipping container", "storage container" and "cargo container" to the container
   * listings and city pages that own them (no keyword cannibalisation, owner rule 2026-11-05). `title`
   * must stay byte-identical to productCommerce "54".feedTitle, which is what renders (no brand suffix,
   * 62 characters). */
  "54": {
    title: "Tool Store Container, 20 × 8 ft, with Issue Counter",
    h1: "Tool Store Container with Issue Counter",
    description: "A lockable steel tool room with five-tier shelving, two separately lockable mesh cages and a shuttered counter for issuing and returning tools. Designed for factory maintenance teams and construction sites.",
    keywords: "tool store container, site tool store, tool store container with issue counter, tool crib container, tool crib, tool crib with issue counter, tool room container, container tool room, lockable tool room, tool issue counter, tool store room for construction site, factory maintenance tool room, 20 x 8 ft tool room",
  },
  /* Driver Rest Room Cabin for Warehouses (id 56) — enquiry-only (owner's page copy, 2026-12-17; layout text
   * matched to the views, 2026-12-22). `description` is the visible introduction in products.ts, word for
   * word, as the JSON-LD description. No other
   * product page targets "driver rest", "driver waiting room" or "dispatch cabin" (city pages only list
   * them among uses); the keywords leave "portable cabin", "security cabin" and "site office" to the
   * listings and city pages that own them (no keyword cannibalisation, owner rule 2026-11-05). `title`
   * must stay byte-identical to productCommerce "56".feedTitle, which is what renders (no brand suffix,
   * 63 characters). */
  "56": {
    title: "Driver Rest Room Cabin, 20 × 10 ft, with Dispatch Counter",
    h1: "Driver Rest Room Cabin for Warehouses",
    description: "Give drivers a shaded place to wait, charge their phones and collect paperwork while their vehicle is called forward. This 20 × 10 ft insulated cabin is one room, with a steel bench and charging points for drivers and a dispatch counter for the clerk at the far end. It suits warehouses, transport yards, depots and freight terminals.",
    keywords: "driver rest room cabin, truck driver rest room cabin, driver rest room for warehouse, warehouse driver waiting room, driver rest cabin, driver rest room cabin, driver waiting room cabin, truck driver waiting room, dispatch cabin, dispatch office cabin for warehouse, transport yard dispatch cabin, driver lounge for logistics yard, 20 x 10 ft driver rest cabin",
  },
  /* Portable Courtyard House (id 60) — enquiry-only (owner's page copy, 2026-12-18). `title` and
   * `description` are the owner's meta title and meta description, word for word. The description is the
   * one product meta here that names a price: the owner wrote it that way, the SKU is never fed and has no
   * JSON-LD Offer, and the figure is read from the same record as the price box and the size table
   * (quoteOnlyPackagePrices.ts), so the three can never differ. Every keyword names the courtyard house
   * or its covered sit-out, leaving "prefab home", "2BHK", "1BHK", "villa", "studio", "farm stay" and
   * "cottage" to the pages that own them (no keyword cannibalisation, owner rule 2026-11-05). `title`
   * must stay byte-identical to productCommerce "60".feedTitle, which is what renders (no brand suffix). */
  "60": {
    title: "Portable Courtyard House | Two 30 × 12 ft Modules",
    h1: "Portable Courtyard House, Two 30 × 12 ft Modules",
    description:
      "Two 30 × 12 ft modules with 720 sq ft of enclosed space and a covered sit-out. Includes living, kitchen, two bedrooms and a bathroom." +
      (COURTYARD_HOUSE_PRICE ? ` ${packagePriceInclGst(COURTYARD_HOUSE_PRICE)} incl. GST.` : ""),
    keywords: "portable courtyard house, two-module courtyard house, portable house with covered sit-out, 720 sq ft modular courtyard home, prefab courtyard house, modular courtyard house, courtyard house with two 30 x 12 ft modules, portable courtyard home with sit-out",
  },
  /* Portable Studio House, 30 × 12 ft (id 57) — enquiry-only (owner's page copy, 2026-12-17; keyword-led
   * name, title and lead keyword approved by the owner the same day, slug unchanged).
   * `description` is the first sentence of the visible introduction in products.ts, word for word, so
   * the meta and JSON-LD description fit the 160-character snippet. No other page targets a studio
   * house or home; every keyword names the studio, leaving "prefab home", "prefab house", "2BHK" and "villa" to the Prefab Homes
   * category and its two home listings, and "farm stay" to the Portable Farm Stay Room listing being
   * prepared on its own branch (no keyword cannibalisation, owner rule 2026-11-05). `title`
   * must stay byte-identical to productCommerce "57".feedTitle, which is what renders (no brand suffix,
   * 56 characters). */
  "57": {
    title: "Portable Studio House 30 × 12 ft, Kitchenette & Bathroom",
    h1: "Portable Studio House, 30 × 12 ft",
    description: "The 30 × 12 ft Portable Studio House gives you a place to stay on your own plot, with an open living and sleeping area, a kitchenette and a separate bathroom.",
    keywords: "portable studio house, portable studio house 30 x 12 ft, prefab studio house, portable studio home, studio house with kitchenette and bathroom, portable guest studio, guest studio cabin, resort studio unit, 360 sq ft studio house, factory-finished studio house",
  },
  /* Portable 1BHK House (id 58) — enquiry-only (owner's page copy, 2026-12-17; keyword-led name, title
   * and lead keyword approved by the owner the same day, slug unchanged). `description` is the first
   * sentence of the visible introduction in products.ts, word for word, so the meta and JSON-LD
   * description fit the 160-character snippet. No other product page targets a 1BHK house (four
   * content pages mention 1BHK layouts in passing); every keyword names the 1BHK, leaving "prefab home",
   * "2BHK", "villa", "farmhouse prefab", "studio" and "farm stay" to the pages that own them (no keyword
   * cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "58".feedTitle, which is what renders (no brand suffix, 45 characters). */
  "58": {
    title: "Portable 1BHK House 40 × 12 ft, Ready to Move",
    h1: "Portable 1BHK House, 40 × 12 ft",
    description: "A 40 × 12 ft portable home with a private bedroom, a separate living room, a kitchenette, and a bathroom.",
    keywords: "portable 1bhk house, portable 1bhk house 40 x 12 ft, prefab 1bhk house, portable 1 bhk home, ready to move 1bhk house, 1bhk portable home, 480 sq ft 1bhk house, 1bhk house with kitchenette and bathroom, factory-built 1bhk house",
  },
  /* Prefab Laundry Room Cabin (id 62) — enquiry-only (owner's page copy, 2026-12-18). `title`, `h1` and
   * `description` are the owner's meta title, H1 and meta description, word for word; the description's
   * price is read from the same record as the price box and the price section (quoteOnlyPackagePrices.ts),
   * so they can never differ, and the SKU is never fed and has no JSON-LD Offer. `keywords` are the copy's
   * primary and secondary keywords: each names a laundry or linen room, the terms the copy reserves for
   * this page, and none uses a term it reserves for another page (toilet, washroom, shower block, bathroom
   * block, canteen, store container, tool store, workmen accommodation, labour camp, hostel cabin or the
   * broad portable cabin terms; no keyword cannibalisation, owner rule 2026-11-05). `title` must stay
   * byte-identical to productCommerce "62".feedTitle, which is what renders (no brand suffix). */
  "62": {
    title: "Prefab Laundry Room Cabin, 20 × 10 ft, with Linen Store",
    h1: "Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store",
    description:
      "A 20 × 10 ft prefab laundry room with two washer connections, a dryer point, a folding counter and a shelved linen store." +
      (LAUNDRY_ROOM_PRICE ? ` ${packagePriceInclGst(LAUNDRY_ROOM_PRICE)} incl. GST.` : ""),
    keywords: "prefab laundry room cabin, portable laundry cabin, prefab laundry room, laundry and linen room, linen room cabin, resort laundry cabin, laundry cabin with washer connections, 20 x 10 ft laundry cabin, site laundry room for workers, modular laundry room, prefabricated linen storage room",
  },
  /* Prefab Farm Stay Cottage (id 59) — enquiry-only (owner's page copy, 2026-12-17). The name, H1 and
   * title are the keyword-led ones the owner approved on 2026-12-17 ("Apply the names"; the page was
   * drafted as "Portable Farm Stay Room"); the slug stays portable-farm-stay-room. `description` is the
   * first sentence of the visible introduction in products.ts, word for word, so the meta and JSON-LD
   * description fit the 160-character snippet. No other page targets a farm stay or a cottage; the
   * keywords name the farm stay, cottage, homestay or guest room, and leave the studio, 1BHK, 2BHK, villa
   * and "prefab home" terms to the pages that own them (no keyword cannibalisation, owner rule
   * 2026-11-05). `title` must stay byte-identical to productCommerce "59".feedTitle, which is what
   * renders (no brand suffix, 55 characters). */
  "59": {
    title: "Prefab Farm Stay Cottage, 20 × 12 ft, Attached Bathroom",
    h1: "Prefab Farm Stay Cottage",
    description: "A private 20 × 12 ft guest room with an attached bathroom, designed for farm stays, homestays, and small resorts.",
    keywords: "prefab farm stay cottage, farm stay cottage, prefab cottage, resort cottage prefab, prefab cottage with attached bathroom, farm stay room, homestay cottage, small resort guest room unit, 20 x 12 ft cottage with bathroom, 240 sq ft guest cottage",
  },
  /* Weighbridge Operator Cabin (id 63) — enquiry-only (owner's page copy, 2026-12-19). `title`, `h1` and
   * `description` are the owner's meta title, H1 and meta description, word for word; the description's
   * price is read from the same record as the price box and the size-and-price table
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's three focus terms (weighbridge operator cabin, weighbridge cabin,
   * weigh bridge cabin); every keyword names the weighbridge, and none uses a term another page owns
   * (security cabin, office cabin, site office, portable cabin, porta cabin, container, control room; no
   * keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "63".feedTitle, which is what renders (no brand suffix). */
  "63": {
    title: "Weighbridge Operator Cabin, 10 × 8 ft, with Console Desk",
    h1: "Weighbridge Operator Cabin, 10 × 8 ft",
    description:
      "10 × 8 ft weighbridge operator cabin with a console desk, three-sided glazing, floor cable ducts and a document tray." +
      (WEIGHBRIDGE_CABIN_PRICE ? ` ${packagePriceInclGst(WEIGHBRIDGE_CABIN_PRICE)} incl. GST.` : ""),
    keywords: "weighbridge operator cabin, weighbridge cabin, weigh bridge cabin, weighbridge operator room, prefab weighbridge cabin, weighbridge cabin 10 x 8 ft, weighbridge cabin with console desk, insulated weighbridge cabin",
  },
  /* Prefabricated Classroom (id 73) — enquiry-only (owner's page copy, 2026-12-19). `title`, `h1` and
   * `description` are the owner's meta title, H1 and meta description, with the description matched to
   * the pictures (owner, "Match the pictures", 2026-12-19): a teaching board, not a whiteboard, and eight
   * windows, not six. The description's price is read from the same record as the price box and the size
   * table (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's three focus terms; each names a classroom, a term no other
   * product page targets in its title, H1 or keywords. They leave "portable cabin for school classroom" to
   * the planning guide /products/portable-cabin/for-schools-and-classrooms, which links here, and use none
   * of the training room, office, shop or broad portable cabin terms other pages own (no keyword
   * cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "73".feedTitle, which is what renders (no brand suffix). */
  "73": {
    title: "Prefabricated Classroom, 30 × 20 ft, for Up to 40 Students",
    h1: "Prefabricated Classroom, 30 × 20 ft, for Up to 40 Students",
    description:
      "30 × 20 ft prefabricated classroom planned for up to 40 students, with a teaching board, eight windows and six fans." +
      (CLASSROOM_PRICE ? ` ${packagePriceInclGst(CLASSROOM_PRICE)} incl. GST.` : "") +
      " Request a site quote.",
    keywords: "prefabricated classroom, modular school classroom, 30 x 20 ft prefab classroom, prefab classroom, prefabricated school classroom, modular classroom building, prefab classroom for 40 students, 600 sq ft prefabricated classroom",
  },
  /* Portable Bakery Outlet Cabin (id 72) — enquiry-only (owner's page copy, 2026-12-19). `title` and `h1`
   * are the owner's meta title and H1, word for word. `description` is the owner's meta description with
   * the stock shelving the pictures show in place of the stock room (owner, "Match the pictures + note",
   * 2026-12-19); its price is read from the same record as the price box and the size table
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's three focus terms; each names a bakery or cakes, terms no other
   * page targets, and none uses the shop, kiosk, showroom, cafe, glass-front or broad portable cabin terms
   * other pages own (no keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical
   * to productCommerce "72".feedTitle, which is what renders (no brand suffix). */
  "72": {
    title: "Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter",
    h1: "Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter",
    description:
      "20 × 10 ft portable bakery outlet with a glass front, cake display bay, billing counter, hand-wash basin and stock shelving." +
      (BAKERY_OUTLET_PRICE ? ` ${packagePriceInclGst(BAKERY_OUTLET_PRICE)} incl. GST.` : ""),
    keywords: "portable bakery outlet cabin, prefab bakery outlet, bakery display cabin, portable bakery cabin, 20 x 10 ft bakery outlet, bakery outlet with display counter, modular bakery outlet, cake and bread display cabin, prefab bakery counter cabin, portable cake counter cabin",
  },
  /* Portable School Library (id 75) — enquiry-only (owner's page copy, 2026-12-19). `title` and `h1` are
   * the owner's meta title and H1, word for word. `description` is the owner's meta description matched to
   * the pictures (owner, 2026-12-19: "Match pictures + note"): 8 reading seats, the two tables of four the
   * interior view shows, not 12. Its price is read from the same record as the price box and the
   * size-and-price table (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and
   * has no JSON-LD Offer. `keywords` lead with the copy's three focus terms (portable school library, prefab
   * library cabin, portable reading room); every keyword names a library or a reading room, and none uses a
   * term another page owns (classroom, computer lab, training room, portable cabin, porta cabin, office
   * cabin, container; no keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical
   * to productCommerce "75".feedTitle, which is what renders (no brand suffix). */
  "75": {
    title: "Portable School Library, 30 × 12 ft, Approx. 2,500 Books",
    h1: "Portable School Library, 30 × 12 ft, Approx. 2,500 Books",
    description:
      "30 × 12 ft portable school library with shelving for about 2,500 books, 8 reading seats, a librarian’s counter and a children’s corner." +
      (SCHOOL_LIBRARY_PRICE ? ` ${packagePriceInclGst(SCHOOL_LIBRARY_PRICE)} incl. GST.` : ""),
    keywords: "portable school library, prefab library cabin, portable reading room, school library cabin, prefab school library, portable library 30 x 12 ft, modular library room, community library cabin",
  },
  /* Portable CCTV Monitoring Room Cabin (id 68) — owner's page copy, 2026-12-19; sold online since the
   * 20 × 10 ft Merchant batch (2026-12-23). `title`, `h1` and `description` are the owner's meta title, H1
   * and meta description, word for word, less the price sentence: the page's meta description is now built
   * from the commerce record (productPageMeta.ts) and the Offer carries the price. `keywords` lead with the copy's
   * three focus terms (portable CCTV monitoring room, CCTV monitoring cabin, camera monitoring room cabin);
   * each names a CCTV or camera room, and none uses the broad portable cabin, site office, container,
   * security cabin or control room terms other pages own (no keyword cannibalisation, owner rule
   * 2026-11-05). `title` must stay byte-identical to productCommerce "68".feedTitle, which is what
   * renders (no brand suffix). */
  "68": {
    title: "Portable CCTV Monitoring Room Cabin, 20 × 10 ft, Two Seats",
    h1: "Portable CCTV Monitoring Room Cabin, 20 × 10 ft",
    description:
      "20 × 10 ft portable CCTV monitoring room with a two-seat console, monitor mounts, a rack bay, UPS shelf and cable ducts.",
    keywords: "portable cctv monitoring room, cctv monitoring cabin, camera monitoring room cabin, cctv monitoring room cabin, prefab cctv monitoring room, cctv monitoring room 20 x 10 ft, portable cctv room, cctv surveillance room cabin, camera surveillance room, cctv operator room",
  },
  /* Portable Mobile Repair Shop Cabin (id 71) — enquiry-only (owner's page copy, 2026-12-19). `title` and
   * `h1` are the owner's meta title and H1, word for word. `description` is the owner's meta description
   * with the accessory display the pictures show in place of the service counter (owner, "Match the
   * pictures", 2026-12-19); its price is read from the same record as the price box and the size table
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's three focus terms; each names phone, mobile or electronics
   * repair, terms no other page targets, and none uses the shop cabin, kiosk, showroom, workshop or broad
   * portable cabin terms other pages own (no keyword cannibalisation, owner rule 2026-11-05). `title` must
   * stay byte-identical to productCommerce "71".feedTitle, which is what renders (no brand suffix). */
  "71": {
    title: "Portable Mobile Repair Shop Cabin, 10 × 10 ft, Glass Front",
    h1: "Portable Mobile Repair Shop Cabin, 10 × 10 ft",
    description:
      "10 × 10 ft portable phone repair shop with a glass front, accessory display, anti-static repair bench and lockable storage." +
      (MOBILE_REPAIR_SHOP_PRICE ? ` ${packagePriceInclGst(MOBILE_REPAIR_SHOP_PRICE)} incl. GST.` : ""),
    keywords: "portable mobile repair shop, mobile phone repair cabin, prefab electronics repair shop, phone repair cabin, mobile repair cabin, 10 x 10 ft phone repair cabin, mobile repair and accessories outlet, prefab phone repair outlet, modular phone repair unit, mobile repair service centre",
  },
  /* Portable Flower Shop, 10 × 10 ft (id 84) — enquiry-only (owner's page copy, 2026-12-24). `h1` is the
   * owner's H1, word for word. The copy has no meta title or description, so `title` adds the copy's wet floor
   * and chiller bay to the H1, within the 65 characters the site inventory allows, and `description` is drawn
   * from the copy's overview and features; its price is read from the same record as the price box
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD Offer.
   * `keywords` are the copy's "SEO Keywords", in order: every one names a flower shop or a florist, terms no
   * other product page targets, and none uses a term another page owns (the shop cabin, kiosk and retail terms
   * of the Portable Shop Cabin, the showroom, bakery, coffee shop, cafe, phone repair and franchise outlet
   * pages, and the broad portable cabin terms; no keyword cannibalisation, owner rule 2026-11-05). `title` must
   * stay byte-identical to productCommerce "84".feedTitle, which is what renders (no brand suffix). */
  "84": {
    title: "Portable Flower Shop – 10 × 10 ft | Wet Floor & Chiller Bay",
    h1: "Portable Flower Shop – 10 × 10 ft",
    description:
      "10 × 10 ft portable flower shop with a glass front, front canopy, tiled wet floor, conditioning sink and chiller bay." +
      (FLOWER_SHOP_PRICE ? ` ${packagePriceInclGst(FLOWER_SHOP_PRICE)} incl. GST.` : "") +
      " Request a quote.",
    keywords: "portable flower shop, florist cabin, prefab flower shop, portable florist unit, flower stall cabin, 10 x 10 ft flower shop, flower shop with chilled display, ready-made flower shop, roadside flower shop unit, flower shop setup price india, prefabricated flower shop manufacturer india",
  },
  /* Portable Computer Lab (id 74) — enquiry-only (owner's page copy, 2026-12-19). `title` and `h1` are the
   * owner's meta title and H1, and `description` the owner's meta description, within the 160 characters a
   * description allows. The description's price is read from the same record as the price box and the
   * "Size and base price" table (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never
   * fed and has no JSON-LD Offer. `keywords` lead with the copy's four focus terms, in order; every keyword
   * names a computer or IT lab, and none uses a term another page owns (classroom, modular school, library,
   * reading room, training room; no keyword cannibalisation, owner rule 2026-11-05). `title` must stay
   * byte-identical to productCommerce "74".feedTitle, which is what renders (no brand suffix). */
  "74": {
    title: "Portable Computer Lab, 40 × 12 ft, 20 Workstations",
    h1: "Portable Computer Lab, 40 × 12 ft, 20 Workstations",
    description:
      "40 × 12 ft portable computer lab with 20 desks, power and data points, a UPS bay and a teacher’s station." +
      (COMPUTER_LAB_PRICE ? ` ${packagePriceInclGst(COMPUTER_LAB_PRICE)} incl. GST.` : "") +
      " Request a site quote.",
    keywords: "portable computer lab, prefab computer lab, portable IT lab, 20-workstation computer lab, prefabricated computer lab, computer lab cabin, 40 x 12 ft computer lab, modular computer lab, portable computer lab for schools",
  },
  /* Portable Maintenance Workshop (id 69) — enquiry-only (owner's page copy, 2026-12-19). `title` and `h1`
   * are the owner's meta title and H1, and `description` the owner's meta description, all matched to the
   * pictures (owner, 2026-12-19: double doors and a ramp, not a roller shutter; workbenches with vices, not
   * steel-top benches; an open parts bay), within the 160 characters a description allows. The
   * description's price is read from the same record as the price box and the price section
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's primary keyword and keep its secondary keywords in order, less
   * the roller-shutter one; every keyword names a workshop, and none uses a term another page owns (tool
   * store, tool crib, issue counter, storage, shipping or cargo container, site office, container office;
   * no keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "69".feedTitle, which is what renders (no brand suffix). */
  "69": {
    title: "Portable Maintenance Workshop, 40 × 12 ft, Double Doors",
    h1: "Portable Maintenance Workshop, 40 × 12 ft, Double Doors",
    description:
      "A 40 × 12 ft portable maintenance workshop with double doors and a ramp, two workbenches with vices, a parts bay and a supervisor’s desk." +
      (MAINTENANCE_WORKSHOP_PRICE ? ` ${packagePriceInclGst(MAINTENANCE_WORKSHOP_PRICE)} incl. GST.` : ""),
    keywords: "portable maintenance workshop, prefab maintenance workshop, portable workshop cabin, portable workshop container, site maintenance workshop, mobile maintenance workshop, 40 x 12 ft workshop, prefab repair workshop, plant maintenance workshop cabin, industrial portable workshop",
  },
  /* Portable Ticket Counter Cabin (id 70) — enquiry-only (owner's page copy, 2026-12-19). `title`, `h1` and
   * `description` are the owner's meta title, H1 and meta description, matched to the pictures (owner,
   * "Match the pictures", 2026-12-19): one wide service window, so "Two Windows" and "two service windows"
   * are gone, with one lockable cash drawer and one night shutter. The description's price is read from
   * the same record as the price box and the size table (quoteOnlyPackagePrices.ts), so they can never
   * differ, and the SKU is never fed and has no JSON-LD Offer. `keywords` lead with the copy's four focus
   * terms; each names a ticket or billing counter, terms no other product page targets, and none uses the
   * security, guard, toll, shop, kiosk, showroom, office or broad portable cabin terms other pages own (no
   * keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "70".feedTitle, which is what renders (no brand suffix). */
  "70": {
    title: "Portable Ticket Counter Cabin, 10 × 8 ft",
    h1: "Portable Ticket Counter Cabin, 10 × 8 ft",
    description:
      "10 × 8 ft portable ticket counter cabin with a wide service window, billing counter, lockable cash drawer and night shutter." +
      (TICKET_COUNTER_PRICE ? ` ${packagePriceInclGst(TICKET_COUNTER_PRICE)} incl. GST.` : ""),
    keywords: "portable ticket counter cabin, ticket booth, billing counter cabin, parking ticket cabin, ticket counter cabin 10 x 8 ft, prefab ticket counter cabin, ticket counter cabin with service window, portable billing counter cabin",
  },
  /* Portable First Aid Room Cabin (id 67) — enquiry-only (owner's page copy, 2026-12-19). `title` and `h1`
   * are the owner's meta title and H1, word for word. `description` is the owner's meta description with
   * the attendant's desk the pictures show in place of the waiting bench (owner, "Match the pictures",
   * 2026-12-19); its price is read from the same record as the price box and the size table
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's three focus terms; each names a first aid or medical room, terms
   * no other product page targets, and none uses the office, container, toilet, clinic or broad portable
   * cabin terms other pages own (no keyword cannibalisation, owner rule 2026-11-05). `title` must stay
   * byte-identical to productCommerce "67".feedTitle, which is what renders (no brand suffix). */
  "67": {
    title: "Portable First Aid Room Cabin, 20 × 10 ft | Medical Room",
    h1: "Portable First Aid Room Cabin, 20 × 10 ft",
    description:
      "20 × 10 ft portable first aid room with an examination bed, hand-wash basin, lockable medicine cabinet and attendant’s desk." +
      (FIRST_AID_ROOM_PRICE ? ` ${packagePriceInclGst(FIRST_AID_ROOM_PRICE)} incl. GST.` : ""),
    keywords: "portable first aid room cabin, prefab medical room, site first aid room, first aid cabin, portable medical room, prefab first aid room, first aid room for construction site, factory first aid room, 20 x 10 ft first aid cabin, first aid room with examination bed",
  },
  /* Portable Salon Cabin (id 66) — enquiry-only (owner's page copy, 2026-12-19). `title` and `h1` are the
   * owner's meta title and H1, word for word. `description` is the owner's meta description with the
   * reception counter the pictures show in place of the waiting bench (owner, "Match the pictures + note",
   * 2026-12-19); its price is read from the same record as the price box and the size table
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` lead with the copy's four focus terms; each names a salon or parlour, terms no other
   * page targets, and none uses the shop, showroom, kiosk or broad portable cabin terms other pages own (no
   * keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "66".feedTitle, which is what renders (no brand suffix). */
  "66": {
    title: "Portable Salon Cabin, 20 × 10 ft, Two Styling Stations",
    h1: "Portable Salon Cabin, 20 × 10 ft, Two Styling Stations",
    description:
      "20 × 10 ft portable salon cabin with two styling stations, a shampoo basin, a reception counter and a glass front." +
      (SALON_CABIN_PRICE ? ` ${packagePriceInclGst(SALON_CABIN_PRICE)} incl. GST.` : "") +
      " Request a site quote.",
    keywords: "portable salon cabin, prefab salon cabin, modular salon unit, prefab parlour cabin, portable beauty parlour cabin, 20 x 10 ft salon cabin, two-station salon cabin, salon cabin with shampoo basin, modular beauty salon, portable barber salon",
  },
  /* Portable Ice Cream Parlour, 20 × 10 ft (id 86) — enquiry-only (owner's page copy, 2026-12-24). `h1` is the
   * owner's H1, word for word, and `keywords` are the copy's "SEO Keywords", word for word and in order. The
   * copy has no meta title or description, so the title is the H1 with the freezer bay and the seating, and
   * the description is drawn from the copy's features; its price is read from the same record as the price
   * box (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. Every keyword names an ice cream, dessert or gelato parlour; "parlour" appears only in those
   * phrases, never as the salon's "parlour cabin" or "beauty parlour" (id 66), and no keyword uses a term
   * another page owns (the cafe, kiosk, coffee shop, juice bar, bakery, franchise outlet and shop cabin
   * terms; no keyword cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to
   * productCommerce "86".feedTitle, which is what renders (no brand suffix). */
  "86": {
    title: "Portable Ice Cream Parlour – 20 × 10 ft | Freezer Bay & Seating",
    h1: "Portable Ice Cream Parlour – 20 × 10 ft",
    description:
      "20 × 10 ft portable ice cream parlour with an 8 ft freezer bay, topping station, soft-serve provision and indoor seating." +
      (ICE_CREAM_PARLOUR_PRICE ? ` ${packagePriceInclGst(ICE_CREAM_PARLOUR_PRICE)} incl. GST.` : "") +
      " Request a quote.",
    keywords: "portable ice cream parlour, ice cream parlour unit, prefab ice cream parlour, ice cream parlour setup 20 x 10 ft, ice cream outlet cabin, portable dessert parlour, readymade ice cream parlour, ice cream parlour container, portable gelato parlour, ice cream parlour price India, prefabricated ice cream parlour manufacturer India",
  },
  /* Portable Retail Showroom (id 65) — enquiry-only (owner's page copy, 2026-12-19). `title`, `h1` and
   * `description` are the owner's meta title, H1 and meta description, word for word; the description's
   * price is read from the same record as the price box and the size table (quoteOnlyPackagePrices.ts),
   * so they can never differ, and the SKU is never fed and has no JSON-LD Offer. `keywords` open with the
   * copy's three focus terms (portable retail showroom, glass-front showroom, prefab display showroom);
   * every keyword names a showroom, a term no other product page targets (no keyword cannibalisation,
   * owner rule 2026-11-05), and none uses another page's reserved terms (shop cabin, café, kiosk, the
   * broad portable cabin terms, or a peer page's weighbridge, control room or salon terms). `title` must
   * stay byte-identical to productCommerce "65".feedTitle, which is what renders (no brand suffix). */
  "65": {
    title: "Portable Retail Showroom, 30 × 12 ft, Glass Front",
    h1: "Portable Retail Showroom, 30 × 12 ft, Glass Front",
    description:
      "30 × 12 ft portable retail showroom with a glass frontage, track lighting, billing counter and separate stock room." +
      (RETAIL_SHOWROOM_PRICE ? ` ${packagePriceInclGst(RETAIL_SHOWROOM_PRICE)} incl. GST.` : "") +
      " Request a site quote.",
    keywords: "portable retail showroom, glass-front showroom, prefab display showroom, portable showroom 30 x 12 ft, glass front showroom cabin, prefab retail showroom, roadside display showroom, modular showroom with stock room",
  },
  /* Resort Reception Cabin, 20 × 10 ft, with Check-in Counter (id 61) — owner's page copy, 2026-12-18; sold
   * online since the 20 × 10 ft Merchant batch (2026-12-23). `title` and `h1` are the owner's meta title and
   * heading; `title` must stay byte-identical to productCommerce "61".feedTitle, which is what renders (no
   * brand suffix, 56 characters). `description` is the owner's meta description (now the JSON-LD
   * description only), with the seat count matched to the pictures (owner, 2026-12-18), less the price
   * sentence and "Request a site quote.": the page's meta description is now built from the commerce record
   * (productPageMeta.ts) and the Offer carries the price. The
   * keywords are the copy's search focus; every one names a reception or check-in cabin. No other product
   * page targets "reception cabin" or "check-in cabin" (city pages only list them among uses), and the
   * keywords leave "portable cabin", "studio", "1BHK", "cottage" and "courtyard" to the listings that own
   * them; "farm stay reception cabin" is a reception building, not the Farm Stay Cottage's guest room
   * (its guard test leaves "farm stay reception" out of its ban). No keyword cannibalisation, owner rule
   * 2026-11-05. */
  "61": {
    title: "Resort Reception Cabin, 20 × 10 ft, with Check-in Counter",
    h1: "Resort Reception Cabin, 20 × 10 ft, with Check-in Counter",
    description: "20 × 10 ft resort reception cabin with a fitted check-in counter, seating for two guests and lockable storage.",
    keywords: "resort reception cabin, check-in cabin, reception cabin with counter, campsite reception cabin, farm stay reception cabin, resort check-in cabin, reception cabin with check-in counter, guest check-in cabin, 20 x 10 ft reception cabin",
  },
  /* Electrical Control Room Cabin (id 64) — owner's page copy, 2026-12-19; sold online one cabin per order
   * since the owner's brief of 2026-12-24. `title` and `h1` are the owner's meta title and H1, word for word.
   * `description` is the owner's meta description matched to the pictures (owner, 2026-12-19): no covered
   * cable trench as standard, and louvred ventilation in place of exhaust ventilation, less the price
   * sentence: the page's meta description is now built from the commerce record (productPageMeta.ts) and
   * the Offer carries the price. Its last sentence is the owner's clarification (2026-12-24): the panels and
   * split AC are not in the price. `keywords` lead with the copy's three focus terms (electrical control room
   * cabin, MCC panel room cabin, prefab switchgear room); each names an electrical, switchgear, MCC or
   * panel room, and none uses the broad portable cabin, site office, container or project control room
   * terms other pages own (no keyword cannibalisation, owner rule 2026-11-05). `title` must stay
   * byte-identical to productCommerce "64".feedTitle, which is what renders (no brand suffix). */
  "64": {
    title: "Electrical Control Room Cabin, 20 × 10 ft | Panel-Ready",
    h1: "Electrical Control Room Cabin, 20 × 10 ft",
    description:
      "20 × 10 ft prefab electrical control room with double doors for panel entry, earthing studs and louvred ventilation. Panels and split AC are not included.",
    keywords: "electrical control room cabin, mcc panel room cabin, prefab switchgear room, prefab electrical control room, portable electrical control room, electrical control room 20 x 10 ft, lt panel room cabin, switchgear room cabin, electrical panel room cabin, prefab electrical panel room",
  },
  /* Portable Glass Office Cabin (id 76) — enquiry-only (owner's page copy, 2026-12-23). `title` and `h1`
   * are the owner's meta title and H1, word for word. `description` is the owner's meta description
   * matched to the pictures (owner, 2026-12-23: "Match the pictures"): a private office in place of the
   * open workspace the views do not show. Its price is read from the same record as the price box
   * (quoteOnlyPackagePrices.ts), so they can never differ, and the SKU is never fed and has no JSON-LD
   * Offer. `keywords` are the copy's primary and supporting keywords, in order; each names a glass office,
   * and none uses a term another page owns (container office, executive or VIP cabin, site office,
   * showroom, glass office partition, marketing office, portable office cabin; no keyword cannibalisation,
   * owner rule 2026-11-05). `title` must stay byte-identical to productCommerce "76".feedTitle, which is
   * what renders (no brand suffix). */
  "76": {
    title: "Portable Glass Office Cabin, 40 × 10 ft | Toughened Glass Front",
    h1: "Portable Glass Office Cabin, 40 × 10 ft",
    description:
      "40 × 10 ft portable glass office cabin with a toughened glass front, meeting room, private office and pantry." +
      (GLASS_OFFICE_CABIN_PRICE ? ` ${packagePriceInclGst(GLASS_OFFICE_CABIN_PRICE)} incl. GST.` : "") +
      " Request a site quote.",
    keywords: "portable glass office cabin, glass office cabin, 40 ft glass office cabin, toughened glass office cabin, prefab glass office, glass front office cabin, portable office with glass wall, 40 x 10 ft glass office cabin",
  },
  /* Portable Restaurant Cabin (id 78) — enquiry-only (owner's page copy, 2026-12-24). `h1` is the owner's
   * H1, word for word. The copy gives no meta title or description, so both are drawn from the copy: the
   * size, the kitchen and the 24 seats. The description's price is read from the same record as the price
   * box (quoteOnlyPackagePrices.ts), so they can never differ; the SKU is never fed and has no JSON-LD
   * Offer. Every keyword names a restaurant cabin or a portable restaurant; none uses a term another page
   * owns: container restaurant, modular restaurant, container kitchen and cafe (Container Cafe and
   * Restaurant, id 47), coffee shop (Container Coffee Shop, id 77), canteen, mess and dining hall
   * (Portable Canteen Cabin for Workers, id 52), bakery (72) or shop (no keyword cannibalisation, owner
   * rule 2026-11-05). `title` must stay byte-identical to productCommerce "78".feedTitle, which is what
   * renders (no brand suffix). */
  "78": {
    title: "Portable Restaurant Cabin – 40 × 12 ft | Kitchen and 24 Seats",
    h1: "Portable Restaurant Cabin – 40 × 12 ft",
    description:
      "A 40 × 12 ft portable restaurant cabin with a 12 × 12 ft kitchen, exhaust hood, six tables and 24 chairs, and panoramic glass windows." +
      (RESTAURANT_CABIN_PRICE ? ` ${packagePriceInclGst(RESTAURANT_CABIN_PRICE)} incl. GST.` : ""),
    keywords: "portable restaurant cabin, portable restaurant, restaurant cabin, prefab restaurant cabin, prefabricated restaurant, 40 x 12 ft restaurant cabin, 480 sq ft restaurant cabin, highway restaurant cabin, portable dhaba cabin",
  },
  /* Portable Cloud Kitchen, 20 × 10 ft (id 79) — enquiry-only (owner's page copy, 2026-12-24). `h1` is the
   * owner's H1, word for word. The copy has no meta title, description or keywords, so these are drawn from
   * the copy: the H1 with the exhaust hood and the rider hatch for the title, and the copy's own features for
   * the description. Its price is read from the same record as the price box (quoteOnlyPackagePrices.ts), so
   * they can never differ, and the SKU is never fed and has no JSON-LD Offer. Every keyword names a cloud
   * kitchen, and none uses a term another page owns (the cafe, restaurant, container kitchen and coffee-kiosk
   * terms of id 47, the shop and kiosk terms of id 48, the canteen and dining terms of id 52, bakery, coffee
   * shop, portable cabin; no keyword cannibalisation, owner rule 2026-11-05). `title` must stay
   * byte-identical to productCommerce "79".feedTitle, which is what renders (no brand suffix). */
  "79": {
    title: "Portable Cloud Kitchen – 20 × 10 ft | Exhaust Hood & Rider Hatch",
    h1: "Portable Cloud Kitchen – 20 × 10 ft",
    description:
      "20 × 10 ft portable cloud kitchen with a 10 ft cooking line, 8 ft exhaust hood, stainless steel lining and rider hatch." +
      (PORTABLE_CLOUD_KITCHEN_PRICE ? ` ${packagePriceInclGst(PORTABLE_CLOUD_KITCHEN_PRICE)} incl. GST.` : "") +
      " Request a quote.",
    keywords: "portable cloud kitchen, cloud kitchen cabin, prefab cloud kitchen, modular cloud kitchen, 20 x 10 ft cloud kitchen, cloud kitchen setup, ready-made cloud kitchen, cloud kitchen unit",
  },
  /* Container Coffee Shop, 20 × 10 ft (id 77) — enquiry-only (owner's page copy, 2026-12-24). `h1` is the
   * owner's H1, word for word. The copy has no meta title, description or keywords, so these are drawn from
   * the copy: the H1 with the takeaway hatch and the seating for the title, and the copy's own features for
   * the description. Its price is read from the same record as the price box (quoteOnlyPackagePrices.ts), so
   * they can never differ, and the SKU is never fed and has no JSON-LD Offer. Every keyword names a coffee
   * shop, and none uses a term another page owns (the cafe, restaurant and coffee-kiosk terms of id 47, the
   * shop-cabin and container-shop terms of id 48, retail, showroom, bakery, salon, portable cabin; no keyword
   * cannibalisation, owner rule 2026-11-05). `title` must stay byte-identical to productCommerce
   * "77".feedTitle, which is what renders (no brand suffix). */
  "77": {
    title: "Container Coffee Shop – 20 × 10 ft | Takeaway Hatch & Seating",
    h1: "Container Coffee Shop – 20 × 10 ft",
    description:
      "20 × 10 ft container coffee shop with a service counter, espresso bench, takeaway hatch and seating for up to eight." +
      (CONTAINER_COFFEE_SHOP_PRICE ? ` ${packagePriceInclGst(CONTAINER_COFFEE_SHOP_PRICE)} incl. GST.` : "") +
      " Request a quote.",
    keywords: "container coffee shop, coffee shop container, shipping container coffee shop, portable coffee shop, prefab coffee shop, 20 x 10 ft coffee shop, takeaway coffee shop, modular coffee shop",
  },
};

export function getProductSEO(productId: string, productName: string): ProductSEOData {
  return productSEOMap[productId] || {
    title: `${productName} | Portable Office Cabin`,
    description: `${productName} – quality portable structure manufactured in India. Customizable, durable & delivered pan-India. Contact us for a free quote!`,
    keywords: `${productName}, portable cabin, portable office, prefab structure India, modular building`,
  };
}

export function getProductSEOTitle(productId: string, productName: string): string {
  return getProductSEO(productId, productName)
    .title.replace(/\s*\|\s*(Portable Office Cabin|POC)\s*$/i, "")
    .trim();
}

export function getProductPrimaryKeyword(productId: string, productName: string): string {
  return getProductSEO(productId, productName).keywords.split(",")[0]?.trim() || productName;
}

export function getProductH1(productId: string, productName: string): string {
  const seo = getProductSEO(productId, productName);
  return seo.h1 || getProductSEOTitle(productId, productName) || productName;
}
