/**
 * IMAGE DISCLOSURE for the product-card images on the site-office-container, portable-toilet and
 * security-cabin category pages (Search Console phase, 2026-11-27). Small on purpose: ProductCard is
 * a client component, so it imports only this file — productImageCaptions.ts spreads these entries
 * into its own maps for the product-page galleries.
 *
 * Every frame was checked by eye. Six are generated product illustrations, not photographs of a
 * delivered unit, so their alt text says "Illustrative render" and they carry the visible label.
 * One is a photograph (container-site-office-main.webp) and is described without a label. One has a
 * source that cannot be verified either way (security-cabin-residential-gate.webp), so it is labelled
 * "Illustrative image" and its alt text describes only what is visible (owner, 2026-12-08). One is a
 * confirmed AI-generated image (used-20ft-shipping-container-as-is-concept-three-quarter.webp), so it
 * is labelled "Concept view" (owner, 2026-12-08).
 *
 * Five of these file names exist twice in the repo with DIFFERENT pictures — public/images/products/
 * and src/assets/products/. The alt text below names only what is true of both versions, because the
 * lookup is by file name; security-cabin-residential-gate.webp is the exception (see its entry).
 */

export interface ImageDisclosure {
  alt: string;
  /** Visible on-image label — set only for images that are not photographs of the unit. */
  label?: string;
}

export const RENDER_LABEL = "Illustrative render";
/** Label for an image of a similar unit, not the unit sold (productImageCaptions.ts uses the same text). */
export const EXAMPLE_LABEL = "Illustrative example";
/**
 * Label for an image whose source cannot be verified: not confirmed as a photograph of the unit, nor
 * as a render. Its alt text describes only what is visible (owner, 2026-12-08: Security Cabin).
 */
export const IMAGE_LABEL = "Illustrative image";
/**
 * Label for a confirmed AI-generated image (owner, 2026-12-08): its supplied original carries AI
 * provenance (signed C2PA content credentials, IPTC digital source type "trainedAlgorithmicMedia"),
 * and the website copy carries the same digital source type in its own XMP. The originals and their
 * content credentials stay in the owner's private image-provenance records, never in this repo.
 */
export const CONCEPT_VIEW_LABEL = "Concept view";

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
  // The Security Cabin (id 26) card and gallery image, /images/products/. Its source cannot be verified
  // (no camera, editing or AI metadata in any committed version; the June original is 1024 × 1024), so
  // the owner's decision of 2026-12-08 applies: label it "Illustrative image" and describe only what is
  // visible, calling it neither a photograph nor a render. Its src/assets/ namesake (a different
  // picture, a render) is only used with its own inline alt text and caption (SecurityCabinContent,
  // industriesData), so this alt describes the public image alone.
  "security-cabin-residential-gate.webp": {
    alt: "Illustrative image of a security cabin with cream-framed glazed upper walls, a half-glazed door, dark grey lower panels and a flat overhanging roof",
    label: IMAGE_LABEL,
  },
  // Container Office, 25 ft x 14 ft (id 10). Its card image is one of the owner-supplied steel
  // container-office images: the right construction but a standard container body, not the unit
  // sold (owner, 2026-12-01). Same alt text as its gallery entry in productImageCaptions.ts.
  "container-office-3.webp": {
    alt: "Illustrative example of a white and blue steel container office, three-quarter view, with a steel door and two aluminium sliding windows",
    label: EXAMPLE_LABEL,
  },
  // VIP Container Office (id 41). A text-only notice, not a picture of any unit, that stood in the
  // gallery from 2026-12-04 to 2026-12-08. No longer shown; the file is kept so URLs already crawled
  // resolve. It carries no label because it shows no product at all.
  "vip-container-office-photos-to-follow.webp": {
    alt: "VIP Container Office: photographs of the finished unit to follow. Built in-house by Portable Office Cabin.",
  },
  // Used 20 ft Shipping Container, As-Is Grade (id 29, POC-SC-KRMG): card and first gallery image
  // (owner, 2026-12-08). Generated with ChatGPT (gpt-image): the supplied original carries signed
  // OpenAI C2PA content credentials (created 2026-12-04), and this file carries the IPTC digital
  // source type "trainedAlgorithmicMedia" in its XMP. It is not a photograph of the unit sold, and it
  // is never the Merchant feed image (POC-SC-KRMG is held out of the feed, merchantFeedPolicy.ts).
  "used-20ft-shipping-container-as-is-concept-three-quarter.webp": {
    alt: "Concept view of a weathered navy-blue used shipping container from a front corner, with closed cargo doors, steel locking bars and rust on the corner posts and lower rails",
    label: CONCEPT_VIEW_LABEL,
  },
  // 60 × 24 ft G+1 Workmen Accommodation (id 39, POC-WA-G1): card and first gallery image (owner's page
  // copy, 2026-12-13). Generated with Ideogram 4.0: the supplied original carries signed C2PA content
  // credentials (created 2026-12-09), and this file carries the IPTC digital source type
  // "trainedAlgorithmicMedia" in its XMP. It is not a photograph, and the alt names only what is
  // visible (no size claim). POC-WA-G1 is enquiry-only and held out of the Merchant feed.
  "workmen-accommodation-60x24-g1-concept-three-quarter.webp": {
    alt: "Concept view of a two-storey prefab accommodation block from a front corner, with an upper walkway and railings along the long side and an external steel staircase at the end wall",
    label: CONCEPT_VIEW_LABEL,
  },
  // VIP Container Office (id 41) card and first gallery image: the owner's own render (owner,
  // 2026-12-08), lettering removed. A render, not a photograph of the unit sold, so it is labelled.
  "vip-container-office-render-front.webp": {
    alt: "Illustrative render of a grey steel container office from the front, with full-height glazing at both ends, a steel door with a wall light and a planted border along its base",
    label: RENDER_LABEL,
  },
};

/**
 * Text-only NOTICE images that stand in a gallery or card slot while a product has no photograph
 * at all. They show no product, so no "Illustrative example" badge is drawn over them.
 */
const PHOTO_NOTICE_IMAGES = new Set<string>(["vip-container-office-photos-to-follow.webp"]);

/** True for a text-only notice image (by file basename), which must never be labelled as an example. */
export function isPhotoNoticeImage(imageUrl: string | null | undefined): boolean {
  return !!imageUrl && PHOTO_NOTICE_IMAGES.has(imageFileBasename(imageUrl));
}

/**
 * Products with NO photograph of the unit actually sold (owner, 2026-12-01). Their pages show
 * labelled illustrative examples or renders (or a text-only notice) only, and NO image is published as the
 * product's own photo: not in the Product / ProductGroup JSON-LD, not as og:image / twitter:image,
 * and not as the cart thumbnail. The Merchant feed holds them out separately
 * (merchantFeedPolicy.ts). Keyed by the catalogue id and the SKU, as productImages.ts is.
 *
 * POC-CO-GEN stays listed because its five gallery images show a timber-clad garden module, not the
 * MS steel container office sold; it leaves when a clean image of the right kind of unit is wired in.
 * POC-VIP-40 (id 41) LEFT this list on 2026-12-10: the owner withdrew the camera-photo requirement
 * ("i also use the ai images without logo or water mark"), and its five renders, lettering removed in
 * #438, are clean images of the unit sold. They stay labelled "Illustrative render"; nothing calls
 * them photographs.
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

/**
 * Card images that carry their label on every home Featured card, promotion-page hero and
 * /marketplace promotion card showing them. The category and /products cards (ProductCard) label any
 * image with a disclosure label, but the home Featured cards label only products in
 * NO_EXACT_PRODUCT_PHOTO (whose image is kept out of the JSON-LD, og:image and the cart), and the
 * promotion-page hero and the /marketplace promotion cards label nothing. The Security Cabin (id 26)
 * keeps its image in the JSON-LD, og:image and the cart, so its card image is listed here instead,
 * and those three places show its "Illustrative image" label too (owner, 2026-12-10).
 *
 * The related-product tiles on product pages do NOT use this list: the owner kept them as they are,
 * so a Merchant product page whose related tiles show the Security Cabin is unchanged (owner,
 * 2026-12-10). No other image is listed, so no other product's card changes.
 *
 * Matched by the public path, not by file name: src/assets/products/ holds a different picture with
 * the same file name (a render, captioned where it is used).
 */
const LABELLED_ON_EVERY_CARD = new Set<string>(["/images/products/security-cabin-residential-gate.webp"]);

/** The label every card draws on this image when it is listed in LABELLED_ON_EVERY_CARD, else undefined. */
export function getEveryCardImageLabel(imageUrl: string | null | undefined): string | undefined {
  if (!imageUrl) return undefined;
  const path = imageUrl.split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/i, "");
  return LABELLED_ON_EVERY_CARD.has(path) ? CARD_IMAGE_DISCLOSURE[imageFileBasename(path)]?.label : undefined;
}
