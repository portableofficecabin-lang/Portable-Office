import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { products } from "./products";
import { getCommerce, isPurchasable, offerProductIdFor } from "./productCommerce";
import { AVAILABILITY_PILL_LABEL } from "./quoteOnlyAvailabilityPill";
import { isMerchantCard } from "./merchantLiveOffers";

/**
 * Owner decision D2 (2026-12-24), the homepage "Popular Choices" cards (FeaturedProducts.tsx):
 *  - a product approved for online purchase shows "Available to Order", Add to Cart and Buy Now;
 *  - the listing card's functionality and styling are reused, not copied: both cards render the buttons
 *    from ProductCardActions.tsx, and the badge follows the listing card's own rule;
 *  - the "Enquire Now" hover button, which had no action, is gone;
 *  - a quote-only product keeps its enquiry buttons (WhatsApp and Call Us);
 *  - the homepage products, prices, images and product links stay as they were;
 *  - Buy Now still opens the cart (owner, D1: keep), and nothing navigates to checkout from a card.
 * Comments are stripped, so only rendered code counts.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const home = stripComments(read("src/components/home/FeaturedProducts.tsx"));
const card = stripComments(read("src/components/products/ProductCard.tsx"));
const buttons = stripComments(read("src/components/products/ProductCardActions.tsx"));
const PILL_RULE = "product.inStock || (purchasable && !merchantCard)";

describe("homepage Popular Choices: the listing card's buttons and badge (D2)", () => {
  it("renders the shared purchase / enquiry buttons and the hover Add to Cart", () => {
    expect(home).toContain('from "@/components/products/ProductCardActions"');
    expect(home).toContain("<ProductCardButtons productId={product.id} productName={product.name} />");
    expect(home).toContain("<ProductCardHoverAddToCart productId={product.id} />");
  });

  it("has no Enquire Now button any more", () => {
    expect(/Enquire Now/i.test(home)).toBe(false);
    expect(home.includes("MessageSquare")).toBe(false);
  });

  it("shows Available to Order on the listing card's rule, word for word", () => {
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
    expect(home).toContain("{AVAILABILITY_PILL_LABEL}");
    expect(home).toContain(PILL_RULE);
    expect(card).toContain(PILL_RULE);
    expect(home).toContain("const merchantCard = isMerchantCard(product.id);");
    expect(card).toContain("const merchantCard = isMerchantCard(product.id);");
  });

  it("prices, badges and sells the same id, behind the same gate as the listing card", () => {
    expect(home).toContain("const offerId = offerProductIdFor(product.id);");
    expect(home).toContain("const purchasable = isPurchasable(offerId);");
    expect(home).toContain("{formatINR(sellPrice(getCommerce(offerId)!.basePrice))}{priceUnitSuffix(offerId)}");
    expect(card).toContain("const offerId = offerProductIdFor(product.id);");
    expect(card).toContain("const purchasable = isPurchasable(offerId);");
  });

  it("stays a server component and keeps its products, image, links and enquiry wording", () => {
    expect(/^\s*["']use client["']/m.test(home)).toBe(false);
    expect(home).toContain("allProducts.filter((p) => p.featured).slice(0, 6)");
    expect(home).toContain("getBestProductImage(product.id, product.categorySlug, product.images?.[0], product.sku)");
    expect((home.match(/getProductDetailPath\(product\)/g) ?? []).length).toBe(2);
    expect(home).toContain("Price (incl. {GST_PERCENT_LABEL} GST)");
    expect(home).toContain("Contact us for pricing");
    expect(home).toContain("visibleImageLabel(");
  });
});

describe("the shared card buttons (ProductCardActions.tsx)", () => {
  it("is the listing card's block: one gate on the id actually sold", () => {
    expect(/^\s*["']use client["']/m.test(read("src/components/products/ProductCardActions.tsx"))).toBe(true);
    expect((buttons.match(/const offerId = offerProductIdFor\(productId\);/g) ?? []).length).toBe(2);
    expect(buttons).toContain("const purchasable = isPurchasable(offerId);");
    expect(buttons).toContain("if (!isPurchasable(offerId)) return null;");
  });

  it("keeps Buy Now opening the cart and Add to Cart on the page; nothing goes to checkout", () => {
    expect(/onClick=\{async \(\) => \{\s*await addToCart\(offerId\);\s*router\.push\("\/cart"\);\s*\}\}/.test(buttons)).toBe(true);
    expect((buttons.match(/onClick=\{\(\) => addToCart\(offerId\)\}/g) ?? []).length).toBe(2);
    expect(buttons.includes("/checkout")).toBe(false);
  });

  it("keeps WhatsApp and Call Us for a quote-only product", () => {
    expect(buttons).toContain("COMPANY.whatsapp.url");
    expect(buttons).toContain("href={`tel:${COMPANY.phones[0].e164}`}");
    expect(buttons).toMatch(/>\s*WhatsApp\s*</);
    expect(buttons).toMatch(/>\s*Call Us\s*</);
  });

  it("is what the listing card renders, so the two cards cannot drift apart", () => {
    expect(card).toContain("<ProductCardButtons productId={product.id} productName={product.name} />");
    expect(card).toContain("<ProductCardHoverAddToCart productId={product.id} />");
    expect(/router\.push|addToCart\(/.test(card)).toBe(false);
  });
});

describe("the featured catalogue products behind the cards", () => {
  const featured = products.filter((p) => p.featured);

  it("has at least the six cards the section shows", () => {
    expect(featured.length).toBeGreaterThanOrEqual(6);
  });

  it("gives every featured product that can be bought the Available to Order badge and a confirmed price", () => {
    const buyable = featured.filter((p) => isPurchasable(offerProductIdFor(p.id)));
    expect(buyable.length).toBeGreaterThanOrEqual(1);
    for (const p of buyable) {
      const offer = getCommerce(offerProductIdFor(p.id));
      // The card's badge rule (PILL_RULE) with purchasable = true.
      const pill = p.inStock || !isMerchantCard(p.id);
      expect({ id: p.id, pill, confirmed: offer?.priceConfirmed, priced: (offer?.basePrice ?? 0) > 0 }).toEqual({
        id: p.id,
        pill: true,
        confirmed: true,
        priced: true,
      });
    }
  });
});
