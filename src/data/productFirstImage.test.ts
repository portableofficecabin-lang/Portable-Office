import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

/**
 * Owner, 1 Dec 2026: on the 40 ft Bunkhouse and Labour Colony product pages the FIRST image is the
 * photo the owner approved for Google Shopping in #388, and each product gallery (which is also the
 * Product JSON-LD image list) holds only images that represent the unit sold. Images taken out of
 * a gallery keep their files.
 */

/** "…/labour-colony-new-1.00000000.webp" or "…/labour-colony-new-1.webp" -> "labour-colony-new-1". */
const stem = (url: string) => (url.split("/").pop() ?? "").replace(/\.[0-9a-f]{8}(?=\.\w+$)/, "").replace(/\.\w+$/, "");

async function feedImageLink(sku: string): Promise<string> {
  const xml = await merchantFeedGET().text();
  const item = xml.split(/<item\b[^>]*>/).slice(1).map((s) => s.split("</item>")[0]).find((s) => s.includes(`<g:id>${sku}</g:id>`));
  expect({ sku, inFeed: !!item }).toEqual({ sku, inFeed: true });
  return (item!.match(/<g:image_link>([^<]+)<\/g:image_link>/) || [])[1] ?? "";
}

const CASES = [
  {
    sku: "POC-PC-40BH",
    gallery: [
      "portable-cabin-40ft-bunkhouse-side",
      "portable-cabin-40ft-bunkhouse-angle",
      "portable-cabin-40ft-bunkhouse-dimensions",
      "portable-cabin-40ft-bunkhouse-rear-utilities",
    ],
    // a timber garden pod, a different model: out of the gallery, file kept
    keptOut: ["public/images/products/portable-cabin-40ft-bunkhouse-front.webp"],
  },
  {
    sku: "POC-LC-PREFAB",
    gallery: ["labour-colony-new-1"],
    // whole-camp images and the roofless cutaway: out of the gallery, files kept
    keptOut: [
      "src/assets/products/labour-colony-aerial.png",
      "src/assets/products/labour-colony-new-2.webp",
      "src/assets/products/labour-colony-new-3.webp",
      "src/assets/products/labour-colony-new-4.webp",
    ],
  },
];

describe("product galleries show the unit sold, led by the approved Shopping photo (owner, 1 Dec 2026)", () => {
  for (const c of CASES) {
    it(`${c.sku}: gallery is exactly ${c.gallery.join(", ")}`, () => {
      const product = products.find((p) => p.sku === c.sku);
      expect(product).toBeTruthy();
      expect((product!.images || []).map((i) => stem(resolveImageUrl(i)))).toEqual(c.gallery);
    });

    it(`${c.sku}: the page's first image is the feed's <g:image_link>`, async () => {
      const product = products.find((p) => p.sku === c.sku)!;
      expect(stem(await feedImageLink(c.sku))).toBe(stem(resolveImageUrl(product.images[0])));
    });

    it(`${c.sku}: images taken out of the gallery keep their files`, () => {
      for (const f of c.keptOut) expect({ f, exists: existsSync(join(process.cwd(), f)) }).toEqual({ f, exists: true });
    });
  }
});
