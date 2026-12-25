import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { getCommerce, isPurchasable, offerProductIdFor } from "./productCommerce";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS, isMerchantCard } from "./merchantLiveOffers";

describe("the 27 live Merchant offers (frozen, owner 2026-12-22)", () => {
  it("are, with the named batch additions, exactly the set of offers the feed generates, so a feed change cannot pass unnoticed", async () => {
    const xml = await merchantFeedGET().text();
    const fed = [...xml.matchAll(/<g:id>([^<]+)<\/g:id>/g)].map((m) => m[1]).sort();
    expect(MERCHANT_LIVE_SKUS.size).toBe(27);
    // The Portable ATM Cabin (POC-ATM-0808) joins on the owner's final approval (2026-12-25), one cabin per order.
    expect([...MERCHANT_BATCH_SKUS].sort()).toEqual(["POC-ATM-0808", "POC-CMR-2010", "POC-ECR-2010", "POC-RRC-2010"]);
    expect([...MERCHANT_BATCH_SKUS].filter((sku) => MERCHANT_LIVE_SKUS.has(sku))).toEqual([]);
    expect(fed).toHaveLength(31);
    expect(fed).toEqual([...MERCHANT_LIVE_SKUS, ...MERCHANT_BATCH_SKUS].sort());
  });

  it("treats every card that sells or stands for a live offer as a Merchant card", () => {
    const merchantCards = products.filter((p) => isMerchantCard(p.id)).map((p) => p.id);
    // Each listed product whose own offer is live, plus Peenya (34, sells POC-CC-FS) and the Container
    // Office family card (10, whose 20 ft × 10 ft size POC-CO-20X10 is live).
    const ownOffer = products.filter((p) => MERCHANT_LIVE_SKUS.has(getCommerce(p.id)?.sku ?? "")).map((p) => p.id);
    expect(ownOffer).toHaveLength(26);
    expect(merchantCards.sort()).toEqual([...ownOffer, "34", "10"].sort());
  });

  it("leaves exactly these orderable cards outside the frozen list for the card update", () => {
    const orderableOutside = products
      .filter((p) => isPurchasable(offerProductIdFor(p.id)) && !isMerchantCard(p.id))
      .map((p) => `${p.id} ${getCommerce(p.id)?.sku}`);
    expect(orderableOutside.sort()).toEqual(
      [
        "9 POC-PC-PORTA",
        "15 POC-SOC-CSPO",
        "18 POC-SC-RENT",
        "30 POC-SC-KRSH",
        "31 POC-SC-SIPCOT",
        "32 POC-SC-CHN",
        "33 POC-SC-NRSP",
        "41 POC-VIP-40",
        "46 POC-PC-STEEL",
        // The 20 × 10 ft batch (MERCHANT_BATCH_SKUS): orderable and fed, but not frozen. Each is in stock,
        // so its card shows the badge under either rule.
        "61 POC-RRC-2010",
        "64 POC-ECR-2010",
        "68 POC-CMR-2010",
        // The Portable ATM Cabin, 8 × 8 ft (owner, 2026-12-25): orderable and fed, one cabin per order, not frozen.
        "80 POC-ATM-0808",
      ].sort(),
    );
    for (const sku of MERCHANT_BATCH_SKUS) {
      expect(products.find((p) => getCommerce(p.id)?.sku === sku)?.inStock).toBe(true);
    }
  });
});

describe("ProductCard: Merchant cards keep their badge rule", () => {
  const card = readFileSync("src/components/products/ProductCard.tsx", "utf8");

  it("adds the badge only to orderable cards outside Merchant; every other card keeps the inStock gate", () => {
    expect(card).toContain("const merchantCard = isMerchantCard(product.id);");
    expect(card).toContain("{(product.inStock || (purchasable && !merchantCard)) && (");
  });
});
