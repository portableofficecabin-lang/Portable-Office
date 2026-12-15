import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import {
  REDIRECTED_PRODUCT_IDS,
  REDIRECTED_PRODUCT_SLUGS,
  redirectedProductTarget,
  withoutRedirectedProducts,
} from "./redirectedProducts";
import { products, getProductById, getProductSlug } from "./products";
import { feedEligible, getCommerce } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { BANGALORE_CONTAINER_ROWS } from "./bangaloreContainerPrices";
import { BENGALURU_GUIDE_ROWS } from "./bengaluruBuyersGuidePrices";
import { PROMOTION_BUYER_FACTS } from "./promotionBuyerFacts";
import { categoryServiceLinks } from "@/lib/site-navigation";
import { sellPrice } from "@/lib/pricing/gst";
import { GET as legacyProductRoute } from "../../app/product/[...slug]/route";

/**
 * Keeps the Steel Portable Cabin → MS Portable Cabin fold (owner, 2026-12-04) honest:
 *   • the old URL and its .html form 301 in ONE hop to a live product page, above the generic rule;
 *   • the target is the fed, purchasable offer, at the same GST-inclusive price, and not itself redirected;
 *   • the redirected product's record, commerce row and feed exclusion all stay, so carts, checkout,
 *     Razorpay validation and order history keep resolving it and it never becomes a second offer;
 *   • no listing, menu, price table or source link points at the old URL.
 * Problems are collected as readable strings so a failure names the slug or file at fault.
 */
const ROOT = process.cwd();
const config = readFileSync(join(ROOT, "next.config.ts"), "utf8");
const bySlug = (slug: string) => products.find((p) => getProductSlug(p) === slug);

describe("redirected product URLs (src/data/redirectedProducts.ts)", () => {
  it("lists Steel Portable Cabin → MS Portable Cabin, by static id and SKU", () => {
    expect(REDIRECTED_PRODUCT_SLUGS).toEqual({ "steel-portable-cabin": "ms-portable-cabin" });
    expect([...REDIRECTED_PRODUCT_IDS]).toEqual(["46"]);
    expect({ old: bySlug("steel-portable-cabin")?.sku, target: bySlug("ms-portable-cabin")?.sku }).toEqual({
      old: "POC-PC-STEEL",
      target: "POC-PC-MSPC",
    });
    expect(redirectedProductTarget("steel-portable-cabin")).toBe("ms-portable-cabin");
    expect(redirectedProductTarget("ms-portable-cabin")).toBeUndefined();
  });

  it("each target is a live catalogue product that is not itself redirected (no chain, no loop)", () => {
    const problems: string[] = [];
    for (const [from, to] of Object.entries(REDIRECTED_PRODUCT_SLUGS)) {
      if (!bySlug(from)) problems.push(`${from} is not a catalogue slug`);
      if (!bySlug(to)) problems.push(`${to} is not a catalogue slug`);
      if (redirectedProductTarget(to) !== undefined) problems.push(`${to} is itself redirected`);
      if (from === to) problems.push(`${from} redirects to itself`);
    }
    expect(problems).toEqual([]);
  });

  it("the target is the fed, purchasable offer at the same GST-inclusive price as the old URL", () => {
    for (const [from, to] of Object.entries(REDIRECTED_PRODUCT_SLUGS)) {
      const old = bySlug(from)!;
      const target = bySlug(to)!;
      const fedSkus = feedEligible().map((c) => c.sku).filter((sku) => !feedExclusionFor(sku));
      expect({
        targetFed: fedSkus.includes(target.sku!),
        oldFed: fedSkus.includes(old.sku!),
        samePrice: sellPrice(getCommerce(target.id)!.basePrice) === sellPrice(getCommerce(old.id)!.basePrice),
      }).toEqual({ targetFed: true, oldFed: false, samePrice: true });
      expect(sellPrice(getCommerce(target.id)!.basePrice)).toBe(519200);
    }
  });

  it("keeps the redirected product's record, commerce row and feed exclusion (carts and orders resolve it)", () => {
    for (const id of REDIRECTED_PRODUCT_IDS) {
      const p = getProductById(id);
      const c = getCommerce(id);
      expect({ id, record: !!p, sku: c?.sku, price: c ? sellPrice(c.basePrice) : null, excluded: !!feedExclusionFor(c?.sku ?? "") }).toEqual({
        id,
        record: true,
        sku: "POC-PC-STEEL",
        price: 519200,
        excluded: true, // held out of the feed as on main (merchantFeedPolicy.ts unchanged)
      });
    }
  });

  it("next.config.ts 301s the old URL and its .html form in one hop, above the generic rule", () => {
    const generic = config.indexOf(`{ source: "/products/:slug.html"`);
    expect(generic).toBeGreaterThan(0);
    for (const [from, to] of Object.entries(REDIRECTED_PRODUCT_SLUGS)) {
      for (const source of [`/products/${from}`, `/products/${from}.html`]) {
        const rule = `{ source: "${source}", destination: "/products/${to}", statusCode: 301 }`;
        const at = config.indexOf(rule);
        expect({ source, present: at > 0, beforeGeneric: at > 0 && at < generic }).toEqual({ source, present: true, beforeGeneric: true });
      }
    }
  });

  it("the legacy /product/<old> route goes straight to the target page", async () => {
    for (const [from, to] of Object.entries(REDIRECTED_PRODUCT_SLUGS)) {
      const res = await legacyProductRoute(new Request(`https://portableofficecabin.com/product/${from}`), { params: Promise.resolve({ slug: [from] }) });
      expect({ from, status: res.status, location: res.headers.get("location") }).toEqual({
        from,
        status: 301,
        location: `https://portableofficecabin.com/products/${to}`,
      });
    }
  });

  it("withoutRedirectedProducts drops exactly the redirected products, in order", () => {
    const kept = withoutRedirectedProducts(products);
    expect(products.length - kept.length).toBe(REDIRECTED_PRODUCT_IDS.size);
    expect(kept.some((p) => REDIRECTED_PRODUCT_IDS.has(p.id))).toBe(false);
    expect(kept.map((p) => p.id)).toEqual(products.filter((p) => !REDIRECTED_PRODUCT_IDS.has(p.id)).map((p) => p.id));
  });
});

describe("nothing links to a redirected product URL", () => {
  const oldPaths = Object.keys(REDIRECTED_PRODUCT_SLUGS).map((s) => `/products/${s}`);

  it("the menu registry and the catalogue-backed price tables", () => {
    const problems: string[] = [];
    for (const link of categoryServiceLinks) {
      if (oldPaths.includes(link.href)) problems.push(`menu: ${link.name} → ${link.href}`);
    }
    const rows = [
      ...BANGALORE_CONTAINER_ROWS,
      ...BENGALURU_GUIDE_ROWS,
      ...Object.values(PROMOTION_BUYER_FACTS).flatMap((f) => f.rows),
    ];
    for (const row of rows) {
      for (const id of row.productIds) if (REDIRECTED_PRODUCT_IDS.has(id)) problems.push(`price row "${row.type}" lists id ${id}`);
    }
    expect(problems).toEqual([]);
  });

  /** Every .ts/.tsx file under src/ and app/ except the redirect source of truth and its test. */
  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) return name === "node_modules" ? [] : sourceFiles(p);
      return /\.(ts|tsx)$/.test(name) && !/redirectedProducts(\.test)?\.ts$/.test(name) ? [p] : [];
    });
  }

  it("no source file links to an old URL (comments that name it are fine)", () => {
    const hits: string[] = [];
    for (const file of [...sourceFiles(join(ROOT, "src")), ...sourceFiles(join(ROOT, "app"))]) {
      const text = readFileSync(file, "utf8");
      for (const url of oldPaths) {
        if (new RegExp(`(?:href|to|path)\\s*[=:]\\s*\\{?\\s*["'\`]${url.replace(/[/-]/g, "\\$&")}["'\`]`).test(text)) {
          hits.push(`${file.replace(ROOT, "")}: ${url}`);
        }
      }
    }
    expect(hits).toEqual([]);
  });
});
