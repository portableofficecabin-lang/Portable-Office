/**
 * ══════════════════════════════════════════════════════════════════════════════════════════════
 *  MERCHANT CENTER FEED POLICY — which purchasable SKUs may be ADVERTISED, and with which images.
 * ══════════════════════════════════════════════════════════════════════════════════════════════
 *
 * TWO DIFFERENT QUESTIONS, DELIBERATELY KEPT APART:
 *
 *   1. "Can a customer buy this online?"      → `isPurchasable()` / `feedEligible()` in
 *                                               productCommerce.ts. Commerce identity, price and
 *                                               stock. NOTHING in this file affects that.
 *   2. "May we submit it to Google Shopping?" → THIS FILE.
 *
 * Since the Aug 2026 sitewide "Buy Now" decision every SKU answers YES to (1) — all 41 are
 * purchasable on-site. Being purchasable does NOT make a product advertisable: Google judges the
 * IMAGE, the landing copy and whether the offer is one exact, deliverable, fixed-price
 * configuration. This account has already been suspended once for misrepresentation, so the feed
 * carries exactly the item set that was reviewed and approved, and a SKU joins it only after its
 * own review passes.
 *
 * THE ONLY WAY A SKU LEAVES THE FEED IS AN ENTRY BELOW. The feed route contains no product list
 * and no per-SKU branching — it iterates `feedEligible()` and consults this policy. Add a product
 * to the catalog and it is fed automatically; add it here and it is held back, with the reason
 * printed in the build log.
 *
 * TO FEED A HELD-BACK SKU: delete its entry. Before doing so, confirm all four:
 *   • one exact deliverable configuration at one fixed GST-inclusive price;
 *   • a clean product image — a photograph OR a render — with no baked-in text, banner, watermark
 *     or brand wordmark over the unit, showing the kind of unit sold. A camera photograph is NOT
 *     required (owner, 2026-12-10: "i also use the ai images without logo or water mark"; the
 *     2026-12-04 camera-photo bar was the owner's own and is withdrawn). Never alter an image's
 *     provenance metadata and never present a render as a photograph;
 *   • landing copy carrying no second price signal (no "starting from", no ₹ figure in prose);
 *   • `node scripts/merchant-url-audit.mjs` passes for its URL.
 */

/** Why a purchasable SKU is nevertheless held out of the Shopping feed. */
export type FeedExclusionCategory =
  /** The only available image carries baked-in text, a logo or a watermark over the product, or
   *  shows a different kind of building from the one sold. (NOT "no camera photo": owner, 2026-12-10.) */
  | "image-policy"
  /** Not a Shopping product at all: a rental, or an informational / guide page. */
  | "not-a-product"
  /** A city / location landing page — the same unit sold from a second URL. */
  | "city-page"
  /** Purchasable on-site, but the per-SKU spec + image review has not been done yet. */
  | "pending-review"
  /** The owner has confirmed it is the same product as a fed SKU, sold from a second URL: Google
   *  gets one offer, under the other SKU's already-submitted id. */
  | "duplicate"
  /** Deliberately submitted to Merchant Center by hand; feeding it too would duplicate the offer. */
  | "manual-submission";

export interface FeedExclusion {
  category: FeedExclusionCategory;
  /** Printed in the build log when the SKU is skipped. Say what must change to lift it. */
  reason: string;
}

/**
 * ── THE EXCLUSION LIST ────────────────────────────────────────────────────────────────────────
 * One entry per held-back SKU. Grouped by category purely for reading; order is irrelevant.
 */
export const FEED_EXCLUSIONS: Readonly<Record<string, FeedExclusion>> = {
  /* ── Image policy: no compliant photograph exists yet ────────────────────────────────────────
   * Verified by eye against the live server, 2026-07. Google disapproves a product image carrying
   * promotional or brand TEXT over the product. (Genuine, incidental container ID markings on a
   * real container photo are NOT a violation and are left alone.) The page stays live and
   * indexable throughout — only the Shopping offer pauses until clean photography is supplied. */
  /* POC-SOC-CSPO (Construction Site Portable Office) — now held as a DUPLICATE, not for its image.
   * Owner, 2026-12-08: it is the same build as the Standard Site Office Container (POC-SOC-20ST,
   * fed): 20 ft x 8 ft x 8.5 ft Corten steel container, 50 mm rockwool, now at the same basePrice
   * 340000 (₹4,01,200 incl. GST). POC-SOC-20ST, already submitted, stays the ONE Shopping offer and
   * keeps its id; feeding this SKU too would put a second identical offer into Shopping from a
   * second URL. (The old "SITE OFFICE text" reason was stale: the page and card image is the
   * text-free render construction-site-portable-office-site-office.webp.) The page stays live,
   * indexable and purchasable. */
  "POC-SOC-CSPO": {
    category: "duplicate",
    reason:
      "same product as POC-SOC-20ST (owner, 2026-12-08): one Merchant offer is kept under the "
      + "already-submitted id POC-SOC-20ST, which states the same 20 ft x 8 ft x 8.5 ft Corten build at "
      + "basePrice 340000 (₹4,01,200 incl. GST). Keep this entry while both pages are live.",
  },
  "POC-CO-MSCO": {
    category: "image-policy",
    reason: "only image has an embedded 'MST' logo — supply a clean image of the cabin without it",
  },
  /* RELEASED 2026-12-10 (owner's image rule, see the header): POC-VIP-40 (the owner's own five renders,
   * lettering removed in #438) and POC-PC-PORTA (40 ft x 12 ft, clean "-v2" renders). Each was held
   * only for lacking a camera photograph of the unit; none of their images carries text, a logo or a
   * watermark. (POC-SC-SECAB and POC-WA-G1 were released with them and are held again below; POC-VIP-40
   * and POC-PC-PORTA are held again further down, for image accuracy — #452.) */
  /* POC-SC-SECAB: fed 2026-12-10 (6c5f235c) as the 6 ft x 6 ft cabin at ₹84,960, then held again the
   * same day — not for its images but for its PACKAGE (owner, 2026-12-10: restore enquiry-only if the
   * 6 x 6 ft package, its included fittings and the price are unconfirmed; they are). The page is
   * enquiry-only (priceConfirmed: false in productCommerce.ts), so feedEligible() refuses it as well;
   * this entry is the second layer. */
  "POC-SC-SECAB": {
    category: "pending-review",
    reason:
      "held until the owner confirms in writing the exact sale package — size, included fittings and the "
      + "GST-inclusive price (owner, 2026-12-10). Then restore priceConfirmed with that package on the page "
      + "and lift this hold only with Merchant approval",
  },

  /* ── TEMPORARILY HELD AGAIN 2026-12-10: the image does not show the unit sold ──────────────────
   * Owner's review of the nine offers fed by 6c5f235c (#452). The
   * owner's rule stands: a clean render, AI-generated or not, is a valid feed image when it depicts
   * the configuration being sold and the served file keeps any AI metadata it carries. These holds
   * are about PRODUCT ACCURACY, not provenance: Google judges the feed image against the offer it
   * advertises, and each image below shows a smaller unit than the one this SKU sells. Sizes are
   * scaled from a 7 ft door or an 8.5 ft wall in each image. Feed-only: each page stays live,
   * indexable and purchasable at the same price with the same images; only the Shopping offer pauses.
   * To lift one: wire in an image of the unit sold (photograph or render), confirm it against the
   * spec, then delete the entry. The other seven of the nine (POC-SC-SECAB, POC-WA-G1 and the five
   * POC-CO sizes) were made enquiry-only by #453, not here. */
  "POC-PC-PORTA": {
    category: "image-policy",
    reason:
      "every image shows a glazed garden studio about 22-26 ft wide (flat roof, full-height glazing "
      + "without grills, furnished bedroom and kitchen), not the 40 ft x 12 ft x 9 ft MS cabin sold "
      + "(sloped PPGI roof, grilled windows). The four AI concept views on the reference-photos branch "
      + "show a cabin about 27-28 ft long. Supply an image of a 40 ft x 12 ft unit, then remove this entry",
  },
  "POC-VIP-40": {
    category: "image-policy",
    reason:
      "all five renders show one converted 20 ft shipping container, not the 40 ft x 14 ft x 9 ft unit "
      + "sold. Supply an image of a 40 ft x 14 ft unit, then remove this entry",
  },

  /* ── Not a Shopping product ──────────────────────────────────────────────────────────────── */
  "POC-SC-RENT": {
    category: "not-a-product",
    reason: "monthly rental charged as a one-time booking on-site — a recurring charge is never a GMC product offer",
  },
  "POC-CC-GUIDE": {
    category: "not-a-product",
    reason: "informational guide page, not a single purchasable unit",
  },
  "POC-CSC-GUIDE": {
    category: "not-a-product",
    reason: "informational guide page, not a single purchasable unit",
  },

  /* ── City / location landing pages ───────────────────────────────────────────────────────────
   * Each sells the same container from a location-specific URL. Feeding them would submit the
   * same unit several times over; one exact unit/config must be defined per page first. */
  /* POC-SC-KRMG: defined 2026-12-03 (owner, PR #408) as one used 20 ft × 8 ft × 8 ft 6 in container in as-is
   * grade, its own grade and price, with a 12-month warranty on the structure. Still held: a used single unit's
   * listing must show that unit (the owner's unit-photo rule; the 2026-12-10 image rule above covers new-build
   * products), and its gallery is the four AI concept views of #441, which are website only. Owner, 2026-12-15:
   * keep it out of the feed until a verified photo of the unit is its first gallery image, then remove this entry
   * (it is fed as "used", src/data/productCondition.ts). */
  "POC-SC-KRMG": {
    category: "pending-review",
    reason:
      "used single unit: the listing must show this unit, but its only images are AI concept views (#441, website "
      + "only). Make a verified photo of the unit the first gallery image, then remove this entry",
  },
  "POC-SC-KRSH": { category: "city-page", reason: "city landing page — define one exact unit/config before feeding" },
  "POC-SC-SIPCOT": { category: "city-page", reason: "city landing page — define one exact unit/config before feeding" },
  "POC-SC-CHN": { category: "city-page", reason: "city landing page — define one exact unit/config before feeding" },
  "POC-SC-NRSP": { category: "city-page", reason: "city landing page — define one exact unit/config before feeding" },
  // Owner, 2026-12-08 (PR #432): the Peenya page sells POC-CC-FS's offer (sellsProductId), so this
  // SKU is kind "location" and never feed-eligible; the hold stays as a second layer. One feed entry.
  "POC-SC-PNYA": { category: "city-page", reason: "location page — sells the POC-CC-FS offer; never fed separately" },

  /* ── Awaiting the per-SKU spec + image review (Aug 2026 Buy Now batch) ────────────────────────
   * RELEASED 2026-08-18 after review, at the owner's confirmed fixed GST-inclusive prices (each
   * verified to equal sellPrice(basePrice) exactly, so no price data changed):
   *   POC-SC-CARGO  POC-SOC-MFR   POC-CO-GEN ₹14,16,000   POC-PH-2BHK ₹21,24,000
   *   POC-WA-G1 ₹23,60,000        POC-PH-3LUX ₹42,48,000
   *   POC-MO-CNTR ₹84,00,000 (with an image drop, below)  POC-PMO-165 ₹1,16,00,000
   * Each was checked for: a clean primary photo, a title and description free of any price claim,
   * and a feed image URL that is stable (a public path, not a bundler-hashed asset).
   * Later: POC-WA-G1 went enquiry-only (#431, #453). POC-MO-CNTR and POC-PMO-165 go enquiry-only in
   * the owner's 2026-12-18 draft (multi-module buildings, delivery not chargeable online), so
   * feedEligible() drops them through productCommerce.ts (priceConfirmed false), not through a hold
   * here; the POC-MO-CNTR image drop below stays for the day it is sold online again. */
  /* POC-CO-GEN — RE-HELD 2026-08-18 after image confirmation.
   * The five renders are clean (no baked-in text, logo or watermark) but they do not depict the
   * product as listed: all five show one dark timber/composite-clad module with a fully glazed
   * front, standing on paving in a landscaped garden. The listing sells a "Container Office
   * 25ft x 14ft HIGH-TENSILE MS STEEL for Project Sites". Cladding material and setting both
   * contradict the copy, and Google judges the image against the landing page, not only against
   * its own image rules. Release once a render of the actual MS steel unit is supplied. */
  "POC-CO-GEN": {
    category: "image-policy",
    reason:
      "ONE issue remaining (was two). RESOLVED 2026-08-21: the owner confirmed this SKU is the "
      + "25 ft x 14 ft configuration, and it is now catalogued as that size of the Container Office "
      + "Cabin family (src/data/productFamilies.ts). Its commerce record states 'Size: 25 ft x 14 ft' "
      + "with no range and no unconfirmed height, so the old 'the spec table offers a RANGE' blocker "
      + "is gone. STILL BLOCKING: the images are clean but not product-accurate — all five show a "
      + "timber/composite-clad garden module, while the listing sells a high-tensile MS steel "
      + "container office for project sites. Fix: supply a photograph or render of the actual MS "
      + "steel unit and delete this entry. NOTE public/images/products/container-office-1..5.webp "
      + "are owner-supplied, watermark-free steel container-office renders that look like the right "
      + "subject — they are NOT wired in yet because it has not been confirmed which size (if any) "
      + "they depict. Two catalogue rows in products.ts also still carry the old ranges "
      + "('Sizes Available: 20ft x 8ft / 40ft x 8ft / Custom', 'Floor Area: 160-320+ sq ft') and "
      + "one unconfirmed 'H 9 ft'; those are owner copy and need the owner's decision.",
  },

  /* POC-WA-G1 — HELD 2026-08-18 on the fixed-configuration audit, not on images (its render is
   * clean and representative). The listing does not describe one deliverable thing: "Configuration:
   * Single-storey & G+1 double-storey modular blocks" and "Capacity Range: 50-500+ workers per
   * colony", with no built-up area or overall dimension anywhere. One fixed price of ₹23,60,000
   * cannot honestly cover a 50-worker single-storey block AND a 500-worker G+1 camp. Compare
   * POC-LC-PREFAB, which solves exactly this by naming a "Priced Configuration" row; do the same
   * here and it can be released.
   * Fed 2026-12-10 (6c5f235c) after 1d13bc77 priced one 60 ft x 24 ft G+1 block; held again the
   * same day with the page back to enquiry-only (priceConfirmed: false, so feedEligible() refuses it
   * too) until the owner confirms the configuration, what it includes and its price. */
  "POC-WA-G1": {
    category: "pending-review",
    reason:
      "no single priced configuration — spec table offers single-storey OR G+1 for 50 to 500+ "
      + "workers with no built-up area. State one priced configuration (as POC-LC-PREFAB does) "
      + "before feeding a fixed price.",
  },

  /* POC-MO-CNTR and POC-PMO-165 — HELD 2026-12-18 (owner's draft: both enquiry-only). Fed from
   * 2026-08-18 at ₹84,00,000 and ₹1,16,00,000. Each is several loads with crane placement (the
   * 40 ft × 65 ft container compound) or days of on-site assembly (the 165 ft × 58 ft prefab
   * building), which the flat per-order PIN-zone charge and the ₹15,000 installation line cannot
   * cover. priceConfirmed is false in productCommerce.ts, so feedEligible() refuses both already;
   * this entry is the second layer, as for POC-WA-G1. */
  "POC-MO-CNTR": {
    category: "pending-review",
    reason:
      "enquiry-only (owner, 2026-12-18): multi-module compound; transport loads, crane placement and "
      + "installation are not chargeable online. Confirm the complete delivery and installation costs, "
      + "restore priceConfirmed and remove this entry.",
  },
  "POC-PMO-165": {
    category: "pending-review",
    reason:
      "enquiry-only (owner, 2026-12-18): knock-down building; truck loads and on-site assembly are not "
      + "chargeable online. Confirm the complete delivery and assembly costs, restore priceConfirmed and "
      + "remove this entry.",
  },

  /* Steel Portable Cabin (added 2026-09-04). Its six renders are clean — no baked-in text, logo
   * or watermark — and its landing copy carries no ₹ figure, so it fails neither of those tests.
   * It is held back for a different reason: at basePrice 440000 it is the SAME fixed offer as
   * POC-PC-MSPC (the identical cabin sold under its material name), and submitting both would
   * put two identical offers at ₹5,19,200 into Shopping from two URLs. Decide which of the two
   * is the Shopping offer — or differentiate the configurations — then delete this entry.
   * The page stays live, indexable and fully purchasable throughout. */
  "POC-PC-STEEL": {
    category: "pending-review",
    reason:
      "duplicate of POC-PC-MSPC: same basePrice 440000 (₹5,19,200 incl. GST) and same cabin, fed "
      + "from a second URL. Images and copy are feed-clean — pick ONE of the two SKUs for Shopping "
      + "(or give them distinct priced configurations) and remove this entry.",
  },

  /* POC-CSO-4010 (Container Site Office, 40 ft x 10 ft, 15 workstations) — RELEASED to the feed.
   * It was held as "manual-submission": the owner had submitted it to Merchant Center by hand.
   * Checked 2026-11-30 against all four release checks above: one configuration at one fixed
   * price (₹7,31,600 incl. GST); real photographs with no baked-in text; no second ₹ figure on its
   * page; and the merchant-url-audit checks for its URL (complete server HTML, JSON-LD price and
   * availability equal to the feed, Add to Cart in the server HTML, same result with ?srsltid).
   * The owner removes or confirms the absence of the hand-submitted item in Merchant Center
   * BEFORE this ships, so the account never holds two offers for this SKU. */
};

/**
 * ── PER-IMAGE DROPS (the product is still fed) ────────────────────────────────────────────────
 * When only SOME of a product's photos carry baked-in text, the offending files are removed from
 * the feed and the remaining clean ones are submitted. Gallery order is preserved, so the first
 * surviving clean image automatically becomes the primary `g:image_link`.
 *
 * Matched by FILENAME FRAGMENT against the resolved image URL. Feed-only: the product page, the
 * gallery, the JSON-LD and the files on disk are all untouched.
 */
export const FEED_IMAGE_DROPS: Readonly<Record<string, readonly string[]>> = {
  // 4 of 5 exterior shots carry a baked-in "MS PORTABLE CABIN" signboard; the interior is clean
  // and survives as the sole feed image.
  "POC-PC-MSPC": [
    "ms-portable-cabin-front",
    "ms-portable-cabin-side",
    "ms-portable-cabin-back",
    "ms-portable-cabin-angle",
  ],
  /* Reviewed 2026-08-18, all 8 images by eye. Two render a fictitious tenant's brand onto the
   * facade — "NORTHLINE / MARKETING · STRATEGY · BRAND" — which is both a baked-in wordmark and a
   * third party's name on our product. The other six (double-storey, elevation, interior,
   * gallery-hall, lounge-view, mezzanine) are clean, so dropping these two leaves a full gallery
   * and promotes the clean double-storey exterior to the primary image automatically. */
  "POC-MO-CNTR": [
    "marketing-office-main",
    "marketing-office-front-branded",
  ],
  /* Owner's Shopping brief (2026-11-30): "Use images that accurately show the item being sold."
   * All 5 reviewed by eye. The gallery's first image is a timber-lined garden pod (not a 40 ft x 10 ft
   * bunkhouse); -angle, -dimensions and -rear-utilities show the right cabin but carry baked-in
   * dimension/caption text. -side is the single 40 ft metal-clad cabin with no overlay, so it
   * becomes the sole feed image. */
  "POC-PC-40BH": [
    "portable-cabin-40ft-bunkhouse-front",
    "portable-cabin-40ft-bunkhouse-angle",
    "portable-cabin-40ft-bunkhouse-dimensions",
    "portable-cabin-40ft-bunkhouse-rear-utilities",
  ],
  /* Same brief. The listing prices ONE 80 ft x 24 ft G+2 block; the aerial and new-2/new-3 show a
   * whole camp of ~10 blocks and new-4 is a roofless cutaway. new-1 shows the single G+2 block,
   * so it becomes the sole feed image. */
  "POC-LC-PREFAB": [
    "labour-colony-aerial",
    "labour-colony-new-2",
    "labour-colony-new-3",
    "labour-colony-new-4",
  ],
};

/** The exclusion for a SKU, or undefined when it may be fed. */
export function feedExclusionFor(sku: string): FeedExclusion | undefined {
  return FEED_EXCLUSIONS[sku];
}

/** Filename fragments to strip from this SKU's feed images. Empty when there are none. */
export function feedImageDropsFor(sku: string): readonly string[] {
  return FEED_IMAGE_DROPS[sku] ?? [];
}

/** Every held-back SKU, for audit scripts and the feed's own summary log. */
export function excludedSkus(): string[] {
  return Object.keys(FEED_EXCLUSIONS);
}
