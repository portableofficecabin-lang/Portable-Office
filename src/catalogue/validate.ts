/**
 * THE RULES EVERY CATALOGUE MODULE MUST MEET (docs/catalogue-modules.md), as a pure function so the
 * test can run it on every real module and on deliberately broken fixtures.
 *
 * Price rules follow CLAUDE.md and the owner's Merchant rules: one source of truth for each price; GST at
 * the site's one rate (src/lib/pricing/gst.ts); an enquiry-only product never purchasable and never fed;
 * a display-only price only on a product that cannot be bought online.
 */
import type { CatalogueModule } from "./types";
import type { ProductCommerce } from "@/data/productCommerce";
import type { RangeGroupId } from "@/data/portableCabinRange";
import { GST_RATE, gstAmount, sellPrice } from "@/lib/pricing/gst";

export interface ModuleRuleDeps {
  /** The commerce record for a product id (productCommerce.ts getCommerce). */
  commerceFor: (id: string) => ProductCommerce | undefined;
  /** Can the product be bought online (productCommerce.ts isPurchasable)? */
  isPurchasable: (id: string) => boolean;
  /** SKUs the Merchant feed may submit (productCommerce.ts feedEligible). */
  fedSkus: ReadonlySet<string>;
  /** Does a public path ("/images/…") exist under public/? */
  publicFileExists: (publicPath: string) => boolean;
  /** The valid range-group ids (portableCabinRange.ts RANGE_GROUPS). */
  rangeGroups: ReadonlySet<RangeGroupId>;
  /** The first and last catalogue slot ids (slots.ts). */
  slotRange: readonly [number, number];
}

const basename = (path: string) => path.split(/[\\/]/).pop()!.split("?")[0];
const blank = (value: string | undefined) => !value || value.trim() === "";

/** The site's GST arithmetic, checked independently of gst.ts: base × 1.18, rounded to the rupee. */
export function gstProblems(what: string, basePrice: number): string[] {
  const problems: string[] = [];
  if (!Number.isInteger(basePrice) || basePrice <= 0) {
    problems.push(`${what}: price before GST must be a positive whole number of rupees, not ${basePrice}`);
    return problems;
  }
  if (GST_RATE !== 0.18) problems.push(`${what}: the site's GST rate is ${GST_RATE}, expected 0.18`);
  const expected = Math.round(basePrice * 1.18);
  if (sellPrice(basePrice) !== expected) problems.push(`${what}: sellPrice(${basePrice}) = ${sellPrice(basePrice)}, expected ${expected}`);
  if (gstAmount(basePrice) !== expected - basePrice) {
    problems.push(`${what}: gstAmount(${basePrice}) = ${gstAmount(basePrice)}, expected ${expected - basePrice}`);
  }
  return problems;
}

/** Every rule one module must meet. An empty list means the module is valid. */
export function moduleProblems(module: CatalogueModule, deps: ModuleRuleDeps): string[] {
  const p = module.product;
  const at = `module ${p.id} (${p.sku})`;
  const problems: string[] = [];
  const fail = (message: string) => problems.push(`${at}: ${message}`);

  // Identity
  const id = Number(p.id);
  const [first, last] = deps.slotRange;
  if (!/^\d+$/.test(p.id) || id < first || id > last) fail(`id must be a slot id ${first}–${last}`);
  if (!/^POC-[A-Z0-9-]+$/.test(p.sku)) fail(`SKU "${p.sku}" must look like POC-…`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) fail(`slug "${p.slug}" must be lowercase words joined by hyphens`);
  if (p.parentSlug !== undefined) fail("a module cannot be a product child page (parentSlug)");

  // Content
  if (blank(p.name)) fail("name is empty");
  if (blank(p.category) || blank(p.categorySlug)) fail("category and categorySlug are required");
  if (blank(p.description) || blank(p.shortDescription)) fail("description and shortDescription are required");
  if (!p.specifications.length) fail("needs at least one specification row");
  for (const row of p.specifications) if (blank(row.label) || blank(row.value)) fail("a specification row has an empty label or value");
  if (!p.features.length) fail("needs at least one feature");
  if (blank(module.seo.title) || blank(module.seo.description) || blank(module.seo.keywords)) fail("SEO title, description and keywords are required");

  // Images
  if (!p.images.length) fail("needs at least one gallery image");
  const files = new Set<string>();
  for (const image of p.images) {
    if (!image.startsWith("/images/")) fail(`image "${image}" must be a public path under /images/`);
    else if (!deps.publicFileExists(image)) fail(`image "${image}" is missing from public/`);
    files.add(basename(image));
  }
  if (files.size !== p.images.length) fail("the gallery lists the same image file twice");
  for (const file of [...Object.keys(module.imageAltText ?? {}), ...Object.keys(module.imageCaptions ?? {})]) {
    if (!files.has(file)) fail(`image text for "${file}", which is not in its gallery`);
  }
  if (module.range?.cardAlt && !files.has(module.range.cardAlt[0])) fail(`range card image "${module.range.cardAlt[0]}" is not in its gallery`);
  if (module.range && !deps.rangeGroups.has(module.range.group)) fail(`unknown range group "${module.range.group}"`);

  // One source of truth for every price: the commerce record, or the display-only quote price.
  if (p.price !== undefined || p.priceLabel !== undefined) fail("put no price on the product record (use the commerce record or quoteOnlyPrice)");

  // Commerce
  const c = deps.commerceFor(p.id);
  if (!c) {
    fail(`no commerce record with id "${p.id}" (productCommerce.ts, under // slot ${p.id})`);
    return problems;
  }
  if (c.sku !== p.sku) fail(`commerce SKU "${c.sku}" differs from the product SKU`);
  if (c.inStock !== p.inStock) fail("commerce inStock differs from the product's");
  const buyable = deps.isPurchasable(p.id);
  const fed = deps.fedSkus.has(p.sku);
  if (buyable) {
    problems.push(...gstProblems(`${at} commerce`, c.basePrice));
    if (!c.priceConfirmed) fail("purchasable without a confirmed price");
    if (module.quoteOnlyPrice) fail("a purchasable product cannot also carry a display-only quote price");
  } else {
    if (fed) fail("an enquiry-only product is in the Merchant feed");
    if (c.basePrice !== 0) fail(`an enquiry-only commerce record must have basePrice 0, not ${c.basePrice}`);
    if (c.kind === "product" && c.priceConfirmed && c.inStock) fail("commerce record looks purchasable but isPurchasable() is false");
  }
  if (module.quoteOnlyPrice) {
    problems.push(...gstProblems(`${at} quoteOnlyPrice`, module.quoteOnlyPrice.basePrice));
    if (blank(module.quoteOnlyPrice.quotedSeparately)) fail("quoteOnlyPrice.quotedSeparately is required (what is quoted separately)");
  }
  return problems;
}
