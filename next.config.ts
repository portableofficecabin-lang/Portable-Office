import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { gcrCspAdditions } from "./src/data/googleCustomerReviews";
import { encodeBuildActivation, resolveConversionActivation } from "./src/lib/commerce/conversionActivation";

/* ── DEPLOYMENT IDENTITY ──────────────────────────────────────────────────────────────────────
 * Ties the running site to the exact Git commit it was built from. It is read back from
 * GET /api/build-info and by the post-deploy check in .github/workflows/deploy-hostinger.yml.
 *
 * WHY: Next's default BUILD_ID is a random string. The VPS builds the site itself (the legacy
 * in-place script, or the release-based deploy/deploy-portable-office.sh), so nothing that a
 * visitor or the deploy workflow could see said which commit is live, and a deploy could only
 * be checked by status codes.
 *
 * WHAT: three values, fixed ONCE per `next build`:
 *   commit  — 40-hex SHA. The first valid one of:
 *               DEPLOY_COMMIT_SHA (explicit override)
 *               REVISION (written by the release script; its git-archive export has no .git)
 *               `git rev-parse HEAD` (the legacy in-place checkout, and CI)
 *               GITHUB_SHA
 *             else "unknown"
 *   builtAt — ISO time when the build started
 *   buildId — "<sha12>_<base36 ms>", 21 characters. It is still unique per build, so a re-run of
 *             the same commit gets a new id and the stale-page checks keep working, and it now
 *             names its commit. It is returned from generateBuildId, so it IS Next's BUILD_ID, the
 *             "b" value every page carries. An underscore, not a hyphen: Next writes the id into
 *             build-time-prerendered pages as <!--id--> with "-" rewritten to "_" and the id cut
 *             to 24 characters, so this form makes that comment match the id exactly.
 * Next loads this file in its build worker processes as well. The first load stores the values
 * in process.env (inherited by workers), so .next/BUILD_ID and the values inlined into
 * /api/build-info always agree.
 *
 * PUBLIC BY DESIGN: the repository is public, so the commit SHA is not secret, and the build id
 * is already in every page's HTML. Nothing else (env, paths, hosts, versions) is exposed. */
const COMMIT_SHA = /^[0-9a-f]{40}$/;
const IDENTITY_ENV = "__POC_DEPLOYMENT_IDENTITY";

function resolveCommit(): string {
  const sources: Array<() => string | undefined> = [
    () => process.env.DEPLOY_COMMIT_SHA,
    () => {
      const file = join(process.cwd(), "REVISION");
      return existsSync(file) ? readFileSync(file, "utf8") : undefined;
    },
    () =>
      execFileSync("git", ["rev-parse", "HEAD"], {
        cwd: process.cwd(),
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
        timeout: 5000,
      }),
    () => process.env.GITHUB_SHA,
  ];
  for (const source of sources) {
    try {
      const sha = source()?.trim().toLowerCase();
      if (sha && COMMIT_SHA.test(sha)) return sha;
    } catch {
      /* not available here — try the next source */
    }
  }
  return "unknown";
}

function deploymentIdentity(): { commit: string; buildId: string; builtAt: string } {
  // Re-use the identity a parent build process stored, but only if every field has the shape this
  // file produces. Nothing taken from the environment can reach /api/build-info unchecked.
  const inherited = process.env[IDENTITY_ENV];
  if (inherited) {
    try {
      const v = JSON.parse(inherited);
      if (
        (v.commit === "unknown" || COMMIT_SHA.test(v.commit)) &&
        /^[a-z0-9]{1,12}_[a-z0-9]{1,12}$/.test(v.buildId) &&
        typeof v.builtAt === "string" &&
        !Number.isNaN(Date.parse(v.builtAt)) &&
        new Date(v.builtAt).toISOString() === v.builtAt
      ) {
        return { commit: v.commit, buildId: v.buildId, builtAt: v.builtAt };
      }
    } catch {
      /* malformed — recompute below */
    }
  }
  const commit = resolveCommit();
  const now = new Date();
  const identity = {
    commit,
    builtAt: now.toISOString(),
    buildId: `${commit === "unknown" ? "nocommit" : commit.slice(0, 12)}_${now.getTime().toString(36)}`,
  };
  process.env[IDENTITY_ENV] = JSON.stringify(identity);
  return identity;
}

const identity = deploymentIdentity();

/* ── MERCHANT CONVERSION CANDIDATES: TEST-ONLY ACTIVATION ─────────────────────────────────────
 * See src/lib/commerce/conversionActivation.ts (owner, 2026-12-25). Worked out once per load, from this
 * process's environment, and ALWAYS written into the bundle as POC_MERCHANT_CONVERSION_ACTIVE: "" unless every
 * isolated-test condition holds, so a value of that name set directly in the environment never reaches the
 * app. Production sets none of the test variables, so it builds "" and every candidate stays enquiry-only. The
 * server checks its own environment again whenever the catalogue loads. Only refusal codes are printed, and
 * only when an activation was requested, so a production build log is unchanged. */
const conversionActivation = resolveConversionActivation(process.env);
if (conversionActivation.requested) {
  console.log(
    conversionActivation.refusals.length === 0
      ? `merchant conversion test activation: ON for ${conversionActivation.active.join(", ")} (isolated test environment)`
      : `merchant conversion test activation: OFF (${conversionActivation.refusals.join(", ")})`,
  );
}

/* ── CITY-PAGE <lastmod> AT BUILD ─────────────────────────────────────────────────────────────
 * The sitemap's city-page dates come from git history (scripts/seo/sitemap-lastmod.ts). During
 * `next build` that script runs with --build against the commit being built, and its result is
 * inlined as CITY_LASTMOD_BUILD (read by src/lib/seo/cityLastmod.ts). A release that edits or adds
 * city pages therefore ships dated by its own build, with no follow-up manifest PR (issue #471).
 *
 * It needs that commit's history. The legacy in-place checkout, CI and laptop clones have it; a
 * release export (deploy/deploy-portable-office.sh) has REVISION, and the script's full clone two
 * levels up. Without usable history (shallow clone, no clone, git missing) or on any error the value
 * is empty, and the committed src/data/sitemapLastmod.json applies exactly as before.
 *
 * Only `next build` runs it (see the default export), once per build process: Next loads this config
 * in its main build process only, and a repeated load in that process reuses the first result
 * (kept on globalThis, not in process.env, so its size never meets an environment-variable limit).
 * One build-log line names the outcome ("city lastmod: …"); on the VPS it also appears in the
 * deploy workflow's log. */
const cityLastmodCache = globalThis as typeof globalThis & { __pocCityLastmodBuild?: string };

function cityLastmodAtBuild(): string {
  if (cityLastmodCache.__pocCityLastmodBuild !== undefined) return cityLastmodCache.__pocCityLastmodBuild;
  let value = "";
  const run = spawnSync(
    process.execPath,
    ["--import", "tsx", "--import", "./scripts/asset-stub-register.mjs", "scripts/seo/sitemap-lastmod.ts", "--build"],
    { cwd: process.cwd(), encoding: "utf8", timeout: 180_000, maxBuffer: 32 * 1024 * 1024 },
  );
  const note = (run.stderr ?? "").trim().split("\n").filter(Boolean).pop() ?? "";
  try {
    if (run.status !== 0) throw new Error((run.error?.message ?? note) || `exit ${run.status}`);
    const parsed = JSON.parse(run.stdout) as { cities?: Record<string, unknown> };
    if (Object.keys(parsed.cities ?? {}).length === 0) throw new Error(note || "no city page dated");
    value = JSON.stringify(parsed);
    console.log(`city lastmod: ${note.replace(/^sitemap-lastmod --build: /, "")}`);
  } catch (err) {
    console.warn(
      `city lastmod: git history not used (${err instanceof Error ? err.message : String(err)}); ` +
        "the committed src/data/sitemapLastmod.json applies",
    );
  }
  cityLastmodCache.__pocCityLastmodBuild = value;
  return value;
}

// Content-Security-Policy.
// A static (non-nonce) policy is used deliberately so the site's static/ISR
// rendering is preserved — a per-request nonce would force every page into
// dynamic rendering AND breaks Next.js chunk loading under strict-dynamic if the
// nonce is not propagated perfectly. Because of that, 'unsafe-inline' is required
// for scripts (inline gtag bootstrap in app/layout.tsx + JSON-LD blocks) and
// styles (React inline styles, recharts). External origins are limited to the
// ones the app actually talks to.
const isDev = process.env.NODE_ENV !== "production";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://qsrlfsjtuymuhvwnsegq.supabase.co";
const supabaseWs = supabaseUrl.replace(/^https:/, "wss:");

// Razorpay Checkout is loaded from checkout.razorpay.com and renders the card/UPI/netbanking
// form inside its own iframe, talking back to api.razorpay.com (+ lumberjack.razorpay.com for
// its telemetry). Without all three of script-src / frame-src / connect-src below, the payment
// modal opens blank and fails silently — the browser blocks it and nothing surfaces in the UI.
const razorpayOrigins = "https://checkout.razorpay.com https://api.razorpay.com https://*.razorpay.com";

// Google Customer Reviews' survey opt-in (order confirmation screen) loads its script from
// apis.google.com and shows its dialog in a www.google.com frame. Both are added ONLY while the
// programme is switched on (GCR_MERCHANT_ID in src/data/googleCustomerReviews.ts); while it is off
// these are empty strings and the policy below is unchanged.
const gcrCsp = gcrCspAdditions();

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://checkout.razorpay.com${gcrCsp.scriptSrc}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' https: data: blob:",
  `connect-src 'self' ${supabaseUrl} ${supabaseWs} https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com ${razorpayOrigins}${isDev ? " ws: wss:" : ""}`,
  `frame-src 'self' ${razorpayOrigins}${gcrCsp.frameSrc}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  // Razorpay's netbanking/3-D Secure flows hand off to the issuing bank, so the checkout
  // iframe must be able to POST to origins other than our own.
  "form-action 'self' https://*.razorpay.com",
  "frame-ancestors 'none'",
];
if (!isDev) cspDirectives.push("upgrade-insecure-requests");
const contentSecurityPolicy = cspDirectives.join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-XSS-Protection", value: "1; mode=block" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Private/dynamic routes that must NEVER be cached by a browser, proxy or CDN
// (they render per-user session/cart/admin data). These get an explicit no-store
// at the edge AND most already export `dynamic = "force-dynamic"`. Keep this list
// in sync with the Cloudflare "bypass cache" rule (see CLOUDFLARE_CACHE.md).
const PRIVATE_PATHS = [
  "/admin/:path*",
  "/cart",
  "/checkout",
  "/login",
  "/register",
  "/my-account/:path*",
  "/forgot-password",
  "/reset-password",
  "/auth/:path*",
  /* Shared concept-animation previews. PRIVATE CONTENT reachable by URL: each one shows a
   * customer's own building render behind an unguessable slug.
   *
   * It belongs here, not in the public bucket, for two separate reasons:
   *   • CACHING — the public rule is `s-maxage=3600`, so a CDN would keep serving a preview for
   *     an hour AFTER the owner revoked the link. `no-store` makes revocation immediate.
   *   • INDEXING — X-Robots-Tag: noindex,nofollow, matching the page's own metadata. The page is
   *     deliberately NOT robots.txt-disallowed: blocking the crawl would stop Google reading the
   *     noindex it is meant to obey.
   * The page is also absent from the sitemap. */
  "/concept-animation/:path*",
];
const NO_STORE = "private, no-store, no-cache, must-revalidate, max-age=0";

// Public/SEO HTML: the browser always revalidates (max-age=0) so users never see
// stale HTML, but a shared cache / CDN MAY cache the document (s-maxage) and serve
// it stale while it revalidates in the background. s-maxage is a sane default that
// roughly mirrors the ISR `revalidate` windows used by the route segments (home /
// listings 1h, product/category 30m, blog 24h); Cloudflare can refine per-path.
const PUBLIC_HTML_CACHE = "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400";

// MERCHANT LANDING PAGES (/products/<slug>) get a much shorter edge window. These are the
// exact URLs Googlebot fetches from the Merchant feed, and they are the ONLY URLs a shopper
// reaches from Shopping. A transient bad response (deploy restart, truncated stream, origin
// error) cached at the edge poisons precisely the CLEAN canonical URL — while every tracked
// ?srsltid=... variant busts the cache and renders fine — which Google reports as "user
// cannot complete purchase". With s-maxage 3600 + SWR 86400 a poisoned copy could survive a
// DAY; with 300/600 it heals in minutes, and the origin is ISR-cached so the extra CDN
// misses stay cheap.
const PRODUCT_HTML_CACHE = "public, max-age=0, s-maxage=300, stale-while-revalidate=600";
// Matches every path EXCEPT the private routes above, Next internals and API.
// Errs on the safe side: anything starting with a private prefix is excluded, so a
// session/cart/admin response can never receive the cacheable public header.
const PUBLIC_HTML_MATCHER =
  "/((?!admin|cart|checkout|login|register|my-account|forgot-password|reset-password|auth|concept-animation|api|_next).*)";

const nextConfig: NextConfig = {
  output: "standalone",
  reactStrictMode: true,
  // Deployment identity (see the top of this file): the BUILD_ID names its commit, and the same
  // values are inlined for app/api/build-info/route.ts.
  generateBuildId: async () => identity.buildId,
  // ISR cache = Next's own file-system cache + a stale-build guard: a server process stops writing
  // ISR entries once a newer `next build` has been written into its directory (the legacy in-place
  // deploy), so it can no longer store a cached 404 / not-found head into the new build. Every other
  // behaviour, including real 404s and the build's own prerender, is unchanged. See the file header
  // and deploy/README.md ("Defect 1").
  cacheHandler: join(process.cwd(), "isr-cache-handler.cjs"),
  env: {
    BUILD_INFO_COMMIT: identity.commit,
    BUILD_INFO_BUILD_ID: identity.buildId,
    BUILD_INFO_BUILT_AT: identity.builtAt,
    // Test-only Merchant conversion activation (above): "" unless every isolated-test condition holds.
    POC_MERCHANT_CONVERSION_ACTIVE: encodeBuildActivation(conversionActivation),
  },
  experimental: {
    // Tree-shake large barrel packages so route chunks only include the icons /
    // components actually used, reducing JS parsed and executed on the client.
    optimizePackageImports: ["lucide-react", "framer-motion", "recharts"],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "portableofficecabin.com" },
      { protocol: "https", hostname: "qsrlfsjtuymuhvwnsegq.supabase.co" },
    ],
    // Next.js image optimization is ON (sharp is a prod dependency and is bundled
    // with output:"standalone"). next/image call sites (Marketplace, promotion
    // heroes) now get on-the-fly AVIF/WebP + responsive resizing; the first
    // transform per (image,width,format) is cached on disk with a 1-year TTL and,
    // behind Cloudflare, served from the edge thereafter. Raw <img> usages
    // (hero, OptimizedImage, product/blog images) are unaffected and rely on the
    // pre-resized static files instead.
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 31536000,
  },
  async redirects() {
    return [
      // ── Canonical host: www → non-www ─────────────────────────────────────
      // The canonical origin is the apex (https://portableofficecabin.com). If a
      // request ever reaches this app on the www host, 301 it to the apex so www
      // can never serve duplicate/slow content. NOTE: this only fires for traffic
      // that actually hits THIS DO app — if www points at a separate/legacy origin
      // at the DNS level, that must be repointed/redirected in the host/DNS config
      // (see CLOUDFLARE_CACHE.md); a code redirect alone cannot reach it.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.portableofficecabin.com" }],
        destination: "https://portableofficecabin.com/:path*",
        statusCode: 301,
      },
      { source: "/about", destination: "/about-us", statusCode: 301 },
      { source: "/projects", destination: "/gallery", statusCode: 301 },
      { source: "/terms", destination: "/terms-and-conditions", statusCode: 301 },
      // ── Portable-cabin guides moved to /guides (D5, 2026-11; src/data/guideMoves.ts) ──
      // ONE hop from the old nested URL and from its `.html` form. Config-level because the
      // nested [slug]/[child] route is fully static (dynamicParams=false): a page-level redirect
      // would never run for a URL it no longer prerenders. src/data/guideMoves.test.ts reads this
      // file and checks every pair.
      { source: "/products/portable-cabin/price-and-cost-guide", destination: "/guides/portable-cabin-price-and-cost", statusCode: 301 },
      { source: "/products/portable-cabin/price-and-cost-guide.html", destination: "/guides/portable-cabin-price-and-cost", statusCode: 301 },
      { source: "/products/portable-cabin/sizes-and-dimensions", destination: "/guides/portable-cabin-sizes-and-dimensions", statusCode: 301 },
      { source: "/products/portable-cabin/sizes-and-dimensions.html", destination: "/guides/portable-cabin-sizes-and-dimensions", statusCode: 301 },
      { source: "/products/portable-cabin/materials-ms-vs-puf", destination: "/guides/portable-cabin-materials-ms-vs-puf", statusCode: 301 },
      { source: "/products/portable-cabin/materials-ms-vs-puf.html", destination: "/guides/portable-cabin-materials-ms-vs-puf", statusCode: 301 },
      { source: "/products/portable-cabin/installation-and-site-preparation", destination: "/guides/portable-cabin-installation-and-site-preparation", statusCode: 301 },
      { source: "/products/portable-cabin/installation-and-site-preparation.html", destination: "/guides/portable-cabin-installation-and-site-preparation", statusCode: 301 },
      { source: "/products/portable-cabin/maintenance-and-lifespan", destination: "/guides/portable-cabin-maintenance-and-lifespan", statusCode: 301 },
      { source: "/products/portable-cabin/maintenance-and-lifespan.html", destination: "/guides/portable-cabin-maintenance-and-lifespan", statusCode: 301 },
      { source: "/products/portable-cabin/transport-and-delivery", destination: "/guides/portable-cabin-transport-and-delivery", statusCode: 301 },
      { source: "/products/portable-cabin/transport-and-delivery.html", destination: "/guides/portable-cabin-transport-and-delivery", statusCode: 301 },
      { source: "/products/portable-cabin/layouts-and-interiors", destination: "/guides/portable-cabin-layouts-and-interiors", statusCode: 301 },
      { source: "/products/portable-cabin/layouts-and-interiors.html", destination: "/guides/portable-cabin-layouts-and-interiors", statusCode: 301 },
      { source: "/products/portable-cabin/buying-guide-new-vs-used", destination: "/guides/portable-cabin-new-vs-used", statusCode: 301 },
      { source: "/products/portable-cabin/buying-guide-new-vs-used.html", destination: "/guides/portable-cabin-new-vs-used", statusCode: 301 },
      // ── Home Construction service pages ───────────────────────────────────
      // Home Construction is a CATEGORY (/products/category/home-construction),
      // so its child pages live under /products/<parent>/<child> like every
      // other child in this codebase — see src/data/productChildPages.ts for
      // that URL contract. The shorter top-level form is a reasonable guess and
      // was the originally requested address, so it 301s to the canonical URL
      // rather than 404ing. One canonical page, no duplicate content.
      {
        source: "/home-construction/building-construction-contractor",
        destination: "/products/home-construction/building-construction-contractor",
        statusCode: 301,
      },
      {
        source: "/home-construction",
        destination: "/products/category/home-construction",
        statusCode: 301,
      },
      // The bare parent of the new page is not a page of its own; send it to the
      // category, which is what someone trimming the URL is looking for.
      {
        source: "/products/home-construction",
        destination: "/products/category/home-construction",
        statusCode: 301,
      },
      // ── Renamed product URLs (D4, 2026-11; src/data/productSlugRenames.ts) ─
      // Six fixed-price container SKUs had a PLACE in their URL although each sells one
      // grade; the new slug is the page's own H1. ONE hop from the old URL and from its
      // `.html` form — these rules sit ABOVE the generic `.html` rule below, which would
      // otherwise send the old .html URL to the old clean URL first (two hops). Config-level
      // because the [slug] route is fully static: an unknown slug never reaches page code.
      // src/data/productSlugRenames.test.ts reads this file and checks every pair.
      { source: "/products/shipping-container-in-kormangala", destination: "/products/used-20ft-shipping-container-as-is-grade", statusCode: 301 },
      { source: "/products/shipping-container-in-kormangala.html", destination: "/products/used-20ft-shipping-container-as-is-grade", statusCode: 301 },
      { source: "/products/shipping-container-in-krishnagiri", destination: "/products/refurbished-20ft-shipping-container-premium", statusCode: 301 },
      { source: "/products/shipping-container-in-krishnagiri.html", destination: "/products/refurbished-20ft-shipping-container-premium", statusCode: 301 },
      { source: "/products/shipping-container-in-sipcot", destination: "/products/refurbished-20ft-shipping-container-industrial", statusCode: 301 },
      { source: "/products/shipping-container-in-sipcot.html", destination: "/products/refurbished-20ft-shipping-container-industrial", statusCode: 301 },
      { source: "/products/shipping-container-in-chennai", destination: "/products/used-20ft-shipping-container-wind-water-tight", statusCode: 301 },
      { source: "/products/shipping-container-in-chennai.html", destination: "/products/used-20ft-shipping-container-wind-water-tight", statusCode: 301 },
      { source: "/products/shipping-container-in-narsapura-industrial", destination: "/products/refurbished-20ft-shipping-container", statusCode: 301 },
      { source: "/products/shipping-container-in-narsapura-industrial.html", destination: "/products/refurbished-20ft-shipping-container", statusCode: 301 },
      { source: "/products/shipping-container-in-peenya-industrial", destination: "/products/used-20ft-shipping-container-cargo-worthy", statusCode: 301 },
      { source: "/products/shipping-container-in-peenya-industrial.html", destination: "/products/used-20ft-shipping-container-cargo-worthy", statusCode: 301 },
      // ── One product sold from two URLs (src/data/redirectedProducts.ts) ────
      // Steel Portable Cabin and MS Portable Cabin are the same product (owner, 2026-12-04); MS
      // Portable Cabin keeps the Google Shopping offer (POC-PC-MSPC) and is the one page kept. ONE hop
      // from the old URL and its `.html` form, above the generic `.html` rule for the same reason as
      // the renames. The id 46 catalogue record stays (cart / checkout / order history read it);
      // src/data/redirectedProducts.test.ts checks these rules against that file.
      { source: "/products/steel-portable-cabin", destination: "/products/ms-portable-cabin", statusCode: 301 },
      { source: "/products/steel-portable-cabin.html", destination: "/products/ms-portable-cabin", statusCode: 301 },
      // ── Legacy .html → clean extensionless URLs ───────────────────────────
      // Product `.html` URLs 301 to the clean form (the page's rel=canonical,
      // sitemap, internal links and JSON-LD all use the clean form).
      { source: "/products/:slug.html", destination: "/products/:slug", statusCode: 301 },
      // Known legacy top-level `.html` landing pages → their clean product pages.
      // Add more here if Search Console reports other indexed `.html` URLs.
      { source: "/portable-cabin.html", destination: "/products/portable-cabin", statusCode: 301 },
      { source: "/portable-toilet-cabin.html", destination: "/products/portable-toilet-cabin", statusCode: 301 },
      // ── Canonical product-slug consolidation ──────────────────────────────
      // Short, keyword-rich slugs are now the SINGLE canonical URL for these
      // products (set via the `slug` override in src/data/products.ts). 301 the
      // older name-derived slugs onto them so existing/indexed links consolidate.
      // ── Size variants served at their family's PARENT page ────────────────
      // A product family's size ladder normally gives each size its own URL
      // (/products/<family>/<size>). One size per family may instead be served
      // BY the family's parent page, because it was a product there long before
      // the ladder existed — the Container Office Cabin's 25 ft x 14 ft build
      // (POC-CO-GEN) is exactly that, and it carries `rendersAtParent` in
      // src/data/productFamilies.ts.
      //
      // Its ladder-shaped URL is guessable, so it 301s to the page that really
      // serves it: one canonical URL per size, no 404 on a reasonable guess, and
      // no second copy of the parent page at a second address.
      //
      // WHY HERE AND NOT IN THE PAGE: a `permanentRedirect()` inside the
      // [slug]/[child] route is swallowed during static prerendering — with
      // dynamicParams:false Next prerenders the path and serves the not-found
      // body at HTTP 200 (verified). A config redirect runs before routing, so
      // it is a real 301 whether or not the path is prerendered.
      //
      // Kept in step with the family data by scripts/product-variants.test.ts,
      // which fails if a `rendersAtParent` size has no rule here.
      { source: "/products/container-office/25x14-ft", destination: "/products/container-office", statusCode: 301 },
      { source: "/products/ms-portable-cabins", destination: "/products/ms-portable-cabin", statusCode: 301 },
      { source: "/products/new-used-shipping-container-for-sale-in-india", destination: "/products/shipping-container-for-sale", statusCode: 301 },
      { source: "/products/cargo-container-buy-rent-or-convert", destination: "/products/cargo-container-for-sale", statusCode: 301 },
      // Other legacy aliases that point at the canonical short slugs / products.
      { source: "/products/shipping-container", destination: "/products/shipping-container-for-sale", statusCode: 301 },
      { source: "/products/cargo-storage-container-shipping-container", destination: "/products/20ft-40ft-storage-container-corten-steel", statusCode: 301 },
      // ── Verified 404 / soft-404 repairs (owner instruction 2026-11-04) ─────────
      // /products/used-shipping-container-for-sale never had a product record (no catalogue entry,
      // no database row) and 404'd; the Container Cafe page linked to it from 2026-10-18. The
      // category page lists the used and refurbished 20 ft containers for sale.
      { source: "/products/used-shipping-container-for-sale", destination: "/products/category/cargo-storage-shipping-containers", statusCode: 301 },
      // Database-only duplicate categories with 0 products (src/data/retiredCategories.ts, which
      // also keeps them out of the rendered category lists; its test keeps this list in step).
      { source: "/products/category/portable-toilets", destination: "/products/category/portable-toilet-cabins", statusCode: 301 },
      { source: "/products/category/site-offices", destination: "/products/category/site-office-containers", statusCode: 301 },
      // ── City-page aliases ──────────────────────────────────────────────────
      // The Kudankulam page went live as /cities-we-serve/container-office-in-kudankulam-tirunelveli
      // (#138). The shorter /cities-we-serve/container-office-in-kudankulam (the never-published first
      // draft's slug) is a natural guess, and visitors arrived there from an AI-assistant link
      // (?utm_source=chatgpt.com) and got a 404, because dynamicParams:false 404s every unknown city
      // slug. The owner's content draft suggested /container-office-kudankulam-tirunelveli, and the
      // page names the Koodankulam spelling, so those 301 too. A config redirect runs before
      // routing; it forwards the query string (harmless here, since the page's canonical is the
      // clean URL).
      {
        source: "/cities-we-serve/container-office-in-kudankulam",
        destination: "/cities-we-serve/container-office-in-kudankulam-tirunelveli",
        statusCode: 301,
      },
      {
        source: "/cities-we-serve/container-office-in-koodankulam",
        destination: "/cities-we-serve/container-office-in-kudankulam-tirunelveli",
        statusCode: 301,
      },
      {
        source: "/cities-we-serve/container-office-kudankulam-tirunelveli",
        destination: "/cities-we-serve/container-office-in-kudankulam-tirunelveli",
        statusCode: 301,
      },
      {
        source: "/container-office-kudankulam-tirunelveli",
        destination: "/cities-we-serve/container-office-in-kudankulam-tirunelveli",
        statusCode: 301,
      },
      // NOTE: legacy `/products?category=<x>` URLs 301 → `/products/category/<x>`
      // in middleware.ts. It is handled there (not here) because next.config
      // redirects always forward the original query string, so a config redirect
      // would land on `/products/category/x?category=x` (a new non-canonical URL).
      // Middleware can build a clean Location with no query, which SEO requires.
    ];
  },
  async headers() {
    // ── Cache behaviour (route-wise) ───────────────────────────────────────────
    // Cloudflare / CDN setup that pairs with these headers lives in
    // CLOUDFLARE_CACHE.md. Summary of intent:
    //   • /_next/static/*  → immutable, 1 year (content-hashed assets)
    //   • /_next/image     → immutable, 1 year (optimized image variants)
    //   • PRIVATE_PATHS    → no-store (never cached: admin, cart, checkout, login,
    //                        register, my-account, forgot/reset-password, auth)
    //   • everything else  → public, s-maxage + stale-while-revalidate (CDN-cacheable
    //                        HTML, browser always revalidates)
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        source: "/_next/static/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Optimized image variants are content-addressed → safe to cache forever.
        source: "/_next/image",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // Private/dynamic routes — explicit no-store at the edge (defense-in-depth on
      // top of force-dynamic). Listed before the public matcher; the public matcher
      // excludes these prefixes so a route can never receive two Cache-Control values.
      // Also send `X-Robots-Tag: noindex, nofollow` so these never get indexed even
      // if linked/discovered (robots.txt only blocks crawling, not indexing of the
      // URL). Public/SEO pages get NO X-Robots-Tag and keep their <meta robots> index.
      ...PRIVATE_PATHS.map((source) => ({
        source,
        headers: [
          { key: "Cache-Control", value: NO_STORE },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      })),
      // Public/SEO HTML — CDN-cacheable with background revalidation.
      {
        source: PUBLIC_HTML_MATCHER,
        headers: [{ key: "Cache-Control", value: PUBLIC_HTML_CACHE }],
      },
      // Merchant landing pages — LAST so it overrides the public default for the same key.
      // "/products/:slug" matches exactly one segment: every product detail URL, but NOT
      // "/products" itself and NOT "/products/category/<slug>" (two segments), which keep
      // the longer public window.
      {
        source: "/products/:slug",
        headers: [{ key: "Cache-Control", value: PRODUCT_HTML_CACHE }],
      },
    ];
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
    };
    return config;
  },
};

// A function of the phase, so only `next build` dates the city pages from git (above): `next dev`,
// `next start` and every other load use the config unchanged.
export default function config(phase: string): NextConfig {
  if (phase !== PHASE_PRODUCTION_BUILD) return nextConfig;
  return { ...nextConfig, env: { ...nextConfig.env, CITY_LASTMOD_BUILD: cityLastmodAtBuild() } };
}
