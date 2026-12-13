/**
 * Block sizes in the "Size and floor area" table on /products/workmen-accommodation (Workmen
 * Accommodation, id 39, POC-WA-G1), from the owner's page copy of 2026-12-13.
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
