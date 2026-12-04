import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { products, getProductDetailPath } from "./products";
import { getCommerce, getKeySpecs, isPurchasable } from "./productCommerce";
import { feedExclusionFor } from "./merchantFeedPolicy";
import { sellPrice } from "@/lib/pricing/gst";
import { buildProductPageMetadata } from "@/lib/seo/productPageMeta";
import { getProductSEO } from "./productSEO";

/**
 * Workmen Accommodation (POC-WA-G1, id 39), owner brief 2026-12-04.
 *
 * No quotation, floor plan, job card or production record states what the ₹23,60,000 price buys,
 * and no document supports a BIS, NBC 2016, BOCW Act, EHS/ESG, wind-speed, zinc-coating or seismic
 * claim for this build. These checks keep those claims off the page, its metadata and the text its
 * Product JSON-LD reads, and keep the custom-camp worker range away from the fixed price.
 */
const UNSUPPORTED_CLAIM = /\bBIS\b|\bNBC\b|\bBOCW\b|\bEHS\b|\bESG\b|\d\s*m\/s\b|\bgsm\b|[Ss]eismic/;
const WORKER_RANGE = /50\s*(?:[-–]|to)\s*500/;

const product = products.find((p) => p.id === "39")!;
const commerce = getCommerce("39")!;
const pageSource = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
/** The Product JSON-LD description (ProductDetailServer passes productSEO.description). */
const jsonLdDescription = getProductSEO("39", product.name).description;

describe("Workmen Accommodation (POC-WA-G1)", () => {
  it("keeps its identity and fixed GST-inclusive price, and stays out of the Merchant feed", () => {
    expect({
      sku: commerce.sku,
      basePrice: commerce.basePrice,
      payable: sellPrice(commerce.basePrice),
      purchasable: isPurchasable("39"),
    }).toEqual({ sku: "POC-WA-G1", basePrice: 2000000, payable: 2360000, purchasable: true });
    // Held until the owner supplies the package (size, floors, rooms, beds, fittings) and a matching photo.
    expect(feedExclusionFor("POC-WA-G1")).toBeDefined();
  });

  it("makes no unsupported compliance or engineering claim in its record, page or metadata", () => {
    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    const texts: Record<string, string> = {
      description: product.description,
      shortDescription: product.shortDescription ?? "",
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      features: (product.features ?? []).join(" | "),
      feedTitle: commerce.feedTitle,
      size: commerce.size ?? "",
      jsonLdDescription,
      metaTitle: String(meta.title ?? ""),
      metaDescription: String(meta.description ?? ""),
      page: pageSource,
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, claim: text.match(UNSUPPORTED_CLAIM)?.[0] ?? null }).toEqual({ where, claim: null });
    }
  });

  it("shows no worker range beside the price, in its metadata or in the text its JSON-LD reads", () => {
    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    const chips = getKeySpecs(commerce).map((c) => `${c.label}: ${c.value}`).join(" | ");
    const texts: Record<string, string> = {
      keySpecs: chips,
      feedTitle: commerce.feedTitle,
      description: product.description,
      jsonLdDescription,
      specifications: (product.specifications ?? []).map((s) => `${s.label}: ${s.value}`).join(" | "),
      metaTitle: String(meta.title ?? ""),
      metaDescription: String(meta.description ?? ""),
    };
    for (const [where, text] of Object.entries(texts)) {
      expect({ where, range: WORKER_RANGE.test(text) }).toEqual({ where, range: false });
    }
    // The JSON-LD description is the visible description, word for word.
    expect(jsonLdDescription).toBe(product.description);
  });

  it("puts worker ranges and turnkey camp contents only in the quoted-separately section", () => {
    const start = pageSource.indexOf('id="custom-camps"');
    expect(start).toBeGreaterThan(-1);
    // The data arrays that section renders, and the FAQ answers, are the only other places allowed.
    const jsx = pageSource.slice(pageSource.indexOf("return ("));
    const customSection = jsx.slice(jsx.indexOf('id="custom-camps"'), jsx.indexOf("</section>", jsx.indexOf('id="custom-camps"')));
    expect(customSection).toContain("Quoted Separately");
    expect(customSection).toContain("customCampFeatures.map");
    expect(customSection).toContain("accommodationTypes.map");
    const outside = jsx.replace(customSection, "");
    expect({ rangeOutsideCustomSection: WORKER_RANGE.test(outside) }).toEqual({ rangeOutsideCustomSection: false });
  });
});
