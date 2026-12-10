/**
 * OTHER SIZES. Sizes and options a product page lists separately from the one configuration its
 * fixed price buys, so the Specifications table describes only what is sold online at that price.
 *
 * Rendered as plain HTML under the Specifications table (ProductEnquirySizes). Nothing here may
 * carry a ₹ figure, an Add to Cart, a JSON-LD Offer or a Merchant feed row: each entry is either
 * priced on quotation or points to the separate product page that sells it.
 *
 * An option is listed ONLY when our records confirm we still offer it (owner, 2026-12-08). A link
 * to another product page is allowed only when that page sells the stated length x width online
 * at an owner-confirmed price; an unpriced size page is not such a record. The test enforces both.
 *
 * Container Office (id 10, POC-CO-GEN): the price is for the 25 ft x 14 ft (350 sq ft) unit. The
 * table's old "Sizes Available: 20ft x 8ft / 40ft x 8ft / Custom" row moved here, checked against
 * the records:
 *   • 20 ft x 8 ft: the family's own 20 x 8 size page has no price, quotation or job card behind
 *     it, so it is NOT linked. The 20 ft x 8 ft container office we do sell is the Standard Site
 *     Office Container (products.ts id 2, POC-SOC-20ST, 20ft x 8ft x 8.5ft, owner-confirmed price,
 *     in the Merchant feed): linked as a separate product, never priced here;
 *   • 40 ft x 8 ft: the Modern Container Office (products.ts id 3, POC-CO-40MD, 40ft x 8ft x 9.5ft,
 *     Corten container shell, owner-confirmed price, in the Merchant feed): linked as a separate
 *     product, never priced here;
 *   • custom sizes: priced on quotation (the page's own "10 ft, 20 ft, 40 ft, or custom dimensions"
 *     and "custom builds follow the timeline in your written quotation" copy).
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
    heading: "Other sizes",
    intro:
      "The price above is for one 25 ft × 14 ft container office (350 sq ft). These sizes are not part of that price and are not sold on this page:",
    options: [
      {
        label: "20 ft × 8 ft",
        detail: "Our Standard Site Office Container, a 20 ft × 8 ft Corten container office sold as a separate product at its own price.",
        link: { href: "/products/standard-site-office-container", label: "Standard Site Office Container" },
      },
      {
        label: "40 ft × 8 ft",
        detail: "Our Modern Container Office, a 40 ft × 8 ft Corten container office sold as a separate product at its own price.",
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
