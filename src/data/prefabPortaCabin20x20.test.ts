import { describe, it, expect } from "vitest";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products, getProductDetailPath } from "./products";
import { getCommerce, getKeySpecs, isPurchasable } from "./productCommerce";
import { sellPrice } from "../lib/pricing/gst";
import { INSTALLATION, INSTALLATION_NOT_COVERED } from "./shippingZones";
import { productPageTitleFor } from "./productPageTitles";
import { getProductSEO } from "./productSEO";
import { getImageAltText, getImageBadge, getProductGalleryNote } from "./productImageCaptions";
import { primaryImageFor, buildProductPageMetadata } from "../lib/seo/productPageMeta";
import { generateProductStructuredData } from "../lib/seo/structured-data";

/**
 * Prefab Porta Cabin, POC-PC-PPCB (owner brief, 2026-12-04): ₹3,30,400 incl. GST buys ONE
 * 20 × 20 ft (400 sq ft) cabin, two 20 × 10 ft modules joined together. Other sizes are made to
 * order and quoted separately. Heading, Shopping title, specification rows and caption are the
 * owner's text. The SKU, the submitted item ID and the price are unchanged.
 */
const SKU = "POC-PC-PPCB";
const TITLE = "Prefab Porta Cabin – 20 × 20 ft (400 sq ft)";
const IMAGE_PATH = "/images/products/prefab-porta-cabin-20x20-illustration.webp";
const IMAGE_URL = `https://portableofficecabin.com${IMAGE_PATH}`;

const product = products.find((p) => p.sku === SKU)!;
const commerce = getCommerce("23")!;

async function feedItem(sku: string): Promise<string | undefined> {
  const xml = await merchantFeedGET().text();
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    if (new RegExp(`<g:id>${sku}</g:id>`).test(m[1])) return m[1];
  }
  return undefined;
}
const field = (item: string, name: string) => new RegExp(`<g:${name}>([^<]*)</g:${name}>`).exec(item)?.[1];
const sha = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");

describe("Prefab Porta Cabin 20 × 20 ft listing (POC-PC-PPCB)", () => {
  it("keeps its identity and its one fixed price", () => {
    expect(product.id).toBe("23");
    expect(commerce.sku).toBe(SKU);
    expect(commerce.basePrice).toBe(280000);
    expect(sellPrice(commerce.basePrice)).toBe(330400);
    expect(isPurchasable("23")).toBe(true);
    expect(getProductDetailPath(product)).toBe("/products/prefab-porta-cabin");
  });

  it("states the priced size in the heading, the Shopping title and the key specs", () => {
    expect(commerce.h1Title).toBe(TITLE);
    expect(commerce.feedTitle).toBe(TITLE);
    expect(commerce.size).toBe("20 × 20 ft (400 sq ft)");
    expect(getKeySpecs(commerce).find((s) => s.label === "Size")?.value).toBe("20 × 20 ft (400 sq ft)");
    expect(productPageTitleFor(SKU)).toBe("Prefab Porta Cabin 20 × 20 ft (400 sq ft), Two Modules");
  });

  it("prints the configuration, then other sizes directly below it", () => {
    const lines = product.description.split("\n");
    expect(lines).toEqual([
      "Prefab porta cabin sold at one fixed price as a 20 × 20 ft (400 sq ft) cabin.",
      "Configuration: Two 20 × 10 ft modules joined to form one 20 × 20 ft cabin.",
      "Other sizes: Made to order and quoted separately.",
    ]);
  });

  it("has exactly the owner's six specification rows", () => {
    expect(product.specifications).toEqual([
      { label: "Overall size", value: "20 × 20 ft (400 sq ft)" },
      { label: "Module configuration", value: "Two joined 20 × 10 ft modules" },
      { label: "Wall panels", value: "Panel material and thickness are confirmed in the written quotation." },
      { label: "Flooring", value: "Floor base and finish are confirmed in the written quotation." },
      { label: "Doors, interior finishes and electrics", value: "Layout, materials and fittings are confirmed in the written quotation." },
      {
        label: "Foundation and installation",
        value: "Concrete pads are shown for illustration. Foundation and civil work are quoted separately. Installation costs extra.",
      },
    ]);
    // Every row reaches Google whole as a product_highlight (the feed cuts at 150 characters).
    for (const s of product.specifications) expect(`${s.label}: ${s.value}`.length).toBeLessThanOrEqual(150);
  });

  it("says the same as checkout about foundation and installation", () => {
    // Foundation and civil work are never in the price or in the installation option
    // (INSTALLATION_NOT_COVERED); installation is its own opt-in checkout line, not in the unit price.
    const row = product.specifications.find((s) => s.label === "Foundation and installation")!.value;
    expect(INSTALLATION_NOT_COVERED[0]).toMatch(/^Foundation and civil work are not part of the installation option; they are quoted separately\./);
    expect(row).toContain("Foundation and civil work are quoted separately.");
    expect(row).toContain("Installation costs extra.");
    expect(INSTALLATION.rate).toBeGreaterThan(0);
  });

  it("no longer describes the priced cabin as custom-sized or as a size range, nor repeats the removed claims", () => {
    const copy = [product.description, product.shortDescription, ...product.features, ...product.specifications.map((s) => `${s.label}: ${s.value}`), getProductSEO("23", product.name).description, commerce.size].join("\n");
    expect(/custom sizes?/i.test(copy)).toBe(false);
    expect(/8x10 ft to 20x40 ft|80–800 sq ft/.test(copy)).toBe(false);
    expect(/%/.test(copy)).toBe(false);
    expect(/\bPUF\b/.test(copy)).toBe(false);
    // The long-form section shows the same illustration. Its alt text no longer describes a glass
    // facade the picture does not have.
    const content = readFileSync("src/components/products/PrefabPortaCabinContent.tsx", "utf8");
    expect(/glass facade/i.test(content)).toBe(false);
    expect(content.includes('alt="Illustration of the 20 × 20 ft Prefab Porta Cabin: two joined modules')).toBe(true);
  });

  it("uses the two-module illustration as the one lead image on the page, og:image and JSON-LD, with no visible text under or on it", () => {
    expect(product.images).toEqual([IMAGE_PATH]);
    expect(primaryImageFor(product)).toBe(IMAGE_PATH);
    // Owner, 2026-12-15: no text below the cabin image: no gallery note and no on-image badge
    // ("Concept view" / "Reference image"). Only the hidden alt text describes it.
    expect(getProductGalleryNote("prefab-porta-cabin")).toBeUndefined();
    expect(getImageBadge(IMAGE_PATH)).toBeUndefined();
    expect(getImageAltText(IMAGE_PATH)).toMatch(/^Illustration of the 20 × 20 ft Prefab Porta Cabin: /);

    const meta = buildProductPageMetadata(product, getProductDetailPath(product));
    const og = (meta.openGraph as { images?: Array<{ url: string }> } | undefined)?.images?.[0]?.url;
    expect(og).toBe(IMAGE_URL);

    const ld = generateProductStructuredData({
      id: product.id,
      name: commerce.h1Title,
      description: getProductSEO("23", product.name).description,
      images: [IMAGE_PATH],
      sku: product.sku,
      slug: "prefab-porta-cabin",
    }) as { name?: string; sku?: string; image?: string[]; offers?: { price?: string | number; priceCurrency?: string } };
    expect(ld.name).toBe(TITLE);
    expect(ld.sku).toBe(SKU);
    expect(ld.image).toEqual([IMAGE_URL]);
    expect(Number(ld.offers?.price)).toBe(330400);
    expect(ld.offers?.priceCurrency).toBe("INR");
  });

  it("the public image is a byte-for-byte copy of the website illustration, under its own name", () => {
    const copy = sha(`public${IMAGE_PATH}`);
    expect(copy).toBe(sha("src/assets/products/prefab-porta-cabin-exterior.webp"));
    // The older public file of the same base name is a different picture (one small room). It stays
    // as it is for the promotion pages.
    expect(copy).not.toBe(sha("public/images/products/prefab-porta-cabin-exterior.webp"));
  });

  it("feeds the same ID, title, price, link and image to Google Shopping", async () => {
    const item = await feedItem(SKU);
    expect(item).toBeTruthy();
    expect(field(item!, "title")).toBe(TITLE);
    expect(field(item!, "price")).toBe("330400.00 INR");
    expect(field(item!, "link")).toBe("https://portableofficecabin.com/products/prefab-porta-cabin");
    expect(field(item!, "image_link")).toBe(IMAGE_URL);
    expect(item!.includes("<g:additional_image_link>")).toBe(false);
    expect(field(item!, "availability")).toBe("in_stock");
    expect(field(item!, "description")).toBe(
      "Prefab porta cabin sold at one fixed price as a 20 × 20 ft (400 sq ft) cabin. Configuration: Two 20 × 10 ft modules joined to form one 20 × 20 ft cabin. Other sizes: Made to order and quoted separately.",
    );
    expect(/custom sizes?/i.test(item!)).toBe(false);
  });
});
