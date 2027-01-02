// "Application" (use-case) text per product category, shown on every product
// detail page. Keyed by categorySlug. Falls back to a generic line for any
// category not listed so the field is never empty.

export const productApplications: Record<string, string> = {
  "portable-cabins":
    "Construction site offices, security cabins, on-site accommodation, ticket counters, retail kiosks & temporary offices",
  "site-office-containers":
    "Construction & infrastructure site offices, project management rooms, supervisor cabins & on-site meeting spaces",
  "container-offices":
    "Corporate workspaces, startup & co-working offices, project offices & branded retail outlets",
  "prefab-homes":
    "Farmhouses, resorts, weekend homes, staff quarters, guest houses & holiday cottages",
  /* Added 2026-09-07. Without this entry the category fell through to the generic fallback
     ("Site offices, accommodation, storage & modular building solutions across India"), which
     described the factory-built range rather than the civil work actually sold here — a visible
     contradiction on /products/construction-individual-building. */
  "home-construction":
    "Individual houses, duplexes, G+1 to G+5 homes, villas, added floors, renovations & extensions on the owner's own plot",
  "portable-toilet-cabins":
    "Construction sites, public events, exhibitions, parks, highways & industrial facilities",
  "security-cabins":
    "Factory & apartment gates, parking lots, toll plazas, industrial estates & residential complexes",
  "cargo-storage-shipping-containers":
    "Material & equipment storage, warehousing, logistics, site stores & secure on-site storage",
  "g1-workmen-accommodation":
    "Construction labour housing, industrial workforce accommodation, mining & infrastructure project camps",
  "labour-colony":
    "Large project worker housing, construction labour colonies, infrastructure & industrial site camps",
  "bunker-bed-container-cabin":
    "Worker dormitories, labour accommodation, site camps & temporary workforce housing",
  "prefab-building":
    "Project sales galleries, marketing offices, site admin blocks, multi-storey offices & permanent-feel commercial spaces",
  "peb-building":
    "Warehouses, factories, godowns, workshops & commercial buildings",
  "storage-shed":
    "Equipment storage, material godowns, inventory warehousing & industrial storage",
  "fabrication":
    "Structural steelwork, industrial fabrication, custom metal structures & site-specific builds",
  "upvc-windows-doors":
    "Cabins, prefab homes, offices & residential / commercial buildings",
  "modular-furniture":
    "Offices, site cabins, accommodation units & workspaces",
};

/**
 * Per-product overrides, keyed by canonical product slug, for a product whose use is not the one
 * its category describes. The Container Cafe & Restaurant is filed under Portable Cabins, whose
 * line ("Construction site offices, security cabins…") would misdescribe it; the text below is
 * the five formats from its own content document.
 */
const productApplicationsBySlug: Record<string, string> = {
  "container-cafe-restaurant":
    "Takeaway kiosks, dine-in cafes, container restaurants, two-storey & rooftop cafes and food court clusters",
  // Owner decision (2026-10-20): the Portable Cabins line ("Construction site offices, security
  // cabins…") misdescribed the shop cabin.
  "portable-shop-cabin": "Retail shops, kiosks and ticket counters",
  // Owner's page copy (2026-12-15): the Portable Cabins line would misdescribe a sleeping cabin.
  "standalone-sleeping-cabin": "Furnished sleeping space for small crews on site",
  // Owner's page copy (2026-12-17): the Portable Cabins line would misdescribe a dining hall.
  "prefab-workmen-dining-hall": "Mess rooms for construction and industrial crews",
  // Owner's page copy (2026-12-17): the toilet category's line (public events, exhibitions, parks, highways)
  // would misdescribe a men's-and-ladies' washroom block for site crews; this one is drawn from the copy.
  "prefab-toilet-shower-block-40x10": "Site crews that need separate men’s and ladies’ washrooms, with showers to wash and change after a shift",
  // Owner's page copy (2026-12-17): the cargo category's line (warehousing, logistics) would misdescribe a
  // staffed tool room with an issue counter; this one is drawn from the copy.
  "tool-crib-issue-counter-container": "Tool rooms for factory maintenance teams and construction sites, for issuing, returning and securing tools",
  // Owner's page copy (2026-12-17): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a driver waiting room with a dispatch counter; this one is drawn from the copy (matched to
  // the views, 2026-12-22).
  "driver-rest-dispatch-cabin": "Driver waiting rooms with a dispatch counter, for warehouses, transport yards, depots and freight terminals",
  // Owner's page copy (2026-12-18): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a laundry room; this one is drawn from the copy's "Suitable applications".
  "prefab-laundry-room-cabin": "Laundry and linen rooms for resorts, hostels, workforce accommodation sites and healthcare facilities",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a weighbridge operator's cabin; this one is drawn from the copy's introduction.
  "weighbridge-operator-cabin": "Operator cabins beside truck weighbridges, with the platform and weighing equipment in the operator’s line of sight",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a classroom; this one is drawn from the copy's introduction.
  "prefabricated-classroom": "Additional school classrooms for a new section or the next student intake",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a bakery outlet; this one is drawn from the copy's "Where it fits".
  "portable-bakery-outlet-cabin": "Street-facing bakery counters, first outlets for home bakers, and township, petrol station and highway sales points",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a library; this one is drawn from the copy's "Where it fits".
  "portable-school-library": "School libraries, departmental reading rooms and community libraries for villages, residential developments and clubs",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a camera monitoring room; this one is drawn from the copy's "Where it fits".
  "portable-cctv-monitoring-room-cabin": "Camera monitoring rooms for construction sites, factories, warehouses, logistics parks, townships and event venues",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a phone repair cabin; this one is drawn from the copy's "Where it fits".
  "portable-mobile-repair-shop-cabin": "First mobile phone repair outlets, service points beside electronics stores, and repair-and-accessories outlets at malls, markets, tech parks and bus stands",
  // Owner's page copy (2026-12-24): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a flower shop; this one is drawn from the copy's "Suitable Applications".
  "portable-flower-shop": "Florists, bouquet makers and garland businesses, and flower counters at temple and hospital entrances, wedding and function halls, nurseries, residential townships and markets",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a computer lab; this one is drawn from the copy's introduction.
  "portable-computer-lab": "Fitted computer labs with 20 workstations for schools, colleges and skill centres",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a maintenance workshop; this one is drawn from the copy's introduction.
  "portable-maintenance-workshop": "Equipment servicing, mechanical repairs and routine maintenance at industrial facilities, construction projects, mining operations and infrastructure sites",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a ticket counter; this one is drawn from the copy's "Where it fits".
  "portable-ticket-counter-cabin": "Ticket sales at parks, resorts and visitor attractions, and payment collection at car parks, exhibitions and event entrances",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a first aid room; this one is drawn from the copy's "Where it fits".
  "portable-first-aid-room-cabin": "First aid rooms for construction sites, factories, warehouses, quarries and plantations, and sick rooms for schools, hostels and event venues",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a salon; this one is drawn from the copy's "Where it fits".
  "portable-salon-cabin": "First salons, neighbourhood grooming outlets, resort and club salons, and township services",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a glass-front showroom; this one is drawn from the copy's "Where it fits".
  "portable-retail-showroom": "Roadside showrooms for tiles and sanitaryware, two-wheeler and EV displays, furniture and appliance outlets, and site sales galleries",
  // Owner's page copy (2026-12-18): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a guest check-in cabin; this one is drawn from the copy.
  "resort-reception-cabin": "Guest check-in and arrival points for resorts, farm stays, campsites and visitor sites",
  // Owner's page copy (2026-12-19): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a panel room; this one is drawn from the copy's introduction.
  "electrical-control-room-cabin": "Electrical control rooms for LT panels, motor control centres (MCCs) and distribution boards",
  // Owner's page copy (2026-12-23): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a glass office; this one is drawn from the copy's "Where it fits".
  "portable-glass-office-cabin": "Client-facing offices at project locations, workspaces beside factories and warehouses, consultants’ offices and college or hospital administration",
  // Owner's page copy (2026-12-24): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a restaurant; this one is drawn from the copy's "Applications".
  "portable-restaurant-cabin": "Highway restaurants and dhabas, family restaurants, resorts and farm stays, food franchise outlets and catering businesses",
  // Owner's page copy (2026-12-24): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a cloud kitchen; this one is drawn from the copy's "Applications".
  "portable-cloud-kitchen": "Cloud kitchen and delivery-only food businesses, catering and tiffin services, central food preparation units, food franchises and corporate or industrial meal preparation",
  // Owner's page copy (2026-12-24): the Portable Cabins line (site offices, security cabins, kiosks) would
  // misdescribe a coffee shop; this one is drawn from the copy's "Applications".
  "container-coffee-shop": "Independent and franchise coffee shops and takeaway coffee outlets at petrol stations, campuses, shopping complexes, hospitals, resorts and highway properties",
};

/** Application/use-case text for a product (slug override first), then its category, then a safe generic fallback. */
export function getProductApplication(categorySlug: string, productSlug?: string): string {
  return (
    (productSlug ? productApplicationsBySlug[productSlug] : undefined) ||
    productApplications[categorySlug] ||
    "Site offices, accommodation, storage & modular building solutions across India"
  );
}

/**
 * CATALOGUE MODULES (docs/catalogue-modules.md): each product module's own application line, by slug,
 * attached once while this file loads. A module can never replace an entry above: the attach throws on a key
 * that is already present. Like every import, this one is hoisted.
 */
import { attachCatalogueEntries, catalogueApplications } from "@/catalogue/index";
attachCatalogueEntries(productApplicationsBySlug, catalogueApplications(), "productApplications.ts productApplicationsBySlug");
