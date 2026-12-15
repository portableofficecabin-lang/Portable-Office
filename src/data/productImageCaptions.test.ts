import { describe, it, expect } from "vitest";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { productImageAltText, productImageLabels, productGalleryNotes, getImageAltText, getImageBadge } from "./productImageCaptions";
import {
  CARD_IMAGE_DISCLOSURE,
  CONCEPT_VIEW_IMAGES,
  CONCEPT_VIEW_LABEL,
  PRODUCT_PHOTO_LABEL,
  REFERENCE_IMAGE_LABEL,
  getImageSourceLabel,
} from "./productImageDisclosure";
import { products, getProductSlug } from "./products";

/**
 * Image disclosure and alt-text registry. A key that matches no file silently falls back to the
 * generic "<name> – view N" alt, and a gallery of reference images or concept views whose alts do not
 * say so tells image search they are photographs — both are caught here. Badge rule (owner,
 * 2026-12-08): "Concept view" only for a confirmed AI-generated image, "Reference image" for an
 * unverified source, "Product photo" only for a verified camera image of the unit sold.
 */

function basenamesUnder(dir: string, out = new Set<string>()): Set<string> {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) basenamesUnder(full, out);
    else out.add(entry);
  }
  return out;
}

const publicFiles = basenamesUnder(join(process.cwd(), "public", "images"));

describe("product image registry", () => {
  it("every alt-text key names an image file that exists", () => {
    for (const key of Object.keys(productImageAltText)) {
      expect({ key, exists: publicFiles.has(key) }).toEqual({ key, exists: true });
    }
  });

  it("every gallery note belongs to a catalogue product", () => {
    const slugs = new Set(products.map((p) => getProductSlug(p)));
    for (const slug of Object.keys(productGalleryNotes)) {
      expect({ slug, known: slugs.has(slug) }).toEqual({ slug, known: true });
    }
  });

  it("a gallery declared as reference images or concept views says which on every image's alt", () => {
    let checked = 0;
    for (const [slug, note] of Object.entries(productGalleryNotes)) {
      if (!/images on this page are (concept views|reference images)/i.test(note)) continue;
      const product = products.find((p) => getProductSlug(p) === slug)!;
      for (const img of product.images ?? []) {
        if (typeof img !== "string") continue;
        const alt = getImageAltText(img) ?? "";
        // The alt opens with the badge the image's source earns: Concept view only when confirmed.
        expect({ slug, img, says: alt.startsWith(`${getImageSourceLabel(img)} of `) }).toEqual({ slug, img, says: true });
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(15);
  });

  it("uses Concept view only for confirmed AI-generated images, and never says Product photo or Illustrative", () => {
    for (const [file, alt] of Object.entries(productImageAltText)) {
      const concept = file in CONCEPT_VIEW_IMAGES;
      expect({ file, conceptAlt: alt.startsWith("Concept view") }).toEqual({ file, conceptAlt: concept });
      expect({ file, oldOrPhotoWording: /Illustrative|Product photo/.test(alt) }).toEqual({ file, oldOrPhotoWording: false });
    }
    for (const [file, label] of Object.entries(productImageLabels)) {
      expect([CONCEPT_VIEW_LABEL, REFERENCE_IMAGE_LABEL]).toContain(label);
      expect({ file, label }).toEqual({ file, label: getImageSourceLabel(file) });
      expect(label).not.toBe(PRODUCT_PHOTO_LABEL);
    }
    for (const [slug, note] of Object.entries(productGalleryNotes)) {
      expect({ slug, oldWording: /illustrative/i.test(note) }).toEqual({ slug, oldWording: false });
    }
    // Every confirmed concept view is shown somewhere with its badge or alt.
    for (const file of Object.keys(CONCEPT_VIEW_IMAGES)) {
      expect({ file, exists: publicFiles.has(file) }).toEqual({ file, exists: true });
      expect(productImageAltText[file]?.startsWith("Concept view of ")).toBe(true);
    }
  });

  it("badges an image outside its gallery (related tiles, home cards) as its gallery does", () => {
    // A labelled image keeps its gallery label, wherever its key is looked up from.
    for (const [file, label] of Object.entries(productImageLabels)) {
      expect({ file, badge: getImageBadge(`/images/products/${file}?v=2`) }).toEqual({ file, badge: label });
    }
    // A confirmed concept view is badged even where no gallery label is recorded for it.
    for (const file of Object.keys(CONCEPT_VIEW_IMAGES)) {
      expect({ file, badge: getImageBadge(`/images/${file}`) }).toEqual({ file, badge: CONCEPT_VIEW_LABEL });
    }
    // A card disclosure's label carries over; an unbadged card image (no label) stays unbadged.
    for (const [file, d] of Object.entries(CARD_IMAGE_DISCLOSURE)) {
      if (d.label) expect({ file, badge: getImageBadge(file) }).toEqual({ file, badge: productImageLabels[file] ?? d.label });
    }
    // An image whose recorded alt discloses it as a reference image is badged so.
    for (const [file, alt] of Object.entries(productImageAltText)) {
      if (alt.startsWith("Reference image of ")) expect({ file, badge: getImageBadge(file) }).toEqual({ file, badge: REFERENCE_IMAGE_LABEL });
    }
    // POC-CSO-4010 (owner, 2026-12-08): every gallery image is a "Reference image", the main one too.
    for (const file of ["main", "side", "side-angle", "rear", "interior"].map((v) => `container-site-office-${v}.webp`)) {
      expect({ file, badge: getImageBadge(`/images/products/${file}`) }).toEqual({ file, badge: REFERENCE_IMAGE_LABEL });
    }
    expect(getImageBadge("standard-photo-without-a-record.webp")).toBe(undefined);
    expect(getImageBadge("vip-container-office-photos-to-follow.webp")).toBe(undefined);
    expect(getImageBadge("")).toBe(undefined);
  });

  it("gives every product-gallery image disclosed in its alt the same visible badge", () => {
    // The galleries (ProductDetailServer, ProductVariantView) draw getImageBadge on each image, so a
    // picture whose alt says "Concept view of" or "Reference image of" is badged on its own page too,
    // as it is on the related-product tiles; the confirmed AI cafe front reads "Concept view".
    let checked = 0;
    for (const p of products) {
      for (const img of p.images ?? []) {
        if (typeof img !== "string") continue;
        const alt = getImageAltText(img) ?? "";
        const m = alt.match(/^(Concept view|Reference image) of /);
        if (!m) continue;
        expect({ img, badge: getImageBadge(img) }).toEqual({ img, badge: m[1] });
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(30);
    expect(getImageBadge("/images/products/container-cafe-restaurant/container-cafe-restaurant-front-exterior.webp")).toBe(CONCEPT_VIEW_LABEL);
  });
});
