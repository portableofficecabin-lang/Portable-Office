import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  MAX_COMPARE,
  RANGE_GROUPS,
  SAME_CABIN_AS,
  UNCONFIRMED_CONSTRUCTION,
  UNCONFIRMED_SIZE,
  VERIFIED_MODEL_PHOTOS,
  isSameCabin,
  portableCabinRangeModels,
  rangeGroupOf,
} from "./portableCabinRange";
import { products, getProductDetailPath } from "./products";
import { getCommerce, isOutrightSale } from "./productCommerce";
import { EXAMPLE_LABEL, imageFileBasename } from "./productImageDisclosure";
import { sellPrice } from "@/lib/pricing/gst";

const ROOT = process.cwd();
const models = portableCabinRangeModels(products);
const RANGE_CATEGORIES = [
  "portable-cabins",
  "site-office-containers",
  "security-cabins",
  "portable-toilet-cabins",
  "g1-workmen-accommodation",
];

describe("/products/portable-cabin range cards (owner brief, 2026-12-03)", () => {
  it("shows the 22 models of the five groups on the current catalogue", () => {
    expect(models.length).toBe(22);
    expect(Object.fromEntries(RANGE_GROUPS.map((g) => [g.label, models.filter((m) => m.group === g.id).length]))).toEqual({
      "Office & Site": 12,
      Security: 2,
      Shops: 2,
      Toilets: 1,
      "Worker Accommodation": 5,
    });
  });

  it("links every product of the five categories exactly once (a card, or the same cabin's card), and nothing else", () => {
    const inRange = products.filter((p) => RANGE_CATEGORIES.includes(p.categorySlug));
    const linked = models.flatMap((m) => [m.href, ...(m.alsoListedAs ?? []).map((a) => a.href)]);
    expect([...linked].sort()).toEqual(inRange.map((p) => getProductDetailPath(p)).sort());
    expect(new Set(linked).size).toBe(linked.length);
    expect(new Set(models.map((m) => m.id)).size).toBe(models.length);
    const cardIds = new Set(models.map((m) => m.id));
    for (const p of inRange) expect({ id: p.id, card: cardIds.has(p.id) }).toEqual({ id: p.id, card: !(p.id in SAME_CABIN_AS) });
    for (const p of products.filter((x) => !RANGE_CATEGORIES.includes(x.categorySlug))) {
      expect({ id: p.id, group: rangeGroupOf(p) }).toEqual({ id: p.id, group: undefined });
    }
  });

  it("puts the shop, café, bunkhouse and hutments in their own groups", () => {
    const groupOf = (sku: string) => models.find((m) => m.sku === sku)?.group;
    expect(groupOf("POC-PSC-1010")).toBe("shops");
    expect(groupOf("POC-CCR-CUSTOM")).toBe("shops");
    for (const sku of ["POC-PC-40BH", "POC-LH-STAFF", "POC-LH-WORKER", "POC-WA-G1", "POC-LC-PREFAB"]) {
      expect({ sku, group: groupOf(sku) }).toEqual({ sku, group: "worker-accommodation" });
    }
    expect(groupOf("POC-SC-6GD")).toBe("security");
    expect(groupOf("POC-PT-4UT")).toBe("toilets");
  });

  it("shows the MS and Steel Portable Cabin (same construction, ₹5,19,200) as one MS card linking both pages", () => {
    const ms = products.find((p) => p.sku === "POC-PC-MSPC")!;
    const steel = products.find((p) => p.sku === "POC-PC-STEEL")!;
    expect(SAME_CABIN_AS).toEqual({ [steel.id]: ms.id });
    expect(sellPrice(getCommerce(ms.id)!.basePrice)).toBe(519200);
    expect(sellPrice(getCommerce(steel.id)!.basePrice)).toBe(519200);
    expect(isSameCabin(steel.id, ms.id)).toBe(true);
    expect(models.some((m) => m.sku === "POC-PC-STEEL")).toBe(false);
    const card = models.find((m) => m.sku === "POC-PC-MSPC")!;
    expect({ name: card.name, href: card.href, price: card.price, size: card.size }).toEqual({
      name: "MS Portable Cabin",
      href: "/products/ms-portable-cabin",
      price: 519200,
      size: null, // "Confirm size for this price"
    });
    expect(card.alsoListedAs).toEqual([{ name: "Steel Portable Cabin", href: "/products/steel-portable-cabin" }]);
    expect(models.filter((m) => m.alsoListedAs).map((m) => m.sku)).toEqual(["POC-PC-MSPC"]);
    // A different price is a different offer: the merge must not hide it.
    expect(isSameCabin(steel.id, products.find((p) => p.sku === "POC-PC-20EX")!.id)).toBe(false);
  });

  it("prices are the commerce sellPrice (GST-inclusive); only models not sold online say Request a quote", () => {
    for (const m of models) {
      const c = getCommerce(m.id)!;
      const expected = isOutrightSale(m.id) ? sellPrice(c.basePrice) : null;
      expect({ sku: m.sku, price: m.price }).toEqual({ sku: m.sku, price: expected });
    }
    expect(models.filter((m) => m.price === null).map((m) => m.sku)).toEqual(["POC-CCR-CUSTOM"]);
  });

  it("names, sizes and builds come from the commerce record, and each card links to the model's existing page", () => {
    for (const m of models) {
      const c = getCommerce(m.id)!;
      const p = products.find((x) => x.id === m.id)!;
      expect({ sku: m.sku, name: m.name, size: m.size, construction: m.construction }).toEqual({
        sku: m.sku,
        name: c.h1Title || p.name,
        size: m.id in UNCONFIRMED_SIZE ? null : c.size,
        construction: m.id in UNCONFIRMED_CONSTRUCTION ? null : c.material,
      });
      expect(m.href).toBe(getProductDetailPath(p));
      expect(m.href).toMatch(/^\/products\/[a-z0-9-]+$/);
      expect(`${m.name} ${m.size ?? ""} ${m.construction ?? ""}`).not.toMatch(/₹/);
    }
  });

  it("shows Confirm construction for the Staff Hutment, and no IS 800 claim anywhere in the range", () => {
    expect(models.filter((m) => m.construction === null).map((m) => m.sku)).toEqual(["POC-LH-STAFF"]);
    expect(Object.keys(UNCONFIRMED_CONSTRUCTION)).toEqual([products.find((p) => p.sku === "POC-LH-STAFF")!.id]);
    for (const m of models) {
      const shown = [m.name, m.size ?? "", m.construction ?? "", m.bestFor, m.imageAlt, ...(m.alsoListedAs ?? []).map((a) => a.name)].join(" | ");
      expect({ sku: m.sku, is800: /IS[\s-]?800/i.test(shown) }).toEqual({ sku: m.sku, is800: false });
    }
  });

  it("MS card says Confirm size for this price: its records do not name the size ₹5,19,200 buys", () => {
    const ms = products.find((p) => p.sku === "POC-PC-MSPC")!;
    const steel = products.find((p) => p.sku === "POC-PC-STEEL")!;
    expect(Object.keys(UNCONFIRMED_SIZE)).toEqual([ms.id]);
    expect(models.filter((m) => m.size === null).map((m) => m.sku)).toEqual(["POC-PC-MSPC"]);
    // The evidence: the MS record names no size; only the Steel record names one for the same price.
    expect(getCommerce(ms.id)!.size).toBe("Custom sizes");
    expect(getCommerce(steel.id)!.size).toBe("20 ft × 10 ft × 8.5 ft (200 sq ft)");
    expect(steel.specifications.find((s) => s.label === "Priced Configuration")?.value).toBe("20 ft × 10 ft × 8.5 ft — 200 sq ft");
    expect(ms.specifications.some((s) => s.label === "Priced Configuration")).toBe(false);
  });

  it("reuses an existing catalogue image for every card", () => {
    for (const m of models) {
      const base = imageFileBasename(m.image);
      const found = existsSync(join(ROOT, "public", m.image)) || existsSync(join(ROOT, "src/assets/products", base));
      expect({ sku: m.sku, image: base, found }).toEqual({ sku: m.sku, image: base, found: true });
    }
  });

  it("labels every image Illustrative example unless it is a recorded photograph of that model", () => {
    for (const [id, [file, source]] of Object.entries(VERIFIED_MODEL_PHOTOS)) {
      const m = models.find((x) => x.id === id)!;
      expect(source.length).toBeGreaterThan(10);
      // A stale entry (the card image changed) would silently unlabel a different picture.
      expect({ id, card: imageFileBasename(m.image) }).toEqual({ id, card: file });
    }
    for (const m of models) {
      const verified = m.id in VERIFIED_MODEL_PHOTOS;
      expect({ sku: m.sku, label: m.imageLabel }).toEqual({ sku: m.sku, label: verified ? undefined : EXAMPLE_LABEL });
      if (!verified) expect(m.imageAlt).toMatch(/^Illustrative example for the /);
    }
    expect(models.filter((m) => !m.imageLabel).map((m) => m.sku)).toEqual(["POC-CSO-4010"]);
  });

  it("lets buyers compare up to three models", () => {
    expect(MAX_COMPARE).toBe(3);
  });

  it("keeps the page's URL, canonical, buying guide and guides section", () => {
    const page = readFileSync(join(ROOT, "app/(site)/products/portable-cabin/page.tsx"), "utf8");
    expect(page).toContain('const PATH = "/products/portable-cabin";');
    expect(page).toMatch(/path: PATH,/);
    expect(page).toContain("<PortableCabinContent />");
    expect(page).toContain('<ProductGuidesSection parentSlug="portable-cabin" />');
    expect(page).toContain("<PortableCabinRangeSection products={products} />");
  });
});
