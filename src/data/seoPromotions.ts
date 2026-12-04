import { CONTAINER_OFFICE_DIRECTORY_PATH, hubLinksFor } from "@/data/containerOfficeCluster";
import { FREE_DELIVERY_PIN_PREFIXES_TEXT, TRANSIT_WORKING_DAYS } from "@/data/shippingZones";

/** Transit as the zone table states it (1-10 days across India). The promotion locations include
 *  West Bengal and Maharashtra, whose zone takes up to 10 days, so "typically 1-5 days" was wrong there. */
const TRANSIT_RANGE = `${TRANSIT_WORKING_DAYS.min}-${TRANSIT_WORKING_DAYS.max} working days`;

export interface SEOContent {
  keyword: string;
  location: string;
  imageAlt: string;
  title: string;
  metaDescription: string;
  metaKeywords: string;
  h1: string;
  content: string[];
  imageUrl: string;
  keyFeatures: string[];
  faqs: { question: string; answer: string }[];
  canonicalUrl: string;
  relatedProductLinks: { name: string; href: string }[];
  geoRegion: string;
  geoPlacename: string;
  geoPosition: string;
  icbm: string;
}

const keywords = [
  { name: "Portable Cabin", categorySlug: "portable-cabins" },
  { name: "Container Office", categorySlug: "container-offices" },
  { name: "Porta Cabin", categorySlug: "portable-cabins" },
  { name: "Site Office Container", categorySlug: "site-office-containers" },
  { name: "Cargo Storage Container", categorySlug: "cargo-storage-shipping-containers" },
  { name: "Shipping Container", categorySlug: "cargo-storage-shipping-containers" },
  { name: "Labour Colony", categorySlug: "labour-colony" },
  { name: "Bunker Bed container cabin", categorySlug: "bunker-bed-container-cabin" },
  { name: "Security Cabin", categorySlug: "security-cabins" },
  { name: "Portable Toilet Cabin", categorySlug: "portable-toilet-cabins" },
];

const locations = [
  { name: "Tamil Nadu", region: "IN-TN", placename: "Tamil Nadu, India", position: "11.1271;78.6569", icbm: "11.1271, 78.6569" },
  { name: "Kerala", region: "IN-KL", placename: "Kerala, India", position: "10.8505;76.2711", icbm: "10.8505, 76.2711" },
  { name: "Chennai", region: "IN-TN", placename: "Chennai, Tamil Nadu, India", position: "13.0827;80.2707", icbm: "13.0827, 80.2707" },
  { name: "Karnataka", region: "IN-KA", placename: "Karnataka, India", position: "15.3173;75.7139", icbm: "15.3173, 75.7139" },
  { name: "Andhra Pradesh", region: "IN-AP", placename: "Andhra Pradesh, India", position: "15.9129;79.7400", icbm: "15.9129, 79.7400" },
  { name: "Bangalore", region: "IN-KA", placename: "Bangalore, Karnataka, India", position: "12.9716;77.5946", icbm: "12.9716, 77.5946" },
  { name: "Hyderabad", region: "IN-TS", placename: "Hyderabad, Telangana, India", position: "17.3850;78.4867", icbm: "17.3850, 78.4867" },
  { name: "Telangana", region: "IN-TS", placename: "Telangana, India", position: "18.1124;79.0193", icbm: "18.1124, 79.0193" },
  { name: "West Bengal", region: "IN-WB", placename: "West Bengal, India", position: "22.9868;87.8550", icbm: "22.9868, 87.8550" },
  { name: "Maharashtra", region: "IN-MH", placename: "Maharashtra, India", position: "19.7515;75.7139", icbm: "19.7515, 75.7139" },
];

const productImages: Record<string, string> = {
  "Portable Cabin": "/images/products/executive-portable-cabin-20ft-front.webp",
  "Container Office": "/images/products/container-office-front.webp",
  "Porta Cabin": "/images/products/porta-cabin-front-v2.webp",
  "Site Office Container": "/images/products/standard-site-office-container-hero.webp",
  "Cargo Storage Container": "/images/products/ms-container-office-cabin-main.webp",
  "Shipping Container": "/images/products/shipping-container-stacked.webp",
  "Labour Colony": "/images/products/labour-hutments-staff-accommodation-1.webp",
  "Bunker Bed container cabin": "/images/products/portable-cabin-40ft-bunkhouse.webp",
  "Security Cabin": "/images/products/guard-security-cabin-front.webp",
  "Portable Toilet Cabin": "/images/products/portable-toilet-block-4unit-front.webp",
};

const keywordImagePools: Record<string, string[]> = {
  "Portable Cabin": [
    "/images/products/executive-portable-cabin-20ft-front.webp",
    "/images/products/executive-portable-cabin-20ft-side.webp",
    "/images/products/executive-portable-cabin-20ft-installed-1.webp",
    "/images/products/executive-portable-cabin-20ft-installed-2.webp",
    "/images/products/ms-portable-cabin-front.webp",
    "/images/products/ms-portable-cabin-side.webp",
    "/images/products/ms-portable-cabin-back.webp",
    "/images/products/cabin-portable-site.webp",
    "/images/products/office-portable-cabin-main.webp",
    "/images/products/prefab-porta-cabin-exterior.webp",
  ],
  "Container Office": [
    "/images/products/container-office-front.webp",
    "/images/products/container-office-side.webp",
    "/images/products/container-office-rear.webp",
    "/images/products/container-office-interior-meeting.webp",
    "/images/products/modern-container-office-40ft-front.webp",
    "/images/products/modern-container-office-40ft-installation.webp",
    "/images/products/modern-container-office-40ft-left-side.webp",
    "/images/products/cabins-in-office-modern.webp",
    "/images/products/ms-container-office-cabin-main.webp",
    "/images/products/container-office-wood-glass.webp",
  ],
  "Porta Cabin": [
    "/images/products/porta-cabin-front-v2.webp",
    "/images/products/porta-cabin-side.webp",
    "/images/products/porta-cabin-rear-v2.webp",
    "/images/products/porta-cabin-interior-office-v2.webp",
    "/images/products/porta-cabin-interior-kitchen-v2.webp",
    "/images/products/prefab-porta-cabin-exterior.webp",
    "/images/products/executive-portable-cabin-20ft-front.webp",
    "/images/products/ms-portable-cabin-front.webp",
    "/images/products/cabin-portable-site.webp",
    "/images/products/office-portable-cabin-main.webp",
  ],
  "Site Office Container": [
    "/images/products/standard-site-office-container-hero.webp",
    "/images/products/standard-site-office-container-left.webp",
    "/images/products/standard-site-office-container-right.webp",
    "/images/products/standard-site-office-container-rear.webp",
    "/images/products/construction-site-portable-office-site-office.webp",
    "/images/products/site-office-container-manufacturers-exterior.webp",
    "/images/products/steel-portable-office-container-crane.webp",
    "/images/products/ms-container-office-cabin-main.webp",
    "/images/products/container-office-front.webp",
    "/images/products/modern-container-office-40ft-front.webp",
  ],
  "Cargo Storage Container": [
    "/images/products/ms-container-office-cabin-main.webp",
    "/images/products/cargo-storage-containers-main.webp",
    "/images/products/cargo-containers-main.webp",
    "/images/products/cargo-shipping-container-main.webp",
    "/images/products/cargo-container-for-sale-main.webp",
    "/images/products/cargo-storage-containers-pink-main.webp",
    "/images/products/shipping-container-krishnagiri-storage.webp",
    "/images/products/shipping-container-sipcot-yard.webp",
    "/images/products/shipping-container-peenya-industrial.webp",
    "/images/products/shipping-container-chennai-port.webp",
  ],
  "Shipping Container": [
    "/images/products/shipping-container-stacked.webp",
    "/images/products/used-shipping-container-main.webp",
    "/images/products/used-shipping-container-third.webp",
    "/images/products/shipping-container-rental-yard.webp",
    "/images/products/shipping-container-kormangala-crane.webp",
    "/images/products/shipping-container-krishnagiri-storage.webp",
    "/images/products/shipping-container-sipcot-yard.webp",
    "/images/products/shipping-container-chennai-port.webp",
    "/images/products/shipping-container-narsapura-yard.webp",
    "/images/products/shipping-container-peenya-industrial.webp",
  ],
  "Labour Colony": [
    "/images/products/labour-hutments-staff-accommodation-1.webp",
    "/images/products/labor-hutments-aerial.webp",
    "/images/products/workmen-accommodation-main.webp",
    "/images/products/labour-colony-aerial.webp",
    "/images/products/family-prefab-home-2bhk-rear.webp",
    "/images/products/family-prefab-home-2bhk-glass-facade.webp",
    "/images/products/portable-cabin-40ft-bunkhouse.webp",
    "/images/products/prefab-porta-cabin-exterior.webp",
    "/images/products/labour-hutments-staff-accommodation-1.webp",
    "/images/products/workmen-accommodation-main.webp",
  ],
  "Bunker Bed container cabin": [
    "/images/products/portable-cabin-40ft-bunkhouse.webp",
    "/images/products/workmen-accommodation-main.webp",
    "/images/products/labor-hutments-aerial.webp",
    "/images/products/labour-hutments-staff-accommodation-1.webp",
    "/images/products/ms-portable-cabin-front.webp",
    "/images/products/executive-portable-cabin-20ft-installed-1.webp",
    "/images/products/cabin-portable-site.webp",
    "/images/products/prefab-porta-cabin-exterior.webp",
    "/images/products/family-prefab-home-2bhk-front-deck.webp",
    "/images/products/porta-cabin-interior-office-v2.webp",
  ],
  "Security Cabin": [
    "/images/products/guard-security-cabin-front.webp",
    "/images/products/guard-security-cabin-angle.webp",
    "/images/products/guard-security-cabin-left-side.webp",
    "/images/products/guard-security-cabin-back.webp",
    "/images/products/guard-security-cabin-interior.webp",
    "/images/products/security-cabin-residential-gate.webp",
    "/images/products/porta-cabin-front-v2.webp",
    "/images/products/ms-portable-cabin-front.webp",
    "/images/products/cabin-portable-site.webp",
    "/images/products/executive-portable-cabin-20ft-side.webp",
  ],
  "Portable Toilet Cabin": [
    "/images/products/portable-toilet-block-4unit-front.webp",
    "/images/products/portable-toilet-block-4unit-left-side.webp",
    "/images/products/portable-toilet-block-4unit-right-angle.webp",
    "/images/products/portable-toilet-block-4unit-back.webp",
    "/images/products/portable-toilet-block-4unit-interior.webp",
    "/images/products/porta-cabin-front-v2.webp",
    "/images/products/cabin-portable-site.webp",
    "/images/products/ms-portable-cabin-side.webp",
    "/images/products/executive-portable-cabin-20ft-front.webp",
    "/images/products/prefab-porta-cabin-exterior.webp",
  ],
};

// Internal links use the CANONICAL URL forms only: path-based category pages
// (/products/category/<slug>) and clean product URLs (no `.html`). This avoids
// emitting links to non-canonical URLs (the Ahrefs "non-canonical specified as
// canonical" issue). Legacy `?category=`/`.html` URLs 301 here (see next.config.ts).
const categoryRelatedLinks: Record<string, { name: string; href: string }[]> = {
  "portable-cabins": [
    { name: "Portable Cabins", href: "/products/category/portable-cabins" },
    { name: "Porta Cabin", href: "/products/porta-cabin" },
    { name: "MS Portable Cabin", href: "/products/ms-portable-cabin" },
    { name: "View All Products", href: "/products" },
  ],
  "container-offices": [
    { name: "Container Offices", href: "/products/category/container-offices" },
    { name: "VIP Container Office", href: "/products/vip-container-office" },
    { name: "Container Office", href: "/products/container-office" },
    { name: "Cabins in Office", href: "/products/cabins-in-office" },
    { name: "View All Products", href: "/products" },
  ],
  "site-office-containers": [
    { name: "Site Office Containers", href: "/products/category/site-office-containers" },
    { name: "Standard Site Office", href: "/products/standard-site-office-container" },
    { name: "Construction Site Office", href: "/products/construction-site-portable-office" },
    { name: "View All Products", href: "/products" },
  ],
  "cargo-storage-shipping-containers": [
    { name: "Cargo Storage Containers", href: "/products/category/cargo-storage-shipping-containers" },
    { name: "Cargo Containers", href: "/products/cargo-containers" },
    { name: "Shipping Container", href: "/products/shipping-container-for-sale" },
    { name: "View All Products", href: "/products" },
  ],
  "labour-colony": [
    { name: "Labour Colony", href: "/products/labour-colony" },
    { name: "Labour Hutments", href: "/products/prefabricated-labour-hutments-staff-accommodation" },
    { name: "Workmen Accommodation", href: "/products/workmen-accommodation" },
    { name: "View All Products", href: "/products" },
  ],
  "bunker-bed-container-cabin": [
    { name: "Bunkhouse Cabin", href: "/products/portable-cabin-40ft-bunkhouse" },
    { name: "Workmen Accommodation", href: "/products/workmen-accommodation" },
    { name: "Labour Hutments", href: "/products/labor-hutments" },
    { name: "View All Products", href: "/products" },
  ],
  "security-cabins": [
    { name: "Security Cabins", href: "/products/category/security-cabins" },
    { name: "Guard Security Cabin", href: "/products/guard-security-cabin" },
    { name: "Security Cabin", href: "/products/security-cabin" },
    { name: "View All Products", href: "/products" },
  ],
  "portable-toilet-cabins": [
    { name: "Portable Toilet Cabins", href: "/products/category/portable-toilet-cabins" },
    { name: "4-Unit Toilet Block", href: "/products/portable-toilet-block-4-unit" },
    { name: "Portable Cabins", href: "/products/category/portable-cabins" },
    { name: "View All Products", href: "/products" },
  ],
};

/**
 * Contextual city links appended to specific promotion pages (keyed `<keyword>|<location>`), so a
 * state-level hub such as "Container Office in Tamil Nadu" points at the city page that owns the
 * local intent. The shared category arrays above are copied, never mutated.
 */
const CITY_LINKS_BY_PROMOTION: Record<string, { name: string; href: string }[]> = {
  // Bangalore hub — the Tumkur page (NH 48 corridor, ~70 km north-west of the city); the page links
  // back to this hub. The Karnataka hub keys are defined with the Mysore page (feat/city-mysore) and
  // list Tumkur there, so each key is declared exactly once.
  "Container Office|Bangalore": [
    { name: "Container Office in Tumkur", href: "/cities-we-serve/container-office-in-tumkur" },
    { name: "Container Office in Sarjapur", href: "/cities-we-serve/container-office-in-sarjapur" },
    // Container-office cluster (src/data/containerOfficeCluster.ts): this page is the Bangalore
    // landing page, so it also reaches the other Bengaluru-region location pages, each of which
    // links back here, plus the directory of every location.
    ...hubLinksFor([
      "container-office-in-jigani",
      "container-office-in-bommasandra",
      "container-office-in-hoskote",
      "container-office-in-doddaballapura",
      "container-office-devanahalli-airport",
    ]),
    { name: "All container office locations in Karnataka and Tamil Nadu", href: CONTAINER_OFFICE_DIRECTORY_PATH },
  ],
  // The Sarjapur Road page (south-east Bengaluru) is also the only city page on the Bangalore
  // site-office hub so far; it links back to both hubs.
  "Site Office Container|Bangalore": [
    { name: "Container Office in Sarjapur", href: "/cities-we-serve/container-office-in-sarjapur" },
  ],
  // Portable-cabin page inside Bengaluru (Vasanthapura Industrial Area, South Bengaluru): the Bangalore
  // portable-cabin hub's first city page; the page links back here and to both Karnataka hubs.
  "Portable Cabin|Bangalore": [
    { name: "Portable Cabins in Vasanthapura", href: "/cities-we-serve/portable-cabin-vasanthapura-industrial-area" },
    // Office-cabin page for tech park projects in Devarabisanahalli (Outer Ring Road, 2026-11-07); the page links back here.
    { name: "Portable Office Cabins for Devarabisanahalli Tech Parks", href: "/cities-we-serve/portable-office-cabin-devarabisanahalli" },
    // Office-cabin page for homes, apartment societies and neighbourhood projects in Bellandur (2026-11-07),
    // after the lines already live; the page links back here and to the Karnataka hub.
    { name: "Portable Office Cabins in Bellandur", href: "/cities-we-serve/portable-office-cabin-bellandur" },
    // Portable office cabins for Marathahalli and the Outer Ring Road (east Bengaluru, owner brief of
    // 2026-11-07); the page links back to this hub. After the live lines so they keep their positions.
    { name: "Portable Office Cabins in Marathahalli", href: "/cities-we-serve/portable-office-cabin-marathahalli" },
    // Portable cabins for Jayanagar homes (elder rooms, consultation rooms, dance studios; owner brief of
    // 2026-11-17); the page links back here. Appended so the live links keep their positions.
    { name: "Portable Cabins in Jayanagar", href: "/cities-we-serve/portable-cabin-jayanagar" },
    // Portable cabins for rider rest points, EV charging lounges and apartment amenity rooms in Mahadevapura
    // (owner brief 2026-11-17); the page links back here. After the live lines so they keep their positions.
    { name: "Portable Cabins in Mahadevapura", href: "/cities-we-serve/portable-cabin-mahadevapura" },
    // Portable cabins along Bannerghatta Road (shelter rooms, caretaker quarters, nature classrooms; owner brief
    // 2026-11-17); the page links back here. After the live lines so they keep their positions.
    { name: "Portable Cabins on Bannerghatta Road", href: "/cities-we-serve/portable-cabin-bannerghatta-road" },
    // Portable cabins for terrace rooms and temporary family living during house reconstruction in Kaggadasapura
    // (owner brief 2026-11-18); the page links back here. After the live lines so they keep their positions.
    { name: "Portable Cabins in Kaggadasapura", href: "/cities-we-serve/portable-cabin-kaggadasapura" },
    // Portable cabins for makeup, costume and green rooms at film and TV shoots, and bridal and rest rooms for
    // home ceremonies, in Rajarajeshwari Nagar (owner brief 2026-11-18); the page links back here. Appended so
    // the live links keep their positions.
    { name: "Portable Cabins in Rajarajeshwari Nagar", href: "/cities-we-serve/portable-cabin-rajarajeshwari-nagar" },
    // Portable cabins for temporary offices during refurbishment, reception cabins, security and valet booths and
    // site offices in Richmond Town (owner brief 2026-11-25; anchor = the brief's service-area hub anchor); the page
    // links back here. Appended so the live links keep their positions.
    { name: "Richmond Town – Temporary Offices & Commercial Cabins", href: "/cities-we-serve/portable-cabin-richmond-town" },
  ],
  // Tamil Nadu hubs — every Tamil Nadu city page, so the state hub reaches each local page.
  "Container Office|Tamil Nadu": [
    { name: "Container Office in Mettur, Salem", href: "/cities-we-serve/container-office-in-mettur-salem" },
    { name: "Portable Container Office in Thoothukudi", href: "/cities-we-serve/portable-container-office-in-thoothukudi" },
    { name: "Container Office in Tirunelveli", href: "/cities-we-serve/container-office-in-tirunelveli" },
    { name: "Container Office in Kudankulam, Tirunelveli", href: "/cities-we-serve/container-office-in-kudankulam-tirunelveli" },
    { name: "Container Office in Athipattu", href: "/cities-we-serve/container-office-in-athipattu" },
    { name: "Container Office in Kalpakkam", href: "/cities-we-serve/container-office-in-kalpakkam" },
    { name: "Container Office in Chennai", href: "/cities-we-serve/container-office-in-chennai" },
    // Container-office cluster: the Hosur–Krishnagiri belt and Coimbatore pages predate this map
    // and were never listed; the state hub now reaches every Tamil Nadu location page.
    ...hubLinksFor([
      "container-office-in-sipcot-hosur",
      "container-office-near-tata-electronics-hosur",
      "container-office-in-sipcot-shoolagiri",
      "container-office-in-sipcot-krishnagiri",
      "container-office-in-sipcot-coimbatore",
    ]),
    { name: "All container office locations in Tamil Nadu and Karnataka", href: CONTAINER_OFFICE_DIRECTORY_PATH },
  ],
  "Site Office Container|Tamil Nadu": [
    { name: "Container Office in Mettur, Salem", href: "/cities-we-serve/container-office-in-mettur-salem" },
    { name: "Portable Container Office in Thoothukudi", href: "/cities-we-serve/portable-container-office-in-thoothukudi" },
    { name: "Container Office in Tirunelveli", href: "/cities-we-serve/container-office-in-tirunelveli" },
    { name: "Container Office in Kudankulam, Tirunelveli", href: "/cities-we-serve/container-office-in-kudankulam-tirunelveli" },
    { name: "Container Office in Athipattu", href: "/cities-we-serve/container-office-in-athipattu" },
    { name: "Container Office in Kalpakkam", href: "/cities-we-serve/container-office-in-kalpakkam" },
    { name: "Container Office in Chennai", href: "/cities-we-serve/container-office-in-chennai" },
  ],
  // Portable Cabin Manufacturers in Hosur and Portable Cabins in Krishnagiri Industrial Area: the two
  // Tamil Nadu pages about portable cabins rather than container offices (the factory near Hosur and
  // the Krishnagiri belt around it), so they lead these two keyword hubs only.
  "Portable Cabin|Tamil Nadu": [
    { name: "Portable cabins made at our factory near Hosur", href: "/cities-we-serve/portable-cabin-manufacturers-in-hosur" },
    { name: "Portable Cabins in Krishnagiri Industrial Area", href: "/cities-we-serve/portable-cabin-krishnagiri-industrial-area" },
    // Portable-cabin page for Perundurai / SIPCOT Perundurai (Erode), here and on Porta Cabin.
    { name: "Portable Cabins in Perundurai", href: "/cities-we-serve/portable-cabin-perundurai" },
    // Portable-cabin page for Madurai (owner brief 2026-11-09), here and on Porta Cabin, after Perundurai.
    { name: "Portable Cabins in Madurai", href: "/cities-we-serve/portable-cabin-madurai" },
    // Insulated PUF panel cabins for Padalur / Irur (Perambalur), here and on Porta Cabin.
    { name: "PUF Panel Cabins in Padalur & Irur, Perambalur", href: "/cities-we-serve/puf-panel-cabin-padalur-irur" },
    // Tindivanam / SIPCOT Industrial Park, Viluppuram district (owner request, 2026-10-23), on both TN
    // portable-cabin keyword hubs, after Perundurai.
    { name: "Portable Cabins in Tindivanam", href: "/cities-we-serve/portable-cabin-tindivanam" },
    // Portable-cabin page for Tiruvallur (2026-10-23), here and on Porta Cabin, after Tindivanam.
    { name: "Portable Cabins in Tiruvallur", href: "/cities-we-serve/portable-cabin-tiruvallur" },
    // Portable-cabin page for Kundrathur, Kancheepuram district (owner brief 2026-11-09), here and on Porta Cabin, after Tiruvallur.
    { name: "Portable Cabins in Kundrathur, Kancheepuram District", href: "/cities-we-serve/portable-cabin-kancheepuram-district" },
    { name: "Portable Cabins in Gummidipoondi", href: "/cities-we-serve/portable-cabin-gummidipoondi" },
    { name: "Portable Cabins in Cheyyar", href: "/cities-we-serve/portable-cabin-cheyyar" },
    // Portable-cabin page for Padalur and Irur, Perambalur (2026-10-23), here and on the other TN hub, after Gummidipoondi.
    { name: "Portable Cabins in Padalur & Irur", href: "/cities-we-serve/portable-cabin-padalur-irur" },
    { name: "Portable Cabins in SIPCOT Mambakkam, Sriperumbudur", href: "/cities-we-serve/portable-cabin-mambakkam" },
    { name: "Portable Cabins in Kanchipuram Town", href: "/cities-we-serve/portable-cabin-kanchipuram" },
    { name: "Portable Cabins in Sakkarakottai & Pattinamkathan", href: "/cities-we-serve/portable-cabin-sakkarakottai-pattinamkathan" },
    // Ranipet (owner brief 2026-11-09): the SIPCOT page is labelled for the estate, and the district page follows it.
    { name: "Portable Cabins for SIPCOT Ranipet", href: "/cities-we-serve/portable-cabin-ranipet" },
    { name: "Portable Cabins across Ranipet District", href: "/cities-we-serve/portable-cabin-ranipet-district" },
    // Portable-cabin page for Dharmapuri (owner brief 2026-11-09), here and on Porta Cabin, after the Ranipet pages.
    { name: "Portable Cabins in Dharmapuri", href: "/cities-we-serve/portable-cabin-dharmapuri" },
    // Portable-cabin page for Virudhunagar district (owner brief 2026-11-09), here and on Porta Cabin, after Dharmapuri.
    { name: "Portable Cabins in Virudhunagar", href: "/cities-we-serve/portable-cabin-virudhunagar" },
    { name: "Container Office in Mettur, Salem", href: "/cities-we-serve/container-office-in-mettur-salem" },
    { name: "Portable Container Office in Thoothukudi", href: "/cities-we-serve/portable-container-office-in-thoothukudi" },
    { name: "Container Office in Tirunelveli", href: "/cities-we-serve/container-office-in-tirunelveli" },
    { name: "Container Office in Kudankulam, Tirunelveli", href: "/cities-we-serve/container-office-in-kudankulam-tirunelveli" },
    { name: "Container Office in Athipattu", href: "/cities-we-serve/container-office-in-athipattu" },
    { name: "Container Office in Kalpakkam", href: "/cities-we-serve/container-office-in-kalpakkam" },
    { name: "Container Office in Chennai", href: "/cities-we-serve/container-office-in-chennai" },
    // Madurai marketing offices (visitor-facing site sales offices; owner brief 2026-11-09), appended after the live lines.
    { name: "Portable Marketing Offices in Madurai", href: "/cities-we-serve/portable-marketing-office-madurai" },
    // Virudhunagar marketing offices (recruitment, investor meetings, Sivakasi print samples; owner brief 2026-11-09), appended after the live lines.
    { name: "Portable Marketing Offices in Virudhunagar", href: "/cities-we-serve/portable-marketing-office-virudhunagar" },
  ],
  "Porta Cabin|Tamil Nadu": [
    { name: "Porta cabin manufacturer near Hosur", href: "/cities-we-serve/portable-cabin-manufacturers-in-hosur" },
    { name: "Portable Cabins in Krishnagiri Industrial Area", href: "/cities-we-serve/portable-cabin-krishnagiri-industrial-area" },
    { name: "Portable Cabins in Perundurai", href: "/cities-we-serve/portable-cabin-perundurai" },
    { name: "Portable Cabins in Madurai", href: "/cities-we-serve/portable-cabin-madurai" },
    { name: "PUF Panel Cabins in Padalur & Irur, Perambalur", href: "/cities-we-serve/puf-panel-cabin-padalur-irur" },
    { name: "Portable Cabins in Tindivanam", href: "/cities-we-serve/portable-cabin-tindivanam" },
    { name: "Portable Cabins in Tiruvallur", href: "/cities-we-serve/portable-cabin-tiruvallur" },
    { name: "Portable Cabins in Kundrathur, Kancheepuram District", href: "/cities-we-serve/portable-cabin-kancheepuram-district" },
    { name: "Portable Cabins in Gummidipoondi", href: "/cities-we-serve/portable-cabin-gummidipoondi" },
    { name: "Portable Cabins in Cheyyar", href: "/cities-we-serve/portable-cabin-cheyyar" },
    // Portable-cabin page for Padalur and Irur, Perambalur (2026-10-23), here and on the other TN hub, after Gummidipoondi.
    { name: "Portable Cabins in Padalur & Irur", href: "/cities-we-serve/portable-cabin-padalur-irur" },
    { name: "Portable Cabins in SIPCOT Mambakkam, Sriperumbudur", href: "/cities-we-serve/portable-cabin-mambakkam" },
    { name: "Portable Cabins in Kanchipuram Town", href: "/cities-we-serve/portable-cabin-kanchipuram" },
    { name: "Portable Cabins in Sakkarakottai & Pattinamkathan", href: "/cities-we-serve/portable-cabin-sakkarakottai-pattinamkathan" },
    // Ranipet (owner brief 2026-11-09): the SIPCOT page is labelled for the estate, and the district page follows it.
    { name: "Portable Cabins for SIPCOT Ranipet", href: "/cities-we-serve/portable-cabin-ranipet" },
    { name: "Portable Cabins across Ranipet District", href: "/cities-we-serve/portable-cabin-ranipet-district" },
    { name: "Portable Cabins in Dharmapuri", href: "/cities-we-serve/portable-cabin-dharmapuri" },
    { name: "Portable Cabins in Virudhunagar", href: "/cities-we-serve/portable-cabin-virudhunagar" },
    { name: "Container Office in Mettur, Salem", href: "/cities-we-serve/container-office-in-mettur-salem" },
    { name: "Portable Container Office in Thoothukudi", href: "/cities-we-serve/portable-container-office-in-thoothukudi" },
    { name: "Container Office in Tirunelveli", href: "/cities-we-serve/container-office-in-tirunelveli" },
    { name: "Container Office in Kudankulam, Tirunelveli", href: "/cities-we-serve/container-office-in-kudankulam-tirunelveli" },
    { name: "Container Office in Athipattu", href: "/cities-we-serve/container-office-in-athipattu" },
    { name: "Container Office in Kalpakkam", href: "/cities-we-serve/container-office-in-kalpakkam" },
    { name: "Container Office in Chennai", href: "/cities-we-serve/container-office-in-chennai" },
  ],
  // Chennai hubs — the Chennai city page first: it owns the "container office in Chennai" intent,
  // so the generated promotion page hands that phrase on to it; then the two belt pages
  // (Kalpakkam, Chengalpattu district; Athipattu, Tiruvallur district / Ennore port).
  "Container Office|Chennai": [
    { name: "Container Office in Chennai — Sizes & Specifications", href: "/cities-we-serve/container-office-in-chennai" },
    { name: "Container Office in Kalpakkam", href: "/cities-we-serve/container-office-in-kalpakkam" },
    { name: "Container Office in Athipattu", href: "/cities-we-serve/container-office-in-athipattu" },
  ],
  "Site Office Container|Chennai": [
    { name: "Container Office in Chennai", href: "/cities-we-serve/container-office-in-chennai" },
    { name: "Container Office in Kalpakkam", href: "/cities-we-serve/container-office-in-kalpakkam" },
    { name: "Container Office in Athipattu", href: "/cities-we-serve/container-office-in-athipattu" },
  ],
  // Shipping-container hubs (Tamil Nadu, Chennai) — the Athipattu shipping-container page (Tiruvallur
  // district, Ennore–Kattupalli port belt), the first Tamil Nadu city page for this keyword; the page
  // links back to both hubs. The Tamil Nadu hub also lists the Mettur, Salem shipping-container page
  // (inland Salem district), which links back to it; Mettur is not on the Chennai hub.
  "Shipping Container|Tamil Nadu": [
    { name: "Shipping Container in Athipattu", href: "/cities-we-serve/shipping-container-in-athipattu" },
    { name: "Shipping Container in Mettur, Salem", href: "/cities-we-serve/shipping-container-in-mettur-salem" },
    // Coimbatore (Kovai) and the Pollachi belt, 2026-11-07; after Mettur so the live links keep their positions.
    { name: "Shipping Container in Coimbatore", href: "/cities-we-serve/shipping-container-coimbatore" },
    // Vellore (with Katpadi), 2026-11-07; after Mettur so the live links keep their positions. Not on the
    // Chennai hub: Vellore is inland, and the page links back to this hub only.
    { name: "Shipping Container in Vellore", href: "/cities-we-serve/shipping-container-vellore" },
    // Dharmapuri district (Adhiyamankottai, Palacode), 2026-11-08; after Vellore so the live links keep their positions.
    { name: "Shipping Container in Dharmapuri", href: "/cities-we-serve/shipping-container-dharmapuri" },
    // Shoolagiri industrial area (SIPCOT, Future Mobility Park), 2026-11-10; after Dharmapuri so the live links keep their positions.
    { name: "Shipping Container in Shoolagiri", href: "/cities-we-serve/shipping-container-shoolagiri" },
  ],
  "Shipping Container|Chennai": [
    { name: "Shipping Container in Athipattu", href: "/cities-we-serve/shipping-container-in-athipattu" },
  ],
  // Andhra Pradesh hub — the hydel project page near Visakhapatnam and Sileru (owner brief, 2026-11-07),
  // the first Andhra Pradesh city page; the page links back to this hub.
  "Shipping Container|Andhra Pradesh": [
    { name: "Shipping Containers for Hydel Project Sites", href: "/cities-we-serve/shipping-containers-hydel-project-visakhapatnam" },
  ],
  // Portable-toilet hub — Portable Toilets in Krishnagiri (2026-11-04), the first portable-toilet city
  // page, then Portable Toilet Cabins in Dharmapuri and in Shoolagiri (2026-11-05); each page links back to this hub.
  "Portable Toilet Cabin|Tamil Nadu": [
    { name: "Portable Toilets in Krishnagiri", href: "/cities-we-serve/portable-toilet-krishnagiri" },
    { name: "Portable Toilet Cabins in Bargur", href: "/cities-we-serve/portable-toilet-cabin-bargur" },
    { name: "Portable Toilet Cabins in Dharmapuri", href: "/cities-we-serve/portable-toilet-cabin-dharmapuri" },
    { name: "Portable Toilet Cabins in Shoolagiri", href: "/cities-we-serve/portable-toilet-cabin-shoolagiri" },
  ],
  // Karnataka portable-toilet hub — Portable Toilet Cabins for Devanahalli Aerospace Park (2026-11-05),
  // the first Karnataka portable-toilet city page, then Portable Toilet Cabins in Doddaballapur
  // (2026-11-05); both pages link back to this hub.
  "Portable Toilet Cabin|Karnataka": [
    { name: "Portable Toilet Cabins in Devanahalli", href: "/cities-we-serve/portable-toilet-cabin-devanahalli-aerospace-park" },
    { name: "Portable Toilet Cabins in Doddaballapur", href: "/cities-we-serve/portable-toilet-cabin-doddaballapur" },
  ],
  // Bangalore portable-toilet hub — Portable Toilet Cabins in Doddaballapur (Bengaluru Rural district,
  // on the Bangalore container-office hub as Doddaballapura); the page links back to this hub.
  "Portable Toilet Cabin|Bangalore": [
    { name: "Portable Toilet Cabins in Doddaballapur", href: "/cities-we-serve/portable-toilet-cabin-doddaballapur" },
  ],
  // Security-cabin hub — Portable Security Cabins in Krishnagiri (2026-11-05), the first security-cabin
  // city page, then Portable Security Cabins in Salem and in Shoolagiri (2026-11-05); each links back to this hub.
  "Security Cabin|Tamil Nadu": [
    { name: "Portable Security Cabins in Krishnagiri", href: "/cities-we-serve/portable-security-cabin-krishnagiri" },
    { name: "Portable Security Cabins in Salem", href: "/cities-we-serve/portable-security-cabin-salem" },
    { name: "Portable Security Cabins in Shoolagiri", href: "/cities-we-serve/portable-security-cabin-shoolagiri" },
  ],
  // Bangalore and Karnataka security-cabin hubs — Portable Security Cabins in Rajarajeshwari Nagar (owner brief,
  // 2026-11-18), the first Karnataka security-cabin city page; it links back to both hubs.
  "Security Cabin|Bangalore": [
    { name: "Portable Security Cabins in Rajarajeshwari Nagar", href: "/cities-we-serve/portable-security-cabin-rajarajeshwari-nagar" },
  ],
  "Security Cabin|Karnataka": [
    { name: "Portable Security Cabins in Rajarajeshwari Nagar", href: "/cities-we-serve/portable-security-cabin-rajarajeshwari-nagar" },
  ],
  // Karnataka hubs — every Karnataka container-office city page built since this map existed, so the
  // state hub reaches each local page (TN precedent: every city on all four keyword hubs). The Tumkur
  // page ships on branch feat/city-tumkur; its link resolves once that PR is merged. Hoskote and the
  // Bengaluru-belt pages predate this map; the container-office cluster review (Oct 2026) added them
  // to the "Container Office" key below. The other three keyword keys list Mysore and Tumkur, plus the
  // North and Central Karnataka pages (Bagalkot, Belagavi, Bidar, Davanagere, Haveri, Kudligi,
  // Kalaburagi, Yadgir, Chitradurga) that #126 planned to add to them, and Pavagada (Tumakuru district,
  // outside the Bengaluru belt); Bengaluru-belt pages stay on the Bangalore and Container Office hubs only.
  "Container Office|Karnataka": [
    { name: "Container Office in Mysore", href: "/cities-we-serve/container-office-in-mysore" },
    { name: "Container Office in Tumkur", href: "/cities-we-serve/container-office-in-tumkur" },
    { name: "Container Office in Bidar", href: "/cities-we-serve/container-office-in-bidar" },
    // Container-office cluster: Hoskote and the Bengaluru-belt pages (see the note above), so the
    // state hub reaches every Karnataka location page.
    ...hubLinksFor([
      "container-office-in-bagalkot",
      "container-office-in-kudligi",
      "container-office-in-sandur-ballari",
      "container-office-in-jigani",
      "container-office-in-bommasandra",
      "container-office-in-sarjapur",
      "container-office-in-davanagere",
      "container-office-in-haveri",
      "container-office-in-hoskote",
      "container-office-in-doddaballapura",
      "container-office-devanahalli-airport",
      "container-office-in-pavagada",
      "container-office-in-belagavi",
      "container-office-in-yadgir",
      "container-office-in-kalaburagi",
      "container-office-in-chitradurga",
    ]),
    { name: "All container office locations in Karnataka and Tamil Nadu", href: CONTAINER_OFFICE_DIRECTORY_PATH },
  ],
  "Site Office Container|Karnataka": [
    { name: "Container Office in Mysore", href: "/cities-we-serve/container-office-in-mysore" },
    { name: "Container Office in Tumkur", href: "/cities-we-serve/container-office-in-tumkur" },
    { name: "Container Office in Bagalkot", href: "/cities-we-serve/container-office-in-bagalkot" },
    ...hubLinksFor([
      "container-office-in-belagavi",
      "container-office-in-bidar",
      "container-office-in-davanagere",
      "container-office-in-haveri",
      "container-office-in-kudligi",
      "container-office-in-sandur-ballari",
      "container-office-in-kalaburagi",
      "container-office-in-yadgir",
      "container-office-in-chitradurga",
      "container-office-in-pavagada",
    ]),
  ],
  "Portable Cabin|Karnataka": [
    { name: "Portable Cabins in Tumkur", href: "/cities-we-serve/portable-cabin-in-tumkur" },
    { name: "Portable Cabins in Kolar", href: "/cities-we-serve/portable-cabin-kolar" },
    { name: "Portable Cabins in Kanakapura", href: "/cities-we-serve/portable-cabin-in-kanakapura" },
    { name: "Container Office in Mysore", href: "/cities-we-serve/container-office-in-mysore" },
    { name: "Container Office in Tumkur", href: "/cities-we-serve/container-office-in-tumkur" },
    // Portable-cabin page (#145), here and on Porta Cabin: the Bengaluru-belt rule above covers container-office pages.
    { name: "Portable Cabins in Jigani", href: "/cities-we-serve/portable-cabin-in-jigani" },
    // Portable-cabin page for Vasanthapura (South Bengaluru), here and on Porta Cabin, as for Jigani.
    { name: "Portable Cabins in Vasanthapura", href: "/cities-we-serve/portable-cabin-vasanthapura-industrial-area" },
    // Portable-cabin page for Attibele (2026-10-21), here and on Porta Cabin, as for Jigani; after
    // Vasanthapura so the links already live keep their positions.
    { name: "Portable Cabins in Attibele", href: "/cities-we-serve/portable-cabin-attibele" },
    // Portable-cabin page (Magadi, 2026-10-21), here and on the other Karnataka portable/porta hub, as for Jigani.
    { name: "Portable Cabins in Magadi", href: "/cities-we-serve/portable-cabin-magadi" },
    { name: "Portable Cabins in Machenahalli, Shivamogga", href: "/cities-we-serve/portable-cabin-shivamogga-machenahalli-industrial-area" },
    // Office-cabin page for tech park projects in Devarabisanahalli, Bengaluru (2026-11-07), after the portable-cabin city pages already listed.
    { name: "Portable Office Cabins in Devarabisanahalli", href: "/cities-we-serve/portable-office-cabin-devarabisanahalli" },
    // Porta / portable cabin page for Hubballi–Dharwad (2026-11-09), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Hubballi–Dharwad", href: "/cities-we-serve/porta-cabin-hubballi-dharwad" },
    // Porta & portable cabin page for Chamarajanagar district (owner brief 2026-11-09), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Chamarajanagar", href: "/cities-we-serve/porta-cabin-chamarajanagar" },
    // Porta / portable cabin page for Koppal (2026-11-09), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Koppal", href: "/cities-we-serve/porta-cabin-koppal" },
    // Office-cabin page for Bellandur, Bengaluru (2026-11-07), after the portable-cabin city pages already listed.
    { name: "Portable Office Cabins in Bellandur", href: "/cities-we-serve/portable-office-cabin-bellandur" },
    // Portable-cabin page for Jayanagar, Bengaluru (owner brief 2026-11-17), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Jayanagar", href: "/cities-we-serve/portable-cabin-jayanagar" },
    // Portable cabin page for Mahadevapura, Bengaluru (owner brief 2026-11-17), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Mahadevapura", href: "/cities-we-serve/portable-cabin-mahadevapura" },
    // Portable cabins along Bannerghatta Road (owner brief 2026-11-17), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins on Bannerghatta Road", href: "/cities-we-serve/portable-cabin-bannerghatta-road" },
    // Portable / porta cabin page for Kaggadasapura, Bengaluru (owner brief 2026-11-18), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Kaggadasapura", href: "/cities-we-serve/portable-cabin-kaggadasapura" },
    // Portable / porta cabin page for Rajarajeshwari Nagar, Bengaluru (owner brief 2026-11-18), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Rajarajeshwari Nagar", href: "/cities-we-serve/portable-cabin-rajarajeshwari-nagar" },
    // Portable / porta cabin page for Richmond Town, Bengaluru (owner brief 2026-11-25), here and on Porta Cabin; appended so the live links keep their positions.
    { name: "Portable Cabins in Richmond Town", href: "/cities-we-serve/portable-cabin-richmond-town" },
    ...hubLinksFor([
      "container-office-in-bagalkot",
      "container-office-in-belagavi",
      "container-office-in-bidar",
      "container-office-in-davanagere",
      "container-office-in-haveri",
      "container-office-in-kudligi",
      "container-office-in-sandur-ballari",
      "container-office-in-kalaburagi",
      "container-office-in-yadgir",
      "container-office-in-chitradurga",
      "container-office-in-pavagada",
    ]),
  ],
  "Porta Cabin|Karnataka": [
    { name: "Portable Cabins in Tumkur", href: "/cities-we-serve/portable-cabin-in-tumkur" },
    { name: "Portable Cabins in Kolar", href: "/cities-we-serve/portable-cabin-kolar" },
    { name: "Portable Cabins in Kanakapura", href: "/cities-we-serve/portable-cabin-in-kanakapura" },
    { name: "Container Office in Mysore", href: "/cities-we-serve/container-office-in-mysore" },
    { name: "Container Office in Tumkur", href: "/cities-we-serve/container-office-in-tumkur" },
    { name: "Portable Cabins in Jigani", href: "/cities-we-serve/portable-cabin-in-jigani" },
    { name: "Portable Cabins in Machenahalli, Shivamogga", href: "/cities-we-serve/portable-cabin-shivamogga-machenahalli-industrial-area" },
    // Porta-cabin page (#161, owner request 2026-10-20), on this hub only: it is the porta-cabin intent,
    // and the Bengaluru-belt rule above covers container-office pages (as for Jigani).
    { name: "Porta Cabins in Devanahalli", href: "/cities-we-serve/porta-cabin-devanahalli-airport" },
    { name: "Portable Cabins in Vasanthapura", href: "/cities-we-serve/portable-cabin-vasanthapura-industrial-area" },
    { name: "Portable Cabins in Attibele", href: "/cities-we-serve/portable-cabin-attibele" },
    // Portable-cabin page (Magadi, 2026-10-21), here and on the other Karnataka portable/porta hub, as for Jigani.
    { name: "Portable Cabins in Magadi", href: "/cities-we-serve/portable-cabin-magadi" },
    // Porta / portable cabin page for Hubballi–Dharwad (2026-11-09), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in Hubballi–Dharwad", href: "/cities-we-serve/porta-cabin-hubballi-dharwad" },
    // Porta & portable cabin page for Chamarajanagar district (owner brief 2026-11-09), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in Chamarajanagar", href: "/cities-we-serve/porta-cabin-chamarajanagar" },
    // Porta / portable cabin page for Koppal (2026-11-09), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in Koppal", href: "/cities-we-serve/porta-cabin-koppal" },
    // Portable / porta cabin page for Jayanagar, Bengaluru (owner brief 2026-11-17), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in Jayanagar", href: "/cities-we-serve/portable-cabin-jayanagar" },
    // Portable cabin page for Mahadevapura, Bengaluru (owner brief 2026-11-17), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Prefabricated Cabins in Mahadevapura", href: "/cities-we-serve/portable-cabin-mahadevapura" },
    // Portable cabins along Bannerghatta Road (owner brief 2026-11-17), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins on Bannerghatta Road", href: "/cities-we-serve/portable-cabin-bannerghatta-road" },
    // Portable / porta cabin page for Kaggadasapura, Bengaluru (owner brief 2026-11-18), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in Kaggadasapura", href: "/cities-we-serve/portable-cabin-kaggadasapura" },
    // Portable / porta cabin page for Rajarajeshwari Nagar, Bengaluru (owner brief 2026-11-18), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in RR Nagar", href: "/cities-we-serve/portable-cabin-rajarajeshwari-nagar" },
    // Portable / porta cabin page for Richmond Town, Bengaluru (owner brief 2026-11-25), here and on Portable Cabin; appended so the live links keep their positions.
    { name: "Porta Cabins in Richmond Town", href: "/cities-we-serve/portable-cabin-richmond-town" },
    ...hubLinksFor([
      "container-office-in-bagalkot",
      "container-office-in-belagavi",
      "container-office-in-bidar",
      "container-office-in-davanagere",
      "container-office-in-haveri",
      "container-office-in-kudligi",
      "container-office-in-sandur-ballari",
      "container-office-in-kalaburagi",
      "container-office-in-yadgir",
      "container-office-in-chitradurga",
      "container-office-in-pavagada",
    ]),
  ],
  // Shipping-container hub — every Karnataka shipping-container city page (the box itself, new / used /
  // rental): Mysore first, then Jigani (2026-10-12); each page links back to this hub.
  "Shipping Container|Karnataka": [
    { name: "Shipping Container in Mysore", href: "/cities-we-serve/shipping-container-in-mysore" },
    { name: "Shipping Container in Jigani", href: "/cities-we-serve/shipping-container-in-jigani" },
    { name: "Shipping Container in Tumkur", href: "/cities-we-serve/shipping-container-in-tumkur" },
    // Shivamogga (Machenahalli / Nidige), 2026-11-05; after Tumkur so the live links keep their positions.
    { name: "Shipping Container in Shivamogga", href: "/cities-we-serve/shipping-container-shivamogga-machenahalli" },
    // Uttara Kannada (Karwar, Sirsi and the coast), 2026-11-07; appended so the live links keep their positions.
    { name: "Shipping Container in Uttara Kannada", href: "/cities-we-serve/shipping-container-uttara-kannada" },
    // Marathahalli / Outer Ring Road commercial storage (owner brief, 2026-11-07), after Shivamogga.
    { name: "Shipping Containers in Marathahalli and on the ORR", href: "/cities-we-serve/shipping-container-marathahalli-orr" },
    // Bellandur (household, society and shop storage), 2026-11-07; appended after the live lines so they keep their positions.
    { name: "Shipping Container in Bellandur", href: "/cities-we-serve/shipping-container-bellandur" },
    // Chamarajanagar district (granite supplies, packing stores, fairs and resorts; owner brief 2026-11-08), after Bellandur.
    { name: "Shipping Container in Chamarajanagar", href: "/cities-we-serve/shipping-container-chamarajanagar" },
    // Koramangala (partitioned storage, restaurant equipment and bicycle rooms; owner brief 2026-11-15), appended.
    { name: "Shipping Container in Koramangala", href: "/cities-we-serve/shipping-container-koramangala" },
    // JP Nagar (home rebuilds, family downsizing and school storage; owner brief 2026-11-15), after Koramangala.
    { name: "Shipping Containers in JP Nagar", href: "/cities-we-serve/shipping-container-jp-nagar" },
    // Bannerghatta Road (kennel and shelter supplies, landscaping and nursery stores, farmhouse lock-ups;
    // owner brief 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers along Bannerghatta Road", href: "/cities-we-serve/shipping-container-bannerghatta-road" },
    // HSR Layout (owner-builder storage, house moves and community equipment; owner brief 2026-11-16), after Bannerghatta Road.
    { name: "Shipping Containers in HSR Layout", href: "/cities-we-serve/shipping-container-hsr-layout" },
    // Doddanekundi (aerospace and precision parts stores, IT asset disposal staging; owner brief
    // 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in Doddanekundi", href: "/cities-we-serve/shipping-container-doddanekundi" },
    // BTM Layout (last-mile parcel overflow, festival committee storage and bike rental fleet stores;
    // owner brief 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in BTM Layout", href: "/cities-we-serve/shipping-container-btm-layout" },
    // Mahadevapura (hotel FF&E, banquet overflow, mall and hotel spares, interior staging; owner brief
    // 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in Mahadevapura", href: "/cities-we-serve/shipping-container-mahadevapura" },
    // KR Puram (rail and road consignment staging, fibre and telecom contractor stores; owner brief 2026-11-16),
    // after Mahadevapura, appended so the live links keep their positions.
    { name: "Shipping Containers in KR Puram", href: "/cities-we-serve/shipping-container-kr-puram" },
    // Thanisandra Main Road (scaffolding-hire component stores and car and motorbike storage; owner brief
    // 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers on Thanisandra Main Road", href: "/cities-we-serve/shipping-container-thanisandra-main-road" },
    // Brookefield (furniture and appliance rental mini-hubs, donation drives and CSR collections; owner
    // brief 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in Brookefield", href: "/cities-we-serve/shipping-container-brookefield" },
    // Hennur Road (church, parish and choir storage, music-school instruments, décor and party-supply stock;
    // owner brief 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers on Hennur Road", href: "/cities-we-serve/shipping-container-hennur-road" },
    // Yelahanka (air freight packing and export crating stores, equestrian tack rooms; owner brief
    // 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in Yelahanka", href: "/cities-we-serve/shipping-container-yelahanka" },
    // Yelahanka New Town (beekeeping and honey-processing equipment, home appliance repair shop stock;
    // owner brief 2026-11-19), placed next to its sibling Yelahanka.
    { name: "Shipping Containers in Yelahanka New Town", href: "/cities-we-serve/shipping-container-yelahanka-new-town" },
    // Horamavu (AC and appliance installer stock, tent house and shamiana storage; owner brief
    // 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in Horamavu", href: "/cities-we-serve/shipping-container-horamavu" },
    // Kanakapura Road (rooftop solar staging and borewell contractor stores; owner brief 2026-11-16), appended.
    { name: "Shipping Containers along Kanakapura Road", href: "/cities-we-serve/shipping-container-kanakapura-road" },
    // Indiranagar (bar and brewery storage, boutique garment stores and sample archives; owner brief 2026-11-16), appended.
    { name: "Shipping Containers in Indiranagar", href: "/cities-we-serve/shipping-container-indiranagar" },
    // Ramamurthy Nagar (sign and flex printers' stock, home healthcare equipment rental depots; owner
    // brief 2026-11-16), appended so the live links keep their positions.
    { name: "Shipping Containers in Ramamurthy Nagar", href: "/cities-we-serve/shipping-container-ramamurthy-nagar" },
    // Hebbal, Bengaluru (car dealership accessory and merchandise stores, agri-tech and research field kits;
    // owner brief 2026-11-17), appended so the live links keep their positions. Not Hebbal, Mysuru.
    { name: "Shipping Containers in Hebbal, Bengaluru", href: "/cities-we-serve/shipping-container-hebbal-bengaluru" },
    // Panathur (water tanker operators' yard stores, STP, water treatment and lift contractors' spares;
    // owner brief 2026-11-17), appended so the live links keep their positions.
    { name: "Shipping Containers in Panathur", href: "/cities-we-serve/shipping-container-panathur" },
    // Kaggadasapura (electrical and plumbing contractors' stores, neighbourhood dry recyclables; owner
    // brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Kaggadasapura", href: "/cities-we-serve/shipping-container-kaggadasapura" },
    // Banashankari (Gombe Habba doll collections, doll sellers' stock, kirana backstock; owner brief
    // 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Banashankari", href: "/cities-we-serve/shipping-container-banashankari" },
    // Varthur (uPVC, aluminium and glass window installers' stores, dairy farm feed and equipment; owner
    // brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Varthur", href: "/cities-we-serve/shipping-container-varthur" },
    // Rajajinagar (printing presses and print-packaging units; owner brief 2026-11-18), appended so the
    // live links keep their positions.
    { name: "Shipping Containers in Rajajinagar", href: "/cities-we-serve/shipping-container-rajajinagar" },
    // Rajarajeshwari Nagar (furniture storage for houses rented for TV and film shoots, college motorsport
    // teams' vehicles, spares and tools; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Rajarajeshwari Nagar", href: "/cities-we-serve/shipping-container-rajarajeshwari-nagar" },
    // Kasturi Nagar (aquarium shops' empty tanks, pumps and service kits; trophy and memento sellers' stock
    // and finished orders; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Kasturi Nagar", href: "/cities-we-serve/shipping-container-kasturi-nagar" },
    // Yeshwanthpur (wholesale grain, pulse and spice traders' bagged stock and market equipment; lorry
    // transporters' tarpaulins, lashing gear and spares; owner brief 2026-11-18), appended so the live links
    // keep their positions.
    { name: "Shipping Containers in Yeshwanthpur", href: "/cities-we-serve/shipping-container-yeshwanthpur" },
    // Kalyan Nagar (salon and spa equipment through renovations and moves; artists' and art classes' paintings,
    // canvases, easels and supplies; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Kalyan Nagar", href: "/cities-we-serve/shipping-container-kalyan-nagar" },
    // Domlur (office coffee and vending operators' spare machines, parts and service kits; corporate event
    // games rental equipment; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Domlur", href: "/cities-we-serve/shipping-container-domlur" },
    // Vijayanagar, Bengaluru (upholstery workshops' and mattress makers' furniture, fabric and foam; agarbatti
    // units' bamboo sticks, packaging and packed stock; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Vijayanagar, Bengaluru", href: "/cities-we-serve/shipping-container-vijayanagar-bengaluru" },
    // RT Nagar (footwear shops' boxed shoes and school-shoe stock; luggage and bag retailers' suitcases,
    // trolley bags and school bags; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in RT Nagar", href: "/cities-we-serve/shipping-container-rt-nagar" },
    // Banaswadi (antique dealers' and restorers' heritage furniture, brassware and collectibles; beverage
    // distributors' crates, bottles and spare coolers; owner brief 2026-11-18), appended so the live links keep their positions.
    { name: "Shipping Containers in Banaswadi", href: "/cities-we-serve/shipping-container-banaswadi" },
    // Kasavanahalli (flooring and wallpaper installers' stock; running and cycling event organisers'
    // arches, barricades and race-day kit; owner brief 2026-11-19), appended so the live links keep their positions.
    { name: "Shipping Containers in Kasavanahalli", href: "/cities-we-serve/shipping-container-kasavanahalli" },
    // Bilekahalli (CCTV and video door phone installers' stock; inverter and UPS dealers' boxed units and
    // kits, no battery storage; owner brief 2026-11-19), appended so the live links keep their positions.
    { name: "Shipping Containers in Bilekahalli", href: "/cities-we-serve/shipping-container-bilekahalli" },
    // Begur Road (cement and bagged building-material dealers' stock; shop stock and fixtures during
    // rebuilding; playground and outdoor gym installers' equipment; wooden doors and door hardware;
    // owner briefs 2026-11-18 and 2026-11-19), appended so the live links keep their positions.
    { name: "Shipping Containers on Begur Road", href: "/cities-we-serve/shipping-container-begur-road" },
    // Chandapura (plastic granule and polymer traders' bagged resin and masterbatch; material handling
    // equipment rental and service depots; owner brief 2026-11-19), appended so the live links keep their positions.
    { name: "Shipping Containers in Chandapura", href: "/cities-we-serve/shipping-container-chandapura" },
    // Malleshwaram (architectural salvage and heritage restoration material; picture framing shops'
    // mouldings, glass, mountboards and finished orders; owner brief 2026-11-19), appended so the live links keep their positions.
    { name: "Shipping Containers in Malleshwaram", href: "/cities-we-serve/shipping-container-malleshwaram" },
    // Vidyaranyapura (seed and agri-input dealers' stock; laboratory glassware and supplies dealers' stock;
    // owner brief 2026-11-19), appended so the live links keep their positions.
    { name: "Shipping Containers in Vidyaranyapura", href: "/cities-we-serve/shipping-container-vidyaranyapura" },
    // Kadubeesanahalli (façade and high-rise window cleaning contractors' stores; rainwater harvesting
    // contractors' stores; owner brief 2026-11-21), appended so the live links keep their positions.
    { name: "Shipping Containers in Kadubeesanahalli", href: "/cities-we-serve/shipping-container-kadubeesanahalli" },
    // Jalahalli West (fencing contractors, baking supply stores, solar water heater installers, bangle and
    // fashion jewellery wholesalers; owner brief 2026-11-21), appended so the live links keep their positions.
    { name: "Shipping Containers in Jalahalli West", href: "/cities-we-serve/shipping-container-jalahalli-west" },
    // Hoskote (grape growers' vineyard equipment; warehouse racking installers' stock; owner brief 2026-11-21),
    // appended so the live links keep their positions.
    { name: "Shipping Containers in Hoskote", href: "/cities-we-serve/shipping-container-hoskote" },
    // Mysore Road (towing and roadside assistance equipment; used auto parts dealers' stock;
    // owner brief 2026-11-21), appended so the live links keep their positions.
    { name: "Shipping Containers on Mysore Road", href: "/cities-we-serve/shipping-container-mysore-road" },
    // Murugeshpalya (monsoon-season storage for ground-floor homes and shops, water-damage restoration and
    // dewatering equipment storage; owner brief 2026-11-21), appended so the live links keep their positions.
    { name: "Shipping Containers in Murugeshpalya", href: "/cities-we-serve/shipping-container-murugeshpalya" },
    // Munnekollal (tiffin and home-meal delivery services' non-food equipment; exhibition and trade-show
    // booth builders' inventory; owner brief 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers in Munnekollal", href: "/cities-we-serve/shipping-container-munnekollal" },
    // Basaveshwara Nagar (yoga and wellness studios, cloth and jute bag makers; owner brief 2026-11-21),
    // appended so the live links keep their positions.
    { name: "Shipping Containers in Basaveshwara Nagar", href: "/cities-we-serve/shipping-container-basaveshwara-nagar" },
    // Sahakara Nagar (handmade soap and candle makers' stock; pottery and ceramics studios' stock;
    // owner brief 2026-11-21), appended so the live links keep their positions.
    { name: "Shipping Containers in Sahakara Nagar", href: "/cities-we-serve/shipping-container-sahakara-nagar" },
    // Nagarbhavi (PNG installation contractors' stock; shared student vacation storage; owner brief 2026-11-22),
    // appended so the live links keep their positions.
    { name: "Shipping Containers in Nagarbhavi", href: "/cities-we-serve/shipping-container-nagarbhavi" },
    // TC Palya Road (new steel furniture manufacturers' finished stock; weighing scale dealers' and service
    // centres' inventory; owner brief 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers on TC Palya Road", href: "/cities-we-serve/shipping-container-tc-palya-road" },
    // Kudlu Gate (acoustic panel and soundproofing installers; building window film installers; owner brief
    // 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers in Kudlu Gate", href: "/cities-we-serve/shipping-container-kudlu-gate" },
    // Sanjaynagar (fountain and water-feature installers; handyman services; owner brief 2026-11-22),
    // appended so the live links keep their positions.
    { name: "Shipping Containers in Sanjaynagar", href: "/cities-we-serve/shipping-container-sanjaynagar" },
    // Mathikere (convocation gown and academic regalia rental storage; stage truss and LED screen rental
    // equipment storage; owner brief 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers in Mathikere", href: "/cities-we-serve/shipping-container-mathikere" },
    // Singasandra (HVAC ducting contractors' stock; fire sprinkler and firefighting contractors' stock;
    // owner brief 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers in Singasandra", href: "/cities-we-serve/shipping-container-singasandra" },
    // Shigehalli / Seegehalli (toy wholesalers' and crockery wholesalers' stock; owner brief 2026-11-22),
    // appended so the live links keep their positions.
    { name: "Shipping Containers in Shigehalli", href: "/cities-we-serve/shipping-container-shigehalli" },
    // New Thippasandra (retail stationery and kitchenware stock; owner brief 2026-11-22), appended so the
    // live links keep their positions.
    { name: "Shipping Containers in New Thippasandra", href: "/cities-we-serve/shipping-container-new-thippasandra" },
    // HRBR Layout (wedding and party wear rental stock; children's sports coaching academy equipment;
    // owner brief 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers in HRBR Layout", href: "/cities-we-serve/shipping-container-hrbr-layout" },
    // Kodigehalli (tree care crews' saws, ropes and safety gear; roofing contractors' sheets, sections and
    // fixings; owner brief 2026-11-22), appended so the live links keep their positions.
    { name: "Shipping Containers in Kodigehalli", href: "/cities-we-serve/shipping-container-kodigehalli" },
    // Kengeri (farm drip irrigation dealers' stock; industrial safety equipment and PPE distributors' stock;
    // owner brief 2026-11-25), appended so the live links keep their positions.
    { name: "Shipping Containers in Kengeri", href: "/cities-we-serve/shipping-container-kengeri" },
    // Channasandra, east Bengaluru (corporate gifting and tensile structure storage; owner brief 2026-11-25),
    // appended so the live links keep their positions.
    { name: "Shipping Containers in Channasandra", href: "/cities-we-serve/shipping-container-channasandra" },
    // Nagavara / Nagawara (air cooler dealers' seasonal stock; umbrella and rainwear wholesalers' monsoon
    // stock; owner brief 2026-11-25), appended so the live links keep their positions.
    { name: "Shipping Containers in Nagavara", href: "/cities-we-serve/shipping-container-nagavara" },
    // Sir M. Vishweshwaraiah Layout (SMV Layout), west Bengaluru (independent house construction and
    // residential plot storage; owner brief 2026-11-25), appended so the live links keep their positions.
    { name: "Shipping Containers in Vishweshwaraiah Layout", href: "/cities-we-serve/shipping-container-vishweshwaraiah-layout" },
    // Babusapalya / Babusa Palya (furniture and kitchen hardware dealers' stock; mobile and computer
    // accessories distributors' stock; owner brief 2026-11-25), appended so the live links keep their positions.
    { name: "Shipping Containers in Babusapalya", href: "/cities-we-serve/shipping-container-babusa-palya" },
    // Frazer Town / Pulikeshi Nagar (bungalow redevelopment, restaurant packaging and spare furniture, community hall
    // furniture; owner brief 2026-11-25), appended so the live links keep their positions.
    { name: "Shipping Containers in Frazer Town", href: "/cities-we-serve/shipping-container-frazer-town" },
    // Richmond Town, central Bengaluru (office, hotel and restaurant refurbishment storage, event equipment;
    // owner brief 2026-11-25), appended so the live links keep their positions.
    { name: "Shipping Containers in Richmond Town", href: "/cities-we-serve/shipping-container-richmond-town" },
    // Kundalahalli (clean linen and laundry stock, camera, lighting and production gear stores; owner
    // brief 2026-11-17), appended so the live links keep their positions.
    { name: "Shipping Containers in Kundalahalli", href: "/cities-we-serve/shipping-container-kundalahalli" },
  ],
};

function getPromotionImage(keyword: string, variation: number): string {
  const pool = keywordImagePools[keyword];
  if (!pool?.length) return productImages[keyword];
  return pool[variation % pool.length];
}

export function getPromotionSlug(keyword: string, location: string): string {
  return `${keyword.toLowerCase().replace(/\s+/g, "-")}-in-${location.toLowerCase().replace(/\s+/g, "-")}`;
}

const uniqueContentVariations = [
  {
    intro: (kw: string, loc: string) =>
      `When businesses in ${loc} need fast, reliable site infrastructure, ${kw} is the practical choice. Our units are built for contractors, developers, and industrial clients who need turnkey space without long construction timelines.`,
  },
  {
    intro: (kw: string, loc: string) =>
      `Projects across ${loc} move quickly, and ${kw} helps teams stay on schedule. We manufacture ready-to-use prefab units designed for offices, storage, accommodation, and operational sites.`,
  },
  {
    intro: (kw: string, loc: string) =>
      // "With over 15 years of experience" removed 2026-11-26: no founding year is on record (the site
      // states 2008, 2010 and 2014 in different places). The factory is a company.ts fact.
      `For construction and industrial projects in ${loc}, ${kw} offers a proven alternative to permanent buildings. From our own factory in Tamil Nadu, we deliver durable structures built for local site conditions.`,
  },
];

function generateUniqueContent(keyword: string, location: string, variation: number): string[] {
  const mainKeyword = `${keyword} in ${location}`;
  const intro = uniqueContentVariations[variation % uniqueContentVariations.length].intro(
    mainKeyword,
    location
  );

  return [
    intro,
    `Every ${mainKeyword} we supply features 50mm PUF insulated panels, galvanized steel framing, and weatherproof construction suited to ${location}'s climate. Each unit is engineered for year-round comfort and long service life.`,
    `Clients across ${location} choose us because we handle design, manufacturing, delivery, and installation end to end. From layout planning to electrical fit-outs, our team supports your project at every stage.`,
    // Was "We have delivered <product> throughout <place> for … and government agencies": a delivery
    // record generated for every product × place (Kerala, West Bengal, Maharashtra …) with nothing
    // behind it. Removed 2026-11-26; this states what we supply, not where we have supplied it.
    `We supply ${keyword.toLowerCase()} units to contractors, infrastructure firms and factories. Whether you need a single unit or a multi-block setup, we scale to your requirements.`,
    `Compared with conventional construction, ${mainKeyword} is faster, more cost-effective, and fully relocatable. Standard units bought online are dispatched within 7 working days of order confirmation, with transit to ${location} taking ${TRANSIT_RANGE} depending on the delivery zone; larger or custom projects follow the timeline in your written quotation.`,
    `If you are planning a project in ${location}, contact us for a free written quotation on ${mainKeyword}. Every order starts with a quotation — we offer customization in size, interiors, branding, and utilities so your unit is ready for immediate use on site.`,
  ];
}

function generateUniqueFAQs(keyword: string, location: string, variation: number): { question: string; answer: string }[] {
  const baseFAQs = [
    {
      // No ₹ figure (2026-11-26): "starts from ₹1.5 lakh" was the same for every product on every
      // promotion (toilets, labour colonies, shipping containers …) and not taken from the price
      // catalogue. Location copy routes pricing to the product page or a written quotation.
      question: `How is ${keyword.toLowerCase()} priced in ${location}?`,
      answer: `Pricing depends on size, specifications and customization. Standard models sold online show one fixed, GST-inclusive price on their product page; custom and project units are priced in a written quotation that states GST, transport and installation separately.`,
    },
    {
      question: `How long does delivery and installation take in ${location}?`,
      answer: `Standard ${keyword.toLowerCase()} units bought online are dispatched within 7 working days of order confirmation, with transit to ${location} taking ${TRANSIT_RANGE} depending on the delivery zone. Larger or custom projects follow the timeline in your written quotation.`,
    },
    {
      question: `Can you customize ${keyword.toLowerCase()} to meet my specific needs in ${location}?`,
      answer: `Absolutely! We offer complete customization for ${keyword.toLowerCase()} in ${location}, including size variations, layout modifications, interior finishes, electrical fittings, and custom branding options to match your exact requirements.`,
    },
    {
      question: `What kind of maintenance do ${keyword.toLowerCase()} require in ${location}?`,
      // "for 15-20 years or more" removed 2026-11-26: no basis on record, and the guides say 15–25.
      answer: `Our ${keyword.toLowerCase()} units in ${location} require minimal maintenance. We recommend annual repainting and regular checks of fittings to keep your structure in good condition; warranty cover follows the material-based terms on our Warranty page.`,
    },
    {
      question: `Do you provide delivery and installation services throughout ${location}?`,
      answer: `Yes. We deliver door-to-door across ${location} and all major cities in India, and on-site installation is available as an optional extra. For products bought online, delivery is free to PIN codes beginning ${FREE_DELIVERY_PIN_PREFIXES_TEXT} and other PIN codes are charged by delivery zone at checkout; for custom orders and rentals, transport is confirmed in your written quotation.`,
    },
  ];
  return baseFAQs;
}

// SERP-safe limits: titles ≤ 60 chars, descriptions ≤ 158 chars (under 160).
const META_TITLE_MAX = 60;
const META_DESC_MAX = 158;

// Mix of short and longer suffixes so each "<keyword> in <location>" title can be
// padded toward the ideal 50–60 band without ever exceeding 60.
// Replace a suffix with one of the SAME length: the length filter and the variation
// rotation below choose by position, so a longer or shorter suffix re-words other pages'
// titles too. No superlatives ("Best Price") or warranty periods ("10Y Warranty"): the
// warranty terms are the material-based ones on /warranty (src/views/Warranty.tsx).
const titleSuffixes = [
  " | Manufacturer",
  " | Supplier",
  " | Enquire Today",
  // Same-length swaps (2026-11-26), so no other page's title moves: " | From ₹1.5L" → " | Free Quote"
  // (no ₹ in location titles) and " | ISO Grade" → " | Pan-India" (ISO 9001 certifies a management
  // system; "ISO grade" is not a material grade).
  " | Free Quote",
  " | Fast Delivery",
  " | Pan-India",
  // Same-length swap (2026-12-04, dispatch now 7 working days): " | 7-15 Day Dispatch" → " | Ships: 7 Workdays"
  // (both 20 characters), so the same four promotion titles carry it and no other title moves.
  " | Ships: 7 Workdays",
  " | Custom Sizes",
  " | Custom Built",
  " | Factory Direct",
  " | Get Quotes",
  " | Call Us Today",
  " | Manufacturer & Supplier",
  " | Free Quote, Call Today",
  " | Pan-India, Fast Delivery",
  " | Manufacturer in India",
  " | Factory Direct Pricing",
];

function truncateMeta(text: string, max: number): string {
  if (text.length <= max) return text;
  const trimmed = text.slice(0, max - 3);
  const lastSpace = trimmed.lastIndexOf(" ");
  return `${lastSpace > 40 ? trimmed.slice(0, lastSpace) : trimmed}...`;
}

function generateMetaTitle(keyword: string, location: string, variation: number): string {
  const base = `${keyword} in ${location}`;
  const candidates = titleSuffixes
    .map((s) => base + s)
    .filter((t) => t.length <= META_TITLE_MAX);
  // Prefer titles that land in the ideal 50–60 band (rotated by variation for
  // uniqueness); otherwise use the longest title that still fits under 60.
  const inRange = candidates.filter((t) => t.length >= 50);
  if (inRange.length) return inRange[variation % inRange.length];
  if (candidates.length) return candidates.reduce((a, b) => (b.length > a.length ? b : a));
  return truncateMeta(base, META_TITLE_MAX);
}

// Same rules as the titles: no unverified superlatives ("Top-rated", "Leading", "India's
// trusted"), no warranty periods, no delivery promises ("on-time delivery") and no local
// presence ("local teams in <location>") — the
// company has its factory near Hosur and an office in Bengaluru only.
function generateMetaDescription(keyword: string, location: string, variation: number): string {
  const mainKeyword = `${keyword} in ${location}`;
  const templates = [
    `${mainKeyword} from a prefab manufacturer near Hosur. PUF insulated units, custom sizes & pan-India delivery to ${location}. Enquire today!`,
    // 2026-11-26: no "IS-grade", "ISO-grade", "15+ years", "from ₹1.5L", "site visit" or "fully
    // compliant" claims; none has evidence on record. Replacements use facts the site already states.
    `Looking for ${mainKeyword}? Material-based warranty, galvanized steel frames & full customization across ${location}. Call +91 9731897976 to discuss your requirement.`,
    `Need ${mainKeyword}? Factory-direct, priced on written quotation. Weatherproof PUF panels, on-site setup & expert support in ${location}. Call or WhatsApp us.`,
    `${mainKeyword} supplier with its own factory near Hosur. Galvanized frames, turnkey delivery & flexible layouts for every site in ${location}. Enquire now.`,
    `${mainKeyword} built to order. 50mm PUF insulation, MCB wiring & pan-India logistics to sites in ${location}. Request a quote.`,
    `Affordable ${mainKeyword} for contractors & builders. Quick install, relocatable design & PUF-insulated panels supplied across ${location}. Talk to us.`,
    `${mainKeyword} manufacturer with its own factory. Custom cabins, container offices & storage units delivered ready-to-use in ${location}. Call us today.`,
    `Reliable ${mainKeyword} for industrial & construction sites. Durable steel frame, thermal comfort & delivery throughout ${location}. Call today.`,
    `Get ${mainKeyword} at factory-direct prices. Modular design, material-based structural warranty & installation support serving ${location}. Contact us.`,
    `Quality ${mainKeyword} with fast turnaround. Dispatch in 7 working days, MCB-protected wiring & finishes for ${location} projects. Talk to our team.`,
    `${mainKeyword} solutions for every budget. Rental or ownership options, scalable layouts & after-sales support in ${location}. Learn more.`,
    `${mainKeyword} manufacturer & supplier. PUF sandwich panels, anti-corrosion coating & complete electrical fit-outs delivered across ${location}. Call now.`,
  ];

  return truncateMeta(templates[variation % templates.length], META_DESC_MAX);
}

function generateContent(
  keyword: string,
  location: string,
  locationData: { region: string; placename: string; position: string; icbm: string },
  categorySlug: string,
  variation: number
): SEOContent {
  const slugKeyword = keyword.toLowerCase().replace(/\s+/g, "-");
  const slugLocation = location.toLowerCase().replace(/\s+/g, "-");
  const canonicalUrl = `https://portableofficecabin.com/promotions/${slugKeyword}-in-${slugLocation}`;
  
  const mainKeyword = `${keyword} in ${location}`;
  const title = generateMetaTitle(keyword, location, variation);
  const metaDescription = generateMetaDescription(keyword, location, variation);
  const metaKeywords = `${keyword.toLowerCase()}, ${keyword.toLowerCase()} ${location.toLowerCase()}, ${keyword.toLowerCase()} manufacturer ${location.toLowerCase()}, ${keyword.toLowerCase()} supplier ${location.toLowerCase()}, prefab ${keyword.toLowerCase()} ${location.toLowerCase()}`;
  const h1 = mainKeyword;

  const content = generateUniqueContent(keyword, location, variation);
  
  const keyFeatures = [
    // Was "IS-grade materials for superior quality" (no mill certificates on record), 2026-11-26.
    `Factory-built at our own facility in Tamil Nadu`,
    `50mm PUF insulated panels for thermal comfort`,
    `Galvanized steel frame for corrosion resistance`,
    `Dispatch in 7 working days; transit to ${location} ${TRANSIT_RANGE} by delivery zone`,
    `Fully customizable layouts and finishes`,
    `Material-based structural warranty, as set out on our Warranty page`,
    `Pan-India delivery and installation support`,
  ];

  const faqs = generateUniqueFAQs(keyword, location, variation);
  
  const relatedProductLinks = categoryRelatedLinks[categorySlug] ?? [
    { name: "Portable Cabins", href: "/products/category/portable-cabins" },
    { name: "Container Offices", href: "/products/category/container-offices" },
    { name: "Site Office Containers", href: "/products/category/site-office-containers" },
    { name: "View All Products", href: "/products" },
  ];
  const cityLinks = CITY_LINKS_BY_PROMOTION[`${keyword}|${location}`];
  const relatedProductLinksForPage = cityLinks ? [...relatedProductLinks, ...cityLinks] : relatedProductLinks;

  return {
    keyword,
    location,
    imageAlt: mainKeyword,
    title,
    metaDescription,
    metaKeywords,
    h1,
    content,
    imageUrl: getPromotionImage(keyword, variation),
    keyFeatures,
    faqs,
    canonicalUrl,
    relatedProductLinks: relatedProductLinksForPage,
    geoRegion: locationData.region,
    geoPlacename: locationData.placename,
    geoPosition: locationData.position,
    icbm: locationData.icbm,
  };
}

export const seoPromotions: SEOContent[] = keywords.flatMap((keyword, idx) =>
  locations.map((location, locIdx) => generateContent(
    keyword.name,
    location.name,
    location,
    keyword.categorySlug,
    idx * 10 + locIdx
  ))
);

export function getSEOPromotion(keyword: string, location: string): SEOContent | undefined {
  return seoPromotions.find(
    promo =>
      promo.keyword.toLowerCase() === keyword.toLowerCase() &&
      promo.location.toLowerCase() === location.toLowerCase()
  );
}

export function getSEOPromotionBySlug(slug: string): SEOContent | undefined {
  const parts = slug.split("-in-");
  if (parts.length !== 2) return undefined;
  const keyword = parts[0].replace(/-/g, " ");
  const location = parts[1].replace(/-/g, " ");
  return getSEOPromotion(keyword, location);
}
