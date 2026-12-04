/**
 * OTHER SIZES — ON ENQUIRY. Sizes and options a product page lists separately from the one
 * configuration its fixed price buys, so the Specifications table describes only what is sold
 * online at that price.
 *
 * Rendered as plain HTML under the Specifications table (ProductEnquirySizes). Nothing here may
 * carry a ₹ figure, an Add to Cart, a JSON-LD Offer or a Merchant feed row: each entry is either
 * priced on quotation or points to the separate product page that sells it.
 *
 * Container Office (id 10, POC-CO-GEN), owner 2026-12-04: the price is for the 25 ft x 14 ft
 * (350 sq ft) unit. The table's old "Sizes Available: 20ft x 8ft / 40ft x 8ft / Custom" row moved
 * here, checked against the catalogue:
 *   • 20 ft x 8 ft is a published, unpriced size of this family (productFamilies.ts), so it is
 *     priced on quotation and has its own size page;
 *   • 40 ft x 8 ft is NOT a size of this unit: it is the Modern Container Office (products.ts id 3,
 *     POC-CO-40MD, Corten container shell), sold online on its own page at its own price — linked,
 *     never priced here;
 *   • custom sizes are priced on quotation (the page's existing "custom widths … using fabricated
 *     frames" copy).
 */
export interface EnquirySizeOption {
  /** The size or option, e.g. "20 ft × 8 ft". */
  label: string;
  /** One sentence on how it is bought. No ₹ figure. */
  detail: string;
  link: { href: string; label: string };
}

export interface ProductEnquirySizes {
  heading: string;
  intro: string;
  options: EnquirySizeOption[];
}

const PRODUCT_ENQUIRY_SIZES: Record<string, ProductEnquirySizes> = {
  "10": {
    heading: "Other sizes on enquiry",
    intro:
      "The price above is for one 25 ft × 14 ft container office (350 sq ft). These sizes are not part of that price and are not sold online on this page:",
    options: [
      {
        label: "20 ft × 8 ft",
        detail: "Priced on quotation.",
        link: { href: "/products/container-office/20x8-ft", label: "See the 20 ft × 8 ft size" },
      },
      {
        label: "40 ft × 8 ft",
        detail: "Our Modern Container Office, a converted Corten container sold as a separate product at its own price.",
        link: { href: "/products/modern-container-office", label: "Modern Container Office" },
      },
      {
        label: "Custom sizes",
        detail: "Built to your layout and priced on quotation.",
        link: { href: "/contact", label: "Ask for a quotation" },
      },
    ],
  },
};

/** The enquiry-size list for a static catalogue product id, if it has one. */
export function getProductEnquirySizes(productId: string): ProductEnquirySizes | undefined {
  return PRODUCT_ENQUIRY_SIZES[productId];
}

/** Every product id with an enquiry-size list (for tests). */
export function productIdsWithEnquirySizes(): string[] {
  return Object.keys(PRODUCT_ENQUIRY_SIZES);
}
