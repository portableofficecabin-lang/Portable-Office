import { describe, it, expect } from "vitest";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductBySlug } from "./products";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageLabel } from "./productImageCaptions";
import { CONCEPT_VIEW_LABEL, getCardImageDisclosure, hasExactProductPhoto } from "./productImageDisclosure";
import { primaryImageFor } from "../lib/seo/productPageMeta";

/**
 * Used 20 ft Shipping Container, As-Is Grade (id 29, POC-SC-KRMG), owner decision of 2026-12-08:
 * the product gallery is the four images supplied for #408, three-quarter exterior first, then the
 * door end, rear and interior. They were generated with ChatGPT, so each is labelled "Concept view",
 * and each file keeps the IPTC digital source type "trainedAlgorithmicMedia" in its XMP. Website
 * only: the product stays out of the Merchant feed.
 */
const GALLERY = [
  "/images/products/used-20ft-shipping-container-as-is-concept-three-quarter.webp",
  "/images/products/used-20ft-shipping-container-as-is-concept-door-end.webp",
  "/images/products/used-20ft-shipping-container-as-is-concept-rear-wall.webp",
  "/images/products/used-20ft-shipping-container-as-is-concept-interior-doors-open.webp",
];
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

describe("Used 20 ft as-is container gallery (POC-SC-KRMG)", () => {
  const product = getProductBySlug("used-20ft-shipping-container-as-is-grade")!;

  it("shows the three-quarter exterior, door end, rear and interior, in that order", () => {
    expect(product.id).toBe("29");
    expect(product.sku).toBe("POC-SC-KRMG");
    expect(product.images).toEqual(GALLERY);
  });

  it("uses the three-quarter exterior as the card, og:image and cart image", () => {
    expect(getBestProductImage(product.id, product.categorySlug, product.images[0], product.sku)).toBe(GALLERY[0]);
    expect(primaryImageFor(product)).toBe(GALLERY[0]);
    expect(hasExactProductPhoto(product)).toBe(true);
  });

  it("labels every image Concept view, on the gallery and on the card", () => {
    for (const image of GALLERY) {
      expect({ image, label: getImageLabel(image) }).toEqual({ image, label: CONCEPT_VIEW_LABEL });
      expect({ image, alt: getImageAltText(image)?.startsWith("Concept view of ") }).toEqual({ image, alt: true });
    }
    expect(getCardImageDisclosure(GALLERY[0])).toEqual({ alt: getImageAltText(GALLERY[0]), label: CONCEPT_VIEW_LABEL });
  });

  it("serves every file from public/ with its AI provenance (IPTC digital source type) in the XMP", () => {
    for (const image of GALLERY) {
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE) }).toEqual({ image, aiSource: true });
    }
  });

  it("stays out of the Merchant feed, and no concept view is a feed image", async () => {
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain("<g:id>POC-SC-KRMG</g:id>");
    expect(xml).not.toContain("-as-is-concept-");
  });
});
