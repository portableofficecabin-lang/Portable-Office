import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Owner decision D6 (2026-12-24): on phones the product-page buy box stacks its buttons in a column, and
 * Buy Now, Add to Cart and WhatsApp Us keep the large button's 48 px height there (h-12), like Call Us.
 * They grow only from the sm breakpoint (`sm:flex-1`). A bare `flex-1` gave them a 0 basis in the column,
 * which overrode h-12 and squashed them to about 24 px. Styling only: the button actions, the cart
 * navigation and the desktop row are unchanged.
 */
describe("product buy box: full-height buttons on phones (D6)", () => {
  const stripComments = (code: string) => code.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const source = stripComments(readFileSync("src/components/products/ProductActions.tsx", "utf8"));

  it("keeps the column on phones and the row from sm up", () => {
    expect(source.includes('<div className="flex flex-col sm:flex-row gap-4 mb-4">')).toBe(true);
  });

  it("grows Buy Now, Add to Cart and WhatsApp Us only from sm up, never with a bare flex-1", () => {
    expect((source.match(/className="sm:flex-1"/g) ?? []).length).toBe(3);
    expect(/(^|[\s"'`])flex-1(?=[\s"'`]|$)/m.test(source)).toBe(false);
  });

  it("keeps all four buy-box buttons large, which is h-12 (48 px)", () => {
    // Buy Now, Add to Cart (purchasable) or WhatsApp Us (enquiry-only), and Call Us.
    expect((source.match(/size="lg"/g) ?? []).length).toBe(4);
    expect(readFileSync("src/components/ui/button.tsx", "utf8").includes('lg: "h-12 ')).toBe(true);
  });

  it("leaves the actions and the cart navigation unchanged", () => {
    expect(source.includes("const offerId = offerProductIdFor(product.id);")).toBe(true);
    expect(source.includes("const purchasable = isPurchasable(offerId);")).toBe(true);
    expect(/onClick=\{async \(\) => \{\s*await addToCart\(offerId\);\s*router\.push\("\/cart"\);\s*\}\}/.test(source)).toBe(true);
    expect(source.includes("onClick={() => addToCart(offerId)}")).toBe(true);
    expect(source.includes('<a href="tel:+919731897976">')).toBe(true);
  });
});
