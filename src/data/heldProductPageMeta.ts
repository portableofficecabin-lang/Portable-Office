/**
 * WEBSITE <title> AND META-DESCRIPTION LEAD FOR PRODUCT PAGES THAT ARE NOT IN THE MERCHANT FEED.
 *
 * Owner brief, 4 Dec 2026: improve organic search and enquiries for the product pages held out of
 * the Google Merchant feed, without touching the Merchant session's records. Until this file, such a
 * page's <title> was its Shopping `feedTitle` plus " | Portable Office Cabin" (65–99 characters, cut
 * short in search results), and its meta description was the generic "<name> for <use>. <size>.
 * <price> …" line, which never said where a city-specific container page delivers.
 *
 * WHAT THIS CHANGES — for the SKUs below, and only while each is held by FEED_EXCLUSIONS
 * (merchantFeedPolicy.ts):
 *   • `title`: the page <title> (og:title / twitter:title follow it). ≤ 60 characters, search term
 *     first, no brand suffix. Omitted when the page already has a website title in
 *     productPageTitles.ts (Porta Cabin), which keeps priority.
 *   • `descriptionLead`: the opening of the meta description. buildProductPageMetadata() appends
 *     the price, the delivery window and the buy-online line from the commerce record, exactly as
 *     before, so the ₹ figure can never differ from the buy box, cart, checkout or JSON-LD.
 *
 * WHAT IT DOES NOT CHANGE: the H1 and the Product JSON-LD name (commerce h1Title / feedTitle), the
 * Merchant feed, prices, availability, condition, images, canonicals, robots, cart or checkout.
 *
 * RULES (enforced by heldProductPageMeta.test.ts):
 *   • only SKUs currently held out of the feed; a SKU released to the feed stops using its entry at
 *     once (its page title then follows productPageTitles.ts / its feed title, the Merchant rules),
 *     and the entry should be deleted in the release PR;
 *   • every fact comes from the SKU's own catalogue record (productCommerce size / material /
 *     bestFor / h1Title / feedTitle and products.ts specifications or description). Left out on
 *     purpose: size ranges, worker ranges, certifications (ISO, BIS, IS 800, NBC), "warranty", and
 *     any size for a SKU whose record says "Custom sizes", and any size or fitting that no quotation
 *     on file confirms (MS Container Office Cabin, VIP Container Office: owner review 2026-12-04);
 *   • a place is named only where the page's own record names it, and never a place that has its
 *     own page for the same product (no keyword cannibalisation, owner rule 2026-11-05): Hosur,
 *     Hoskote, Rajajinagar and Yeshwanthpur are deliberately absent, and a container entry never
 *     names a place that has its own shipping-container city page (checked against cityPages.ts);
 *   • no ₹ figure in the lead (the price comes from the commerce record).
 *
 * Not listed: every fed SKU, and the held SKUs that another PR redefines, so that a title or lead
 * written from the old record cannot outlive it: POC-SC-KRMG (Merchant PR #408 changes the unit
 * sold), POC-SOC-CSPO (a Merchant draft makes it the SOC-20ST build, owner decision 2026-12-08) and
 * POC-WA-G1 (PR #431, owner decision 2026-12-08: enquiry-only, and #431 owns every WA-G1 change).
 * Their pages keep the title and description they have today, or get them from that PR.
 */

import { feedExclusionFor } from "@/data/merchantFeedPolicy";

export interface HeldProductPageMeta {
  /** Website <title>, ≤ 60 characters, no " | Portable Office Cabin" suffix. */
  title?: string;
  /** First sentence of the meta description, ending in a full stop. No ₹ figure. */
  descriptionLead: string;
}

export const HELD_PRODUCT_PAGE_META: Readonly<Record<string, HeldProductPageMeta>> = {
  /* ── Cabins and offices held for photos or configuration ─────────────────────────────────── */
  "POC-CO-GEN": {
    title: "Container Office 25 ft x 14 ft in MS Steel for Project Sites",
    descriptionLead: "25 ft x 14 ft container office in high-tensile MS steel, built for project site offices.",
  },
  "POC-CO-MSCO": {
    // No size: no quotation on file confirms the record's 15 ft x 10 ft (owner review 2026-12-04).
    title: "MS Container Office Cabin, ISMB Frame, Insulated",
    descriptionLead: "MS container office cabin with an ISMB / ISMC frame and insulated walls, for site offices.",
  },
  // POC-PC-PORTA and POC-VIP-40 left this list on 2026-12-10 when their feed holds were lifted (owner's
  // image rule); their website titles now live in productPageTitles.ts like every fed SKU.
  "POC-SC-SECAB": {
    // Back on 2026-12-10, enquiry-only again: no size or fitting, because no record or written owner
    // confirmation defines the package (the 6 ft x 6 ft of 2026-12-09 came from a competitor's cabin).
    title: "Security Guard Cabin in MS Steel with PUF Insulation",
    descriptionLead: "Portable security guard cabin in MS steel with PUF insulation, for gates and watchman posts.",
  },
  // Enquiry-only and held from 2026-12-18 (owner's draft: multi-module buildings stay enquiry-only until
  // their complete delivery costs are confirmed). The titles are the website titles they had while fed
  // (productPageTitles.ts), unchanged, so the pages keep the same <title>. An enquiry-only page uses its
  // own SEO description, not the lead below; the lead is kept for the day either is sold online again.
  "POC-MO-CNTR": {
    title: "Marketing Office Container Sales Gallery, 40 ft x 65 ft",
    descriptionLead: "Container marketing office for project launches: a 40 ft x 65 ft branded sales gallery compound.",
  },
  "POC-PMO-165": {
    title: "Prefab Marketing Office Sales Gallery, 165 ft x 58 ft",
    descriptionLead: "Prefabricated marketing office for large launches: a 165 ft x 58 ft sales gallery built to plan.",
  },

  /* ── Location container pages (each owns "shipping container" × its own place) ───────────── */
  "POC-SC-KRSH": {
    title: "Shipping Container in Krishnagiri, Refurbished 20 ft Premium",
    // Dharmapuri and Vellore (also in this SKU's delivery-area record) have their own
    // shipping-container city pages, so they are not named here.
    descriptionLead: "Refurbished 20 ft x 8 ft premium-grade Corten steel container for Krishnagiri and Rayakottai.",
  },
  "POC-SC-SIPCOT": {
    title: "Shipping Container for SIPCOT Estates, Refurbished 20 ft",
    descriptionLead: "Refurbished 20 ft industrial-grade container for SIPCOT Sriperumbudur, Oragadam and Gummidipoondi.",
  },
  "POC-SC-CHN": {
    title: "Used 20 ft Wind & Water Tight Container, Chennai Port",
    descriptionLead: "Used 20 ft wind & water tight container for Chennai Port, Ennore, Kattupalli, OMR and ECR sites.",
  },
  "POC-SC-NRSP": {
    title: "Shipping Container in Narsapura, Refurbished 20 ft",
    descriptionLead: "Refurbished 20 ft Corten steel container for Narsapura Industrial Area, Vemgal, Malur and NH-75.",
  },
  "POC-SC-PNYA": {
    title: "Shipping Container in Peenya, Used 20 ft Cargo-Worthy",
    descriptionLead: "Used 20 ft cargo-worthy Corten steel container for Peenya Industrial Area, 1st to 4th Phase.",
  },
};

/**
 * The entry for `sku`, or undefined when there is none OR the SKU is no longer held out of the feed
 * (a released SKU follows the Merchant page-title rules in productPageTitles.ts at once).
 */
export function heldProductPageMetaFor(sku: string | undefined): HeldProductPageMeta | undefined {
  if (!sku || !feedExclusionFor(sku)) return undefined;
  return HELD_PRODUCT_PAGE_META[sku];
}
