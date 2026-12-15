import { describe, it, expect } from "vitest";

import { existsSync } from "node:fs";
import { join } from "node:path";

import {
  getCardImageDisclosure,
  hasExactProductPhoto,
  isPhotoNoticeImage,
  CONCEPT_VIEW_LABEL,
  REFERENCE_IMAGE_LABEL,
} from "./productImageDisclosure";
import { getProductBySlug } from "./products";
import { getImageAltText, getImageLabel, getProductGalleryNote, getSizeGalleryNote } from "./productImageCaptions";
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

  it("its standard-size pages publish no og:image / twitter:image, unless the size has its own image", () => {
    const family = getFamilyBySlug("container-office")!;
    const sizes = publishedVariants(family);
    expect(sizes.length).toBeGreaterThan(0);
    for (const variant of sizes) {
      const meta = buildVariantPageMetadata(family, variant, variantAsProduct({ family, variant }, containerOffice));
      const size = variant.sizeSlug;
      // A size with its own chosen main image (productFamilies.ts) publishes that image, as its feed item does.
      const own = !!variant.mainImage;
      expect({ size, og: !!meta.openGraph && "images" in meta.openGraph }).toEqual({ size, og: own });
      expect({ size, twitter: !!meta.twitter && "images" in meta.twitter }).toEqual({ size, twitter: own });
      if (own) {
        const images = (meta.openGraph as { images?: { url: string }[] }).images;
        expect({ size, url: images?.[0]?.url }).toEqual({ size, url: `https://portableofficecabin.com${variant.mainImage}` });
      }
    }
    // Today exactly one size has its own image: the 20 ft x 10 ft.
    expect(sizes.filter((v) => !!v.mainImage).map((v) => v.sizeSlug)).toEqual(["20x10-ft"]);
  });

  it("a size's gallery note names its own build only where the owner confirmed the images show it", () => {
    const family = getFamilyBySlug("container-office")!;
    const sizes = publishedVariants(family);
    // Owner, 2026-12-13: the four images are AI-generated images of our own 20 ft x 10 ft build. No
    // other size is confirmed.
    expect(sizes.filter((v) => v.imagesShowThisBuild === true).map((v) => v.sizeSlug)).toEqual(["20x10-ft"]);
    for (const variant of sizes) {
      const confirmed = variant.imagesShowThisBuild === true;
      const note = getSizeGalleryNote(family.slug, variant.sizeLabel, confirmed, variant.galleryNoteAddition)!;
      // Either way the images stay labelled, and the note never calls them photographs of the unit.
      if (confirmed) {
        expect(note).toContain(
          `Images captioned “Concept view” are AI-generated images of our ${variant.sizeLabel} steel container office build, not photographs`,
        );
        expect(note).not.toContain(`not a ${variant.sizeLabel} unit`);
        // Owner, 2026-12-13: the secondary concept views omit the safety grills, so the note says so.
        expect(note).toBe(
          `Images captioned “Concept view” are AI-generated images of our ${variant.sizeLabel} steel container office build, not photographs. Safety grills are included as standard. Some concept views may omit them. What the unit includes is set out in its specifications.`,
        );
        // The note can only say "Concept view" if every image of the size is captioned so.
        for (const image of [variant.mainImage!, ...variant.additionalImages]) {
          expect({ image, label: getImageLabel(image) }).toEqual({ image, label: CONCEPT_VIEW_LABEL });
        }
      } else {
        expect(note).toContain("“Reference image”");
        expect(note).toContain(`not a ${variant.sizeLabel} unit`);
        expect(note).not.toContain("not photographs");
      }
    }
    // The default (no confirmation passed) is the cautious wording.
    expect(getSizeGalleryNote(family.slug, "20 ft × 10 ft")).toContain("not a 20 ft × 10 ft unit");
    expect(getSizeGalleryNote("no-such-family", "20 ft × 10 ft", true)).toBeUndefined();
    // Only the 20 ft x 10 ft size carries an addition, and a blank one adds nothing.
    expect(sizes.filter((v) => !!v.galleryNoteAddition).map((v) => v.sizeSlug)).toEqual(["20x10-ft"]);
    expect(getSizeGalleryNote(family.slug, "20 ft × 10 ft", true, "  ")).toBe(getSizeGalleryNote(family.slug, "20 ft × 10 ft", true));
  });

  it("a product WITH a photograph keeps its og:image unchanged", () => {
    const cso = getProductBySlug("container-site-office")!;
    const meta = buildProductPageMetadata(cso, "/products/container-site-office");
    const images = (meta.openGraph as { images?: { url: string }[] }).images;
    expect(images?.[0]?.url).toBe("https://portableofficecabin.com/images/products/container-site-office-main.webp");
    expect((meta.twitter as { card?: string }).card).toBe("summary_large_image");
  });

  it("its card image carries the visible Reference image badge", () => {
    const disclosure = getCardImageDisclosure("/images/products/container-office-3.webp");
    expect(disclosure?.label).toBe(REFERENCE_IMAGE_LABEL);
    expect(disclosure?.alt).toMatch(/^Reference image of /);
  });
});

/**
 * VIP Container Office (id 41, POC-VIP-40): built in-house (owner, 2026-12-04). Its gallery shows the
 * owner's own five renders (owner, 2026-12-08), with the "MODU-L" lettering removed, each badged
 * "Reference image": their source is not on record (no metadata, no original with a C2PA or IPTC
 * record), so under the badge rule (owner, 2026-12-08) they are not "Concept view". Since 2026-12-10
 * (owner's image rule: a clean render is a valid product image, no camera photo required) the first
 * render stands as the product image in og:image, the JSON-LD and the feed; the labels and alt text
 * never call it a photograph.
 */
describe("VIP Container Office: labelled renders, the first one published as its product image", () => {
  const vip = getProductBySlug("vip-container-office")!;
  const renders = ["front", "angled", "entrance", "side", "interior"].map(
    (view) => `/images/products/vip-container-office-render-${view}.webp`,
  );
  const notice = "/images/products/vip-container-office-photos-to-follow.webp";

  it("is no longer listed as having no product image (owner, 2026-12-10)", () => {
    expect(vip.id).toBe("41");
    expect(vip.sku).toBe("POC-VIP-40");
    expect(hasExactProductPhoto(vip)).toBe(true);
    expect(hasExactProductPhoto({ id: "x", sku: "POC-VIP-40" })).toBe(true);
  });

  it("its gallery holds the five cleaned renders, served from public/, and none of the lettered originals", () => {
    const images = (vip.images ?? []).map((i) => (typeof i === "string" ? i : i.src));
    expect(images).toEqual(renders);
    for (const image of renders) {
      expect({ image, exists: existsSync(join(process.cwd(), "public", image)) }).toEqual({ image, exists: true });
    }
    for (const old of ["vip-container-office.webp", "vip-container-office-exterior.webp", "vip-container-office-entrance.webp", "vip-container-office-side.webp", "vip-container-office-interior.webp", "vip-container-office-photos-to-follow.webp"]) {
      expect({ old, used: images.some((i) => i.endsWith(`/${old}`)) }).toEqual({ old, used: false });
    }
  });

  it("every render carries the visible Reference image label and says so in its alt text", () => {
    for (const image of renders) {
      expect({ image, label: getImageLabel(image) }).toEqual({ image, label: REFERENCE_IMAGE_LABEL });
      expect({ image, says: /^Reference image of /.test(getImageAltText(image) ?? "") }).toEqual({ image, says: true });
      expect({ image, notice: isPhotoNoticeImage(image) }).toEqual({ image, notice: false });
    }
    // The card image (the first render) has the same label on category cards.
    expect(getCardImageDisclosure(renders[0])?.label).toBe(REFERENCE_IMAGE_LABEL);
  });

  it("the old notice is still recognised as a notice, so its URL keeps accurate alt text", () => {
    expect(isPhotoNoticeImage(notice)).toBe(true);
    expect(isPhotoNoticeImage("/images/products/container-office-3.webp")).toBe(false);
    expect(getCardImageDisclosure(notice)?.label).toBeUndefined();
    expect(existsSync(join(process.cwd(), "public", notice))).toBe(true);
  });

  it("its product page publishes the first render as og:image", () => {
    const meta = buildProductPageMetadata(vip, "/products/vip-container-office");
    const images = (meta.openGraph as { images?: { url: string }[] }).images;
    expect(images?.[0]?.url).toBe(`https://portableofficecabin.com${renders[0]}`);
  });

  it("the gallery note says every image is a reference image and the unit sold may differ", () => {
    const note = getProductGalleryNote("vip-container-office") ?? "";
    expect(note).toMatch(/reference images, not photographs/i);
    expect(note).toMatch(/may differ from the 40 × 14 ft unit/);
    expect(note).not.toMatch(/lettering|MODU-L/i);
  });
});
