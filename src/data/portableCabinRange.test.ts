import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  MAX_COMPARE,
  CONFIRM_CONFIGURATION,
  RANGE_GROUPS,
  UNCONFIRMED_CONSTRUCTION,
  UNCONFIRMED_SIZE,
  UNBADGED_MODEL_IMAGES,
  VERIFIED_MODEL_PHOTOS,
  portableCabinRangeModels,
  rangeGroupOf,
} from "./portableCabinRange";
import { products, getProductDetailPath } from "./products";
import { getCommerce, isOutrightSale } from "./productCommerce";
import { CONCEPT_VIEW_LABEL, REFERENCE_IMAGE_LABEL, getImageSourceLabel, imageFileBasename } from "./productImageDisclosure";
import { withoutRedirectedProducts } from "./redirectedProducts";
import { sellPrice } from "@/lib/pricing/gst";

const ROOT = process.cwd();
// The page builds the range from getAllProductsMerged(), which leaves out a product whose URL 301s to
// another product page (src/data/redirectedProducts.ts: Steel Portable Cabin → MS Portable Cabin).
const listed = withoutRedirectedProducts(products);
const models = portableCabinRangeModels(listed);
const RANGE_CATEGORIES = [
  "portable-cabins",
  "site-office-containers",
  "security-cabins",
  "portable-toilet-cabins",
  "g1-workmen-accommodation",
];

describe("/products/portable-cabin range cards (owner brief, 2026-12-03)", () => {
  it("shows the 28 models of the five groups on the current catalogue", () => {
    // 23 until 2026-12-08: Steel Portable Cabin had its own card; its URL now 301s to MS Portable Cabin.
    // 22 until 2026-12-15: the Compact Workforce Site package and the Standalone Sleeping Cabin (both
    // enquiry only) joined Worker Accommodation.
    // 24 until 2026-12-16: the 120 × 24 ft G+2 Labour Colony (enquiry only) joined Worker Accommodation.
    // 25 until 2026-12-17: the 40 × 10 ft Prefab Toilet & Shower Block (enquiry only) joined Toilets.
    // 26 until 2026-12-17: the Prefab Workmen Dining Hall (enquiry only) joined Worker Accommodation.
    // 27 until 2026-12-17: the Site Induction & Training Cabin (enquiry only) joined Office & Site.
    expect(models.length).toBe(28);
    expect(Object.fromEntries(RANGE_GROUPS.map((g) => [g.label, models.filter((m) => m.group === g.id).length]))).toEqual({
      "Office & Site": 13,
      Security: 2,
      Shops: 2,
      Toilets: 2,
      "Worker Accommodation": 9,
    });
  });

  it("includes every product of the five categories exactly once, and nothing else", () => {
    const expected = listed.filter((p) => RANGE_CATEGORIES.includes(p.categorySlug)).map((p) => p.id).sort();
    expect(models.map((m) => m.id).sort()).toEqual(expected);
    expect(new Set(models.map((m) => m.id)).size).toBe(models.length);
    for (const p of products.filter((x) => !RANGE_CATEGORIES.includes(x.categorySlug))) {
      expect({ id: p.id, group: rangeGroupOf(p) }).toEqual({ id: p.id, group: undefined });
    }
  });

  it("puts the shop, café, bunkhouse and hutments in their own groups", () => {
    const groupOf = (sku: string) => models.find((m) => m.sku === sku)?.group;
    expect(groupOf("POC-PSC-1010")).toBe("shops");
    expect(groupOf("POC-CCR-CUSTOM")).toBe("shops");
    for (const sku of ["POC-PC-40BH", "POC-LH-STAFF", "POC-LH-WORKER", "POC-WA-G1", "POC-LC-PREFAB", "POC-CWS", "POC-SSC", "POC-LC-120G2"]) {
      expect({ sku, group: groupOf(sku) }).toEqual({ sku, group: "worker-accommodation" });
    }
    expect(groupOf("POC-SC-6GD")).toBe("security");
    expect(groupOf("POC-PT-4UT")).toBe("toilets");
  });

  it("MS Portable Cabin is the one card for the Steel / MS cabin: ₹5,19,200 with Confirm size for this price; no Steel card", () => {
    const pick = (sku: string) => {
      const m = models.find((x) => x.sku === sku)!;
      return { name: m.name, href: m.href, price: m.price, size: m.size, confirmConfiguration: m.confirmConfiguration };
    };
    // The Steel URL 301s to the MS page (2026-12-08), so it has no card and no card links to it.
    expect(models.find((m) => m.sku === "POC-PC-STEEL")).toBeUndefined();
    expect(models.filter((m) => m.href === "/products/steel-portable-cabin")).toEqual([]);
    expect(pick("POC-PC-MSPC")).toEqual({
      name: "MS Portable Cabin",
      href: "/products/ms-portable-cabin",
      price: 519200,
      size: null, // "Confirm size for this price"
      confirmConfiguration: false,
    });
  });

  it("the 7 other fixed-price models with a size range or Custom sizes keep the size and say Confirm configuration for this price", () => {
    // Every id maps to the SKU named beside it.
    for (const [id, sku] of Object.entries(CONFIRM_CONFIGURATION)) {
      expect({ id, sku: products.find((p) => p.id === id)?.sku }).toEqual({ id, sku });
    }
    const flagged = models.filter((m) => m.confirmConfiguration).map((m) => m.sku).sort();
    expect(flagged).toEqual([
      "POC-LH-STAFF", "POC-LH-WORKER", "POC-PC-CABPORT", "POC-PC-OFFICE", "POC-PC-PREFAB",
      "POC-SOC-MFR", "POC-SOC-SPOC",
    ]);
    // Prefab Porta Cabin (POC-PC-PPCB) left the list with #421: its size is the stated
    // 20 × 20 ft (400 sq ft) configuration, not "Custom sizes".
    // Construction Site Portable Office left the list 2026-12-08 (#435): its size is now the stated
    // 20 ft x 8 ft x 8.5 ft build, not "Custom sizes".
    // Security Cabin (#430) and Workmen Accommodation (#431) are enquiry-only again from 2026-12-10
    // (sold online from 2026-12-09 at sizes and prices no record confirms): listed in
    // CONFIRM_CONFIGURATION but priced on quotation, so not flagged.
    const secab = models.find((m) => m.sku === "POC-SC-SECAB")!;
    expect({ price: secab.price, confirmConfiguration: secab.confirmConfiguration }).toEqual({ price: null, confirmConfiguration: false });
    const waG1 = models.find((m) => m.sku === "POC-WA-G1")!;
    expect({ price: waG1.price, confirmConfiguration: waG1.confirmConfiguration }).toEqual({ price: null, confirmConfiguration: false });
    for (const m of models.filter((x) => x.confirmConfiguration)) {
      // The size stays visible (the commerce text), and the price is still the fixed GST-inclusive price.
      expect({ sku: m.sku, size: m.size, fixed: m.price !== null }).toEqual({ sku: m.sku, size: getCommerce(m.id)!.size, fixed: true });
    }
    // The rule behind the list: a fixed price beside "Custom sizes" or a range. A new model like that
    // fails here until it is added to CONFIRM_CONFIGURATION (or UNCONFIRMED_SIZE, as the MS cabin is).
    const openSize = (size: string) => /custom sizes/i.test(size) || /\bto\b|–/.test(size);
    const byRule = models
      .filter((m) => m.price !== null && !(m.id in UNCONFIRMED_SIZE) && openSize(getCommerce(m.id)!.size))
      .map((m) => m.sku)
      .sort();
    expect(byRule).toEqual(flagged);
  });

  it("prices are the commerce sellPrice (GST-inclusive); only models not sold online say Request a quote", () => {
    for (const m of models) {
      const c = getCommerce(m.id)!;
      const expected = isOutrightSale(m.id) ? sellPrice(c.basePrice) : null;
      expect({ sku: m.sku, price: m.price }).toEqual({ sku: m.sku, price: expected });
    }
    // Security Cabin and Workmen Accommodation are enquiry-only again from 2026-12-10 (package unconfirmed).
    // The Compact Workforce Site package and the Standalone Sleeping Cabin are enquiry-only from their
    // launch (owner, 2026-12-15), and so are the 120 × 24 ft G+2 Labour Colony (owner, 2026-12-16) and the
    // 40 × 10 ft Prefab Toilet & Shower Block, the Prefab Workmen Dining Hall and the Site Induction &
    // Training Cabin (owner, 2026-12-17).
    expect(models.filter((m) => m.price === null).map((m) => m.sku)).toEqual([
      "POC-SITC-3012",
      "POC-SC-SECAB",
      "POC-CCR-CUSTOM",
      "POC-PTSB-4010",
      "POC-LC-120G2",
      "POC-CWS",
      "POC-WA-G1",
      "POC-WDH",
      "POC-SSC",
    ]);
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
      const shown = [m.name, m.size ?? "", m.construction ?? "", m.bestFor, m.imageAlt].join(" | ");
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

  it("badges every image Concept view or Reference image unless it is a recorded photograph of that model or the owner asked for no badge", () => {
    for (const [id, [file, source]] of Object.entries({ ...VERIFIED_MODEL_PHOTOS, ...UNBADGED_MODEL_IMAGES })) {
      const m = models.find((x) => x.id === id)!;
      expect(source.length).toBeGreaterThan(10);
      // A stale entry (the card image changed) would silently unlabel a different picture.
      expect({ id, card: imageFileBasename(m.image) }).toEqual({ id, card: file });
    }
    for (const id of Object.keys(UNBADGED_MODEL_IMAGES)) expect(id in VERIFIED_MODEL_PHOTOS).toBe(false);
    for (const m of models) {
      const verified = m.id in VERIFIED_MODEL_PHOTOS;
      const unbadged = m.id in UNBADGED_MODEL_IMAGES;
      expect({ sku: m.sku, label: m.imageLabel }).toEqual({
        sku: m.sku,
        label: verified || unbadged ? undefined : getImageSourceLabel(m.image),
      });
      if (unbadged) {
        // No badge, and the alt claims nothing either: it names the model, never "Photograph of".
        expect(m.imageAlt.startsWith(m.name)).toBe(true);
        expect(m.imageAlt).not.toMatch(/Concept view|Reference image|Photograph|Illustrative/);
      } else if (!verified) {
        expect([CONCEPT_VIEW_LABEL, REFERENCE_IMAGE_LABEL]).toContain(m.imageLabel);
        expect(m.imageAlt.startsWith(`${m.imageLabel} for the `)).toBe(true);
        expect(m.imageAlt).not.toMatch(/Illustrative/);
      }
    }
    // No card image is a verified photograph yet (owner, 2026-12-08): every card is badged, including
    // the Container Site Office (POC-CSO-4010) as a "Reference image" — except the Prefab Porta Cabin,
    // whose image the owner asked to show with no text on it (2026-12-15).
    // The Site Induction & Training Cabin's new card joined it on 2026-12-17 (owner: no AI, real or
    // reference wording).
    expect(Object.keys(UNBADGED_MODEL_IMAGES)).toEqual(["23", "55"]);
    expect(models.filter((m) => !m.imageLabel).map((m) => m.sku)).toEqual(["POC-PC-PPCB", "POC-SITC-3012"]);
    expect(models.find((m) => m.sku === "POC-CSO-4010")?.imageLabel).toBe(REFERENCE_IMAGE_LABEL);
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
