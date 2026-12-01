import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

/**
 * Owner, 1 Dec 2026: on the 40 ft Bunkhouse and Labour Colony product pages the FIRST image is the
 * photo the owner approved for Google Shopping in #388 (it shows the exact configuration sold).
 * Only the order changed: every existing gallery file stays on the page.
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
    first: "portable-cabin-40ft-bunkhouse-side",
    all: [
      "portable-cabin-40ft-bunkhouse-side",
      "portable-cabin-40ft-bunkhouse-front",
      "portable-cabin-40ft-bunkhouse-angle",
      "portable-cabin-40ft-bunkhouse-dimensions",
      "portable-cabin-40ft-bunkhouse-rear-utilities",
    ],
  },
  {
    sku: "POC-LC-PREFAB",
    first: "labour-colony-new-1",
    all: ["labour-colony-new-1", "labour-colony-aerial", "labour-colony-new-2", "labour-colony-new-3", "labour-colony-new-4"],
  },
];

describe("product page first image = approved Shopping photo (owner, 1 Dec 2026)", () => {
  for (const c of CASES) {
    it(`${c.sku}: gallery opens on ${c.first} and keeps all five files`, () => {
      const product = products.find((p) => p.sku === c.sku);
      expect(product).toBeTruthy();
      const gallery = (product!.images || []).map((i) => stem(resolveImageUrl(i)));
      expect(gallery[0]).toBe(c.first);
      expect(gallery).toEqual(c.all);
    });

    it(`${c.sku}: the page's first image is the feed's <g:image_link>`, async () => {
      const product = products.find((p) => p.sku === c.sku)!;
      expect(stem(await feedImageLink(c.sku))).toBe(stem(resolveImageUrl(product.images[0])));
    });
  }
});
