/**
 * OWNER-SET PRICE OPTIONS FOR A QUOTE-ONLY PRODUCT.
 *
 * A quote-only product page normally shows "Contact us for pricing" where a purchasable product shows
 * its price (ProductDetailServer.tsx). For a SKU listed here, that block instead shows the owner's
 * comparison table: one row per option the owner lists (configuration, gross area per floor, total
 * gross floor area, GST-inclusive base building price), the owner's note directly below the table, and
 * what the base package includes, stated once. Each priced option's own section further down the page
 * shows its price again, with the note directly below it, and the button that asks for a site quote. An
 * option the owner lists without a price shows "Request a Site Quote" in the price column instead,
 * linking to its own section, which holds that button.
 *
 * DISPLAY ONLY. Nothing here makes the product purchasable: no Add to Cart, no cart or checkout line,
 * no JSON-LD offer and no Merchant feed item. Those still follow the commerce record
 * (productCommerce.ts: priceConfirmed false), which this file does not touch. Keyed by SKU, the stable
 * commerce identity, and applied ONLY while the SKU is not purchasable, so a purchasable SKU always
 * shows its one fixed price.
 *
 * Prices are ex-GST rupees, like ProductCommerce.basePrice; the page shows sellPrice(basePrice), the
 * same GST arithmetic as every other price on the site.
 */
export interface QuoteOnlyPriceOption {
  /** Stable key, e.g. "60x24-g1" (the same key as WORKMEN_BLOCK_SIZES in workmenAccommodationSizes.ts). */
  id: string;
  /** Outside length and width, in feet. */
  lengthFt: number;
  widthFt: number;
  /** Floors including the ground floor (G+1 = 2). */
  floors: number;
  /** The floor configuration as the page words it, e.g. "G+1". */
  floorsLabel: string;
  /**
   * Base building price before GST, in rupees. Left out for an option the owner lists without a price:
   * its row shows "Request a Site Quote" in the price column and its section shows no price.
   */
  basePrice?: number;
  /** The id of the option's own section on the product page; its table row links there. */
  sectionId?: string;
  /**
   * How many people the option sleeps, as the owner words it, e.g. "6 people". Shown only in the
   * single-storey table (every option has `floors: 1`), in a "Sleeps" column.
   */
  sleeps?: string;
  /** The owner's suggested layout for the option. Shown only in the single-storey table, last column. */
  layout?: string;
  /**
   * The furnishings the option's price includes, as the owner lists them, e.g. "3 two-tier steel bunk
   * beds". Shown only in the single-storey table, in a "Furnishings included" column, and as a list in
   * the size selector's selected-size panel.
   */
  furnishings?: readonly string[];
}

export interface QuoteOnlyPriceOptions {
  options: readonly QuoteOnlyPriceOption[];
  /** Shown directly below the comparison table, and directly below each price in its own section. */
  priceNote: string;
  /** What the base building price includes (stated once, below the table). */
  includes: string;
  /** The items `includes` introduces, listed below it (QuoteOnlyBasePackage.tsx). */
  includedItems?: readonly string[];
  /** What is quoted item by item, outside the base price. */
  quotedSeparately: string;
  /** How the table's floor areas are measured. */
  areaNote?: string;
  /**
   * The words before each option's `layout` in the single-storey table; "Suggested layout" when left out
   * (Portable Worker Sleeping Cabin). The Portable Canteen Cabin for Workers's copy calls its column "Layout": its
   * layouts are the fittings the base price includes, not a suggestion.
   */
  layoutLabel?: string;
  /**
   * The price column's heading in the single-storey table and the label over the selected size's price in
   * the size selector; "Base price including GST" when left out (Workmen Accommodation). The Prefab Workmen
   * Dining Hall's copy heads its column "Base price incl. 18% GST"; the Portable Worker Sleeping Cabin's
   * prices a furnished cabin, not a base building: "Price incl. 18% GST".
   */
  priceLabel?: string;
  /** The size selector's heading over its cards; "Choose a size" when left out. */
  sizeLegend?: string;
}

const QUOTE_ONLY_PRICE_OPTIONS: Readonly<Record<string, QuoteOnlyPriceOptions>> = {
  /*
   * Workmen Accommodation (id 39). Owner, 2026-12-13 (60 and 80 ft) and 2026-12-14 (three sizes on one
   * page): show each size's approved GST-inclusive base building price, followed immediately by the
   * owner's note; state once what the base package includes; beds, lockers, kitchen equipment and
   * separate toilet blocks are quoted separately; "Request a Site Quote" for each size. "Keep all three
   * G+1 options enquiry-only. Show prices in the visible page content only. Leave Add to Cart, checkout,
   * payments, structured Offer data and the Merchant feed unchanged."
   *
   * Prices: the owner's approved GST-inclusive base building prices, 60 x 24 ft G+1 ₹22,16,040,
   * 80 x 24 ft G+1 ₹29,54,720 and 100 x 24 ft G+1 ₹38,14,820, stored ex-GST like every basePrice. The
   * first two are whole rupees ex-GST (₹18,78,000 and ₹25,04,000); ₹38,14,820 is not a whole-rupee
   * multiple of 1.18, so the 100 ft base is ₹32,32,898, the only whole-rupee base that sellPrice()
   * rounds to exactly ₹38,14,820 (quoteOnlyPriceOptions.test.ts checks every displayed figure). Freight
   * for G+1 units is unconfirmed (owner, 2026-12-10), which is why freight, crane unloading and stacking
   * are quoted by site. Each row links to its size section (WorkmenAccommodationContent.tsx), which
   * holds that size's "Request a Site Quote" button.
   *
   * Owner's 40 × 24 ft copy, 2026-12-15: the 40 × 24 ft G+1 sleeping block is the first row, "before the
   * 60 × 24 ft option", with no price: "Show Request a Site Quote in the price column for this size."
   *
   * Owner's follow-up to the size selector, 2026-12-15 (relayed by the 40 × 24 ft session): "The listed
   * base prices for the 60 × 24 ft, 80 × 24 ft and 100 × 24 ft blocks include the following.", followed
   * by the same eight items as before (steel frame, insulated panels, roof, doors, windows, fans, lights
   * and wiring), now as a list; the prices are unchanged.
   *
   * Owner's 90 × 24 ft copy, 2026-12-16: the 90 × 24 ft G+1 block for length-constrained sites, between
   * the 80 and 100 × 24 ft rows. "Display ₹33,02,820 incl. 18% GST as a single price alongside Request a
   * Site Quote": stored ex-GST as ₹27,99,000 (whole rupees; sellPrice() gives exactly ₹33,02,820). The
   * GST breakdown stays out of the page. The includes sentence names the 90 × 24 ft block with the other
   * priced sizes; the list and the other prices are unchanged.
   *
   * Owner's 120 × 24 ft copy, 2026-12-16: the 120 × 24 ft G+1 block for long, narrow sites, the last row
   * after the 100 × 24 ft one. The owner approved (2026-12-16) showing ₹44,82,820 incl. 18% GST as a
   * single display price alongside "Request a Site Quote": stored ex-GST as ₹37,99,000 (whole rupees;
   * sellPrice() gives exactly ₹44,82,820). The GST breakdown stays out of the page. The includes
   * sentence names the 120 × 24 ft block with the other priced sizes; the list and the other prices are
   * unchanged.
   *
   * Owner, 2026-12-25: the 40 × 24 ft G+1 block now shows ₹14,97,420 incl. 18% GST, in the same format as
   * the other sizes, with "Request a Site Quote" kept: stored ex-GST as ₹12,69,000 (whole rupees;
   * sellPrice() gives exactly ₹14,97,420). The owner confirmed the same day that the price covers the
   * same eight items and gave the includes sentence, now naming all six sizes; the list is unchanged.
   */
  "POC-WA-G1": {
    options: [
      { id: "40x24-g1", lengthFt: 40, widthFt: 24, floors: 2, floorsLabel: "G+1", basePrice: 1_269_000, sectionId: "workmen-accommodation-40x24-g1" },
      { id: "60x24-g1", lengthFt: 60, widthFt: 24, floors: 2, floorsLabel: "G+1", basePrice: 1_878_000, sectionId: "workmen-accommodation-60x24-g1" },
      { id: "80x24-g1", lengthFt: 80, widthFt: 24, floors: 2, floorsLabel: "G+1", basePrice: 2_504_000, sectionId: "workmen-accommodation-80x24-g1" },
      { id: "90x24-g1", lengthFt: 90, widthFt: 24, floors: 2, floorsLabel: "G+1", basePrice: 2_799_000, sectionId: "workmen-accommodation-90x24-g1" },
      { id: "100x24-g1", lengthFt: 100, widthFt: 24, floors: 2, floorsLabel: "G+1", basePrice: 3_232_898, sectionId: "workmen-accommodation-100x24-g1" },
      { id: "120x24-g1", lengthFt: 120, widthFt: 24, floors: 2, floorsLabel: "G+1", basePrice: 3_799_000, sectionId: "workmen-accommodation-120x24-g1" },
    ],
    priceNote:
      "Base building price including GST. Freight, crane unloading and on-site stacking are extra and quoted separately based on the delivery PIN code and site access.",
    includes:
      "The listed base prices for the 40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft and 120 × 24 ft blocks include the following:",
    includedItems: ["Steel frame", "Insulated panels", "Roof", "Doors", "Windows", "Fans", "Lights", "Wiring"],
    quotedSeparately: "Beds, lockers, kitchen equipment and separate toilet blocks are quoted separately.",
    areaNote: "Floor areas are gross, measured on the outside footprint. Usable room area depends on the final layout.",
  },
  /*
   * Portable Worker Sleeping Cabin (id 49). Owner's page copy, 2026-12-15: a size table (size, floor area,
   * sleeps with optional bunks, base price including GST, suggested layout) and a "Request a Site Quote"
   * button; the owner approved showing both prices the same day ("Show both prices"), display only, with
   * the footnote "Ex-works base price including GST. Bunks and lockers are quoted separately." in place
   * of the draft's "subject to approval". What the price covers and leaves out is the owner's wording too.
   * Single-storey (floors 1), so QuoteOnlyPriceOptionsTable shows the owner's columns, not the G+1 ones.
   *
   * Prices then: ₹1,69,920 and ₹2,54,880 including GST for the cabin alone (live from #478).
   *
   * Owner's page copy, 2026-12-17 ("Portable Worker Sleeping Cabin"): both sizes are now FURNISHED
   * packages, "Sizes and furnished prices" (size, floor area, sleeps, furnishings included, price incl.
   * 18% GST), with "Request a Site Quote" and the note "Prices cover the furnished cabin. Transport and
   * placement are quoted separately for your site." The owner approved one furnished price per size the
   * same day (AskUserQuestion "Approve both"), replacing the cabin-only figures, including the 30 × 10 ft
   * reduction: 20 × 10 ft ₹1,99,420 (6 people) and 30 × 10 ft ₹2,53,700 (8 people), stored ex-GST as
   * ₹1,69,000 and ₹2,15,000 (whole rupees; sellPrice() gives exactly the owner's figures). The two sizes
   * are the options of the page's size selector (standaloneSleepingCabinSizes.ts), which shows the
   * selected size's furnishings and price with the note directly below it; the same table is the
   * "Compare sizes" block under it. `includes` is the owner's introduction and `quotedSeparately` the
   * owner's "Delivery and site setup" sentence, word for word. Display only, enquiry-only.
   */
  "POC-SSC": {
    options: [
      {
        id: "20x10",
        lengthFt: 20,
        widthFt: 10,
        floors: 1,
        floorsLabel: "",
        basePrice: 169_000,
        sleeps: "6 people",
        furnishings: ["3 two-tier steel bunk beds", "6 mattresses", "6 steel lockers", "1 wall-mounted folding table", "1 hook per berth"],
      },
      {
        id: "30x10",
        lengthFt: 30,
        widthFt: 10,
        floors: 1,
        floorsLabel: "",
        basePrice: 215_000,
        sleeps: "8 people",
        furnishings: ["4 two-tier steel bunk beds", "8 mattresses", "8 steel lockers", "1 folding table with 2 stools", "1 hook per berth"],
      },
    ],
    priceNote: "Prices cover the furnished cabin. Transport and placement are quoted separately for your site.",
    includes: "Both sizes include steel bunk beds, mattresses, individual lockers, and basic electrical fittings.",
    quotedSeparately: "Where the site needs toilets or cooking facilities, those can be arranged separately.",
    priceLabel: "Price incl. 18% GST",
  },
  /*
   * Portable Canteen Cabin for Workers (id 52). Owner's page copy, 2026-12-17: a "Choose your size" table (size,
   * floor area, base price incl. 18% GST, layout) with "Request a Site Quote", and the footnote "Base
   * prices are ex-works. Transport, unloading and placement, and site water and drain connections are
   * quoted separately." The owner set both prices in that copy: display only, enquiry-only. The two sizes
   * are the options of the page's size selector (workmenDiningHall.ts), which shows the selected size's
   * price with the footnote directly below it; the same table is the "Compare sizes" block under it.
   * `includes` is the owner's FAQ answer and `quotedSeparately` the owner's "Serving and site setup"
   * sentence, word for word. The owner's table is headed "Choose your size" (sizeLegend, over the selector's
   * cards), its price column "Base price incl. 18% GST" (priceLabel) and its last column "Layout" (layoutLabel).
   *
   * Prices: ₹1,71,100 and ₹3,88,220 including GST, stored ex-GST (₹1,45,000 and ₹3,29,000, whole rupees;
   * sellPrice() gives exactly the owner's figures). Single-storey (floors 1).
   */
  "POC-WDH": {
    options: [
      { id: "20x10", lengthFt: 20, widthFt: 10, floors: 1, floorsLabel: "", basePrice: 145_000, layout: "Two bench tables, a serving counter at one end, and one handwash point near the entrance." },
      { id: "40x12", lengthFt: 40, widthFt: 12, floors: 1, floorsLabel: "", basePrice: 329_000, layout: "Four bench tables with a central aisle, a longer serving counter with a hatch, and two handwash points." },
    ],
    priceNote: "Base prices are ex-works. Transport, unloading and placement, and site water and drain connections are quoted separately.",
    includes: "Both sizes include fixed bench seating, a serving counter, handwash fittings, and the listed electrical fittings.",
    quotedSeparately: "Your site team or caterer arranges cooking equipment separately.",
    layoutLabel: "Layout",
    priceLabel: "Base price incl. 18% GST",
    sizeLegend: "Choose your size",
  },
};

/** The price options shown for `sku`, or undefined (show the normal quote-only block). */
export function quoteOnlyPriceOptions(sku: string | undefined, purchasable: boolean): QuoteOnlyPriceOptions | undefined {
  if (!sku || purchasable) return undefined;
  return QUOTE_ONLY_PRICE_OPTIONS[sku];
}

/** One option by its stable key, or undefined. */
export function quoteOnlyPriceOption(
  priceOptions: QuoteOnlyPriceOptions | undefined,
  id: string,
): QuoteOnlyPriceOption | undefined {
  return priceOptions?.options.find((option) => option.id === id);
}

/** The SKUs with price options (for tests). */
export function skusWithQuoteOnlyPriceOptions(): string[] {
  return Object.keys(QUOTE_ONLY_PRICE_OPTIONS);
}

/** "60 × 24 ft G+1"; "20 × 10 ft" for an option with no floors label (a single-storey cabin). */
export const optionLabel = (option: QuoteOnlyPriceOption): string =>
  `${option.lengthFt} × ${option.widthFt} ft${option.floorsLabel ? ` ${option.floorsLabel}` : ""}`;

/** TRUE when every option is one storey: the table then shows size, floor area, sleeps and layout columns. */
export const isSingleStorey = (priceOptions: QuoteOnlyPriceOptions): boolean =>
  priceOptions.options.every((option) => option.floors === 1);

/** Gross area of one floor (the outside footprint), in sq ft. */
export const optionAreaPerFloorSqFt = (option: QuoteOnlyPriceOption): number => option.lengthFt * option.widthFt;

/** Gross floor area of all floors together, in sq ft. */
export const optionGrossAreaSqFt = (option: QuoteOnlyPriceOption): number =>
  optionAreaPerFloorSqFt(option) * option.floors;
