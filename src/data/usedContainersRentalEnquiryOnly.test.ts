import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, isPurchasable, isRentalPrice } from "./productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { enquiryCardPrice, enquiryCardPriceNote } from "./enquiryCardPrices";
import { categoryModels } from "./categoryLandings";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { generateProductStructuredData } from "@/lib/seo/structured-data";

/**
 * Four used and refurbished container pages and the monthly rental are ENQUIRY-ONLY (owner, 2026-12-24: C6
 * option A, rental option B). Selling one online again means changing this test on purpose.
 */
const LISTINGS = [
  { id: "30", sku: "POC-SC-KRSH", price: "₹1,77,000", file: "Krishnagiri" },
  { id: "31", sku: "POC-SC-SIPCOT", price: "₹1,77,000", file: "SIPCOT" },
  { id: "32", sku: "POC-SC-CHN", price: "₹1,49,000", file: "Chennai" },
  { id: "33", sku: "POC-SC-NRSP", price: "₹1,48,000", file: "Narsapura" },
  { id: "18", sku: "POC-SC-RENT", price: "₹16,520", file: "Rental" },
] as const;
const ONLINE_SALE =
  /buy[ -]online|bought online|order (?:the standard container )?online|book(?:ed)?[^.]{0,40} online|to your cart|in your cart|pay (?:securely )?online|at checkout|secure (?:checkout|payment)|7–10|DISPATCH_WORKING_DAYS/i;

for (const { id, sku, price, file } of LISTINGS) describe(`${sku} is enquiry-only`, () => {
  const product = products.find((p) => p.id === id)!;

  it("keeps its identity and cannot be bought", () => {
    expect(getCommerce(id)!.sku).toBe(sku);
    expect(isPurchasable(id)).toBe(false);
    expect(feedEligible().some((c) => c.id === id)).toBe(false);
  });

  it("is refused in a saved cart, alone or beside a product sold online", () => {
    for (const items of [[{ productId: id, quantity: 1 }], [{ productId: "1", quantity: 1 }, { productId: id, quantity: 1 }]]) {
      const totals = computeTotals({ items, pincode: "560001" });
      expect(totals.skipped.map((s) => s.productId)).toEqual([id]);
      expect(totals.payable).toBe(false);
    }
  });

  it("shows its price as display-only content, with a delivery note", () => {
    expect(packagePriceInclGst(quoteOnlyPackagePrice(sku, false)!)).toBe(price);
    expect(quoteOnlyDeliveryNote(sku, false)).toMatch(/confirmed in your (written quotation|rental agreement)/);
  });

  it("keeps its price on the listing card and in the category comparison table", () => {
    const shown = id === "18" ? `${price} / month` : price;
    expect({ card: enquiryCardPrice(id), note: enquiryCardPriceNote(id) }).toEqual({ card: shown, note: "Incl. GST" });
    const row = categoryModels("cargo-storage-shipping-containers", products).find((m) => m.id === id)!;
    expect([row.priceLabel, row.enquiryPriceLabel, row.enquiryPriceNote]).toEqual([undefined, shown, "on enquiry"]);
  });

  it("has no Offer in its structured data and no feed item", async () => {
    expect(JSON.stringify(generateProductStructuredData({ id, name: product.name, description: product.description, sku, slug: getProductDetailPath(product).replace(/^\/products\//, "") }))).not.toMatch(/"Offer"|"price"/);
    expect(await merchantFeedGET().text()).not.toContain(`<g:id>${sku}</g:id>`);
  });

  it("offers no online purchase anywhere in its copy", () => {
    const page = readFileSync(join(process.cwd(), `src/components/products/ShippingContainer${file}Content.tsx`), "utf8");
    const listing = [product.description, product.shortDescription, ...product.features, ...product.specifications.map((s) => s.value)].join("\n");
    expect(page.match(ONLINE_SALE)).toBeNull();
    expect(listing.match(ONLINE_SALE)).toBeNull();
    expect(page).toContain("https://wa.me/919731897976");
    expect(page).toContain("tel:+919731897976");
    expect(page).toMatch(/href="\/contact"\s+aria-label="Request a Quote for the /);
  });
});

it("the rental price stays a monthly rent", () => {
  expect(isRentalPrice("18")).toBe(true);
});
