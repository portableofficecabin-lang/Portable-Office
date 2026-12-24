import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  MAX_COMPARE,
  CONFIRM_CONFIGURATION,
  DESCRIBED_MODEL_IMAGES,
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

/**
 * The 28 cards on the range page on 2026-12-17, each pinned to its group and to whether it shows an online
 * price or "Request a quote". A pin of the existing cards, not a census: a NEW model needs no line here
 * (its own page test checks its group and price, and the rules below cover every card), so pages built on
 * parallel branches never collide on this list. Was a total and five group counts that every new page had
 * to edit. Change a pin only when the owner moves or re-prices that card.
 */
const PINNED_CARDS: Readonly<Record<string, readonly [group: string, price: "online" | "quote"]>> = {
  "POC-SOC-SPOC": ["office-site", "online"],
  "POC-PC-PREFAB": ["office-site", "online"],
  "POC-PC-PPCB": ["office-site", "online"],
  "POC-PC-CABPORT": ["office-site", "online"],
  "POC-SOC-MFR": ["office-site", "online"],
  "POC-PC-20EX": ["office-site", "online"],
  "POC-PC-OFFICE": ["office-site", "online"],
  "POC-SOC-CSPO": ["office-site", "online"],
  "POC-SOC-20ST": ["office-site", "online"],
  "POC-PC-MSPC": ["office-site", "online"],
  "POC-CSO-4010": ["office-site", "online"],
  "POC-PC-PORTA": ["office-site", "online"],
  "POC-DRDC-2010": ["office-site", "quote"],
  "POC-SC-6GD": ["security", "online"],
  "POC-SC-SECAB": ["security", "quote"],
  "POC-PSC-1010": ["shops", "online"],
  "POC-CCR-CUSTOM": ["shops", "quote"],
  "POC-PT-4UT": ["toilets", "online"],
  "POC-PTSB-4010": ["toilets", "quote"],
  "POC-LH-WORKER": ["worker-accommodation", "online"],
  "POC-LH-STAFF": ["worker-accommodation", "online"],
  "POC-PC-40BH": ["worker-accommodation", "online"],
  "POC-LC-PREFAB": ["worker-accommodation", "online"],
  "POC-LC-120G2": ["worker-accommodation", "quote"],
  "POC-CWS": ["worker-accommodation", "quote"],
  "POC-WA-G1": ["worker-accommodation", "quote"],
  "POC-WDH": ["worker-accommodation", "quote"],
  "POC-SSC": ["worker-accommodation", "quote"],
};

describe("/products/portable-cabin range cards (owner brief, 2026-12-03)", () => {
  it("keeps every pinned card in its group, priced online or 'Request a quote' as pinned", () => {
    for (const [sku, [group, price]] of Object.entries(PINNED_CARDS)) {
      const m = models.find((x) => x.sku === sku);
      expect({ sku, group: m?.group, price: m && (m.price === null ? "quote" : "online") }).toEqual({ sku, group, price });
    }
    // Every card, pinned or new, sits in one of the five groups.
    const groups: string[] = RANGE_GROUPS.map((g) => g.id);
    for (const m of models) expect({ sku: m.sku, inAGroup: groups.includes(m.group) }).toEqual({ sku: m.sku, inAGroup: true });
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
    // Which existing cards say "Request a quote" is pinned in PINNED_CARDS (Security Cabin and Workmen
    // Accommodation enquiry-only again from 2026-12-10; the enquiry-only pages launched 2026-12-15 to 12-17).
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
    for (const [id, [file, alt, source]] of Object.entries(DESCRIBED_MODEL_IMAGES)) {
      const m = models.find((x) => x.id === id)!;
      expect(source.length).toBeGreaterThan(10);
      expect({ id, card: imageFileBasename(m.image) }).toEqual({ id, card: file });
      expect({ id, verified: id in VERIFIED_MODEL_PHOTOS, unbadged: id in UNBADGED_MODEL_IMAGES }).toEqual({ id, verified: false, unbadged: false });
      // A description of the picture, after the model's name, that claims nothing about how it was made.
      expect({ id, alt: m.imageAlt }).toEqual({ id, alt });
      expect(alt.startsWith(`${m.name} with `)).toBe(true);
      expect(alt).not.toMatch(/Concept view|Reference image|Photograph|photo|Illustrative|render|AI\b|generated/i);
    }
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
        if (!(m.id in DESCRIBED_MODEL_IMAGES)) expect(m.imageAlt.startsWith(`${m.imageLabel} for the `)).toBe(true);
        expect(m.imageAlt).not.toMatch(/Illustrative/);
      }
    }
    // No card image is a verified photograph yet (owner, 2026-12-08): every card is badged, including
    // the Container Site Office (POC-CSO-4010) as a "Reference image" — except the Prefab Porta Cabin,
    // whose image the owner asked to show with no text on it (2026-12-15).
    expect(Object.keys(UNBADGED_MODEL_IMAGES)).toEqual(["23"]);
    // One card has a described alt (Container Coffee Shop, owner 2026-12-24); every other badged card keeps the
    // default "<badge> for the <name>".
    expect(Object.keys(DESCRIBED_MODEL_IMAGES)).toEqual(["77"]);
    expect(models.filter((m) => m.imageLabel && !m.imageAlt.startsWith(`${m.imageLabel} for the `)).map((m) => m.sku)).toEqual(["POC-CCS-2010"]);
    expect(models.filter((m) => !m.imageLabel).map((m) => m.sku)).toEqual(["POC-PC-PPCB"]);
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
