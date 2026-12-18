import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductById, getProductDetailPath, products } from "./products";
import { feedEligible, getCommerce, getKeySpecs, isOutrightSale, isPurchasable } from "./productCommerce";
import { getProductSEO } from "./productSEO";
import { getBestProductImage } from "./productImages";
import { getImageAltText, getImageBadge, getImageLabel, getProductGalleryFit, getProductGalleryNote } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";
import { getProductApplication } from "./productApplications";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";
import { quoteOnlyPriceOptions, skusWithQuoteOnlyPriceOptions } from "./quoteOnlyPriceOptions";
import { quoteOnlyLayoutPrices } from "./quoteOnlyLayoutPrices";
import { packagePriceInclGst, packagePriceLine, quoteOnlyPackagePrice } from "./quoteOnlyPackagePrices";
import { portableCabinRangeModels, rangeGroupOf } from "./portableCabinRange";
import { withoutRedirectedProducts } from "./redirectedProducts";
import { sellPrice } from "@/lib/pricing/gst";
import {
  SITE_INDUCTION_AREAS,
  SITE_INDUCTION_FAQS,
  SITE_INDUCTION_SIZE_ROW,
} from "@/components/products/SiteInductionTrainingCabinContent";

/**
 * Portable Training Room Cabin (id 55, POC-SITC-3012): the owner's page copy and images, 2026-12-17.
 * Keyword-led name, title and lead keyword approved by the owner the same day ("Apply the names"); it was
 * "Site Induction & Training Cabin", and the URL keeps that slug.
 *
 * Owner decisions the page rests on (2026-12-17):
 *   - "Approve, show ₹5,77,020": enquiry-only with "Request a Site Quote" (no cart, no JSON-LD offer, no
 *     feed item), showing ONE GST-inclusive ex-works base price as page content only, with the fit-out as
 *     written; the draft's word "Proposed" is not shown;
 *   - "All 4: order 1, 4, 3, 2": the interior, the three-quarter view, the end door and the roof, with alt
 *     text only (no label, caption or note);
 *   - "Keep my copy as written": the whiteboard, air conditioning, writing tablets, mirror, bench and the
 *     PPE bay by the entrance stay in the copy, although the interior view shows none of them.
 * Only the GST-inclusive price is published, and no seat count.
 */

const ID = "55";
const SKU = "POC-SITC-3012";
const SLUG = "site-induction-training-cabin";
const NAME = "Portable Training Room Cabin";
/** The name before the owner's keyword-led rename (2026-12-17); it must not come back as the name. */
const OLD_NAME = "Site Induction & Training Cabin";

/** The owner's order: interior, three-quarter, end door, roof. */
const GALLERY = [
  "/images/products/site-induction-training-cabin/site-induction-training-cabin-interior.webp",
  "/images/products/site-induction-training-cabin/site-induction-training-cabin-three-quarter.webp",
  "/images/products/site-induction-training-cabin/site-induction-training-cabin-entrance.webp",
  "/images/products/site-induction-training-cabin/site-induction-training-cabin-roof.webp",
];

const INTRO =
  "A 30 × 12 ft insulated training cabin with a PPE demonstration area, classroom seating and a trainer’s station. Use it for new-worker inductions, contractor briefings, toolbox talks and refresher training.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/SiteInductionTrainingCabinContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** JSX text with the line breaks and {" "} joins that the formatter adds, collapsed, so sentences can be matched whole. */
const prose = (src: string) =>
  src
    .replace(/<strong[^>]*>([^<]*)<\/strong>/g, "$1")
    .replace(/\{" "\}/g, " ")
    .replace(/\s+/g, " ");

describe("Portable Training Room Cabin (POC-SITC-3012): an enquiry-only listing", () => {
  it("is its own catalogue product with a stable identity and URL, filed with the portable cabins", () => {
    expect(product).toBeDefined();
    expect({ sku: product.sku, name: product.name, category: product.categorySlug }).toEqual({
      sku: SKU,
      name: NAME,
      category: "portable-cabins",
    });
    expect(getProductDetailPath(product)).toBe(`/products/${SLUG}`);
    expect(products.filter((p) => p.sku === SKU)).toHaveLength(1);
    expect(products.filter((p) => p.id === ID)).toHaveLength(1);
    expect(products.filter((p) => p.slug === SLUG)).toHaveLength(1);
    // Appended after the 40 × 10 ft Prefab Toilet & Shower Block (id 53), so every existing product keeps
    // its position. Relative, not "last": ids 52 and 54 (each on its own branch) are placed before 55
    // when they merge.
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "53"));
    expect(products.findIndex((p) => p.id === "53")).toBeGreaterThan(-1);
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
  });

  it("uses one H1, a <title> that matches the commerce title, and the owner's introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe("Portable Training Room Cabin, 30 × 12 ft, Site Induction");
    expect(seo.title.length).toBeLessThanOrEqual(60);
    // The keyword-led name replaced the old one everywhere it is shown (owner, 2026-12-17).
    for (const shown of [product.name, c.h1Title, c.feedTitle, seo.h1, seo.title]) expect(shown).not.toContain(OLD_NAME);
    expect(content).not.toMatch(/Site Induction (&amp;|&) Training Cabin/);
    expect(content).toContain(`<caption className="sr-only">The ${NAME}: `);
    expect(content).toContain(`aria-label="Request a Site Quote for the ${NAME}"`);
    expect(product.description).toBe(INTRO);
    expect(seo.description).toBe(INTRO);
  });

  it("leaves the cabin and site-office terms to the pages that own them (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The approved name leads, then the owner's approved phrases (2026-12-17).
    expect(keywords[0]).toBe(NAME.toLowerCase());
    expect(keywords.slice(1, 4)).toEqual(["portable training room", "prefab training cabin", "induction room cabin"]);
    expect(new Set(keywords).size).toBe(keywords.length);
    for (const k of keywords) {
      expect({ k, own: /induction|training|toolbox|briefing/i.test(k) }).toEqual({ k, own: true });
      expect({ k, cabinTerm: /portable cabin|porta cabin|site office|office cabin|container/i.test(k) }).toEqual({ k, cabinTerm: false });
    }
    // No other product page targets an induction or training cabin, a toolbox talk or a briefing room.
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""}`;
      expect({ id: p.id, hit: /induction|training (cabin|room)|toolbox talk|briefing room/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("30 × 12 ft (360 sq ft)");
    expect(c.material).toBe("Insulated cabin");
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
      "New-worker inductions, contractor briefings, toolbox talks and refresher training",
    );
  });

  it("states no seat count, city, certification, warranty or lifespan claim in its own text", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      prose(content.replace(/\/\*[\s\S]*?\*\//g, "")),
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|BIS|NBC|IS \d+|ISO|warrant\w*|guarantee\w*|lifespan|life span|service life|years?)\b/i);
    expect(own).not.toMatch(
      /Bengaluru|Bangalore|Chennai|Mumbai|Hyderabad|Pune|Delhi|Kolkata|Ahmedabad|Hosur|Mysuru|Madurai|Kerala|Karnataka|Tamil Nadu/i,
    );
    // Nothing promises free delivery or a delivery window.
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india|dispatch/i);
    // The owner's planning seat estimate stays off the site until the floor plan confirms the count.
    expect(own).not.toMatch(/\b\d+\s*(seats?|people|persons|trainees|workers)\b|seats? \d+/i);
    // "Proposed" was the draft's word; the owner approved the price (2026-12-17).
    expect(own).not.toMatch(/proposed/i);
  });
});

describe("Portable Training Room Cabin: the owner-approved ex-works base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹5,77,020", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(489_000);
    expect(sellPrice(price.basePrice)).toBe(577_020);
    expect(packagePriceInclGst(price)).toBe("₹5,77,020");
    expect(packagePriceLine(price)).toBe("Ex-works base price · ₹5,77,020 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, as the copy below says", () => {
    expect(price.covers).toBe(
      "The ex-works package includes the fitted cabin, seating, trainer’s desk, whiteboard, display bracket and connection points, PPE rack and hooks, mirror, bench and air conditioning.",
    );
    expect(price.quotedSeparately).toBe(
      "The customer or safety contractor supplies the display screen and PPE stock. Transport, unloading and placement are quoted separately based on the delivery PIN code and site access.",
    );
    expect(prose(content)).toContain(price.covers);
    expect(prose(content)).toContain(price.quotedSeparately);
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

  it("publishes no figure but the approved price and the GST rate, and names no other business", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's price breakdown and benchmark).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["489_000", "489000", "5,77,020", "577020", "577_020", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "SiteInductionTrainingCabinContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-SITC-3012"')[0].split("Portable Training Room Cabin (id 55)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "55", sku: "POC-SITC-3012"')[0].split("PORTABLE TRAINING ROOM CABIN")[1] ?? "",
      catalogueRecordComment: read("src/data/products.ts").split('id: "55",')[0].split("PORTABLE TRAINING ROOM CABIN")[1] ?? "",
    };
    expect(sources.priceRecordComment.length).toBeGreaterThan(100);
    expect(sources.commerceRecordComment.length).toBeGreaterThan(100);
    expect(sources.catalogueRecordComment.length).toBeGreaterThan(100);
    for (const [source, text] of Object.entries(sources)) {
      expect({ source, unexpected: unexpected(text) }).toEqual({ source, unexpected: [] });
    }
    // The product's own text names no ₹ figure at all.
    const own = JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features });
    expect(own).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh/i);
  });
});

describe("Portable Training Room Cabin: the owner's copy below the gallery", () => {
  const text = prose(content);

  it("keeps the owner's sections, word for word and in order", () => {
    const sentences = [
      "Size and price",
      "How the room is laid out",
      "The cabin is specified with insulation, air conditioning, even lighting over the seating area, easy-clean vinyl flooring, and mesh-screened windows with blinds.",
      "The final layout confirms the door positions and circulation around the seats.",
      "Package and site quotation",
      "The ex-works package includes the fitted cabin, seating, trainer’s desk, whiteboard, display bracket and connection points, PPE rack and hooks, mirror, bench and air conditioning.",
      "The customer or safety contractor supplies the display screen and PPE stock.",
      "Transport, unloading and placement are quoted separately based on the delivery PIN code and site access.",
      "Share your typical induction batch size, delivery PIN code and preferred seating layout.",
      "We’ll confirm the seating count, fit-out and placement scope in your written quotation.",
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

  it("has the owner's three areas under \"How the room is laid out\", word for word", () => {
    expect(SITE_INDUCTION_AREAS.map((a) => [a.title, a.text])).toEqual([
      [
        "PPE demonstration area:",
        "A bay by the entrance with a rack, hooks, mirror and bench gives the trainer space to demonstrate how to fit and check equipment before the briefing.",
      ],
      [
        "Training area:",
        "Loose seating with writing tablets faces the trainer. Arrange the seats in rows for inductions, in a U-shape for discussions, or clear the middle for practical demonstrations.",
      ],
      [
        "Trainer’s station:",
        "A trainer’s desk, whiteboard and wall-mounted display bracket with power and signal points support safety videos, site plans and briefings.",
      ],
    ]);
  });

  it("has the owner's size table row: size, gross floor area, seating, base price including GST", () => {
    expect(SITE_INDUCTION_SIZE_ROW).toEqual({
      size: "30 × 12 ft",
      grossFloorArea: "360 sq ft",
      seating: "Confirmed to suit your batch size and layout",
    });
    expect(content).toContain("const PRICE_HEADING = `Base price incl. ${GST_PERCENT_LABEL} GST`;");
    const headers = [...content.matchAll(/<th scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1]);
    expect(headers).toEqual(["Size", "Gross floor area", "Seating", "{PRICE_HEADING}"]);
    // On phones the header row is hidden and the row stacks with its own labels, so nothing scrolls sideways.
    expect(content).toContain('<thead className="hidden sm:table-header-group">');
    expect(content).toContain('<span className="sm:hidden text-muted-foreground">Gross floor area: </span>');
    expect(content).toContain('<span className="sm:hidden">Seating: </span>');
  });

  it("has the owner's two FAQs and one quote button to the contact page", () => {
    expect(SITE_INDUCTION_FAQS.map((f) => [f.q, f.a])).toEqual([
      [
        "Can we rearrange the seating for toolbox talks or practical training?",
        "Yes. The loose seating can be rearranged for group discussions or moved aside for a practical session. The trainer’s station, display wall and PPE bay stay in place.",
      ],
      [
        "Are the display screen and PPE included?",
        "The package includes the display bracket, power and signal points, and the PPE rack and hooks. You or your safety contractor supply the screen and PPE stock.",
      ],
    ]);
    expect(content.match(/href="\/contact"/g)).toHaveLength(1);
  });

  it("publishes none of the owner's internal gallery and approval notes", () => {
    expect(text).not.toMatch(/internal review|SAMAN|pricing notes|planning estimate|Gallery and approval|floor plan/i);
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<SiteInductionTrainingCabinContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><SiteInductionTrainingCabinContent /></div>}`);
  });
});

describe("Portable Training Room Cabin: images", () => {
  it("shows the owner's four views in the owner's order, whole (they are 16:9 to 5:2)", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the files as the owner dropped them, with no source claimed either way", () => {
    for (const src of GALLERY) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const bytes = readFileSync(file).toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      expect({ src, sourceClaim: /DigitalSourceType|x:xmpmeta|c2pa/i.test(bytes) }).toEqual({ src, sourceClaim: false });
    }
  });

  it("gives each view alt text that names only what it shows, never a photo, a size or a seat count, with no label or note", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "Inside a wood-panelled cabin: rows of black chairs on both sides of a centre aisle face a wall-mounted screen and a trainer’s desk, beside a table of hard hats, goggles, gloves, hi-vis vests and safety boots under a row of coat hooks, with barred windows along both long walls and a ceiling fan",
      "Cream corrugated cabin in a dark steel frame, seen from a front corner, with three barred windows along the long side and an open steel door with steel steps in the end wall, standing on concrete blocks on a gravel site",
      "End wall of a cream corrugated cabin with its steel door open at the top of chequer-plate steel steps, showing black chairs and a wood-panelled wall inside, on concrete blocks at a construction site",
      "Overhead view of a cabin's corrugated steel roof, with three barred windows along one long side and steel steps up to an open door at one end, on concrete blocks on bare ground",
    ]);
    for (const src of GALLERY) {
      const alt = getImageAltText(src)!;
      expect({ src, photoOrLabel: /photo|concept|reference|illustrat|render|\bAI\b|\breal\b/i.test(alt) }).toEqual({ src, photoOrLabel: false });
      expect({ src, size: /\d+\s*[×x]\s*\d+|\bft\b|\d+\s*(seats?|chairs)/.test(alt) }).toEqual({ src, size: false });
      // Nothing the views do not show: the owner kept these in the copy, not in the pictures.
      expect({ src, unseen: /whiteboard|air[- ]condition|\bAC\b|tablet|mirror|bench|blind/i.test(alt) }).toEqual({ src, unseen: false });
      const name = basename(src);
      expect({ name, concept: name in CONCEPT_VIEW_IMAGES, card: name in CARD_IMAGE_DISCLOSURE }).toEqual({ name, concept: false, card: false });
      expect({ src, label: getImageLabel(src), badge: getImageBadge(src) }).toEqual({ src, label: undefined, badge: undefined });
    }
    expect(getProductGalleryNote(SLUG)).toBeUndefined();
  });
});

describe("Portable Training Room Cabin: the portable cabin range card", () => {
  const card = portableCabinRangeModels(withoutRedirectedProducts(products)).find((m) => m.id === ID)!;

  it("joins Office & Site as a quote-only card with the commerce name, size and build", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "30 × 12 ft (360 sq ft)",
      construction: "Insulated cabin",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
  });

  it("shows the interior view with no badge, and an alt that is just the cabin's name (owner, 2026-12-17)", () => {
    expect(card.image).toBe(GALLERY[0]);
    expect(card.imageLabel).toBeUndefined();
    expect(card.imageAlt).toBe(NAME);
  });
});
