/**
 * Block sizes in the "Size and floor area" table on /products/workmen-accommodation (Workmen
 * Accommodation, id 39, POC-WA-G1), from the owner's page copy of 2026-12-13: the 60 × 24 ft G+1 block,
 * then the 80 × 24 ft G+1 block (owner's 80 × 24 ft copy, 2026-12-13, which the owner chose to fit to
 * this table's columns; its "best suited for" line is in that block's own section on the page).
 *
 * Gross areas are computed from the outside footprint and the number of floors, so the table can
 * never disagree with the footprint it states. The listing is enquiry-only: no price belongs here.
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
  { id: "60x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 60, widthFt: 24, floors: 2 },
  { id: "80x24-g1", configuration: "G+1 (ground floor + one upper floor)", lengthFt: 80, widthFt: 24, floors: 2 },
];

/** A block by its stable key. Throws on an unknown key, so a renamed row cannot drop silently. */
export const workmenBlockSize = (id: string): WorkmenBlockSize => {
  const size = WORKMEN_BLOCK_SIZES.find((s) => s.id === id);
  if (!size) throw new Error(`Unknown workmen block size: ${id}`);
  return size;
};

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

const SQ_FT = new Intl.NumberFormat("en-IN");

/** "60 × 24 ft" */
export const footprintLabel = (size: WorkmenBlockSize): string => `${size.lengthFt} × ${size.widthFt} ft`;

/** Gross area of one floor: the outside footprint, in sq ft. */
export const grossAreaPerFloorSqFt = (size: WorkmenBlockSize): number => size.lengthFt * size.widthFt;

/** Gross area of all floors together, in sq ft. */
export const totalGrossAreaSqFt = (size: WorkmenBlockSize): number => grossAreaPerFloorSqFt(size) * size.floors;

/** "2,880 sq ft" */
export const formatSqFt = (sqFt: number): string => `${SQ_FT.format(sqFt)} sq ft`;
