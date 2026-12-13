import { describe, it, expect } from "vitest";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductBySlug } from "./products";
import { getFamilyBySlug } from "./productFamilies";
import { getImageAltText, getImageLabel } from "./productImageCaptions";
import { CONCEPT_VIEW_LABEL } from "./productImageDisclosure";

/**
 * Container Office 20 ft x 10 ft (POC-CO-20X10), owner decision of 2026-12-13: the four images of
 * this build are AI-generated images of our own 20 ft x 10 ft build. The size serves its own copies,
 * captioned "Concept view", each carrying the IPTC digital source type "trainedAlgorithmicMedia" in
 * its XMP, and those copies are its Merchant feed images. Each copy is the same picture as the family
 * file it came from (identical VP8 data); the family files, used by the 25 ft x 14 ft parent page,
 * stay as they were. No generating tool is recorded: it cannot be verified for these files.
 */
const DIR = join(process.cwd(), "public");
const GALLERY: [copy: string, source: string][] = [
  ["/images/products/container-office-20x10-concept-three-quarter.webp", "/images/products/container-office-3.webp"],
  ["/images/products/container-office-20x10-concept-front.webp", "/images/products/container-office-5.webp"],
  ["/images/products/container-office-20x10-concept-rear.webp", "/images/products/container-office-2.webp"],
  ["/images/products/container-office-20x10-concept-roof.webp", "/images/products/container-office-1.webp"],
];
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** The WebP chunks of a file, by id. */
function chunks(bytes: Buffer): Map<string, Buffer> {
  const out = new Map<string, Buffer>();
  let i = 12;
  while (i + 8 <= bytes.length) {
    const id = bytes.toString("latin1", i, i + 4);
    const size = bytes.readUInt32LE(i + 4);
    out.set(id, bytes.subarray(i + 8, i + 8 + size));
    i += 8 + size + (size & 1);
  }
  return out;
}

describe("Container Office 20 ft x 10 ft concept views (POC-CO-20X10)", () => {
  const family = getFamilyBySlug("container-office")!;
  const variant = family.variants.find((v) => v.sku === "POC-CO-20X10")!;

  it("is the size's own gallery, three-quarter view first", () => {
    expect([variant.mainImage, ...variant.additionalImages]).toEqual(GALLERY.map(([copy]) => copy));
    expect(variant.imagesShowThisBuild).toBe(true);
  });

  it('captions every image "Concept view", with alt text that says so', () => {
    for (const [image] of GALLERY) {
      expect({ image, label: getImageLabel(image) }).toEqual({ image, label: CONCEPT_VIEW_LABEL });
      expect({ image, alt: getImageAltText(image)?.startsWith("Concept view of our 20 ft × 10 ft ") }).toEqual({ image, alt: true });
    }
  });

  it("serves each file from public/ with the AI marker in its XMP, and no unverified tool claim", () => {
    for (const [image] of GALLERY) {
      const file = join(DIR, image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ image, webp: "RIFFWEBP" });
      const xmp = chunks(bytes).get("XMP ")?.toString("utf8") ?? "";
      expect({ image, aiSource: xmp.includes(AI_SOURCE) }).toEqual({ image, aiSource: true });
      expect({ image, says: xmp.includes("Concept view: AI-generated image, not a photograph.") }).toEqual({ image, says: true });
      expect({ image, tool: /CreatorTool|ChatGPT|OpenAI|Midjourney|Gemini/i.test(xmp) }).toEqual({ image, tool: false });
      // VP8X flags: XMP present.
      expect({ image, xmpFlag: ((chunks(bytes).get("VP8X")?.[0] ?? 0) & 0x04) === 0x04 }).toEqual({ image, xmpFlag: true });
    }
  });

  it("is the same picture as the family file it was copied from, which is left unchanged", () => {
    const parent = getProductBySlug("container-office")!;
    for (const [image, source] of GALLERY) {
      const copy = chunks(readFileSync(join(DIR, image))).get("VP8 ");
      const original = readFileSync(join(DIR, source));
      expect({ image, samePicture: !!copy && copy.equals(chunks(original).get("VP8 ")!) }).toEqual({ image, samePicture: true });
      // The family file is still the plain image the 25 ft x 14 ft page has always served.
      expect({ source, plain: original.toString("ascii", 12, 16) }).toEqual({ source, plain: "VP8 " });
      expect({ source, onParentPage: (parent.images ?? []).includes(source) }).toEqual({ source, onParentPage: true });
    }
  });

  it("is the feed's image set for POC-CO-20X10 only", async () => {
    const xml = await merchantFeedGET().text();
    const items = xml.split("<item>").slice(1).map((s) => s.split("</item>")[0]);
    const item = items.find((s) => s.includes("<g:id>POC-CO-20X10</g:id>"))!;
    expect(item).toBeTruthy();
    const SITE = "https://portableofficecabin.com";
    expect(item).toContain(`<g:image_link>${SITE}${GALLERY[0][0]}</g:image_link>`);
    for (const [image] of GALLERY.slice(1)) {
      expect(item).toContain(`<g:additional_image_link>${SITE}${image}</g:additional_image_link>`);
    }
    expect(item).not.toMatch(/container-office-[1-5]\.webp/);
    // No other offer uses these files.
    for (const other of items.filter((s) => s !== item)) {
      expect(other).not.toContain("container-office-20x10-concept-");
    }
  });
});
