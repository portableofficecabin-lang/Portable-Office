import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { isSingleStorey, optionAreaPerFloorSqFt, optionLabel, quoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { portableCabinRangeModels } from "./portableCabinRange";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { STANDALONE_SLEEPING_CABIN_FAQS } from "@/components/products/StandaloneSleepingCabinContent";

/**
 * Standalone Sleeping Cabin (id 49, POC-SSC): the owner's page copy and three images, 2026-12-15.
 *
 * Owner decisions the page rests on:
 *   - a dedicated page; the Labour Hutments page is linked once for larger camps;
 *   - start with the "Request a Site Quote" button (enquiry-only: no cart, no JSON-LD offer, no feed item);
 *   - "Show both prices": 20 × 10 ft ₹1,69,920 and 30 × 10 ft ₹2,54,880 including GST, display only, with
 *     the footnote "Ex-works base price including GST. Bunks and lockers are quoted separately.";
 *   - images shown one at a time in the gallery with alt text and no visible caption or label.
 * The owner's internal pricing notes are not published anywhere.
 */

const ID = "49";
const SKU = "POC-SSC";
const SLUG = "standalone-sleeping-cabin";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** The owner's image order: front corner, full side, bunk-and-locker interior (the floor plan was not supplied). */
const GALLERY = [
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-front-corner.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-side.webp",
  "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-interior.webp",
];

const INTRO =
  "A single-room, insulated sleeping cabin for small crews at construction sites, farms, pumping stations and other project locations. Choose the 20 × 10 ft model for 4–6 people or the 30 × 10 ft model for 6–8 people. Bunk and locker layouts can be quoted to suit your crew.";

const product = getProductById(ID)!;
const content = readFileSync(join(process.cwd(), "src/components/products/StandaloneSleepingCabinContent.tsx"), "utf8");
const singleTable = readFileSync(join(process.cwd(), "src/components/products/SingleStoreyPriceOptionsTable.tsx"), "utf8");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Standalone Sleeping Cabin (POC-SSC): a dedicated, enquiry-only page", () => {
  it("is its own catalogue product with a stable identity and URL", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: "Standalone Sleeping Cabin",
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
  });

  it("cannot be bought online and never enters the Merchant feed", async () => {
    const c = getCommerce(ID)!;
    expect({ sku: c.sku, kind: c.kind, priceConfirmed: c.priceConfirmed, basePrice: c.basePrice }).toEqual({
      sku: SKU,
      kind: "product",
      priceConfirmed: false,
      basePrice: 0,
    });
    expect(c.showIndicativePrice).toBeUndefined();
    expect(isPurchasable(ID)).toBe(false);
    expect(isOutrightSale(ID)).toBe(false);
    expect(feedEligible().some((x) => x.id === ID || x.sku === SKU)).toBe(false);
    // No legacy catalogue price either: every figure on the page comes from quoteOnlyPriceOptions.ts.
    expect(product.price).toBeUndefined();
    expect(product.priceLabel).toBeUndefined();
    const xml = await merchantFeedGET().text();
    expect(xml).not.toContain(SKU);
    expect(xml).not.toContain(SLUG);
  });

  it("uses one H1, a <title> that matches the commerce title, and the owner's introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe("Standalone Sleeping Cabin for 4–8 People");
    expect(seo.h1).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within the site inventory's 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Standalone Sleeping Cabin: 20 × 10 ft and 30 × 10 ft");
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("claims only its own search intent (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    expect(seo.keywords.split(",")[0].trim()).toBe("standalone sleeping cabin");
    expect(seo.keywords).not.toMatch(/bunk\s*house|hutment|workmen|labour colony|labor colony/i);
    // No other product page targets "sleeping cabin".
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      expect({ id: p.id, hit: /sleeping cabin/i.test(`${other.title} ${other.keywords} ${other.h1 ?? ""}`) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("describes its use, not the Portable Cabins office line", () => {
    expect(getProductApplication(product.categorySlug, SLUG)).toBe(
      "Sleeping rooms for small crews at construction sites, farms, pumping stations and other project locations",
    );
  });
});

describe("Standalone Sleeping Cabin: the owner's size table and approved prices (display only)", () => {
  const options = quoteOnlyPriceOptions(SKU, isPurchasable(ID))!;

  it("lists both sizes with the owner's figures and the approved GST-inclusive base prices", () => {
    expect(isSingleStorey(options)).toBe(true);
    expect(
      options.options.map((o) => ({
        size: optionLabel(o),
        area: `${optionAreaPerFloorSqFt(o).toLocaleString("en-IN")} sq ft`,
        sleeps: o.sleeps,
        price: o.basePrice === undefined ? null : formatINR(sellPrice(o.basePrice)),
        layout: o.layout,
      })),
    ).toEqual([
      { size: "20 × 10 ft", area: "200 sq ft", sleeps: "4–6 people", price: "₹1,69,920", layout: "Two or three double bunks for a small crew" },
      {
        size: "30 × 10 ft",
        area: "300 sq ft",
        sleeps: "6–8 people",
        price: "₹2,54,880",
        layout: "Three or four double bunks, or a six-person layout with space for a small table",
      },
    ]);
    // Stored ex-GST in whole rupees: ₹720 per sq ft before GST for both sizes.
    expect(options.options.map((o) => o.basePrice! / optionAreaPerFloorSqFt(o))).toEqual([720, 720]);
  });

  it("says what the price is and covers, with the approved footnote instead of the draft's 'subject to approval'", () => {
    expect(options.priceNote).toBe("Ex-works base price including GST. Bunks and lockers are quoted separately.");
    expect(options.includes).toBe("Each base price covers the cabin and its standard electrical fittings.");
    expect(options.quotedSeparately).toBe("Sanitation, civil base work, transport and on-site placement are outside the base price.");
    const all = JSON.stringify(options);
    expect(all).not.toMatch(/proposed|subject to approval/i);
  });

  it("shows the prices only while the cabin is not sold online", () => {
    expect(quoteOnlyPriceOptions(SKU, true)).toBeUndefined();
  });

  it("renders the owner's columns, the layout under each size, and the note directly below, with no buy path", () => {
    const headers = [...singleTable.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    // The price column's heading is per product (priceLabel); this cabin keeps "Base price including GST".
    expect(headers).toEqual(["Size", "Floor area", "Sleeps with optional bunks", "{priceLabel}"]);
    expect(singleTable).toContain('const priceLabel = priceOptions.priceLabel ?? "Base price including GST";');
    expect(options.priceLabel).toBeUndefined();
    // "Suggested layout: " is one text node, then the layout, as before the label became per product.
    expect(singleTable).toMatch(/\{`\$\{priceOptions\.layoutLabel \?\? "Suggested layout"\}: `\}\s*\{option\.layout\}/);
    expect(options.layoutLabel).toBeUndefined();
    expect(singleTable).toMatch(/<\/table>\s*<p[^>]*>\{priceOptions\.priceNote\}<\/p>/);
    expect(singleTable).toContain('<thead className="hidden sm:table-header-group">');
    expect(singleTable).not.toMatch(/addToCart|useCart|BuyNowCTA|<Button|<Link|href="\/contact"/);
  });

  it("states no delivery window: the quotation confirms it", () => {
    expect(quoteOnlyDeliveryNote(SKU, isPurchasable(ID))).toBe("Dispatch and delivery estimates are confirmed in your quotation.");
  });
});

describe("Standalone Sleeping Cabin: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Inside the cabin",
      "Both sizes use an MS frame, insulated sandwich-panel walls, a sloped sheet roof and a cement-board floor with a vinyl finish.",
      "The standard cabin includes a lockable steel door, mesh-screened windows, a fan, LED lights, sockets and an MCB distribution board.",
      "The 20 × 10 ft cabin provides a compact sleeping room with windows on both long sides for cross-ventilation.",
      "The 30 × 10 ft cabin adds a third bay, which can accommodate another bunk or leave room for a small table, depending on the layout.",
      "Optional bunks and lockers can be fitted at the factory.",
      "Delivery and site preparation",
      "Share your site PIN code, truck access details and proposed placement area when requesting a quote.",
      "Transport, unloading, placement and any base preparation are confirmed separately for your site.",
      "The cabin has a dedicated sleeping layout.",
      "Use existing site washrooms and cooking facilities or request a separate portable toilet cabin.",
      "For larger crews or multiple rows of rooms, see our",
      "Request a Site Quote",
      "Frequently asked questions",
    ];
    let at = -1;
    for (const s of sentences) {
      const i = text.indexOf(s, at + 1);
      expect({ s, found: i > at }).toEqual({ s, found: true });
      at = i;
    }
  });

  it("has the owner's two FAQs", () => {
    expect(STANDALONE_SLEEPING_CABIN_FAQS.map((f) => [f.q, f.a])).toEqual([
      ["Does the cabin have a toilet?", "The cabin is designed as a sleeping room. A separate portable toilet cabin can be quoted if the site needs one."],
      [
        "Can I extend the 20 ft cabin to 30 ft later?",
        "Each size has a fixed-length welded frame. If your crew grows, you can add a second cabin alongside the first, subject to available site space.",
      ],
    ]);
  });

  it("links once to the Labour Hutments page, whose URL resolves, and sends the quote button to the contact page", () => {
    expect(content.match(/getProductDetailPath\(LABOUR_HUTMENTS\)/g)).toHaveLength(1);
    expect(content).toContain('getProductById("24")');
    expect(getProductDetailPath(getProductById("24")!)).toBe("/products/labor-hutments");
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("repeats no price and offers no buy path", () => {
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("is rendered on this product's page only", () => {
    const view = readFileSync(join(process.cwd(), "src/views/ProductDetailServer.tsx"), "utf8");
    expect(view.match(/<StandaloneSleepingCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><StandaloneSleepingCabinContent /></div>}`);
  });
});

describe("Standalone Sleeping Cabin: images", () => {
  it("shows the owner's three views in the owner's order, whole (2:1 views in the 4:3 frame)", () => {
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
      // The owner's draft alts named things the views do not show.
      expect({ src, unseen: /end door|three window|overhang|ceiling fan/i.test(alt!) }).toEqual({ src, unseen: false });
      // The exterior views do not show which model they are, so no alt states a size.
      expect({ src, size: /\d+\s*[×x]\s*\d+/.test(alt!) }).toEqual({ src, size: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });

  it("puts the cabin in the portable cabin range under Worker Accommodation, with no price on its card", () => {
    const model = portableCabinRangeModels(products).find((m) => m.sku === SKU)!;
    expect(model).toBeDefined();
    expect({ group: model.group, price: model.price, name: model.name }).toEqual({
      group: "worker-accommodation",
      price: null,
      name: "Standalone Sleeping Cabin for 4–8 People",
    });
  });
});
