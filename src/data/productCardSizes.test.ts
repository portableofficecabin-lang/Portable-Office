import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { products } from "./products";
import { getCommerce, isPurchasable } from "./productCommerce";
import { getFamilyByParentProductId, getVariantById, variantIsPurchasable } from "./productFamilies";
import { sellPrice } from "@/lib/pricing/gst";
import { cardSizeOptions } from "./productCardSizes";

/**
 * Owner, 2026-12-21: on a product family's listing card the shopper chooses an eligible size before Add to
 * Cart or Buy Now; a size is never picked silently. cardSizeOptions() is the list that card offers.
 */
describe("product family cards: sizes the shopper chooses from", () => {
  it("offers Container Office's two sizes sold online, at their own SKU, price and page", () => {
    expect(cardSizeOptions("10")).toEqual([
      { variantId: "POC-CO-20X10", sku: "POC-CO-20X10", label: "20 ft × 10 ft", price: 283200, path: "/products/container-office/20x10-ft" },
      { variantId: "10", sku: "POC-CO-GEN", label: "25 ft × 14 ft", price: 1416000, path: "/products/container-office" },
    ]);
  });

  it("offers only sizes that pass the checkout gates, priced exactly as the cart prices them", () => {
    for (const option of cardSizeOptions("10") ?? []) {
      const hit = getVariantById(option.variantId)!;
      expect({ id: option.variantId, variant: variantIsPurchasable(hit.family, hit.variant), cart: isPurchasable(option.variantId) }).toEqual({
        id: option.variantId,
        variant: true,
        cart: true,
      });
      // CartContext prices a line as sellPrice(getCommerce(id).basePrice): the card shows the same integer.
      expect(option.price).toBe(sellPrice(getCommerce(option.variantId)!.basePrice));
    }
  });

  it("never offers an unpriced or unpublished size", () => {
    const ids = (cardSizeOptions("10") ?? []).map((o) => o.variantId);
    for (const id of ["POC-CO-10X10", "POC-CO-20X8", "POC-CO-20X12", "POC-CO-30X10", "POC-CO-40X10"]) {
      expect({ id, offered: ids.includes(id) }).toEqual({ id, offered: false });
    }
  });

  it("leaves every product that is not a family parent on its single-offer card", () => {
    for (const product of products) {
      if (getFamilyByParentProductId(product.id)) continue;
      expect({ id: product.id, options: cardSizeOptions(product.id) }).toEqual({ id: product.id, options: undefined });
    }
  });
});

describe("ProductCard: a size-choice card cannot add a size the shopper did not choose", () => {
  const code = readFileSync("src/components/products/ProductCard.tsx", "utf8");

  it("starts with no size chosen", () => {
    expect(code).toContain('const [selectedSizeId, setSelectedSizeId] = useState("");');
  });

  it("buys only the chosen size on a size-choice card, and keeps the image's Add to Cart off it", () => {
    expect(code).toContain("const buyId = choosesSize ? selectedSize?.variantId : purchasable ? offerId : undefined;");
    expect(code).toContain("{purchasable && !choosesSize && (");
    expect(code.match(/disabled=\{!buyId\}/g)?.length).toBe(2);
  });
});
