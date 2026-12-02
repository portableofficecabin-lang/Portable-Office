import { describe, it, expect } from "vitest";

import { getCardImageDisclosure, hasExactProductPhoto, EXAMPLE_LABEL } from "./productImageDisclosure";
import { getProductBySlug } from "./products";
import { getFamilyBySlug, publishedVariants, variantAsProduct } from "./productFamilies";
import { buildProductPageMetadata } from "../lib/seo/productPageMeta";
import { buildVariantPageMetadata } from "../lib/seo/variantPageMeta";

/**
 * Container Office, 25 ft x 14 ft (id 10, POC-CO-GEN) has no photograph of the unit sold (owner,
 * 2026-12-01). Its gallery shows labelled steel examples; no image may stand for the product in
 * social previews (or the JSON-LD and cart, which read the same hasExactProductPhoto rule).
 */
describe("products with no photograph of the unit sold", () => {
  const containerOffice = getProductBySlug("container-office")!;

  it("Container Office (id 10 / POC-CO-GEN) is listed; other products are not", () => {
    expect(containerOffice.id).toBe("10");
    expect(hasExactProductPhoto(containerOffice)).toBe(false);
    expect(hasExactProductPhoto({ id: "10" })).toBe(false);
    expect(hasExactProductPhoto({ id: "x", sku: "POC-CO-GEN" })).toBe(false);
    for (const slug of ["container-site-office", "ms-container-office-cabin", "ms-portable-cabin"]) {
      expect({ slug, exact: hasExactProductPhoto(getProductBySlug(slug)!) }).toEqual({ slug, exact: true });
    }
  });

  it("its product page publishes no og:image / twitter:image", () => {
    const meta = buildProductPageMetadata(containerOffice, "/products/container-office");
    expect(meta.openGraph && "images" in meta.openGraph).toBe(false);
    expect(meta.twitter && "images" in meta.twitter).toBe(false);
    expect((meta.twitter as { card?: string }).card).toBe("summary");
  });

  it("its standard-size pages publish no og:image / twitter:image", () => {
    const family = getFamilyBySlug("container-office")!;
    const sizes = publishedVariants(family);
    expect(sizes.length).toBeGreaterThan(0);
    for (const variant of sizes) {
      const meta = buildVariantPageMetadata(family, variant, variantAsProduct({ family, variant }, containerOffice));
      const size = variant.sizeSlug;
      expect({ size, og: !!meta.openGraph && "images" in meta.openGraph }).toEqual({ size, og: false });
      expect({ size, twitter: !!meta.twitter && "images" in meta.twitter }).toEqual({ size, twitter: false });
    }
  });

  it("a product WITH a photograph keeps its og:image unchanged", () => {
    const cso = getProductBySlug("container-site-office")!;
    const meta = buildProductPageMetadata(cso, "/products/container-site-office");
    const images = (meta.openGraph as { images?: { url: string }[] }).images;
    expect(images?.[0]?.url).toBe("https://portableofficecabin.com/images/products/container-site-office-main.webp");
    expect((meta.twitter as { card?: string }).card).toBe("summary_large_image");
  });

  it("its card image carries the visible Illustrative example label", () => {
    const disclosure = getCardImageDisclosure("/images/products/container-office-3.webp");
    expect(disclosure?.label).toBe(EXAMPLE_LABEL);
    expect(disclosure?.alt).toMatch(/^Illustrative example/);
  });
});
