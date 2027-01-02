/**
 * Products kept OFF a product page's related rail ("Related <category>" at the foot of the page), keyed by
 * the page's static product id. ProductDetailServer leaves them out before it picks the three products
 * that follow the page in its category, so the rail is exactly what it would be without them. Every page
 * not listed here keeps the usual rule.
 *
 * Owner, 2026-12-23 (PR #548): the Portable Glass Office Cabin (id 76) tile does not appear on the Resort
 * Reception Cabin (id 61) or the Electrical Control Room Cabin (id 64) pages. Without this, id 76, appended
 * last in Portable Cabins, would be in the rails of the last three products of the category (65, 61, 64).
 * With it, the rails of 61 and 64 stay the ones they had before id 76 was added.
 */
export const RELATED_RAIL_EXCLUSIONS: Readonly<Record<string, readonly string[]>> = {
  "61": ["76"], // Resort Reception Cabin: no Portable Glass Office Cabin tile
  "64": ["76"], // Electrical Control Room Cabin: no Portable Glass Office Cabin tile
};

/** The product ids kept off this page's related rail (none for most pages). */
export const relatedRailExclusionsFor = (productId: string): readonly string[] => RELATED_RAIL_EXCLUSIONS[productId] ?? [];
