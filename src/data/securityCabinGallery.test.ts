import { describe, it, expect } from "vitest";

import { existsSync } from "node:fs";
import { join } from "node:path";

import { getProductBySlug } from "./products";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageLabel } from "./productImageCaptions";
import { RENDER_LABEL } from "./productImageDisclosure";
import { primaryImageFor } from "../lib/seo/productPageMeta";

/**
 * Security Cabin (id 26, POC-SC-SECAB) gallery: the card image, then the front, side and roof views
 * the owner supplied on 2026-12-08. The three views' source files carry OpenAI (ChatGPT) content
 * credentials, so each one is labelled and described as an illustrative render.
 */
const CARD_IMAGE = "/images/products/security-cabin-residential-gate.webp";
const VIEWS = [
  "/images/products/security-cabin-front-elevation.webp",
  "/images/products/security-cabin-side-elevation.webp",
  "/images/products/security-cabin-roof-top-view.webp",
];

describe("Security Cabin gallery (POC-SC-SECAB)", () => {
  const product = getProductBySlug("security-cabin")!;

  it("shows the card image first, then the front, side and roof views", () => {
    expect(product.sku).toBe("POC-SC-SECAB");
    expect(product.images).toEqual([CARD_IMAGE, ...VIEWS]);
  });

  it("keeps the card image as the card, og:image and cart image", () => {
    expect(getBestProductImage(product.id, product.categorySlug, product.images[0], product.sku)).toBe(CARD_IMAGE);
    expect(primaryImageFor(product)).toBe(CARD_IMAGE);
  });

  it("labels and describes each view as an illustrative render", () => {
    for (const image of VIEWS) {
      expect({ image, label: getImageLabel(image) }).toEqual({ image, label: RENDER_LABEL });
      expect(getImageAltText(image)).toMatch(/^Illustrative render of (a|the) security cabin /);
    }
  });

  it("serves every gallery file from public/", () => {
    for (const image of [CARD_IMAGE, ...VIEWS]) {
      expect({ image, exists: existsSync(join(process.cwd(), "public", image)) }).toEqual({ image, exists: true });
    }
  });
});
