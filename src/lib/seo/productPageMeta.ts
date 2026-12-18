import type { Metadata } from "next";

import { type Product } from "@/data/products";
import { getProductSEO } from "@/data/productSEO";
import { getBestProductImage } from "@/data/productImages";
import { hasExactProductPhoto } from "@/data/productImageDisclosure";
import { getCommerce, isPurchasable, priceUnitSuffix, type ProductCommerce } from "@/data/productCommerce";
import { productPageTitleFor } from "@/data/productPageTitles";
import { heldProductPageMetaFor } from "@/data/heldProductPageMeta";
import { offFeedProductPageMetaFor } from "@/data/offFeedProductPageMeta";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { resolveImageUrl } from "@/utils/resolveImageUrl";
import { buildPageMetadata } from "@/lib/seo/metadata";

/**
 * PRODUCT PAGE METADATA — the single builder behind every URL that renders
 * ProductDetailServer.
 *
 * Extracted verbatim from app/(site)/products/[slug]/page.tsx when product CHILD pages
 * (products with `parentSlug`, served at /products/<parent>/<child> by the [slug]/[child]
 * route) began rendering full product pages at a second route: both routes MUST compose
 * <title>, description, canonical and og:image identically, or the feed-title ↔ page-title
 * match and the price surfaces drift apart per-URL.
 */

/** Google truncates a snippet past ~160 characters, so we compose to fit rather than get cut. */
const META_DESCRIPTION_MAX = 160;

/**
 * The page's primary image — resolved EXACTLY the way ProductDetailServer resolves
 * `galleryImages[0]` (see src/views/ProductDetailServer.tsx), so og:image, the gallery and
 * the feed's <g:image_link> can never show three different photos:
 *   1. resolveImageUrl() every `images` entry (an entry may be a plain path OR a static
 *      import whose URL hides on `.src`), dropping placeholders;
 *   2. if nothing real is left, fall back to getBestProductImage() — the product photo, else
 *      the category photo — which is precisely what the page renders.
 * The path may be root-relative here; buildPageMetadata() absolutises it (a relative og:image
 * does not render).
 */
export function primaryImageFor(product: Product): string {
  const gallery = (product.images || [])
    .map((image) => resolveImageUrl(image))
    .filter((url) => url && !url.includes("placeholder"));

  return (
    gallery[0] ??
    getBestProductImage(product.id, product.categorySlug, product.images?.[0], product.sku)
  );
}

/** Trim to `max` chars on a word boundary rather than mid-word, adding an ellipsis. */
function truncateOnWordBoundary(text: string, max: number): string {
  if (text.length <= max) return text;
  const clipped = text.slice(0, max - 1);
  const lastSpace = clipped.lastIndexOf(" ");
  const body = lastSpace > 0 ? clipped.slice(0, lastSpace) : clipped;
  return `${body.replace(/[\s.,;:–-]+$/u, "")}…`;
}

/** The price line every purchasable SKU's meta description ends with — price, delivery window, CTA. */
function commercePriceTail(commerce: ProductCommerce): string {
  return `${formatINR(sellPrice(commerce.basePrice))}${priceUnitSuffix(commerce.id)} (incl. GST). Delivery ${commerce.deliveryDays}. Buy online with UPI, cards or net banking.`;
}

/**
 * The meta description of a purchasable SKU that is HELD OUT of the Merchant feed and has a
 * hand-written lead in heldProductPageMeta.ts: that lead, then the same price line as above (read
 * from the commerce record, never typed). If the full line overruns 160 characters, the CTA is
 * shortened to "Buy online.", then dropped — the price and the delivery window are never dropped
 * (heldProductPageMeta.test.ts fails if a lead is too long to keep them).
 */
function buildHeldDescription(commerce: ProductCommerce, lead: string): string {
  const price = `${formatINR(sellPrice(commerce.basePrice))}${priceUnitSuffix(commerce.id)} (incl. GST). Delivery ${commerce.deliveryDays}.`;
  const variants = [`${lead} ${commercePriceTail(commerce)}`, `${lead} ${price} Buy online.`, `${lead} ${price}`];
  return variants.find((v) => v.length <= META_DESCRIPTION_MAX) ?? variants[variants.length - 1];
}

/**
 * The meta description of a PURCHASABLE SKU — assembled from real catalog data only.
 *
 * ⚠️ Never "starting ₹X". These are FIXED prices: the figure here, the figure on the page, the
 * one in the Product JSON-LD and the one in the Merchant feed are all sellPrice(basePrice), and
 * "starting" would contradict every one of them (and read as a bait price to Google).
 *
 * The price, the delivery window and the buy-online CTA are load-bearing for Shopping, so they
 * are never dropped. When the composed line overruns 160 chars we shed the spec chips instead —
 * material first (longest, and it is repeated in the on-page spec grid), then size.
 */
function buildCommerceDescription(commerce: ProductCommerce): string {
  const tail = commercePriceTail(commerce);

  // Lead with what the unit is FOR (commerce.bestFor), so the purchasable SKUs no longer share one
  // description shape ("Name. Size. Price…") — e.g. "Porta Cabin for Offices & Accommodation.
  // 40ft x 12ft x 9ft. ₹16,52,000 (incl. GST). …". When the line overruns 160 chars we shed, in
  // order: material, size, then the use-phrase itself. Price, delivery and the CTA are never dropped.
  // Skip the use-phrase when it only restates the name ("Labour Colony for Labour Colonies"):
  // compare the two with punctuation and plural endings stripped.
  const stem = (s: string) =>
    s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/ies\b/g, "y").replace(/s\b/g, "").replace(/\s+/g, " ").trim();
  const useful =
    !!commerce.bestFor &&
    !stem(commerce.h1Title).includes(stem(commerce.bestFor)) &&
    !stem(commerce.bestFor).includes(stem(commerce.h1Title));
  const lead = useful ? `${commerce.h1Title} for ${commerce.bestFor}` : commerce.h1Title;
  const variants = [
    [lead, commerce.size, commerce.material, tail], // richest
    [lead, commerce.size, tail], // drop material
    [lead, tail], // drop size too
    [commerce.h1Title, commerce.size, tail], // drop the use-phrase, keep size
    [commerce.h1Title, tail], // bare
  ].map((parts) =>
    parts
      .filter((part) => part && part.trim().length > 0)
      .join(". ")
      .trim(),
  );

  const fits = variants.find((variant) => variant.length <= META_DESCRIPTION_MAX);
  // Fallback: even the bare variant overruns (a very long h1) — cut it on a word boundary.
  return fits ?? truncateOnWordBoundary(variants[variants.length - 1], META_DESCRIPTION_MAX);
}

/**
 * The complete Metadata for a product page rendered at `path`.
 *
 * `path` is the CANONICAL route serving the page — `/products/<slug>` for a normal product,
 * `/products/<parent>/<child>` for a product child (i.e. `getProductDetailPath(product)`), so
 * the canonical always matches <g:link> and offers.url.
 */
export function buildProductPageMetadata(product: Product, path: string): Metadata {
  const seo = getProductSEO(product.id, product.name);
  const commerce = getCommerce(product.id);

  // The <title>: a Merchant-fed SKU uses its own website title (≤ 60 characters, owner decision
  // 2026-11-30, src/data/productPageTitles.ts), kept SEPARATE from the Google Shopping title. The
  // feed's <g:title> and the Product JSON-LD name still read `feedTitle` and are unchanged.
  // A SKU held OUT of the feed may have its own website title (src/data/heldProductPageMeta.ts,
  // owner brief 2026-12-04); a fed SKU never does, so the Merchant rules above are unaffected.
  // Any other SKU outside the feed may have a search-snippet title (src/data/offFeedProductPageMeta.ts,
  // owner brief 2026-12-18), again never a fed SKU. Any other SKU keeps its feed title, and a product
  // with no commerce row falls back to the SEO title.
  const held = heldProductPageMetaFor(commerce?.sku);
  const offFeed = offFeedProductPageMetaFor(commerce?.sku);
  const title =
    productPageTitleFor(commerce?.sku) || held?.title || offFeed?.title || commerce?.feedTitle || seo.title || product.name;

  // Purchasable → a price-bearing description. Quote-only SKUs (custom/rental/service/guide/
  // location, or priceConfirmed:false) mention NO price: they use their ≤ 160-character snippet from
  // offFeedProductPageMeta.ts where one exists, else the existing SEO description. Either way the
  // Product/Service JSON-LD description is still productSEO `description` (ProductDetailServer).
  const description =
    commerce && isPurchasable(product.id)
      ? held
        ? buildHeldDescription(commerce, held.descriptionLead)
        : buildCommerceDescription(commerce)
      : offFeed?.description || seo.description || product.shortDescription;

  return buildPageMetadata({
    absoluteTitle: title,
    description,
    keywords: seo.keywords,
    path,
    // No photograph of the unit sold (productImageDisclosure.ts): no social image at all.
    image: hasExactProductPhoto(product) ? primaryImageFor(product) : null,
    imageAlt: commerce?.h1Title || product.name,
    ogType: "website",
  });
}
