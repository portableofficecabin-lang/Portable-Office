/**
 * MERCHANT LANDING-URL AUDIT — the automated gate for Google Merchant Center's
 * "user cannot complete purchase" class of failure.
 *
 * For EVERY product URL in the live Merchant feed it asserts, with a Googlebot user agent:
 *   1. the CLEAN canonical URL returns HTTP 200 with COMPLETE server-rendered HTML
 *      (h1 + Product JSON-LD present, body not blank/truncated);
 *   2. the page's JSON-LD offer price and availability EXACTLY match the feed;
 *   3. Add to Cart is present in the server HTML;
 *   4. PARITY: the same URL with ?srsltid=test (Google's click tracker, which busts every
 *      shared cache) renders the SAME status, h1, price, availability and purchasability —
 *      a query parameter must never change whether a product can be bought.
 * And for every product URL in the SITEMAP that is NOT in the feed:
 *   5. the page is 200, non-blank, and INTERNALLY CONSISTENT: offer structured data and
 *      Add to Cart appear together or not at all. A page here may legitimately be purchasable
 *      (feed-excluded by src/data/merchantFeedPolicy.ts) or quote-only (no offer, no ATC) — but a page
 *      showing an offer without a working Add to Cart (or vice versa) is a defect.
 *      Two kinds of page are exceptions to "together or not at all", both with a Service node,
 *      Add to Cart and no Offer — see the sweep: a RENTAL booking page (its recurring rent must
 *      never be an Offer) and a LOCATION page that sells another product's offer (that offer
 *      stays on the sold product's own page, so one item never carries two offers).
 *      The "quote-only must never be IN the feed" direction is enforced by checks 1-4:
 *      every feed URL must render price + availability + Add to Cart, which a quote-only
 *      product cannot.
 *
 * Run:   node scripts/merchant-url-audit.mjs                     (against production)
 *        node scripts/merchant-url-audit.mjs --base http://localhost:3000   (local build;
 *        the scheme is required — "localhost:3000" alone will not parse)
 * Exits non-zero on any failure — safe for CI and post-deploy verification.
 */

const args = process.argv.slice(2);
const baseIx = args.indexOf("--base");
const BASE = baseIx >= 0 ? args[baseIx + 1].replace(/\/$/, "") : "https://portableofficecabin.com";
const UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
/** A page smaller than this is a blank/truncated shell, not a product page. */
const MIN_HTML_BYTES = 50_000;

let pass = 0, fail = 0;
const ok = (cond, msg) => {
  if (cond) { pass++; }
  else { fail++; console.log(`  FAIL ${msg}`); }
};

/** Swap the host of a feed/sitemap URL for --base runs (feed always emits production URLs). */
const rebase = (url) => {
  const u = new URL(url);
  const b = new URL(BASE);
  u.protocol = b.protocol; u.host = b.host;
  return u.toString();
};

async function get(url, attempt = 0) {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "text/html" },
      redirect: "manual",
      signal: AbortSignal.timeout(30_000),
    });
    const body = await res.text();
    return { status: res.status, bytes: body.length, body };
  } catch (err) {
    if (attempt < 1) return get(url, attempt + 1); // one retry for transient network flakes
    throw err;
  }
}

function analyze(r) {
  const jsonlds = [...r.body.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
    .map((m) => { try { return JSON.parse(m[1]); } catch { return null; } })
    .filter(Boolean)
    .flat()
    .flatMap((n) => (n && n["@graph"] ? n["@graph"] : [n]));
  const isType = (t, want) => (Array.isArray(t) ? t.includes(want) : t === want);
  const prod = jsonlds.find((s) => s && isType(s["@type"], "Product"));
  const service = jsonlds.find((s) => s && isType(s["@type"], "Service"));
  const offer = prod?.offers && !Array.isArray(prod.offers) ? prod.offers : prod?.offers?.[0];
  const visibleText = r.body.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ");
  return {
    status: r.status,
    bytes: r.bytes,
    h1: (r.body.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1]?.replace(/<[^>]+>/g, "").trim() ?? null,
    hasProductSchema: !!prod,
    hasServiceSchema: !!service,
    serviceHasOffer: service?.offers != null,
    price: offer?.price != null ? Number(offer.price) : null,
    availability: offer?.availability ?? null,
    addToCart: /Add to Cart/i.test(r.body),
    /** The rent is labelled as recurring somewhere on the page (priceUnitSuffix " / month", "first month of rental", …). */
    rentQualified: /\/\s*month|per month|monthly|month of rental/i.test(visibleText),
    /** A LOCATION page names the product whose offer it sells, in its buy box (ProductDetailServer:
     *  "Bought online as our <a href=…>…</a> listing (SKU …)"). Matched in the rendered markup
     *  only: the RSC payload carries the same words JSON-escaped, without an <a href>. */
    sells: (() => {
      const m = r.body.match(
        /Bought online as our(?:<!-- -->)?\s*<a[^>]*href="([^"]+)"[^>]*>[\s\S]*?<\/a>[\s\S]{0,60}?listing \(SKU\s*(?:<!-- -->)?([A-Z0-9-]+)/,
      );
      return m ? { path: m[1], sku: m[2] } : null;
    })(),
    /** True when the visible text shows this amount as an Indian-format rupee figure (₹1,47,500). */
    showsRupees: (amount) =>
      new RegExp(`₹\\s*${new Intl.NumberFormat("en-IN").format(amount)}(?![\\d,])`).test(visibleText),
  };
}

/* ---- 1-4: every feed URL, clean vs tracked ------------------------------------------------ */
const feedRes = await fetch(rebase("https://portableofficecabin.com/api/merchant-feed"), { headers: { "User-Agent": UA } });
if (feedRes.status !== 200) { console.log(`FAIL merchant feed returned ${feedRes.status}`); process.exit(1); }
const feedXml = await feedRes.text();
const items = [...feedXml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => {
  const f = (tag) => (m[1].match(new RegExp(`<g:${tag}>([\\s\\S]*?)</g:${tag}>`)) || [])[1]?.trim();
  // On a genuine sale the CHARGED price is <g:sale_price>; <g:price> then carries the list
  // ("was") price — while the page's JSON-LD offers.price stays the charged price. Compare
  // against the charged one, or the first on-sale SKU would fail every audit.
  return { id: f("id"), link: f("link"), price: f("sale_price") ?? f("price"), availability: f("availability") };
}).filter((i) => i.link);
console.log(`Feed: ${items.length} items. Base: ${BASE}\n`);
ok(items.length > 0, "feed contains items");

const feedLinks = new Set(items.map((i) => new URL(i.link).pathname));
for (const item of items) {
  const cleanUrl = rebase(item.link);
  const clean = analyze(await get(cleanUrl));
  const tracked = analyze(await get(cleanUrl + (cleanUrl.includes("?") ? "&" : "?") + "srsltid=test"));
  const tag = new URL(cleanUrl).pathname;
  const feedPrice = Number((item.price || "").replace(/[^\d.]/g, ""));

  ok(clean.status === 200, `${tag}: clean URL status ${clean.status} (want 200)`);
  ok(clean.bytes >= MIN_HTML_BYTES, `${tag}: blank/truncated HTML (${clean.bytes}B)`);
  ok(!!clean.h1, `${tag}: missing h1`);
  ok(clean.hasProductSchema, `${tag}: missing Product JSON-LD`);
  ok(clean.price === feedPrice, `${tag}: JSON-LD price ${clean.price} != feed price ${feedPrice}`);
  /* STRICT availability: presence on both sides + explicit mapping. A missing value on either
   * side, or a feed value outside the map (e.g. the site's BackOrder JSON-LD vs the feed's
   * out_of_stock), must FAIL loudly — a suffix match against "" passes anything. */
  const AVAIL_MAP = { in_stock: "InStock", out_of_stock: "OutOfStock" };
  const wantAvail = AVAIL_MAP[item.availability];
  ok(!!item.availability && !!wantAvail, `${tag}: feed availability missing/unmapped (${item.availability})`);
  ok(!!clean.availability && !!wantAvail && clean.availability.endsWith(wantAvail),
    `${tag}: availability ${clean.availability} != feed ${item.availability}`);
  ok(clean.addToCart, `${tag}: Add to Cart missing from server HTML`);

  ok(tracked.status === clean.status, `${tag}: PARITY status ${clean.status} vs tracked ${tracked.status}`);
  ok(tracked.h1 === clean.h1, `${tag}: PARITY h1 differs with ?srsltid`);
  ok(tracked.price === clean.price, `${tag}: PARITY price ${clean.price} vs tracked ${tracked.price}`);
  ok(tracked.availability === clean.availability, `${tag}: PARITY availability differs with ?srsltid`);
  ok(tracked.addToCart === clean.addToCart, `${tag}: PARITY purchasability differs with ?srsltid`);
}

/* ---- 5: non-feed product pages — 200, non-blank, real content, offer⟺ATC consistent ------- */
const smRes = await get(rebase("https://portableofficecabin.com/sitemap.xml"));
/* The sitemap sweep must never silently audit nothing: a redirected/failed sitemap or a regex
 * that stops matching would leave productUrls empty and the script would exit green having
 * checked only the feed. Assert the sweep's own preconditions. */
ok(smRes.status === 200, `sitemap.xml status ${smRes.status} (want 200)`);
/* NESTED product URLs count too — the second segment is optional in this pattern.
 *
 * A product's canonical URL is not always one segment deep. TWO kinds of nested page live
 * under /products/<parent>/<child> and both are real, indexable, feed-linkable pages:
 *   • a PRODUCT CHILD  (e.g. /products/marketing-office/prefab-marketing-office)
 *   • a SIZE VARIANT   (e.g. /products/container-office/20x10-ft)
 * plus a third kind that is NOT a product — the price-free registry GUIDE pages
 * (e.g. /products/portable-cabin/insulation-and-cooling).
 *
 * The old single-segment pattern matched only `/products/<parent>` out of a nested URL, so
 * a nested canonical could never be found in `productUrls`. That produced a FALSE "feed URL
 * missing from the sitemap" for every nested product — it was already failing for the
 * marketing-office product child before any size variant existed. The sitemap is correct;
 * the matcher was not.
 *
 * Guide pages are separated below by what they actually render, not by a slug pattern — see
 * the sweep. */
const productUrls = [...smRes.body.matchAll(/<loc>([^<]*\/products\/[a-z0-9-]+(?:\/[a-z0-9-]+)?)<\/loc>/g)]
  .map((m) => m[1])
  .filter((u) => !u.includes("/category/"));
ok(productUrls.length > 0, "sitemap contains product URLs (regex/sitemap format drifted?)");
for (const path of feedLinks) {
  ok(productUrls.some((u) => new URL(u).pathname === path),
    `${path}: feed URL missing from the sitemap (feed links must be canonical sitemap URLs)`);
}
const nonFeed = productUrls.filter((u) => !feedLinks.has(new URL(u).pathname));
console.log(`\nSitemap: ${productUrls.length} product URLs, ${nonFeed.length} not in the feed`);
for (const url of nonFeed) {
  const a = analyze(await get(rebase(url)));
  const tag = new URL(url).pathname;
  const hasOffer = a.price !== null;
  ok(a.status === 200, `${tag}: page status ${a.status}`);
  ok(a.bytes >= MIN_HTML_BYTES, `${tag}: blank/truncated HTML (${a.bytes}B)`);
  /* Every catalog page — quote-only included — renders an h1 and a Product node (quote-only
   * pages carry the node WITHOUT offers). Their absence marks a soft-error shell, which byte
   * count alone might not catch. */
  ok(!!a.h1, `${tag}: missing h1 (soft-error shell?)`);

  /* PRODUCT page vs registry GUIDE page — told apart by what the page renders, not by its
   * slug, so no list has to be kept in sync here.
   *
   * A guide page (src/data/productChildPages.ts) is informational and PRICE-FREE BY RULE: no
   * Product node, no offer, no Add to Cart. Asserting hasProductSchema on one would be a
   * false failure — and asserting the opposite is the more useful check anyway, because a
   * price or a cart button appearing on a guide page is a real defect (it would put a buyable
   * surface on a URL the feed does not point at). */
  if (a.hasProductSchema) {
    ok(hasOffer === a.addToCart,
      `${tag}: INCONSISTENT — offer schema ${hasOffer ? "present" : "absent"} but Add to Cart ${a.addToCart ? "present" : "absent"}`);
    if (hasOffer) console.log(`  info ${tag}: purchasable but feed-excluded (price=${a.price}) — expected when merchantFeedPolicy.ts holds the SKU back`);
  } else if (a.hasServiceSchema && a.addToCart && a.sells) {
    /* LOCATION page (kind "location" + sellsProductId in src/data/productCommerce.ts; today
     * /products/used-20ft-shipping-container-cargo-worthy, which sells POC-CC-FS since #432). Its
     * Add to Cart buys ANOTHER product's offer at that product's price, so the page carries a
     * Service node and no Offer: the Offer and the feed row stay on the sold product's own page.
     * Without this branch it fell into the rental checks below and failed "never labels the
     * price as monthly rent" although nothing was wrong (issue #91's class of false failure).
     * What would actually be a defect on a location page is checked instead: */
    ok(!a.serviceHasOffer, `${tag}: location page emits a schema.org Offer on its Service node (the offer belongs on ${a.sells.path})`);
    const sold = analyze(await get(`${BASE}${a.sells.path}`));
    ok(
      sold.status === 200 && sold.hasProductSchema && sold.price !== null && sold.addToCart,
      `${tag}: the product it sells (${a.sells.sku}, ${a.sells.path}) is not purchasable with its own Offer`,
    );
    if (sold.price !== null) {
      ok(a.showsRupees(sold.price), `${tag}: does not show the price of the product it sells (₹${sold.price}, ${a.sells.sku})`);
    }
    const fed = items.find((i) => i.id === a.sells.sku);
    if (fed) {
      ok(new URL(fed.link).pathname === a.sells.path, `${tag}: links to ${a.sells.path}, not to ${a.sells.sku}'s feed landing page ${new URL(fed.link).pathname}`);
    }
    if (!a.serviceHasOffer && sold.price !== null && a.showsRupees(sold.price)) {
      console.log(`  info ${tag}: location page — sells ${a.sells.sku} at ₹${sold.price} via ${a.sells.path}, Service schema, no Offer`);
    }
  } else if (a.hasServiceSchema && a.addToCart) {
    /* RENTAL BOOKING page (priceBasis "monthly-rental" in src/data/productCommerce.ts, e.g.
     * /products/shipping-container-rental). By design it is bookable on-site, so Add to Cart is
     * correct, but the rent is RECURRING: the page carries a Service node instead of a Product
     * and never a schema.org Offer (Google would read an Offer into Shopping as the price of
     * owning the unit), and the SKU is never in the feed. Without this branch it fell into the
     * guide-page checks below and failed "carries no Add to Cart" although nothing was wrong.
     * What would actually be a defect on a rental page is checked instead: */
    ok(!a.serviceHasOffer, `${tag}: rental page emits a schema.org Offer on its Service node (a monthly rent must never be an Offer)`);
    ok(a.rentQualified, `${tag}: rental page shows Add to Cart but never labels the price as monthly rent`);
    if (!a.serviceHasOffer && a.rentQualified) console.log(`  info ${tag}: rental booking page — Service schema, Add to Cart, no Offer (feed-excluded by priceBasis)`);
  } else {
    ok(!hasOffer, `${tag}: price-free guide page carries no offer`);
    ok(!a.addToCart, `${tag}: price-free guide page carries no Add to Cart`);
  }
}

console.log(`\n=== merchant-url-audit: ${pass} passed, ${fail} failed ===`);
// exitCode, not process.exit(): on Node 24 / Windows, exiting while fetch() sockets are still
// closing aborts with a libuv assertion, and the abort replaced the result (exit 127 instead of 1).
process.exitCode = fail ? 1 : 0;
