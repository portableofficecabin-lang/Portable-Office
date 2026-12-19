/**
 * WEBSITE <title> FOR THE MERCHANT-FED PRODUCT PAGES — kept SEPARATE from the Google Shopping title.
 *
 * Owner decision, 30 Nov 2026: "separate the 28 website page titles from their Google Shopping feed
 * titles". Until then a fed product's page <title> WAS its feed title (productCommerce `feedTitle`),
 * so every one of the 28 ran to 72–113 characters, including the " | Portable Office Cabin" suffix,
 * and was cut short in search results. The page title must stay ≤ 60 characters, while the
 * Shopping title is long on purpose, so the two can no longer share one string.
 *
 * WHAT THIS CHANGES — the page <title> (and og:title / twitter:title, which buildPageMetadata derives
 * from it) for the SKUs below, nothing else.
 *
 * WHAT IT DOES NOT CHANGE (verified byte-for-byte when this was introduced; keep it that way):
 *   • the Merchant feed — <g:title> is still `feedTitle` (app/api/merchant-feed/route.ts);
 *   • the Product JSON-LD name — still `feedTitle` for a purchasable SKU (structured-data.ts);
 *   • URLs, canonicals, robots, prices, cart, checkout, the H1 and every other on-page text.
 *
 * RULES FOR AN ENTRY (enforced by productPageTitles.test.ts):
 *   • keyed by SKU, which is the feed's <g:id>, and only for a SKU that is currently feed-eligible;
 *   • ≤ 60 characters, search term first, no " | Portable Office Cabin" suffix;
 *   • different from the feed title and unique across product pages (productPageMeta.test.ts);
 *   • ONLY verified facts for THAT SKU's fixed-price configuration: every word comes from its own
 *     catalogue record (productCommerce size / material / bestFor / h1Title and products.ts
 *     specifications). A dimension or material is named only when the priced configuration states it.
 *     Left out on purpose (2026-11-30 owner review): "ISO", "BIS Certified", "IS 800", "Stackable",
 *     "360 Degree Visibility", "50-500 Workers", "G+1 and G+2", size ranges, panel types or thicknesses
 *     offered as options, and anything on a "Custom sizes" SKU whose priced unit is not stated.
 * A fed SKU WITHOUT an entry keeps the previous behaviour: its page title is its feed title.
 */
export const PRODUCT_PAGE_TITLES: Readonly<Record<string, string>> = {
  "POC-PC-20EX": "Executive Portable Cabin 20ft x 10ft PUF Insulated",
  "POC-PSC-1010": "Portable Shop Cabin 10 ft x 10 ft with Glass Front",
  "POC-PC-MSPC": "MS Portable Cabin for Site Offices",
  "POC-CSC-2040": "Storage Container 20ft Corten Steel for Secure Site Storage",
  "POC-PC-PREFAB": "Prefabricated Portable Cabin, Galvanized MS Frame",
  "POC-SC-40HC": "Shipping Container 20ft GP Corrugated Steel for Storage",
  "POC-CC-FS": "Cargo Container for Sale, Used 20ft Corten Steel",
  "POC-PC-OFFICE": "Office Portable Cabin, Mild Steel Frame, Insulated",
  "POC-LH-STAFF": "Prefab Labour Hutment for Worker & Staff Accommodation",
  // 2026-12-04: the priced 20 × 20 ft configuration. "Insulated" was dropped because the panel core
  // is confirmed in the written quotation.
  "POC-PC-PPCB": "Prefab Porta Cabin 20 × 20 ft (400 sq ft), Two Modules",
  "POC-LH-WORKER": "Labour Hutment Galvanized Steel for Worker Accommodation",
  "POC-PC-CABPORT": "Sandwich Panel Portable Cabin for Site Offices",
  "POC-CO-CABIN": "Modular Office Cabin with Glass Partitions",
  "POC-SOC-SPOC": "Steel Office Container, Insulated, for Site Offices",
  "POC-CSC-PINK": "Pink Cargo Storage Container 20ft x 8ft for Kiosks & Cafes",
  "POC-SOC-20ST": "Standard Site Office Container 20ft x 8ft Corten Steel",
  "POC-PC-40BH": "Portable Cabin 40ft Bunkhouse with Bathroom",
  "POC-CO-40MD": "Modern Container Office 40ft x 8ft for Workspaces",
  "POC-PT-4UT": "Portable Toilet Block 20ft 4-Unit for Construction Sites",
  "POC-SC-6GD": "Guard Security Cabin 20ft x 10ft with 4-Side Glass Windows",
  "POC-PC-PORTA": "Porta Cabin 40ft x 12ft MS Steel for Offices & Accommodation",
  // Fed from 2026-12-10 (owner's image rule lifted their holds); titles carried over from heldProductPageMeta.ts.
  // (POC-SC-SECAB and POC-WA-G1 were here for part of 2026-12-10; both are enquiry-only and held again.
  // SECAB's title is back in heldProductPageMeta.ts; WA-G1's page title is its feed title, as under #431.)
  "POC-VIP-40": "VIP Container Office for Executive Site Offices",
  "POC-PH-2BHK": "Family Prefab Home 2BHK Light Gauge Steel",
  "POC-PH-3LUX": "Luxury Prefab Villa G+1 3BHK for Residential Use",
  "POC-LC-PREFAB": "Prefab Labour Colony G+2, 80 ft x 24 ft",
  "POC-SOC-MFR": "Site Office Container Manufacturers — MS Frame, Insulated",
  "POC-SC-CARGO": "Cargo Shipping Container 20 ft Corten Steel for Storage",
  // POC-MO-CNTR and POC-PMO-165 left this list on 2026-12-18 (owner's draft: both enquiry-only and held).
  // Their website titles moved, unchanged, to heldProductPageMeta.ts, so the pages keep the same <title>.
};

/** The website <title> for a SKU, or undefined when the page should keep its feed title. */
export function productPageTitleFor(sku: string | undefined): string | undefined {
  return sku ? PRODUCT_PAGE_TITLES[sku] : undefined;
}
