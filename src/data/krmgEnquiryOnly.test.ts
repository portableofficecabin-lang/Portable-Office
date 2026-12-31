import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { getProductSEO } from "./productSEO";
import { shownInclusionGroupsFor } from "./productInclusions";
import { bangaloreContainerRows } from "./bangaloreContainerPrices";
import { categoryTableEnquiryPrice, enquiryCardPrice, enquiryCardPriceNote } from "./enquiryCardPrices";
import {
  PACKAGE_PRICE_INCL_GST_SHORT,
  packagePriceGstBreakdown,
  packagePriceInclGst,
  packagePriceNote,
  quoteOnlyPackagePrice,
} from "./quoteOnlyPackagePrices";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill } from "./quoteOnlyAvailabilityPill";
import { showsFeaturedBadge } from "./pageOnlyFeaturedBadge";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { gstAmount, sellPrice } from "@/lib/pricing/gst";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";

/**
 * Used 20 ft Shipping Container, As-Is Grade (id 29, POC-SC-KRMG) is ENQUIRY-ONLY from 2026-12-21 (owner,
 * with the protected-flow approval). It was sold online at ₹59,000 incl. GST (basePrice 50000), which is
 * not the owner's price (2026-12-18: 1,40,000 with GST and transport extra). Until the owner confirms the
 * price and transport terms in an approved PR: no online sale, no JSON-LD offer, no Merchant feed item, and
 * a cart line saved before the change is never charged. Restoring the online sale means changing this test
 * on purpose.
 *
 * Owner brief, later on 2026-12-21: the page SHOWS the owner's price as display-only content, in the
 * enquiry-only price box (quoteOnlyPackagePrices.ts): "₹1,65,200 incl. GST", "₹1,40,000 base price +
 * ₹25,200 GST (18%)", and a note. No copy says the price comes only with the quotation any more. Call and
 * WhatsApp stay; Add to Cart, Buy Now, checkout and a structured-data price stay off.
 *
 * Owner brief, 2026-12-22: the note beside the price reads "Availability is confirmed in your written
 * quotation." (the delivery note already covers dispatch, transport and unloading), and the main image shows
 * a "Featured" and an "Available to Order" badge, styled and positioned like the Executive Cabin's. The
 * badges are display text only: still enquiry-only, no offer, and the stock flag is unchanged.
 *
 * Owner brief, later on 2026-12-22: "Show ₹1,65,200 incl. GST on its listing card in grid and list views.
 * Keep Call and WhatsApp and preserve its enquiry-only status." The card shows the price box's figure with
 * "Incl. GST" under it (enquiryCardPrices.ts); its comparison-table row shows it since the brief of 2026-12-31.
 */
const ID = "29";
const SKU = "POC-SC-KRMG";
const PATH = "/products/used-20ft-shipping-container-as-is-grade";
const QUOTED = "Confirmed in your written quotation";
/** A purchasable, Merchant-fed product (Executive Portable Cabin 20ft) for the mixed-cart checks. */
const FED_ID = "1";
const krmg = products.find((p) => p.id === ID)!;
const content = readFileSync(join(process.cwd(), "src/components/products/ShippingContainerKormangalaContent.tsx"), "utf8");
const listingText = [krmg.description, krmg.shortDescription, ...krmg.features, ...krmg.specifications.map((s) => `${s.label}: ${s.value}`)].join("\n");
/** Wording that offers the container for sale online at a shown price. */
const ONLINE_SALE =
  /buy online|bought online|sold online at|price shown|price includes|amount shown|add (?:it )?to (?:the |your )?cart|pay (?:the full price )?online|paid in full online|at checkout|checkout line/i;
/** The old online price in any form: ₹59,000 / 59000 (incl. GST) or ₹50,000 / 50000 (before GST). */
const OLD_PRICE = /59,?000|50,?000/;
/** The owner's price, as the page shows it (owner brief, 2026-12-21). */
const SHOWN = { inclGst: "₹1,65,200", base: "₹1,40,000", gst: "₹25,200" };
const SHOWN_NOTE = "Availability is confirmed in your written quotation.";
/** Copy that says the price itself is only available by quotation, which is no longer true. */
const PRICE_BY_QUOTATION =
  /\bprice(?:,|\sis|\sand)[^.]*(?:confirmed in|by|on) (?:your )?(?:written )?quotation|priced per requirement|contact us for pricing/i;

describe("Used 20 ft As-Is container (POC-SC-KRMG) is enquiry-only", () => {
  it("keeps its static commerce identity, SKU and URL", () => {
    const c = getCommerce(ID)!;
    expect(krmg.sku).toBe(SKU);
    expect(c.sku).toBe(SKU);
    expect(c.kind).toBe("product");
    expect(getProductDetailPath(krmg)).toBe(PATH);
  });

  it("cannot be bought online, priced as a sale, or sent to Merchant Center", async () => {
    const c = getCommerce(ID)!;
    expect(c.priceConfirmed).toBe(false);
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((x) => x.id === ID || x.sku === SKU)).toBe(false);
    expect(feedExclusionFor(SKU)?.category).toBe("pending-review");
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(`${PATH}<`);
  });

  it("never sells at the old ₹59,000 again by flipping one flag", () => {
    // basePrice 50000 is a record of the old online price, not the owner's price.
    const c = getCommerce(ID)!;
    expect(c.priceConfirmed === true && c.basePrice === 50000).toBe(false);
  });

  it("carries no offer, price or availability in its structured data", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: getCommerce(ID)!.h1Title ?? krmg.name,
      description: getProductSEO(ID, krmg.name).description,
      sku: SKU,
      slug: getProductDetailPath(krmg).replace(/^\/products\//, ""),
    }) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/"price"|"availability"|59000|50000/);
    // The display-only price stays out of the structured data too, in any form.
    expect(JSON.stringify(ld)).not.toMatch(/₹|165200|140000|25200|1,65,200|1,40,000/);
  });

  it("a cart line saved before the change is never charged, and the rest of the order stays payable once it is removed", () => {
    // Cart, Checkout and the Razorpay order route all price through computeTotals.
    const alone = computeTotals({ items: [{ productId: ID, quantity: 1 }], pincode: "560001" });
    expect(alone.lines).toEqual([]);
    expect(alone.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(alone.payable).toBe(false);
    // Beside a purchasable product the order is refused, not silently charged without it.
    const mixed = computeTotals({ items: [{ productId: FED_ID, quantity: 1 }, { productId: ID, quantity: 1 }], pincode: "560001" });
    expect(mixed.lines.map((l) => l.productId)).toEqual([FED_ID]);
    expect(mixed.skipped.map((s) => s.productId)).toEqual([ID]);
    expect(mixed.payable).toBe(false);
    // After the buyer removes it, the remaining product is payable at exactly its own price.
    const rest = computeTotals({ items: [{ productId: FED_ID, quantity: 1 }], pincode: "560001" });
    expect(rest.payable).toBe(true);
    expect(rest.lines.map((l) => l.productId)).toEqual([FED_ID]);
    expect(rest.amountPaise).toBe(mixed.amountPaise);
  });

  it("the Razorpay order route refuses such a line before it writes an order or calls the gateway", () => {
    const route = readFileSync(join(process.cwd(), "app/api/razorpay/order/route.ts"), "utf8");
    const refuse = route.indexOf("if (totals.skipped.length > 0)");
    expect(refuse).toBeGreaterThan(0);
    expect(route.slice(refuse, refuse + 400)).toMatch(/status: 400/);
    expect(refuse).toBeLessThan(route.indexOf(".insert("));
    expect(refuse).toBeLessThan(route.indexOf("fetch(RAZORPAY_ORDERS_URL"));
  });

  it("shows the owner's price as display-only content: ₹1,65,200 incl. GST, ₹1,40,000 + ₹25,200 GST (18%)", () => {
    const shown = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;
    expect(shown).toBeDefined();
    expect(shown.basePrice).toBe(140_000);
    expect(sellPrice(shown.basePrice)).toBe(165_200);
    expect(gstAmount(shown.basePrice)).toBe(25_200);
    // The three lines of the price box, exactly as the owner wrote them.
    expect(`${packagePriceInclGst(shown)} ${PACKAGE_PRICE_INCL_GST_SHORT}`).toBe(`${SHOWN.inclGst} incl. GST`);
    expect(shown.gstBreakdown).toBe(true);
    expect(packagePriceGstBreakdown(shown)).toBe(`${SHOWN.base} base price + ${SHOWN.gst} GST (18%)`);
    expect(packagePriceNote(shown)).toBe(SHOWN_NOTE);
    expect(shown.label).toBeUndefined();
    // Display only: were the SKU ever sold online, the box would give way to that one fixed price.
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
  });

  it("repeats that price word for word in its Price row, and nowhere else in the listing names another ₹ amount", () => {
    const shown = quoteOnlyPackagePrice(SKU, false)!;
    expect(krmg.specifications.find((s) => s.label === "Price")?.value).toBe(
      `${packagePriceInclGst(shown)} ${PACKAGE_PRICE_INCL_GST_SHORT}: ${packagePriceGstBreakdown(shown)}`,
    );
    const amounts = listingText.match(/₹[\d,]+/g) ?? [];
    expect(new Set(amounts)).toEqual(new Set([SHOWN.inclGst, SHOWN.base, SHOWN.gst]));
    expect(listingText).not.toMatch(OLD_PRICE);
    expect(content).not.toMatch(/₹|59,?000|50,?000/);
  });

  it("no longer says the price comes only with the quotation; availability, dispatch, transport and unloading still do", () => {
    expect(krmg.specifications.find((s) => s.label === "Dispatch Time")?.value).toBe(QUOTED);
    expect(krmg.features).toContain("Enquiry only, not sold online: availability is confirmed in your written quotation");
    expect(krmg.description).toContain("It is not sold online");
    expect(content).toContain("availability, the dispatch date, transport to your site");
    expect(listingText).not.toMatch(PRICE_BY_QUOTATION);
    expect(content).not.toMatch(PRICE_BY_QUOTATION);
    expect(getProductSEO(ID, krmg.name).description).not.toMatch(PRICE_BY_QUOTATION);
    expect(String(buildProductPageMetadata(krmg, PATH).description)).not.toMatch(PRICE_BY_QUOTATION);
  });

  it("says each thing once: the price box confirms availability, the delivery note dispatch, transport and unloading", () => {
    const box = packagePriceNote(quoteOnlyPackagePrice(SKU, false)!);
    const delivery = quoteOnlyDeliveryNote(SKU, false)!;
    expect(delivery).toBe("Dispatch date, transport and unloading are confirmed in your written quotation.");
    expect(box).not.toMatch(/dispatch|transport|unloading/i);
    expect(delivery).not.toMatch(/availability/i);
  });

  it("shows the Featured and Available to Order badges over its main image, as display text only", () => {
    // ProductGallery.tsx draws both top-left badges: "Featured" when `featured`, and
    // AVAILABILITY_PILL_LABEL when `inStock && availabilityPill`, the same as on the Executive Cabin.
    expect(showsFeaturedBadge(SKU, krmg.featured)).toBe(true);
    expect(krmg.inStock && showsAvailabilityPill(SKU, isPurchasable(ID))).toBe(true);
    expect(AVAILABILITY_PILL_LABEL).toBe("Available to Order");
    const executive = products.find((p) => p.id === FED_ID)!;
    expect(showsFeaturedBadge(getCommerce(FED_ID)!.sku, executive.featured)).toBe(true);
    expect(executive.inStock && showsAvailabilityPill(getCommerce(FED_ID)!.sku, isPurchasable(FED_ID))).toBe(true);
    // Its own featured flag stays off, so the homepage Featured section and its listing card are unchanged,
    // and the stock flags are exactly as before (no new "in stock" claim).
    expect(krmg.featured).toBe(false);
    expect(krmg.inStock).toBe(true);
    expect(getCommerce(ID)!.inStock).toBe(true);
    expect(isPurchasable(ID)).toBe(false);
  });

  it("keeps the Call and WhatsApp enquiry buttons and no Buy Now", () => {
    expect(content).toContain("tel:${primaryPhone.e164}");
    expect(content).toContain("COMPANY.whatsapp.url");
    // BuyNowCTA renders nothing for a SKU that is not purchasable (checked above).
    expect(content).toContain('<BuyNowCTA productId="29" />');
  });

  it("if the online sale is ever restored, it charges the price the page shows, never another", () => {
    const c = getCommerce(ID)!;
    const shown = quoteOnlyPackagePrice(SKU, false)!;
    expect(c.priceConfirmed === true && c.basePrice !== shown.basePrice).toBe(false);
  });

  it("shows ₹1,65,200 incl. GST on its listing card, the figure of its price box, and in its table row", () => {
    // ProductCard.tsx draws the card in both the grid and the list view of the products pages; for a SKU that
    // is not purchasable it keeps WhatsApp and Call and shows no Buy Now or Add to Cart (enquiryCardPrices.test.ts).
    expect(enquiryCardPrice(ID)).toBe(SHOWN.inclGst);
    expect(enquiryCardPrice(ID)).toBe(packagePriceInclGst(quoteOnlyPackagePrice(SKU, false)!));
    expect(enquiryCardPriceNote(ID)).toBe("Incl. GST");
    expect(isPurchasable(ID)).toBe(false);
    // Its row in the category comparison table was outside that brief; the owner's site-wide brief of 2026-12-31
    // shows the approved price there too. "on enquiry", not "ex-works": the container comes from a yard.
    expect(categoryTableEnquiryPrice(ID)).toEqual({ text: SHOWN.inclGst, note: "on enquiry" });
  });

  it("offers no online sale in the listing, the page copy, the meta description or a What's-included section", () => {
    expect(listingText).not.toMatch(ONLINE_SALE);
    expect(content).not.toMatch(ONLINE_SALE);
    expect(content).toContain("It is not sold online");
    const seo = getProductSEO(ID, krmg.name);
    expect(seo.description).not.toMatch(ONLINE_SALE);
    expect(seo.description.length).toBeLessThanOrEqual(160);
    const meta = buildProductPageMetadata(krmg, PATH);
    expect(String(meta.description)).not.toMatch(ONLINE_SALE);
    expect(String(meta.description)).not.toMatch(/₹/);
    expect(String(meta.description)).not.toMatch(OLD_PRICE);
    expect(shownInclusionGroupsFor(ID)).toBeNull();
  });

  it("drops out of the Bangalore price table instead of showing a stale price", () => {
    const items = bangaloreContainerRows().flatMap((r) => r.items);
    expect(items.some((i) => i.id === ID)).toBe(false);
    expect(items.some((i) => /59,000/.test(i.price))).toBe(false);
  });
});
