import { describe, it, expect } from "vitest";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import sharp from "sharp";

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
 * Owner, 2026-12-13: the main (three-quarter) view shows the safety grills on the two windows it can
 * see. They were drawn onto it afterwards, so that file is lossless and differs from its source only
 * inside those two window frames; the other views omit the grills and the gallery note says so.
 */
const DIR = join(process.cwd(), "public");
const GALLERY: [copy: string, source: string][] = [
  ["/images/products/container-office-20x10-concept-three-quarter.webp", "/images/products/container-office-3.webp"],
  ["/images/products/container-office-20x10-concept-front.webp", "/images/products/container-office-5.webp"],
  ["/images/products/container-office-20x10-concept-rear.webp", "/images/products/container-office-2.webp"],
  ["/images/products/container-office-20x10-concept-roof.webp", "/images/products/container-office-1.webp"],
];
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';
/** The two windows visible in the main view (pixel boxes of their outer frames, x0, y0, x1, y1). */
const GRILLED_WINDOWS: [x0: number, y0: number, x1: number, y1: number][] = [
  [455, 360, 650, 566],
  [865, 392, 950, 520],
];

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
    // Only the main view shows the grills, and only its alt says so.
    expect(GALLERY.map(([image]) => /safety grills/.test(getImageAltText(image) ?? ""))).toEqual([true, false, false, false]);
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
      // The main view's description says the grills were drawn in afterwards; no other file claims grills.
      expect({ image, grills: xmp.includes("The safety grills were drawn onto the AI-generated image afterwards") }).toEqual({
        image,
        grills: image === GALLERY[0][0],
      });
    }
  });

  it("is the same picture as the family file it was copied from, which is left unchanged", () => {
    const parent = getProductBySlug("container-office")!;
    for (const [image, source] of GALLERY.slice(1)) {
      const copy = chunks(readFileSync(join(DIR, image))).get("VP8 ");
      const original = readFileSync(join(DIR, source));
      expect({ image, samePicture: !!copy && copy.equals(chunks(original).get("VP8 ")!) }).toEqual({ image, samePicture: true });
    }
    for (const [, source] of GALLERY) {
      const original = readFileSync(join(DIR, source));
      // The family file is still the plain image the 25 ft x 14 ft page has always served.
      expect({ source, plain: original.toString("ascii", 12, 16) }).toEqual({ source, plain: "VP8 " });
      expect({ source, onParentPage: (parent.images ?? []).includes(source) }).toEqual({ source, onParentPage: true });
    }
  });

  it("main view: the source picture with grills on its two visible windows, and nothing else changed", async () => {
    const [image, source] = GALLERY[0];
    const bytes = readFileSync(join(DIR, image));
    // Lossless, so every pixel outside the grills is exactly the source's decoded pixel.
    expect({ image, codec: chunks(bytes).has("VP8L") && !chunks(bytes).has("VP8 ") }).toEqual({ image, codec: true });
    const a = await sharp(bytes).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const b = await sharp(join(DIR, source)).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    expect({ w: a.info.width, h: a.info.height, c: a.info.channels }).toEqual({ w: b.info.width, h: b.info.height, c: b.info.channels });
    const { width } = a.info;
    let outside = 0;
    const inside = GRILLED_WINDOWS.map(() => 0);
    for (let p = 0; p < a.data.length; p += 3) {
      if (a.data[p] === b.data[p] && a.data[p + 1] === b.data[p + 1] && a.data[p + 2] === b.data[p + 2]) continue;
      const x = (p / 3) % width;
      const y = Math.floor(p / 3 / width);
      const box = GRILLED_WINDOWS.findIndex(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
      if (box === -1) outside++;
      else inside[box]++;
    }
    expect(outside).toBe(0);
    // Each window has its grill: a real share of its frame area changed (bars and flats).
    GRILLED_WINDOWS.forEach(([x0, y0, x1, y1], i) => {
      const share = inside[i] / ((x1 - x0 + 1) * (y1 - y0 + 1));
      expect({ window: i, grilled: share > 0.15 && share < 0.6 }).toEqual({ window: i, grilled: true });
    });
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
