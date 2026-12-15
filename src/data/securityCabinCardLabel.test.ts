import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { getProductBySlug, products } from "./products";
import { getBestProductImage } from "./productImages";
import {
  CARD_IMAGE_DISCLOSURE,
  REFERENCE_IMAGE_LABEL,
  getEveryCardImageLabel,
  hasExactProductPhoto,
} from "./productImageDisclosure";
import { seoPromotions } from "./seoPromotions";
import { primaryImageFor } from "../lib/seo/productPageMeta";
import { resolveImageUrl } from "../utils/resolveImageUrl";

/**
 * The Security Cabin (id 26, POC-SC-SECAB) card image is badged "Reference image" (owner,
 * 2026-12-08: its source is unverified). The category and /products cards already showed that label; the home Featured cards
 * did not (they label only products with no photograph of the unit sold), and neither did the
 * promotion-page hero or the /marketplace promotion card (no labels at all). getEveryCardImageLabel()
 * closes that gap for this one image in those three places and changes nothing for any other
 * product. The related-product tiles on product pages stay as they are (owner, 2026-12-10).
 */
const CARD_IMAGE = "/images/products/security-cabin-residential-gate.webp";

describe("Security Cabin card image is labelled on every card", () => {
  const secab = getProductBySlug("security-cabin")!;

  it("labels the Security Cabin card image 'Reference image', however the URL is written", () => {
    expect(REFERENCE_IMAGE_LABEL).toBe("Reference image");
    expect(getEveryCardImageLabel(CARD_IMAGE)).toBe(REFERENCE_IMAGE_LABEL);
    expect(getEveryCardImageLabel(`${CARD_IMAGE}?v=2`)).toBe(REFERENCE_IMAGE_LABEL);
    expect(getEveryCardImageLabel(`https://portableofficecabin.com${CARD_IMAGE}`)).toBe(REFERENCE_IMAGE_LABEL);
  });

  it("is the image the home Featured card shows for the Security Cabin", () => {
    expect(secab.sku).toBe("POC-SC-SECAB");
    expect(secab.images[0]).toBe(CARD_IMAGE);
    expect(getBestProductImage(secab.id, secab.categorySlug, secab.images[0], secab.sku)).toBe(CARD_IMAGE);
    expect(getEveryCardImageLabel(getBestProductImage(secab.id, secab.categorySlug, secab.images[0], secab.sku))).toBe(REFERENCE_IMAGE_LABEL);
  });

  it("keeps the Security Cabin's image in its markup, og:image and cart (labels only)", () => {
    expect(hasExactProductPhoto(secab)).toBe(true);
    expect(primaryImageFor(secab)).toBe(CARD_IMAGE);
  });

  it("does not label the src/assets render that shares the file name", () => {
    expect(getEveryCardImageLabel("/_next/static/media/security-cabin-residential-gate.0a1b2c3d4e5f.webp")).toBeUndefined();
    expect(getEveryCardImageLabel("/src/assets/products/security-cabin-residential-gate.webp")).toBeUndefined();
  });

  it("does not label any other card image, so no other product's card changes", () => {
    for (const file of Object.keys(CARD_IMAGE_DISCLOSURE)) {
      if (`/images/products/${file}` === CARD_IMAGE) continue;
      expect({ file, label: getEveryCardImageLabel(`/images/products/${file}`) }).toEqual({ file, label: undefined });
    }
    for (const p of products) {
      if (p.id === secab.id) continue;
      // As a card resolves them: imported assets become their URL.
      const cardImage = getBestProductImage(p.id, p.categorySlug, resolveImageUrl(p.images?.[0]) || undefined, p.sku);
      expect({ id: p.id, label: getEveryCardImageLabel(cardImage) }).toEqual({ id: p.id, label: undefined });
      for (const image of (p.images ?? []).map((i) => resolveImageUrl(i))) {
        expect({ id: p.id, image, label: getEveryCardImageLabel(image) }).toEqual({ id: p.id, image, label: undefined });
      }
    }
  });

  it("leaves the related-product tiles on product pages unlabelled (owner, 2026-12-10)", () => {
    // A Merchant product page whose related tiles show the Security Cabin must not change.
    const page = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");
    expect(page.includes("getEveryCardImageLabel")).toBe(false);
  });

  // The promotion-page hero and its /marketplace card both show promotion.imageUrl.
  it("labels the promotion hero and marketplace card only where it is the Security Cabin card image", () => {
    const withCard = seoPromotions.filter((p) => p.imageUrl === CARD_IMAGE);
    expect(withCard.length).toBeGreaterThan(0);
    for (const p of seoPromotions) {
      const expected = p.imageUrl === CARD_IMAGE ? REFERENCE_IMAGE_LABEL : undefined;
      expect({ page: p.canonicalUrl, label: getEveryCardImageLabel(p.imageUrl) }).toEqual({ page: p.canonicalUrl, label: expected });
    }
  });
});
