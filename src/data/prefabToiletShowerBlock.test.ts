import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { categories, getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { resolveCategoryLanding } from "./categoryLandings";
import { categorySpecRows } from "./categorySpecTables";
import { portableCabinRangeModels } from "./portableCabinRange";
import {
  LAYOUT_PRICE_LABEL,
  layoutChooserView,
  layoutEnquiryName,
  layoutPriceInclGst,
  quoteOnlyLayoutPrices,
  skusWithQuoteOnlyLayoutPrices,
} from "./quoteOnlyLayoutPrices";
import { quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { generateProductStructuredData } from "@/lib/seo/structured-data";
import {
  PREFAB_TOILET_SHOWER_BLOCK_FAQS,
  PREFAB_TOILET_SHOWER_BLOCK_INCLUDED,
} from "@/components/products/PrefabToiletShowerBlockContent";

/**
 * Prefab Toilet & Bathroom Block for Labour Camps (id 53, POC-PTSB-4010): the owner's page copy and three images,
 * 2026-12-17.
 *
 * Owner decisions the page rests on:
 *   - a dedicated, enquiry-only page with "Request a Site Quote" (no cart, no JSON-LD offer, no feed item),
 *     the selected layout passed into the enquiry form;
 *   - "Approve both as written": the toilet-only layout at ₹7,02,100 and the toilet-plus-shower layout at
 *     ₹7,61,100 including 18% GST, with the owner's fixture schedule, display only;
 *   - "Use all 3": the long side with both entrances, the men's interior and the overhead view, with alt
 *     text and no visible label, caption or note (owner rule, 2026-12-15).
 * The GST breakdown and any price comparison are not published anywhere.
 */

const ID = "53";
const SKU = "POC-PTSB-4010";
const SLUG = "prefab-toilet-shower-block-40x10";
const H1 = "Prefab Toilet & Bathroom Block for Labour Camps";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** The order the owner chose: both entrances, the men's section inside, the roof from above. */
const GALLERY = [
  "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-side.webp",
  "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-interior.webp",
  "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-roof.webp",
];

const INTRO =
  "A single 400 sq ft prefab washroom block with separate men’s and ladies’ sections. Each section has its own entrance at the opposite end of the block, with a full-height partition between the two. Choose a toilet-only layout or a toilet-plus-shower layout for crews that need to wash and change after a shift.";

/** The toilet category's second intro paragraph as it read before this listing joined the category. */
const TOILET_INTRO_BEFORE =
  "One configuration is sold online at a fixed price that includes 18% GST, shown in the table below. Other formats, such as single-seat units, bathing blocks or a toilet attached to an office or accommodation cabin, are built to order. Our portable toilet cabin guide explains the types, and the enquiry form below takes your requirement.";

/** Every ₹ figure the page may show: the two approved GST-inclusive layout prices, nothing else. */
const APPROVED_PRICES = ["₹7,02,100", "₹7,61,100"];

const product = getProductById(ID)!;
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const content = read("src/components/products/PrefabToiletShowerBlockContent.tsx");
const chooser = read("src/components/products/QuoteOnlyLayoutChooser.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>\s*([^<]*?)\s*<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Prefab Toilet & Bathroom Block for Labour Camps (POC-PTSB-4010): a dedicated, enquiry-only page", () => {
  it("is its own catalogue product with a stable identity and URL, filed under Portable Toilet Cabins", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: H1,
      category: "portable-toilet-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    // Appended after every product that existed when it was added, so no existing product moved. (Not
    // "last": later listings append after it.)
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "50"));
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
    // No legacy catalogue price either: every figure on the page comes from quoteOnlyLayoutPrices.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
  });

  it("its Product JSON-LD carries no offer, price or availability", () => {
    const ld = generateProductStructuredData({
      id: ID,
      name: H1,
      description: INTRO,
      sku: SKU,
      slug: SLUG,
      category: product.category,
    }) as Record<string, unknown>;
    expect(ld.offers).toBeUndefined();
    expect(JSON.stringify(ld)).not.toMatch(/"price"|InStock|"priceCurrency"|702100|761100|595000|645000/);
  });

  it("uses one H1, a <title> that matches the commerce title, and the owner's introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(H1);
    expect(seo.h1).toBe(H1);
    // The rendered <title> is the commerce title: no brand suffix, within the site inventory's 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Prefab Toilet & Bathroom Block, 40 × 10 ft, Men’s & Ladies’");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("claims only its own search intent (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    expect(seo.keywords.split(",")[0].trim()).toBe("prefab toilet and bathroom block");
    // "portable toilet", "toilet cabin" and the 4-unit block belong to the 4-unit page, the category and the city pages.
    expect(seo.keywords).not.toMatch(/portable toilet|toilet cabin|4[ -]unit|four[ -]unit/i);
    expect(`${seo.title} ${seo.h1}`).not.toMatch(/portable toilet/i);
    // No other product page targets a shower block or a toilet-and-shower block.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const hit = /shower block|toilet (and|&) shower/i.test(`${other.title} ${other.keywords} ${other.h1 ?? ""}`);
      expect({ id: p.id, hit }).toEqual({ id: p.id, hit: false });
    }
  });

  it("describes its use from the owner's copy, not the toilet category's events-and-parks line", () => {
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Site crews that need separate men’s and ladies’ washrooms, with showers to wash and change after a shift",
    );
  });

  it("states no dispatch window and no steel grade (built to brief; freight for 40 ft units is unconfirmed)", () => {
    const c = getCommerce(ID)!;
    const chips = Object.fromEntries(getKeySpecs(c).map((s) => [s.label, s.value]));
    expect(chips.Size).toBe("40 × 10 ft (400 sq ft)");
    expect(chips.Delivery).toBe("Confirmed in your written quotation");
    expect(JSON.stringify(chips)).not.toMatch(/IS 513|IS 2062|working days|free/i);
  });
});

describe("Prefab Toilet & Bathroom Block for Labour Camps: the owner's layouts and approved prices (display only)", () => {
  const layoutPrices = quoteOnlyLayoutPrices(SKU, isPurchasable(ID))!;

  it("are set for this block, and are its only price records", () => {
    // Not pinned to "this block only": quoteOnlyDisplayRules.test.ts holds every SKU with layout prices to
    // the enquiry-only rule, so a later page with layouts never has to edit this list (2026-12-17).
    expect(skusWithQuoteOnlyLayoutPrices()).toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyPackagePrice(SKU, false)).toBeUndefined();
  });

  it("lists both layouts with the owner's fixture schedule and the approved GST-inclusive base prices", () => {
    expect(layoutPrices.heading).toBe("Choose your layout");
    expect(LAYOUT_PRICE_LABEL).toBe("Base price incl. 18% GST");
    expect(
      layoutPrices.layouts.map((l) => ({
        name: l.name,
        sections: l.sections.map((s) => [s.label, s.fixtures]),
        price: layoutPriceInclGst(l),
        enquiry: layoutEnquiryName(l),
      })),
    ).toEqual([
      {
        name: "Toilet-only",
        sections: [
          ["Men’s section", "4 WCs, 2 urinals, 2 washbasins"],
          ["Ladies’ section", "4 WCs, 2 washbasins"],
        ],
        price: "₹7,02,100",
        enquiry: "Toilet-only layout",
      },
      {
        name: "Toilet-plus-shower",
        sections: [
          ["Men’s section", "3 WCs, 2 urinals, 3 showers, 2 washbasins"],
          ["Ladies’ section", "3 WCs, 3 showers, 2 washbasins"],
        ],
        price: "₹7,61,100",
        enquiry: "Toilet-plus-shower layout",
      },
    ]);
    // Stored ex-GST in whole rupees, like every basePrice.
    expect(layoutPrices.layouts.map((l) => l.basePrice)).toEqual([595_000, 645_000]);
  });

  it("carries the owner's note, not the draft's internal workings", () => {
    expect(layoutPrices.priceNote).toBe("Prices are ex-works. Fixture quantities are subject to confirmation on the final layout.");
    const all = JSON.stringify(layoutPrices);
    expect(all).not.toMatch(/proposed|subject to approval|SAMAN|ex-GST|1,07,100|1,16,100/i);
  });

  it("shows the prices only while the block is not sold online", () => {
    expect(quoteOnlyLayoutPrices(SKU, true)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(undefined, false)).toBeUndefined();
  });

  it("hands the client chooser display strings only, never the stored pre-GST figures (its props are in the HTML)", () => {
    const v = layoutChooserView(layoutPrices);
    expect(v).toEqual({
      heading: "Choose your layout",
      priceLabel: "Base price incl. 18% GST",
      priceNote: "Prices are ex-works. Fixture quantities are subject to confirmation on the final layout.",
      layouts: [
        { id: "toilet-only", name: "Toilet-only", sections: layoutPrices.layouts[0].sections, price: "₹7,02,100", enquiryName: "Toilet-only layout" },
        { id: "toilet-plus-shower", name: "Toilet-plus-shower", sections: layoutPrices.layouts[1].sections, price: "₹7,61,100", enquiryName: "Toilet-plus-shower layout" },
      ],
    });
    expect(JSON.stringify(v)).not.toMatch(/basePrice|595|645/);
    // The chooser takes the type only: no pricing code or stored figure reaches the client bundle.
    expect(chooser).toContain('import type { QuoteOnlyLayoutChooserView } from "@/data/quoteOnlyLayoutPrices";');
    expect(chooser).not.toMatch(/sellPrice|formatINR|basePrice|@\/lib\/pricing/);
    expect(view).toContain("view={layoutChooserView(layoutPrices)}");
  });

  it("is a radio choice of layouts whose quote button passes the selected layout into the enquiry form, with no buy path", () => {
    expect(chooser.startsWith('"use client";')).toBe(true);
    expect(chooser).toContain('type="radio"');
    expect(chooser).toContain('name="quote-only-layout"');
    expect(chooser).toContain("designOption={selected.enquiryName}");
    expect(chooser).toContain("Request a Site Quote <ChevronRight");
    // The first layout is selected on the server and the client alike.
    expect(chooser).toContain("useState(layouts[0]?.id)");
    // The note directly follows the button.
    expect(chooser).toMatch(/<\/Button>\s*<p[^>]*>\{priceNote\}<\/p>/);
    expect(chooser).not.toMatch(/addToCart|useCart|BuyNowCTA|href="\/checkout"|href="\/cart"/);
  });

  it("replaces the 'Contact us for pricing' box on this product only", () => {
    expect(view.match(/<QuoteOnlyLayoutChooser\b/g)).toHaveLength(1);
    expect(view).toContain("const layoutPrices = quoteOnlyLayoutPrices(commerce?.sku, buyable);");
    expect(view).toContain(") : layoutPrices ? (");
  });
});

describe("Prefab Toilet & Bathroom Block for Labour Camps: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "What’s included",
      ...PREFAB_TOILET_SHOWER_BLOCK_INCLUDED,
      "Delivery and site connections",
      "The base price covers the block and the fixtures in the agreed layout.",
      "Transport, unloading and placement on a prepared level base, the water tank and stand, hot-water equipment, and external water and waste connections are quoted separately.",
      "Share your delivery PIN code, expected users for each section, preferred layout, and available water and drainage connections so we can confirm the fixture arrangement and prepare your site quote.",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("lists what is included, in the owner's words", () => {
    expect([...PREFAB_TOILET_SHOWER_BLOCK_INCLUDED]).toEqual([
      "Separate entrances, enclosed WC cubicles, and a full-height partition between the men’s and ladies’ sections.",
      "Factory-fitted plumbing and electricals, including lighting, exhaust fans, and an MCB distribution board.",
      "Washable lower wall finishes and waterproof flooring sloped toward trapped floor drains.",
      "High-level ventilation with privacy screening.",
      "On the shower layout, individual shower cubicles with doors, hooks, and floor drainage.",
    ]);
  });

  it("has the owner's two FAQs", () => {
    expect(PREFAB_TOILET_SHOWER_BLOCK_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can the men’s and ladies’ sections be different sizes?",
        "Yes. The partition and fixture arrangement can be adjusted at the quotation stage. Each section keeps its own entrance.",
      ],
      [
        "Does the price include the water tank or septic tank?",
        "The base price covers the factory-fitted plumbing inside the block. Water storage, the tank stand, and septic or sewer connections are quoted for your site.",
      ],
    ]);
  });

  it("repeats no price and offers no buy path", () => {
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PrefabToiletShowerBlockContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PrefabToiletShowerBlockContent /></div>}`);
  });

  it("puts no price in its catalogue text, which other pages show too (related tiles, the category spec table)", () => {
    const catalogueText = JSON.stringify({
      d: product.description,
      s: product.shortDescription,
      specs: product.specifications,
      f: product.features,
    });
    expect(catalogueText).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
    const rows = categorySpecRows("portable-toilet-cabins", [{ id: ID, name: H1, path: `/products/${SLUG}` }]);
    expect(rows).toHaveLength(1);
    expect(rows[0].specs.map((s) => s.label)).toEqual([
      "Dimensions",
      "Floor Area",
      "Sections",
      "Toilet-only Layout",
      "Toilet-plus-shower Layout",
      "Plumbing and Electricals",
      "Finishes",
      "Ventilation",
      "Quoted Separately",
    ]);
  });

  it("publishes no ₹ figure other than the two approved layout prices", () => {
    const sources = [
      read("src/data/quoteOnlyLayoutPrices.ts"),
      chooser,
      content,
      JSON.stringify(product),
      JSON.stringify(getProductSEO(ID, product.name)),
    ].join("\n");
    const rupees = [...new Set(sources.match(/₹[\d,]+/g) ?? [])].sort();
    expect(rupees.filter((r) => !APPROVED_PRICES.includes(r))).toEqual([]);
  });
});

describe("Portable Toilet Cabins category: the enquiry-only block is not counted as sold online", () => {
  it("names the block as supplied on enquiry and still counts one configuration sold online", () => {
    const landing = resolveCategoryLanding("portable-toilet-cabins", products, categories)!;
    expect(landing.intro[1]).toBe(
      "One configuration is sold online at a fixed price that includes 18% GST, shown in the table below. " +
        "The Prefab Toilet & Bathroom Block for Labour Camps is supplied on enquiry: the layout, fixtures, delivery and site connections are confirmed in a written quotation. " +
        "Other formats, such as single-seat units, bathing blocks or a toilet attached to an office or accommodation cabin, are built to order. " +
        "Our portable toilet cabin guide explains the types, and the enquiry form below takes your requirement.",
    );
    expect(landing.intro.join(" ")).not.toMatch(/2 configurations are sold online/);
  });

  it("reads word for word as before when no enquiry-only listing is in the category", () => {
    const landing = resolveCategoryLanding("portable-toilet-cabins", products.filter((p) => p.id !== ID), categories)!;
    expect(landing.intro[1]).toBe(TOILET_INTRO_BEFORE);
  });
});

describe("Prefab Toilet & Bathroom Block for Labour Camps: images", () => {
  it("shows the owner's three views in the order the owner chose, whole (3:1 and 2:1 views in the 4:3 frame)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves each view with the AI source type in its XMP", () => {
    for (const src of GALLERY) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const bytes = readFileSync(file).toString("latin1");
      expect({ src, ai: bytes.includes(AI_SOURCE) }).toEqual({ src, ai: true });
      expect({ src, notPhoto: bytes.includes("AI-generated image, not a photograph.") }).toEqual({ src, notPhoto: true });
    }
  });

  it("gives each view alt text that names only what it shows, never a photo, and no visible label or caption", () => {
    for (const src of GALLERY) {
      const alt = getImageAltText(src);
      expect({ src, hasAlt: typeof alt === "string" && alt.length > 40 }).toEqual({ src, hasAlt: true });
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render/i.test(alt!) }).toEqual({ src, photoOrLabel: false });
      // No size and no fixture count: the interior view shows three urinals where the owner's layouts list two.
      expect({ src, size: /\d+\s*[×x]\s*\d+|sq ft/.test(alt!) }).toEqual({ src, size: false });
      expect({ src, count: /\b(two|three|four|five|six|[2-9])\s+(urinal|wc|cubicle|shower|washbasin)/i.test(alt!) && !/two washbasins/i.test(alt!) }).toEqual({
        src,
        count: false,
      });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });

  it("puts the block in the portable cabin range under Toilets, with no online price on its card", () => {
    // model.price is the ONLINE price; the range card draws the display "Starting from" figure itself
    // (PortableCabinRange.tsx, enquiryCardPrices.ts), so the range data is unchanged.
    const model = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(model).toBeDefined();
    expect({ group: model.group, price: model.price, name: model.name }).toEqual({
      group: "toilets",
      price: null,
      name: H1,
    });
  });
});
