/**
 * IMAGE DISCLOSURE for the product-card images on the site-office-container, portable-toilet and
 * security-cabin category pages (Search Console phase, 2026-11-27). Small on purpose: ProductCard is
 * a client component, so it imports only this file — productImageCaptions.ts spreads these entries
 * into its own maps for the product-page galleries.
 *
 * Every frame was checked by eye; where each picture comes from is recorded below (owner's badge
 * rule, 2026-12-08). Ten card images have no verified source — no camera original, stock or job
 * record, and no matching supplied original with AI provenance — so they carry the "Reference image"
 * badge. They include the VIP Container Office front render and container-site-office-main.webp,
 * recorded as a photograph by eye when it entered the feed (PR #389) and badged since 2026-12-08
 * (owner); none is a "Product photo", which needs a verified camera image. One is a text-only notice
 * (vip-container-office-photos-to-follow.webp). One is a confirmed AI-generated image
 * (used-20ft-shipping-container-as-is-concept-three-quarter.webp), so it carries the
 * "Concept view" badge (owner, 2026-12-08).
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

/*
 * IMAGE BADGES (owner, 2026-12-08). The badge says where a picture comes from:
 *   CONCEPT_VIEW_LABEL ..... a CONFIRMED AI-generated image: its pixels match a supplied original
 *                            that carries AI provenance (signed C2PA content credentials or the IPTC
 *                            digital source type "trainedAlgorithmicMedia"). Listed in
 *                            CONCEPT_VIEW_IMAGES with that evidence; the website copy carries the
 *                            same IPTC digital source type in its own XMP.
 *   REFERENCE_IMAGE_LABEL .. an image whose source is unverified: not confirmed as AI-generated, and
 *                            not confirmed as a camera photograph of the unit or configuration sold.
 *   PRODUCT_PHOTO_LABEL .... ONLY a verified camera image that matches the unit or configuration
 *                            sold (camera original, or a stock / job record ties it to the unit).
 *                            No image on the site is verified to that standard yet, so none uses it.
 */
export const CONCEPT_VIEW_LABEL = "Concept view";
export const REFERENCE_IMAGE_LABEL = "Reference image";
export const PRODUCT_PHOTO_LABEL = "Product photo";

/**
 * VISIBLE IMAGE LABELS ARE OFF (owner, 2026-12-15: "i dont want any label below the picture").
 * No "Concept view" / "Reference image" badge, pill, caption label or label sentence is shown on or
 * under any picture. Nothing behind the labels is deleted: CONCEPT_VIEW_IMAGES still records each
 * AI-generated image, every website file keeps its IPTC / C2PA marker, and alt text is unchanged.
 * Setting this to true brings every label back. Read it only through visibleImageLabel() and
 * visibleImageCaption().
 */
export const SHOW_IMAGE_LABELS: boolean = false;

/** A badge as shown on or beside a picture: the label, or undefined while labels are off. */
export function visibleImageLabel(label: string | null | undefined): string | undefined {
  return SHOW_IMAGE_LABELS && label ? label : undefined;
}

/*
 * How a caption loses its label (visibleImageCaption), one sentence at a time:
 *   LEADING_LABEL ..... "Concept view: X", "Reference image — X", "Concept view of the X",
 *                       "Concept view, not a completed project: X", "Concept view only: X" → "X"
 *   INLINE_LABEL ...... "Overhead concept view", "Rear reference image" → "Overhead view", "Rear view"
 *   SHOWN_IN_LABEL .... ", shown in a concept view" → removed
 *   MARKED_LABEL ...... "Images marked “Reference image” show …" → "The images show …"
 *   PROVENANCE ........ a sentence that only says where the picture came from ("not photographed in
 *                       BTM Layout", "also used on our JP Nagar page") → removed
 * Every other word is kept, so tips and what-is-included notes stay under the picture.
 */
const LEADING_LABEL =
  /^(?:(?:concept views?|reference images?|reference photos?)(?:\s+only)?|(?:exterior |concept )?renders? for illustration(?: only)?|concept render for illustration only)(?:,?\s+not a completed project)?(?:\s*[:;,.—–-]\s*|\s+(?:of\s+)?)/i;
const INLINE_LABEL = /\b(concept view|reference image)(s?)\b/gi;
/** "Top-down render", "office layout render", "concept render" → "… view" (a render named as such is a label too). */
const INLINE_RENDER = /\b(?:concept )?render\b(?!ed|ing)(?! on\b| of\b)/gi;
const SHOWN_IN_LABEL = /,?\s+shown in an? (?:concept view|reference image)\b/gi;
/** Gallery-note wording that names the label: "Images marked “Reference image” show …" → "The images show …". */
const MARKED_LABEL = /\b(?:the )?images (?:marked|captioned) [“"‘'](?:concept view|reference image)[”"’']\s*/gi;
const PROVENANCE =
  /\bnot (?:a |any )?photograph|\bnot photographed\b|\bnot taken (?:in|at|on)\b|\bnot (?:a|any) (?:unit|container)(?: we have)? (?:delivered|photographed|fitted)|\bnot a delivered unit\b|\bdoes not show (?:a|any) (?:customer|delivered)|\bshared with our\b|\balso used on our\b|\bsupplied for this page\b|\bfrom our catalogue\b|^renders? of\b.*\bfor illustration\b/i;

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * A caption as shown under a picture. While labels are off, the label words are taken out (see the
 * table above) and the rest is kept; undefined when nothing is left, so no empty caption renders.
 */
export function visibleImageCaption(caption: string | null | undefined): string | undefined {
  if (!caption?.trim()) return undefined;
  if (SHOW_IMAGE_LABELS) return caption;
  const sentences = caption
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9“"‘'(])/)
    .map((sentence) => {
      let s = sentence.replace(MARKED_LABEL, "The images ").replace(SHOWN_IN_LABEL, "").trim();
      if (/^(?:concept views?|reference images?|reference photos?)\.?$/i.test(s)) return "";
      s = s.replace(LEADING_LABEL, "").trim();
      s = s.replace(INLINE_LABEL, (_m, _label: string, plural: string) => `view${plural}`);
      s = s.replace(INLINE_RENDER, "view");
      return s;
    })
    .filter((s) => s && !/^[.;:,—–-]*$/.test(s) && !PROVENANCE.test(s))
    .map(capitalise);
  return sentences.length ? sentences.join(" ") : undefined;
}

/**
 * The confirmed AI-generated images on the product pages (file basename → evidence). Matched by
 * pixels to the supplied original; the originals and their content credentials are kept in the
 * owner's private image-provenance records, never in this public repo.
 */
export const CONCEPT_VIEW_IMAGES: Readonly<Record<string, string>> = {
  // Security Cabin (id 26), supplied 2026-12-08: identical pixels to the supplied originals, which
  // carry signed OpenAI (ChatGPT) C2PA content credentials.
  "security-cabin-front-elevation.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-08)",
  "security-cabin-rear-elevation.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-08)",
  "security-cabin-roof-top-view.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-08)",
  // Container Cafe & Restaurant (id 47): re-encode of a supplied original with signed OpenAI C2PA
  // content credentials (gpt-image, digital source type trainedAlgorithmicMedia, created 2026-10-17).
  "container-cafe-restaurant-front-exterior.webp": "OpenAI C2PA content credentials on the supplied original (created 2026-10-17)",
  // Used 20 ft Shipping Container, As-Is Grade (id 29, POC-SC-KRMG), supplied 2026-12-08 (#441):
  // generated with ChatGPT (gpt-image); each supplied original carries signed OpenAI C2PA content
  // credentials. Not photographs of the unit sold; POC-SC-KRMG is held out of the feed.
  "used-20ft-shipping-container-as-is-concept-three-quarter.webp": "OpenAI C2PA content credentials on the supplied original (created 2026-12-04)",
  "used-20ft-shipping-container-as-is-concept-door-end.webp": "OpenAI C2PA content credentials on the supplied original (created 2026-12-04)",
  "used-20ft-shipping-container-as-is-concept-rear-wall.webp": "OpenAI C2PA content credentials on the supplied original (created 2026-12-04)",
  "used-20ft-shipping-container-as-is-concept-interior-doors-open.webp": "OpenAI C2PA content credentials on the supplied original (created 2026-12-04)",
  // Container Office 20 ft x 10 ft (POC-CO-20X10, #456): the owner confirmed in writing on 2026-12-13
  // that these four are AI-generated images of our own 20 ft x 10 ft build; each website file carries
  // the IPTC digital source type "trainedAlgorithmicMedia" in its XMP.
  "container-office-20x10-concept-three-quarter.webp": "Owner's written confirmation of AI generation (2026-12-13); IPTC trainedAlgorithmicMedia in the file's XMP",
  "container-office-20x10-concept-front.webp": "Owner's written confirmation of AI generation (2026-12-13); IPTC trainedAlgorithmicMedia in the file's XMP",
  "container-office-20x10-concept-rear.webp": "Owner's written confirmation of AI generation (2026-12-13); IPTC trainedAlgorithmicMedia in the file's XMP",
  "container-office-20x10-concept-roof.webp": "Owner's written confirmation of AI generation (2026-12-13); IPTC trainedAlgorithmicMedia in the file's XMP",
  // Portable Mini Supermarket, 40 × 12 ft (id 82, POC-PMS-4012), supplied 2026-12-24. Owner's final image policy
  // (2026-12-25): register all four as AI-generated concept views. Each supplied original carries OpenAI (ChatGPT,
  // gpt-image) C2PA content credentials, digital source type trainedAlgorithmicMedia; each website file keeps
  // the IPTC trainedAlgorithmicMedia marker in its XMP. Not photographs of a delivered unit; enquiry-only, never fed.
  "portable-mini-supermarket-front-corner.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-24); IPTC trainedAlgorithmicMedia in the file's XMP",
  "portable-mini-supermarket-front.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-24); IPTC trainedAlgorithmicMedia in the file's XMP",
  "portable-mini-supermarket-interior.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-24); IPTC trainedAlgorithmicMedia in the file's XMP",
  "portable-mini-supermarket-back.webp": "OpenAI C2PA content credentials on the supplied original (2026-12-24); IPTC trainedAlgorithmicMedia in the file's XMP",
};

/** True when the image (by file basename) is a confirmed AI-generated concept view. */
export function isConceptViewImage(imageUrl: string | null | undefined): boolean {
  return !!imageUrl && imageFileBasename(imageUrl) in CONCEPT_VIEW_IMAGES;
}

/**
 * The badge for an image that is NOT a recorded photograph of the unit sold: "Concept view" when it
 * is a confirmed AI-generated image, otherwise "Reference image" (its source is unverified).
 */
export function getImageSourceLabel(imageUrl: string | null | undefined): string {
  return isConceptViewImage(imageUrl) ? CONCEPT_VIEW_LABEL : REFERENCE_IMAGE_LABEL;
}

/**
 * @deprecated Retired badge names, kept so code written against them still builds. The
 * "Illustrative render / example / image" badges were replaced on 2026-12-08: none of the images
 * they marked is confirmed AI-generated or a verified photo, so each name now resolves to
 * "Reference image". Use CONCEPT_VIEW_LABEL, REFERENCE_IMAGE_LABEL or getImageSourceLabel().
 */
export const RENDER_LABEL = REFERENCE_IMAGE_LABEL;
/** @deprecated See RENDER_LABEL. */
export const EXAMPLE_LABEL = REFERENCE_IMAGE_LABEL;
/** @deprecated See RENDER_LABEL. */
export const IMAGE_LABEL = REFERENCE_IMAGE_LABEL;

export const CARD_IMAGE_DISCLOSURE: Record<string, ImageDisclosure> = {
  // Site office containers
  "standard-site-office-container.webp": { alt: "Reference image of a steel container office", label: REFERENCE_IMAGE_LABEL },
  "construction-site-portable-office-site-office.webp": {
    alt: "Reference image of a white portable site office cabin",
    label: REFERENCE_IMAGE_LABEL,
  },
  "site-office-container-manufacturers-exterior.webp": {
    alt: "Reference image of a site office container with an entrance door and large windows",
    label: REFERENCE_IMAGE_LABEL,
  },
  "steel-portable-office-container-crane.webp": {
    alt: "Reference image of a steel portable office container",
    label: REFERENCE_IMAGE_LABEL,
  },
  // Container Site Office, 40 ft × 10 ft (POC-CSO-4010, in the Merchant feed). Recorded as a photograph
  // by eye when it entered the feed (PR #389), but no camera original, stock record or job record
  // verifies it as the unit sold, so it is a "Reference image" (owner, 2026-12-08). Its URL, and so the
  // feed image, JSON-LD and og:image, are unchanged.
  "container-site-office-main.webp": {
    alt: "Reference image of a long white container site office from the front, with a navy-blue base band, two doors and four windows, on open ground beside a planted gravel border",
    label: REFERENCE_IMAGE_LABEL,
  },
  // Portable toilet cabins
  "portable-toilet-block-4unit-front.webp": {
    alt: "Reference image of a four-door portable toilet block, the doors marked rest room 1 to 4",
    label: REFERENCE_IMAGE_LABEL,
  },
  // Security cabins
  "guard-security-cabin-front.webp": {
    alt: "Reference image of a grey-framed security cabin with glazed walls and an open glass door showing a desk and chair inside",
    label: REFERENCE_IMAGE_LABEL,
  },
  // The Security Cabin (id 26) card and gallery image, /images/products/. Its source cannot be verified
  // (no camera, editing or AI metadata in any committed version; the June original is 1024 × 1024), so
  // it is a "Reference image" and its alt describes only what is visible, calling it neither a
  // photograph nor AI-generated (owner, 2026-12-08). Its src/assets/ namesake (a different picture) is
  // only used with its own inline alt text and caption (SecurityCabinContent, industriesData), so this
  // alt describes the public image alone.
  "security-cabin-residential-gate.webp": {
    alt: "Reference image of a security cabin with cream-framed glazed upper walls, a half-glazed door, dark grey lower panels and a flat overhanging roof",
    label: REFERENCE_IMAGE_LABEL,
  },
  // Container Office, 25 ft x 14 ft (id 10). Its card image is one of the owner-supplied steel
  // container-office images: the right construction but a standard container body, not the unit
  // sold (owner, 2026-12-01); its source is unverified. Same alt text as its gallery entry in
  // productImageCaptions.ts.
  "container-office-3.webp": {
    alt: "Reference image of a white and blue steel container office, three-quarter view, with a steel door and two aluminium sliding windows",
    label: REFERENCE_IMAGE_LABEL,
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
  // (60 × 24 ft G+1 Workmen Accommodation, id 39: its card image is NOT listed here. The owner asked
  // for no label on the images of that page (2026-12-13), and an unlabelled entry here means "a
  // photograph". The images are AI-generated, so their alts live in productImageCaptions.ts and the
  // card uses ProductCard's product-name alt.)
  // VIP Container Office (id 41) card and first gallery image: the owner's own render (owner,
  // 2026-12-08), lettering removed. Not a photograph of the unit sold, and its source is not on
  // record (no metadata, no original with a C2PA or IPTC record), so it is a "Reference image".
  "vip-container-office-render-front.webp": {
    alt: "Reference image of a grey steel container office from the front, with full-height glazing at both ends, a steel door with a wall light and a planted border along its base",
    label: REFERENCE_IMAGE_LABEL,
  },
};

/**
 * Text-only NOTICE images that stand in a gallery or card slot while a product has no photograph
 * at all. They show no product, so no "Reference image" badge is drawn over them.
 */
const PHOTO_NOTICE_IMAGES = new Set<string>(["vip-container-office-photos-to-follow.webp"]);

/** True for a text-only notice image (by file basename), which must never carry an image badge. */
export function isPhotoNoticeImage(imageUrl: string | null | undefined): boolean {
  return !!imageUrl && PHOTO_NOTICE_IMAGES.has(imageFileBasename(imageUrl));
}

/**
 * Products with NO photograph of the unit actually sold (owner, 2026-12-01). Their pages show
 * badged reference images (or a text-only notice) only, and NO image is published as the
 * product's own photo: not in the Product / ProductGroup JSON-LD, not as og:image / twitter:image,
 * and not as the cart thumbnail. The Merchant feed holds them out separately
 * (merchantFeedPolicy.ts). Keyed by the catalogue id and the SKU, as productImages.ts is.
 *
 * POC-CO-GEN stays listed because its five gallery images show a timber-clad garden module, not the
 * MS steel container office sold; it leaves when a clean image of the right kind of unit is wired in.
 * POC-VIP-40 (id 41) LEFT this list on 2026-12-10: the owner withdrew the camera-photo requirement
 * ("i also use the ai images without logo or water mark"), and its five renders, lettering removed in
 * #438, are clean images of the unit sold. They stay badged "Reference image"; nothing calls them
 * photographs.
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
 * /marketplace promotion card showing them. The category and /products cards (ProductCard) and the
 * home Featured cards (getImageBadge, productImageCaptions.ts) badge any image with a recorded label,
 * but the promotion-page hero and the /marketplace promotion cards label nothing. The Security Cabin
 * (id 26) keeps its image in the JSON-LD, og:image and the cart, so its card image is listed here,
 * and those places show its "Reference image" label too (owner, 2026-12-10; badge name from
 * 2026-12-08).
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
