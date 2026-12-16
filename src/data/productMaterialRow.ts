import type { ProductCommerce } from "./productCommerce";

/**
 * The "Material" row in the Brand / Application box of the product template (ProductDetailServer).
 *
 * Until 2026-12-15 this was a shared "Steel Grade" row reading "MS CR Sheet / CRCA Sheet — IS 513 &
 * IS 2062 · Corten" on every standard product page. Nothing on record verifies IS 513 or IS 2062 for
 * any product (no mill test certificate or supplier record; claims register P97), and the same text
 * named Corten on mild-steel cabins and sheet grades on panel-built ones. Owner, 2026-12-15: remove
 * "IS 513 & IS 2062", show each product's documented material, and omit the row where the grade is
 * unverified.
 *
 * The value is the product's own documented material, the commerce `material` field, returned
 * verbatim (the same text as the product's "Frame / Material" key-spec chip). Nothing is composed or
 * guessed. The row is omitted (null) when:
 *   - the product has no commerce row or no documented material, or
 *   - the material names a steel grade that nothing on record verifies: a standard number (IS 2062,
 *     ASTM A588, AISI 304 …), an "IS-grade" / "ISO-grade" label, a yield strength ("350 MPa") or
 *     "high-tensile".
 * The `material` field itself is not changed here: it is not in the Merchant feed (no g:material),
 * and its chip and comparison-table uses are outside this row.
 */

/** Standard designations, matched case-sensitively so ordinary words ("is 20 ft") never match. */
const STANDARD_NUMBER = /\b(?:IS|ISO|EN|BS|DIN|JIS)\s?-?\d|\b(?:ASTM|AISI|SAE)\b/;
/** Grade wording, any case. */
const GRADE_WORDING = /\b(?:IS|ISO)[- ]grade\b|\bgrade\b|\d\s?MPa\b|\bhigh[- ]tensile\b/i;

/** True when the text names a steel grade or standard that nothing on record verifies. */
export function namesUnverifiedGrade(text: string): boolean {
  return STANDARD_NUMBER.test(text) || GRADE_WORDING.test(text);
}

/** The documented material to show in the template's Material row, or null to omit the row. */
export function templateMaterialRow(commerce: Pick<ProductCommerce, "material"> | undefined): string | null {
  const material = commerce?.material?.trim();
  if (!material) return null;
  return namesUnverifiedGrade(material) ? null : material;
}
