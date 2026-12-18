/**
 * Block sizes in the comparison table on /products/workmen-accommodation (Workmen Accommodation, id 39,
 * POC-WA-G1), from the owner's page copy of 2026-12-13: the 60 × 24 ft G+1 block, then the 80 × 24 ft
 * G+1 block (owner's 80 × 24 ft copy, 2026-12-13; its "best suited for" line is in that block's own
 * section on the page), then the 100 × 24 ft G+1 block (owner's three-size brief, 2026-12-14). The
 * owner's 40 × 24 ft copy (2026-12-15) adds the 40 × 24 ft G+1 sleeping block as the first row, "before
 * the 60 × 24 ft option" (its "best suited for" line is in its own section, like the 80 × 24 ft one).
 * The owner's 90 × 24 ft copy (2026-12-16) adds the 90 × 24 ft G+1 block for length-constrained sites,
 * between the 80 and 100 × 24 ft rows (its "best suited for" line is in its own section too).
 * The owner's 120 × 24 ft copy (2026-12-16) adds the 120 × 24 ft G+1 block for long, narrow sites as
 * the last row, after the 100 × 24 ft one (its "best suited for" line is in its own section too).
 *
 * Gross areas are computed from the outside footprint and the number of floors, so the table can
 * never disagree with the footprint it states. The listing is enquiry-only. Each block's base building
 * price is display-only and lives in quoteOnlyPriceOptions.ts under the same id, never here and never
 * in the commerce record (owner, 2026-12-13/14: prices in the page content only). The 40 × 24 ft block
 * has no price: its row shows "Request a Site Quote" instead (owner, 2026-12-15).
 */
export interface WorkmenBlockSize {
  /** Stable key, e.g. "60x24-g1". */
  id: string;
  /** The configuration as the page words it. */
  configuration: string;
  /** Outside length and width, in feet. */
  lengthFt: number;
  widthFt: number;
  /** Floors including the ground floor (G+1 = 2). */
  floors: number;
}

export const WORKMEN_BLOCK_SIZES: readonly WorkmenBlockSize[] = [
  { id: "40x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 40, widthFt: 24, floors: 2 },
  { id: "60x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 60, widthFt: 24, floors: 2 },
  { id: "80x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 80, widthFt: 24, floors: 2 },
  { id: "90x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 90, widthFt: 24, floors: 2 },
  { id: "100x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 100, widthFt: 24, floors: 2 },
  { id: "120x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 120, widthFt: 24, floors: 2 },
];

/** A block by its stable key. Throws on an unknown key, so a renamed row cannot drop silently. */
export const workmenBlockSize = (id: string): WorkmenBlockSize => {
  const size = WORKMEN_BLOCK_SIZES.find((s) => s.id === id);
  if (!size) throw new Error(`Unknown workmen block size: ${id}`);
  return size;
};

/**
 * The images in the 40 × 24 ft G+1 section of the page (owner's 40 × 24 ft copy, 2026-12-15), exterior
 * views first and the sleeping room last. They sit in that section, which the owner's copy places before
 * the 60 × 24 ft option; the product gallery keeps the 60 × 24 ft images. All five are treated as
 * AI-generated: the files the owner supplied carry no metadata, no original was found, and they show one
 * rendered scene in the same style as the 60, 80 and 100 × 24 ft sets. Each served file carries the IPTC
 * digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as the other sizes: no visible
 * label (owner), alts in productImageCaptions.ts name only what is visible and never call them
 * photographs. Originals and provenance: private, image-provenance/wa-g1-40x24-2026-12-15/.
 */
export const BLOCK_40X24_SECTION_IMAGES: readonly string[] = [
  "/images/products/workmen-accommodation-40x24-g1-three-quarter.webp",
  "/images/products/workmen-accommodation-40x24-g1-front.webp",
  "/images/products/workmen-accommodation-40x24-g1-front-elevated.webp",
  "/images/products/workmen-accommodation-40x24-g1-rear.webp",
  "/images/products/workmen-accommodation-40x24-g1-room.webp",
];

/**
 * The images in the 80 × 24 ft G+1 section of the page (owner, 2026-12-13), in the owner's order.
 * They sit in that section, which the owner's copy places below the 60 × 24 ft option; the product
 * gallery keeps the 60 × 24 ft images. All four are AI-generated (signed C2PA in each original: three
 * Seedream 5.0 Pro via BytePlus ModelArk, one Ideogram V_4_0), so each served file keeps the IPTC
 * digital source type "trainedAlgorithmicMedia" in its XMP. The owner asked for no "concept" text on
 * them: they carry no visible label, and their alts (productImageCaptions.ts) name only what is
 * visible and never call them photographs. Originals and provenance: private,
 * image-provenance/wa-g1-80x24-2026-12-13/.
 */
export const BLOCK_80X24_SECTION_IMAGES: readonly string[] = [
  "/images/products/workmen-accommodation-80x24-g1-front.webp",
  "/images/products/workmen-accommodation-80x24-g1-three-quarter.webp",
  "/images/products/workmen-accommodation-80x24-g1-front-full-length.webp",
  "/images/products/workmen-accommodation-80x24-g1-dormitory.webp",
];

/**
 * The images in the 90 × 24 ft G+1 section of the page (owner's 90 × 24 ft copy, 2026-12-16). Owner,
 * 2026-12-17: "i want all my dropped images to appear", so every image of the owner's drop is shown (the
 * front, front-corner and rear views, left out on 2026-12-16, and the sleeping room) and the three-quarter
 * view with a staircase at each end, chosen on 2026-12-16. Owner, 2026-12-17: the block "can be
 * configured with an external steel staircase at one end or staircases at both ends", confirmed on the
 * final layout drawing, so the section text says that and every view matches it. Order: the two 2:1
 * views (front, rear), the three 16:9 views (front corner, three-quarter, room), so the section lays
 * them out in two even rows. All are AI-generated (ChatGPT, signed C2PA in each original), so each
 * served file carries the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as
 * the other sizes: no visible label (owner), alts in productImageCaptions.ts name only what is visible
 * and never call them photographs. Originals and provenance: private,
 * image-provenance/wa-g1-90x24-2026-12-16/.
 */
export const BLOCK_90X24_SECTION_IMAGES: readonly string[] = [
  "/images/products/workmen-accommodation-90x24-g1-front.webp",
  "/images/products/workmen-accommodation-90x24-g1-rear.webp",
  "/images/products/workmen-accommodation-90x24-g1-front-corner.webp",
  "/images/products/workmen-accommodation-90x24-g1-three-quarter.webp",
  "/images/products/workmen-accommodation-90x24-g1-room.webp",
];

/**
 * The images in the 100 × 24 ft G+1 section of the page (owner's three-size brief, 2026-12-14), the
 * owner's front view first ("use the supplied 100 ft front view as a representative image"; no
 * dimensioned floor plan was supplied). They sit in that section, below the 80 × 24 ft one; the product
 * gallery keeps the 60 × 24 ft images. All four are treated as AI-generated: the end view has signed C2PA
 * (Ideogram V_4_0); the front, aerial and corridor files the owner supplied carry no metadata and no
 * original was found, and they show the same building and scene. Each served file carries the IPTC
 * digital source type "trainedAlgorithmicMedia" in its XMP. Same rule as the 60 × 24 ft and 80 × 24 ft
 * images: no visible label (owner), alts in productImageCaptions.ts name only what is visible and never
 * call them photographs. Originals and provenance: private, image-provenance/wa-g1-100x24-2026-12-14/.
 */
export const BLOCK_100X24_SECTION_IMAGES: readonly string[] = [
  "/images/products/workmen-accommodation-100x24-g1-front.webp",
  "/images/products/workmen-accommodation-100x24-g1-aerial.webp",
  "/images/products/workmen-accommodation-100x24-g1-end.webp",
  "/images/products/workmen-accommodation-100x24-g1-corridor.webp",
];

/**
 * The images in the 120 × 24 ft G+1 section of the page (owner's 120 × 24 ft copy, 2026-12-16), all four
 * of the owner's drop in the owner's order: front, three-quarter, upper-floor sleeping room, rear. On
 * 2026-12-16 the owner showed only the rear and the room, because the copy states three external steel
 * staircases (one at each end and one in the centre) and the front and three-quarter views show only the
 * two end ones; on 2026-12-17 the owner asked for every dropped image ("i want all my dropped images to
 * appear") and kept the three-staircase text as written. All are AI-generated (ChatGPT, signed C2PA in
 * each original), so each served file carries the IPTC digital source type "trainedAlgorithmicMedia" in
 * its XMP. Same rule as the other sizes: no visible label (owner), alts in productImageCaptions.ts name
 * only what is visible and never call them photographs. Originals and provenance: private,
 * image-provenance/wa-g1-120x24-2026-12-16/.
 */
export const BLOCK_120X24_SECTION_IMAGES: readonly string[] = [
  "/images/products/workmen-accommodation-120x24-g1-front.webp",
  "/images/products/workmen-accommodation-120x24-g1-three-quarter.webp",
  "/images/products/workmen-accommodation-120x24-g1-room.webp",
  "/images/products/workmen-accommodation-120x24-g1-rear.webp",
];

const SQ_FT = new Intl.NumberFormat("en-IN");

/** "G+1" for a block of two floors. */
export const floorsLabel = (size: WorkmenBlockSize): string => `G+${size.floors - 1}`;

/** "60 × 24 ft G+1": the configuration as the owner's comparison table words it. */
export const blockLabel = (size: WorkmenBlockSize): string => `${footprintLabel(size)} ${floorsLabel(size)}`;

/** "60 × 24 ft" */
export const footprintLabel = (size: WorkmenBlockSize): string => `${size.lengthFt} × ${size.widthFt} ft`;

/** Gross area of one floor: the outside footprint, in sq ft. */
export const grossAreaPerFloorSqFt = (size: WorkmenBlockSize): number => size.lengthFt * size.widthFt;

/** Gross area of all floors together, in sq ft. */
export const totalGrossAreaSqFt = (size: WorkmenBlockSize): number => grossAreaPerFloorSqFt(size) * size.floors;

/** "2,880 sq ft" */
export const formatSqFt = (sqFt: number): string => `${SQ_FT.format(sqFt)} sq ft`;
