import { describe, it, expect } from "vitest";

import { HELD_PRODUCT_PAGE_META, heldProductPageMetaFor } from "./heldProductPageMeta";
import { PRODUCT_PAGE_TITLES } from "./productPageTitles";
import { PRODUCT_COMMERCE, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { products, getProductDetailPath } from "./products";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { CITY_PAGES } from "./cityPages";

/**
 * Website <title> and meta description for product pages held OUT of the Merchant feed
 * (owner brief 2026-12-04). See heldProductPageMeta.ts for the rules.
 */

const bySku = new Map(PRODUCT_COMMERCE.map((c) => [c.sku, c]));
const titleOf = (meta: ReturnType<typeof buildProductPageMetadata>): string =>
  meta.title && typeof meta.title === "object" && "absolute" in meta.title ? String(meta.title.absolute) : String(meta.title ?? "");
const metaFor = (sku: string) => {
  const commerce = bySku.get(sku)!;
  const product = products.find((p) => p.id === commerce.id)!;
  return { commerce, product, meta: buildProductPageMetadata(product, getProductDetailPath(product)) };
};
const entries = Object.entries(HELD_PRODUCT_PAGE_META);

describe("held-out product pages: website title and meta description", () => {
  it("lists only SKUs that the feed policy currently holds back, each purchasable unless enquiry-only, and never KRMG (Merchant PR #408), CSPO (Merchant draft, 2026-12-08) or WA-G1 (PR #431)", () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const [sku] of entries) {
      expect({ sku, commerce: bySku.has(sku) }).toEqual({ sku, commerce: true });
      expect({ sku, held: !!feedExclusionFor(sku) }).toEqual({ sku, held: true });
      // An enquiry-only SKU (priceConfirmed: false, e.g. the MS Container Office Cabin in #426) keeps its title;
      // the last test checks that its description then carries no price. Every other held SKU must be purchasable.
      const commerce = bySku.get(sku)!;
      if (commerce.priceConfirmed !== false) {
        expect({ sku, purchasable: isPurchasable(commerce.id) }).toEqual({ sku, purchasable: true });
      }
    }
    expect(HELD_PRODUCT_PAGE_META["POC-SC-KRMG"]).toBeUndefined();
    expect(HELD_PRODUCT_PAGE_META["POC-SOC-CSPO"]).toBeUndefined();
    expect(HELD_PRODUCT_PAGE_META["POC-WA-G1"]).toBeUndefined();
  });

  it("a held SKU's entry is used, and a SKU that is not held never gets one", () => {
    for (const [sku] of entries) expect(heldProductPageMetaFor(sku)).toBe(HELD_PRODUCT_PAGE_META[sku]);
    for (const c of PRODUCT_COMMERCE) {
      if (!feedExclusionFor(c.sku)) expect({ sku: c.sku, meta: heldProductPageMetaFor(c.sku) }).toEqual({ sku: c.sku, meta: undefined });
    }
    expect(heldProductPageMetaFor(undefined)).toBeUndefined();
  });

  it("titles are ≤ 60 characters, have no brand suffix, differ from the feed title and are unique site-wide", () => {
    const fedTitles = Object.values(PRODUCT_PAGE_TITLES).map((t) => t.toLowerCase());
    const seen = new Set<string>();
    for (const [sku, entry] of entries) {
      if (!entry.title) continue;
      const title = entry.title;
      expect({ sku, fits: [...title].length <= 60 }).toEqual({ sku, fits: true });
      expect({ sku, suffix: /\|\s*Portable Office Cabin/i.test(title) }).toEqual({ sku, suffix: false });
      expect({ sku, sameAsFeed: title === bySku.get(sku)!.feedTitle }).toEqual({ sku, sameAsFeed: false });
      expect({ sku, clashesWithFedTitle: fedTitles.includes(title.toLowerCase()) }).toEqual({ sku, clashesWithFedTitle: false });
      expect({ sku, duplicate: seen.has(title.toLowerCase()) }).toEqual({ sku, duplicate: false });
      seen.add(title.toLowerCase());
      expect(title).toBe(title.trim());
    }
  });

  it("an SKU with a website title in productPageTitles.ts keeps it (no second title here)", () => {
    for (const [sku, entry] of entries) {
      if (PRODUCT_PAGE_TITLES[sku]) expect({ sku, title: entry.title }).toEqual({ sku, title: undefined });
    }
  });

  it("no title or lead repeats an unverified claim, a size range, a worker range or a ₹ figure", () => {
    const unverified =
      /\bISO\b|\bBIS\b|certified|\bIS[ -]?800\b|\bIS[ -]grade\b|\bNBC\b|warrant|stackable|360|\d+\s*[-–]\s*\d+\+?\s*(workers|ft)|\b50\s*[-–]\s*500\b|G\+1 and G\+2|10\s*ft to 40\s*ft|20\s*ft\s*\/\s*40\s*ft|custom sizes|₹|\bRs\b|starting/i;
    for (const [sku, entry] of entries) {
      for (const text of [entry.title ?? "", entry.descriptionLead]) {
        expect({ sku, text, unverified: unverified.test(text) }).toEqual({ sku, text, unverified: false });
      }
      expect({ sku, endsWithStop: entry.descriptionLead.endsWith(".") }).toEqual({ sku, endsWithStop: true });
    }
  });

  it("states no size or fitting for the SKUs whose size and inclusions no quotation confirms (owner review 2026-12-04)", () => {
    const sizeOrFitting = /\d+\s*(ft|feet|')|\bAC\b|air[- ]condition|furnish|furniture/i;
    // POC-VIP-40 and POC-CO-MSCO left this list on 2026-12-10 (fed again); their page titles are in
    // productPageTitles.ts. Nothing is held for an unconfirmed size today; the rule stays for the next one.
    for (const sku of ["POC-VIP-40", "POC-CO-MSCO"]) expect(HELD_PRODUCT_PAGE_META[sku]).toBeUndefined();
    for (const [sku, entry] of entries) {
      if (!/^POC-SC-/.test(sku)) {
        for (const text of [entry.title ?? "", entry.descriptionLead]) {
          expect({ sku, text, sizeOrFitting: sizeOrFitting.test(text) }).toEqual({ sku, text, sizeOrFitting: false });
        }
      }
    }
  });

  it("no lead names a place that has its own page for the same product (no keyword cannibalisation)", () => {
    const ownedElsewhere = /\bHosur\b|\bHoskote\b|\bRajajinagar\b|\bYeshwanthpur\b|\bKoramangala\b/i;
    for (const [sku, entry] of entries) {
      expect({ sku, owned: ownedElsewhere.test(`${entry.title ?? ""} ${entry.descriptionLead}`) }).toEqual({ sku, owned: false });
    }
  });

  it("no shipping-container title or lead names a place that has its own shipping-container city page", () => {
    // "Mettur, Salem" → "Mettur"; "Hubballi–Dharwad" → both; "Vijayanagar, Bengaluru" → "Vijayanagar".
    const places = CITY_PAGES.filter((p) => /^shipping-containers?-/.test(p.slug)).flatMap((p) =>
      p.city.split(",")[0].split("–").map((s) => s.trim()),
    );
    expect(places.length).toBeGreaterThan(0);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    for (const [sku, entry] of entries) {
      const { product } = metaFor(sku);
      if (product.categorySlug !== "cargo-storage-shipping-containers") continue;
      const text = `${entry.title ?? ""} ${entry.descriptionLead}`;
      const named = places.filter((place) => new RegExp(`\\b${escape(place)}\\b`, "i").test(text));
      expect({ sku, named }).toEqual({ sku, named: [] });
    }
  });

  it("the page uses the title (og:title follows) and a ≤ 160-character description ending in the record's own price and delivery window", () => {
    for (const [sku, entry] of entries) {
      const { commerce, meta } = metaFor(sku);
      const expectedTitle = PRODUCT_PAGE_TITLES[sku] ?? entry.title;
      expect({ sku, title: titleOf(meta) }).toEqual({ sku, title: expectedTitle });
      expect({ sku, og: (meta.openGraph as { title?: string } | undefined)?.title }).toEqual({ sku, og: expectedTitle });

      const description = String(meta.description ?? "");
      if (!isPurchasable(commerce.id)) {
        // Enquiry-only (see the first test): no held lead and no price; the page's own SEO description is used.
        expect({ sku, rupees: description.match(/₹[\d,]+/g) }).toEqual({ sku, rupees: null });
        continue;
      }
      const price = formatINR(sellPrice(commerce.basePrice));
      expect({ sku, fits: description.length <= 160 }).toEqual({ sku, fits: true });
      expect({ sku, lead: description.startsWith(entry.descriptionLead) }).toEqual({ sku, lead: true });
      expect({ sku, price: description.includes(`${price} (incl. GST). Delivery ${commerce.deliveryDays}.`) }).toEqual({ sku, price: true });
      // One ₹ figure only, and it is the record's.
      expect({ sku, rupees: description.match(/₹[\d,]+/g) }).toEqual({ sku, rupees: [price] });
    }
  });
});
