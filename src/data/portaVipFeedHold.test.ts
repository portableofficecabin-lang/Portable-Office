import { describe, it, expect } from "vitest";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { PRODUCT_PAGE_TITLES } from "./productPageTitles";
import { heldProductPageMetaFor } from "./heldProductPageMeta";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { sellPrice } from "@/lib/pricing/gst";
import { generateProductStructuredData } from "@/lib/seo/structured-data";

/**
 * Owner's review (2026-12-10) of the nine offers that 6c5f235c fed: the Porta Cabin and the VIP
 * Container Office are held out of the Merchant feed again because every image shows a smaller unit
 * than the one sold (a ~22-26 ft garden studio for the 40 ft x 12 ft Porta Cabin; one 20 ft
 * container for the 40 ft x 14 ft VIP office). The hold is FEED-ONLY and temporary: each product
 * stays purchasable at the same GST-inclusive price, keeps its Product JSON-LD Offer and keeps its
 * website title, so the page itself does not change. Lifting a hold means wiring in an image of the
 * unit sold and deleting its entry in merchantFeedPolicy.ts.
 */
const HELD = [
  { id: "9", sku: "POC-PC-PORTA", price: 1652000, soldSize: /40 ft x 12 ft/ },
  { id: "41", sku: "POC-VIP-40", price: 944000, soldSize: /40 ft x 14 ft/ },
] as const;

const titleOf = (meta: ReturnType<typeof buildProductPageMetadata>): string =>
  meta.title && typeof meta.title === "object" && "absolute" in meta.title ? String(meta.title.absolute) : String(meta.title ?? "");

describe("Porta Cabin and VIP Container Office: temporary, feed-only image-accuracy hold", () => {
  for (const h of HELD) {
    const product = products.find((p) => p.id === h.id)!;
    const commerce = getCommerce(h.id)!;

    it(`${h.sku}: held by merchantFeedPolicy for showing a smaller unit than the one sold`, () => {
      expect(product.sku).toBe(h.sku);
      expect(commerce.sku).toBe(h.sku);
      const hold = feedExclusionFor(h.sku);
      expect(hold?.category).toBe("image-policy");
      expect(hold?.reason).toMatch(h.soldSize);
    });

    it(`${h.sku}: still sold online at the same price, with its Offer, title and description unchanged`, () => {
      expect(commerce.priceConfirmed).toBe(true);
      expect(isPurchasable(h.id)).toBe(true);
      expect(sellPrice(commerce.basePrice)).toBe(h.price);
      // The commerce gate still passes: only the advertising policy holds it back.
      expect(feedEligible().some((c) => c.sku === h.sku)).toBe(true);

      const ld = generateProductStructuredData({
        id: h.id,
        name: commerce.h1Title ?? product.name,
        description: product.description,
        sku: h.sku,
        slug: getProductDetailPath(product).replace(/^\/products\//, ""),
      }) as Record<string, unknown>;
      const offers = (Array.isArray(ld.offers) ? ld.offers[0] : ld.offers) as Record<string, unknown>;
      expect(Number(offers?.price)).toBe(h.price);

      // No held-page meta exists for it, so the website title stays the fed-page title.
      expect(heldProductPageMetaFor(h.sku)).toBeUndefined();
      const meta = buildProductPageMetadata(product, getProductDetailPath(product));
      expect(titleOf(meta)).toBe(PRODUCT_PAGE_TITLES[h.sku]);
    });
  }

  it("the generated feed carries neither SKU", async () => {
    const xml = await merchantFeedGET().text();
    for (const h of HELD) expect(xml).not.toContain(`<g:id>${h.sku}</g:id>`);
  });
});
