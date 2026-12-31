/**
 * ONE PRODUCT, ONE FILE: the shape of a catalogue module (docs/catalogue-modules.md).
 *
 * A product added as a module keeps everything it needs in its own file under src/catalogue/products/:
 * the product record, its SEO, image text, gallery settings, application line, display-only quote price
 * and range-card settings. The shared catalogue files (products.ts, productSEO.ts, productImages.ts,
 * productImageCaptions.ts, productApplications.ts, quoteOnlyPackagePrices.ts, portableCabinRange.ts)
 * attach every module's entries once, at load, so adding a product never edits them.
 *
 * Commerce is not part of a module. A module's commerce record (price, purchasability, feed eligibility)
 * stays in src/data/productCommerce.ts, because that file is the protected commerce identity (CLAUDE.md):
 * appended at the end of PRODUCT_COMMERCE, or under the module's own `// slot N` line once the owner has
 * approved the comment-only commerce block (slots.ts). Moving it into the module is a further change that
 * needs the same approval.
 *
 * Modules are pure data. They may import TYPES from src/data/*, and values only from leaf modules that
 * import nothing from the catalogue (see LEAF_VALUE_IMPORTS in catalogueModules.test.ts). Every shared
 * catalogue file imports the modules, so a module that imported a value from one of them would create an
 * import cycle.
 */
import type { Product } from "@/data/products";
import type { QuoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import type { RangeGroupId } from "@/data/portableCabinRange";

/** A product page's meta data: the same fields as productSEO.ts's ProductSEOData. */
export interface CatalogueSEO {
  title: string;
  description: string;
  keywords: string;
  /** Optional H1 override; without it the H1 comes from `title` (productSEO.ts getProductH1). */
  h1?: string;
}

/**
 * A module's product record: a products.ts row whose canonical slug is always set and whose images are
 * public paths ("/images/products/<slug>/<file>.webp"), so they can be checked on disk.
 */
export type CatalogueProduct = Omit<Product, "images"> & { slug: string; images: string[] };

export interface CatalogueModule {
  /**
   * The product record, exactly as a row of the `products` array. Its id and SKU are the static commerce
   * identity: never reuse or change them once published. The id is the module's slot number.
   */
  product: CatalogueProduct;
  /** The page's meta title, description and keywords (productSEO.ts). */
  seo: CatalogueSEO;
  /** Alt text per gallery image, keyed by the image file's basename (productImageAltText). */
  imageAltText?: Readonly<Record<string, string>>;
  /** Caption per gallery image, keyed by the image file's basename (productImageCaptions). */
  imageCaptions?: Readonly<Record<string, string>>;
  /** One note shown with the gallery (productGalleryNotes, keyed by the slug). */
  galleryNote?: string;
  /** Show every gallery view whole instead of cropped (productGalleryFit, keyed by the slug). */
  galleryFit?: "contain";
  /** The product's own application line, instead of its category's (productApplications.ts). */
  application?: string;
  /**
   * The one GST-inclusive display price of an ENQUIRY-ONLY product (quoteOnlyPackagePrices.ts, keyed by
   * the SKU). Display only: shown only while the product cannot be bought online.
   */
  quoteOnlyPrice?: QuoteOnlyPackagePrice;
  /** The range-selector card (portableCabinRange.ts): its group, and optionally its own card alt. */
  range?: {
    group: RangeGroupId;
    /** [card image file basename, alt text]: the card alt written for this model (MODEL_CARD_ALTS). */
    cardAlt?: readonly [string, string];
  };
}

/** Identity function that type-checks a module where it is written. */
export function defineCatalogueModule(module: CatalogueModule): CatalogueModule {
  return module;
}
