/**
 * ══════════════════════════════════════════════════════════════════════════════════════
 *  THE COMMERCE CATALOG — the ONE file that controls what is sellable, at what price,
 *  and how it is presented to Google.
 * ══════════════════════════════════════════════════════════════════════════════════════
 *
 * Everything downstream reads from here and therefore cannot disagree with it:
 *   • the price + spec grid on the product page and the product card
 *   • the <title> and meta description
 *   • the Product JSON-LD (name, offers.price, availability, shipping, returns)
 *   • the cart and checkout (what Razorpay actually charges)
 *   • the Google Merchant Center feed (/api/merchant-feed)
 *
 * Google disapproves an offer the moment any of those disagree, so there is exactly ONE
 * number per SKU: `basePrice` (EXCLUSIVE of GST, the way the business quotes and invoices).
 * The customer-facing price is always sellPrice(basePrice) = basePrice + 18% GST.
 *
 * ── TWO GATES — BOTH MUST PASS BEFORE A SKU CAN BE SOLD OR FED ──────────────────────
 *   1. kind === "product"  — a real, standard, stocked item (not a rental, a category
 *                            guide, an SEO location page, a service, or a project build).
 *   2. priceConfirmed      — the owner has verified basePrice is the REAL, FIXED, all-in
 *                            price a customer can pay today and receive the item.
 *
 * A SKU failing either gate stays a normal indexable page — it just shows "Request a
 * Quote" instead of "Add to Cart", emits no `offers`, and never enters the feed.
 */

/**
 * product  — standard stocked item, fixed price. The ONLY kind that can be bought online
 *            or submitted to Merchant Center.
 * custom   — made-to-order / calculator-driven project build. Price depends on the brief.
 * rental   — priced per month, not a one-off purchase. Not a valid Shopping offer.
 * service  — a capability page, not a purchasable good.
 * guide    — a category/education page. Not a single item.
 * location — an SEO landing page for a city. The SAME item as another SKU, so feeding it
 *            would create duplicate offers at conflicting prices.
 */
import { variantCommerceRows } from "@/data/productFamilies";
import { DELIVERY_WORKING_DAYS } from "@/data/shippingZones";
import { brandRowLabel } from "@/data/productIdentifiers";

export type ProductKind = "product" | "custom" | "rental" | "service" | "guide" | "location";

/**
 * What the money on a SKU MEANS — orthogonal to `kind`.
 *
 * `kind` answers "can this be bought online" (a rental booking can, so the rental SKU carries
 * kind:"product"). It does NOT answer "is this figure the price of owning the unit". Without
 * that distinction a monthly rent passes every isPurchasable() filter and lands in price
 * tables, category price bands and schema.org Offers beside outright-sale units.
 *
 *  · "outright"       — the price of buying and keeping the unit. The default when absent.
 *  · "monthly-rental" — RECURRING rent. Never a Shopping offer, never in a sale-price table,
 *                       and never shown unqualified next to purchase prices.
 */
export type PriceBasis = "outright" | "monthly-rental";

export interface KeySpec {
  label: string;
  value: string;
}

export interface ProductCommerce {
  /** Product.id from src/data/products.ts — the join key. */
  id: string;
  /** UNIQUE. Becomes <g:id> in the feed and `sku` in JSON-LD. It is the website's own code, not a
   *  manufacturer part number, so it is never sent as an MPN. No GTINs exist. */
  sku: string;

  // ── MONEY ─────────────────────────────────────────────────────────────────────────
  /** Price EXCLUDING GST, whole rupees. The customer pays sellPrice(basePrice). */
  basePrice: number;
  /**
   * OPTIONAL strikethrough "was" price, EXCLUDING GST (same convention as basePrice; the
   * page renders sellPrice(compareAtBasePrice), so the struck-through figure is also
   * GST-inclusive).
   *
   * ⚠️ LEAVE THIS UNDEFINED unless the product GENUINELY sold at that price recently.
   * A struck-through price that was never charged is a fake discount — it breaches Google's
   * misrepresentation policy AND India's Consumer Protection Act (misleading advertisement).
   * This is deliberately empty for every SKU today. Set it only where you have real
   * invoices at the higher price.
   */
  compareAtBasePrice?: number;
  /** Owner has verified basePrice is a real, fixed, payable price. Gate #2. */
  priceConfirmed: boolean;
  /**
   * OPT-IN: show an indicative "starting from" price on a QUOTE-ONLY build.
   *
   * By default a quote-only SKU shows NO number — an unconfirmed figure presented as
   * if it were payable is the misrepresentation that got the Merchant account
   * suspended. This flag is the narrow, owner-approved exception described in
   * src/lib/company.ts: a project build MAY show an indicative starting price so long
   * as it is labelled as such, is shown before transport and installation, and the
   * binding figure still comes from a written quotation.
   *
   * It does NOT make the product purchasable and does NOT put it in the Merchant feed
   * — isPurchasable() and feedEligible() both still require priceConfirmed && kind
   * === "product". Set this ONLY where the owner has given you the number.
   */
  showIndicativePrice?: boolean;

  // ── CLASSIFICATION ────────────────────────────────────────────────────────────────
  kind: ProductKind;
  inStock: boolean;
  /**
   * Merchant Center `<g:availability>` OVERRIDE. Omit for every hand-written row — the feed
   * then derives the value from `inStock` exactly as it always has, so existing output is
   * untouched.
   *
   * It exists because `inStock` is a boolean and Merchant Center accepts a third state:
   * a size variant declaring `pre_order` must submit "preorder", which a boolean cannot
   * express and which "out_of_stock" would misreport. Populated only by
   * variantCommerceRows() in src/data/productFamilies.ts, from the one availability mapping
   * shared with the schema.org Offer.
   */
  feedAvailability?: "in_stock" | "out_of_stock" | "preorder";
  /**
   * What basePrice MEANS. Omit for a normal outright sale (the default).
   * Set "monthly-rental" and the SKU is excluded from feedEligible(), from every sale-price
   * table and from the JSON-LD Offer block, while staying bookable on-site.
   */
  priceBasis?: PriceBasis;

  // ── PRESENTATION / SEO ────────────────────────────────────────────────────────────
  /** Short, clean product name for the on-page <h1>. Never keyword-stuffed. */
  h1Title: string;
  /**
   * Merchant Center title. Pattern: "Product + Size + Use Case | Portable Office Cabin".
   * Most important keywords first, max 150 chars, NO promotional words (cheap/best/offer/%
   * /sale/discount) — Google disapproves promotional text in titles.
   * Also used as the page <title>, which helps Google match the feed item to the landing page.
   */
  feedTitle: string;

  // ── SPEC CHIPS (real data only — pulled from the product's own specifications) ─────
  /** e.g. "20ft x 10ft x 9.5ft". Empty string when the catalog has no dimension spec. */
  size: string;
  /** Frame / material grade, e.g. "IS 2062 MS Steel". Empty when unknown — never invent. */
  material: string;
  /** Primary use case, e.g. "Site Offices". Drives the "BEST FOR" chip and the feed title. */
  bestFor: string;
  /** Customer-facing delivery window shown near the buy buttons. */
  deliveryDays: string;
  /** Extra chips beyond the six standard ones. Optional. */
  extraSpecs?: KeySpec[];

  // ── FEED TAXONOMY ─────────────────────────────────────────────────────────────────
  /** Google product taxonomy ID. 114 = Business & Industrial > Construction. */
  googleProductCategory: string;
  /** <g:product_type> — your own category path. */
  productType: string;

  /** Why a SKU is not sellable. Surfaced in reviews and the admin. */
  note?: string;

  /**
   * LOCATION PAGES ONLY (kind "location"): the Product.id of the catalogue product whose OFFER
   * this page sells. The page keeps its own URL, H1, copy and spec chips, but its price, Buy Now /
   * Add to Cart and dispatch line are that product's, so a purchase made here is the very same
   * SKU, price, cart line, checkout total and Razorpay order as on that product's own page.
   * The location row itself stays unsellable: it is never in the cart, never an Offer in JSON-LD
   * and never in the Merchant feed, so the item has exactly one offer. Resolve it with
   * offerProductIdFor(); never read a price from a location row.
   */
  sellsProductId?: string;
}

/** Everything on this site is manufactured and sold by one brand. */
export const BRAND = "Portable Office Cabin";

/** Default delivery window shown on product pages: the door-to-door envelope over the zone table
 *  (dispatch + transit), derived in shippingZones.ts so it cannot drift from the feed/JSON-LD. */
const DELIVERY = `${DELIVERY_WORKING_DAYS.min}–${DELIVERY_WORKING_DAYS.max} Working Days`;

/** Google taxonomy leaves actually used by this catalog. */
const CAT_CONSTRUCTION = "114"; // Business & Industrial > Construction
const CAT_CONTAINERS = "5831"; // Business & Industrial > Industrial Storage > Shipping Containers

export const PRODUCT_COMMERCE: ProductCommerce[] = [
  // ═════════ SELLABLE — price is consistent with the rest of the site ═════════
  {
    id: "1", sku: "POC-PC-20EX", basePrice: 285000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Executive Portable Cabin 20ft",
    feedTitle: "Executive Portable Cabin 20ft x 10ft PUF Insulated for Site Offices | Portable Office Cabin",
    size: "20ft x 10ft x 9.5ft (200 sq ft)", material: "50mm PUF Insulated Panel", bestFor: "Site Offices & Meeting Rooms",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /* Steel Portable Cabin (id 46) — RESTORED 2026-09-05 on owner request so the Products mega
     * menu can link to a real Steel Portable Cabin page. Priced on the 20 × 10 ft insulated
     * build: sellPrice(440000) = 519200, matching the owner-supplied ₹5,19,200 incl. 18% GST.
     *
     * SAME BASE PRICE AS POC-PC-MSPC, deliberately — it is the same cabin under its material
     * name. Two identical fixed-price offers would read as duplicates in Google Shopping, so
     * this SKU stays held out of the automated feed via merchantFeedPolicy.ts. It is fully
     * purchasable on-site. Note the MS page still carries "Steel" in its feedTitle and copy
     * from the (now reversed) consolidation — see the handover note before deploying. */
    id: "46", sku: "POC-PC-STEEL", basePrice: 440000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Steel Portable Cabin",
    feedTitle: "Steel Portable Cabin 20ft x 10ft Insulated MS Frame for Site Offices | Portable Office Cabin",
    size: "20 ft × 10 ft × 8.5 ft (200 sq ft)", material: "Welded MS Frame, 1.5–2 mm MS Sheet, 30–50 mm Insulation", bestFor: "Site Offices, Staff Rooms & Security Posts",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /* Portable Shop Cabin (id 48, added 2026-10-18). The owner approved selling it online at
     * ₹1,77,000 incl. 18% GST: sellPrice(150000) = 177000 exactly. ONE configuration — the
     * 10 ft × 10 ft glazed-front build with a lockable door — so one fixed price describes one
     * deliverable thing. Shelves, counter, AC and a rolling-shutter front are quoted separately
     * and are not part of this offer. feedTitle carries no price or promotional wording and is
     * also the page <title>; productSEO "48".title mirrors it. */
    id: "48", sku: "POC-PSC-1010", basePrice: 150000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Portable Shop Cabin — 10 ft × 10 ft",
    feedTitle: "Portable Shop Cabin 10 ft x 10 ft with Glass Front for Retail Shops | Portable Office Cabin",
    size: "10 ft × 10 ft (100 sq ft)", material: "MS Steel Frame, Primed & Painted", bestFor: "Retail Shops & Kiosks",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /* feedTitle carries "Steel Portable Cabin" since 2026-09-04: /products/steel-portable-cabin
     * 301s to this page, so this is now the canonical page for that phrase too, and <title> IS
     * <g:title> (productPageMeta.ts) — the two must stay identical. The OFFER is untouched:
     * same <g:id> POC-PC-MSPC, same basePrice, same availability, so the feed history carries
     * over. It is also 5 chars shorter than the title it replaces. */
    id: "11", sku: "POC-PC-MSPC", basePrice: 440000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "MS Portable Cabin",
    feedTitle: "MS Portable Cabin — Insulated Steel Site Office Cabin | Portable Office Cabin",
    size: "Custom sizes", material: "1.5–2 mm MS Sheet, 30–50 mm Insulation", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    id: "12", sku: "POC-CSC-2040", basePrice: 185000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "20ft Storage Container",
    feedTitle: "Storage Container 20ft Corten Steel for Secure Site Storage | Portable Office Cabin",
    size: "20 ft — 160 sq ft", material: "Corten Weathering Steel", bestFor: "Secure Storage",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    /* PRICE IS UNCHANGED at basePrice 275000 (Rs 3,24,500 incl. GST). The copy supplied on
     * 2026-09-05 said "starts at Rs 5,19,200" — that is the MS/Steel cabin figure, carried over
     * from those pages. Owner confirmed 3,24,500 is correct, so the page states NO figure in
     * prose and the price box is the only source. This SKU is LIVE in the Merchant feed; do not
     * change basePrice without an explicit instruction.
     *
     * feedTitle updated to the owner's supplied meta title. <title> IS <g:title>
     * (productPageMeta.ts), so the two must move together; the OFFER is untouched — same
     * <g:id>, price and availability. */
    id: "13", sku: "POC-PC-PREFAB", basePrice: 275000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Prefabricated Portable Cabin",
    feedTitle: "Prefabricated Portable Cabin — Factory-Built, Delivered Ready | Portable Office Cabin",
    size: "Custom sizes", material: "Hot-Dip Galvanized MS Framework", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /* "ISO" / "ISO-Grade" removed 2026-12-04. ISO is not a steel grade, and no record shows the
     * unit's certification (docs/claims: the ISO/IS-grade rows). "Corrugated Steel" is what the
     * spec row and the owner-approved website title (2026-11-30) already say. */
    id: "14", sku: "POC-SC-40HC", basePrice: 135000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Shipping Container GP",
    feedTitle: "Shipping Container 20ft GP Corrugated Steel for Storage & Office Conversion | Portable Office Cabin",
    size: "20 ft GP", material: "Corrugated Steel", bestFor: "Storage & Office Conversion",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    /**
     * SAME BUILD AS POC-SOC-20ST, AT THE SAME PRICE (owner, 2026-12-08). Asked which build the
     * ₹3,54,000 listing sells, the owner answered that it is the Standard Site Office Container's:
     * the 20 ft x 8 ft x 8.5 ft Corten steel container with 50 mm rockwool. Asked how to restore one
     * price, the owner chose to move this SKU to that listing's ₹3,40,000 ex-GST → ₹4,01,200 incl.
     * 18% GST (it was 300000 → ₹3,54,000). size and material are now POC-SOC-20ST's own text; the
     * old "Custom sizes" / "IS-Grade MS Frame, Insulated Panels" described no single unit. No
     * quotation or drawing for this SKU exists on file; the build is the owner's statement.
     *
     * The page stays live and purchasable. Google gets ONE offer for this build: POC-SOC-20ST,
     * already submitted, keeps its id; this SKU stays out of the feed as a "duplicate"
     * (merchantFeedPolicy.ts).
     */
    id: "15", sku: "POC-SOC-CSPO", basePrice: 340000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Construction Site Portable Office",
    feedTitle: "Construction Site Portable Office 20ft x 8ft Corten Steel Container for Project Control Rooms | Portable Office Cabin",
    size: "20ft x 8ft x 8.5ft (160 sq ft)", material: "Corten Steel, 50mm Rockwool", bestFor: "Construction Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Site Office Containers",
  },
  {
    id: "17", sku: "POC-CC-FS", basePrice: 125000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Cargo Container for Sale",
    feedTitle: "Used Cargo Container 20ft Cargo-Worthy Corten Steel for Storage & Modular Conversion | Portable Office Cabin",
    size: "20 ft", material: "Corten Steel", bestFor: "Storage & Conversion",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
    // Owner confirmed 2026-12-03: the listed price buys ONE used, cargo-worthy 20 ft container. It
    // previously read "20ft & 40ft" / "20ft / 40ft" and was submitted as new. Page chip only; the
    // feed's <g:condition> and the JSON-LD itemCondition come from src/data/productCondition.ts.
    extraSpecs: [{ label: "Condition", value: "Used, cargo-worthy" }],
  },
  {
    /**
     * ENQUIRY-ONLY (owner, restored 2026-12-10, as approved in #426): "Restore online sale for MSCO
     * later only after I confirm the actual build, fittings and selling price." priceConfirmed is
     * false, so isPurchasable() and feedEligible() both refuse this SKU: the page shows "Contact us
     * for pricing" with WhatsApp and Call instead of a price and Add to Cart, its JSON-LD carries no
     * offer, and the cart and the Razorpay order route (both via computeTotals) refuse to charge for
     * a stale cart line. No size is stated: the dimensions, fittings, price and delivery are confirmed
     * in the written quotation.
     *
     * History:
     * - 2026-07: size pinned as "15ft x 10ft" at ₹2,40,000 ex-GST (₹2,83,200 incl. GST); never
     *   confirmed by a measurement, drawing or quotation.
     * - 2026-12-04 (#426): enquiry-only until the outside dimensions and fittings were verified.
     * - 2026-12-10 (1d13bc77): sold online as "20 ft x 10 ft" at ₹2,16,000 ex-GST (₹2,54,880); that
     *   size and price were not confirmed for this cabin.
     * - 2026-12-10: the owner restored the #426 state. basePrice is the #426 record, and it is
     *   never shown while priceConfirmed is false.
     */
    id: "20", sku: "POC-CO-MSCO", basePrice: 240000, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "MS Container Office Cabin",
    feedTitle: "MS Container Office Cabin ISMB Frame Insulated for Site Offices | Portable Office Cabin",
    size: "", material: "Heavy-Duty MS ISMB / ISMC Sections", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Container Offices",
  },
  {
    /* "IS-Standard" removed 2026-12-04: no record shows which Indian Standard the frame meets
     * (claims inventory docs/claims/sitewide-claims-2026-11-26.md, E10 and the IS/ISO-grade rows).
     * The frame is a welded mild steel frame, as the spec row says. */
    id: "21", sku: "POC-PC-OFFICE", basePrice: 285000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Office Portable Cabin",
    feedTitle: "Office Portable Cabin Insulated Mild Steel Frame for Site Offices | Portable Office Cabin",
    size: "Custom sizes", material: "Mild Steel Frame", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /* "IS 800" removed 2026-12-04 (owner brief: remove it wherever it appears unless evidence
     * supports it). No design calculation, drawing or mill certificate on record shows the frame is
     * designed to IS 800, which is a design code and not a steel grade. The claim has waited for that
     * evidence since 2026-11-26 (docs/claims/sitewide-claims-2026-11-26.md, E10). The title and
     * material now name only what the record supports: a modular steel frame with 3–5 mm sections. */
    id: "22", sku: "POC-LH-STAFF", basePrice: 250000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Prefab Labour Hutments & Staff Accommodation",
    feedTitle: "Prefab Labour Hutment Modular Steel Frame for Worker & Staff Accommodation | Portable Office Cabin",
    size: "Custom sizes", material: "Modular Steel Frame, 3–5 mm Sections", bestFor: "Worker Accommodation",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    // id 23 previously duplicated POC-PC-PREFAB (id 13). A duplicate <g:id> is an automatic
    // feed rejection, so it has its own SKU. Keep in step with src/data/products.ts.
    id: "23", sku: "POC-PC-PPCB", basePrice: 280000, priceConfirmed: true, kind: "product", inStock: true,
    // Priced configuration (owner, 2026-12-04): one 20 × 20 ft (400 sq ft) cabin of two joined
    // 20 × 10 ft modules at basePrice 280000 (₹3,30,400 incl. GST). Heading and Shopping title are
    // the owner's text. The SKU, the price and the submitted item ID are unchanged. Keep "–", " to "
    // and "custom sizes" out of `size`: portableCabinRange.ts reads those as an open size.
    h1Title: "Prefab Porta Cabin – 20 × 20 ft (400 sq ft)",
    feedTitle: "Prefab Porta Cabin – 20 × 20 ft (400 sq ft)",
    size: "20 × 20 ft (400 sq ft)", material: "MS ISMC / ISMB Sections, 4mm, Epoxy Coated", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    id: "24", sku: "POC-LH-WORKER", basePrice: 200000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Labour Hutments",
    feedTitle: "Labour Hutment Galvanized Steel Insulated for Worker Accommodation | Portable Office Cabin",
    size: "Custom sizes", material: "Galvanized Steel Frame", bestFor: "Worker Accommodation",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  /* h1Title changed 2026-10-10 from "Portable Cabin". That bare phrase made this product page the
   * third URL carrying the head term as its H1 (with the home page and the /products/portable-cabin
   * hub). The new name is read off the product's own visible data — specification row "Wall
   * Panels: PUF/EPS/Rockwool Sandwich Panels (50-75mm)", the `material` field below and the
   * feedTitle "… PUF Sandwich Panel 50-75mm …" — so H1, specs and feed title describe one thing.
   * PRESENTATION ONLY: sku, basePrice, feedTitle (the Merchant <g:title> and JSON-LD name),
   * availability and purchasability are untouched. */
  {
    id: "25", sku: "POC-PC-CABPORT", basePrice: 280000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Sandwich Panel Portable Cabin (50–75 mm)",
    feedTitle: "Portable Cabin PUF Sandwich Panel 50-75mm for Site Offices | Portable Office Cabin",
    size: "Custom sizes", material: "PUF / EPS / Rockwool Panels (50–75mm)", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /**
     * ENQUIRY-ONLY AGAIN FROM 2026-12-10 (owner: "Check whether our records or my written approval
     * confirm the 6 × 6 ft package, included fittings and ₹84,960 GST-inclusive price. If those
     * details are unconfirmed, prepare a separate PR to restore enquiry-only"). They are unconfirmed:
     * 1d13bc77 (2026-12-09) took the 6 ft x 6 ft size and ₹72,000 ex-GST from the competitor's
     * standard 6x6 ft cabin (samanportable.com, ₹75,000), the owner did not answer the request to
     * approve that size and price as listed, and no quotation, drawing or job card states what the
     * cabin includes (the listing said only "Standard cabin as listed"). priceConfirmed is false, so
     * isPurchasable() and feedEligible() both refuse this SKU: the page shows "Contact us for
     * pricing" with WhatsApp and Call instead of a price and Add to Cart, its JSON-LD carries no
     * offer, and a cart line saved earlier is never charged (Cart, Checkout and the Razorpay order
     * route all price through computeTotals, which refuses it; the buyer removes it and pays for
     * the rest). It also leaves the Merchant feed (merchantFeedPolicy.ts holds it as well).
     *
     * basePrice keeps the 2026-12-09 figure so the sale can be restored by setting priceConfirmed
     * back to true, together with the size and included fittings on the page, once the owner
     * confirms the package in writing.
     *
     * History: enquiry-only from 2026-12-08 (#430) because no record defined the earlier ₹3,30,400
     * package (the 8 ft x 8 ft rental cabin is a different model); sold online as 6 ft x 6 ft at
     * ₹84,960 incl. GST from 2026-12-09 (1d13bc77) and fed from 2026-12-10 (6c5f235c).
     */
    id: "26", sku: "POC-SC-SECAB", basePrice: 72000, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Security Cabin",
    feedTitle: "Security Guard Cabin MS Steel Insulated for Gate & Watchman Posts | Portable Office Cabin",
    size: "Custom sizes", material: "MS Steel with PUF Insulation", bestFor: "Gate & Watchman Posts",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Security Cabins",
  },
  {
    id: "27", sku: "POC-CO-CABIN", basePrice: 150000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Office Cabins",
    feedTitle: "Modular Office Cabin with Glass Partitions for Indoor Workspaces | Portable Office Cabin",
    size: "Custom sizes", material: "Steel Frame with Glass Partitions", bestFor: "Indoor Workspaces",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Container Offices",
  },
  {
    id: "28", sku: "POC-SOC-SPOC", basePrice: 160000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Steel Office Container",
    /* 2026-12-04: "10ft to 40ft" and "Stackable" taken out of the Shopping title, as the
     * owner-approved website title already did (2026-11-30): one unit is priced, not a range.
     * "PUF Insulated" became "Insulated Walls & Roof": the spec rows list PUF, EPS, glass wool or rock
     * wool, so PUF alone is not established. `size` still shows the range until the owner states
     * the length the price buys. */
    feedTitle: "Steel Office Container with Insulated Walls & Roof for Site Offices | Portable Office Cabin",
    size: "10ft to 40ft", material: "ISMC / RHS Steel Frame, Insulated Walls & Roof", bestFor: "Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Site Office Containers",
  },
  {
    /**
     * SIZE PINNED BY THE OWNER (2026-07): the sellable record is the 20ft x 8ft used shipping
     * container configuration. It previously said "20ft / 40ft" — a fixed price cannot honestly
     * describe two container sizes (the same ambiguity that made id 10 quote-only), and its own
     * landing page prices 20ft and 40ft units differently. The 40ft build stays available on
     * quotation; it is copy on the page, not part of this offer. basePrice/priceConfirmed are
     * UNCHANGED — the price was already confirmed and live at ₹2,95,000 incl. GST.
     */
    id: "37", sku: "POC-CSC-PINK", basePrice: 250000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Pink Cargo Storage Container",
    feedTitle: "Pink Cargo Storage Container 20ft x 8ft Used Shipping Container for Retail Kiosks & Cafes | Portable Office Cabin",
    // "(IS 2062)" removed 2026-12-04: no mill certificate or record supports the grade (docs/claims E10).
    size: "20ft x 8ft x 8.5ft", material: "Corten Steel / Mild Steel", bestFor: "Retail Kiosks & Cafes",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
    // Owner confirmed 2026-12-01: the listed price buys a second-hand container. Page chip only;
    // the feed's <g:condition> and the JSON-LD itemCondition come from src/data/productCondition.ts.
    extraSpecs: [{ label: "Condition", value: "Used (second-hand)" }],
  },
  {
    id: "41", sku: "POC-VIP-40", basePrice: 800000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "VIP Container Office",
    feedTitle: "VIP Container Office 40ft Heavy Gauge Steel for Executive Site Offices | Portable Office Cabin",
    size: "40ft", material: "Heavy-Gauge Corrosion-Resistant Steel", bestFor: "Executive Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Container Offices",
  },

  // ═════════ OWNER-PRICED, LANDING PAGE RECONCILED ═════════
  // These were once "NEEDS PRICE": each carried a suspicious basePrice AND its own landing page
  // published a contradicting ₹ range. Both halves are now fixed together — the owner supplied
  // exact ex-GST prices, and the long-form content components (ContainerOfficeContent,
  // PortableToiletContent, PortaCabinContent) are OFFER-AWARE: ProductDetailServer hands them the
  // SKU's real price whenever isPurchasable() is true, and they suppress every generic range /
  // per-sq-ft claim on that page in favour of the one real figure.
  //
  // THE RULE THIS ENCODES (learned from the Merchant Center suspension): a price may only be
  // confirmed together with the page that displays it. If you add a purchasable SKU to a category
  // whose content component publishes ₹ figures, the component must receive `offer` — never ship
  // the price and leave the copy to "fix later".
  {
    /**
     * PRICE CONFIRMED BY THE OWNER: ₹3,40,000 ex-GST → ₹4,01,200 incl. 18% GST.
     * Replaces ₹28,00,000, which was the suspected missing decimal (~10× its peer POC-SOC-MFR).
     *
     * LANDING PAGE AGREES — checked, not assumed. This page renders SiteOfficeContainerContent
     * (ProductDetailServer's `cs === "site-office-containers"` fallback), which publishes
     * "Standard 20 ft with AC and basic furniture — ₹3.5-4.5 lakh". ₹4,01,200 sits inside that
     * band, so the visible copy and the offer do not contradict each other.
     */
    id: "2", sku: "POC-SOC-20ST", basePrice: 340000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Standard Site Office Container",
    feedTitle: "20x8 ft Standard Site Office Container - Corten Steel Construction Site Cabin | Portable Office Cabin",
    size: "20ft x 8ft x 8.5ft (160 sq ft)", material: "Corten Steel, 50mm Rockwool", bestFor: "Construction Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Site Office Containers",
  },
  {
    /**
     * PRICE CONFIRMED BY THE OWNER: ₹9,65,000 ex-GST → ₹11,38,700 incl. 18% GST.
     * Replaces ₹28,00,000 (the same suspected missing decimal as POC-SOC-20ST).
     *
     * LANDING PAGE CANNOT CONTRADICT IT — checked, not assumed. This page renders
     * PortableCabinContent (the `cs === "portable-cabins"` fallback), which publishes NO ₹ figure
     * anywhere, so there is nothing on the page for the offer to disagree with.
     */
    id: "7", sku: "POC-PC-40BH", basePrice: 965000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Portable Cabin 40ft Bunkhouse",
    feedTitle: "Portable Bunkhouse Cabin 40x10 ft with Bathroom for Worker Accommodation | Portable Office Cabin",
    size: "40ft x 10ft x 9.5ft", material: "MS Frame with Insulated Panels", bestFor: "Worker Accommodation (8–12)",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },
  {
    /**
     * PRICE CONFIRMED BY THE OWNER: ₹16,00,000 ex-GST → ₹18,88,000 incl. 18% GST.
     * Replaces ₹18,50,000 (which contradicted the page's own published ranges).
     *
     * LANDING PAGE RECONCILED — the old blocker ("ContainerOfficeContent tells visitors a 40ft
     * container office is ₹4,00,000–₹7,25,000") is resolved structurally, not by deleting the
     * guide: ContainerOfficeContent is now offer-aware. ProductDetailServer passes it this SKU's
     * real price (`contentOffer`), and the component suppresses the ₹7,00,000 hero, the
     * per-sq-ft claims, the indicative range table and the cost-range FAQ on THIS page, showing
     * ₹18,88,000 instead. Quotation-only pages in the category keep the generic ranges.
     */
    id: "3", sku: "POC-CO-40MD", basePrice: 1600000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Modern Container Office",
    feedTitle: "40x8 ft Modern Container Office - Insulated Office Cabin | Portable Office Cabin",
    size: "40ft x 8ft x 9.5ft (320 sq ft)", material: "Corten Steel Container Shell", bestFor: "Modern Workspaces",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Container Offices",
  },
  {
    /**
     * PRICE CONFIRMED BY THE OWNER: ₹5,80,000 ex-GST → ₹6,84,400 incl. 18% GST.
     * Replaces ₹9,00,000. THE PRICE IS FOR THE COMPLETE 4-UNIT BLOCK — one 20 ft cabin containing
     * four toilet units — never a per-toilet figure (the "Configuration" spec chip below and the
     * fixed-price callout on the page both say so explicitly).
     *
     * LANDING PAGE RECONCILED — PortableToiletContent (which renders on every portable-toilet
     * product page) is now offer-aware: on THIS page it suppresses the single-unit tier grid
     * (₹8,000…₹1,50,000+), the accessible-toilet "Price Range ₹35,000–₹55,000" chip and the
     * "₹8,500–₹12,000 per piece" prose, showing ₹6,84,400 with a "not a per-toilet figure" note
     * instead. Those single-unit ranges were never this block's price — leaving them visible
     * beside a real offer is how a customer concludes the product costs 12× less than it does.
     */
    id: "5", sku: "POC-PT-4UT", basePrice: 580000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Portable Toilet Block - 4 Unit",
    feedTitle: "Portable Toilet Block 20x8 ft - 4 Toilet Units for Construction Sites & Events | Portable Office Cabin",
    size: "20ft x 8ft x 8ft", material: "MS Steel with Ceramic Sanitary Fittings", bestFor: "Construction Sites & Events",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Toilet Cabins",
    extraSpecs: [{ label: "Configuration", value: "Complete block of 4 toilet units in one 20 ft cabin" }],
  },
  {
    /**
     * PRICE CONFIRMED BY THE OWNER: ₹4,80,000 ex-GST → ₹5,66,400 incl. 18% GST.
     * `basePrice` is UNCHANGED from what was already in the catalog — the owner verified the
     * existing figure was correct, so nothing was recalculated.
     *
     * WHY THIS WAS GATED, AND WHY THAT WAS A MISTAKE: the previous note read "NEEDS CONFIRMED GMC
     * PRICE — SecurityCabinContent.tsx quotes ₹90,000–₹1,20,000 per security cabin." That note was
     * wrong on both counts. SecurityCabinContent.tsx contains no ₹ figure at all, and the
     * ₹90,000–₹1,20,000 range lives in PortaCabinContent.tsx describing **4×4 ft** guard cabins
     * (~16 sq ft). This SKU is **20×10 ft** (200 sq ft) — a different product, ~12× the area. The
     * gate was comparing unlike sizes.
     *
     * NO LANDING-PAGE CONFLICT: this SKU's slug is "guard-security-cabin", which is not in
     * ProductDetailServer's slug→content injection map, so no price-quoting content component
     * renders on its page. (SecurityCabinContent renders only on slug "security-cabin", a
     * different product.) Verified against the rendered HTML, not assumed.
     */
    id: "6", sku: "POC-SC-6GD", basePrice: 480000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Guard Security Cabin",
    feedTitle: "20x10 ft Guard Security Cabin with 360 Degree Visibility | Portable Office Cabin",
    size: "20ft x 10ft x 8ft", material: "MS Steel with Toughened Glass", bestFor: "Gate & Toll Posts",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Security Cabins",
  },
  {
    /**
     * PRICE CONFIRMED BY THE OWNER: ₹14,00,000 ex-GST → ₹16,52,000 incl. 18% GST.
     * Replaces ₹18,00,000.
     *
     * LANDING PAGE RECONCILED — PortaCabinContent (rendered only on this slug) is now
     * offer-aware: on THIS page it suppresses the "₹1,050–₹2,500 per sq.ft." claims, the 2025
     * pricing-reference card, and the guard-cabin / office-cabin price tables, showing
     * ₹16,52,000 instead. Those tables priced 40×10 ft units; this SKU is 40×12 ft, so their
     * figures were never this product's price — but sat close enough to read as one.
     */
    id: "9", sku: "POC-PC-PORTA", basePrice: 1400000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Porta Cabin",
    // "BIS Certified" removed 2026-11-30 (owner's Shopping brief: keep only verified details; claims
    // inventory E10 — no BIS certificate on file). Re-add only with the certificate. The title still
    // leads with the product type and its priced size.
    feedTitle: "Porta Cabin 40ft x 12ft MS Steel for Offices & Accommodation | Portable Office Cabin",
    size: "40ft x 12ft x 9ft", material: "MS Steel (ISMC, RHS, SHS)", bestFor: "Offices & Accommodation",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
  },

  // ═════════ CUSTOM / PROJECT BUILDS ═════════
  // Aug 2026 OWNER DECISION: every SKU below is purchasable ON-SITE at its stored base price
  // (owner confirmed the figures when directing "all products Buy Now"). They remain BLOCKED
  // from the Merchant feed via FEED_IMAGE_POLICY in app/api/merchant-feed/route.ts until each
  // passes a per-SKU spec/image review — the feed keeps exactly the item set Google approved.
  {
    id: "10", sku: "POC-CO-GEN", basePrice: 1200000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Container Office",
    feedTitle: "Container Office 25 ft x 14 ft High-Tensile MS Steel for Project Sites | Portable Office Cabin",
    /**
     * SIZE PINNED BY THE OWNER (2026-08): this SKU is the 25 ft x 14 ft configuration — one of the
     * Container Office Cabin family's standard sizes (see src/data/productFamilies.ts), served at
     * the family's parent URL.
     *
     * It previously read "25ft x 14ft x 9ft (160–320+ sq ft)". Two things were wrong with that and
     * both are documented in merchantFeedPolicy.ts as reasons this SKU is held out of the feed:
     *   • the "(160–320+ sq ft)" RANGE contradicted the single 25 x 14 dimension the fixed price is
     *     set against — a fixed-price offer cannot describe an unbounded size;
     *   • the "x 9ft" height is not confirmed. The owner has since stated the commonly used
     *     standard is 8 ft 6 in, so 9 ft is neither confirmed nor the standard, and it is omitted
     *     rather than swapped for another unverified figure.
     * The catalogue spec row in products.ts still says "H 9 ft" and needs the owner's decision —
     * it is their copy, not something to rewrite unasked.
     */
    size: "25 ft x 14 ft", material: "High-Tensile MS / Corten Steel", bestFor: "Project Site Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Container Offices",
    /**
     * Was quote-only ("size is a range, no single price is honest") until Aug 2026, when the
     * owner enabled sitewide Buy Now and confirmed this base price. The ₹14,16,000 incl-GST
     * price buys the base 25ft × 14ft configuration; larger layouts remain custom enquiries.
     * Feed-blocked until the size wording and photos are reviewed for one exact deliverable.
     */
    note: "Owner-confirmed fixed price for the base 25ft x 14ft configuration (Aug 2026). Feed-blocked pending spec/image review.",
  },
  {
    id: "4", sku: "POC-PH-2BHK", basePrice: 1800000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Family Prefab Home 2BHK",
    feedTitle: "Family Prefab Home 2BHK Light Gauge Steel for Residential Use | Portable Office Cabin",
    size: "2BHK", material: "Light Gauge Steel Frame", bestFor: "Residential Use",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Prefab Homes",
    note: "Owner-confirmed fixed price for the base 2BHK configuration (Aug 2026); custom briefs quoted separately. Feed-blocked pending review.",
  },
  {
    id: "8", sku: "POC-PH-3LUX", basePrice: 3600000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Luxury Prefab Villa G+1",
    feedTitle: "Luxury Prefab Villa G+1 3BHK for Residential Use | Portable Office Cabin",
    size: "G+1, 3BHK", material: "Steel Frame with Premium Finishes", bestFor: "Residential Use",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Prefab Homes",
    note: "Owner-confirmed fixed price for the base G+1 3BHK configuration (Aug 2026); custom briefs quoted separately. Feed-blocked pending review.",
  },
  {
    /**
     * ENQUIRY-ONLY (owner, 2026-12-08, PR #431; restored 2026-12-10): no quotation, floor plan, job card or production
     * record states what the ₹23,60,000 offer bought, so priceConfirmed is false. isPurchasable() and
     * feedEligible() both refuse this SKU: the page shows "Contact us for pricing" and the WhatsApp /
     * Call enquiry buttons instead of a price, Buy Now and Add to Cart; its Product JSON-LD carries no
     * offer; and the cart, checkout and Razorpay order route (all via computeTotals) refuse to charge
     * for a stale cart line. The outside dimensions, room and bed capacity, fittings and installation
     * scope (including crane and stacking of the upper floor) are confirmed in the written quotation.
     * It also stays in FEED_EXCLUSIONS (merchantFeedPolicy.ts).
     *
     * basePrice is kept so the sale can be restored by setting priceConfirmed back to true, but only
     * with the verified package: outside L × W × H, floors, rooms and beds, inclusions and a camera
     * photograph of that build. "50–500 workers" and the other floor options are custom camps, quoted
     * separately (WorkmenAccommodationContent.tsx).
     *
     * History: sold online from 2026-12-09 (1d13bc77) as a 60 ft x 24 ft G+1 block at ₹18,70,000 ex-GST,
     * a size and price set a little under a competitor's block with no record of what it includes, and
     * fed from 2026-12-10 (6c5f235c). Restored to enquiry-only on 2026-12-10 (owner: make the seven
     * offers priced by 1d13bc77 enquiry-only and take them out of the feed until confirmed).
     *
     * Owner's page copy, 2026-12-13: the page now names the block, 60 × 24 ft G+1 (2,880 sq ft gross), so
     * h1Title, feedTitle (the page <title> while the SKU is held) and size say so. Display text only:
     * id, sku, basePrice, priceConfirmed (still false) and kind are unchanged, so it stays enquiry-only
     * and out of the feed. The room and bed layout, fittings, delivery and installation scope (crane
     * and upper-floor stacking) are still confirmed in the written quotation.
     *
     * Owner's 80 × 24 ft copy, 2026-12-13: the page also lists an 80 × 24 ft G+1 block (3,840 sq ft
     * gross), and the owner chose to name both sizes in the H1, the page <title> and the size chip.
     * Display text only, as above: nothing here changes purchasability, the JSON-LD offer or the feed.
     *
     * Owner's three-size brief, 2026-12-14: 60, 80 and 100 × 24 ft G+1 on one page, H1 "G+1 Workmen
     * Accommodation" (the <title> and size chip name the three sizes). The page shows each size's
     * GST-inclusive base building price as display-only content (quoteOnlyPriceOptions.ts); basePrice
     * and priceConfirmed here are unchanged, so the SKU stays enquiry-only, with no cart, no JSON-LD offer
     * and no feed item ("Show prices in the visible page content only").
     *
     * Owner's 40 × 24 ft copy, 2026-12-15: the 40 × 24 ft G+1 sleeping block is listed first, quoted by
     * site (no price), so the <title> and size chip name four sizes. Display text only, as above.
     *
     * Owner's 90 × 24 ft copy, 2026-12-16: the 90 × 24 ft G+1 block joins the page, so the <title> and
     * size chip name five sizes. Display text only, as above: its base price is page content
     * (quoteOnlyPriceOptions.ts); nothing here changes purchasability, the JSON-LD offer or the feed.
     *
     * Owner's 120 × 24 ft copy, 2026-12-16: the 120 × 24 ft G+1 block joins the page, so the <title> and
     * size chip name six sizes. Display text only, as above.
     */
    id: "39", sku: "POC-WA-G1", basePrice: 2000000, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "G+1 Workmen Accommodation",
    feedTitle: "G+1 Workmen Accommodation: 40, 60, 80, 90, 100 and 120 × 24 ft | Portable Office Cabin",
    size: "40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft or 120 × 24 ft, G+1 (two-storey)", material: "Modular Steel Frame", bestFor: "Labour Camps",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "G+1 Workmen Accommodation",
    note: "Enquiry-only from 2026-12-08 (#431). ₹20,00,000 + GST was the June 2026 catalogue's 'Starting Price' and became a fixed online price in the 2026-08-02 Buy Now change; no quotation, floor plan or job card states what it buys (review 2026-12-04).",
  },
  {
    // ₹42,00,000 ex-GST → ₹49,56,000 incl. 18% GST for the stated 80ft × 24ft G+2 configuration.
    // Aug 2026: owner reversed the earlier keep-quote-only decision and enabled online purchase
    // at this price (sitewide Buy Now directive). Still OUT of the Merchant feed via
    // FEED_IMAGE_POLICY until the per-SKU review passes. showIndicativePrice is now inert
    // (the purchasable branch renders the real fixed-price block).
    id: "40", sku: "POC-LC-PREFAB", basePrice: 4200000, priceConfirmed: true, kind: "product", inStock: true,
    showIndicativePrice: true,
    h1Title: "Labour Colony",
    feedTitle: "Prefab Labour Colony G+1 and G+2 Modular for 50-500 Workers | Portable Office Cabin",
    // The size chip states the SPECIFIC configuration the indicative ₹42L price covers.
    // It used to read "G+1 / G+2, 50–500+ workers" — a range, which was fine while the
    // product showed no price, but alongside a figure it left the customer unable to
    // tell what that figure actually buys. Price and size must describe the same thing.
    size: "80 ft × 24 ft, Ground + 2 Floors (G+2)", material: "50–100mm PUF/EPS Panels, PPGI", bestFor: "Labour Colonies",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "G+1 Workmen Accommodation",
    note: "Project-scale build, priced by the labour-colony calculator.",
  },

  // ═════════ RENTAL — bookable online since Aug 2026 (owner decision); never a Shopping offer ═════════
  {
    id: "18", sku: "POC-SC-RENT", basePrice: 14000, priceConfirmed: true, kind: "product", inStock: true,
    // basePrice is RECURRING MONTHLY RENT, not a purchase price. This flag is what keeps it out
    // of feedEligible(), sale-price tables and the JSON-LD Offer block — it must not rely on a
    // whitelist entry someone could remove.
    priceBasis: "monthly-rental",
    h1Title: "Shipping Container Rental",
    feedTitle: "Shipping Container Rental 20ft & 40ft for Storage & Site Use | Portable Office Cabin",
    size: "20ft / 40ft", material: "Corten Steel", bestFor: "Short-Term Storage",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
    note: "₹14,000 base is the MONTHLY rent — the online Buy Now charge is one month's booking (₹16,520 incl. GST), never a sale price. Permanently feed-blocked.",
  },

  // ═════════ SERVICE / CAPABILITY PAGE — purchasable on-site since Aug 2026 (owner decision) ═════════
  {
    id: "19", sku: "POC-SOC-MFR", basePrice: 280000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Site Office Container Manufacturers",
    feedTitle: "Site Office Container Manufacturing MS Frame for Project Offices | Portable Office Cabin",
    // "IS-Grade" removed 2026-12-04: no record names the grade (docs/claims, IS/ISO-grade rows).
    size: "Custom sizes", material: "MS Frame, Insulated Panels", bestFor: "Project Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Site Office Containers",
    note: "Capability page sold as the base custom-size site office at the owner-confirmed price (Aug 2026). Feed-blocked pending review.",
  },

  // ═════════ CATEGORY GUIDES — guide pages, not a single unit; no online price (owner review, 2026-12-08) ═════════
  /**
   * NO FIXED-PRICE OFFER ON THE TWO GUIDE PAGES (owner brief 2026-12-08, for review): the owner asked whether
   * the buying guides, held out of the Merchant feed as "not-a-product", still publish a fixed-price,
   * in-stock offer. They did: both pages sold one ₹3,30,400 item whose size read "20ft / 40ft" (and
   * "40ft HC"), with no record of which container that price buys, and both emitted a priced InStock
   * Product offer in JSON-LD that Google's "found on your store" crawl can list. The guides compare
   * sizes, grades and conversions; the containers we actually sell online each have their own page and
   * one fixed price (Cargo Shipping Container, Cargo Container for Sale, 20ft Storage Container, ...).
   *
   * priceConfirmed is false, so isPurchasable() and feedEligible() both refuse these SKUs: the page shows
   * "Contact us for pricing" and the WhatsApp / Call buttons instead of a price and Add to Cart, its
   * JSON-LD carries no offer, and the cart, checkout and Razorpay order route (all via computeTotals)
   * refuse a stale cart line. The guide content links buyers to the separately priced containers.
   * basePrice is kept only so the old record stays readable; do not set priceConfirmed back to true
   * without a stated configuration that this price buys.
   */
  {
    id: "35", sku: "POC-CSC-GUIDE", basePrice: 280000, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Cargo Storage Containers",
    feedTitle: "Cargo Storage Container 20ft & 40ft for Industrial Storage | Portable Office Cabin",
    size: "20ft / 40ft", material: "Corten Steel", bestFor: "Industrial Storage",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    id: "36", sku: "POC-CC-GUIDE", basePrice: 280000, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Cargo Containers",
    feedTitle: "Cargo Container Corten & Mild Steel for Freight & Storage | Portable Office Cabin",
    size: "20ft / 40ft / 40ft HC", material: "Corten Steel / Mild Steel", bestFor: "Freight & Storage",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    id: "38", sku: "POC-SC-CARGO", basePrice: 145000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Cargo Shipping Container",
    // "ISO" removed 2026-12-04 (no certification on record for the unit sold); "20ft" is its size.
    feedTitle: "Cargo Shipping Container 20ft Corten Steel for Freight & Storage | Portable Office Cabin",
    size: "20 ft × 8 ft", material: "Corten Weathering Steel (2–4mm)", bestFor: "Freight & Storage",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    // Marketing Office — QUOTE-ONLY by design (2026-08-16). The page copy is explicitly
    // ₹84,00,000 INCL. 18% GST is the owner-supplied FINAL customer price (2026-08-16 — owner
    // chose "incl. GST" explicitly). basePrice 7118644 is derived: it is the whole-rupee base
    // whose sellPrice() rounds to exactly ₹84,00,000, so card, page, cart, checkout, Razorpay
    // and JSON-LD all land on the owner's figure. Never "correct" this base to a round number —
    // the customer price is the spec, the base is derived. Purchasable on-site; kept OUT of the
    // automated Merchant feed via FEED_IMAGE_POLICY until the per-SKU spec/image review passes.
    // size = the 40 ft × 65 ft compound the listed price buys (owner-supplied, 2026-08-16) —
    // NOT the generic size menu; the fixed price must name one exact configuration.
    //
    // ENQUIRY-ONLY (owner, 2026-12-18: "Prepare a separate draft PR to convert Marketing Office and
    // Prefab Marketing Office into enquiry-only listings"; also "Retain oversized, multi-module, G+1
    // and G+2 products as enquiry-only until their complete delivery costs are confirmed"). The
    // compound is several modules: delivery is several loads plus crane placement, which the flat
    // per-order PIN-zone charge cannot cover (docs/merchant/marketing-office-delivery-risk-2026-12-18.md).
    // priceConfirmed is false, so isPurchasable() and feedEligible() refuse this SKU: no Add to Cart,
    // no JSON-LD offer, no Merchant feed item, and a stale cart line is refused by computeTotals.
    // id, sku and basePrice are unchanged; the page shows the same ₹84,00,000 as display-only content
    // (quoteOnlyPackagePrices.ts).
    id: "43", sku: "POC-MO-CNTR", basePrice: 7118644, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Marketing Office",
    feedTitle: "Portable Marketing Office Container - Sales Gallery for Project Launches | Portable Office Cabin",
    size: "40 ft × 65 ft", material: "MS container modules, insulated PUF/rockwool panels", bestFor: "Project Sales Galleries & Launches",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Container Offices",
    note: "Enquiry-only from 2026-12-18 (owner: multi-module buildings stay enquiry-only until complete delivery costs are confirmed). The listed price is display-only page content (quoteOnlyPackagePrices.ts); transport, crane placement and installation are quoted per site.",
  },
  {
    // PRODUCT CHILD of Marketing Office (id 43) — prefab building system, not a container.
    // ₹1,16,00,000 INCL. 18% GST is the owner-supplied FINAL customer price (2026-08-16,
    // "incl. GST" chosen explicitly). basePrice 9830508.47 is deliberately fractional: it is
    // the ONLY value whose sellPrice() rounds to exactly ₹1,16,00,000 (no whole-rupee base
    // lands there), and every customer surface derives from sellPrice(), so the fraction
    // never leaks. Never "correct" the base — the customer price is the spec. size = the
    // 165 ft × 58 ft build the listed price buys. Purchasable on-site; kept OUT of the
    // automated Merchant feed via FEED_IMAGE_POLICY until the per-SKU spec/image review.
    //
    // ENQUIRY-ONLY (owner, 2026-12-18; same instruction as id 43). A 165 ft × 58 ft knock-down
    // building is several truck loads plus days of on-site assembly, none of which the flat
    // per-order PIN-zone charge or the ₹15,000 installation line covers. priceConfirmed is false,
    // so it is not purchasable and not fed. id, sku and basePrice (still the fractional base, see
    // above) are unchanged; the page shows the same ₹1,16,00,000 as display-only content.
    id: "44", sku: "POC-PMO-165", basePrice: 9830508.47, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Prefab Marketing Office",
    feedTitle: "Prefabricated Marketing Office Cabin - Sales Gallery Built to Plan | Portable Office Cabin",
    size: "165 ft × 58 ft", material: "Steel truss-roof frame, insulated PUF/rockwool sandwich panels", bestFor: "Township & Large-Launch Sales Galleries",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Container Offices",
    note: "Enquiry-only from 2026-12-18 (owner: multi-module buildings stay enquiry-only until complete delivery costs are confirmed). The listed price is display-only page content (quoteOnlyPackagePrices.ts); transport, on-site assembly and foundations are quoted per site.",
  },
  {
    // Container Site Office — base ₹6,20,000 + 18% GST = ₹7,31,600 total (owner-supplied, 2026-07-29).
    // Aug 2026: purchasable online (sitewide Buy Now directive). Kept OUT of the automated feed
    // via FEED_IMAGE_POLICY — the owner submits this one to Merchant Centre manually, so feeding
    // it automatically would create a duplicate offer.
    id: "42", sku: "POC-CSO-4010", basePrice: 620000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Container Site Office",
    feedTitle: "40x10 ft Portable Site Office Container - MS Steel with 15 Workstations | Portable Office Cabin",
    size: "40 ft × 10 ft", material: "MS (Mild Steel) Container Structure", bestFor: "Site Offices & Project Teams",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Site Office Containers",
  },

  // ═════════ LOCATION LANDING PAGES — the SAME container at six different prices ═════════
  // Aug 2026: purchasable on-site (owner confirmed each city's stored price when directing
  // sitewide Buy Now). Feed-blocked until one exact unit is defined per page: feeding six prices
  // for one item is exactly the conflicting-offer mismatch that gets a Merchant account suspended.
  // POC-SC-KRMG's unit is defined (owner, 2026-12-03). It is ENQUIRY-ONLY from 2026-12-21 (below) and stays
  // held from the feed until a verified photo of that unit is in its gallery (owner, 2026-12-15;
  // merchantFeedPolicy.ts). The other five stay held.
  {
    /**
     * ENQUIRY-ONLY FROM 2026-12-21 (owner, with the protected-flow approval: "Make only the Used 20 ft As-Is
     * container (POC-SC-KRMG) enquiry-only ... Remove its online purchase option"). basePrice 50000
     * (₹59,000 incl. GST) is NOT the owner's price: on 2026-12-18 the owner gave "the price of this
     * container is 1,40,000 and gst is extra and also the transportation". priceConfirmed is false, so
     * isPurchasable() and feedEligible() both refuse this SKU: the page shows no price, Buy Now or Add to
     * Cart, its JSON-LD carries no offer, and a cart line saved earlier is never charged (Cart, Checkout and
     * the Razorpay order route all price through computeTotals, which refuses it; the buyer removes it and
     * pays for the rest). It also stays in FEED_EXCLUSIONS (merchantFeedPolicy.ts).
     *
     * basePrice is unchanged only because nothing shows it while priceConfirmed is false. Never set
     * priceConfirmed back to true with basePrice 50000: restore the sale only with the owner's confirmed
     * price and transport terms, in its own approved PR (src/data/krmgEnquiryOnly.test.ts guards this).
     */
    id: "29", sku: "POC-SC-KRMG", basePrice: 50000, priceConfirmed: false, kind: "product", inStock: true,
    // Aug 2026 owner GMC correction: the six city SKUs were near-identical "Shipping Container
    // in <city>" listings at six prices — Google reads that as one product duplicated with
    // conflicting offers. Each is now a DISTINCT configuration (grade ascends with price);
    // the city names the delivery area, not the product.
    // 2026-11-15 owner decision: "Koramangala Bangalore Delivery" dropped from the title (the same
    // correction as POC-SC-KRSH below). The city page /cities-we-serve/shipping-container-koramangala
    // now owns "shipping container in Koramangala"; this title (= the page <title>, 65 chars) names the
    // unit.
    // 2026-12-03 owner: one used 20 ft × 8 ft × 8 ft 6 in container in as-is grade (its own grade and price,
    // so not the same offer as the other five), with a 12-month warranty on the structure. Delivery is the
    // site rule: the zone charge is transport only; crane/hydra unloading is the optional installation line.
    // Held from the feed until a verified photo of the unit is in its gallery (owner, 2026-12-15).
    h1Title: "Used 20 ft Shipping Container (As-Is Grade)",
    feedTitle: "Used 20 ft Shipping Container As-Is Grade | Portable Office Cabin",
    size: "20 ft × 8 ft × 8 ft 6 in — used, as-is grade", material: "Corten Steel", bestFor: "Storage & Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
    extraSpecs: [{ label: "Warranty", value: "12 months, structure" }],
  },
  {
    id: "30", sku: "POC-SC-KRSH", basePrice: 150000, priceConfirmed: true, kind: "product", inStock: true,
    // Owner correction (Aug 2026): city removed from the title — the page still serves the
    // Krishnagiri area, but the product is the grade, not the place.
    h1Title: "Refurbished 20 ft Shipping Container (Premium)",
    feedTitle: "Refurbished 20 ft Shipping Container Premium Grade | Portable Office Cabin",
    size: "20 ft × 8 ft — refurbished, premium grade", material: "Corten Steel", bestFor: "Storage & Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    id: "31", sku: "POC-SC-SIPCOT", basePrice: 150000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Refurbished 20 ft Shipping Container (Industrial)",
    feedTitle: "Refurbished 20 ft Shipping Container Industrial Grade | Portable Office Cabin",
    size: "20 ft × 8 ft — refurbished, industrial grade", material: "Corten Steel", bestFor: "Storage & Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    // basePrice chosen so sellPrice() = exactly ₹1,49,000 incl. GST — the FINAL price the
    // owner supplied (Aug 2026). Never "correct" this base to a round number: the customer
    // price is the spec, the base is derived.
    id: "32", sku: "POC-SC-CHN", basePrice: 126271, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Used 20 ft Shipping Container (Wind & Water Tight)",
    feedTitle: "Used 20 ft Shipping Container WWT Grade, Chennai Port Delivery | Portable Office Cabin",
    size: "20 ft × 8 ft — used, wind & water tight", material: "Corten Steel", bestFor: "Storage & Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    // basePrice chosen so sellPrice() = exactly ₹1,48,000 incl. GST (owner-supplied final price).
    id: "33", sku: "POC-SC-NRSP", basePrice: 125424, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Refurbished 20 ft Shipping Container",
    feedTitle: "Refurbished 20 ft Shipping Container | Portable Office Cabin",
    size: "20ft / 40ft", material: "Corten Steel — 350 MPa Yield", bestFor: "Storage & Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
  },
  {
    // PEENYA LOCATION PAGE: it sells POC-CC-FS's offer (owner, 2026-12-08, option B in PR #432).
    // No stock record, inspection report or warranty term told this listing (then ₹1,65,000) apart
    // from Cargo Container for Sale (POC-CC-FS, ₹1,47,500, the Merchant feed item): both are one
    // used, cargo-worthy 20 ft container on the same delivery terms. The page stays for local
    // buyers, and a purchase made from it is POC-CC-FS at its own price (sellsProductId).
    // This SKU is no longer sold on its own: kind "location", priceConfirmed false, basePrice 0.
    // Its former basePrice 139830.51 (₹1,65,000 incl. GST) is retired and must not come back.
    id: "34", sku: "POC-SC-PNYA", basePrice: 0, priceConfirmed: false, kind: "location", inStock: true,
    sellsProductId: "17",
    h1Title: "Used 20 ft Shipping Container (Cargo-Worthy)",
    feedTitle: "Used 20 ft Cargo-Worthy Shipping Container | Portable Office Cabin",
    size: "20 ft", material: "Corten Steel, Marine Plywood Floor", bestFor: "Storage & Offices",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONTAINERS, productType: "Cargo Storage & Shipping Containers",
    // 2026-12-04: the size chip read "20ft / 40ft", but the price buys the unit the H1 names (owner,
    // Aug 2026): one used, cargo-worthy 20 ft container. 40 ft and high-cube units are quoted
    // separately. Display only: the chips describe the same unit POC-CC-FS sells.
    extraSpecs: [{ label: "Condition", value: "Used, cargo-worthy" }],
  },

  /**
   * ── STANDARD SIZE VARIANTS ────────────────────────────────────────────────────────────
   * Appended, never hand-written: one row per PUBLISHED size of every published product
   * family in src/data/productFamilies.ts, generated by variantCommerceRows().
   *
   * WHY THEY LIVE IN THIS ARRAY: every surface that decides whether something can be sold
   * — isPurchasable(), isOutrightSale(), feedEligible(), computeTotals(), the JSON-LD
   * Offer gate, the cart's refusal guard, the Razorpay server-side re-price — already
   * keys off getCommerce(id). Registering a variant as a commerce row is therefore the
   * ONLY change needed to carry a chosen size all the way through to payment; not one of
   * those call sites has to learn what a variant is.
   *
   * The two gates apply to a variant EXACTLY as they do to every row above it: a size the
   * owner has not priced carries priceConfirmed:false, so it is refused by isPurchasable()
   * and by feedEligible() and shows no figure anywhere. Nothing here can turn a variant
   * sellable on its own — that decision lives in productFamilies.ts, in one place.
   *
   * NOTE the import is at the FOOT of the module's dependency graph on purpose:
   * productFamilies.ts imports only TYPES from this file, so there is no runtime cycle.
   */
  ...variantCommerceRows(),
  {
    /* CONSTRUCTION INDIVIDUAL BUILDING — a civil-construction SERVICE, deliberately not a product.
     * kind:"service" and priceConfirmed:false make isPurchasable() false, which removes Add to Cart,
     * removes the JSON-LD Offer price and keeps the SKU out of feedEligible() structurally rather
     * than by a merchantFeedPolicy entry. That is correct and must stay: the job is priced PER SQ FT
     * after a site visit, and a per-sq-ft rate is a price signal Google Shopping rejects outright.
     * basePrice is 0 because there is no unit price to state — do not put a placeholder figure here.
     *
     * ── RETARGETED 2026-09-07: THIS URL OWNS COST AND SPECIFICATION ─────────────────────────
     * "Construction Individual Building" is an awkward phrase almost nobody searches, and while
     * it was the H1 this page competed with three contractor pages for the same contractor
     * intent and none of them was indexed. In the cluster split this URL is now the SPEC AND
     * COST detail page — what is included trade by trade, what drives the per-sq-ft rate — and
     * the contractor intent belongs to the two /home-construction/ pages.
     *
     * The URL is unchanged: products.ts "45" carries an explicit `slug` override, so renaming
     * `name` cannot move it. h1Title is the visible H1, feedTitle is the page <title> (this SKU
     * is never fed, so feedTitle reaches no feed) and must stay byte-identical to
     * productSEO "45".title. NOTE this supersedes the earlier request to make title, H1 and slug
     * one identical phrase — that is impossible while the slug stays and the keyword changes. */
    id: "45", sku: "POC-CIB-RCC", basePrice: 0, priceConfirmed: false, kind: "service", inStock: true,
    h1Title: "Individual House Construction — Cost & Specification",
    feedTitle: "Individual House Construction Cost & Specification | Portable Office Cabin",
    size: "Built to your plot — G+1 to G+5",
    material: "RCC frame with block masonry walls",
    bestFor: "Owners building a permanent individual house on their own plot",
    deliveryDays: "Programme agreed after the site visit",
    googleProductCategory: "Hardware > Building Consumables",
    productType: "Home Construction",
    note: "Priced per sq ft of built-up area after a site visit; rate depends on the agreed specification.",
  },
  {
    /* CONTAINER CAFE & RESTAURANT — a built-to-order project, deliberately QUOTE ONLY (owner
     * decision, 2026-10-17). kind:"custom" and priceConfirmed:false make isPurchasable() false:
     * no Add to Cart, no JSON-LD Offer and no feedEligible() entry, structurally. basePrice is 0
     * because no price has been confirmed — do not put a placeholder figure here.
     * feedTitle is the page <title> (this SKU is never fed) and must stay byte-identical to
     * productSEO "47".title. Title and H1 are both "Container Cafe and Restaurant", set by the
     * owner on 2026-10-18; they replaced the document's longer headline and SEO title. */
    id: "47", sku: "POC-CCR-CUSTOM", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Container Cafe and Restaurant",
    feedTitle: "Container Cafe and Restaurant",
    size: "10 ft, 20 ft, 40 ft, 2 × 40 ft or stacked",
    material: "Steel container body with steel-framed cut-outs",
    bestFor: "Cafes, kiosks and restaurants",
    deliveryDays: "Firm timeline given with your quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Built to order; priced from an itemised quotation once format, layout and site are known.",
  },
  {
    /* STANDALONE SLEEPING CABIN (owner's page copy, 2026-12-15) — ENQUIRY-ONLY. The owner chose to start
     * with the "Request a Site Quote" button, so priceConfirmed is false and isPurchasable() and
     * feedEligible() are false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. basePrice is 0
     * so no figure here can ever be charged. The owner approved showing the two GST-inclusive base prices
     * (20 × 10 ft ₹1,69,920 and 30 × 10 ft ₹2,54,880) as page content only, in quoteOnlyPriceOptions.ts.
     * Owner's copy of 2026-12-17: the page is the "Portable Worker Sleeping Cabin" and both sizes are
     * furnished packages; the owner approved one furnished price per size the same day (20 × 10 ft
     * ₹1,99,420 for six people, 30 × 10 ft ₹2,53,700 for eight), still page content only.
     * Selling online later needs one SKU per size, a freight check for both 10 ft-wide models and the
     * protected-flow approval. feedTitle is the page <title> (this SKU is never fed) and must stay
     * byte-identical to productSEO "49".title. No brand suffix, like the Container Cafe and Restaurant
     * (id 47): with it the title would run past the 65 characters the site inventory allows. */
    id: "49", sku: "POC-SSC", basePrice: 0, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Portable Worker Sleeping Cabin",
    feedTitle: "Portable Worker Sleeping Cabin, 20 × 10 & 30 × 10 ft",
    size: "20 × 10 ft or 30 × 10 ft",
    material: "MS frame with insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Crews of six or eight",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-15). Furnished prices are display-only page content (quoteOnlyPriceOptions.ts, owner 2026-12-17); transport and placement are quoted for each site.",
  },
  {
    /* COMPACT WORKFORCE SITE (owner's page copy, 2026-12-15) — a PACKAGE of three prefabricated buildings
     * planned around the customer's site layout, ENQUIRY-ONLY. kind "custom" and priceConfirmed false make
     * isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item.
     * "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch window and
     * the shipping-terms modal) and the sheet-steel grade row: freight for G+1 units is unconfirmed
     * (owner, 2026-12-10), transport, unloading and installation are quoted per site, and the owner's
     * copy states no steel grade. basePrice is 0 so no figure here can ever be charged. The owner
     * approved showing ONE GST-inclusive base package price as page content only
     * (quoteOnlyPackagePrices.ts). feedTitle is the page <title> (this SKU is never fed) and must stay
     * byte-identical to productSEO "50".title; no brand suffix, within the 65 characters the site
     * inventory allows. */
    id: "50", sku: "POC-CWS", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Prefab Workers’ Camp Package",
    feedTitle: "Prefab Workers’ Camp Package: Block, Canteen, Toilets",
    size: "60 × 24 ft G+1 sleeping block, 30 × 10 ft dining unit and 24 × 12 ft washroom unit",
    material: "Prefabricated buildings",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "A project’s first crew",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "G+1 Workmen Accommodation",
    note: "Enquiry-only package from launch (owner, 2026-12-15). The package price is display-only page content (quoteOnlyPackagePrices.ts); foundations, external services, transport, unloading and installation are quoted per site.",
  },
  {
    /* 120 × 24 FT G+2 LABOUR COLONY (owner's listing copy, 2026-12-16) — one three-storey block on its own
     * page, ENQUIRY-ONLY with "Request a Site Quote". A separate listing from the Labour Colony (id 40,
     * POC-LC-PREFAB), whose 80 × 24 ft G+2 Merchant offer is untouched. kind "custom" and priceConfirmed
     * false make isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant
     * feed item. "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch
     * window and the shipping-terms modal) and the sheet-steel grade row: freight for G+1-and-above units
     * is unconfirmed (owner, 2026-12-10), and the owner's copy quotes transport for each site and states no
     * steel grade. basePrice is 0 so no figure here can ever be charged. The owner approved (2026-12-16)
     * showing ONE GST-inclusive listed price as page content only (quoteOnlyPackagePrices.ts). feedTitle
     * is the page <title> (this SKU is never fed) and must stay byte-identical to productSEO "51".title;
     * no brand suffix, within the 65 characters the site inventory allows. */
    id: "51", sku: "POC-LC-120G2", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "120 × 24 ft G+2 Labour Colony",
    feedTitle: "120 × 24 ft G+2 Labour Colony for Sites with Limited Ground Space",
    size: "120 × 24 ft, G+2 (three-storey)",
    material: "Prefabricated modules",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Large crews on tight plots",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    // The page's "Range" chip reads this (the SKU is never fed): "Labour Colony", not the G+1 category
    // name, because the owner's note asks for "Labour Colony" and "G+2" throughout the listing.
    productType: "Labour Colony",
    note: "Enquiry-only listing from launch (owner, 2026-12-16). The listed price is display-only page content (quoteOnlyPackagePrices.ts); the room and bed count, fittings, base drawing, installation, crane and stacking, and transport are confirmed in the written site quotation.",
  },
  {
    /* PREFAB WORKMEN DINING HALL (owner's page copy, 2026-12-17) — ENQUIRY-ONLY. The owner's copy asks for
     * "Request a Site Quote", so priceConfirmed is false and isPurchasable() and feedEligible() are false:
     * no Add to Cart, no JSON-LD Offer and no Merchant feed item. basePrice is 0 so no figure here can ever
     * be charged. The owner's two GST-inclusive base prices (20 × 10 ft ₹1,71,100 and 40 × 12 ft
     * ₹3,88,220) are page content only, in quoteOnlyPriceOptions.ts, shown by the size selector
     * (workmenDiningHall.ts). Selling online later needs one SKU per size, a freight check (the 40 × 12 ft
     * hall is 40 ft long and 12 ft wide, whose freight is unconfirmed, owner 2026-12-10) and the
     * protected-flow approval. feedTitle is the page <title> (this SKU is never fed) and must stay
     * byte-identical to productSEO "52".title; no brand suffix, within the 65 characters the site
     * inventory allows. Id 52: 51 is the 120 × 24 ft G+2 Labour Colony (#483). */
    id: "52", sku: "POC-WDH", basePrice: 0, priceConfirmed: false, kind: "product", inStock: true,
    h1Title: "Portable Canteen Cabin for Workers",
    feedTitle: "Portable Canteen Cabin for Workers, 20 × 10 & 40 × 12 ft",
    size: "20 × 10 ft or 40 × 12 ft",
    material: "Mild steel frame with insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Crew meal sittings",
    deliveryDays: DELIVERY, googleProductCategory: CAT_CONSTRUCTION, productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-17). Prices are display-only page content (quoteOnlyPriceOptions.ts); transport, unloading and placement, and site water and drain connections are quoted separately.",
  },
  {
    /* 40 × 10 FT PREFAB TOILET & SHOWER BLOCK (owner's page copy, 2026-12-17) — ENQUIRY-ONLY, with
     * "Request a Site Quote". kind "custom" and priceConfirmed false make isPurchasable() and
     * feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also
     * withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: the owner's prices are ex-works, transport,
     * unloading, placement and the water and waste connections are quoted per site, freight for 40 ft
     * units is unconfirmed (owner, 2026-12-10), and the owner's copy states no steel grade. basePrice is 0
     * so no figure here can ever be charged. The owner approved showing both layouts' GST-inclusive base
     * prices (toilet-only ₹7,02,100, toilet-plus-shower ₹7,61,100) as page content only
     * (quoteOnlyLayoutPrices.ts). Selling online later needs one SKU per layout, a freight check and the
     * protected-flow approval. feedTitle is the page <title> (this SKU is never fed) and must stay
     * byte-identical to productSEO "53".title; no brand suffix, within the 65 characters the site
     * inventory allows. */
    id: "53", sku: "POC-PTSB-4010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Prefab Toilet & Bathroom Block for Labour Camps",
    feedTitle: "Prefab Toilet & Bathroom Block, 40 × 10 ft, Men’s & Ladies’",
    size: "40 × 10 ft (400 sq ft)",
    material: "Prefabricated washroom block",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Mixed site crews",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Toilet Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-17). The two layout prices are display-only page content (quoteOnlyLayoutPrices.ts); transport, unloading, placement, water storage and external connections are quoted per site.",
  },
  {
    /* TOOL CRIB & ISSUE COUNTER CONTAINER (owner's page copy, 2026-12-17) — ENQUIRY-ONLY, with "Request a
     * Site Quote". kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false: no
     * Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's fixed
     * delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the sheet-steel
     * grade row: the owner's price is ex-works, transport and placement are quoted per site, and the
     * owner's copy states no steel grade. basePrice is 0 so no figure here can ever be charged. The owner
     * approved showing ONE GST-inclusive ex-works price (₹2,93,820) as page content only
     * (quoteOnlyPackagePrices.ts). Selling online later needs a freight check and the protected-flow
     * approval. feedTitle is the page <title> (this SKU is never fed) and must stay byte-identical to
     * productSEO "54".title; no brand suffix, within the 65 characters the site inventory allows. */
    id: "54", sku: "POC-TCIC-2008", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Tool Store Container with Issue Counter",
    feedTitle: "Tool Store Container, 20 × 8 ft, with Issue Counter",
    size: "20 × 8 ft (160 sq ft)",
    material: "New steel container",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Factory and site tool rooms",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONTAINERS,
    productType: "Cargo Storage & Shipping Containers",
    note: "Enquiry-only from launch (owner, 2026-12-17). The ex-works price is display-only page content (quoteOnlyPackagePrices.ts); transport and placement are quoted per site.",
  },
  {
    /* DRIVER REST & DISPATCH CABIN (owner's page copy, 2026-12-17) — ENQUIRY-ONLY, with "Request a Site
     * Quote". kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false: no
     * Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: the owner's price is ex-works, transport, unloading, placement and the
     * cooler's external water connection are quoted per site, and the owner's copy states no steel grade.
     * basePrice is 0 so no figure here can ever be charged. The owner approved showing ONE GST-inclusive
     * ex-works base price as page content only (quoteOnlyPackagePrices.ts). Selling online later needs a
     * confirmed floor plan and seat count, a freight check and the protected-flow approval. feedTitle is
     * the page <title> (this SKU is never fed) and must stay byte-identical to productSEO "56".title; no
     * brand suffix, within the 65 characters the site inventory allows. */
    id: "56", sku: "POC-DRDC-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Driver Rest Room Cabin for Warehouses",
    feedTitle: "Driver Rest Room Cabin, 20 × 10 ft, with Dispatch Counter",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Driver rest and dispatch",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-17). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); the seating layout is confirmed in the written quotation, and transport, unloading, placement and the cooler's external water connection are quoted per site.",
  },
  {
    /* PORTABLE COURTYARD HOUSE (owner's page copy, 2026-12-18) — ENQUIRY-ONLY, with "Request a Site Quote"
     * and kept out of the Merchant feed, as the copy's publishing notes say. kind "custom" and
     * priceConfirmed false make isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer
     * and no Merchant feed item. "custom" also withholds the template's fixed delivery promises (the
     * Pan-India dispatch window and the shipping-terms modal) and the sheet-steel grade row: each module is
     * 12 ft wide, so the route, site access and delivery are confirmed with the transporter before the
     * order is accepted, and paving or decking, foundation work, freight and crane hire are quoted per
     * site. basePrice is 0 so no figure here can ever be charged. The owner's copy shows ONE GST-inclusive
     * base price as page content only (quoteOnlyPackagePrices.ts). Selling online later needs a freight
     * check (12 ft-wide units are unconfirmed) and the protected-flow approval. feedTitle is the page
     * <title> (this SKU is never fed) and must stay byte-identical to productSEO "60".title; no brand
     * suffix, within the 65 characters the site inventory allows. */
    id: "60", sku: "POC-PCH-2x3012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Courtyard House, Two 30 × 12 ft Modules",
    feedTitle: "Portable Courtyard House | Two 30 × 12 ft Modules",
    size: "2 modules of 30 × 12 ft (720 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Weekend and guest houses",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Prefab Homes",
    note: "Enquiry-only from launch (owner, 2026-12-18). The base price is display-only page content (quoteOnlyPackagePrices.ts); paving or decking, foundation work, freight and crane hire are quoted per site.",
  },
  {
    /* PORTABLE STUDIO HOUSE, 30 × 12 FT (owner's page copy, 2026-12-17) — ENQUIRY-ONLY, with "Request a
     * Site Quote". kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false:
     * no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: the owner's price is ex-works, and transport, unloading, placement, the
     * base, utility connections and upgrades are itemised in the written quotation. basePrice is 0 so no
     * figure here can ever be charged. The owner approved showing ONE GST-inclusive ex-works price
     * (₹6,31,300) as page content only (quoteOnlyPackagePrices.ts). Selling online later needs a freight
     * check and the protected-flow approval. feedTitle is the page <title> (this SKU is never fed) and
     * must stay byte-identical to productSEO "57".title; no brand suffix, within the 65 characters the
     * site inventory allows. */
    id: "57", sku: "POC-PSH-3012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Studio House, 30 × 12 ft",
    feedTitle: "Portable Studio House 30 × 12 ft, Kitchenette & Bathroom",
    size: "30 × 12 ft (360 sq ft)",
    material: "Insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Farm stays and guest rooms",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Prefab Homes",
    note: "Enquiry-only from launch (owner, 2026-12-17). The ex-works price is display-only page content (quoteOnlyPackagePrices.ts); transport, unloading, placement, the base, utility connections and upgrades are quoted per site.",
  },
  {
    /* PORTABLE 1BHK HOUSE (owner's page copy, 2026-12-17) — ENQUIRY-ONLY, with "Request a Site Quote".
     * kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false: no Add to
     * Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's fixed
     * delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the sheet-steel
     * grade row: the owner's base price is ex-works, and transport, unloading and placement, the
     * foundation, site utility connections and optional upgrades are quoted separately. basePrice is 0 so
     * no figure here can ever be charged. The owner approved showing ONE GST-inclusive ex-works base price
     * and the standard fit-out as page content only (quoteOnlyPackagePrices.ts). Selling online later
     * needs a freight check (40 ft units are unconfirmed) and the protected-flow approval. feedTitle is the
     * page <title> (this SKU is never fed) and must stay byte-identical to productSEO "58".title; no brand
     * suffix, within the 65 characters the site inventory allows. */
    id: "58", sku: "POC-P1BHK-4012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable 1BHK House, 40 × 12 ft",
    feedTitle: "Portable 1BHK House 40 × 12 ft, Ready to Move",
    size: "40 × 12 ft (480 sq ft)",
    material: "Insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Farmhouse stays and homestays",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Prefab Homes",
    note: "Enquiry-only from launch (owner, 2026-12-17). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); transport, unloading and placement, the foundation, site utility connections and optional upgrades are quoted per site.",
  },
  {
    /* PREFAB LAUNDRY ROOM CABIN (owner's page copy, 2026-12-18) — ENQUIRY-ONLY, with "Request a Site Quote"
     * and kept out of the Merchant feed, as the copy's development instructions say ("Online checkout:
     * Disabled", "Merchant feed: Excluded"). kind "custom" and priceConfirmed false make isPurchasable()
     * and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also
     * withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: transportation, crane hire and placement, the
     * civil foundation and the external utility connections are quoted per site. basePrice is 0 so no
     * figure here can ever be charged. The owner's copy shows ONE GST-inclusive base price as page content
     * only (quoteOnlyPackagePrices.ts). feedTitle is the owner's meta title, the page <title> (this SKU is
     * never fed), and must stay byte-identical to productSEO "62".title; no brand suffix, within the 65
     * characters the site inventory allows. h1Title is the owner's H1, word for word. */
    id: "62", sku: "POC-PLR-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Prefab Laundry Room Cabin – 20 × 10 ft, with Linen Store",
    feedTitle: "Prefab Laundry Room Cabin, 20 × 10 ft, with Linen Store",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Resort and hostel laundry",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-18). The base price is display-only page content (quoteOnlyPackagePrices.ts); washing machines and dryers are optional, and transportation, crane hire and placement, the civil foundation and the external water, drainage and electrical connections are quoted per site.",
  },
  {
    /* PREFAB FARM STAY COTTAGE (owner's page copy, 2026-12-17; keyword-led name approved the same day) — ENQUIRY-ONLY, with "Request a Site
     * Quote". kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false: no
     * Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: the owner's base price is ex-works, and transport, unloading and placement,
     * the foundation, site utility connections and upgrades are quoted per site. basePrice is 0 so no
     * figure here can ever be charged. The owner approved showing ONE GST-inclusive ex-works base price
     * per unit as page content only (quoteOnlyPackagePrices.ts). Selling online later needs a freight
     * check and the protected-flow approval. feedTitle is the page <title> (this SKU is never fed) and
     * must stay byte-identical to productSEO "59".title; no brand suffix, within the 65 characters the
     * site inventory allows. */
    id: "59", sku: "POC-PFSR-2012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Prefab Farm Stay Cottage",
    feedTitle: "Prefab Farm Stay Cottage, 20 × 12 ft, Attached Bathroom",
    size: "20 × 12 ft (240 sq ft)",
    material: "Insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Farm stays and homestays",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Prefab Homes",
    note: "Enquiry-only from launch (owner, 2026-12-17). The ex-works base price per unit is display-only page content (quoteOnlyPackagePrices.ts); transport, unloading and placement, the foundation, site utility connections and upgrades are quoted per site.",
  },
  {
    /* WEIGHBRIDGE OPERATOR CABIN (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and kept out of the Merchant feed, as the copy's publishing notes say ("Keep it enquiry-only
     * and exclude it from the Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable()
     * and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also
     * withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: the base price is ex-works, and transport,
     * lifting, placement and the plinth or steel stand are quoted per site. basePrice is 0 so no figure
     * here can ever be charged. The owner approved showing ONE GST-inclusive ex-works base price as page
     * content only (quoteOnlyPackagePrices.ts). feedTitle is the owner's meta title, the page <title>
     * (this SKU is never fed), and must stay byte-identical to productSEO "63".title; no brand suffix,
     * within the 65 characters the site inventory allows. h1Title is the owner's H1, word for word. */
    id: "63", sku: "POC-WOC-1008", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Weighbridge Operator Cabin, 10 × 8 ft",
    feedTitle: "Weighbridge Operator Cabin, 10 × 8 ft, with Console Desk",
    size: "10 × 8 ft (80 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Truck weighing operators",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); the weighbridge vendor supplies the indicator, PC, printer and UPS, and transport, lifting, placement and the plinth or steel stand are quoted per site.",
  },
  {
    /* PREFABRICATED CLASSROOM (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site Quote"
     * and kept out of the Merchant feed, as the copy's publishing notes say ("exclude the enquiry-only
     * listing from the Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and
     * feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also
     * withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: the base price is ex-works, the customer
     * prepares the plinth, and transport and on-site assembly are quoted per site. basePrice is 0 so no
     * figure here can ever be charged. The owner's copy shows ONE GST-inclusive ex-works base price as page
     * content only (quoteOnlyPackagePrices.ts). feedTitle is the page <title> (this SKU is never fed) and
     * must stay byte-identical to productSEO "73".title; no brand suffix, within the 65 characters the site
     * inventory allows. h1Title and feedTitle are the owner's H1 and meta title, as written. */
    id: "73", sku: "POC-PCR-3020", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Prefabricated Classroom, 30 × 20 ft, for Up to 40 Students",
    feedTitle: "Prefabricated Classroom, 30 × 20 ft, for Up to 40 Students",
    size: "30 × 20 ft (600 sq ft)",
    material: "Mild-steel portal frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "School classes",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); desks, benches, projector and AC are customer-supplied or quoted as options, the customer prepares the plinth, and transport and on-site assembly are quoted per site.",
  },
  {
    /* PORTABLE BAKERY OUTLET CABIN (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and kept out of the Merchant feed, as the copy says ("exclude the enquiry-only listing from the
     * Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false:
     * no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: transport, crane placement, plinth work and the external water and drainage
     * connections are quoted for the location. basePrice is 0 so no figure here can ever be charged. The
     * owner's copy shows ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts).
     * feedTitle is the owner's meta title, the page <title> (this SKU is never fed), and must stay
     * byte-identical to productSEO "72".title; no brand suffix, within the 65 characters the site inventory
     * allows. h1Title is the owner's H1, word for word. */
    id: "72", sku: "POC-BKO-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter",
    feedTitle: "Portable Bakery Outlet Cabin, 20 × 10 ft, Display Counter",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Bakery and cake outlets",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The base price is display-only page content (quoteOnlyPackagePrices.ts); the chilled display unit, oven, coffee machine and AC are optional, and transport, crane placement, plinth work and the external water and drainage connections are quoted for the location.",
  },
  {
    /* PORTABLE SCHOOL LIBRARY (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site Quote"
     * and kept out of the Merchant feed, as the copy's publishing notes say ("exclude the enquiry-only
     * listing from the Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and
     * feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also
     * withholds the template's fixed delivery promises (the Pan-India dispatch window and the shipping-terms
     * modal) and the sheet-steel grade row: the base price is ex-works, and transport, crane placement and
     * plinth work are quoted per site. basePrice is 0 so no figure here can ever be charged. The owner
     * approved showing ONE GST-inclusive ex-works base price as page content only
     * (quoteOnlyPackagePrices.ts). feedTitle is the owner's meta title, the page <title> (this SKU is never
     * fed), and must stay byte-identical to productSEO "75".title; no brand suffix, within the 65 characters
     * the site inventory allows. h1Title is the owner's H1, word for word (the copy gives both the same). */
    id: "75", sku: "POC-PSL-3012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable School Library, 30 × 12 ft, Approx. 2,500 Books",
    feedTitle: "Portable School Library, 30 × 12 ft, Approx. 2,500 Books",
    size: "30 × 12 ft (360 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "School and community libraries",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); books, catalogue equipment, AC and dehumidification equipment are customer-supplied or quoted as options, and transport, crane placement and plinth work are quoted per site.",
  },
  {
    /* PORTABLE CCTV MONITORING ROOM CABIN (owner's page copy, 2026-12-19). Enquiry-only from launch;
     * SOLD ONLINE from the 20 × 10 ft Merchant batch (owner brief 2026-12-23: the standard 20 × 10 ft
     * cabins use the site's existing PIN-zone freight). basePrice 298000 is the owner-approved display
     * price that was page content only (quoteOnlyPackagePrices.ts "POC-CMR-2010", kept as the record):
     * sellPrice(298000) = ₹3,51,640 incl. 18% GST, so the buy box, cart, checkout, Razorpay order,
     * JSON-LD and feed all carry the figure the page already showed. The delivery window, transport by
     * PIN zone and the optional installation line are the same shared terms as every other cabin sold
     * online (shippingZones.ts); nothing shared changes. feedTitle is the owner's meta title and the
     * page <title>, byte-identical to productSEO "68".title. h1Title is the owner's H1, word for word. */
    id: "68", sku: "POC-CMR-2010", basePrice: 298000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Portable CCTV Monitoring Room Cabin, 20 × 10 ft",
    feedTitle: "Portable CCTV Monitoring Room Cabin, 20 × 10 ft, Two Seats",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Site and plant CCTV rooms",
    deliveryDays: DELIVERY,
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Sold online from the 20 × 10 ft Merchant batch (2026-12-23). The monitors, recorders, switches, rack, UPS and AC come from the customer’s integrator or are quoted as options; plinth work is not part of the price.",
  },
  {
    /* PORTABLE MOBILE REPAIR SHOP CABIN (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and kept out of the Merchant feed, as the copy says ("exclude the enquiry-only listing from the
     * Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false:
     * no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: transport, lifting, placement and plinth work are quoted per site. basePrice is
     * 0 so no figure here can ever be charged. The owner's copy shows ONE GST-inclusive base price as page
     * content only (quoteOnlyPackagePrices.ts). SKU POC-MRS-1010 is the copy's; it shares no prefix with the
     * fed Portable Shop Cabin (POC-PSC-1010). feedTitle is the owner's meta title, the page <title> (this SKU
     * is never fed), and must stay byte-identical to productSEO "71".title; no brand suffix, within the 65
     * characters the site inventory allows. h1Title is the owner's H1, word for word. */
    id: "71", sku: "POC-MRS-1010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Mobile Repair Shop Cabin, 10 × 10 ft",
    feedTitle: "Portable Mobile Repair Shop Cabin, 10 × 10 ft, Glass Front",
    size: "10 × 10 ft (100 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Phone repair shops",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The base price is display-only page content (quoteOnlyPackagePrices.ts); tools, soldering equipment, the POS machine and split AC are customer-supplied or optional, and transport, lifting, placement and plinth work are quoted per site.",
  },
  {
    /* PORTABLE COMPUTER LAB (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site Quote" and
     * kept out of the Merchant feed, as the copy's publishing notes say ("exclude the enquiry-only listing
     * from the Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and
     * feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also
     * withholds the template's fixed delivery promises (the dispatch window and the shipping-terms modal)
     * and the sheet-steel grade row: the base price is ex-works, transport and site access for a 40 ft-long,
     * 12 ft-wide unit are confirmed with the transporter before the order is accepted, and crane placement
     * and plinth work are quoted per site. basePrice is 0 so no figure here can ever be charged. The owner
     * approved showing ONE GST-inclusive ex-works base price as page content only
     * (quoteOnlyPackagePrices.ts). feedTitle is the page <title> (this SKU is never fed) and must stay
     * byte-identical to productSEO "74".title; no brand suffix, within the 65 characters the site inventory
     * allows. h1Title is the owner's H1. */
    id: "74", sku: "POC-PCL-4012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Computer Lab, 40 × 12 ft, 20 Workstations",
    feedTitle: "Portable Computer Lab, 40 × 12 ft, 20 Workstations",
    size: "40 × 12 ft (480 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Schools and colleges",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); computers, active network equipment, UPS, projector and AC units are customer-supplied or quoted separately, and freight, crane placement and plinth work are quoted per site.",
  },
  {
    /* PORTABLE MAINTENANCE WORKSHOP (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Quote"
     * and kept out of the Merchant feed, as the copy's publication instructions say ("Keep the product
     * enquiry-only", "Do not enable Buy Now or Add to Cart", "Exclude from the Google Merchant feed").
     * kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false: no Add to Cart,
     * no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's fixed delivery
     * promises (the dispatch window and the shipping-terms modal) and the sheet-steel grade row: freight for
     * a 40 × 12 ft unit is confirmed with the transporter per route, and crane unloading, placement and the
     * foundation are not included. basePrice is 0 so no figure here can ever be charged. The owner's copy
     * shows ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts). feedTitle is the
     * page <title> (this SKU is never fed) and must stay byte-identical to productSEO "69".title; no brand
     * suffix, within the 65 characters the site inventory allows. h1Title is the owner's H1, matched to the
     * pictures (owner, 2026-12-19: "Match pictures: double doors", not a roller shutter). */
    id: "69", sku: "POC-PMW-4012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Maintenance Workshop, 40 × 12 ft, Double Doors",
    feedTitle: "Portable Maintenance Workshop, 40 × 12 ft, Double Doors",
    size: "40 × 12 ft (480 sq ft)",
    material: "Heavy-duty MS steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Equipment servicing",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The base price is display-only page content (quoteOnlyPackagePrices.ts); machine tools, the compressor and the chain block are optional equipment, and transport, crane unloading, placement and the foundation are quoted per site.",
  },
  {
    /* PORTABLE TICKET COUNTER CABIN (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and kept out of the Merchant feed, as the copy's publishing notes say ("exclude the
     * enquiry-only listing from the Merchant feed"). kind "custom" and priceConfirmed false make
     * isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item.
     * "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: the base price is ex-works, and transport,
     * placement and plinth work are quoted per site. basePrice is 0 so no figure here can ever be charged.
     * The owner approved showing ONE GST-inclusive ex-works base price as page content only
     * (quoteOnlyPackagePrices.ts). feedTitle is the page <title> (this SKU is never fed) and must stay
     * byte-identical to productSEO "70".title; no brand suffix, within the 65 characters the site inventory
     * allows. h1Title and feedTitle are the owner's H1 and meta title without "Two Windows": the pictures
     * show one service window, and the owner chose "Match the pictures" (2026-12-19). */
    id: "70", sku: "POC-TCC-1008", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Ticket Counter Cabin, 10 × 8 ft",
    feedTitle: "Portable Ticket Counter Cabin, 10 × 8 ft",
    size: "10 × 8 ft (80 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Ticket and billing counters",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); POS equipment, split AC and signage artwork are customer-supplied or quoted as options, and transport, placement and plinth work are quoted per site.",
  },
  {
    /* PORTABLE FIRST AID ROOM CABIN (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and kept out of the Merchant feed, as the copy says ("exclude the enquiry-only listing from the
     * Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false:
     * no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: transport, crane placement, plinth work and the external utility connections
     * are quoted per site. basePrice is 0 so no figure here can ever be charged. The owner's copy shows ONE
     * GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts). feedTitle is the owner's
     * meta title, the page <title> (this SKU is never fed), and must stay byte-identical to productSEO
     * "67".title; no brand suffix, within the 65 characters the site inventory allows. h1Title is the
     * owner's H1, word for word. */
    id: "67", sku: "POC-FAR-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable First Aid Room Cabin, 20 × 10 ft",
    feedTitle: "Portable First Aid Room Cabin, 20 × 10 ft | Medical Room",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Site first aid rooms",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The base price is display-only page content (quoteOnlyPackagePrices.ts); medicines, consumables and the oxygen set are customer-supplied or separately quoted, the split AC and geyser are optional, and transport, crane placement, plinth work and the external utility connections are quoted per site.",
  },
  {
    /* PORTABLE SALON CABIN (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site Quote" and
     * kept out of the Merchant feed, as the copy says ("Keep the listing enquiry-only and outside the
     * Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and feedEligible() false:
     * no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's
     * fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the
     * sheet-steel grade row: freight, crane placement, plinth work and the external water, drainage and
     * power connections are quoted per site. basePrice is 0 so no figure here can ever be charged. The
     * owner's copy shows ONE GST-inclusive base price as page content only (quoteOnlyPackagePrices.ts).
     * SKU POC-SLN-2010 (owner, 2026-12-19), not POC-PSC-2010: POC-PSC-1010 is the fed Portable Shop Cabin.
     * feedTitle is the owner's meta title, the page <title> (this SKU is never fed), and must stay
     * byte-identical to productSEO "66".title; no brand suffix, within the 65 characters the site inventory
     * allows. h1Title is the owner's H1, word for word. */
    id: "66", sku: "POC-SLN-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Salon Cabin, 20 × 10 ft, Two Styling Stations",
    feedTitle: "Portable Salon Cabin, 20 × 10 ft, Two Styling Stations",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Salons and grooming outlets",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The base price is display-only page content (quoteOnlyPackagePrices.ts); salon chairs, the geyser and split AC units are optional, and freight, crane placement, plinth work and the external water, drainage and power connections are quoted per site.",
  },
  {
    /* PORTABLE RETAIL SHOWROOM (owner's page copy, 2026-12-19) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and kept out of the Merchant feed, as the copy says ("Keep it enquiry-only and outside the
     * Merchant feed"). kind "custom" and priceConfirmed false make isPurchasable() and feedEligible()
     * false: no Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the
     * template's fixed delivery promises (the Pan-India dispatch window and the shipping-terms modal) and
     * the sheet-steel grade row: freight, crane placement and plinth work are quoted for each location,
     * and the transporter confirms the route for the 12 ft-wide unit first. basePrice is 0 so no figure
     * here can ever be charged. The owner's copy shows ONE GST-inclusive ex-works base price as page
     * content only (quoteOnlyPackagePrices.ts). feedTitle is the owner's meta title, the page <title>
     * (this SKU is never fed), and must stay byte-identical to productSEO "65".title; no brand suffix,
     * within the 65 characters the site inventory allows. h1Title is the owner's H1, word for word. */
    id: "65", sku: "POC-PRS-3012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Retail Showroom, 30 × 12 ft, Glass Front",
    feedTitle: "Portable Retail Showroom, 30 × 12 ft, Glass Front",
    size: "30 × 12 ft (360 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Roadside retail display",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-19). The ex-works base price is display-only page content (quoteOnlyPackagePrices.ts); the roller shutter, AC units and signage artwork are options, and freight, crane placement and plinth work are quoted for each location.",
  },
  {
    /* RESORT RECEPTION CABIN, 20 × 10 FT, WITH CHECK-IN COUNTER (owner's page copy, 2026-12-18).
     * Enquiry-only from launch; SOLD ONLINE from the 20 × 10 ft Merchant batch (owner brief 2026-12-23:
     * the standard 20 × 10 ft cabins use the site's existing PIN-zone freight). basePrice 299000 is the
     * owner-approved display price that was page content only (quoteOnlyPackagePrices.ts "POC-RRC-2010",
     * kept as the record): sellPrice(299000) = ₹3,52,820 incl. 18% GST, so the buy box, cart, checkout,
     * Razorpay order, JSON-LD and feed all carry the figure the page already showed. The delivery window,
     * transport by PIN zone and the optional installation line are the same shared terms as every other
     * cabin sold online (shippingZones.ts); nothing shared changes. The copy states no steel grade, and
     * the material is the documented one. feedTitle is the owner's meta title and the page <title>,
     * byte-identical to productSEO "61".title. */
    id: "61", sku: "POC-RRC-2010", basePrice: 299000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Resort Reception Cabin, 20 × 10 ft, with Check-in Counter",
    feedTitle: "Resort Reception Cabin, 20 × 10 ft, with Check-in Counter",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF-insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Resort and campsite check-in",
    deliveryDays: DELIVERY,
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Sold online from the 20 × 10 ft Merchant batch (2026-12-23). Plinth work is not part of the price.",
  },
  {
    /* ELECTRICAL CONTROL ROOM CABIN (owner's page copy, 2026-12-19). Enquiry-only from launch; SOLD ONLINE
     * as the next single Merchant product (owner brief 2026-12-24), one cabin per order
     * (singleUnitOffers.ts, owner 2026-12-24). basePrice 297000 is the owner-approved
     * price the page already showed as display-only content (quoteOnlyPackagePrices.ts "POC-ECR-2010",
     * now in git history): sellPrice(297000) = ₹3,50,460 incl. 18% GST, so the buy box, cart, checkout,
     * Razorpay order, JSON-LD and feed all carry that one figure. The delivery window, transport by PIN
     * zone and the optional installation line are the same shared terms as every other 20 × 10 ft cabin
     * sold online (shippingZones.ts; owner 2026-12-23: standard 20 × 10 ft cabins use the existing
     * PIN-zone freight); nothing shared changes. feedTitle is the owner's meta title and the page
     * <title>, byte-identical to productSEO "64".title. h1Title is the owner's H1, word for word. */
    id: "64", sku: "POC-ECR-2010", basePrice: 297000, priceConfirmed: true, kind: "product", inStock: true,
    h1Title: "Electrical Control Room Cabin, 20 × 10 ft",
    feedTitle: "Electrical Control Room Cabin, 20 × 10 ft | Panel-Ready",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame with 50 mm PUF sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "LT and MCC panel rooms",
    deliveryDays: DELIVERY,
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Sold online one cabin per order (owner brief 2026-12-24). The price is for the panel-ready cabin: LT panels, MCC panels, distribution boards, specialised switchgear and split AC are not included and can be supplied separately on quotation (owner, 2026-12-24). Field cabling, earth pits and the incoming supply come from the customer’s electrical contractor; plinth work is not part of the price.",
  },
  {
    /* PORTABLE GLASS OFFICE CABIN (owner's page copy, 2026-12-23) — ENQUIRY-ONLY, with "Request a Site
     * Quote" and excluded from the Merchant feed, as the copy's catalogue setup says (kind "custom",
     * priceConfirmed false, basePrice 0). Those make isPurchasable() and feedEligible() false: no Add to
     * Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's fixed delivery
     * promises (the Pan-India dispatch window and the shipping-terms modal) and the sheet-steel grade row:
     * the price is ex-works, and transport, unloading and placement are quoted for the delivery PIN code.
     * basePrice is 0 so no figure here can ever be charged. The owner approved showing ONE GST-inclusive
     * ex-works price as page content only (quoteOnlyPackagePrices.ts). feedTitle is the owner's meta title,
     * the page <title> (this SKU is never fed), and must stay byte-identical to productSEO "76".title; no
     * brand suffix, within the 65 characters the site inventory allows. h1Title is the owner's H1, word
     * for word. */
    id: "76", sku: "POC-PGO-4010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Glass Office Cabin, 40 × 10 ft",
    feedTitle: "Portable Glass Office Cabin, 40 × 10 ft | Toughened Glass Front",
    size: "40 × 10 ft (400 sq ft)",
    material: "Mild-steel frame, 50 mm sandwich panels and 12 mm toughened glass",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Offices with a meeting room",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-23). The ex-works price is display-only page content (quoteOnlyPackagePrices.ts); furniture, split AC units, blinds and the washroom option are priced separately, and transport, unloading and placement are quoted for the delivery PIN code.",
  },
  {
    /* PORTABLE FLOWER SHOP, 10 × 10 ft (owner's page copy, 2026-12-24) — ENQUIRY-ONLY: the copy's "Order and
     * Delivery Process" starts with an enquiry and a quotation, and the SKU is kept out of the Merchant feed
     * (kind "custom", priceConfirmed false, basePrice 0). Those make isPurchasable() and feedEligible() false: no
     * Add to Cart, no JSON-LD Offer and no Merchant feed item. "custom" also withholds the template's fixed
     * delivery promises (the Pan-India dispatch window and the shipping-terms modal) and the sheet-steel grade
     * row: transportation, unloading and positioning are confirmed for the delivery PIN code, and the schedules
     * in the quotation. basePrice is 0 so no figure here can ever be charged. The copy shows its standard
     * package price, with the GST breakdown, as page content only (quoteOnlyPackagePrices.ts). feedTitle is the
     * page <title> (this SKU is never fed) and must stay byte-identical to productSEO "84".title, within the 65
     * characters the site inventory allows, with no brand suffix. h1Title is the owner's H1, word for word. SKU
     * POC-PFS-1010 shares no prefix with the fed Portable Shop Cabin (POC-PSC-1010). */
    id: "84", sku: "POC-PFS-1010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Flower Shop – 10 × 10 ft",
    feedTitle: "Portable Flower Shop – 10 × 10 ft | Wet Floor & Chiller Bay",
    size: "10 × 10 ft (100 sq ft)",
    material: "Mild-steel frame, 50 mm insulated sandwich panels and a toughened glass front",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Florists and flower sellers",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-24). The standard package price is display-only page content (quoteOnlyPackagePrices.ts); the floral display chiller, air-conditioning unit, flowers, plants and stock, flower buckets and decorative accessories, POS machine and computer, custom signage lettering, civil foundation work and external utility connections are not included, the outdoor display shelf and rolling shutter are optional and quoted separately, and transportation, unloading and positioning are confirmed according to the delivery PIN code.",
  },
  {
    /* PORTABLE RESTAURANT CABIN (owner's page copy, 2026-12-24) — ENQUIRY-ONLY, with "Request a Quote" and
     * excluded from the Merchant feed (kind "custom", priceConfirmed false, basePrice 0). Those make
     * isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item.
     * "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: the price is ex-works, and transportation,
     * unloading and positioning are quoted for the delivery PIN code; freight for a 40 ft, 12 ft-wide unit is
     * not yet confirmed. basePrice is 0 so no figure here can ever be charged. The owner's copy shows ONE
     * GST-inclusive ex-works price as page content only (quoteOnlyPackagePrices.ts). h1Title is the owner's
     * H1, word for word. feedTitle is the page <title> (this SKU is never fed) and must stay byte-identical
     * to productSEO "78".title; no brand suffix, within the 65 characters the site inventory allows. */
    id: "78", sku: "POC-PRC-4012", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Restaurant Cabin – 40 × 12 ft",
    feedTitle: "Portable Restaurant Cabin – 40 × 12 ft | Kitchen and 24 Seats",
    size: "40 × 12 ft (480 sq ft)",
    material: "Mild-steel frame with 50 mm insulated sandwich panels",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Dine-in food outlets",
    deliveryDays: "Confirmed in your written quotation",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-24). The ex-works price is display-only page content (quoteOnlyPackagePrices.ts); cooking appliances, refrigeration, AC units, crockery, fire extinguishers and sign lettering are not included, and transportation, unloading and positioning are quoted for the delivery PIN code.",
  },
  {
    /* PORTABLE CLOUD KITCHEN, 20 × 10 ft (owner's page copy, 2026-12-24) — ENQUIRY-ONLY, with the copy's
     * "Request a Quote" and excluded from the Merchant feed (kind "custom", priceConfirmed false, basePrice 0).
     * Those make isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant
     * feed item. "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch window
     * and the shipping-terms modal) and the sheet-steel grade row: the price is ex-works, transportation,
     * unloading and positioning are quoted for the delivery location, and the copy's manufacturing period is
     * subject to confirmation at the time of order. basePrice is 0 so no figure here can ever be charged. The
     * copy shows ONE GST-inclusive ex-works price as page content only (quoteOnlyPackagePrices.ts). feedTitle
     * is the page <title> (this SKU is never fed) and must stay byte-identical to productSEO "79".title; no
     * brand suffix, within the 65 characters the site inventory allows. h1Title is the owner's H1, word for
     * word. */
    id: "79", sku: "POC-PCK-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Cloud Kitchen – 20 × 10 ft",
    feedTitle: "Portable Cloud Kitchen – 20 × 10 ft | Exhaust Hood & Rider Hatch",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame, 50 mm insulated sandwich panels and stainless steel kitchen lining",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Cloud kitchens and takeaway",
    deliveryDays: "Confirmed at the time of order",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-24). The ex-works price is display-only page content (quoteOnlyPackagePrices.ts); the commercial cooking stove, gas cylinders and gas supply installation, griddle, fryer, oven, refrigerator, freezer, utensils, fire extinguisher, fire blanket, signage lettering, civil foundation and external utility connections are not included, and transportation, unloading and positioning are quoted for the delivery location.",
  },
  {
    /* CONTAINER COFFEE SHOP, 20 × 10 ft (owner's page copy, 2026-12-24) — ENQUIRY-ONLY, with the copy's
     * "Request a Quote" and excluded from the Merchant feed (kind "custom", priceConfirmed false, basePrice 0).
     * Those make isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant
     * feed item. "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch window
     * and the shipping-terms modal) and the sheet-steel grade row: the price is ex-works, transportation,
     * unloading and positioning are quoted for the delivery location, and the copy confirms manufacturing and
     * dispatch schedules at the time of order. basePrice is 0 so no figure here can ever be charged. The copy
     * shows ONE GST-inclusive ex-works price as page content only (quoteOnlyPackagePrices.ts). feedTitle is the
     * page <title> (this SKU is never fed) and must stay byte-identical to productSEO "77".title; no brand
     * suffix, within the 65 characters the site inventory allows. h1Title is the owner's H1, word for word. */
    id: "77", sku: "POC-CCS-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Container Coffee Shop – 20 × 10 ft",
    feedTitle: "Container Coffee Shop – 20 × 10 ft | Takeaway Hatch & Seating",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame, 50 mm insulated sandwich panels and corrugated steel exterior",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Coffee and takeaway outlets",
    deliveryDays: "Confirmed at the time of order",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-24). The ex-works price is display-only page content (quoteOnlyPackagePrices.ts); the espresso machine, grinder, refrigerator, freezer, commercial cooking appliances, AC unit, exhaust fan, signage lettering, civil foundation and external utility connections are not included, and transportation, unloading and positioning are quoted for the delivery location.",
  },
  {
    /* PORTABLE ICE CREAM PARLOUR, 20 × 10 ft (owner's page copy, 2026-12-24) — ENQUIRY-ONLY: the copy's
     * "Order and Delivery Process" starts with an enquiry and a layout and quotation approval, and the SKU is
     * excluded from the Merchant feed (kind "custom", priceConfirmed false, basePrice 0). Those make
     * isPurchasable() and feedEligible() false: no Add to Cart, no JSON-LD Offer and no Merchant feed item.
     * "custom" also withholds the template's fixed delivery promises (the Pan-India dispatch window and the
     * shipping-terms modal) and the sheet-steel grade row: the price is ex-works, transportation and unloading
     * are confirmed for the delivery location, and the quotation approval confirms the manufacturing
     * schedule. basePrice is 0 so no figure here can ever be charged. The copy shows ONE standard package
     * price as page content only (quoteOnlyPackagePrices.ts). feedTitle is the page <title> (this SKU is never
     * fed) and must stay byte-identical to productSEO "86".title: the owner's H1 with the freezer bay and the
     * seating, within the 65 characters the site inventory allows, with no brand suffix. h1Title is the
     * owner's H1, word for word. */
    // Merchant readiness (owner, 2026-12-25): "a dispatch timeline of 7–10 working days, Monday to Saturday, subject
    // to confirmed manufacturing capability" (the site's DELIVERY). It stays enquiry-only "until payment, freight,
    // image and other Merchant eligibility requirements are satisfied", so this record is not changed yet.
    id: "86", sku: "POC-ICP-2010", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,
    h1Title: "Portable Ice Cream Parlour – 20 × 10 ft",
    feedTitle: "Portable Ice Cream Parlour – 20 × 10 ft | Freezer Bay & Seating",
    size: "20 × 10 ft (200 sq ft)",
    material: "Mild-steel frame, 50 mm insulated sandwich panels and a toughened glass front",
    // Short words only: the key-spec chip breaks a long word mid-word on a 320 px phone.
    bestFor: "Ice cream and dessert brands",
    deliveryDays: "Confirmed at quotation approval",
    googleProductCategory: CAT_CONSTRUCTION,
    productType: "Portable Cabins",
    note: "Enquiry-only from launch (owner, 2026-12-24). The standard package price is display-only page content (quoteOnlyPackagePrices.ts); ice cream display freezers, dipping cabinets, chest freezers, the soft-serve machine, waffle and dessert preparation equipment, air-conditioning units, the POS machine and computer, commercial equipment and utensils, stock, brand signage lettering and graphics, civil foundation work and external utility connections are not included, and transportation, unloading and placement are confirmed separately according to the delivery location.",
  },
];

const BY_ID = new Map(PRODUCT_COMMERCE.map((c) => [c.id, c]));

export function getCommerce(productId: string): ProductCommerce | undefined {
  return BY_ID.get(productId);
}

/**
 * Can a customer put this in the cart and pay for it right now?
 * Gates Add to Cart / Buy Now. TRUE for a rental booking too — the rental IS payable online.
 *
 * NOT the right predicate for anything that presents a price as the cost of OWNING the unit.
 * Use isOutrightSale() for that (price tables, category price bands, ItemList/Offer schema,
 * the Merchant feed). See PriceBasis on ProductCommerce.
 */
export function isPurchasable(productId: string): boolean {
  const c = BY_ID.get(productId);
  return !!c && c.kind === "product" && c.priceConfirmed && c.inStock;
}

/**
 * The product id whose OFFER a page or card sells: the id every price, Buy Now / Add to Cart
 * button, cart line and price list must use.
 *
 * Every product maps to itself, except a location page that sells another product's offer
 * (sellsProductId — today only the Peenya page, id 34 → Cargo Container for Sale, id 17). That
 * page maps to the product it sells, while that product is purchasable. If it ever is not, the
 * location page maps to itself and, being kind "location", shows no price and no cart button: it
 * can never fall back to a price of its own.
 *
 * NOT for the Product JSON-LD offer or the Merchant feed: those stay on the offer's own page,
 * keyed by its own id, so one item never carries two offers.
 */
export function offerProductIdFor(productId: string): string {
  const c = BY_ID.get(productId);
  const target = c?.kind === "location" ? c.sellsProductId : undefined;
  return target && target !== productId && isPurchasable(target) ? target : productId;
}

/** What the money on a SKU actually means. Absent = "outright". */
export function priceBasisOf(productId: string): PriceBasis {
  return BY_ID.get(productId)?.priceBasis ?? "outright";
}

/** True when the figure is RECURRING RENT, not the price of owning the unit. */
export function isRentalPrice(productId: string): boolean {
  return priceBasisOf(productId) === "monthly-rental";
}

/**
 * Suffix that must follow ANY human-visible price for this SKU.
 *
 * A rental figure is not hidden — the unit is genuinely bookable — but it is never shown bare,
 * because "₹16,520 incl. GST" beside outright-sale cards reads as the cost of owning it.
 * Returns "" for a normal sale, so call sites can append unconditionally.
 */
export function priceUnitSuffix(productId: string): string {
  return isRentalPrice(productId) ? " / month" : "";
}

/**
 * Payable online AND the figure is the outright purchase price of the unit.
 *
 * This is the predicate for every surface that states or compares a SALE price: price tables,
 * category price bands, ItemList/Offer structured data and the Merchant feed. A monthly rent
 * shown beside outright-sale units — or emitted as a schema.org Offer, which is what Google
 * reads into Shopping — misstates what the customer is buying.
 */
export function isOutrightSale(productId: string): boolean {
  return isPurchasable(productId) && !isRentalPrice(productId);
}

/**
 * Everything that may be submitted to Google Merchant Center.
 *
 * Rentals are excluded STRUCTURALLY, not by whitelist: a recurring rent can never be a
 * Shopping offer, so this must not depend on someone remembering to block the SKU in
 * FEED_IMAGE_POLICY. That block still exists as a second layer.
 */
export function feedEligible(): ProductCommerce[] {
  return PRODUCT_COMMERCE.filter(
    (c) => c.kind === "product" && c.priceConfirmed && c.inStock && (c.priceBasis ?? "outright") === "outright",
  );
}

/**
 * A genuine sale is on ONLY when compareAtBasePrice is set AND is strictly greater than the
 * current price. Anything else would render a strikethrough that never existed.
 */
export function hasGenuineSalePrice(c: ProductCommerce): boolean {
  return typeof c.compareAtBasePrice === "number" && c.compareAtBasePrice > c.basePrice;
}

/**
 * The six spec chips shown beside the price. Built from real catalog data only — a chip whose
 * value is unknown is DROPPED rather than filled with a guess.
 */
export function getKeySpecs(c: ProductCommerce): KeySpec[] {
  const chips: KeySpec[] = [
    { label: "Size", value: c.size },
    { label: "Range", value: c.productType },
    { label: "Delivery", value: c.deliveryDays },
    { label: "Frame / Material", value: c.material },
    // "Sold by" for a resold second-hand unit we did not build (productIdentifiers.ts).
    { label: brandRowLabel(c.sku), value: BRAND },
    { label: "Best For", value: c.bestFor },
    ...(c.extraSpecs ?? []),
  ];
  return chips.filter((chip) => chip.value && chip.value.trim().length > 0);
}
