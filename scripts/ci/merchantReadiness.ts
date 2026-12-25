/**
 * MERCHANT READINESS: for every catalogue product, the exact reasons it is not in the Merchant feed.
 *
 * It asks the real rules (isOutrightSale, feedExclusionFor, the feed route) and adds the checks a person
 * otherwise has to remember. It decides nothing: a product joins the feed only through its commerce
 * record, on the owner's approval. The steps are in docs/new-product-workflow.md.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { feedExclusionFor } from "@/data/merchantFeedPolicy";
import { isOutrightSale, isRentalPrice, PRODUCT_COMMERCE, type ProductCommerce } from "@/data/productCommerce";
import { getVariantById, variantFeedHoldReason } from "@/data/productFamilies";
import { getProductById, getProductDetailPath, getVariantProduct, type Product } from "@/data/products";
import { quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { sellPrice } from "@/lib/pricing/gst";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

export interface Readiness {
  id: string;
  sku: string;
  name: string;
  kind: ProductCommerce["kind"];
  fed: boolean;
  /** GST-inclusive rupees shown to customers: the selling price, or the display-only package price. */
  price?: number;
  /** Must each be resolved before the product can be fed. Empty for every fed product. */
  blockers: string[];
}

/** Page types that are never a Shopping offer, whatever their price. */
const NEVER_AN_OFFER: Partial<Record<ProductCommerce["kind"], string>> = {
  rental: "a rental is never a Shopping offer",
  service: "a service page, not a product",
  guide: "a guide page, not a product",
  location: "a location page; the product it describes has its own offer",
};

/**
 * [length, width] in feet of the largest unit a size text names: "40 × 12 ft", "20ft x 10ft x 9.5ft",
 * "20 × 10 ft or 40 × 12 ft", "40ft" (width 0 = not stated). A side under 5 ft is a count ("2 × 40 ft").
 */
export function planFeet(size: string): [number, number] | undefined {
  const pairs = [...size.matchAll(/(\d+(?:\.\d+)?)\s*(?:ft)?\s*[x×]\s*(\d+(?:\.\d+)?)/gi)].map((m) => [+m[1], +m[2]]);
  const single = [...size.matchAll(/(\d+(?:\.\d+)?)\s*ft/gi)].map((m) => +m[1]);
  const length = Math.max(0, ...pairs.flat(), ...single);
  const widths = pairs.map(([a, b]) => Math.min(a, b)).filter((w) => w >= 5);
  return length > 0 ? [length, Math.max(0, ...widths)] : undefined;
}

export function blockersFor(c: ProductCommerce, product: Product | undefined, fed: boolean): string[] {
  if (NEVER_AN_OFFER[c.kind]) return [NEVER_AN_OFFER[c.kind] as string];
  if (isRentalPrice(c.id)) return [NEVER_AN_OFFER.rental as string];
  const out: string[] = [];
  if (!product) return ["no page record in products.ts"];
  const hold = feedExclusionFor(c.sku);
  if (hold) out.push(`held by merchantFeedPolicy.ts (${hold.category}): ${hold.reason}`);
  const variant = getVariantById(c.id);
  if (!fed && variant) {
    const reason = variantFeedHoldReason(variant.family, variant.variant);
    if (reason) out.push(`size variant held: ${reason}`);
  }

  if (!c.priceConfirmed || c.basePrice <= 0) out.push("price: the owner has not approved a fixed online selling price");
  if (c.kind !== "product") out.push(`not sold online: commerce kind is "${c.kind}", so there is no Add to Cart or checkout`);
  if (!c.inStock || !product.inStock) out.push("availability: not marked as available to order");
  if (!/\d/.test(c.deliveryDays)) out.push(`dispatch: no confirmed number of working days (page says "${c.deliveryDays}")`);
  if (c.size === "") out.push("specifications: no size in the commerce record");
  if (product.specifications.length === 0) out.push("specifications: the table is empty");
  if (product.specifications.some((s) => /\bproposed\b/i.test(`${s.label} ${s.value}`))) out.push('specifications: rows are still worded "proposed"');

  const images = product.images.map((i) => resolveImageUrl(i)).filter((u) => u && !u.includes("placeholder"));
  if (!fed && images.length === 0) out.push("images: none of the product itself");
  for (const url of images) {
    if (url.startsWith("/images/") && !existsSync(join("public", decodeURIComponent(url)))) out.push(`images: missing file ${url}`);
  }

  const plan = planFeet(c.size);
  if (!fed && plan && (plan[0] > 20 || plan[1] > 10)) {
    out.push(`delivery: zone freight is confirmed for units up to 20 × 10 ft; confirm it for ${plan[1] ? `${plan[0]} × ${plan[1]}` : plan[0]} ft`);
  }
  return out;
}

export async function merchantReadiness(): Promise<Readiness[]> {
  const xml = await merchantFeedGET().text();
  const fedSkus = new Set([...xml.matchAll(/<g:id>([^<]+)<\/g:id>/g)].map((m) => m[1]));
  return PRODUCT_COMMERCE.map((c) => {
    const product = getProductById(c.id) ?? getVariantProduct(c.id);
    const fed = fedSkus.has(c.sku);
    const display = quoteOnlyPackagePrice(c.sku, false);
    return {
      id: c.id,
      sku: c.sku,
      name: c.h1Title,
      kind: c.kind,
      fed,
      price: isOutrightSale(c.id) ? sellPrice(c.basePrice) : display && sellPrice(display.basePrice),
      blockers: blockersFor(c, product, fed),
    };
  });
}

/** Ids, SKUs and page addresses used by more than one product. */
export function duplicateIdentities(): string[] {
  const out: string[] = [];
  const check = (what: string, values: (string | undefined)[]) => {
    const seen = new Set<string>();
    for (const v of values) {
      if (v === undefined) continue;
      if (seen.has(v.toLowerCase())) out.push(`${what} ${v} is used twice`);
      seen.add(v.toLowerCase());
    }
  };
  check("id", PRODUCT_COMMERCE.map((c) => c.id));
  check("SKU", PRODUCT_COMMERCE.map((c) => c.sku));
  check("page", PRODUCT_COMMERCE.map((c) => getProductById(c.id)).map((p) => p && getProductDetailPath(p)));
  return out;
}
