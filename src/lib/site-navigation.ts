/**
 * SINGLE SOURCE OF TRUTH for the public site's header and footer navigation.
 *
 * Why this file exists: before it, the header and the footer each carried their own
 * hardcoded copy of the nav links, the product-category list, the phone numbers, the
 * addresses and the registration IDs. Four copies of the same facts drift — that is
 * exactly the failure mode src/lib/company.ts was created to stop for business
 * identity. This module does the same job for navigation.
 *
 * HARD RULES for anything added here:
 *
 * 1. EVERY href must resolve to a real route. Verified against app/**\/page.tsx.
 *    - `/manufacturing` does NOT exist — do not add it.
 *    - `/projects` exists only as a 301 to `/gallery` (next.config.ts) — link
 *      `/gallery` directly so users and crawlers skip the redirect hop.
 *    - There is NO `/search` route and no search backend. The header search box
 *      drives the existing client-side filter on /products; see HeaderSearch.
 * 2. Product categories are derived from `categories` in src/data/products.ts —
 *    never retyped. Those 15 slugs are live, indexed, and statically guaranteed to
 *    resolve (src/lib/products/merge.ts unions static categories over DB rows, so a
 *    Supabase outage cannot 404 them).
 * 3. Category URLs use the path form `/products/category/<slug>`. NEVER
 *    `/products?category=<slug>` — middleware.ts 301s that and strips the query.
 * 4. Business facts come from COMPANY (src/lib/company.ts). Do not retype a phone
 *    number, address, GSTIN or opening hour here.
 */

import { categories, type Category } from "@/data/products";
import { COMPANY } from "@/lib/company";

export interface NavLinkItem {
  name: string;
  href: string;
  /** Optional one-line description, used by the desktop mega menu. */
  description?: string;
  /** Marks an off-site link so the renderer can add target/rel. */
  external?: boolean;
}

/* ------------------------------------------------------------------ *
 * Primary navigation
 * ------------------------------------------------------------------ */

/**
 * The primary nav row. It gets a full-width row of its own beneath the brand/CTA
 * bar, so it no longer competes with the logo and action buttons for horizontal
 * space — which is what previously forced the desktop header up to a 1280px
 * breakpoint. Nine items fit comfortably from 1024px.
 *
 * The 15 product categories still live in the mega menu, not here. Every entry is a
 * confirmed route.
 */
export const primaryNavigation: NavLinkItem[] = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about-us" },
  { name: "Products", href: "/products" },
  { name: "Rentals", href: "/rental-service" },
  { name: "Projects", href: "/gallery" },
  { name: "Marketplace", href: "/marketplace" },
  { name: "Blog", href: "/blog" },
  { name: "FAQ", href: "/faq" },
  { name: "Contact", href: "/contact" },
];

/** Routes whose "current page" highlight is owned by the Products mega menu. */
export const PRODUCTS_ACTIVE_PREFIX = "/products";

/**
 * True when `href` is the page currently being viewed, for `aria-current="page"`
 * and the active styling in both the desktop bar and the mobile drawer.
 *
 * "/" must match exactly or it would light up on every route. Every other entry also
 * matches its descendants, so /blog stays highlighted while reading /blog/a-post.
 *
 * Lives here rather than beside the nav components so both renderers share one
 * definition (and so neither component file exports a non-component, which breaks
 * React Fast Refresh).
 */
export function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/* ------------------------------------------------------------------ *
 * Product mega menu
 * ------------------------------------------------------------------ */

const categoryBySlug = new Map<string, Category>(categories.map((c) => [c.slug, c]));

/** Resolves a slug to its live category record, or null if it was removed upstream. */
function category(slug: string): Category | null {
  return categoryBySlug.get(slug) ?? null;
}

export interface MegaMenuGroup {
  title: string;
  /** Slugs, in display order. Resolved against src/data/products.ts at build time. */
  slugs: string[];
}

/**
 * Every real category, grouped into four readable columns. Grouping is presentation only —
 * it invents no routes. If a slug is deleted from src/data/products.ts it simply drops out
 * of the menu (see megaMenuColumns).
 *
 * THIS LIST IS OPT-IN, unlike footerProductLinks which is derived from `categories`. A new
 * category therefore appears in the footer automatically but is INVISIBLE in the mega menu
 * until its slug is added to a column here. When you add a category, add it here too.
 */
export const megaMenuGroups: MegaMenuGroup[] = [
  {
    title: "Cabins & Offices",
    slugs: ["portable-cabins", "site-office-containers", "container-offices", "security-cabins"],
  },
  {
    title: "Worker Accommodation",
    slugs: ["labour-colony", "g1-workmen-accommodation", "bunker-bed-container-cabin"],
  },
  {
    title: "Sanitation & Storage",
    slugs: ["portable-toilet-cabins", "cargo-storage-shipping-containers", "storage-shed"],
  },
  {
    // prefab-building leads this column. prefab-homes follows it (moved here from Worker
    // Accommodation on owner request, 2026-12-18: houses, not worker accommodation), with its four
    // enquiry-only homes nested beneath it (categoryServiceLinks). home-construction was added
    // 2026-08-21 on owner request and, like the three below it, is still a placeholder category
    // awaiting products.
    title: "Buildings & Fit-out",
    slugs: [
      "prefab-building",
      "prefab-homes",
      "home-construction",
      "peb-building",
      "fabrication",
      "upvc-windows-doors",
      "modular-furniture",
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Service pages that live UNDER a category
 * ------------------------------------------------------------------ */

export interface CategoryServiceLink {
  /** The category slug this page belongs beneath. Must exist in src/data/products.ts. */
  parentSlug: string;
  name: string;
  href: string;
  /** One line, used where the surface has room for it (mega menu, mobile drawer). */
  description: string;
}

/**
 * SERVICE PAGES NESTED UNDER A CATEGORY.
 *
 * Every category list on this site is derived from the product catalogue — the sidebar on
 * /products, the mega-menu columns, the mobile drawer. That means a page which is NOT a product
 * has no way of appearing in any of them, however relevant it is. Building Construction
 * Contractor was in exactly that position: a real page, in the sitemap, linked from the body of
 * its category page, and invisible in every navigation list on the site.
 *
 * This is the one registry those surfaces read to render such a page directly beneath its
 * parent. `parentSlug` is matched against the live catalogue, so an entry whose category is
 * renamed or emptied simply stops rendering rather than pointing somewhere confusing.
 *
 * KEEP IT SMALL. This is for pages that genuinely belong under a category and would otherwise be
 * unreachable from navigation — not a general link dump.
 */
export const categoryServiceLinks: CategoryServiceLink[] = [
  /* Steel Portable Cabin sits directly beneath Portable Cabins in the "Cabins & Offices"
   * column (owner request, 2026-09-05). It is a PRODUCT, not a service page, so strictly it
   * is the first entry here that stretches this registry's original purpose — but the reason
   * is the same one the registry exists for: the mega-menu columns are built from CATEGORY
   * slugs, so an individual product cannot appear in them however much traffic it deserves.
   * Splicing it here is what puts it in BOTH menus (desktop ProductMegaMenu and the mobile
   * drawer both render megaMenuColumns) with the nested styling already defined for them.
   *
   * Since 2026-12-08 /products/steel-portable-cabin 301s to /products/ms-portable-cabin (the owner
   * confirmed on 2026-12-04 that the two are the same product; src/data/redirectedProducts.ts). The
   * entry keeps its place and its "steel" wording, the term buyers search for, but links straight
   * to the one page that sells the cabin, so no menu link points at a redirect. */
  {
    parentSlug: "portable-cabins",
    name: "Steel (MS) Portable Cabin",
    href: "/products/ms-portable-cabin",
    description: "Steel cabins for offices, accommodation and site facilities.",
  },
  /* Metal Portable Cabin — the "choose your metal" hub (owner request, 2026-09-05). Added AFTER
   * the Steel entry so that entry keeps the position it already had. Unlike everything else in
   * this registry it sells nothing: it is a guide comparing MS, galvanised, colour-coated and
   * container-grade skins, and it routes on to the pages that do sell them. That is exactly the
   * case this registry exists for — it is not a category, so no category-derived list can reach
   * it, and without an entry here it would be invisible in both menus. */
  {
    parentSlug: "portable-cabins",
    name: "Metal Portable Cabin",
    href: "/products/metal-portable-cabin",
    description: "Compare MS, galvanised and colour-coated skins before you choose",
  },
  /* Container Cafe and Restaurant (owner request, 2026-10-19). It is the existing product page (id 47,
   * filed under Portable Cabins with no category of its own, per the owner on 2026-10-17), so like Steel
   * Portable Cabin it needs an entry here to appear in either menu. Added AFTER Metal so the earlier
   * entries keep their positions. Quote-only, so the line carries no price; the wording is condensed from
   * the product's shortDescription, adding nothing it doesn't say. */
  {
    parentSlug: "portable-cabins",
    name: "Container Cafe and Restaurant",
    href: "/products/container-cafe-restaurant",
    description: "Takeaway kiosks, dine-in cafes and full-kitchen restaurants, built to order",
  },
  /* TWO contractor service pages sit under Home Construction, listed here in the same order the
   * cards use on the category page itself (HomeConstructionCategoryContent) so the sidebar, the
   * mega menu and the page body all agree. They are split by PLACE, not by wording: one owns the
   * city, the other owns a locality inside Electronic City. Keep these two names distinct — if a
   * later edit makes them read alike, the two pages go back into one auction and both drop out.
   * See the header comment on
   * app/(site)/products/home-construction/residential-building-construction-contractor/page.tsx
   * before editing either. */
  {
    parentSlug: "home-construction",
    name: "Construction Contractor in Shikaripalya",
    href: "/products/home-construction/residential-building-construction-contractor",
    description: "Houses, added floors and rental blocks on plots in Shikaripalya, Electronic City",
  },
  {
    parentSlug: "home-construction",
    name: "Building Construction Contractor",
    href: "/products/home-construction/building-construction-contractor",
    description: "Houses and villas built on your plot in Bangalore — quote after a site visit",
  },
  /* The four enquiry-only Prefab Homes, beneath their category (owner request, 2026-12-18: "Add the four
   * enquiry-only homes under Prefab Homes in the Products menu"). Like Steel Portable Cabin they are
   * PRODUCTS, so the category-built columns cannot reach them without an entry here. Smallest first, so
   * the list reads as a size range: 20 × 12 ft room, 30 × 12 ft studio, 40 × 12 ft 1BHK, two 30 × 12 ft
   * modules. Each name is the page's own keyword name without its size, which the line below carries.
   *
   * NO PRICE in these lines. The menu renders on every page, including the product pages in the Merchant
   * feed, where a second ₹ figure would conflict with the one fixed price; the price shows on each home's
   * card and page instead. The wording is condensed from each product's shortDescription and adds nothing
   * it doesn't say. Added AFTER the earlier entries so they keep their positions. */
  {
    parentSlug: "prefab-homes",
    name: "Prefab Farm Stay Cottage",
    href: "/products/portable-farm-stay-room",
    description: "20 × 12 ft guest room with an attached bathroom",
  },
  {
    parentSlug: "prefab-homes",
    name: "Portable Studio House",
    href: "/products/portable-studio-home-30x12",
    description: "30 × 12 ft studio with a kitchenette and bathroom",
  },
  {
    parentSlug: "prefab-homes",
    name: "Portable 1BHK House",
    href: "/products/portable-1bhk-home",
    description: "40 × 12 ft home with a bedroom, living room and kitchenette",
  },
  {
    parentSlug: "prefab-homes",
    name: "Portable Courtyard House",
    href: "/products/portable-courtyard-house",
    description: "Two 30 × 12 ft modules with a covered sit-out between them",
  },
  /* The Container Hotel Suite (owner, 2026-12-24: filed under Prefab Homes, with its line in this menu like the
   * four homes above). It is a hospitality suite rather than a home, so it closes the list after the homes'
   * size range instead of joining it, and every earlier line keeps its place. No price, as above. */
  {
    parentSlug: "prefab-homes",
    name: "Container Hotel Suite",
    href: "/products/container-hotel-suite",
    description: "40 × 12 ft suite with an ensuite and private deck",
  },
];

/** The service pages that belong under one category, in registry order. */
export function serviceLinksForCategory(slug: string): CategoryServiceLink[] {
  return categoryServiceLinks.filter((link) => link.parentSlug === slug);
}

export interface MegaMenuColumn {
  title: string;
  items: Array<{
    name: string;
    href: string;
    description: string;
    icon: string;
    /** True for a service page rendered beneath its parent category, not a category itself. */
    nested?: boolean;
  }>;
}

/**
 * Mega menu columns with every slug resolved to its real name/description/icon.
 *
 * A category's service pages (categoryServiceLinks, defined below) are spliced in DIRECTLY AFTER
 * their parent and marked `nested`, so the menu shows the same parent → child relationship the
 * sidebar does. Without this a service page cannot appear in the menu at all: these columns are
 * built from category slugs, and a page that is not a product is not a category.
 */
export const megaMenuColumns: MegaMenuColumn[] = megaMenuGroups.map((group) => ({
  title: group.title,
  items: group.slugs
    .map((slug) => category(slug))
    .filter((c): c is Category => c !== null)
    .flatMap((c) => [
      {
        name: c.name,
        href: `/products/category/${c.slug}`,
        description: c.description,
        icon: c.icon,
      },
      ...categoryServiceLinks
        .filter((link) => link.parentSlug === c.slug)
        .map((link) => ({
          name: link.name,
          href: link.href,
          description: link.description,
          // Inherits the parent's icon so the child reads as part of the same family.
          icon: c.icon,
          nested: true,
        })),
    ]),
}));

/**
 * The mega menu's right-hand rail. Secondary journeys that are not categories —
 * all confirmed routes.
 */
export const megaMenuFeatured: NavLinkItem[] = [
  { name: "View All Products", href: "/products", description: "The complete range, with specs and prices" },
  { name: "Cabins on Rent", href: "/rental-service", description: "Monthly rental with delivery and installation" },
  { name: "Marketplace", href: "/marketplace", description: "Location deals on cabins and containers across India" },
  { name: "Shop Portable Cabins", href: "/products/category/portable-cabins", description: "Fixed-price cabins, ready to order online" },
  { name: "Offers & Promotions", href: "/promotions", description: "Location-wise deals across Indian cities" },
];

/* ------------------------------------------------------------------ *
 * Footer link groups
 * ------------------------------------------------------------------ */

/**
 * ALL 15 category links, in the footer.
 *
 * Not a subset, deliberately. The old header rendered every category into the static
 * HTML (its dropdown was CSS-hover, so the links were always in the DOM, merely
 * hidden). The new mega menu only mounts when opened, which is the right call for
 * accessibility but removes those links from the HTML. Carrying the full set here —
 * in a Server Component that renders on every public page — keeps all 15 commercial
 * category URLs internally linked sitewide, which is what they had before.
 *
 * Derived from `categories`, so this list cannot drift from the real slugs.
 */
export const footerProductLinks: NavLinkItem[] = categories.map((c) => ({
  name: c.name,
  href: `/products/category/${c.slug}`,
}));

/** Appended after the category list so "View All" is always last. */
export const footerProductsViewAll: NavLinkItem = { name: "View All Products", href: "/products" };

export const footerCompanyLinks: NavLinkItem[] = [
  { name: "About Us", href: "/about-us" },
  { name: "Projects & Gallery", href: "/gallery" },
  { name: "Cities We Serve", href: "/cities-we-serve" },
  { name: "Marketplace", href: "/marketplace" },
  { name: "Offers & Promotions", href: "/promotions" },
  { name: "Blog", href: "/blog" },
  { name: "Careers", href: "/careers" },
];

export const footerSupportLinks: NavLinkItem[] = [
  // No "Request a Quote" here by owner decision: quote CTAs are not promoted in
  // global chrome. /contact stays reachable via the header nav and the bottom bar.
  { name: "Cabins on Rent", href: "/rental-service" },
  { name: "FAQs", href: "/faq" },
  { name: "Shipping & Delivery Policy", href: "/shipping" },
  { name: "Warranty Policy", href: "/warranty" },
  // No /my-account here: it is robots-disallowed and noindex,nofollow, so a sitewide
  // footer link to it would spend crawl budget on a page we ask not to be indexed.
  // The account link lives in the header, where signed-in users look for it.
];

/**
 * The policy set required by Google Merchant Center. BUSINESS-CRITICAL: every one
 * of these must stay publicly reachable from the footer with no login and with no
 * JavaScript dependency — never move these behind a client-side accordion.
 */
export const footerPolicyLinks: NavLinkItem[] = [
  { name: "Payment Policy", href: "/payment-policy" },
  { name: "Return, Refund & Cancellation Policy", href: "/refund-policy" },
  { name: "Customised Product Policy", href: "/custom-product-policy" },
  { name: "Shipping & Delivery Policy", href: "/shipping" },
  { name: "Warranty Policy", href: "/warranty" },
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms & Conditions", href: "/terms-and-conditions" },
];

/** Compact policy row for the bottom bar. */
export const bottomBarLinks: NavLinkItem[] = [
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms & Conditions", href: "/terms-and-conditions" },
  { name: "Refund Policy", href: "/refund-policy" },
  { name: "Shipping Policy", href: "/shipping" },
  { name: "Contact", href: "/contact" },
];

/* ------------------------------------------------------------------ *
 * Contact + social
 * ------------------------------------------------------------------ */

export const primaryPhone = COMPANY.phones[0];
export const secondaryPhone = COMPANY.phones[1];

/** Pre-filled WhatsApp deep link. Same number and wording as the floating button. */
export const whatsappUrl = `${COMPANY.whatsapp.url}?text=${encodeURIComponent(
  "Hi, I'd like a quote",
)}`;

/**
 * Social profiles.
 *
 * The hrefs below are the exact URLs the live footer has been shipping — they are
 * known-good. COMPANY.social holds cleaner canonical forms of the same three
 * profiles (and JSON-LD `sameAs` uses those), but swapping a verified-working link
 * for one this codebase cannot verify is a regression risk with no user-facing
 * gain, so the working URLs are kept. If the owner confirms the canonical forms
 * resolve, replace these with COMPANY.social and the two will finally agree.
 */
export const socialLinks = [
  { name: "Facebook", href: "https://www.facebook.com/share/1ZMvxG4MGy/", icon: "facebook" },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/portable-office-cabin-9b939a168?utm_source=share&utm_content=profile&utm_medium=member_android",
    icon: "linkedin",
  },
  { name: "Instagram", href: "https://www.instagram.com/portableofficecabin?igsh=d3Z5azNvM3o0ZDI3", icon: "instagram" },
] as const;

/* ------------------------------------------------------------------ *
 * Trust indicators
 * ------------------------------------------------------------------ */

/**
 * Trust statements. Each one is backed by data already published on this site —
 * the ISO certificate number, GSTIN and Udyam number all come from COMPANY, and
 * "Manufacturer" / "PAN India delivery" restate the Organization + LocalBusiness
 * JSON-LD (areaServed spans the country). No unbacked figure (years in business,
 * project counts, client percentages) appears here — those strings are
 * inconsistent across the site and are not in the verified-facts file.
 */
/**
 * The statements in the slim bar above the header.
 *
 * A manufacturer-location statement is deliberately NOT here: the LocationStrip above this
 * bar already opens every page with "Portable Cabin Manufacturer Serving Bangalore •
 * Karnataka & Tamil Nadu", so repeating it one row below said the same thing twice.
 *
 * Both remaining statements are substantiated by content already on this site:
 * customisation is the documented quote-only build path, and PAN-India delivery restates
 * the LocalBusiness areaServed. No unbacked figure (years, project counts) appears here.
 */
export const topBarTrustItems = [
  // Custom builds are the documented quote-only path, so this links to the existing
  // customer-facing size/price calculator (CabinCalculatorSection, id="cabin-calculator")
  // rather than a purchasable listing — clicking it opens that calculator.
  { label: "Custom sizes available", icon: "tag", href: "/#cabin-calculator" },
  { label: "Delivery across India", icon: "truck" },
] as const;

/**
 * Statutory registrations surfaced in the trust bar as CLICK-TO-REVEAL badges.
 *
 * The "… Verified" label is always visible; the registration number appears only when
 * the visitor clicks the badge (see VerifiedBadges.tsx). Both values come from COMPANY —
 * the single source of truth for the GSTIN and the Udyam / MSME number — so the trust bar
 * can never drift from the certificate or print a stale number. `srLabel` is the plain
 * name of the field for assistive tech and the revealed popover heading.
 */
/** One click-to-reveal badge. `showFrom: "lg"` keeps a long label hidden below lg (VerifiedBadges). */
type TopBarVerification = {
  readonly id: string;
  readonly label: string;
  readonly srLabel: string;
  readonly value: string;
  readonly showFrom?: "lg";
};

export const topBarVerifications: readonly TopBarVerification[] = [
  { id: "gst", label: "GST Verified", srLabel: "GSTIN", value: COMPANY.gstin },
  // "Registered", not "Verified": Udyam is a REGISTRATION, and this is the approved wording.
  { id: "msme", label: "MSME Registered", srLabel: "Udyam / MSME", value: COMPANY.udyam },
  // The "ISO 9001:2015 Certified Company" badge was removed (draft, owner evidence pending): no
  // certificate copy, certification body, scope or validity is on record (claims inventory E1 in docs/claims/sitewide-claims-2026-11-26.md).
];

/**
 * The geo line in the slim strip under the header (LocationStrip.tsx) — SERVER-RENDERED on
 * every Layout page so crawlers see the manufacturer location + service area in the initial
 * HTML of the whole site, not just on the pages that mention it in body copy.
 *
 * WORDING IS LOAD-BEARING: this says "Serving Bangalore", NOT "Manufacturer in Bangalore".
 * Manufacturing happens at ONE place only — the Tamil Nadu factory at Kamandoddi near Hosur
 * (COMPANY.addresses.tamilNaduFactory). Bangalore is an OFFICE only
 * (COMPANY.addresses.bangaloreOffice, Electronic City); the Hoskote works was retired on
 * 2026-08-09, so any "manufacturer IN Bangalore" phrasing is now a false location claim.
 * "Karnataka & Tamil Nadu" states the two home states and narrows nothing: PAN-India
 * delivery remains claimed one row above in the top bar.
 */
export const locationStripText =
  "Portable Cabin Manufacturer Serving Bangalore • Karnataka & Tamil Nadu";

export const footerTrustItems = [
  { label: "MSME Registered", icon: "badge" },
  { label: "GST Invoice", icon: "receipt" },
  { label: "PAN India Delivery", icon: "truck" },
  { label: "In-house Manufacturing", icon: "factory" },
] as const;

/** Statutory registrations in the footer bottom bar, from COMPANY. The ISO 9001:2015 row was
 *  removed (draft, owner evidence pending; claims inventory E1 in docs/claims/sitewide-claims-2026-11-26.md). */
export const registrationBadges = [
  { label: "GSTIN", value: COMPANY.gstin },
  { label: "MSME / Udyam", value: COMPANY.udyam },
] as const;

/**
 * The company blurb. Kept in step with the Organization/LocalBusiness JSON-LD
 * descriptions so the visible footer and the structured data tell one story.
 */
export const companyBlurb =
  "Portable Office Cabin is a manufacturer of portable cabins, container offices, site offices, " +
  "labour colonies, security cabins, toilet cabins, prefab homes and customised modular structures — " +
  "built in our own facilities and delivered ready to use across India.";
