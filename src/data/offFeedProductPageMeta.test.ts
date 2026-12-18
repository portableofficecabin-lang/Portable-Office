import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { OFF_FEED_PRODUCT_PAGE_META, isInMerchantFeed, offFeedProductPageMetaFor } from "./offFeedProductPageMeta";
import { PRODUCT_PAGE_TITLES } from "./productPageTitles";
import { HELD_PRODUCT_PAGE_META } from "./heldProductPageMeta";
import { PRODUCT_COMMERCE, isPurchasable } from "./productCommerce";
import { products, getProductDetailPath } from "./products";
import { getProductSEO } from "./productSEO";
import { CITY_PAGES } from "./cityPages";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";

/**
 * Search-snippet title and meta description for product pages outside the Merchant feed (owner brief
 * 2026-12-18). See offFeedProductPageMeta.ts for the rules.
 */

const bySku = new Map(PRODUCT_COMMERCE.map((c) => [c.sku, c]));
const entries = Object.entries(OFF_FEED_PRODUCT_PAGE_META);
const titleOf = (meta: ReturnType<typeof buildProductPageMetadata>): string =>
  meta.title && typeof meta.title === "object" && "absolute" in meta.title ? String(meta.title.absolute) : String(meta.title ?? "");
const pageFor = (sku: string) => {
  const commerce = bySku.get(sku)!;
  const product = products.find((p) => p.id === commerce.id)!;
  return { commerce, product, meta: buildProductPageMetadata(product, getProductDetailPath(product)) };
};
/** Lower case, punctuation as spaces, plural "-s" dropped: "Cargo Containers" ≈ "cargo container". */
const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9+]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.replace(/s$/, ""))
    .join(" ");
const numbersIn = (s: string): string[] => s.match(/\d+/g) ?? [];

/** Every place with a city page of its own: its name before any comma ("Mettur, Salem" → "Mettur"). */
const CITY_NAMES = [...new Set(CITY_PAGES.flatMap((p) => p.city.split(",")[0].split("–").map((s) => s.trim())))];
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const NAMES_A_PLACE = new RegExp(`\\b(?:${[...CITY_NAMES, "Bengaluru", "Bangalore", "India", "Karnataka", "Tamil Nadu"].map(escape).join("|")})\\b`, "i");
/** Claims no snippet may make: certification, warranty or lifespan, delivery time or cost, online sale, price. */
const CLAIM =
  /\b(certif\w*|BIS|NBC|ISO|IS \d+|warrant\w*|guarantee\w*|lifespan|life span|years?|days?|weeks?)\b|free (delivery|shipping|transport)|pan-india|buy (it )?online|add to cart|buy now|order online|₹|\bRs\.?\s?\d|\bINR\b|lakh|price/i;
/** Search terms other pages own, per SKU (the same bans as each page's own test). */
const OWNED_ELSEWHERE: Record<string, RegExp> = {
  "POC-CWS": /workmen|g\+1|labou?r colony|labou?r camp|\bcamp\b|hutment|bunk\s*house|portable toilet/i,
  "POC-WDH": /bunk\s*house|hutment|accommodation|labou?r colony|sleeping|canteen|workforce/i,
  "POC-SSC": /bunk\s*house|hutment|workmen accommodation|labou?r colony|dining/i,
  "POC-PTSB-4010": /portable toilet|toilet cabin|4[ -]unit|four[ -]unit/i,
  "POC-TCIC-2008": /shipping container|storage container|cargo container|dispatch/i,
  "POC-DRDC-2010": /portable cabin|security cabin|site office/i,
  "POC-LC-120G2": /\bcamp\b|workmen|G\+1/i,
};

describe("off-feed product pages: search-snippet title and meta description", () => {
  it("lists only catalogue SKUs outside the Merchant feed, each with one source per page", () => {
    expect(entries.length).toBe(14);
    for (const [sku, entry] of entries) {
      expect({ sku, catalogue: bySku.has(sku), fed: isInMerchantFeed(sku) }).toEqual({ sku, catalogue: true, fed: false });
      expect({ sku, pageTitles: !!PRODUCT_PAGE_TITLES[sku], held: !!HELD_PRODUCT_PAGE_META[sku] }).toEqual({ sku, pageTitles: false, held: false });
      expect({ sku, empty: !entry.title && !entry.description }).toEqual({ sku, empty: false });
    }
  });

  it("judges feed membership exactly as the feed itself does, and never applies to a SKU in the feed", async () => {
    const xml = await merchantFeedGET().text();
    const fedIds = new Set([...xml.matchAll(/<g:id>([^<]+)<\/g:id>/g)].map((m) => m[1]));
    expect(fedIds.size).toBeGreaterThan(0);
    for (const c of PRODUCT_COMMERCE) {
      expect({ sku: c.sku, inFeed: isInMerchantFeed(c.sku) }).toEqual({ sku: c.sku, inFeed: fedIds.has(c.sku) });
      if (fedIds.has(c.sku)) expect({ sku: c.sku, meta: offFeedProductPageMetaFor(c.sku) }).toEqual({ sku: c.sku, meta: undefined });
    }
    for (const [sku] of entries) expect({ sku, inFeed: fedIds.has(sku) }).toEqual({ sku, inFeed: false });
    expect(offFeedProductPageMetaFor(undefined)).toBeUndefined();
  });

  it("the page renders each entry: <title>, og:title and twitter:title; meta, og and twitter description", () => {
    for (const [sku, entry] of entries) {
      const { meta } = pageFor(sku);
      const og = meta.openGraph as { title?: string; description?: string } | undefined;
      const tw = meta.twitter as { title?: string; description?: string } | undefined;
      if (entry.title) {
        expect({ sku, title: titleOf(meta), og: og?.title, tw: tw?.title }).toEqual({ sku, title: entry.title, og: entry.title, tw: entry.title });
      }
      if (entry.description) {
        expect({ sku, d: meta.description, og: og?.description, tw: tw?.description }).toEqual({
          sku,
          d: entry.description,
          og: entry.description,
          tw: entry.description,
        });
      }
    }
  });

  it("titles are ≤ 60 characters with no brand suffix, keep the product's keyword and every size of the title they replace", () => {
    for (const [sku, { title }] of entries) {
      if (!title) continue;
      const { commerce } = pageFor(sku);
      expect({ sku, fits: [...title].length <= 60, trimmed: title === title.trim() }).toEqual({ sku, fits: true, trimmed: true });
      expect({ sku, suffix: /\|\s*Portable Office Cabin/i.test(title) }).toEqual({ sku, suffix: false });
      // The replaced title was too long (otherwise the entry changes nothing a searcher would see).
      expect({ sku, replacedTooLong: [...commerce.feedTitle].length > 60 }).toEqual({ sku, replacedTooLong: true });
      // Primary keyword: the H1 name, ignoring punctuation and plurals ("Cargo Containers" ≈ "Cargo Container").
      expect({ sku, keyword: words(title).includes(words(commerce.h1Title)) }).toEqual({ sku, keyword: true });
      // Every number of the replaced title (sizes) is still there.
      const missing = numbersIn(commerce.feedTitle).filter((n) => !numbersIn(title).includes(n));
      expect({ sku, missing }).toEqual({ sku, missing: [] });
    }
  });

  it("descriptions exist only for SKUs that are not purchasable, fit in 160 characters and leave the JSON-LD description alone", () => {
    for (const [sku, { description }] of entries) {
      if (!description) continue;
      const { commerce, product } = pageFor(sku);
      expect({ sku, purchasable: isPurchasable(commerce.id) }).toEqual({ sku, purchasable: false });
      expect({ sku, length: description.length <= 160 && description.length >= 120 }).toEqual({ sku, length: true });
      expect({ sku, stop: description.endsWith("."), trimmed: description === description.trim() }).toEqual({ sku, stop: true, trimmed: true });
      // The Product/Service JSON-LD description is still the owner's whole visible introduction.
      const seo = getProductSEO(product.id, product.name);
      expect({ sku, jsonLdIsIntro: seo.description === product.description, differs: seo.description !== description }).toEqual({
        sku,
        jsonLdIsIntro: true,
        differs: true,
      });
    }
  });

  it("no title or description makes a claim or names a place or a price", () => {
    for (const [sku, entry] of entries) {
      for (const [field, text] of Object.entries(entry)) {
        expect({ sku, field, claim: text.match(CLAIM)?.[0] ?? null }).toEqual({ sku, field, claim: null });
        expect({ sku, field, place: text.match(NAMES_A_PLACE)?.[0] ?? null }).toEqual({ sku, field, place: null });
      }
    }
  });

  it("the six pages renamed on 2026-12-17 get descriptions that name neither their current nor their approved name", () => {
    // Owner-approved keyword names (2026-12-17), not yet on main: each description must read correctly under both.
    const approvedNames: Record<string, string> = {
      "POC-SSC": "Portable Worker Sleeping Cabin",
      "POC-CWS": "Prefab Workers’ Camp Package",
      "POC-WDH": "Portable Canteen Cabin for Workers",
      "POC-PTSB-4010": "Prefab Toilet & Bathroom Block",
      "POC-TCIC-2008": "Tool Store Container",
      "POC-DRDC-2010": "Driver Rest Room Cabin",
    };
    for (const [sku, approved] of Object.entries(approvedNames)) {
      const description = (OFF_FEED_PRODUCT_PAGE_META[sku]?.description ?? "").toLowerCase();
      expect(description.length).toBeGreaterThan(0);
      const current = pageFor(sku).commerce.h1Title.toLowerCase();
      expect({ sku, current: description.includes(current), approved: description.includes(approved.toLowerCase()) }).toEqual({
        sku,
        current: false,
        approved: false,
      });
    }
  });

  it("claims no search term another page owns (no keyword cannibalisation)", () => {
    for (const [sku, ban] of Object.entries(OWNED_ELSEWHERE)) {
      const entry = OFF_FEED_PRODUCT_PAGE_META[sku];
      expect(entry).toBeDefined();
      const text = `${entry.title ?? ""} ${entry.description ?? ""}`;
      expect({ sku, owned: text.match(ban)?.[0] ?? null }).toEqual({ sku, owned: null });
    }
  });
});

describe("Building Construction Contractor page title (owner brief 2026-12-18)", () => {
  it("is the 45-character H1 as an absolute title, not '<H1> | Portable Office Cabin' through the site template", () => {
    const source = readFileSync(
      join(process.cwd(), "app/(site)/products/home-construction/building-construction-contractor/page.tsx"),
      "utf8",
    );
    const h1 = source.match(/const H1 = "([^"]+)";/)?.[1] ?? "";
    expect(h1).toBe("Building Construction Contractor in Bangalore");
    expect([...h1].length).toBeLessThanOrEqual(60);
    expect(source).toMatch(/buildPageMetadata\(\{\s*(?:\/\*[\s\S]*?\*\/\s*)?absoluteTitle: H1,/);
  });
});
