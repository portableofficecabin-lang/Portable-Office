/**
 * WHAT A FIXED PRICE BUYS, shown next to the price (ProductDetailServer's price box) and in the
 * product's own "price" section, from this one list so the two can never disagree.
 *
 * Only for a purchasable SKU whose configuration is recorded. The facts are the catalogue's own:
 * the size is the commerce `size` (productCommerce.ts) and every fitting restates a spec row of the
 * product record (products.ts); src/data/pricedBuilds.test.ts checks both. No ₹ figure appears here:
 * the price box shows the one price, and a second figure beside it is what Merchant Center flags.
 *
 * POC-PC-MSPC — MS Portable Cabin, the one Google Shopping offer for the Steel / MS cabin (owner,
 * 2026-12-04: "Steel Portable Cabin and MS Portable Cabin are the same product at ₹5,19,200"). The
 * build is the owner-supplied Steel Portable Cabin record of 2026-09-04 (commit 7bc756a8), which #412
 * copied onto the MS record word for word. That record's price paragraph is the source of the
 * counts: "one door, two windows and the full electrical fit-out of the 20 × 10 ft build". Where the
 * record gives a range (sheet 1.5–2 mm, insulation 30–50 mm, 6–10 electrical points) the range is
 * shown as it stands; no single value is picked for it.
 */
export interface PricedBuild {
  /** The configuration the fixed price is for. Must equal the commerce `size`. */
  size: string;
  /** What is built in at that price, in the order a buyer checks a cabin. */
  included: readonly string[];
  /** Named extras that are NOT in the price, so nobody assumes they are. */
  notIncluded: string;
}

export const PRICED_BUILDS: Readonly<Record<string, PricedBuild>> = {
  "POC-PC-MSPC": {
    size: "20 ft × 10 ft × 8.5 ft (200 sq ft)",
    included: [
      "Welded MS frame with galvanised C and Z purlins",
      "Insulated walls: 1.5–2 mm MS sheet outside, 30–50 mm glass wool or rock wool, interior finish sheet",
      "Sloping insulated MS roof with EPDM waterproofing",
      "Floor: 18 mm cement board with 2 mm vinyl finish",
      "1 MS flush door, 3 × 7 ft, with lock, handle and stopper",
      "2 aluminium sliding windows, 3 × 4 ft, with tinted glass",
      "6–10 electrical points: concealed wiring, MCB board, LED lights and modular switches",
      "Epoxy zinc phosphate primer and PU topcoat, in your choice of colour",
    ],
    notIncluded:
      "furniture, AC units or AC provision, a false ceiling, partitions, an attached toilet or pantry. These, and other sizes or layouts, are made to order and quoted separately.",
  },
};

/** The recorded priced build for a SKU, if there is one. */
export function pricedBuildFor(sku: string | undefined): PricedBuild | undefined {
  return sku && Object.hasOwn(PRICED_BUILDS, sku) ? PRICED_BUILDS[sku] : undefined;
}
