import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { getProductSEO } from "./productSEO";
import { shownInclusionGroupsFor } from "./productInclusions";
import { bangaloreContainerRows } from "./bangaloreContainerPrices";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";

/**
 * Used 20 ft Shipping Container, As-Is Grade (id 29, POC-SC-KRMG) is ENQUIRY-ONLY from 2026-12-21 (owner,
 * with the protected-flow approval). It was sold online at ₹59,000 incl. GST (basePrice 50000), which is
 * not the owner's price (2026-12-18: 1,40,000 with GST and transport extra). Until the owner confirms the
 * price and transport terms in an approved PR: no online sale, no price on the page, no JSON-LD offer, no
 * Merchant feed item, and a cart line saved before the change is never charged. Restoring the online sale
 * means changing this test on purpose.
 */
const ID = "29";
const SKU = "POC-SC-KRMG";
const PATH = "/products/used-20ft-shipping-container-as-is-grade";
const QUOTED = "Confirmed in your written quotation";
/** A purchasable, Merchant-fed product (Executive Portable Cabin 20ft) for the mixed-cart checks. */
const FED_ID = "1";
const krmg = products.find((p) => p.id === ID)!;
const content = readFileSync(join(process.cwd(), "src/components/products/ShippingContainerKormangalaContent.tsx"), "utf8");
const listingText = [krmg.description, krmg.shortDescription, ...krmg.features, ...krmg.specifications.map((s) => `${s.label}: ${s.value}`)].join("\n");
/** Wording that offers the container for sale online at a shown price. */
const ONLINE_SALE =
  /buy online|bought online|sold online at|price shown|price includes|amount shown|add (?:it )?to (?:the |your )?cart|pay (?:the full price )?online|paid in full online|at checkout|checkout line/i;
/** The old online price in any form: ₹59,000 / 59000 (incl. GST) or ₹50,000 / 50000 (before GST). */
const OLD_PRICE = /59,?000|50,?000/;

describe("Used 20 ft As-Is container (POC-SC-KRMG) is enquiry-only", () => {
  it("keeps its static commerce identity, SKU and URL", () => {
    const c = getCommerce(ID)!;
    expect(krmg.sku).toBe(SKU);
    expect(c.sku).toBe(SKU);
    expect(c.kind).toBe("product");
    expect(getProductDetailPath(krmg)).toBe(PATH);
  });

  it("cannot be bought online, priced as a sale, or sent to Merchant Center", async () => {
    const c = getCommerce(ID)!;
    expect(c.priceConfirmed).toBe(false);
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((x) => x.id === ID || x.sku === SKU)).toBe(false);
    expect(feedExclusionFor(SKU)?.category).toBe("pending-review");
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(`${PATH}<`);
  });

  it("never sells at the old ₹59,000 again by flipping one flag", () => {
    // basePrice 50000 is a record of the old online price, not the owner's price.
    const c = getCommerce(ID)!;
    expect(c.priceConfirmed === true && c.basePrice === 50000).toBe(false);
  });

  it("carries no offer, price or availability in its structured data", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: getCommerce(ID)!.h1Title ?? krmg.name,
      description: getProductSEO(ID, krmg.name).description,
      sku: SKU,
      slug: getProductDetailPath(krmg).replace(/^\/products\//, ""),
    }) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/"price"|"availability"|59000|50000/);
  });

  it("a cart line saved before the change is never charged, and the rest of the order stays payable once it is removed", () => {
    // Cart, Checkout and the Razorpay order route all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.lines).toEqual([]);
    expect(alone.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(alone.payable).toBe(false);
    // Beside a purchasable product the order is refused, not silently charged without it.
    const mixed = computeTotals({ items: [{ productId: FED_ID, quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual([FED_ID]);
    expect(mixed.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(mixed.payable).toBe(false);
    // After the buyer removes it, the remaining product is payable at exactly its own price.
    const rest = computeTotals({ items: [{ productId: FED_ID, quantity: 1 }], pincode: "560001" });
    expect(rest.payable).toBe(true);
    expect(rest.lines.map((l) => l.productId)).toEqual([FED_ID]);
    expect(rest.amountPaise).toBe(mixed.amountPaise);
  });

  it("the Razorpay order route refuses such a line before it writes an order or calls the gateway", () => {
    const route = readFileSync(join(process.cwd(), "app/api/razorpay/order/route.ts"), "utf8");
    const refuse = route.indexOf("if (totals.skipped.length > 0)");
    expect(refuse).toBeGreaterThan(0);
    expect(route.slice(refuse, refuse + 400)).toMatch(/status: 400/);
    expect(refuse).toBeLessThan(route.indexOf(".insert("));
    expect(refuse).toBeLessThan(route.indexOf("fetch(RAZORPAY_ORDERS_URL"));
  });

  it("tells the buyer the price, transport and unloading are quoted, and shows no price", () => {
    expect(krmg.specifications.find((s) => s.label === "Price")?.value).toBe(QUOTED);
    expect(krmg.specifications.find((s) => s.label === "Dispatch Time")?.value).toBe(QUOTED);
    expect(krmg.features).toContain("Enquiry only: the price is confirmed in your written quotation");
    expect(krmg.description).toContain("It is not sold online");
    expect(listingText).not.toContain("₹");
    expect(listingText).not.toMatch(OLD_PRICE);
  });

  it("offers no online sale in the listing, the page copy, the meta description or a What's-included section", () => {
    expect(listingText).not.toMatch(ONLINE_SALE);
    expect(content).not.toMatch(ONLINE_SALE);
    expect(content).toContain("It is not sold online");
    const seo = getProductSEO(ID, krmg.name);
    expect(seo.description).not.toMatch(ONLINE_SALE);
    expect(seo.description.length).toBeLessThanOrEqual(160);
    const meta = buildProductPageMetadata(krmg, PATH);
    expect(String(meta.description)).not.toMatch(ONLINE_SALE);
    expect(String(meta.description)).not.toMatch(/₹/);
    expect(String(meta.description)).not.toMatch(OLD_PRICE);
    expect(shownInclusionGroupsFor(ID)).toBeNull();
  });

  it("drops out of the Bangalore price table instead of showing a stale price", () => {
    const items = bangaloreContainerRows().flatMap((r) => r.items);
    expect(items.some((i) => i.id === ID)).toBe(false);
    expect(items.some((i) => /59,000/.test(i.price))).toBe(false);
  });
});
