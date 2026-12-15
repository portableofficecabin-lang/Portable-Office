import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import * as cityPagesModule from "./cityPages";
import { productGalleryNotes, getSizeGalleryNote } from "./productImageCaptions";
import {
  CONCEPT_VIEW_LABEL,
  REFERENCE_IMAGE_LABEL,
  SHOW_IMAGE_LABELS,
  visibleImageCaption,
  visibleImageLabel,
} from "./productImageDisclosure";

/**
 * Owner, 2026-12-15: "i dont want any label below the picture" (the "Concept view" / "Reference
 * image" labels of #440, #442 and #444). The labels stay recorded; SHOW_IMAGE_LABELS turns their
 * display off everywhere, and visibleImageCaption() takes the label words out of captions and notes
 * while keeping every tip and what-is-included sentence.
 */
const LABEL_WORDS = /concept views?|reference images?|reference photos?/i;
const ROOT = process.cwd();

/** Every image caption on the city pages: any object with an image `src` and a `caption`. */
function cityImageCaptions(): string[] {
  const out: string[] = [];
  const seen = new Set<unknown>();
  const walk = (o: unknown) => {
    if (!o || typeof o !== "object" || seen.has(o)) return;
    seen.add(o);
    if (Array.isArray(o)) return o.forEach(walk);
    const r = o as Record<string, unknown>;
    if (typeof r.src === "string" && typeof r.caption === "string") out.push(r.caption);
    Object.values(r).forEach(walk);
  };
  walk(cityPagesModule);
  return out;
}

const SENTENCE = /(?<=[.!?])\s+(?=[A-Z0-9“"‘'(])/;

describe("image labels are off (owner, 2026-12-15)", () => {
  it("shows no badge: the switch is off and both labels resolve to nothing", () => {
    expect(SHOW_IMAGE_LABELS).toBe(false);
    expect(visibleImageLabel(CONCEPT_VIEW_LABEL)).toBeUndefined();
    expect(visibleImageLabel(REFERENCE_IMAGE_LABEL)).toBeUndefined();
    expect(visibleImageLabel(undefined)).toBeUndefined();
  });

  it("takes the label words out of a caption and keeps the rest", () => {
    const cases: Array<[string, string | undefined]> = [
      ["Reference image", undefined],
      ["Concept view.", undefined],
      ["Concept view: empty interior. Racks are fitted only where quoted.", "Empty interior. Racks are fitted only where quoted."],
      ["Reference image — the glazed side. Shelves and stock are shown for illustration and are not in the price.", "The glazed side. Shelves and stock are shown for illustration and are not in the price."],
      ["Concept view of the cargo doors. Check the seals.", "The cargo doors. Check the seals."],
      ["Concept view, not a completed project: a two-storey concept with a glass-fronted dining container.", "A two-storey concept with a glass-fronted dining container."],
      ["Concept view, shown with optional furniture. Finishes follow the approved specification.", "Shown with optional furniture. Finishes follow the approved specification."],
      ["Overhead concept view. Plan room for both doors to open.", "Overhead view. Plan room for both doors to open."],
      ["Rear reference image. Window positions follow the approved layout.", "Rear view. Window positions follow the approved layout."],
      ["A serving ledge under a lockable rolling shutter, shown in a concept view. The front is agreed in its layout.", "A serving ledge under a lockable rolling shutter. The front is agreed in its layout."],
      ["Double cargo doors with four locking bars. Concept view.", "Double cargo doors with four locking bars."],
      ["Concept view. Top-down render. Keep a clear margin around the unit.", "Top-down view. Keep a clear margin around the unit."],
      ["Concept view, not a photograph taken in BTM Layout.", undefined],
      ["Concept view, also used on our JP Nagar page. It was not photographed in Mathikere and does not show a delivered unit.", undefined],
      ["Reference images of container delivery and conversions. Conversions are quoted separately from this unit.", "Container delivery and conversions. Conversions are quoted separately from this unit."],
      ["Images marked “Reference image” show our construction, not the 25 ft × 14 ft unit sold on this page.", "The images show our construction, not the 25 ft × 14 ft unit sold on this page."],
      ["A finished cabin in the yard, after inspection and before loading.", "A finished cabin in the yard, after inspection and before loading."],
      ["", undefined],
      [undefined as unknown as string, undefined],
    ];
    for (const [caption, shown] of cases) expect({ caption, shown: visibleImageCaption(caption) }).toEqual({ caption, shown });
  });

  it("city pages: no image caption shows a label, and every other sentence is kept word for word", () => {
    const captions = cityImageCaptions();
    expect(captions.length).toBeGreaterThan(700);
    for (const caption of captions) {
      const shown = visibleImageCaption(caption);
      if (shown === undefined) continue;
      expect({ caption, label: LABEL_WORDS.test(shown) }).toEqual({ caption, label: false });
      expect({ caption, starts: /^[A-Z0-9“"(]/.test(shown) }).toEqual({ caption, starts: true });
      for (const sentence of caption.split(SENTENCE)) {
        if (/concept|reference image|reference photo|render|photograph|delivered unit|not taken/i.test(sentence)) continue;
        expect({ caption, sentence, kept: shown.includes(sentence) }).toEqual({ caption, sentence, kept: true });
      }
    }
  });

  it("city pages: no footer disclaimer calls the images concept views or reference images", () => {
    // Owner, 2026-12-15: the footer sentence saying the images are "concept views and reference
    // images" went from all 127 pages that had it; wording about the pictured configuration stayed.
    const pages = cityPagesModule.CITY_PAGES;
    expect(pages.length).toBeGreaterThan(170);
    for (const p of pages) {
      expect({ slug: p.slug, label: LABEL_WORDS.test(p.disclaimer ?? "") }).toEqual({ slug: p.slug, label: false });
    }
    const kept: Array<[string, string]> = [
      ["portable-cabin-in-jigani", "the solar panels, furniture and landscaping shown are not included unless listed in the quotation"],
      ["container-office-in-bagalkot", "the doors, windows, wall, ceiling and floor finishes supplied follow the approved specification and quotation"],
      ["shipping-container-frazer-town", "the window shown is a modification, not a feature of a standard cargo container"],
      ["portable-cabin-kaggadasapura", "the roof deck and staircase they show are design options, not standard items"],
      ["portable-shop-indiranagar", "do not show the apparel, gallery or grooming layouts described"],
      ["shipping-container-ramamurthy-nagar", "the glazing, lining, lights and air conditioner they show are not part of a plain storage container"],
    ];
    for (const [slug, phrase] of kept) {
      const disclaimer = pages.find((p) => p.slug === slug)?.disclaimer ?? "";
      expect({ slug, kept: disclaimer.includes(phrase) }).toEqual({ slug, kept: true });
    }
  });

  it("product gallery notes: no label wording, and what-is-included facts stay", () => {
    for (const [slug, note] of Object.entries(productGalleryNotes)) {
      const shown = visibleImageCaption(note) ?? "";
      expect({ slug, label: LABEL_WORDS.test(shown) }).toEqual({ slug, label: false });
    }
    const shown = (slug: string) => visibleImageCaption(productGalleryNotes[slug]) ?? "";
    expect(shown("portable-shop-cabin")).toBe("Shelves and stock shown inside are not included in the price.");
    expect(shown("vip-container-office")).toContain("furniture shown is a paid add-on");
    expect(shown("steel-portable-cabin")).toContain("furniture shown inside is not included");
    expect(shown("luxury-prefab-villa-g-1-floors")).toBe("The landscaping, pool and furniture shown are not part of the listed specification.");
    expect(shown("container-office")).toContain("not the 25 ft × 14 ft unit sold on this page");
    expect(shown("ms-container-office-cabin")).toMatch(/^The cabin shown may differ in size and layout/);
    expect(shown("porta-cabin")).toBe(productGalleryNotes["porta-cabin"]);
    expect(shown("security-cabin")).toBe(productGalleryNotes["security-cabin"]);
    // Notes that only said where the pictures came from leave no note at all.
    expect(visibleImageCaption(productGalleryNotes["container-cafe-restaurant"])).toBeUndefined();
    expect(visibleImageCaption(productGalleryNotes["refurbished-20ft-shipping-container"])).toBeUndefined();
  });

  it("size-page gallery notes carry no label wording either", () => {
    for (const confirmed of [true, false]) {
      for (const addition of [undefined, "Safety grills are included as standard. Some concept views may omit them."]) {
        const shown = visibleImageCaption(getSizeGalleryNote("container-office", "20 ft × 10 ft", confirmed, addition)) ?? "";
        expect(LABEL_WORDS.test(shown)).toBe(false);
        expect(shown).toContain("What the unit includes is set out in its specifications.");
      }
    }
  });

  it("product-page captions written in the page components lose their label opening", () => {
    for (const file of ["ContainerCafeRestaurantContent.tsx", "PortableShopCabinContent.tsx"]) {
      const source = readFileSync(join(ROOT, "src/components/products", file), "utf8");
      const captions = [...source.matchAll(/caption(?:=|:\s*)"([^"]+)"/g)].map((m) => m[1]);
      expect(captions.length).toBeGreaterThanOrEqual(4);
      for (const caption of captions) {
        const shown = visibleImageCaption(caption) ?? "";
        expect({ file, caption, label: LABEL_WORDS.test(shown), empty: !shown }).toEqual({ file, caption, label: false, empty: false });
      }
    }
  });

  it("no page hard-codes a visible label, and every badge goes through the switch", () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (path.endsWith(".tsx")) files.push(path);
      }
    };
    walk(join(ROOT, "src"));
    walk(join(ROOT, "app"));
    for (const file of files) {
      const source = readFileSync(file, "utf8");
      expect({ file, hardCoded: />\s*(Concept view|Reference image)\s*</.test(source) }).toEqual({ file, hardCoded: false });
    }
    for (const file of [
      "src/components/products/ProductCard.tsx",
      "src/components/products/ProductGallery.tsx",
      "src/components/products/PortableCabinRange.tsx",
      "src/components/home/FeaturedProducts.tsx",
      "src/views/ProductDetailServer.tsx",
      "src/views/Marketplace.tsx",
      "src/views/SEOPromotionPage.tsx",
      "src/components/products/SecurityCabinContent.tsx",
    ]) {
      expect({ file, gated: readFileSync(join(ROOT, file), "utf8").includes("visibleImageLabel(") }).toEqual({ file, gated: true });
    }
  });
});
