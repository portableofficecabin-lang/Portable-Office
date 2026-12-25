import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { feedEligible, getCommerce, isPurchasable, offerProductIdFor } from "./productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { CATEGORY_LANDING_SLUGS, categoryModels } from "./categoryLandings";
import {
  ENQUIRY_CARD_PRICE_NOTE,
  categoryTableEnquiryPrice,
  enquiryCardPrice,
  enquiryCardPriceNote,
  skusWithEnquiryCardPrice,
} from "./enquiryCardPrices";

/**
 * The approved price on the listing cards of the enquiry-only Prefab Homes (owner, 2026-12-18: "i want
 * the price to show up there before view details just like starting 2 products"; scope "The 3 Prefab
 * Homes houses", then the Prefab Farm Stay Cottage: "Show ₹4,23,620 per unit with 'Incl. GST ·
 * ex-works'"). Then the Used 20 ft Shipping Container, As-Is Grade (owner, 2026-12-22: "Show ₹1,65,200
 * incl. GST on its listing card in grid and list views"), on its card only. Display only: the cards keep
 * WhatsApp and Call, and nothing becomes purchasable, priced in JSON-LD or fed.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

/**
 * id → the figure each product page already shows in its price box (owner-approved), and what the card
 * puts after it: the Farm Stay Cottage is priced per room, and its page says "per unit".
 */
const HOUSES: Record<string, { sku: string; price: string; unit: string }> = {
  "57": { sku: "POC-PSH-3012", price: "₹6,31,300", unit: "" }, // Portable Studio House, 30 × 12 ft
  "58": { sku: "POC-P1BHK-4012", price: "₹8,36,620", unit: "" }, // Portable 1BHK House, 40 × 12 ft
  "60": { sku: "POC-PCH-2x3012", price: "₹12,85,020", unit: "" }, // Portable Courtyard House, Two 30 × 12 ft Modules
  "59": { sku: "POC-PFSR-2012", price: "₹4,23,620", unit: " per unit" }, // Prefab Farm Stay Cottage
};

/** Used 20 ft Shipping Container, As-Is Grade: the figure of its price box, and the line under it. */
const CONTAINER = { id: "29", sku: "POC-SC-KRMG", price: "₹1,65,200", note: "Incl. GST" } as const;

/** Portable Ice Cream Parlour, 20 × 10 ft (owner, 2026-12-25): the figure of its price box. */
const ICE_CREAM = { id: "86", sku: "POC-ICP-2010", price: "₹4,27,160" } as const;

describe("Enquiry-only card prices: the four enquiry-only Prefab Homes and the used As-Is container", () => {
  it("covers exactly the four homes and the container the owner chose", () => {
    expect(skusWithEnquiryCardPrice().sort()).toEqual([...Object.values(HOUSES).map((h) => h.sku), CONTAINER.sku, ICE_CREAM.sku].sort());
    for (const id of Object.keys(HOUSES)) {
      expect({ id, category: products.find((p) => p.id === id)?.categorySlug }).toEqual({ id, category: "prefab-homes" });
    }
  });

  it("shows ₹1,65,200 with 'Incl. GST' on the container's card, the figure its price box shows, and only there", () => {
    expect(getCommerce(CONTAINER.id)?.sku).toBe(CONTAINER.sku);
    const pagePrice = quoteOnlyPackagePrice(CONTAINER.sku, isPurchasable(CONTAINER.id))!;
    expect(packagePriceInclGst(pagePrice)).toBe(CONTAINER.price);
    expect(enquiryCardPrice(CONTAINER.id)).toBe(CONTAINER.price);
    // "incl. GST" as the owner wrote it; no "ex-works" (a yard unit, transport and unloading quoted).
    expect(enquiryCardPriceNote(CONTAINER.id)).toBe(CONTAINER.note);
    // The brief is the card only: its row in the cargo-container comparison table is unchanged.
    expect(categoryTableEnquiryPrice(CONTAINER.id)).toBeUndefined();
    const row = categoryModels("cargo-storage-shipping-containers", products).find((m) => m.id === CONTAINER.id)!;
    expect({ priceLabel: row.priceLabel, enquiryPriceLabel: row.enquiryPriceLabel }).toEqual({ priceLabel: undefined, enquiryPriceLabel: undefined });
  });

  it("shows ₹4,27,160 'Incl. GST · ex-works' on the Ice Cream Parlour's card, the figure its price box shows", async () => {
    expect(getCommerce(ICE_CREAM.id)?.sku).toBe(ICE_CREAM.sku);
    const pagePrice = quoteOnlyPackagePrice(ICE_CREAM.sku, isPurchasable(ICE_CREAM.id))!;
    expect(packagePriceInclGst(pagePrice)).toBe(ICE_CREAM.price);
    expect(enquiryCardPrice(ICE_CREAM.id)).toBe(ICE_CREAM.price);
    expect(enquiryCardPriceNote(ICE_CREAM.id)).toBe(ENQUIRY_CARD_PRICE_NOTE);
    // Display only: still enquiry-only, not purchasable, not in the Merchant feed.
    const xml = await merchantFeedGET().text();
    const c = getCommerce(ICE_CREAM.id)!;
    expect({ purchasable: isPurchasable(ICE_CREAM.id), priceConfirmed: c.priceConfirmed, basePrice: c.basePrice }).toEqual({
      purchasable: false,
      priceConfirmed: false,
      basePrice: 0,
    });
    expect(feedEligible().some((x) => x.id === ICE_CREAM.id || x.sku === ICE_CREAM.sku)).toBe(false);
    expect(xml).not.toContain(ICE_CREAM.sku);
  });

  it("keeps the container enquiry-only: not purchasable, no feed item", async () => {
    const xml = await merchantFeedGET().text();
    expect(isPurchasable(CONTAINER.id)).toBe(false);
    expect(getCommerce(CONTAINER.id)?.priceConfirmed).toBe(false);
    expect(feedEligible().some((x) => x.id === CONTAINER.id || x.sku === CONTAINER.sku)).toBe(false);
    expect(xml).not.toContain(CONTAINER.sku);
  });

  it("shows on each home's card the same GST-inclusive figure as its product page", () => {
    for (const [id, { sku, price, unit }] of Object.entries(HOUSES)) {
      expect({ id, sku: getCommerce(id)?.sku }).toEqual({ id, sku });
      const pagePrice = quoteOnlyPackagePrice(sku, isPurchasable(id));
      expect(pagePrice).toBeDefined();
      expect({ id, card: enquiryCardPrice(id), page: packagePriceInclGst(pagePrice!) }).toEqual({ id, card: price + unit, page: price });
      expect({ id, note: enquiryCardPriceNote(id), table: categoryTableEnquiryPrice(id) }).toEqual({ id, note: ENQUIRY_CARD_PRICE_NOTE, table: price + unit });
    }
    expect(ENQUIRY_CARD_PRICE_NOTE).toBe("Incl. GST · ex-works");
  });

  it("says 'per unit' for the Farm Stay Cottage, as its product page and price record do", () => {
    expect(enquiryCardPrice("59")).toBe("₹4,23,620 per unit");
    expect(quoteOnlyPackagePrice("POC-PFSR-2012", false)?.label).toBe("Base price per unit");
    expect(read("src/components/products/PortableFarmStayRoomContent.tsx")).toContain("{`${packagePriceInclGst(price)} per unit`}");
  });

  it("keeps every home enquiry-only: not purchasable, no online price, not in the Merchant feed", async () => {
    const xml = await merchantFeedGET().text();
    for (const [id, { sku }] of Object.entries(HOUSES)) {
      const c = getCommerce(id)!;
      expect({ id, purchasable: isPurchasable(id), priceConfirmed: c.priceConfirmed, basePrice: c.basePrice }).toEqual({
        id,
        purchasable: false,
        priceConfirmed: false,
        basePrice: 0,
      });
      expect(feedEligible().some((x) => x.id === id || x.sku === sku)).toBe(false);
      expect(xml).not.toContain(sku);
    }
  });

  it("changes no other card: every other product keeps its online price or 'Contact us for pricing'", () => {
    for (const p of products) {
      if (HOUSES[p.id] || p.id === CONTAINER.id || p.id === ICE_CREAM.id) continue;
      expect({ id: p.id, card: enquiryCardPrice(p.id) }).toEqual({ id: p.id, card: undefined });
      expect({ id: p.id, note: enquiryCardPriceNote(p.id) }).toEqual({ id: p.id, note: ENQUIRY_CARD_PRICE_NOTE });
    }
    // A purchasable product never takes this path, even if its SKU were listed.
    const sold = products.find((p) => isPurchasable(offerProductIdFor(p.id)))!;
    expect(sold).toBeDefined();
    expect(enquiryCardPrice(sold.id)).toBeUndefined();
  });

  it("renders the figure in the card's price slot and keeps the WhatsApp and Call buttons", () => {
    const card = read("src/components/products/ProductCard.tsx");
    expect(card).toContain("const enquiryPrice = purchasable ? undefined : enquiryCardPrice(product.id);");
    expect(card).toContain(") : enquiryPrice !== undefined ? (");
    expect(card).toContain("{enquiryCardPriceNote(product.id)}");
    // The buttons still follow `purchasable` only: Buy Now / Add to Cart never appear for an enquiry price.
    // They live in ProductCardActions.tsx, shared with the homepage card (owner decision D2, 2026-12-24),
    // and the card renders them; neither file lets the enquiry price reach the cart.
    const buttons = read("src/components/products/ProductCardActions.tsx");
    expect(card).toContain("<ProductCardButtons productId={product.id} productName={product.name} />");
    expect(buttons).toContain("const purchasable = isPurchasable(offerId);");
    expect(buttons).toMatch(/\{purchasable \? \(\s*<div className="grid grid-cols-2 gap-3 mt-5">\s*<Button\s+variant="accent"\s+onClick=\{async \(\) => \{\s*await addToCart\(offerId\);/);
    expect(card).not.toMatch(/enquiryPrice[^\n]*addToCart|addToCart[^\n]*enquiryPrice/);
    expect(buttons).not.toMatch(/enquiryPrice|enquiryCardPrice/);
  });
});

describe("Category comparison table: the enquiry-only rows show the same price as the cards", () => {
  it("shows the card figure on the four enquiry-only rows of Prefab Homes, still counted as supplied on enquiry", () => {
    const rows = categoryModels("prefab-homes", products);
    for (const [id, { price, unit }] of Object.entries(HOUSES)) {
      const row = rows.find((m) => m.id === id)!;
      expect({ id, priceLabel: row.priceLabel, enquiryPriceLabel: row.enquiryPriceLabel }).toEqual({
        id,
        priceLabel: undefined,
        enquiryPriceLabel: price + unit,
      });
    }
    // The homes sold online keep their one fixed price and no enquiry price.
    for (const row of rows.filter((m) => !HOUSES[m.id])) {
      expect({ id: row.id, enquiry: row.enquiryPriceLabel }).toEqual({ id: row.id, enquiry: undefined });
    }
  });

  it("changes no other category's table", () => {
    for (const slug of CATEGORY_LANDING_SLUGS.filter((s) => s !== "prefab-homes")) {
      for (const m of categoryModels(slug, products)) {
        expect({ slug, id: m.id, enquiry: m.enquiryPriceLabel }).toEqual({ slug, id: m.id, enquiry: undefined });
      }
    }
  });

  it("marks the figure 'ex-works, on enquiry' and says so above the table, word for word as before elsewhere", () => {
    const view = read("src/components/products/CategoryLandingContent.tsx");
    expect(view).toContain('<span className="block text-xs font-normal text-muted-foreground">ex-works, on enquiry</span>');
    expect(view).toContain(
      'A price marked "ex-works, on enquiry" is the base price shown on that product\'s page; its freight, placement and site work are quoted in writing for your site.',
    );
    // Categories with no such row keep the original sentence.
    expect(view).toContain(
      "`Each price below includes ${landing.gst} GST and is the same figure shown on the product page, in the cart and at checkout. Transport and optional installation are added at checkout from your delivery PIN code.`",
    );
  });
});
