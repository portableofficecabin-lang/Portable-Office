/**
 * IMAGE DISCLOSURE for the product-card images on the site-office-container, portable-toilet and
 * security-cabin category pages (Search Console phase, 2026-11-27). Small on purpose: ProductCard is
 * a client component, so it imports only this file — productImageCaptions.ts spreads these entries
 * into its own maps for the product-page galleries.
 *
 * Every frame was checked by eye. Seven are generated product illustrations, not photographs of a
 * delivered unit, so their alt text says "Illustrative render" and they carry the visible label.
 * One is a photograph (container-site-office-main.webp) and is described without a label.
 *
 * Five of these file names exist twice in the repo with DIFFERENT pictures — public/images/products/
 * and src/assets/products/ (both versions are renders). The alt text below names only what is true
 * of both versions, because the lookup is by file name.
 */

export interface ImageDisclosure {
  alt: string;
  /** Visible on-image label — set only for images that are not photographs of the unit. */
  label?: string;
}

export const RENDER_LABEL = "Illustrative render";
/** Label for an image of a similar unit, not the unit sold (productImageCaptions.ts uses the same text). */
export const EXAMPLE_LABEL = "Illustrative example";

export const CARD_IMAGE_DISCLOSURE: Record<string, ImageDisclosure> = {
  // Site office containers
  "standard-site-office-container.webp": { alt: "Illustrative render of a steel container office", label: RENDER_LABEL },
  "construction-site-portable-office-site-office.webp": { alt: "Illustrative render of a white portable site office cabin", label: RENDER_LABEL },
  "site-office-container-manufacturers-exterior.webp": {
    alt: "Illustrative render of a site office container with an entrance door and large windows",
    label: RENDER_LABEL,
  },
  "steel-portable-office-container-crane.webp": { alt: "Illustrative render of a steel portable office container", label: RENDER_LABEL },
  "container-site-office-main.webp": {
    alt: "Photograph of a long white container site office with a blue base band, two doors and four windows, on open ground beside a planted gravel border",
  },
  // Portable toilet cabins
  "portable-toilet-block-4unit-front.webp": {
    alt: "Illustrative render of a four-door portable toilet block, the doors marked rest room 1 to 4",
    label: RENDER_LABEL,
  },
  // Security cabins
  "guard-security-cabin-front.webp": {
    alt: "Illustrative render of a grey-framed security cabin with glazed walls and an open glass door showing a desk and chair inside",
    label: RENDER_LABEL,
  },
  // The Security Cabin (id 26) card and gallery image, /images/products/. Its src/assets/ namesake
  // (a different render) is only used with its own inline alt text (SecurityCabinContent,
  // industriesData), so this alt describes the public render alone (owner brief 2026-12-04).
  "security-cabin-residential-gate.webp": {
    alt: "Illustrative render of a security cabin with glazed upper walls, a half-glazed door, dark grey lower panels and a flat overhanging roof",
    label: RENDER_LABEL,
  },
  // Container Office, 25 ft x 14 ft (id 10). Its card image is one of the owner-supplied steel
  // container-office images: the right construction but a standard container body, not the unit
  // sold (owner, 2026-12-01). Same alt text as its gallery entry in productImageCaptions.ts.
  "container-office-3.webp": {
    alt: "Illustrative example of a white and blue steel container office, three-quarter view, with a steel door and two aluminium sliding windows",
    label: EXAMPLE_LABEL,
  },
};

/**
 * Products with NO photograph of the unit actually sold (owner, 2026-12-01). Their pages show
 * labelled illustrative examples only, and NO image is published as the product's own photo:
 * not in the Product / ProductGroup JSON-LD, not as og:image / twitter:image, and not as the cart
 * thumbnail. The Merchant feed holds them out separately (merchantFeedPolicy.ts). Keyed by the
 * catalogue id and the SKU, as productImages.ts is.
 *
 * POC-CO-GEN leaves this list only when the owner supplies a verified photograph of the actual
 * 25 ft x 14 ft MS steel unit.
 */
const NO_EXACT_PRODUCT_PHOTO = new Set<string>(["10", "POC-CO-GEN"]);

/** False when the product has no photograph of the unit sold, so no image may stand for it. */
export function hasExactProductPhoto(product: { id: string; sku?: string | null }): boolean {
  return !NO_EXACT_PRODUCT_PHOTO.has(product.id) && !(product.sku && NO_EXACT_PRODUCT_PHOTO.has(product.sku));
}

/**
 * File basename of an image URL or path, without a query string and without the content hash Next
 * adds to imported assets (`/_next/static/media/name.<hash>.webp` → `name.webp`).
 */
export function imageFileBasename(imageUrl: string): string {
  const base = imageUrl.split("/").pop()?.split("?")[0] ?? "";
  return base.replace(/\.[0-9a-f]{8,}(?=\.[a-z0-9]+$)/i, "");
}

/** The disclosure for a card image, by file basename, if one is recorded. */
export function getCardImageDisclosure(imageUrl: string): ImageDisclosure | undefined {
  return imageUrl ? CARD_IMAGE_DISCLOSURE[imageFileBasename(imageUrl)] : undefined;
}
