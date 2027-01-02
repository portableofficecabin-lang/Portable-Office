/**
 * CABIN SELECTOR — /cabin-selector
 *
 * Helps a buyer choose by use: five uses, one recommended model and up to two alternatives each,
 * a side-by-side comparison of up to three models, and a "Request a Layout & Quote" button for
 * custom requirements (the site's existing quote form).
 *
 * ── WHAT THIS PAGE LEAVES ALONE (owner brief, 2026-12-23) ───────────────────────────────────────
 * It reads existing product records and links to their existing pages. It changes no product page,
 * storefront card, image, price, availability, structured data, purchase button, checkout or feed
 * entry, including the 27 Google Merchant products and the shared Container Office card.
 *   • No ₹ figure: prices stay on each model's own page.
 *   • No cart, checkout or payment code, and no Add to Cart.
 *   • Structured data: BreadcrumbList only. No Product, Offer or ItemList, because nothing is sold
 *     on this page.
 *   • Its cards and comparison table are local to this route (CabinSelector.tsx).
 *
 * The facts come from the SAME merged catalogue the product pages render (getAllProductsMerged), so
 * a size or fitting shown here always matches the specification table on the linked page.
 */

import type { Metadata } from "next";

import { Layout } from "@/components/layout/Layout";
import { PageHero } from "@/components/layout/PageHero";
import { JsonLd } from "@/components/JsonLd";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { getAllProductsMerged } from "@/lib/products/server";
import { getProductDetailPath } from "@/data/products";
import { getBestProductImage } from "@/data/productImages";
import { getCardImageDisclosure } from "@/data/productImageDisclosure";
import {
  CABIN_SELECTOR_DESCRIPTION,
  CABIN_SELECTOR_PATH,
  CABIN_SELECTOR_TITLE,
  resolveSelectorUses,
  type ModelLookups,
} from "@/data/cabinSelector";
import { CabinSelector } from "./CabinSelector";

export const revalidate = 1800; // 30 minutes, matching the product landing pages it reads from

const SITE = "https://portableofficecabin.com";

export const metadata: Metadata = buildPageMetadata({
  absoluteTitle: CABIN_SELECTOR_TITLE,
  description: CABIN_SELECTOR_DESCRIPTION,
  path: CABIN_SELECTOR_PATH,
  ogType: "website",
});

/** The same image and alt text the model's storefront card shows. */
const lookups: ModelLookups = {
  path: getProductDetailPath,
  image: (p) => getBestProductImage(p.id, p.categorySlug, p.images?.[0], p.sku),
  imageAlt: (p, image) =>
    getCardImageDisclosure(image)?.alt ?? `${p.name} – ${p.category} by Portable Office Cabin, India`,
};

export default async function CabinSelectorPage() {
  const all = await getAllProductsMerged();
  const uses = resolveSelectorUses((id) => all.find((p) => p.id === id), lookups);

  return (
    <Layout>
      <JsonLd
        data={generateBreadcrumbSchema([
          { name: "Home", url: SITE },
          { name: "Cabin Selector", url: `${SITE}${CABIN_SELECTOR_PATH}` },
        ])}
      />
      <PageHero
        eyebrow="Cabin selector"
        title={CABIN_SELECTOR_TITLE}
        description="Choose what the cabin is for, compare suitable models side by side, and ask us for a layout and quotation. Each model's page has its full specification and price."
        breadcrumbs={[{ name: "Home", href: "/" }, { name: "Cabin Selector" }]}
      />
      <div className="bg-background">
        {/* Same width as the banner above and the footer below. */}
        <div className="container-custom py-10 sm:py-14">
          <CabinSelector uses={uses} />
        </div>
      </div>
    </Layout>
  );
}
