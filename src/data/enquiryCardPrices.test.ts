import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { feedEligible, getCommerce, isPurchasable, offerProductIdFor, priceUnitSuffix } from "./productCommerce";
import { packagePriceInclGst, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS, isMerchantCard } from "./merchantLiveOffers";
import { CATEGORY_LANDING_SLUGS, categoryModels } from "./categoryLandings";
import { portableCabinRangeModels } from "./portableCabinRange";
import { workmenSizeOptions } from "./workmenSizeSelector";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import {
  ENQUIRY_CARD_PRICE_NOTE,
  STARTING_FROM,
  categoryTableEnquiryPrice,
  enquiryCardPrice,
  enquiryCardPriceFor,
  enquiryCardPriceNote,
  skusWithCardPriceOverride,
  skusWithWithheldCardPrice,
} from "./enquiryCardPrices";

/**
 * Catalogue price visibility (owner brief, 2026-12-24, decisions 1–11): every enquiry-only listing whose
 * product page shows an approved display price shows the same figure on its catalogue card, its range card,
 * the A–Z list and its category comparison table, read from the page's own price records. Several priced
 * sizes or layouts show "Starting from" the lowest, only when every one is priced. Display only: the cards
 * keep WhatsApp and Call, and nothing becomes purchasable, priced in JSON-LD or fed. The first five such
 * cards (four enquiry-only Prefab Homes, 2026-12-18, and the used As-Is container, 2026-12-22) are unchanged.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/**
 * What the product page's price box shows for an enquiry-only SKU, worked out here independently in the
 * price box's own order (ProductDetailServer.tsx: options, then package, then layouts, then indicative).
 * undefined: the page shows no figure, or leaves a size unpriced.
 */
function pageShows(id: string): { figures: number[]; several: boolean; perUnit: boolean } | undefined {
  const sku = getCommerce(id)?.sku;
  const options = quoteOnlyPriceOptions(sku, false);
  if (options) {
    if (options.options.some((o) => o.basePrice === undefined)) return undefined;
    return { figures: options.options.map((o) => sellPrice(o.basePrice!)), several: options.options.length > 1, perUnit: false };
  }
  const pkg = quoteOnlyPackagePrice(sku, false);
  if (pkg) return { figures: [sellPrice(pkg.basePrice)], several: false, perUnit: /per unit/i.test(pkg.label ?? "") };
  const layouts = quoteOnlyLayoutPrices(sku, false);
  if (layouts) return { figures: layouts.layouts.map((l) => sellPrice(l.basePrice)), several: layouts.layouts.length > 1, perUnit: false };
  const c = getCommerce(id);
  if (c?.showIndicativePrice) return { figures: [sellPrice(c.basePrice)], several: true, perUnit: false };
  return undefined;
}

/** The record text that says what the price leaves out (for the "ex-works" note). */
function exclusionText(id: string): string {
  const sku = getCommerce(id)?.sku;
  const options = quoteOnlyPriceOptions(sku, false);
  if (options) return [options.priceNote, options.quotedSeparately].join(" ");
  const pkg = quoteOnlyPackagePrice(sku, false);
  if (pkg) return [pkg.label, pkg.covers, pkg.quotedSeparately].filter(Boolean).join(" ");
  const layouts = quoteOnlyLayoutPrices(sku, false);
  if (layouts) return layouts.priceNote;
  return "";
}

/** Enquiry-only listings on main 7ebeab8f whose page shows an approved figure: each card must show it. */
const PRICED_ON_MAIN = [
  // the first five (owner 2026-12-18 and 2026-12-22)
  "POC-PSH-3012", "POC-P1BHK-4012", "POC-PCH-2x3012", "POC-PFSR-2012", "POC-SC-KRMG",
  // one package price each (quoteOnlyPackagePrices.ts)
  "POC-MO-CNTR", "POC-PMO-165", "POC-CWS", "POC-LC-120G2", "POC-TCIC-2008", "POC-DRDC-2010", "POC-PLR-2010",
  "POC-WOC-1008", "POC-PCR-3020", "POC-BKO-2010", "POC-PSL-3012", "POC-MRS-1010", "POC-PCL-4012", "POC-PMW-4012",
  "POC-TCC-1008", "POC-FAR-2010", "POC-SLN-2010", "POC-PRS-3012", "POC-PGO-4010", "POC-PFS-1010",
  // several priced sizes or layouts: "Starting from" (decision 9)
  "POC-SSC", "POC-WDH", "POC-PTSB-4010",
];

/**
 * Enquiry-only listings whose card keeps its quotation wording. Workmen Accommodation (POC-WA-G1) has its
 * own test below: quotation while a size is unpriced, "Starting from" once every size is priced.
 */
const QUOTATION_ON_MAIN = [
  "POC-CO-MSCO", "POC-SC-SECAB", "POC-CSC-GUIDE", "POC-CC-GUIDE", "POC-CIB-RCC", "POC-CCR-CUSTOM", // no figure on the page
];

const idOf = (sku: string) => products.find((p) => getCommerce(p.id)?.sku === sku)?.id;

describe("Catalogue card prices: every enquiry-only card shows the figure its product page shows", () => {
  it("covers every catalogue product: the page's own figure, or none", () => {
    for (const p of products) {
      const offerId = offerProductIdFor(p.id);
      const card = enquiryCardPriceFor(p.id);
      if (isPurchasable(offerId)) {
        // The card's fixed online price is drawn by ProductCard's first branch, unchanged.
        expect({ id: p.id, card }).toEqual({ id: p.id, card: undefined });
        continue;
      }
      const page = pageShows(p.id);
      if (!page || skusWithWithheldCardPrice().includes(getCommerce(p.id)?.sku ?? "")) {
        expect({ id: p.id, card }).toEqual({ id: p.id, card: undefined });
        continue;
      }
      const lowest = Math.min(...page.figures);
      expect({ id: p.id, amount: card?.amount, prefix: card?.prefix, inr: card?.inr }).toEqual({
        id: p.id,
        amount: formatINR(lowest),
        prefix: page.several ? STARTING_FROM : undefined,
        inr: lowest,
      });
      expect({ id: p.id, positive: lowest > 0 }).toEqual({ id: p.id, positive: true });
    }
  });

  it("prices every enquiry-only card on main whose page shows an approved figure, and keeps the rest on quotation", () => {
    for (const sku of PRICED_ON_MAIN) {
      const id = idOf(sku);
      expect({ sku, found: id !== undefined, purchasable: id ? isPurchasable(id) : undefined }).toEqual({ sku, found: true, purchasable: false });
      expect({ sku, priced: enquiryCardPrice(id!) !== undefined }).toEqual({ sku, priced: true });
    }
    for (const sku of QUOTATION_ON_MAIN) {
      const id = idOf(sku);
      expect({ sku, found: id !== undefined }).toEqual({ sku, found: true });
      expect({ sku, card: enquiryCardPrice(id!) }).toEqual({ sku, card: undefined });
    }
  });

  it("shows a package listing's one figure, as its price box does", () => {
    for (const sku of ["POC-MO-CNTR", "POC-PMO-165", "POC-PFS-1010", "POC-DRDC-2010"]) {
      const id = idOf(sku)!;
      expect({ sku, card: enquiryCardPrice(id) }).toEqual({ sku, card: packagePriceInclGst(quoteOnlyPackagePrice(sku, false)!) });
    }
  });

  it("shows 'Starting from' the lowest approved figure where every size or layout is priced (decision 9)", () => {
    // Pinned from the owner-approved figures on each product page; computed by the code, never typed there.
    expect(enquiryCardPrice(idOf("POC-SSC")!)).toBe("Starting from ₹1,99,420"); // Portable Worker Sleeping Cabin
    expect(enquiryCardPrice(idOf("POC-WDH")!)).toBe("Starting from ₹1,71,100"); // Portable Canteen Cabin for Workers
    expect(enquiryCardPrice(idOf("POC-PTSB-4010")!)).toBe("Starting from ₹7,02,100"); // Prefab Toilet & Bathroom Block
    // The lowest is worked out from the records: it is never above any option's own price.
    for (const sku of ["POC-SSC", "POC-WDH", "POC-PTSB-4010"]) {
      const id = idOf(sku)!;
      const card = enquiryCardPriceFor(id)!;
      for (const figure of pageShows(id)!.figures) expect({ sku, ok: card.inr <= figure }).toEqual({ sku, ok: true });
    }
  });

  it("keeps Workmen Accommodation on quotation while a size is unpriced, then 'Starting from ₹14,97,420' (decisions 6 and 9)", () => {
    // Decision 6: no "Starting from" while the 40 × 24 ft G+1 block has no confirmed price. Owner's FINAL
    // CONFIRMATION (2026-12-25): once its correction is live, the general card shows "Starting from
    // ₹14,97,420 / Incl. GST · ex-works", worked out from the size records like every other card.
    const options = quoteOnlyPriceOptions("POC-WA-G1", false)!;
    const unpriced = options.options.filter((o) => o.basePrice === undefined).map((o) => o.id);
    if (unpriced.length > 0) {
      expect(unpriced).toEqual(["40x24-g1"]);
      expect(enquiryCardPrice("39")).toBeUndefined();
      expect(categoryTableEnquiryPrice("39")).toBeUndefined();
      return;
    }
    const card = enquiryCardPriceFor("39");
    expect({ prefix: card?.prefix, amount: card?.amount, unit: card?.unit, note: card?.note, inr: card?.inr }).toEqual({
      prefix: STARTING_FROM,
      amount: "₹14,97,420",
      unit: "",
      note: ENQUIRY_CARD_PRICE_NOTE,
      inr: 1_497_420,
    });
    expect(Math.min(...options.options.map((o) => sellPrice(o.basePrice!)))).toBe(1_497_420);
    expect(enquiryCardPrice("39")).toBe("Starting from ₹14,97,420");
    expect(categoryTableEnquiryPrice("39")).toEqual({ text: "Starting from ₹14,97,420", note: "ex-works, on enquiry" });
    expect(isPurchasable("39")).toBe(false);
  });

  it("shows a chosen Workmen size its own approved price, never the starting price", () => {
    // Owner (2026-12-25): "When a customer selects a specific size, display that variant's actual approved
    // price rather than the starting price." The product page's size selector reads each size's own record.
    const priceOptions = quoteOnlyPriceOptions("POC-WA-G1", false)!;
    const sizes = workmenSizeOptions({ sku: "POC-WA-G1", priceOptions, galleryImages: [] })!;
    expect(sizes.length).toBeGreaterThan(0);
    for (const size of sizes) {
      const basePrice = priceOptions.options.find((o) => o.id === size.id)?.basePrice;
      expect({ id: size.id, price: size.price }).toEqual({ id: size.id, price: basePrice === undefined ? undefined : formatINR(sellPrice(basePrice)) });
    }
    expect(read("src/components/products/WorkmenSizeSelector.tsx")).not.toContain("Starting from");
  });

  it("keeps the first five cards exactly as before", () => {
    expect(enquiryCardPrice("57")).toBe("₹6,31,300");
    expect(enquiryCardPrice("58")).toBe("₹8,36,620");
    expect(enquiryCardPrice("60")).toBe("₹12,85,020");
    expect(enquiryCardPrice("59")).toBe("₹4,23,620 per unit");
    for (const id of ["57", "58", "59", "60"]) {
      expect({ id, note: enquiryCardPriceNote(id), table: categoryTableEnquiryPrice(id) }).toEqual({
        id,
        note: ENQUIRY_CARD_PRICE_NOTE,
        table: { text: enquiryCardPrice(id), note: "ex-works, on enquiry" },
      });
    }
    // Used 20 ft As-Is container: "Incl. GST" only. Its table row shows the price too since the owner's
    // site-wide brief of 2026-12-31, and does not say ex-works, because it comes from a yard.
    expect(enquiryCardPrice("29")).toBe("₹1,65,200");
    expect(enquiryCardPriceNote("29")).toBe("Incl. GST");
    expect(categoryTableEnquiryPrice("29")).toEqual({ text: "₹1,65,200", note: "on enquiry" });
    expect(skusWithCardPriceOverride()).toEqual(["POC-SC-KRMG"]);
    expect(ENQUIRY_CARD_PRICE_NOTE).toBe("Incl. GST · ex-works");
  });

  it("pins the Portable Ice Cream Parlour at its approved ₹4,27,160 incl. GST whenever it is in the catalogue (owner, 2026-12-25)", () => {
    // Owner: "Ensure the Ice Cream Parlour displays its approved price of ₹4,27,160 inclusive of GST. If the general
    // catalogue price rule lands first, the Ice Cream Parlour session must not introduce a redundant manual
    // override. Retain a regression test for its approved price." The figure comes from its own price record
    // through the general rule; until its page is on main there is nothing to show.
    const icp = products.find((p) => getCommerce(p.id)?.sku === "POC-ICP-2010");
    if (!icp) {
      expect(quoteOnlyPackagePrice("POC-ICP-2010", false)).toBeUndefined();
      return;
    }
    const card = enquiryCardPriceFor(icp.id);
    expect({ purchasable: isPurchasable(icp.id), prefix: card?.prefix, amount: card?.amount, unit: card?.unit, note: card?.note, inr: card?.inr }).toEqual({
      purchasable: false,
      prefix: undefined,
      amount: "₹4,27,160",
      unit: "",
      note: ENQUIRY_CARD_PRICE_NOTE,
      inr: 427160,
    });
  });

  it("types no price and no per-product override in the helper: every figure comes from the price records", () => {
    const code = strip(read("src/data/enquiryCardPrices.ts"));
    expect(code).not.toMatch(/₹|\b\d{4,}\b|\b\d+_\d{3}\b/);
    expect(code).not.toContain("POC-ICP-2010");
    // The only per-SKU entries: the As-Is container's note (no figure) and P1's withheld list (no figure).
    expect(skusWithCardPriceOverride()).toEqual(["POC-SC-KRMG"]);
    expect(skusWithWithheldCardPrice()).toEqual(["POC-SC-KRSH", "POC-SC-SIPCOT", "POC-SC-CHN", "POC-SC-NRSP"]);
  });

  it("says 'ex-works' only where the price record leaves transport out", () => {
    for (const p of products) {
      const card = enquiryCardPriceFor(p.id);
      if (!card || card.note !== ENQUIRY_CARD_PRICE_NOTE) continue;
      expect({ id: p.id, leavesTransportOut: /transport|freight|ex-works/i.test(exclusionText(p.id)) }).toEqual({
        id: p.id,
        leavesTransportOut: true,
      });
    }
  });

  it("puts 'per unit' after a price per room and '/ month' after a rent, never a bare figure", () => {
    for (const p of products) {
      const card = enquiryCardPriceFor(p.id);
      if (!card) continue;
      const sku = getCommerce(p.id)?.sku;
      const perUnit = /per unit/i.test(quoteOnlyPackagePrice(sku, false)?.label ?? "");
      expect({ id: p.id, unit: card.unit }).toEqual({ id: p.id, unit: perUnit ? " per unit" : priceUnitSuffix(offerProductIdFor(p.id)) });
    }
  });
});

describe("Exceptions the owner kept (decisions 3, 4 and 5)", () => {
  it("never changes a live Merchant offer's card, nor the Container Office card", () => {
    for (const p of products) {
      const sku = getCommerce(offerProductIdFor(p.id))?.sku ?? "";
      if (!isMerchantCard(p.id) && !MERCHANT_LIVE_SKUS.has(sku) && !MERCHANT_BATCH_SKUS.has(sku)) continue;
      expect({ id: p.id, card: enquiryCardPriceFor(p.id) }).toEqual({ id: p.id, card: undefined });
    }
    expect(isMerchantCard("10")).toBe(true);
    expect(enquiryCardPriceFor("10")).toBeUndefined();
  });

  it("withholds the four used containers' card prices (P1, not built here): they still sell online today", () => {
    expect(skusWithWithheldCardPrice().sort()).toEqual(["POC-SC-CHN", "POC-SC-KRSH", "POC-SC-NRSP", "POC-SC-SIPCOT"]);
    for (const sku of skusWithWithheldCardPrice()) {
      const id = idOf(sku)!;
      expect({ sku, id, purchasable: isPurchasable(id), card: enquiryCardPriceFor(id) }).toEqual({
        sku,
        id,
        purchasable: true,
        card: undefined,
      });
    }
    // The withheld check runs before any record is read, so a later enquiry-only conversion keeps the card unpriced.
    const src = strip(read("src/data/enquiryCardPrices.ts"));
    expect(src).toMatch(/CARD_PRICE_WITHHELD\.has\(sku\)\) return undefined;\s*const page = pageFigures\(sku, offerId\);/);
  });

  it("leaves the monthly rental unchanged: still sold online, its card keeps ₹16,520 / month (P2, not built here)", () => {
    expect(isPurchasable("18")).toBe(true);
    expect(priceUnitSuffix("18")).toBe(" / month");
    expect(formatINR(sellPrice(getCommerce("18")!.basePrice))).toBe("₹16,520");
    expect(enquiryCardPriceFor("18")).toBeUndefined();
  });
});

describe("Nothing becomes purchasable, offered in JSON-LD or fed", () => {
  it("keeps every priced enquiry-only listing out of the cart and the Merchant feed", async () => {
    const xml = await merchantFeedGET().text();
    const fed = new Set(feedEligible().map((c) => c.sku));
    for (const p of products) {
      if (!enquiryCardPriceFor(p.id)) continue;
      const sku = getCommerce(p.id)!.sku;
      expect({ id: p.id, purchasable: isPurchasable(p.id), fed: fed.has(sku), inXml: xml.includes(`<g:id>${sku}</g:id>`) }).toEqual({
        id: p.id,
        purchasable: false,
        fed: false,
        inXml: false,
      });
    }
  });

  it("keeps the price records display-only: the helper never touches commerce, the cart or structured data", () => {
    const src = strip(read("src/data/enquiryCardPrices.ts"));
    expect(src).not.toMatch(/addToCart|useCart|offers|schema\.org|feedEligible|priceConfirmed/);
  });
});

describe("Where the figure is shown", () => {
  it("draws the figure in the listing card's price slot and keeps the WhatsApp and Call buttons", () => {
    const card = read("src/components/products/ProductCard.tsx");
    expect(card).toContain("const enquiryPrice = purchasable ? undefined : enquiryCardPriceFor(product.id);");
    expect(card).toContain(") : enquiryPrice !== undefined ? (");
    expect(card).toContain("{`${enquiryPrice.amount}${enquiryPrice.unit}`}");
    expect(card).toContain("{enquiryPrice.note}");
    expect(card).toContain('<span className="block text-xs text-muted-foreground">{enquiryPrice.prefix}</span>');
    expect(card).toContain('<span className="text-muted-foreground text-sm font-medium">Contact us for pricing</span>');
    // The buttons still follow `purchasable` only: Buy Now / Add to Cart never appear for an enquiry price.
    const buttons = read("src/components/products/ProductCardActions.tsx");
    expect(card).toContain("<ProductCardButtons productId={product.id} productName={product.name} />");
    expect(buttons).toContain("const purchasable = isPurchasable(offerId);");
    expect(card).not.toMatch(/enquiryPrice[^\n]*addToCart|addToCart[^\n]*enquiryPrice/);
    expect(buttons).not.toMatch(/enquiryPrice|enquiryCardPrice/);
  });

  it("draws the same block on the homepage card, from the same helper", () => {
    const home = read("src/components/home/FeaturedProducts.tsx");
    expect(home).toContain("enquiryPrice: purchasable ? undefined : enquiryCardPriceFor(product.id),");
    expect(home).toContain("{`${enquiryPrice.amount}${enquiryPrice.unit}`}");
    expect(home).toContain("Contact us for pricing");
  });

  it("shows it on the range card beside 'Request a quote', leaving the range's online price null", () => {
    // Worked out on the server (the hub section) and handed to the client cards, so the price records stay
    // out of the client bundle: the client file imports only the type.
    const section = read("src/components/products/PortableCabinRangeSection.tsx");
    expect(section).toContain("const enquiry = m.price === null ? enquiryCardPriceFor(m.id) : undefined;");
    expect(section).toContain("<PortableCabinRange models={models} enquiryPrices={enquiryPrices} />");
    const range = read("src/components/products/PortableCabinRange.tsx");
    expect(range).toContain('import type { EnquiryCardPrice } from "@/data/enquiryCardPrices";');
    expect(range).not.toMatch(/import \{[^}]*enquiryCardPriceFor/);
    expect(range.match(/<Price model=\{m\} enquiry=\{enquiryPrices\[m\.id\]\} \/>/g)?.length).toBe(2); // card + comparison
    expect(range).toContain('data-price="quote"');
    for (const m of portableCabinRangeModels(products)) {
      if (!enquiryCardPriceFor(m.id)) continue;
      expect({ id: m.id, price: m.price, confirm: m.confirmConfiguration }).toEqual({ id: m.id, price: null, confirm: false });
    }
  });

  it("limits the hub's cart-and-checkout promise to the models sold online", () => {
    const section = read("src/components/products/PortableCabinRangeSection.tsx").replace(/\s+/g, " ");
    expect(section).not.toContain("the same figure you will see on its product page, in the cart and at checkout");
    expect(section).toContain("Models sold online are charged that price in the cart and at checkout");
    expect(section).toContain(
      "Final quotations for enquiry-only products depend on the selected configuration and applicable delivery charges.",
    );
  });

  it("lists it in the A–Z product list, as the card shows it", () => {
    const view = read("src/views/Products.tsx");
    expect(view).toContain("const enquiry = enquiryCardPriceFor(p.id);");
    expect(view).toContain('? `${enquiry.prefix ? `${enquiry.prefix} ` : ""}${enquiry.amount} incl. GST${enquiry.unit}`');
    expect(view).toContain(': "Contact for price";');
  });

  it("replaces the blanket 'fixed prices' sentence on the category pages, word for word (decision 7)", () => {
    const view = read("src/views/Products.tsx");
    expect(view).toContain(
      "Displayed prices include GST. Final quotations for enquiry-only products depend on the selected configuration and applicable delivery charges.",
    );
    expect(view).not.toContain("Prices shown are fixed GST-inclusive prices");
  });

  it("never says 'there is no catalogue price' in a category whose cards show one (owner, 2026-12-31)", () => {
    const view = strip(read("src/views/Products.tsx")); // the code only: a comment quotes the phrase too
    const order = ["? categoryHasFixedPrices", ": categoryHasDisplayPrices", "there is no catalogue price"].map((s) => view.indexOf(s));
    expect(order.every((at, i) => at > (order[i - 1] ?? 0))).toBe(true);
    // Today that is Prefab Building: both of its listings are enquiry-only with an approved price.
    const prefab = products.filter((p) => p.categorySlug === "prefab-building");
    expect(prefab.some((p) => isPurchasable(p.id))).toBe(false);
    expect(prefab.every((p) => enquiryCardPriceFor(p.id) !== undefined)).toBe(true);
  });
});

describe("Category comparison tables: an enquiry-only row shows the card's figure (decision 11)", () => {
  it("shows on every row the card's figure, or 'Price on request' only where the card shows none", () => {
    for (const slug of CATEGORY_LANDING_SLUGS) {
      for (const m of categoryModels(slug, products)) {
        if (m.priceLabel !== undefined) {
          expect({ slug, id: m.id, enquiry: m.enquiryPriceLabel }).toEqual({ slug, id: m.id, enquiry: undefined });
          continue;
        }
        expect({ slug, id: m.id, enquiry: m.enquiryPriceLabel, note: m.enquiryPriceNote }).toEqual({
          slug,
          id: m.id,
          enquiry: enquiryCardPrice(m.id),
          note: categoryTableEnquiryPrice(m.id)?.note,
        });
      }
    }
  });

  it("marks the figure 'ex-works, on enquiry' and says so above the table", () => {
    const view = read("src/components/products/CategoryLandingContent.tsx");
    expect(view).toContain('<span className="block text-xs font-normal text-muted-foreground">{m.enquiryPriceNote}</span>');
    expect(view).toContain(
      'A price marked "ex-works, on enquiry" is the base price shown on that product\'s page; its freight, placement and site work are quoted in writing for your site.',
    );
  });
});
