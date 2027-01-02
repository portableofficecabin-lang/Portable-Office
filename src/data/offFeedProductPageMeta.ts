/**
 * SEARCH-SNIPPET TITLE AND META DESCRIPTION FOR PRODUCT PAGES OUTSIDE THE MERCHANT FEED.
 *
 * Owner brief, 18 Dec 2026 (one draft SEO PR): a read-only audit of the live site on 17 Dec found
 * eight enquiry-only product pages whose meta description ran to 206–333 characters, because each
 * reused the owner's whole visible introduction (Google shows about 160), and eleven non-fed page
 * titles longer than 60 characters, most of them only because the page title was the Shopping
 * `feedTitle` with " | Portable Office Cabin" on the end. Two of those eleven (POC-DRDC-2010 and
 * POC-TCIC-2008) are not listed here: the owner-approved keyword names of 17 Dec give them titles of
 * 60 characters or fewer on their own branch, and an entry here would outrank those names.
 *
 * WHAT THIS CHANGES, for the SKUs below and only while each is OUTSIDE the Merchant feed:
 *   • `title`: the page <title> (og:title and twitter:title follow it). ≤ 60 characters, search term
 *     first, no brand suffix. It keeps the product's primary keyword and every number (size) of the
 *     title it replaces.
 *   • `description`: the meta description (og:description and twitter:description follow it), for a
 *     SKU that is NOT purchasable only. ≤ 160 characters, condensed from the owner's own introduction
 *     and catalogue record, with no ₹ figure: an enquiry-only page names no price in its snippet.
 *     A purchasable SKU keeps the price-bearing description buildProductPageMetadata() composes.
 *
 * WHAT IT DOES NOT CHANGE: the H1 and all visible copy; productSEO `description`, which stays the
 * owner's full introduction and is still the Product/Service JSON-LD description; the Shopping
 * `feedTitle` and the Merchant feed; prices, availability, images, URLs, canonicals, robots, cart,
 * checkout and payment.
 *
 * RULES (enforced by offFeedProductPageMeta.test.ts):
 *   • An entry applies only while its SKU is outside the Merchant feed, judged by the feed route's
 *     own rule (feedEligible() minus FEED_EXCLUSIONS). A SKU released to the feed stops using its
 *     entry at once and follows productPageTitles.ts; delete the entry in that release PR.
 *   • One source per page: no SKU here has an entry in productPageTitles.ts or heldProductPageMeta.ts.
 *   • Every word comes from the page's own record or introduction. No certification, warranty,
 *     lifespan, delivery-time, city or price wording, and none of the search terms another page owns
 *     (no keyword cannibalisation, owner rule 2026-11-05).
 *   • The six descriptions for the pages renamed on 17 Dec (ids 49, 50, 52, 53, 54, 56) do not name
 *     the product, so each reads correctly under the current name and the approved new one.
 */

import { feedEligible } from "@/data/productCommerce";
import { feedExclusionFor } from "@/data/merchantFeedPolicy";

export interface OffFeedProductPageMeta {
  /** Website <title>: ≤ 60 characters, search term first, no " | Portable Office Cabin" suffix. */
  title?: string;
  /** Meta description: ≤ 160 characters, no ₹ figure; used only while the SKU is not purchasable. */
  description?: string;
}

export const OFF_FEED_PRODUCT_PAGE_META: Readonly<Record<string, OffFeedProductPageMeta>> = {
  /* ── Enquiry-only pages: the meta description was the whole introduction (206–333 characters) ── */
  "POC-SSC": {
    description:
      "Furnished sleeping cabin for site crews: 20 × 10 ft for six people or 30 × 10 ft for eight, with steel bunk beds, mattresses, lockers and electrical fittings.",
  },
  "POC-CWS": {
    description:
      "Three prefabricated buildings for sleeping rooms, dining and washrooms, planned as one site layout, with routes and utility connections set before delivery.",
  },
  "POC-WDH": {
    description:
      "Mess room for construction and industrial crews, with fixed bench seating, a serving counter and handwash provision: a 20 × 10 ft cabin or a 40 × 12 ft hall.",
  },
  "POC-PTSB-4010": {
    description:
      "40 × 10 ft (400 sq ft) prefab washroom block with separate men’s and ladies’ sections, each with its own entrance. Toilet-only or toilet-plus-shower layout.",
  },
  "POC-TCIC-2008": {
    description:
      "Lockable 20 × 8 ft steel tool room with five-tier shelving, two lockable mesh cages and a shuttered tool issue counter, for factories and construction sites.",
  },
  "POC-DRDC-2010": {
    description:
      "Insulated 20 × 10 ft driver rest cabin with a steel bench, phone charging points and a dispatch counter in one room, for warehouses, transport yards and depots.",
  },
  "POC-SITC-3012": {
    // Portable Training Room Cabin (id 55): its introduction, the meta description until now, is 205 characters.
    description:
      "30 × 12 ft insulated training cabin with a PPE demonstration area, classroom seating and a trainer’s station, for new-worker inductions and toolbox talks.",
  },
  "POC-LC-120G2": {
    // Was "120 × 24 ft G+2 Labour Colony for Sites with Limited Ground Space" (65).
    title: "120 × 24 ft G+2 Labour Colony for Sites with Limited Space",
    description:
      "120 × 24 ft G+2 labour colony block: 8,640 sq ft over three floors on a 2,880 sq ft footprint, for metro depots, ports, refineries and township projects.",
  },
  "POC-WA-G1": {
    // Was "G+1 Workmen Accommodation: 40, 60, 80, 90, 100 and 120 × 24 ft | Portable Office Cabin" (86).
    // All six of the owner's sizes stay in the title (owner, 2026-12-14/16).
    title: "G+1 Workmen Accommodation: 40, 60, 80, 90, 100, 120 × 24 ft",
    description:
      "Two-storey (G+1) modular workmen accommodation: sleeping rooms upstairs, with extra rooms, dormitories, kitchen, dining, storage or a supervisor’s room below.",
  },

  /* ── Titles only: the Shopping title plus " | Portable Office Cabin" ran to 65–117 characters ── */
  // Buying guides (enquiry-only, held by FEED_EXCLUSIONS as information pages).
  "POC-CC-GUIDE": { title: "Cargo Container Corten & Mild Steel for Freight & Storage" },
  "POC-CSC-GUIDE": { title: "Cargo Storage Container 20ft & 40ft for Industrial Storage" },
  // On-site RCC house construction (service, quote-only).
  "POC-CIB-RCC": { title: "Individual House Construction Cost & Specification" },
  // Purchasable but held out of the feed: the title only. Their price-bearing descriptions are unchanged.
  // Was "… 20ft x 8ft Corten Steel Container for Project Control Rooms | Portable Office Cabin" (117).
  "POC-SOC-CSPO": { title: "Construction Site Portable Office 20ft x 8ft Corten Steel" },
  "POC-SC-RENT": { title: "Shipping Container Rental 20ft & 40ft for Storage & Site Use" },
  "POC-SC-KRMG": { title: "Used 20 ft Shipping Container As-Is Grade" },
};

/** TRUE while the SKU is submitted to the Merchant feed: the feed route's rule (feedEligible() minus FEED_EXCLUSIONS). */
export function isInMerchantFeed(sku: string): boolean {
  return !feedExclusionFor(sku) && feedEligible().some((c) => c.sku === sku);
}

/** The entry for `sku`, or undefined when there is none OR the SKU is in the Merchant feed. */
export function offFeedProductPageMetaFor(sku: string | undefined): OffFeedProductPageMeta | undefined {
  if (!sku || isInMerchantFeed(sku)) return undefined;
  return OFF_FEED_PRODUCT_PAGE_META[sku];
}
