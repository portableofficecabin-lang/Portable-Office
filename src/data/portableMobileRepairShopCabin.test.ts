import { describe, it, expect } from "vitest";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES, visibleImageCaption } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { sellPrice } from "@/lib/pricing/gst";
import {
  MOBILE_REPAIR_SHOP_DELIVERY,
  MOBILE_REPAIR_SHOP_FAQS,
  MOBILE_REPAIR_SHOP_LAYOUT,
  MOBILE_REPAIR_SHOP_SIZE_ROWS,
  MOBILE_REPAIR_SHOP_WHERE_IT_FITS,
} from "@/components/products/PortableMobileRepairShopCabinContent";

/**
 * Portable Mobile Repair Shop Cabin, 10 × 10 ft (id 71, POC-MRS-1010): the owner's page copy and images,
 * 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 71, SKU POC-MRS-1010, enquiry-only with "Request a Site Quote" and
 *     outside the Merchant feed, focus terms portable mobile repair shop, mobile phone repair cabin and
 *     prefab electronics repair shop, alt text matched to the selected images, and no visible gallery label;
 *   - owner, 2026-12-19, "Match the pictures": the L-shaped bench, drawers, pedestal, hook rail, display
 *     window and glazed door, canopy, steps, sliding side window, wood-grain interior and swivel chair the
 *     pictures show; the copy's service counter, slatwall with track lighting and roller shutter become
 *     options; one gallery note names the tools, test equipment and phone cases the price leaves out;
 *   - owner, 2026-12-19, "Approve, show ₹1,87,620", after the comparison with the only live 10 × 10 ft
 *     listing (the fed Portable Shop Cabin, POC-PSC-1010);
 *   - owner, 2026-12-19, "All 4: order 2, 4, 3, 1": the front corner, the interior, the front, the back;
 *   - owner, 2026-12-19, "Portable Cabins → Shops": the copy's "Commercial" does not exist on the site.
 * Only the GST-inclusive price is published: the tax breakdown and the price comparison in the copy's
 * internal pricing note stay off the page.
 */

const ID = "71";
const SKU = "POC-MRS-1010";
const SLUG = "portable-mobile-repair-shop-cabin";
const H1 = "Portable Mobile Repair Shop Cabin, 10 × 10 ft";
const TITLE = "Portable Mobile Repair Shop Cabin, 10 × 10 ft, Glass Front";

/** The owner's order: front corner (the cleaned -v2 copy since 2026-12-22), interior, front, back. */
const GALLERY = [
  "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front-corner-v2.webp",
  "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-interior.webp",
  "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front.webp",
  "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-rear.webp",
];

/** The unedited front corner: no longer shown, kept on disk so no link to it breaks. */
const UNEDITED_MAIN = "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front-corner.webp";

/** SHA-256 of the simple WebP rebuilt from each served file's VP8 data (src/test/webpAiSource.ts): the owner's dropped
 *  files (4), (3) and (1), byte for byte, and in first place the cleaned front corner (2026-12-22), re-encoded once at
 *  the same size from the owner's original (2). Every served file adds only the IPTC AI source type. */
const GALLERY_SHA256 = [
  "5b3578a6b102184f9db0481efa7bf4a5580226f5d594751b8b072d85239e84c7",
  "37de3b4d37f1998b03d51e0f11b28a42046dbbb8906385aed33f20e8803ef53b",
  "a8e363c639b93c952c74381ae9a012128522f911518c6cf5e556d49c44089640",
  "5cc16723a761d4a642ae809d594f85139ffd39683db32e998565c8f591a84b38",
];

const INTRO =
  "This 10 × 10 ft fitted cabin combines an accessory display, lockable handset storage and a dedicated phone repair bench. Customers can drop off handsets and browse accessories inside the glazed door while the technician works at the L-shaped bench. The glazed door locks after hours.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PortableMobileRepairShopCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");
const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;

describe("Portable Mobile Repair Shop Cabin (POC-MRS-1010): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the portable cabins", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: H1,
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the Laundry Room Cabin (62) and the Farm Stay Cottage (59), so every existing product
    // keeps its position. Relative, not "last": ids 63–70 (each on its own branch) may merge either side.
    for (const earlier of ["62", "59"]) {
      expect(products.findIndex((p) => p.id === earlier)).toBeGreaterThan(-1);
      expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === earlier));
    }
  });

  it("has its own SKU, and leaves the fed 10 × 10 ft Portable Shop Cabin exactly as it was", () => {
    expect(SKU.startsWith("POC-PSC")).toBe(false);
    expect(products.filter((p) => p.sku.startsWith("POC-MRS"))).toHaveLength(1);
    const shop = getCommerce("48")!;
    expect({ sku: shop.sku, basePrice: shop.basePrice, priceConfirmed: shop.priceConfirmed, kind: shop.kind }).toEqual({
      sku: "POC-PSC-1010",
      basePrice: 150000,
      priceConfirmed: true,
      kind: "product",
    });
    expect(isPurchasable("48")).toBe(true);
    expect(feedEligible().some((x) => x.sku === "POC-PSC-1010")).toBe(true);
    expect(getProductSEO("48", getProductById("48")!.name).title).not.toBe(TITLE);
  });

  it("cannot be bought online and never enters the Merchant feed", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice }).toEqual({
      sku: SKU,
      kind: "custom",
      priceConfirmed: false,
      basePrice: 0,
    });
    expect(c.showIndicativePrice).toBeUndefined();
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((x) => x.id === ID || x.sku === SKU)).toBe(false);
    // No legacy catalogue price either: the one figure on the page comes from quoteOnlyPackagePrices.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
    expect(xml).not.toMatch(/phone repair|mobile repair|electronics repair/i);
  });

  it("uses the owner's H1 and meta title, the meta description matched to the pictures, and the introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(H1);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(TITLE);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "10 × 10 ft portable phone repair shop with a glass front, accessory display, anti-static repair bench and lockable storage. ₹1,87,620 incl. GST.",
    );
    expect([...seo.description].length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets phone, mobile and electronics repair terms only, which no other product page targets (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead, in its order.
    expect(keywords.slice(0, 3)).toEqual(["portable mobile repair shop", "mobile phone repair cabin", "prefab electronics repair shop"]);
    expect(keywords).toHaveLength(10);
    expect(new Set(keywords).size).toBe(keywords.length);
    for (const k of keywords) {
      expect({ k, ownTerm: /\b(phone|mobile|electronics) repair\b/i.test(k) }).toEqual({ k, ownTerm: true });
      // Terms other pages own, including the other new pages being built beside this one.
      expect({
        k,
        otherTerm:
          /shop cabin|portable shop\b|kiosk|showroom|retail|portable cabin|porta cabin|container|office|workshop|maintenance|salon|parlou?r|ticket|billing|weigh\s?bridge|cctv|monitoring|first[- ]aid|medical|electrical control|switchgear|panel room|glass[- ]front/i.test(
            k,
          ),
      }).toEqual({ k, otherTerm: false });
    }
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /\b(mobile|phone|electronics) (phone )?repair\b/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("10 × 10 ft (100 sq ft)");
    // kind "custom" hides the "Pan-India Delivery · Dispatch …" line, the shipping-terms modal and the Steel Grade row.
    expect(view).toContain('const isBuiltToBrief = commerce?.kind === "custom";');
    expect(read("src/components/products/ProductActions.tsx")).toContain('getCommerce(product.id)?.kind !== "custom"');
    expect(quoteOnlyDeliveryNote(SKU, false)).toBeUndefined();
    const chips = getKeySpecs(c);
    expect(chips.find((s) => s.label === "Range")?.value).toBe("Portable Cabins");
    // Short words only in the Best For chip (it breaks a long word mid-word on a 320 px phone).
    for (const word of (chips.find((s) => s.label === "Best For")?.value ?? "").split(/\s+/)) {
      expect({ word, short: word.length <= 9 }).toEqual({ word, short: true });
    }
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "First mobile phone repair outlets, service points beside electronics stores, and repair-and-accessories outlets at malls, markets, tech parks and bus stands",
    );
  });

  it("states no certification, warranty or lifespan, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life)\b/i);
    // Standards in capitals only: the copy's "period is 2–3 weeks" is not an Indian Standard.
    expect(own).not.toMatch(/\b(BIS|NBC|ISO|IS \d+)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark|reference price|images\.openai/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // No brand of phone, tool or equipment.
    expect(own).not.toMatch(/apple|iphone|samsung|xiaomi|redmi|oppo|vivo|oneplus|realme|hakko|weller|quick\b/i);
    // The one place named is the owner's own yard, in the copy's price sentence (price box and delivery section).
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore", "Bangalore"]);
  });
});

describe("Portable Mobile Repair Shop Cabin: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹1,87,620", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(159_000);
    expect(sellPrice(price.basePrice)).toBe(187_620);
    expect(packagePriceInclGst(price)).toBe("₹1,87,620");
    expect(packagePriceLine(price)).toBe("Base price · ₹1,87,620 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words matched to the pictures", () => {
    expect(price.covers).toBe(
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including the glass front, canopy, side window, entrance steps, accessory display, repair bench and storage. Tools, soldering equipment, POS machine and split AC are customer-supplied or quoted as options.",
    );
    expect(price.quotedSeparately).toBe("Transport, lifting, placement and plinth work are quoted for your location.");
    // The price box and the delivery section say the same thing.
    expect(MOBILE_REPAIR_SHOP_DELIVERY.delivery).toBe(`${price.covers} ${price.quotedSeparately}`);
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the cabin is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price, the GST rate and the lighting's colour temperature", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price, the GST rate, and the copy's 4,000 K lighting. An allowlist, so the test never has to
    // spell out a figure that must stay off the site (the owner's tax breakdown and price comparison).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["159_000", "159000", "1,87,620", "187620", "187_620", "18%", "4,000"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PortableMobileRepairShopCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment:
        read("src/data/quoteOnlyPackagePrices.ts").split('"POC-MRS-1010"')[0].split("Portable Mobile Repair Shop Cabin (id 71)")[1] ?? "",
      commerceRecordComment:
        read("src/data/productCommerce.ts").split('id: "71", sku: "POC-MRS-1010"')[0].split("PORTABLE MOBILE REPAIR SHOP CABIN")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "71",')[0].split("PORTABLE MOBILE REPAIR SHOP CABIN")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"71": {')[0].split("Portable Mobile Repair Shop Cabin (id 71)")[1] ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    expect(sources.commerceRecordComment.length).toBeGreaterThan(100);
    expect(sources.productRecordComment.length).toBeGreaterThan(100);
    expect(sources.seoRecordComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Portable Mobile Repair Shop Cabin: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and base price",
      "Layout and included fit-out",
      "Where it fits",
      "Delivery and site quotation",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const h of headings) {
      const i = ownSource.indexOf(h, at + 1);
      expect({ h, found: i > at }).toEqual({ h, found: true });
      at = i;
    }
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("has the copy's size table, with the L-shaped bench in the standard layout", () => {
    expect(MOBILE_REPAIR_SHOP_SIZE_ROWS).toEqual([
      { label: "External size", value: "10 × 10 ft" },
      { label: "Gross footprint", value: "100 sq ft" },
      { label: "Standard layout", value: "One technician’s L-shaped repair bench, accessory display and lockable storage" },
    ]);
    expect(spec("Standard Layout")).toBe(MOBILE_REPAIR_SHOP_SIZE_ROWS[2].value);
    expect(spec("External Dimensions")).toBe("10 × 10 ft");
    expect(spec("Gross Footprint")).toBe("100 sq ft");
  });

  it("matches the pictures: the counter, slatwall and shutter are options only, and nothing else names a fitting the pictures do not show", () => {
    expect(MOBILE_REPAIR_SHOP_LAYOUT.map((a) => a.lead)).toEqual([
      "Glass frontage",
      "Accessory display",
      "Repair bench",
      "Handset and parts storage",
    ]);
    expect(MOBILE_REPAIR_SHOP_LAYOUT[0].text).toBe(
      "An aluminium-framed toughened-glass display window over a solid lower panel and a full-height glazed door at one side, under a bracketed canopy with an LED light and power provision for signage. Two chequer-plate steps lead up to the door, and a sliding window is fitted in the side wall.",
    );
    expect(MOBILE_REPAIR_SHOP_LAYOUT[1].text).toBe(
      "A hook rail on slotted wall uprights above the bench, for cases, chargers, cables and earphones.",
    );
    expect(MOBILE_REPAIR_SHOP_LAYOUT[2].text).toBe(
      "An L-shaped bench along the side and rear walls, with an anti-static mat and earth point, an articulated lamp, a parts organiser and a socket on a dedicated circuit for a soldering station.",
    );
    expect(MOBILE_REPAIR_SHOP_LAYOUT[3].text).toBe(
      "Lockable drawers under the bench and a four-drawer pedestal for customer handsets, open shelves under the bench for parts, and one technician’s swivel chair.",
    );
    // The three fittings the pictures do not show are options, in the Options row only.
    const options = spec("Options")!;
    expect(options).toBe(
      "Split AC, a glass-top service counter, a 7 ft slatwall with track lighting, a full-width roller shutter, a second technician’s chair, brand-colour cladding, a laptop bench extension or a 10 × 12 ft configuration",
    );
    // The side window the pictures show is standard, so it is no longer an option.
    expect(options).not.toMatch(/window/i);
    expect(spec("Side Window")).toBe("Sliding aluminium window in the side wall");
    expect(spec("Walls and Roof")).toBe("50 mm PUF-insulated sandwich panels with a wood-grain interior finish");
    // Everything else a buyer reads: none of the copy's lines the pictures do not show survives.
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({
        d: product.description,
        s: product.shortDescription,
        sp: product.specifications.filter((s) => s.label !== "Options"),
        f: product.features,
      }),
      `${seo.title} ${seo.h1} ${seo.description}`,
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      getProductGalleryNote(SLUG) ?? "",
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /counter|glass-top|slatwall|track light|shutter|stool|magnifier|six-drawer|six lockable|white interior|overhead|parts tray|cash drawer|card-machine|price board|6 ft|5 ft|7 ft/i,
    );
    expect(pageText).toMatch(/L-shaped/);
  });

  it("has the copy's where-it-fits and site-quote text word for word, and its specification rows", () => {
    expect(MOBILE_REPAIR_SHOP_WHERE_IT_FITS).toEqual([
      "Use it as a first mobile phone repair outlet, a service point beside an electronics store, or a repair-and-accessories outlet at a mall, market, tech park or bus stand. The frontage and display can be planned around the way customers approach the site.",
    ]);
    expect(MOBILE_REPAIR_SHOP_DELIVERY.siteQuote).toBe(
      "Share your delivery PIN code, plot layout, footpath-facing side and repair equipment list. We’ll confirm the frontage, bench, sockets and customer circulation in the layout. The indicative fabrication period is 2–3 weeks, subject to the agreed fit-out and production schedule.",
    );
    // The specification table, row for row (the size table's three rows, then the copy's rows).
    expect(product.specifications.map((s) => s.label)).toEqual([
      "External Dimensions",
      "Gross Footprint",
      "Standard Layout",
      "Height",
      "Structure",
      "Walls and Roof",
      "Floor",
      "Frontage",
      "Side Window",
      "Lighting and Power",
      "Cabling Provision",
      "Options",
    ]);
    expect(spec("Height")).toBe("9 ft external, approximately 8 ft internal clear height");
    expect(spec("Structure")).toBe("Mild-steel tubular frame with primer and enamel finish");
    expect(spec("Floor")).toBe("Steel chassis, cement fibre board and vinyl finish");
    expect(spec("Lighting and Power")).toBe(
      "4,000 K LED ceiling panel, fan, AC point, eight sockets, MCB board with RCD protection and a surge-protected bench strip",
    );
    expect(spec("Cabling Provision")).toBe("CCTV conduit at the front and POS conduit to the bench");
  });

  it("has the copy's five FAQs, in order", () => {
    expect(MOBILE_REPAIR_SHOP_FAQS.map((f) => f.q)).toEqual([
      "Is 100 sq ft enough for a phone repair business?",
      "Can customers come inside?",
      "Where are customer handsets stored?",
      "Can I use the cabin for laptop repairs?",
      "Can the cabin be moved later?",
    ]);
    expect(MOBILE_REPAIR_SHOP_FAQS[0].a).toContain("Ask about the 10 × 12 ft option if you need two work positions.");
    expect(MOBILE_REPAIR_SHOP_FAQS[4].a).toContain("The relocation quotation confirms site access, lifting, transport and reconnection.");
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PortableMobileRepairShopCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PortableMobileRepairShopCabinContent /></div>}`);
  });
});

describe("Portable Mobile Repair Shop Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 4:3 and nearly square)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("no longer shows the unedited front corner, which stays on disk with the AI source type", () => {
    expect(product.images).not.toContain(UNEDITED_MAIN);
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).not.toBe(UNEDITED_MAIN);
    const served = describeServedWebp(readFileSync(join(process.cwd(), "public", UNEDITED_MAIN)));
    expect(served.droppedSha256).toBe("f4a8ccd5609d8b3c106b772857fa56258393b97bdce3cae1c642d6eb72a88519");
    expect(served.xmp.includes(AI_DIGITAL_SOURCE_TYPE)).toBe(true);
  });

  it("serves the owner's pictures (the front corner as the cleaned copy), plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: GALLERY_SHA256[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("uses alt text matched to each view, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      // The copy's exterior alt, word for word.
      "10 × 10 ft mobile phone repair cabin with a glazed entrance and display window",
      // The copy's repair-bench alt, matched to the picture (a plain lamp arm, below the accessory rail).
      "Phone repair bench with an anti-static mat, lamp arm and lockable handset drawers, below an accessory display rail",
      "Repair bench and accessory display seen through the display window of the 10 × 10 ft phone repair cabin",
      "Plain rear wall of the 10 × 10 ft mobile phone repair cabin",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|real\b|visuali[sz]ation/i.test(alt) }).toEqual({
        src,
        photoOrLabel: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
  });

  it("carries one included-items note under the gallery, shown in full, with no label word", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe("The tools, test equipment and phone cases shown are not part of the standard price.");
    // The label filter keeps every word, so the sentence renders under the gallery.
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Portable Mobile Repair Shop Cabin: the portable cabin range card", () => {
  it("joins Shops (the owner's choice for the copy's 'Commercial') with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("shops");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: H1,
      size: "10 × 10 ft (100 sq ft)",
      construction: "Mild-steel frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
