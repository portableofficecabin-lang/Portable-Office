/**
 * ONE Product entity for the size a family's PARENT page sells (PROTECTED: Product JSON-LD).
 *
 * The Container Office Cabin family sells its 25 ft x 14 ft size on the parent page itself
 * (rendersAtParent, POC-CO-GEN). That page emitted the same unit twice:
 *   1. its own Product node (generateProductStructuredData) — no @id, carries the offer, images,
 *      reviews, size and isVariantOf;
 *   2. ProductGroup.hasVariant[n] (generateProductGroupSchema) — a full Product node with
 *      @id <parent url>#product, the same sku, url and offer, under a different name.
 * A validator reads two products with one SKU.
 *
 * On the PARENT page only, this gives node 1 that same @id and replaces the matching hasVariant
 * entry with a bare { "@id" } reference to it, so the page describes ONE entity. Nothing else
 * changes: no offer, price, image, name or URL. Size pages are untouched — there the inline variant
 * node is the only description of that size, so it stays in full.
 *
 * Returns the inputs unchanged when there is no parent-rendered size, no group, or no hasVariant
 * entry with that @id (the reference must always resolve on the page).
 */
type JsonNode = Record<string, unknown>;

export function linkParentProductToGroup<P extends JsonNode, G extends JsonNode>(
  productNode: P,
  groupNode: G | null | undefined,
  parentNodeId: string | undefined,
): { product: P | (P & { "@id": string }); group: G | null | undefined } {
  if (!parentNodeId || !groupNode) return { product: productNode, group: groupNode };
  const variants = Array.isArray(groupNode.hasVariant) ? (groupNode.hasVariant as unknown[]) : [];
  const idOf = (v: unknown) => (v && typeof v === "object" ? (v as JsonNode)["@id"] : undefined);
  if (!variants.some((v) => idOf(v) === parentNodeId)) return { product: productNode, group: groupNode };
  return {
    product: { ...productNode, "@id": parentNodeId },
    group: { ...groupNode, hasVariant: variants.map((v) => (idOf(v) === parentNodeId ? { "@id": parentNodeId } : v)) },
  };
}
