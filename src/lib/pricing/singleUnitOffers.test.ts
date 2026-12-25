import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { computeTotals } from "./orderTotals";
import { sellPrice } from "./gst";
import { ONE_PER_ORDER_TERMS, SINGLE_UNIT_OFFER_SKUS, isSingleUnitOfferSku, singleUnitQuotationReason } from "./singleUnitOffers";
import { PRODUCT_COMMERCE, getCommerce, isPurchasable } from "@/data/productCommerce";
import { MERCHANT_LIVE_SKUS } from "@/data/merchantLiveOffers";
import { getProductById } from "@/data/products";
import { isConversionCandidate, isConversionCandidateActive } from "@/lib/commerce/conversionActivation";

/**
 * Option R (owner, 2026-12-23): CCTV Monitoring Room and Resort Reception are sold online one cabin
 * per order, on their own; extended to the Electrical Control Room (owner, 2026-12-24) and the Portable ATM
 * Cabin (owner, 2026-12-25: "a maximum of one Portable ATM Cabin per online order"). A cart holding
 * one of them with anything else, or more than one of it, goes to a quotation. Every cart without them,
 * the 27 frozen Merchant offers included, is unchanged.
 *
 * The Portable ATM Cabin is a Merchant conversion candidate (src/lib/commerce/conversionActivation.ts): here,
 * as in production, it is switched off, so it is not purchasable at all and no cart holding it is payable.
 * src/data/portableAtmCabinOnline.test.ts runs its one-per-order carts with it switched on.
 */

const idOfSku = (sku: string) => PRODUCT_COMMERCE.find((c) => c.sku === sku)!.id;
const CMR = idOfSku("POC-CMR-2010");
const RRC = idOfSku("POC-RRC-2010");
const ECR = idOfSku("POC-ECR-2010");
const ATM = idOfSku("POC-ATM-0808");
const LIVE_IDS = PRODUCT_COMMERCE.filter((c) => MERCHANT_LIVE_SKUS.has(c.sku)).map((c) => c.id);
const EXISTING = LIVE_IDS[0];
const QUOTE_ONLY = PRODUCT_COMMERCE.find((c) => !isPurchasable(c.id))!.id;
const ZONES = ["560058", "636001", "682001", "400001"];
const item = (productId: string, quantity = 1) => ({ productId, quantity, name: getProductById(productId)?.name });
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8").replace(/\r\n/g, "\n");

describe("which products the rule covers", () => {
  it("covers exactly CCTV Monitoring Room (id 68), Resort Reception (id 61), Electrical Control Room (id 64) and the Portable ATM Cabin (id 80)", () => {
    expect([...SINGLE_UNIT_OFFER_SKUS].sort()).toEqual(["POC-ATM-0808", "POC-CMR-2010", "POC-ECR-2010", "POC-RRC-2010"]);
    expect([CMR, RRC, ECR, ATM]).toEqual(["68", "61", "64", "80"]);
    for (const id of [CMR, RRC, ECR]) expect({ id, purchasable: isPurchasable(id) }).toEqual({ id, purchasable: true });
    // The ATM Cabin is covered for when it is sold online; switched off (here and in production) it is not purchasable.
    expect({ candidate: isConversionCandidate("POC-ATM-0808"), active: isConversionCandidateActive("POC-ATM-0808"), purchasable: isPurchasable(ATM) })
      .toEqual({ candidate: true, active: false, purchasable: false });
  });

  it("covers none of the 27 Merchant offers, and not First Aid, Salon, Bakery or the Glass Office", () => {
    expect(LIVE_IDS).toHaveLength(27);
    for (const sku of MERCHANT_LIVE_SKUS) expect({ sku, covered: isSingleUnitOfferSku(sku) }).toEqual({ sku, covered: false });
    for (const sku of ["POC-FAR-2010", "POC-SLN-2010", "POC-BKO-2010", "POC-PGO-4010"]) {
      expect({ sku, covered: isSingleUnitOfferSku(sku) }).toEqual({ sku, covered: false });
    }
  });
});

describe("carts holding CCTV Monitoring Room, Resort Reception or Electrical Control Room", () => {
  for (const [label, id] of [["CCTV Monitoring Room", CMR], ["Resort Reception", RRC], ["Electrical Control Room", ECR]] as const) {
    it(`${label} ×1 on its own is payable in every zone, at its approved price`, () => {
      for (const pincode of ZONES) for (const wantsInstallation of [false, true]) {
        const t = computeTotals({ items: [item(id)], pincode, wantsInstallation });
        expect({ pincode, quotationRequired: t.quotationRequired, payable: t.payable }).toEqual({ pincode, quotationRequired: null, payable: true });
        expect(t.itemsSubtotal).toBe(sellPrice(getCommerce(id)!.basePrice));
      }
    });

    it(`${label} ×2 or ×3 goes to a quotation, with the figures unchanged`, () => {
      for (const quantity of [2, 3]) {
        const t = computeTotals({ items: [item(id, quantity)], pincode: "560058" });
        expect(t.payable).toBe(false);
        expect(t.quotationRequired).toBe(`${getProductById(id)!.name} is sold online one cabin per order. For ${quantity} cabins, please request a quotation.`);
        expect(t.lines[0].lineTotal).toBe(sellPrice(getCommerce(id)!.basePrice) * quantity);
      }
    });

    it(`${label} with an existing Merchant product, or with a quote-only product, goes to a quotation`, () => {
      for (const other of [EXISTING, QUOTE_ONLY]) {
        for (const items of [[item(id), item(other)], [item(other), item(id)]]) {
          const t = computeTotals({ items, pincode: "636001" });
          expect(t.payable).toBe(false);
          expect(t.quotationRequired).toBe(`${getProductById(id)!.name} is sold online on its own, one cabin per order. For this combination, please request a quotation.`);
        }
      }
    });
  }

  it("any two of the three cabins together go to a quotation", () => {
    for (const [a, b] of [[CMR, RRC], [CMR, ECR], [RRC, ECR]]) {
      const t = computeTotals({ items: [item(a), item(b)], pincode: "400001" });
      expect(t.payable).toBe(false);
      expect(t.quotationRequired).toMatch(/is sold online on its own, one cabin per order\. For this combination, please request a quotation\.$/);
    }
  });

  it("the rule itself: null without a covered SKU, null for one covered unit alone", () => {
    expect(singleUnitQuotationReason([])).toBeNull();
    expect(singleUnitQuotationReason([{ sku: "POC-PC-20EX", name: "x", quantity: 5 }], 3)).toBeNull();
    expect(singleUnitQuotationReason([{ sku: "POC-CMR-2010", name: "CCTV", quantity: 1 }])).toBeNull();
    expect(singleUnitQuotationReason([{ sku: "POC-CMR-2010", name: "CCTV", quantity: 1 }], 1)).not.toBeNull();
  });
});

describe("carts holding the Portable ATM Cabin, switched off (here and in production)", () => {
  it("are never payable: computeTotals skips the cabin, alone, ×2, with any other product, in every zone", () => {
    const carts = [[item(ATM)], [item(ATM, 2)], [item(ATM), item(EXISTING)], [item(EXISTING), item(ATM)], [item(ATM), item(CMR)], [item(ATM), item(QUOTE_ONLY)]];
    for (const items of carts) for (const pincode of ZONES) for (const wantsInstallation of [false, true]) {
      const t = computeTotals({ items, pincode, wantsInstallation });
      expect({ items, pincode, payable: t.payable, skipped: t.skipped.map((s) => s.productId) })
        .toEqual({ items, pincode, payable: false, skipped: items.filter((i) => i.productId === ATM || i.productId === QUOTE_ONLY).map((i) => i.productId) });
      expect(t.lines.some((l) => l.productId === ATM)).toBe(false);
    }
  });

  it("are refused by the Razorpay order route with 400 before any write, whatever the browser sends", () => {
    const route = read("app/api/razorpay/order/route.ts");
    const refusal = route.indexOf("if (totals.skipped.length > 0) {");
    expect(refusal).toBeGreaterThan(route.indexOf("const totals = computeTotals("));
    expect(route.slice(refusal, refusal + 500)).toContain("{ status: 400 },");
    expect(refusal).toBeLessThan(route.indexOf(".insert("));
    // The route re-prices every line from the catalogue, guest or signed in: nothing posted can make a line payable.
    expect(route).toContain(["const totals = computeTotals({", "    items: cartRows.map((row) => ({", "      productId: row.product_id,"].join("\n"));
  });
});

describe("carts of the 27 existing Merchant offers are unchanged", () => {
  it("never require a quotation, and are payable exactly when they were before (×1–3, every pair, every zone)", () => {
    const carts: { productId: string; quantity: number }[][] = [];
    for (const id of LIVE_IDS) for (const quantity of [1, 2, 3]) carts.push([{ productId: id, quantity }]);
    for (let a = 0; a < LIVE_IDS.length; a++) for (let b = a + 1; b < LIVE_IDS.length; b++) carts.push([{ productId: LIVE_IDS[a], quantity: 1 }, { productId: LIVE_IDS[b], quantity: 1 }]);
    let checked = 0;
    for (const items of carts) for (const pincode of [null, ...ZONES]) for (const wantsInstallation of [false, true]) {
      const t = computeTotals({ items, pincode, wantsInstallation });
      const before = t.lines.length > 0 && t.skipped.length === 0 && t.shipping !== null;
      if (t.quotationRequired !== null || t.payable !== before) throw new Error(`changed: ${JSON.stringify({ items, pincode, wantsInstallation })}`);
      checked++;
    }
    expect(checked).toBe(carts.length * 10);
  });
});

describe("enforced on the server and shown on the cart, checkout and product pages", () => {
  it("the Razorpay order route refuses such a cart with 400 before any write", () => {
    const route = read("app/api/razorpay/order/route.ts");
    const refusal = route.indexOf("if (totals.quotationRequired) {");
    expect(refusal).toBeGreaterThan(0);
    expect(route.slice(refusal, refusal + 400)).toContain("return NextResponse.json({ error: totals.quotationRequired }, { status: 400 });");
    expect(refusal).toBeLessThan(route.indexOf(".insert("));
    expect(refusal).toBeGreaterThan(route.indexOf("const totals = computeTotals("));
  });

  it("the cart offers the quotation instead of checkout, and no + beyond one", () => {
    const cart = read("src/views/Cart.tsx");
    expect(cart).toContain("{totals.quotationRequired ? (\n                  <QuotationRequiredNotice");
    expect(cart).toContain("disabled={singleUnit}");
    expect(cart).toContain("const singleUnit = !!line && isSingleUnitOfferSku(line.sku);");
  });

  it("the checkout shows the quotation in place of Continue and Pay; Pay stays gated on payable", () => {
    const checkout = read("src/views/Checkout.tsx");
    expect(checkout).toContain("{totals.quotationRequired ? (\n                    <QuotationRequiredNotice");
    expect(checkout).toContain("if (!totals.payable || loading) return;");
    expect(checkout).toContain("disabled={loading || !totals.payable}");
  });

  it("the four product pages state the one-per-order rule, with no ₹ figure (the ATM Cabin's only while it is sold online)", () => {
    expect(ONE_PER_ORDER_TERMS).not.toMatch(/₹|\d{2},\d{3}/);
    for (const page of ["PortableCctvMonitoringRoomCabinContent", "ResortReceptionCabinContent", "ElectricalControlRoomCabinContent"]) {
      expect(read(`src/components/products/${page}.tsx`)).toContain("{isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}");
    }
    expect(read("src/components/products/PortableAtmCabinContent.tsx")).toContain("{online && isSingleUnitOfferSku(SKU) && <p data-one-per-order={SKU}>{ONE_PER_ORDER_TERMS}</p>}");
  });
});
