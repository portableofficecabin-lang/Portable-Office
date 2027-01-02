import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { products, getProductDetailPath, type Product } from "./products";
import { withoutRedirectedProducts } from "./redirectedProducts";
import { getBestProductImage } from "./productImages";
import { isPurchasable } from "./productCommerce";
import {
  CABIN_SELECTOR_DESCRIPTION,
  CABIN_SELECTOR_PATH,
  CABIN_SELECTOR_QUESTION,
  CABIN_SELECTOR_TITLE,
  COMPARE_ROWS,
  MAX_COMPARE,
  SELECTOR_ENQUIRY_SOURCE,
  SELECTOR_USES,
  generalEnquiry,
  modelEnquiry,
  resolveFact,
  resolveSelectorUses,
  specValue,
  toggleCompare,
  type FactSource,
  type ModelLookups,
} from "./cabinSelector";

const ROOT = process.cwd();
const PAGE_DIR = join(ROOT, "app", "(site)", "cabin-selector");
const pageSource = readFileSync(join(PAGE_DIR, "page.tsx"), "utf8");
const componentSource = readFileSync(join(PAGE_DIR, "CabinSelector.tsx"), "utf8");
const dataSource = readFileSync(join(ROOT, "src", "data", "cabinSelector.ts"), "utf8");

const byId = (id: string): Product => {
  const p = products.find((x) => x.id === id);
  if (!p) throw new Error(`no product ${id}`);
  return p;
};
const allPicks = SELECTOR_USES.flatMap((u) => [u.recommended, ...u.alternatives].map((pick) => ({ use: u.id, pick })));

const lookups: ModelLookups = {
  path: getProductDetailPath,
  image: (p) => getBestProductImage(p.id, p.categorySlug, p.images?.[0], p.sku),
  imageAlt: (p) => p.name,
};

/** Every number written in a text: "1,500", "1.5", "8–12" gives 8 and 12, "G+1" gives 1. */
const numbersIn = (text: string) => new Set((text.match(/\d+(?:[.,]\d+)*/g) ?? []).map((n) => n.replace(/,/g, "")));

/** All the text a product's own page is built from. */
const recordText = (p: Product) =>
  [p.name, p.description, p.shortDescription, ...p.features, ...p.specifications.flatMap((s) => [s.label, s.value])].join("\n");

/** Import specifiers of a source file. */
const importsOf = (src: string) => [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);

describe("cabin selector — the owner's brief", () => {
  it("uses the owner's title, question and five uses, in order", () => {
    expect(CABIN_SELECTOR_TITLE).toBe("Find the Right Portable Cabin for Your Project");
    expect(CABIN_SELECTOR_QUESTION).toBe("What will you use the cabin for?");
    expect(SELECTOR_USES.map((u) => u.label)).toEqual([
      "Office & Meetings",
      "Security & Entry",
      "Worker Accommodation",
      "Shops & Cafés",
      "Prefab Homes",
    ]);
    expect(CABIN_SELECTOR_PATH).toBe("/cabin-selector");
  });

  it("gives each use one recommended model and at most two alternatives, with no repeats", () => {
    for (const u of SELECTOR_USES) {
      const ids = [u.recommended, ...u.alternatives].map((p) => p.productId);
      expect({ use: u.id, alternatives: u.alternatives.length <= 2, unique: new Set(ids).size === ids.length }).toEqual({
        use: u.id,
        alternatives: true,
        unique: true,
      });
    }
  });

  it("keeps the meta description to a search-result length", () => {
    expect(CABIN_SELECTOR_DESCRIPTION.length <= 160).toBe(true);
    expect(CABIN_SELECTOR_DESCRIPTION.length >= 110).toBe(true);
  });
});

describe("cabin selector — every model is a real, linkable catalogue product", () => {
  it("resolves every pick to a listed (not redirected) product with an existing page and an image", () => {
    const listed = new Set(withoutRedirectedProducts(products).map((p) => p.id));
    for (const { pick } of allPicks) {
      const p = byId(pick.productId);
      const image = getBestProductImage(p.id, p.categorySlug, p.images?.[0], p.sku);
      expect({
        id: p.id,
        listed: listed.has(p.id),
        path: getProductDetailPath(p).startsWith("/products/"),
        image: Boolean(image) && !image.includes("placeholder"),
      }).toEqual({ id: p.id, listed: true, path: true, image: true });
    }
  });

  it("reads only spec rows that exist on the product's own page", () => {
    for (const { pick } of allPicks) {
      const p = byId(pick.productId);
      for (const [field, labels] of Object.entries(pick.facts) as [keyof FactSource, string[]][]) {
        for (const label of labels) {
          expect({ id: p.id, field, label, found: specValue(p, label) !== undefined }).toEqual({
            id: p.id,
            field,
            label,
            found: true,
          });
        }
      }
    }
  });

  it("shows a size or floor area and the included fittings for every model", () => {
    for (const { pick } of allPicks) {
      const p = byId(pick.productId);
      const sizeOrArea = resolveFact(p, pick.facts.size) ?? resolveFact(p, pick.facts.area);
      expect({ id: p.id, sizeOrArea: Boolean(sizeOrArea), fittings: Boolean(resolveFact(p, pick.facts.fittings)) }).toEqual({
        id: p.id,
        sizeOrArea: true,
        fittings: true,
      });
    }
  });

  it("writes no number in a note or card label that the product's own record does not state", () => {
    for (const { pick } of allPicks) {
      const p = byId(pick.productId);
      const have = numbersIn(recordText(p));
      const missing = [...numbersIn(`${pick.note} ${pick.fitLabel ?? ""}`)].filter((n) => !have.has(n));
      expect({ id: p.id, missing }).toEqual({ id: p.id, missing: [] });
    }
  });

  it("copies comparison values verbatim from the spec rows", () => {
    const resolved = resolveSelectorUses((id) => products.find((p) => p.id === id), lookups);
    expect(resolved.length).toBe(SELECTOR_USES.length);
    for (const use of resolved) {
      const config = SELECTOR_USES.find((u) => u.id === use.id)!;
      expect({ use: use.id, alternatives: use.alternatives.length }).toEqual({ use: use.id, alternatives: config.alternatives.length });
      for (const [i, pick] of [use.recommended, ...use.alternatives].entries()) {
        const source = [config.recommended, ...config.alternatives][i];
        const p = byId(source.productId);
        expect({ id: pick.model.id, href: pick.model.href, name: pick.model.name }).toEqual({
          id: p.id,
          href: getProductDetailPath(p),
          name: p.name,
        });
        for (const row of COMPARE_ROWS) {
          const fact = pick.model.facts[row.key];
          const labels = source.facts[row.key] ?? [];
          const want = labels.map((l) => specValue(p, l)).filter((v): v is string => v !== undefined);
          expect({ id: p.id, row: row.key, values: fact?.parts.map((x) => x.value) ?? [] }).toEqual({
            id: p.id,
            row: row.key,
            values: want,
          });
        }
      }
    }
  });

  it("shows the owner's card labels on exactly three cards (2026-12-23)", () => {
    const labelled = allPicks.filter(({ pick }) => pick.fitLabel).map(({ use, pick }) => ({ use, id: pick.productId, label: pick.fitLabel }));
    expect(labelled).toEqual([
      { use: "accommodation", id: "7", label: "For crews of 8–12" },
      { use: "shops", id: "48", label: "For a compact retail shop" },
      { use: "shops", id: "47", label: "For food service" },
    ]);
    const resolved = resolveSelectorUses((id) => products.find((p) => p.id === id), lookups);
    const shown = resolved.flatMap((u) => [u.recommended, ...u.alternatives]).filter((p) => p.fitLabel);
    expect(shown.map((p) => [p.model.id, p.fitLabel])).toEqual([
      ["7", "For crews of 8–12"],
      ["48", "For a compact retail shop"],
      ["47", "For food service"],
    ]);
  });

  it("leaves the bunkhouse's bunk count on its product page", () => {
    const config = allPicks.find(({ pick }) => pick.productId === "7")!.pick;
    const configured = [config.note, config.fitLabel ?? "", ...Object.values(config.facts).flat()];
    // "bunk" or "bunks" as a word (the product type "bunkhouse" is fine).
    expect(configured.filter((t) => /\bbunks?\b/i.test(t))).toEqual([]);
    const card = resolveSelectorUses((id) => products.find((p) => p.id === id), lookups).find((u) => u.id === "accommodation")!
      .recommended;
    const values = Object.values(card.model.facts).flatMap((f) => f?.parts.map((x) => `${x.label ?? ""} ${x.value}`) ?? []);
    expect(values.filter((v) => /\bbunks?\b/i.test(v))).toEqual([]);
    // The product page itself still has its Bunks row (this page never edits product records).
    expect(Boolean(specValue(byId("7"), "Bunks"))).toBe(true);
  });
});

describe("cabin selector — no price, no purchase path, no product schema", () => {
  it("has no ₹ figure or price amount anywhere in its text or source", () => {
    const texts = [
      CABIN_SELECTOR_TITLE,
      CABIN_SELECTOR_DESCRIPTION,
      ...SELECTOR_USES.flatMap((u) => [
        u.label,
        u.summary,
        ...[u.recommended, ...u.alternatives].flatMap((p) => [p.note, p.fitLabel ?? ""]),
      ]),
    ];
    for (const t of texts) expect({ t, rupee: /₹|\bRs\.?\s?\d|\bINR\b|lakh/i.test(t) }).toEqual({ t, rupee: false });
    for (const [name, src] of [["page.tsx", pageSource], ["CabinSelector.tsx", componentSource]] as const) {
      // The page's own comments may say "no ₹ figure"; the rendered code must never print one.
      const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      expect({ name, rupee: /₹|formatINR|sellPrice|basePrice/.test(code) }).toEqual({ name, rupee: false });
    }
  });

  it("imports nothing from the cart, checkout, payment or commerce code", () => {
    const forbidden = /CartContext|views\/Cart|views\/Checkout|razorpay|productCommerce|merchant|BuyNow|ProductActions|ProductCard/i;
    for (const [name, src] of [["page.tsx", pageSource], ["CabinSelector.tsx", componentSource], ["cabinSelector.ts", dataSource]] as const) {
      const bad = importsOf(src).filter((s) => forbidden.test(s));
      expect({ name, bad }).toEqual({ name, bad: [] });
      expect({ name, cartLink: /href=\{?["'`]\/(cart|checkout)/.test(src), useCart: /useCart\s*\(/.test(src) }).toEqual({
        name,
        cartLink: false,
        useCart: false,
      });
    }
  });

  it("emits BreadcrumbList only: no Product, Offer or ItemList schema", () => {
    const structured = [...pageSource.matchAll(/import\s*\{([^}]+)\}\s*from\s*["']@\/lib\/seo\/structured-data["']/g)]
      .flatMap((m) => m[1].split(",").map((s) => s.trim()).filter(Boolean));
    expect(structured).toEqual(["generateBreadcrumbSchema"]);
    const code = pageSource.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    expect(/"@type"\s*:\s*"(Product|Offer|ItemList|AggregateOffer)"/.test(code)).toBe(false);
    expect(/JsonLd/.test(componentSource)).toBe(false);
  });
});

describe("cabin selector — Request a Layout & Quote", () => {
  it("the general button records the chosen use, carries no model and shows no price", () => {
    expect(generalEnquiry("Office & Meetings")).toEqual({
      product: { id: "cabin-selector", name: "Cabin Selector" },
      designOption: "Custom layout — Office & Meetings",
    });
    expect(generalEnquiry().designOption).toBe("Custom layout");
    // Not a catalogue product, so the form can never show a price for it.
    expect(isPurchasable(SELECTOR_ENQUIRY_SOURCE.id)).toBe(false);
    expect(products.some((p) => p.id === SELECTOR_ENQUIRY_SOURCE.id)).toBe(false);
  });

  it("a model's button carries that model as a design option, so the form shows no price", () => {
    const p = byId("1");
    const e = modelEnquiry({ id: p.id, name: p.name });
    expect(e).toEqual({ product: { id: "1", name: p.name }, designOption: "Custom layout" });
    // EnquiryModal shows "Priced on quotation" whenever designOption is set; it must never be empty.
    expect(e.designOption.length > 0).toBe(true);
  });

  it("uses the site's existing quote form, unchanged", () => {
    expect(/import\("@\/components\/products\/EnquiryModal"\)/.test(componentSource)).toBe(true);
    expect(/designOption=\{enquiry\.designOption\}/.test(componentSource)).toBe(true);
  });
});

describe("cabin selector — comparison", () => {
  it("compares at most three models and refuses a fourth", () => {
    let list: string[] = [];
    for (const id of ["1", "2", "3"]) {
      const r = toggleCompare(list, id);
      expect({ id, added: r.added, full: r.full }).toEqual({ id, added: true, full: false });
      list = r.next;
    }
    const fourth = toggleCompare(list, "6");
    expect({ next: fourth.next, added: fourth.added, full: fourth.full }).toEqual({ next: ["1", "2", "3"], added: false, full: true });
    const removed = toggleCompare(list, "2");
    expect({ next: removed.next, added: removed.added, full: removed.full }).toEqual({ next: ["1", "3"], added: false, full: false });
    expect(MAX_COMPARE).toBe(3);
  });
});
