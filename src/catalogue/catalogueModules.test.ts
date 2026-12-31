import { describe, it, expect } from "vitest";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import {
  attachCatalogueEntries,
  catalogueImageEntries,
  catalogueModules,
  catalogueProducts,
  loadCatalogueModules,
  moduleExportName,
} from "./index";
import { catalogueContentIds, loadCatalogueContent } from "./content";
import {
  SLOT_BLOCK_FILES,
  addSlots,
  anchorCommerceSlots,
  checkSlotBlocks,
  hasSlotBlock,
  readSlotBlock,
  textLines,
  usedSlots,
  type SlotBlockName,
} from "./slots";
import { gstProblems, moduleProblems, type ModuleRuleDeps } from "./validate";
import type { CatalogueModule } from "./types";
import { getProductDetailPath, getProductSlug, products } from "@/data/products";
import { PRODUCT_COMMERCE, feedEligible, getCommerce, isPurchasable, type ProductCommerce } from "@/data/productCommerce";
import { RANGE_GROUPS, type RangeGroupId } from "@/data/portableCabinRange";
import { GET as merchantFeed } from "../../app/api/merchant-feed/route";

/**
 * THE MODULAR CATALOGUE'S CHECKS (docs/catalogue-modules.md), run by npm test on every PR.
 *
 * 1. The real catalogue: slot blocks, registry, every module's rules, site-wide unique ids, SKUs, slugs
 *    and URLs, the 30 live Merchant items byte-identical, and no merge-conflict marker anywhere.
 * 2. The same checks on deliberately broken fixtures, so each check is proven to fail when it should.
 * 3. Independent additions merge without conflicts (git merge-file on the real slot files); a duplicate id
 *    conflicts. productCommerce.ts gets its comment-only slot block only with the owner's protected-flow
 *    approval (slots.ts): until then the tests run on the real file AND on it with the block seeded in
 *    memory, so both states are proven.
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const slotTexts = (): Record<SlotBlockName, string> => ({
  modules: read(SLOT_BLOCK_FILES.modules),
  views: read(SLOT_BLOCK_FILES.views),
  commerce: read(SLOT_BLOCK_FILES.commerce),
});
const realBlock = (name: SlotBlockName) => {
  const block = readSlotBlock(slotTexts()[name], name);
  if ("problems" in block) throw new Error(block.problems.join("; "));
  return block;
};
/** FALSE until the owner-approved commerce block is in productCommerce.ts (slots.ts). */
const COMMERCE_ANCHORED = hasSlotBlock(slotTexts().commerce, "commerce");
const modulesBlock = realBlock("modules");
const SLOT_RANGE = [modulesBlock.ids[0], modulesBlock.ids[modulesBlock.ids.length - 1]] as const;

const realDeps = (): ModuleRuleDeps => ({
  commerceFor: getCommerce,
  isPurchasable,
  fedSkus: new Set(feedEligible().map((c) => c.sku)),
  publicFileExists: (publicPath) => fs.existsSync(path.join(ROOT, "public", publicPath.split("?")[0])),
  rangeGroups: new Set(RANGE_GROUPS.map((g) => g.id)),
  slotRange: SLOT_RANGE,
});

describe("modular catalogue: the real catalogue", () => {
  it("the slot blocks hold the same slots, each used slot only its own id", () => {
    const check = checkSlotBlocks(slotTexts());
    expect(check.problems).toEqual([]);
    expect(check.commerceAnchored).toBe(COMMERCE_ANCHORED);
    expect(SLOT_RANGE[0]).toBe(88);
  });

  it("a commerce record from the first slot id on belongs to a module, under its own slot once the commerce block is in", () => {
    const moduleIds = new Set(catalogueModules().map((m) => m.product.id));
    const late = PRODUCT_COMMERCE.filter((c) => /^\d+$/.test(c.id) && Number(c.id) >= SLOT_RANGE[0]);
    expect(late.filter((c) => !moduleIds.has(c.id)).map((c) => c.id)).toEqual([]);
    if (COMMERCE_ANCHORED) {
      const inBlock = new Set(usedSlots(realBlock("commerce")).map(String));
      expect(late.filter((c) => !inBlock.has(c.id)).map((c) => c.id)).toEqual([]);
    }
  });

  it("every module file is registered once, under its own name, and every registry line names a file", () => {
    const dir = path.join(ROOT, "src/catalogue/products");
    const files = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts")).map((f) => f.slice(0, -3))
      : [];
    // Only lines inside the slot block count: the file's doc comment shows an example line.
    const registered = [...realBlock("modules").content.values()]
      .flat()
      .flatMap((line) => /from "\.\/products\/([^"]+)"/.exec(line)?.slice(1, 2) ?? []);
    expect([...registered].sort()).toEqual([...files].sort());
    expect(new Set(registered).size).toBe(registered.length);
    for (const m of catalogueModules()) {
      expect(registered.some((name) => name.startsWith(`${moduleExportName(m.product.id)}-`))).toBe(true);
      expect(registered).toContain(`${moduleExportName(m.product.id)}-${m.product.slug}`);
    }
  });

  it("module files import values only from leaf modules (anything else would be an import cycle)", () => {
    const LEAF_VALUE_IMPORTS = new Set(["@/catalogue/types", "@/lib/pricing/gst"]);
    const dir = path.join(ROOT, "src/catalogue/products");
    const bad: string[] = [];
    for (const file of fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".ts") && !f.endsWith(".test.ts")) : []) {
      const text = fs.readFileSync(path.join(dir, file), "utf8");
      for (const m of text.matchAll(/^\s*(import|export)\s+(type\s+)?[^;]*?from\s+"([^"]+)"/gm)) {
        if (!m[2] && !LEAF_VALUE_IMPORTS.has(m[3])) bad.push(`${file}: ${m[3]}`);
      }
      if (/\brequire\(|\bimport\(/.test(text)) bad.push(`${file}: dynamic import or require`);
    }
    expect(bad).toEqual([]);
  });

  it("page content exists only for modules", () => {
    const ids = new Set(catalogueModules().map((m) => m.product.id));
    for (const id of catalogueContentIds()) expect(ids.has(id)).toBe(true);
  });

  it("every module meets the catalogue rules (identity, content, images, prices, GST, commerce)", () => {
    const deps = realDeps();
    expect(catalogueModules().flatMap((m) => moduleProblems(m, deps))).toEqual([]);
  });

  it("every module's product is in the catalogue exactly once, after every product that is not a module", () => {
    const moduleIds = catalogueProducts().map((p) => p.id);
    expect(products.slice(products.length - moduleIds.length).map((p) => p.id)).toEqual(moduleIds);
    for (const p of catalogueProducts()) expect(products.filter((q) => q.id === p.id)).toHaveLength(1);
  });

  it("site-wide: product ids, SKUs, slugs and URLs are unique, and so are commerce ids and SKUs", () => {
    const dupes = (values: string[]) => [...new Set(values.filter((v, i) => values.indexOf(v) !== i))];
    expect(dupes(products.map((p) => p.id))).toEqual([]);
    expect(dupes(products.map((p) => p.sku))).toEqual([]);
    expect(dupes(products.map((p) => getProductSlug(p)))).toEqual([]);
    expect(dupes(products.map((p) => getProductDetailPath(p)))).toEqual([]);
    expect(dupes(PRODUCT_COMMERCE.map((c) => c.id))).toEqual([]);
    expect(dupes(PRODUCT_COMMERCE.map((c) => c.sku))).toEqual([]);
  });

  it("Merchant feed: each of the 30 live items is byte-identical to the live feed (owner 381da73a)", async () => {
    const baseline = JSON.parse(read("src/catalogue/merchantFeed30.baseline.json")) as {
      items: Record<string, { sha256: string; price: string }>;
    };
    // The route logs each held-back size variant; keep the test output quiet.
    const warn = console.warn;
    console.warn = () => {};
    let xml: string;
    try {
      xml = await merchantFeed().text();
    } finally {
      console.warn = warn;
    }
    const items = new Map(
      [...xml.matchAll(/<item>[\s\S]*?<\/item>/g)].map((m) => [/<g:id>([^<]+)<\/g:id>/.exec(m[0])![1], m[0]] as const),
    );
    expect(Object.keys(baseline.items)).toHaveLength(30);
    for (const [sku, { sha256 }] of Object.entries(baseline.items)) {
      const item = items.get(sku);
      expect({ sku, present: item !== undefined }).toEqual({ sku, present: true });
      expect({ sku, sha256: crypto.createHash("sha256").update(item!).digest("hex") }).toEqual({ sku, sha256 });
    }
  });

  it("no unresolved merge-conflict marker in source, scripts, workflows or docs", () => {
    const found: string[] = [];
    const code = /\.(ts|tsx|js|mjs|cjs|json|ya?ml)$/;
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
        const rel = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== "node_modules" && !entry.name.startsWith(".next")) walk(rel);
        } else if (code.test(entry.name) || entry.name.endsWith(".md")) {
          textLines(read(rel)).forEach((line, i) => {
            if (/^(<{7}|>{7})( |$)/.test(line) || (code.test(entry.name) && line === "=======")) found.push(`${rel}:${i + 1}`);
          });
        }
      }
    };
    for (const dir of ["src", "app", "scripts", "docs", ".github"]) if (fs.existsSync(path.join(ROOT, dir))) walk(dir);
    expect(found).toEqual([]);
  });
});

// ─── Fixtures: a valid enquiry-only module and its commerce record, in slots no product uses ───

const FREE = realBlock("modules").ids.filter((id) => !catalogueModules().some((m) => m.product.id === String(id)));

function fixtureModule(id: number, change: (m: CatalogueModule) => void = () => {}): CatalogueModule {
  const slug = `fixture-cabin-${id}`;
  const m: CatalogueModule = {
    product: {
      id: String(id),
      sku: `POC-FIX-${id}`,
      name: `Fixture Cabin ${id}`,
      slug,
      category: "Portable Cabins",
      categorySlug: "portable-cabins",
      description: "A fixture used only by this test.",
      shortDescription: "Fixture.",
      specifications: [{ label: "Size", value: "20 × 10 ft" }],
      features: ["Fixture feature"],
      images: [`/images/products/${slug}/${slug}-front.webp`, `/images/products/${slug}/${slug}-back.webp`],
      featured: false,
      inStock: true,
    },
    seo: { title: `Fixture Cabin ${id}`, description: "Fixture description.", keywords: "fixture cabin" },
    imageAltText: { [`${slug}-front.webp`]: "Front of the fixture cabin" },
    quoteOnlyPrice: { label: "Ex-works price", basePrice: 358_000, quotedSeparately: "Transportation is quoted separately." },
    range: { group: "shops", cardAlt: [`${slug}-front.webp`, `Fixture Cabin ${id}: the front view`] },
  };
  change(m);
  return m;
}

function fixtureCommerce(id: number, change: Partial<ProductCommerce> = {}): ProductCommerce {
  return {
    id: String(id),
    sku: `POC-FIX-${id}`,
    basePrice: 0,
    priceConfirmed: false,
    kind: "custom",
    inStock: true,
    h1Title: `Fixture Cabin ${id}`,
    feedTitle: `Fixture Cabin ${id}`,
    size: "20 × 10 ft",
    material: "Mild steel",
    bestFor: "Tests",
    deliveryDays: "Confirmed at the time of order",
    googleProductCategory: "114",
    productType: "Portable Cabins",
    ...change,
  };
}

function fixtureDeps(records: ProductCommerce[], fed: string[] = []): ModuleRuleDeps {
  const byId = new Map(records.map((c) => [c.id, c]));
  return {
    commerceFor: (id) => byId.get(id),
    isPurchasable: (id) => {
      const c = byId.get(id);
      return !!c && c.kind === "product" && c.priceConfirmed && c.inStock;
    },
    fedSkus: new Set(fed),
    publicFileExists: () => true,
    rangeGroups: new Set<RangeGroupId>(RANGE_GROUPS.map((g) => g.id)),
    slotRange: SLOT_RANGE,
  };
}

describe("modular catalogue: each check fails when it should", () => {
  const [a, b] = FREE;

  it("a valid enquiry-only fixture passes", () => {
    expect(moduleProblems(fixtureModule(a), fixtureDeps([fixtureCommerce(a)]))).toEqual([]);
  });

  it("the registry loader refuses a misnamed export, an id that disagrees with its name, and a module without SEO", () => {
    assert.throws(() => loadCatalogueModules({ p88: fixtureModule(88) }), /unexpected export "p88"/);
    assert.throws(() => loadCatalogueModules({ [moduleExportName(a)]: fixtureModule(b) }), /holds product id/);
    assert.throws(() => loadCatalogueModules({ [moduleExportName(a)]: { product: fixtureModule(a).product } }), /needs product and seo/);
    expect(loadCatalogueModules({ [moduleExportName(b)]: fixtureModule(b), [moduleExportName(a)]: fixtureModule(a) }).map((m) => m.product.id)).toEqual([
      String(a),
      String(b),
    ]);
  });

  it("the page-content loader refuses a misnamed export and content without a module", () => {
    const Content = () => null;
    assert.throws(() => loadCatalogueContent({ v88: Content }, new Set(["88"])), /unexpected export/);
    assert.throws(() => loadCatalogueContent({ [`v${String(a).padStart(3, "0")}`]: Content }, new Set()), /has no catalogue module/);
  });

  it("two modules can never claim the same key, and a module can never replace an existing entry", () => {
    const twin = fixtureModule(b, (m) => {
      m.product.sku = `POC-FIX-${a}`;
    });
    assert.throws(() => catalogueImageEntries([fixtureModule(a), twin]), /claimed by product/);
    const target: Record<string, string> = { existing: "kept" };
    assert.throws(() => attachCatalogueEntries(target, { existing: "replaced" }, "test record"), /already has an entry/);
    attachCatalogueEntries(target, { added: "new" }, "test record");
    expect(target).toEqual({ existing: "kept", added: "new" });
  });

  it("GST: the site's 18% arithmetic, and only whole positive rupee prices", () => {
    expect(gstProblems("x", 358_000)).toEqual([]);
    expect(gstProblems("x", 358_000.5)).toHaveLength(1);
    expect(gstProblems("x", 0)).toHaveLength(1);
    expect(gstProblems("x", -1)).toHaveLength(1);
  });

  const broken: Array<[string, () => CatalogueModule, ProductCommerce[], string[], RegExp]> = [
    ["an id outside the slots", () => fixtureModule(5), [fixtureCommerce(5)], [], /must be a slot id/],
    ["a price on the product record", () => fixtureModule(a, (m) => { m.product.price = 1; }), [fixtureCommerce(a)], [], /no price on the product record/],
    ["no gallery image", () => fixtureModule(a, (m) => { m.product.images = []; }), [fixtureCommerce(a)], [], /at least one gallery image/],
    ["an image outside /images/", () => fixtureModule(a, (m) => { m.product.images = ["front.webp"]; }), [fixtureCommerce(a)], [], /public path/],
    ["alt text for another gallery's image", () => fixtureModule(a, (m) => { m.imageAltText = { "other.webp": "x" }; }), [fixtureCommerce(a)], [], /not in its gallery/],
    ["no specification rows", () => fixtureModule(a, (m) => { m.product.specifications = []; }), [fixtureCommerce(a)], [], /specification/],
    ["no commerce record", () => fixtureModule(a), [], [], /no commerce record/],
    ["a commerce SKU that differs", () => fixtureModule(a), [fixtureCommerce(a, { sku: "POC-OTHER" })], [], /commerce SKU/],
    ["an enquiry-only product in the feed", () => fixtureModule(a), [fixtureCommerce(a)], [`POC-FIX-${a}`], /in the Merchant feed/],
    ["an enquiry-only commerce price", () => fixtureModule(a), [fixtureCommerce(a, { basePrice: 100 })], [], /basePrice 0/],
    ["a non-whole quote price", () => fixtureModule(a, (m) => { m.quoteOnlyPrice!.basePrice = 1000.5; }), [fixtureCommerce(a)], [], /whole number/],
    [
      "a purchasable product with a display-only price",
      () => fixtureModule(a),
      [fixtureCommerce(a, { kind: "product", priceConfirmed: true, basePrice: 285_000 })],
      [],
      /cannot also carry a display-only quote price/,
    ],
    [
      "a purchasable product without a whole price",
      () => fixtureModule(a, (m) => { delete m.quoteOnlyPrice; }),
      [fixtureCommerce(a, { kind: "product", priceConfirmed: true, basePrice: 0 })],
      [],
      /positive whole number/,
    ],
    ["an unknown range group", () => fixtureModule(a, (m) => { m.range = { group: "nope" as RangeGroupId }; }), [fixtureCommerce(a)], [], /unknown range group/],
  ];
  for (const [what, build, records, fed, expected] of broken) {
    it(`module rules catch ${what}`, () => {
      const problems = moduleProblems(build(), fixtureDeps(records, fed));
      expect(problems.some((p) => expected.test(p))).toBe(true);
    });
  }
});

// ─── Slot blocks: checker negatives, replenishing, and conflict-free merges on the real files ───

const pad3 = (id: number) => String(id).padStart(3, "0");
const registryLine = (id: number) => `export { default as p${pad3(id)} } from "./products/p${pad3(id)}-fixture-cabin-${id}";`;
const viewLine = (id: number) => `export { FixtureCabin${id}Content as v${pad3(id)} } from "@/components/products/FixtureCabin${id}Content";`;
const commerceLines = (id: number) => [`  {`, `    id: "${id}", sku: "POC-FIX-${id}", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,`, `  },`];

/** The real slot file with `lines` inserted directly below `// slot <id>` (line endings kept). */
function insertBelowSlot(text: string, id: number, lines: string[]): string {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const all = text.split(eol);
  const at = all.findIndex((line) => line.trim() === `// slot ${id}`);
  if (at < 0) throw new Error(`no slot ${id}`);
  all.splice(at + 1, 0, ...lines);
  return all.join(eol);
}

/** The real slot files, with the commerce block seeded in memory while this tree does not have it yet. */
const anchoredTexts = (): Record<SlotBlockName, string> => {
  const texts = slotTexts();
  return COMMERCE_ANCHORED ? texts : { ...texts, commerce: anchorCommerceSlots(texts.commerce, modulesBlock.ids) };
};

/** productCommerce.ts without the commerce block: the state before the owner's approval. */
function withoutCommerceBlock(text: string): string {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const all = text.split(eol);
  const start = all.findIndex((line) => /catalogue slots: commerce \(/.test(line));
  const end = all.findIndex((line) => /end of catalogue slots: commerce/.test(line));
  if (start < 0) return text;
  all.splice(start, end - start + 1);
  return all.join(eol);
}

/** A commerce record appended at the end of PRODUCT_COMMERCE, as every product is added without the block. */
function appendCommerceRecord(text: string, lines: string[]): string {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const all = text.split(eol);
  const open = all.findIndex((line) => line.startsWith("export const PRODUCT_COMMERCE"));
  const close = all.findIndex((line, i) => i > open && line === "];");
  if (open < 0 || close < 0) throw new Error("PRODUCT_COMMERCE not found");
  all.splice(close, 0, ...lines);
  return all.join(eol);
}

/** git merge-file of three texts: the merged text and the number of conflicts (0 = clean). */
function gitMergeFile(base: string, ours: string, theirs: string): { conflicts: number; text: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "catalogue-modules-merge-"));
  try {
    const files = { base: path.join(dir, "base"), ours: path.join(dir, "ours"), theirs: path.join(dir, "theirs") };
    fs.writeFileSync(files.base, base);
    fs.writeFileSync(files.ours, ours);
    fs.writeFileSync(files.theirs, theirs);
    const run = spawnSync("git", ["merge-file", "-p", files.ours, files.base, files.theirs], { encoding: "utf8" });
    if (run.error) throw run.error;
    if (run.status === null || run.status < 0) throw new Error(`git merge-file failed: ${run.stderr}`);
    return { conflicts: run.status, text: run.stdout };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** All three slot files with one product added under its slots. */
function withProduct(texts: Record<SlotBlockName, string>, id: number, underSlot = id): Record<SlotBlockName, string> {
  return {
    modules: insertBelowSlot(texts.modules, underSlot, [registryLine(id)]),
    views: insertBelowSlot(texts.views, underSlot, [viewLine(id)]),
    commerce: insertBelowSlot(texts.commerce, underSlot, commerceLines(id)),
  };
}

describe("modular catalogue: slot blocks", () => {
  const [a, b] = FREE;

  it("a product added under its own slots passes the slot check, with and without the commerce block", () => {
    expect(checkSlotBlocks(withProduct(anchoredTexts(), a)).problems).toEqual([]);
    const plain = { ...slotTexts(), commerce: withoutCommerceBlock(slotTexts().commerce) };
    const added = {
      modules: insertBelowSlot(plain.modules, a, [registryLine(a)]),
      views: insertBelowSlot(plain.views, a, [viewLine(a)]),
      commerce: appendCommerceRecord(plain.commerce, commerceLines(a)),
    };
    const check = checkSlotBlocks(added);
    expect(check.problems).toEqual([]);
    expect(check.commerceAnchored).toBe(false);
  });

  it("the slot check catches a record under another id's slot, a module without commerce, and blocks out of step", () => {
    expect(checkSlotBlocks(withProduct(anchoredTexts(), a, b)).problems.length).toBeGreaterThan(0);
    const noCommerce = { ...anchoredTexts(), modules: insertBelowSlot(anchoredTexts().modules, a, [registryLine(a)]) };
    expect(checkSlotBlocks(noCommerce).problems.some((p) => /no commerce record/.test(p))).toBe(true);
    const shortViews = { ...anchoredTexts(), views: anchoredTexts().views.replace(/\r?\n\/\/ slot 127(?=\r?\n)/, "") };
    expect(checkSlotBlocks(shortViews).problems.some((p) => /differ from modules slots/.test(p))).toBe(true);
    // A half-present commerce block is never mistaken for "not anchored".
    const halfBlock = anchoredTexts().commerce.replace(/^.*end of catalogue slots: commerce.*$/m, "");
    expect(checkSlotBlocks({ ...anchoredTexts(), commerce: halfBlock }).problems.some((p) => /expected one start and one end/.test(p))).toBe(true);
  });

  it("the commerce block goes directly after the PRODUCT_COMMERCE opening line, comment lines only, and only once", () => {
    const plain = withoutCommerceBlock(slotTexts().commerce);
    const anchored = anchorCommerceSlots(plain, modulesBlock.ids);
    const lines = textLines(anchored);
    expect(lines.length - textLines(plain).length).toBe(modulesBlock.ids.length + 2);
    const open = lines.findIndex((line) => line.startsWith("export const PRODUCT_COMMERCE"));
    const block = lines.slice(open + 1, open + 1 + modulesBlock.ids.length + 2);
    expect(block.every((line) => /^\s*\/\//.test(line))).toBe(true);
    // Every other line is exactly the file before, in order: nothing but comments is added.
    expect(lines.filter((_, i) => i <= open || i > open + block.length)).toEqual(textLines(plain));
    expect(anchored.includes("\r\n")).toBe(plain.includes("\r\n"));
    assert.throws(() => anchorCommerceSlots(anchored, modulesBlock.ids), /already there/);
  });

  it("replenishing appends slots above each end line, keeps line endings, and refuses while a last slot is used", () => {
    for (const name of Object.keys(SLOT_BLOCK_FILES) as SlotBlockName[]) {
      const before = anchoredTexts()[name];
      const after = addSlots(before, name, 5);
      const block = readSlotBlock(after, name);
      if ("problems" in block) throw new Error(block.problems.join("; "));
      expect(block.ids.slice(-5)).toEqual([128, 129, 130, 131, 132]);
      expect(after.includes("\r\n")).toBe(before.includes("\r\n"));
      expect(after.length).toBeGreaterThan(before.length);
    }
    const usedLast = insertBelowSlot(slotTexts().modules, SLOT_RANGE[1], [registryLine(SLOT_RANGE[1])]);
    assert.throws(() => addSlots(usedLast, "modules", 5), /are used/);
  });

  it("with the commerce block, two products with different ids merge without conflicts in either order; the same id conflicts", () => {
    const base = anchoredTexts();
    const onlyA = withProduct(base, a);
    const onlyB = withProduct(base, b);
    const both = withProduct(withProduct(base, a), b);
    // Another branch that claims the same id for a different product inserts at the same place.
    const twin: Record<SlotBlockName, string> = {
      modules: insertBelowSlot(base.modules, a, [`export { default as p${pad3(a)} } from "./products/p${pad3(a)}-other-cabin";`]),
      views: insertBelowSlot(base.views, a, [`export { OtherCabinContent as v${pad3(a)} } from "@/components/products/OtherCabinContent";`]),
      commerce: insertBelowSlot(base.commerce, a, [`  {`, `    id: "${a}", sku: "POC-OTHER-${a}", basePrice: 0, priceConfirmed: false, kind: "custom", inStock: true,`, `  },`]),
    };
    for (const name of Object.keys(SLOT_BLOCK_FILES) as SlotBlockName[]) {
      const ab = gitMergeFile(base[name], onlyA[name], onlyB[name]);
      const ba = gitMergeFile(base[name], onlyB[name], onlyA[name]);
      expect({ name, conflicts: ab.conflicts }).toEqual({ name, conflicts: 0 });
      expect({ name, conflicts: ba.conflicts }).toEqual({ name, conflicts: 0 });
      expect(ab.text).toBe(both[name]);
      expect(ba.text).toBe(both[name]);
      expect({ name, conflicts: gitMergeFile(base[name], onlyA[name], twin[name]).conflicts > 0 }).toEqual({ name, conflicts: true });
    }
    expect(checkSlotBlocks(both).problems).toEqual([]);
  });

  it("without the commerce block, the only conflict two new products can have is their commerce record at the end of productCommerce.ts", () => {
    const base = { ...slotTexts(), commerce: withoutCommerceBlock(slotTexts().commerce) };
    const add = (id: number) => ({
      modules: insertBelowSlot(base.modules, id, [registryLine(id)]),
      views: insertBelowSlot(base.views, id, [viewLine(id)]),
      commerce: appendCommerceRecord(base.commerce, commerceLines(id)),
    });
    const onlyA = add(a);
    const onlyB = add(b);
    expect(gitMergeFile(base.modules, onlyA.modules, onlyB.modules).conflicts).toBe(0);
    expect(gitMergeFile(base.views, onlyA.views, onlyB.views).conflicts).toBe(0);
    // Both records insert at the same place (above the closing "];"). merge-main-append.mjs and the
    // page-branch updater resolve exactly this by keeping both records; the commerce block removes it.
    expect(gitMergeFile(base.commerce, onlyA.commerce, onlyB.commerce).conflicts).toBeGreaterThan(0);
  });
});
