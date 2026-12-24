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
 *
 * Container Coffee Shop (id 77, 2026-12-24): appended after id 76, it would join the rails of 61 and 64 in
 * the same way. Resort Reception is in the Merchant feed and the Electrical Control Room Cabin is being
 * prepared for it, and the owner's rule keeps the Merchant products' pages unchanged, so the tile stays off
 * both and their rails stay the ones they have today. The Glass Office page (76), outside the feed, gains
 * the tile, as the Retail Showroom (65) gained id 76's.
 */
export const RELATED_RAIL_EXCLUSIONS: Readonly<Record<string, readonly string[]>> = {
  "61": ["76", "77"], // Resort Reception Cabin: no Portable Glass Office Cabin or Container Coffee Shop tile
  "64": ["76", "77"], // Electrical Control Room Cabin: no Portable Glass Office Cabin or Container Coffee Shop tile
};

/** The product ids kept off this page's related rail (none for most pages). */
export const relatedRailExclusionsFor = (productId: string): readonly string[] => RELATED_RAIL_EXCLUSIONS[productId] ?? [];
