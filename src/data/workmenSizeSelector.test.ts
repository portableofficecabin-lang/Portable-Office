import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { getImageAltText, getImageBadge } from "./productImageCaptions";
import {
  BLOCK_100X24_SECTION_IMAGES,
  BLOCK_120X24_SECTION_IMAGES,
  BLOCK_40X24_SECTION_IMAGES,
  BLOCK_80X24_SECTION_IMAGES,
  BLOCK_90X24_SECTION_IMAGES,
  WORKMEN_BLOCK_SIZES,
} from "./workmenAccommodationSizes";
import { WORKMEN_DEFAULT_SIZE_ID, WORKMEN_SIZE_SELECTOR_SKU, workmenSizeOptions } from "./workmenSizeSelector";
import { primaryImageFor } from "@/lib/seo/productPageMeta";

/**
 * The size selector on /products/workmen-accommodation (owner's brief, 2026-12-15): four cards, 40, 60,
 * 80 and 100 × 24 ft G+1, each with a representative image and a visible size label; one selected-size
 * state drives the card highlight, the main image, the thumbnails, the dimensions, the floor area, the
 * price and the size sent with the enquiry. Each size shows its
 * approved GST-inclusive base price (the 40 × 24 ft one since 2026-12-25), followed by the owner's note. Every size is
 * enquiry-only: checkout, payments, structured offers and the Merchant feed are unchanged. The owner's
 * 90 × 24 ft copy (2026-12-16) adds a fifth card, between 80 and 100, priced ₹33,02,820 including GST,
 * and the owner's 120 × 24 ft copy (same day) a sixth, after 100, priced ₹44,82,820 including GST.
 *
 * The click behaviour itself (each card, its image, the thumbnails, the 100 → 40 ft switch) is checked
 * in a browser on a production build; these tests pin the data and the component's contract.
 */
const ID = "39";
const SKU = "POC-WA-G1";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';
const PRICE_NOTE =
  "Base building price including GST. Freight, crane unloading and on-site stacking are extra and quoted separately based on the delivery PIN code and site access.";

const product = products.find((p) => p.id === ID)!;
const priceOptions = quoteOnlyPriceOptions(SKU, isPurchasable(ID));
const options = workmenSizeOptions({ sku: getCommerce(ID)?.sku, priceOptions, galleryImages: product.images as string[] })!;
const selectorSource = readFileSync(join(process.cwd(), "src/components/products/WorkmenSizeSelector.tsx"), "utf8");
const viewSource = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");

describe("Workmen Accommodation size selector", () => {
  it("lists the owner's six sizes in order, with their dimensions, floor areas, layout and prices", () => {
    expect(
      options.map(({ id, label, footprint, floors, areaPerFloor, totalArea, layout, price }) => ({
        id,
        label,
        footprint,
        floors,
        areaPerFloor,
        totalArea,
        layout: layout ?? null,
        price: price ?? null,
      })),
    ).toEqual([
      { id: "40x24-g1", label: "40 × 24 ft G+1", footprint: "40 × 24 ft", floors: "G+1", areaPerFloor: "960 sq ft", totalArea: "1,920 sq ft", layout: "Sleeping-only layout", price: "₹14,97,420" },
      { id: "60x24-g1", label: "60 × 24 ft G+1", footprint: "60 × 24 ft", floors: "G+1", areaPerFloor: "1,440 sq ft", totalArea: "2,880 sq ft", layout: null, price: "₹22,16,040" },
      { id: "80x24-g1", label: "80 × 24 ft G+1", footprint: "80 × 24 ft", floors: "G+1", areaPerFloor: "1,920 sq ft", totalArea: "3,840 sq ft", layout: null, price: "₹29,54,720" },
      { id: "90x24-g1", label: "90 × 24 ft G+1", footprint: "90 × 24 ft", floors: "G+1", areaPerFloor: "2,160 sq ft", totalArea: "4,320 sq ft", layout: null, price: "₹33,02,820" },
      { id: "100x24-g1", label: "100 × 24 ft G+1", footprint: "100 × 24 ft", floors: "G+1", areaPerFloor: "2,400 sq ft", totalArea: "4,800 sq ft", layout: null, price: "₹38,14,820" },
      { id: "120x24-g1", label: "120 × 24 ft G+1", footprint: "120 × 24 ft", floors: "G+1", areaPerFloor: "2,880 sq ft", totalArea: "5,760 sq ft", layout: null, price: "₹44,82,820" },
    ]);
    // The same keys and order as the size table and the price options, so nothing can drift apart.
    expect(options.map((o) => o.id)).toEqual(WORKMEN_BLOCK_SIZES.map((s) => s.id));
    expect(options.map((o) => o.id)).toEqual(priceOptions!.options.map((o) => o.id));
    expect(options.every((o) => o.configuration === "G+1 (ground floor + one upper floor)")).toBe(true);
    // The owner's note, word for word (shown directly below each confirmed price).
    expect(priceOptions!.priceNote).toBe(PRICE_NOTE);
  });

  it("uses each size's own images, its first one on the card, and every file keeps its AI provenance", () => {
    const byId = Object.fromEntries(options.map((o) => [o.id, o.images]));
    expect(byId).toEqual({
      "40x24-g1": [...BLOCK_40X24_SECTION_IMAGES],
      "60x24-g1": [...product.images],
      "80x24-g1": [...BLOCK_80X24_SECTION_IMAGES],
      "90x24-g1": [...BLOCK_90X24_SECTION_IMAGES],
      "100x24-g1": [...BLOCK_100X24_SECTION_IMAGES],
      "120x24-g1": [...BLOCK_120X24_SECTION_IMAGES],
    });
    // Every size has confirmed images today, so no card is text-only; no image belongs to two sizes.
    expect(options.every((o) => o.images.length > 0)).toBe(true);
    const all = options.flatMap((o) => o.images);
    expect(new Set(all).size).toBe(all.length);
    // Each served file is the WebP with its embedded AI metadata (IPTC digital source type), unchanged.
    for (const image of all) {
      const file = join(process.cwd(), "public", image);
      expect({ image, exists: existsSync(file) }).toEqual({ image, exists: true });
      const bytes = readFileSync(file);
      expect({ image, aiSource: bytes.toString("latin1").includes(AI_SOURCE) }).toEqual({ image, aiSource: true });
    }
  });

  it("shows every size's images without a caption, badge or image-source label, with descriptive alts (owner)", () => {
    // The gallery labels an image only when getImageBadge returns one (ProductDetailServer → imageMeta);
    // the owner asked for no "concept", "illustrative" or source label on these images.
    for (const image of options.flatMap((o) => o.images)) {
      const alt = getImageAltText(image) ?? "";
      expect({ image, badge: getImageBadge(image) ?? null, hasAlt: alt.length > 40, banned: alt.match(/concept|illustrat|photo/i)?.[0] ?? null }).toEqual({
        image,
        badge: null,
        hasAlt: true,
        banned: null,
      });
    }
  });

  it("gives a size without a confirmed image an empty image list (a text-only card)", () => {
    const withoutGallery = workmenSizeOptions({ sku: SKU, priceOptions, galleryImages: [] })!;
    expect(withoutGallery.find((o) => o.id === "60x24-g1")!.images).toEqual([]);
    // The component renders the image only when the size has one, and a text frame in the gallery's place.
    expect(selectorSource).toContain("const cardImage = size.images[0];");
    expect(selectorSource).toMatch(/\{cardImage && \(/);
    expect(selectorSource).toMatch(/selected\.images\.length > 0 \? \(\s*<ProductGallery/);
  });

  it("selects the 60 × 24 ft block on load, whose images are the product gallery, og:image and JSON-LD image", () => {
    expect(WORKMEN_DEFAULT_SIZE_ID).toBe("60x24-g1");
    const first = options.find((o) => o.id === WORKMEN_DEFAULT_SIZE_ID)!;
    expect(first.images).toEqual(product.images);
    expect(primaryImageFor(product)).toBe(first.images[0]);
    // The server and the client start from the same size (no hydration mismatch).
    expect(selectorSource).toContain("useState(defaultSizeId)");
    expect(viewSource).toContain("? { sizes: workmenSizeViews, defaultSizeId: WORKMEN_DEFAULT_SIZE_ID, radioGroupName: undefined }");
    expect(viewSource).toContain("defaultSizeId={sizeSelector.defaultSizeId}");
  });

  it("is shown only on the Workmen Accommodation page, and only while it is enquiry-only", () => {
    expect(WORKMEN_SIZE_SELECTOR_SKU).toBe(SKU);
    expect(isPurchasable(ID)).toBe(false);
    expect(workmenSizeOptions({ sku: "POC-LC-PREFAB", priceOptions, galleryImages: [] })).toBeUndefined();
    expect(workmenSizeOptions({ sku: undefined, priceOptions, galleryImages: [] })).toBeUndefined();
    // A purchasable SKU gets no price options, so no selector: its page shows its one fixed price.
    expect(workmenSizeOptions({ sku: SKU, priceOptions: quoteOnlyPriceOptions(SKU, true), galleryImages: [] })).toBeUndefined();
    expect(viewSource).toContain("const workmenSizeViews: WorkmenSizeView[] | undefined = workmenSizeOptions({");
    expect(viewSource).toMatch(/\{sizeSelector && priceOptions \? \(\s*<WorkmenSizeSelector/);
  });

  it("makes each card one control: a radio button inside its label, image included", () => {
    const card = selectorSource.slice(selectorSource.indexOf("<label"), selectorSource.indexOf("</label>"));
    expect(card).toContain('type="radio"');
    expect(card).toContain("checked={isSelected}");
    expect(card).toContain("onChange={() => setSelectedId(size.id)}");
    // The image and the visible size label are inside the same <label>, so a click on either selects it.
    expect(card.indexOf('type="radio"')).toBeLessThan(card.indexOf("<Image"));
    expect(card).toContain("{size.footprint}");
    expect(card).toContain("{size.floors}");
    expect(card).toContain("data-size-card={size.id}");
    // One group, so the arrow keys move between sizes.
    expect(selectorSource.match(/name=\{radioGroupName\}/g)?.length).toBe(1);
    // Workmen Accommodation passes no name, so its group keeps its original name.
    expect(selectorSource).toContain('radioGroupName = "workmen-accommodation-size",');
    expect(selectorSource).toContain("<legend");
  });

  it("drives the gallery, dimensions, area, price and enquiry from one selected-size state", () => {
    // One piece of size state; everything below reads `selected`.
    expect(selectorSource.match(/useState\(/g)?.length).toBe(2); // the size, and whether the enquiry form is open
    expect(selectorSource).toContain("const selected = sizes.find((size) => size.id === selectedId) ?? sizes[0];");
    // Switching sizes remounts the gallery on that size's first image; a thumbnail changes only the main image.
    expect(selectorSource).toMatch(/<ProductGallery\s+key=\{selected\.id\}\s+galleryImages=\{selected\.images\}\s+imageMeta=\{selected\.imageMeta\}/);
    expect(selectorSource).toContain("{`${selected.footprint} (outside footprint)`}");
    expect(selectorSource).toContain("{`${selected.areaPerFloor} per floor, ${selected.totalArea} in total (gross)`}");
    // A confirmed price, then the owner's note directly below it; a size without one says "Request a Site Quote".
    expect(selectorSource).toMatch(
      /selected\.price !== undefined \? \(\s*<>\s*<p[^>]*>\{priceLabel\}<\/p>\s*<p[^>]*>\{selected\.price\}<\/p>\s*<p[^>]*>\{priceNote\}<\/p>/,
    );
    // Workmen Accommodation's words unless a product sets its own (priceOptions.priceLabel / sizeLegend).
    expect(selectorSource).toContain('priceLabel = "Base price including GST",');
    expect(selectorSource).toContain('sizeLegend = "Choose a size",');
    expect(selectorSource).toMatch(/<legend[^>]*>\{sizeLegend\}<\/legend>/);
    expect(quoteOnlyPriceOptions("POC-WA-G1", false)?.priceLabel).toBeUndefined();
    expect(quoteOnlyPriceOptions("POC-WA-G1", false)?.sizeLegend).toBeUndefined();
    expect(selectorSource).toMatch(/\) : \(\s*<>\s*<p[^>]*>Price<\/p>\s*<p[^>]*>Request a Site Quote<\/p>/);
    // "Request a Site Quote" for every size, sending the selected size with the enquiry.
    expect(selectorSource).toContain("aria-label={`Request a Site Quote for the ${selected.label}`}");
    expect(selectorSource).toMatch(/>\s*Request a Site Quote <ChevronRight/);
    expect(selectorSource).toContain("designOption={selected.label}");
  });

  it("carries the owner's follow-up wording (2026-12-15): the 60 ft sentence, the base package, the 40 ft FAQ", () => {
    const page = readFileSync(join(process.cwd(), "src/components/products/WorkmenAccommodationContent.tsx"), "utf8");
    expect(page).toContain("The 60 × 24 ft G+1 is our 60 × 24 ft two-storey block for sleeping rooms and shared facilities");
    expect(page).not.toContain("our compact two-storey block");
    // The 40 × 24 ft section keeps the owner's own words.
    expect(page).toContain("The 40 × 24 ft G+1 is our compact two-storey sleeping block.");
    expect(page).toContain('q: "Can I add the 40 × 24 ft G+1 block to an existing site?"');
    expect(page).not.toContain("Can I add this block to an existing site?");
    // The base package: the owner's sentence, then the eight items as a list, in the selector panel.
    // The owner's 90 and 120 × 24 ft copy (2026-12-16) adds those priced blocks to the sentence, and the
    // owner's wording of 2026-12-25 the 40 × 24 ft one; the list is unchanged.
    expect(priceOptions!.includes).toBe("The listed base prices for the 40 × 24 ft, 60 × 24 ft, 80 × 24 ft, 90 × 24 ft, 100 × 24 ft and 120 × 24 ft blocks include the following:");
    expect(priceOptions!.includedItems).toEqual(["Steel frame", "Insulated panels", "Roof", "Doors", "Windows", "Fans", "Lights", "Wiring"]);
    const pkg = readFileSync(join(process.cwd(), "src/components/products/QuoteOnlyBasePackage.tsx"), "utf8");
    expect(pkg).toMatch(/<p className="text-foreground">\{includes\}<\/p>\s*\{includedItems && includedItems\.length > 0 && \(\s*<ul/);
  });

  it("offers no online purchase and hard-codes no price", async () => {
    expect(selectorSource).not.toMatch(/₹|addToCart|useCart|BuyNowCTA|razorpay|["'`]\/(?:cart|checkout)\b/i);
    // The prices come from the owner's price options through the site's GST arithmetic, nowhere else.
    const data = readFileSync(join(process.cwd(), "src/data/workmenSizeSelector.ts"), "utf8");
    expect(data).not.toMatch(/₹|\b\d{2},\d{2},\d{3}\b|\b\d{7}\b/);
    expect(data).toContain("formatINR(sellPrice(basePrice))");
    // Still out of the feed and the online catalogue.
    expect(feedEligible().some((c) => c.id === ID || c.sku === SKU)).toBe(false);
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(`<g:id>${SKU}</g:id>`);
    expect(xml).not.toMatch(/workmen-accommodation-(40|60|80|90|100|120)x24-g1-/);
  });
});
