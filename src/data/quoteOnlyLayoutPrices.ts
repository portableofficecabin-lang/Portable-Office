import { formatINR, GST_PERCENT_LABEL, sellPrice } from "@/lib/pricing/gst";

/**
 * OWNER-APPROVED LAYOUT PRICES FOR A QUOTE-ONLY PRODUCT.
 *
 * A quote-only product page normally shows "Contact us for pricing" where a purchasable product shows
 * its price (ProductDetailServer.tsx). For a SKU listed here, that block instead shows the owner's
 * layouts of ONE building, each with its fixtures per section and one GST-inclusive base price, as a
 * choice of layouts (QuoteOnlyLayoutChooser.tsx). Its "Request a Site Quote" button opens the site's
 * enquiry form with the chosen layout as the design option, so the admin Enquiries, Leads and CRM screens
 * show which layout was asked about. The owner's note follows directly below.
 *
 * Unlike quoteOnlyPriceOptions.ts (sizes of a building: length, width, floors) these rows are layouts
 * of one fixed size, compared by what each section contains.
 *
 * DISPLAY ONLY. Nothing here makes the product purchasable: no Add to Cart, no cart or checkout line,
 * no JSON-LD offer and no Merchant feed item. Those still follow the commerce record
 * (productCommerce.ts: priceConfirmed false), which this file does not touch. Keyed by SKU, the stable
 * commerce identity, and applied ONLY while the SKU is not purchasable, so a purchasable SKU always
 * shows its one fixed price.
 *
 * Prices are ex-GST whole rupees, like ProductCommerce.basePrice; the page shows sellPrice(basePrice),
 * the same GST arithmetic as every other price on the site.
 */
export interface QuoteOnlyLayoutSection {
  /** The section's name as the owner words it, e.g. "Men’s section". */
  label: string;
  /** What the section contains in this layout, e.g. "4 WCs, 2 urinals, 2 washbasins". */
  fixtures: string;
}

export interface QuoteOnlyLayout {
  /** Stable key, e.g. "toilet-only". */
  id: string;
  /** The layout's name as the owner words it, e.g. "Toilet-only". */
  name: string;
  /** Each section of the building and what it contains in this layout, in the owner's column order. */
  sections: readonly QuoteOnlyLayoutSection[];
  /** Base price before GST, in whole rupees. */
  basePrice: number;
}

export interface QuoteOnlyLayoutPrices {
  /** The heading above the layouts, e.g. "Choose your layout". */
  heading: string;
  /** The layouts, in the owner's order. The first is selected when the page loads. */
  layouts: readonly QuoteOnlyLayout[];
  /** Shown directly below the layouts and the button. */
  priceNote: string;
}

const QUOTE_ONLY_LAYOUT_PRICES: Readonly<Record<string, QuoteOnlyLayoutPrices>> = {
  /*
   * Prefab Toilet & Bathroom Block for Labour Camps (id 53). Owner's page copy, 2026-12-17: one 400 sq ft block
   * with separate men's and ladies' sections, in a toilet-only or a toilet-plus-shower layout, shown as
   * "Choose your layout" with each section's fixtures and the base price including 18% GST, then the
   * "Request a Site Quote" button and the note. The owner approved both prices and the fixture schedule
   * as written the same day ("Approve both as written"), display only, with "Request a Site Quote"
   * carrying the selected layout into the enquiry form. The GST breakdown and any price comparison stay
   * out of the page.
   *
   * Stored before GST in whole rupees, like every basePrice; sellPrice() gives exactly ₹7,02,100 and
   * ₹7,61,100 including 18% GST.
   */
  "POC-PTSB-4010": {
    heading: "Choose your layout",
    layouts: [
      {
        id: "toilet-only",
        name: "Toilet-only",
        sections: [
          { label: "Men’s section", fixtures: "4 WCs, 2 urinals, 2 washbasins" },
          { label: "Ladies’ section", fixtures: "4 WCs, 2 washbasins" },
        ],
        basePrice: 595_000,
      },
      {
        id: "toilet-plus-shower",
        name: "Toilet-plus-shower",
        sections: [
          { label: "Men’s section", fixtures: "3 WCs, 2 urinals, 3 showers, 2 washbasins" },
          { label: "Ladies’ section", fixtures: "3 WCs, 3 showers, 2 washbasins" },
        ],
        basePrice: 645_000,
      },
    ],
    priceNote: "Prices are ex-works. Fixture quantities are subject to confirmation on the final layout.",
  },
};

/** The layout prices shown for `sku`, or undefined (show the normal quote-only block). */
export function quoteOnlyLayoutPrices(sku: string | undefined, purchasable: boolean): QuoteOnlyLayoutPrices | undefined {
  if (!sku || purchasable) return undefined;
  return QUOTE_ONLY_LAYOUT_PRICES[sku];
}

/** The SKUs with layout prices (for tests). */
export function skusWithQuoteOnlyLayoutPrices(): string[] {
  return Object.keys(QUOTE_ONLY_LAYOUT_PRICES);
}

/** "Base price incl. 18% GST", the owner's column heading, from the one GST rate the whole site uses. */
export const LAYOUT_PRICE_LABEL = `Base price incl. ${GST_PERCENT_LABEL} GST`;

/** The GST-inclusive base price of one layout, formatted, e.g. "₹7,02,100". */
export const layoutPriceInclGst = (layout: QuoteOnlyLayout): string => formatINR(sellPrice(layout.basePrice));

/** What the enquiry is recorded against, e.g. "Toilet-only layout". */
export const layoutEnquiryName = (layout: QuoteOnlyLayout): string => `${layout.name} layout`;

/** One layout as the client chooser shows it: display strings only, no stored figure. */
export interface QuoteOnlyLayoutView {
  id: string;
  name: string;
  sections: readonly QuoteOnlyLayoutSection[];
  /** The GST-inclusive base price, formatted, e.g. "₹7,02,100". */
  price: string;
  /** What the enquiry is recorded against, e.g. "Toilet-only layout". */
  enquiryName: string;
}

export interface QuoteOnlyLayoutChooserView {
  heading: string;
  /** "Base price incl. 18% GST". */
  priceLabel: string;
  priceNote: string;
  layouts: QuoteOnlyLayoutView[];
}

/**
 * The chooser's props, prepared on the server. QuoteOnlyLayoutChooser is a client component, and its props
 * are serialised into the page HTML, so it receives only what the page shows: the formatted
 * GST-inclusive prices, never the stored pre-GST figures.
 */
export function layoutChooserView(prices: QuoteOnlyLayoutPrices): QuoteOnlyLayoutChooserView {
  return {
    heading: prices.heading,
    priceLabel: LAYOUT_PRICE_LABEL,
    priceNote: prices.priceNote,
    layouts: prices.layouts.map((layout) => ({
      id: layout.id,
      name: layout.name,
      sections: layout.sections,
      price: layoutPriceInclGst(layout),
      enquiryName: layoutEnquiryName(layout),
    })),
  };
}
