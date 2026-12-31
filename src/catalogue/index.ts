/**
 * DETERMINISTIC CATALOGUE AGGREGATION (docs/catalogue-modules.md).
 *
 * Reads every module in registry.ts, in id order, and gives each shared catalogue file the entries it
 * attaches at load: products.ts its product records, productSEO.ts the meta data, productImages.ts the
 * primary images, and so on. The result depends only on the modules, never on the order of the registry
 * lines or the order in which branches were merged.
 *
 * Fail closed: a misnamed registry export, a module whose id disagrees with its export name, two modules
 * claiming the same key, or a module key that a shared file already holds throws while the catalogue
 * loads, so the build and the tests stop instead of one record silently replacing another.
 *
 * Pure data: nothing here imports a value from src/data/*, so every shared catalogue file can import it
 * without an import cycle.
 */
import * as registry from "./registry";
import type { CatalogueModule, CatalogueProduct, CatalogueSEO } from "./types";
import type { QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import type { RangeGroupId } from "@/data/portableCabinRange";

export type { CatalogueModule, CatalogueProduct, CatalogueSEO } from "./types";
export { defineCatalogueModule } from "./types";

/** A registry export: "p" + the product id padded to three digits. */
export const MODULE_EXPORT_NAME = /^p(\d{3})$/;

/** The registry export name of product id `id` ("88" → "p088"). */
export function moduleExportName(id: string | number): string {
  return `p${String(id).padStart(3, "0")}`;
}

/** The modules of a registry namespace, in id order. Throws on anything that is not a well-formed module. */
export function loadCatalogueModules(namespace: Readonly<Record<string, unknown>>): readonly CatalogueModule[] {
  const modules: CatalogueModule[] = [];
  for (const [name, value] of Object.entries(namespace)) {
    const match = MODULE_EXPORT_NAME.exec(name);
    if (!match) throw new Error(`catalogue registry: unexpected export "${name}" (expected p + a 3-digit product id)`);
    const module = value as Partial<CatalogueModule> | undefined;
    if (!module || typeof module !== "object" || !module.product || !module.seo) {
      throw new Error(`catalogue registry: ${name} is not a catalogue module (it needs product and seo)`);
    }
    const id = String(Number(match[1]));
    if (module.product.id !== id) {
      throw new Error(`catalogue registry: ${name} holds product id "${module.product.id}", not "${id}"`);
    }
    modules.push(module as CatalogueModule);
  }
  return modules.sort((a, b) => Number(a.product.id) - Number(b.product.id));
}

const MODULES: readonly CatalogueModule[] = loadCatalogueModules(registry as Readonly<Record<string, unknown>>);

/** Every catalogue module, in id order. */
export function catalogueModules(): readonly CatalogueModule[] {
  return MODULES;
}

/** Builds one record from every module's entries; two modules giving the same key throw. */
function collect<T>(
  modules: readonly CatalogueModule[],
  what: string,
  entriesOf: (module: CatalogueModule) => Iterable<readonly [string, T]>,
): Record<string, T> {
  const out: Record<string, T> = {};
  const owner: Record<string, string> = {};
  for (const module of modules) {
    for (const [key, value] of entriesOf(module)) {
      if (Object.prototype.hasOwnProperty.call(out, key)) {
        throw new Error(`catalogue modules: ${what} "${key}" is claimed by product ${owner[key]} and product ${module.product.id}`);
      }
      out[key] = value;
      owner[key] = module.product.id;
    }
  }
  return out;
}

const optional = <T>(key: string, value: T | undefined): Array<readonly [string, T]> =>
  value === undefined ? [] : [[key, value] as const];

/** The product records, in id order (products.ts appends them after its own rows). */
export function catalogueProducts(modules: readonly CatalogueModule[] = MODULES): CatalogueProduct[] {
  return modules.map((m) => m.product);
}

/** Meta data by product id (productSEO.ts). */
export function catalogueSEOEntries(modules: readonly CatalogueModule[] = MODULES): Record<string, CatalogueSEO> {
  return collect(modules, "SEO entry", (m) => [[m.product.id, m.seo] as const]);
}

/**
 * The primary image by product id, SKU and slug (productImages.ts): always the product's first gallery
 * image, so the card, the product page and the OG image show the same view.
 */
export function catalogueImageEntries(modules: readonly CatalogueModule[] = MODULES): Record<string, string> {
  return collect(modules, "primary image", (m) => {
    const first = m.product.images[0];
    if (!first) return [];
    return [[m.product.id, first], [m.product.sku, first], [m.product.slug, first]] as const;
  });
}

/** Alt text by image file basename (productImageCaptions.ts productImageAltText). */
export function catalogueImageAltText(modules: readonly CatalogueModule[] = MODULES): Record<string, string> {
  return collect(modules, "image alt text", (m) => Object.entries(m.imageAltText ?? {}));
}

/** Captions by image file basename (productImageCaptions.ts productImageCaptions). */
export function catalogueImageCaptions(modules: readonly CatalogueModule[] = MODULES): Record<string, string> {
  return collect(modules, "image caption", (m) => Object.entries(m.imageCaptions ?? {}));
}

/** Gallery notes by slug (productImageCaptions.ts productGalleryNotes). */
export function catalogueGalleryNotes(modules: readonly CatalogueModule[] = MODULES): Record<string, string> {
  return collect(modules, "gallery note", (m) => optional(m.product.slug, m.galleryNote));
}

/** Gallery fit by slug (productImageCaptions.ts productGalleryFit). */
export function catalogueGalleryFit(modules: readonly CatalogueModule[] = MODULES): Record<string, "contain"> {
  return collect(modules, "gallery fit", (m) => optional(m.product.slug, m.galleryFit));
}

/** Application lines by slug (productApplications.ts). */
export function catalogueApplications(modules: readonly CatalogueModule[] = MODULES): Record<string, string> {
  return collect(modules, "application", (m) => optional(m.product.slug, m.application));
}

/** Display-only quote prices by SKU (quoteOnlyPackagePrices.ts). */
export function catalogueQuoteOnlyPrices(modules: readonly CatalogueModule[] = MODULES): Record<string, QuoteOnlyPackagePrice> {
  return collect(modules, "quote-only price", (m) => optional(m.product.sku, m.quoteOnlyPrice));
}

/** Range groups by product id (portableCabinRange.ts GROUP_BY_ID). */
export function catalogueRangeGroups(modules: readonly CatalogueModule[] = MODULES): Record<string, RangeGroupId> {
  return collect(modules, "range group", (m) => optional(m.product.id, m.range?.group));
}

/** Range-card alts by product id (portableCabinRange.ts MODEL_CARD_ALTS). */
export function catalogueRangeCardAlts(modules: readonly CatalogueModule[] = MODULES): Record<string, readonly [string, string]> {
  return collect(modules, "range card alt", (m) => optional(m.product.id, m.range?.cardAlt));
}

/**
 * Adds a module's entries to one of the shared catalogue records, once, while that file loads. Throws if
 * the record already holds a key: a module can never replace an existing product's entry.
 */
export function attachCatalogueEntries<T>(target: Record<string, T>, entries: Readonly<Record<string, T>>, what: string): void {
  for (const [key, value] of Object.entries(entries)) {
    if (Object.prototype.hasOwnProperty.call(target, key)) {
      throw new Error(`catalogue modules: ${what} already has an entry for "${key}"`);
    }
    target[key] = value;
  }
}
