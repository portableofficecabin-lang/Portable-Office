import { describe, it, expect } from "vitest";

import { linkParentProductToGroup } from "./parentVariantNode";
import { generateProductGroupSchema, variantUrl } from "./productGroupSchema";
import { getFamilyBySlug, publishedVariants } from "@/data/productFamilies";

/**
 * The parent page of a size family must describe the size it sells as ONE Product entity:
 * the page's Product node and the group's hasVariant entry share one @id, and the entry is a
 * reference — no second full node with the same SKU.
 */
const family = getFamilyBySlug("container-office")!;
const parentVariant = publishedVariants(family).find((v) => v.rendersAtParent)!;
const parentId = `${variantUrl(family, parentVariant)}#product`;
/* No images: the page passes none for POC-CO-GEN while it has no photograph of the unit sold
 * (productImageDisclosure.ts). The helper never touches images either way. */
const group = generateProductGroupSchema(family, [])!;
const pageProduct = { "@context": "https://schema.org", "@type": "Product", sku: parentVariant.sku, name: "Container Office", offers: { price: "1" } };

describe("linkParentProductToGroup", () => {
  it("the container-office family sells one size on its parent page, and the group lists it", () => {
    expect(parentVariant.sku).toBe("POC-CO-GEN");
    expect((group.hasVariant as { "@id"?: string }[]).some((v) => v["@id"] === parentId)).toBe(true);
  });

  it("gives the page Product the variant's @id and turns that hasVariant entry into a bare reference", () => {
    const { product, group: g } = linkParentProductToGroup(pageProduct, group, parentId);
    expect(product["@id"]).toBe(parentId);
    const entries = g!.hasVariant as Record<string, unknown>[];
    const ref = entries.find((v) => v["@id"] === parentId)!;
    expect(ref).toEqual({ "@id": parentId });
    // Every other entry is untouched, byte for byte.
    const others = entries.filter((v) => v["@id"] !== parentId);
    const originalOthers = (group.hasVariant as Record<string, unknown>[]).filter((v) => v["@id"] !== parentId);
    expect(JSON.stringify(others)).toBe(JSON.stringify(originalOthers));
  });

  it("changes nothing else: same product fields (plus @id), same group fields apart from hasVariant", () => {
    const { product, group: g } = linkParentProductToGroup(pageProduct, group, parentId);
    const { "@id": _id, ...rest } = product as Record<string, unknown>;
    expect(rest).toEqual(pageProduct);
    const { hasVariant: _a, ...groupRest } = g!;
    const { hasVariant: _b, ...origRest } = group;
    expect(groupRest).toEqual(origRest);
  });

  it("is a no-op without a parent-rendered size, without a group, or when no entry has that @id", () => {
    expect(linkParentProductToGroup(pageProduct, group, undefined)).toEqual({ product: pageProduct, group });
    expect(linkParentProductToGroup(pageProduct, undefined, parentId)).toEqual({ product: pageProduct, group: undefined });
    const other = "https://portableofficecabin.com/products/not-a-size#product";
    expect(linkParentProductToGroup(pageProduct, group, other)).toEqual({ product: pageProduct, group });
  });
});
