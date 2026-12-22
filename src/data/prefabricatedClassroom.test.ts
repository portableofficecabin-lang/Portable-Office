import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { AI_DIGITAL_SOURCE_TYPE, describeServedWebp } from "../test/webpAiSource";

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
import { getChildPage } from "./productChildPages";
import { sellPrice } from "@/lib/pricing/gst";
import {
  CLASSROOM_FAQS,
  CLASSROOM_GUIDE_HREF,
  CLASSROOM_LAYOUT,
  CLASSROOM_SITE_QUOTE,
  CLASSROOM_SIZE_ROWS,
} from "@/components/products/PrefabricatedClassroomContent";

/**
 * Prefabricated Classroom, 30 × 20 ft (id 73, POC-PCR-3020): the owner's page copy and images, 2026-12-19.
 *
 * What the page rests on:
 *   - the copy's publishing notes: id 73, SKU POC-PCR-3020, ₹4,82,620 including GST as the single
 *     customer-facing price, enquiry-only with "Request a Site Quote", never in the Merchant feed, the
 *     gallery free of visible labels, and the focus terms prefabricated classroom, modular school
 *     classroom and 30 × 20 ft prefab classroom;
 *   - owner, 2026-12-19, "Match the pictures": one steel door with a vision panel at the rear of the room,
 *     eight windows (three on each long wall and two in the rear end wall) and a wall-mounted teaching
 *     board (a green chalkboard is shown, a whiteboard on request) with the teacher's desk at floor level;
 *     the second door, platform, pin-up boards and projector screen bracket become options, the meta
 *     description says "teaching board" and "eight windows", and the fans, lights, shelf, specifications
 *     and price stay as written; one gallery note names the furniture and the customer-built plinth and
 *     steps the price leaves out;
 *   - owner, 2026-12-19, "All 4: order 2, 3, 4, 1": the front corner, the interior, the front and the back
 *     (no floor plan was supplied);
 *   - owner, 2026-12-19, "Portable Cabins → Office & Site": the copy's "Institutional" is not a range group;
 *   - owner, 2026-12-19, "link both ways": this page and the schools and classrooms planning guide link to
 *     each other, and target different terms.
 * Only the GST-inclusive price is published: the tax breakdown and the comparison stay off the page.
 */

const ID = "73";
const SKU = "POC-PCR-3020";
const SLUG = "prefabricated-classroom";
const NAME = "Prefabricated Classroom, 30 × 20 ft, for Up to 40 Students";
const GUIDE = { parent: "portable-cabin", child: "for-schools-and-classrooms" };

/** The order the owner chose: front corner, interior, front, back. */
const GALLERY = [
  "/images/products/prefabricated-classroom/prefabricated-classroom-front-corner.webp",
  "/images/products/prefabricated-classroom/prefabricated-classroom-interior.webp",
  "/images/products/prefabricated-classroom/prefabricated-classroom-front.webp",
  "/images/products/prefabricated-classroom/prefabricated-classroom-back.webp",
];

/** The owner's dropped files, byte for byte (cabin (2), (3), (4), (1)). The served copies keep their VP8 picture data byte for byte and add
 *  only the IPTC AI source type (src/test/webpAiSource.ts). */
const GALLERY_SHA256 = [
  "b434517e9829f8795f3beed64f280544cbf2a50500a2978d0814ecb4cf60fe38",
  "188d9130993a32dfcbb8f1db315ac6f00e105cb1dacc1c5b2603d5ec1ee447b3",
  "de36fe34802d461fa845b3e2ea906087dd6e603eb86e80de590b396f15bebd45",
  "389f6b1577e5a5059120475441cd90dc133457f27a141e1348f50cb59785cb60",
];

const INTRO =
  "Add a 600 sq ft classroom for a new section or the next student intake. The 30 × 20 ft building uses an insulated panel system on a steel frame, assembled on a prepared plinth at your site. The layout includes a dedicated teaching wall, windows on both long sides and in the rear end wall, and a steel door at the rear of the room.";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const product = getProductById(ID)!;
const content = read("src/components/products/PrefabricatedClassroomContent.tsx");
const view = read("src/views/ProductDetailServer.tsx");
/** The component's own source, without its doc comments. */
const ownSource = content.replace(/\/\*[\s\S]*?\*\//g, "");

describe("Prefabricated Classroom (POC-PCR-3020): an enquiry-only listing", () => {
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
    // Appended after the Prefab Farm Stay Cottage (id 59), so every existing product keeps its position.
    // Relative, not "last": other new pages (each on its own branch) may merge either side.
    expect(products.findIndex((p) => p.id === "59")).toBeGreaterThan(-1);
    expect(products.findIndex((p) => p.id === ID)).toBeGreaterThan(products.findIndex((p) => p.id === "59"));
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

  it("uses the owner's H1 and meta title as written, the meta description matched to the pictures, and the introduction as its description", () => {
    const c = getCommerce(ID)!;
    const seo = getProductSEO(ID, product.name);
    expect(c.h1Title).toBe(NAME);
    expect(seo.h1).toBe(c.h1Title);
    expect(product.name).toBe(c.h1Title);
    // The rendered <title> is the commerce title: no brand suffix, within 65 characters.
    expect(c.feedTitle).toBe(seo.title);
    expect(seo.title).toBe(NAME);
    expect(seo.title.length).toBeLessThanOrEqual(65);
    expect(seo.description).toBe(
      "30 × 20 ft prefabricated classroom planned for up to 40 students, with a teaching board, eight windows and six fans. ₹4,82,620 incl. GST. Request a site quote.",
    );
    expect(seo.description.length).toBeLessThanOrEqual(160);
    expect(product.description).toBe(INTRO);
  });

  it("targets classroom terms only, which no other product page targets, and leaves the guide's term to the guide (no keyword cannibalisation)", () => {
    const seo = getProductSEO(ID, product.name);
    const keywords = seo.keywords.split(",").map((k) => k.trim());
    // The copy's three focus terms lead.
    expect(keywords.slice(0, 3)).toEqual(["prefabricated classroom", "modular school classroom", "30 x 20 ft prefab classroom"]);
    expect(keywords).toHaveLength(8);
    // Terms other pages own: the live pages' office, cabin, container, shop and security terms; the
    // Portable Training Room Cabin (id 55); the ids 63–72 claimed on other branches on 2026-12-19
    // (weighbridge, electrical control room, retail showroom, salon, first aid room, CCTV monitoring room,
    // maintenance workshop, ticket counter, mobile repair shop, bakery outlet, 74 computer lab and 75 school library); and the planning guide's
    // "portable cabin for school classroom".
    const OTHER =
      /portable|porta cabin|cabin|container|office|security|guard|\bshop\b|kiosk|showroom|salon|weigh\s?bridge|control room|cctv|monitoring room|first[- ]aid|workshop|ticket|billing|repair|bakery|bakeries|cake|computer lab|it lab|workstation|librar(y|ies)|reading room|training|induction|dining|laundry|toilet|hall\b|accommodation|hostel|dormitory/i;
    for (const k of keywords) {
      expect({ k, ownTerm: /classroom/i.test(k) }).toEqual({ k, ownTerm: true });
      expect({ k, otherTerm: OTHER.test(k) }).toEqual({ k, otherTerm: false });
    }
    expect(`${seo.title} ${seo.h1 ?? ""}`).not.toMatch(OTHER);
    // No other product page names these terms in its title, meta keywords or H1. (Body copy and
    // specifications may mention classrooms as a use: that is not a target.)
    for (const p of products.filter((x) => x.id !== ID)) {
      const other = getProductSEO(p.id, p.name);
      const text = `${other.title} ${other.keywords} ${other.h1 ?? ""} ${getCommerce(p.id)?.h1Title ?? ""}`;
      expect({ id: p.id, hit: /classroom|modular school/i.test(text) }).toEqual({ id: p.id, hit: false });
    }
  });

  it("links to the schools and classrooms planning guide, which links back and keeps its own target", () => {
    const guide = getChildPage(GUIDE.parent, GUIDE.child)!.page;
    expect(guide).toBeDefined();
    expect(CLASSROOM_GUIDE_HREF).toBe(`/products/${GUIDE.parent}/${GUIDE.child}`);
    expect(content.match(/href=\{GUIDE_HREF\}/g)).toHaveLength(1);
    expect(ownSource).toContain("guide to portable cabins for schools and classrooms");
    // The guide's one added link, with a descriptive anchor; its two earlier links stay first.
    expect(guide.related).toEqual([
      { label: "Choosing a cabin size", href: "/guides/portable-cabin-sizes-and-dimensions" },
      { label: "Insulation & cooling", href: "/products/portable-cabin/insulation-and-cooling" },
      { label: "30 × 20 ft prefabricated classroom", href: `/products/${SLUG}` },
    ]);
    // The guide keeps its own target, which this page's title, H1 and keywords leave alone.
    expect({ keyword: guide.keyword, title: guide.title, h1: guide.h1 }).toEqual({
      keyword: "portable cabin for school classroom",
      title: "School & Classroom Portable Cabins",
      h1: "Portable Cabins for Schools & Classrooms",
    });
    const seo = getProductSEO(ID, product.name);
    expect(`${seo.title} ${seo.h1} ${seo.keywords}`).not.toMatch(/portable cabin|school classroom portable|classroom cabin/i);
  });

  it("makes no fixed delivery promise: the quotation confirms delivery, and the sheet-steel grade row is withheld", () => {
    const c = getCommerce(ID)!;
    expect(c.deliveryDays).toBe("Confirmed in your written quotation");
    expect(c.size).toBe("30 × 20 ft (600 sq ft)");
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
      "Additional school classrooms for a new section or the next student intake",
    );
  });

  it("states no certification, warranty, lifespan or approval, and names no other business", () => {
    const c = getCommerce(ID)!;
    const own = [
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      JSON.stringify(getProductSEO(ID, product.name)),
      JSON.stringify({ size: c.size, material: c.material, bestFor: c.bestFor, note: c.note }),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ownSource,
    ].join(" ");
    expect(own).not.toMatch(/\b(certif\w*|warrant\w*|guarantee\w*|lifespan|life span|service life|approved|compliant|complies)\b/i);
    // Standards codes are upper case; case-sensitive, so "period is 4–5 weeks" is not read as an IS code.
    expect(own).not.toMatch(/\b(BIS|NBC|IS \d+|ISO|CBSE|ICSE|RTE)\b/);
    expect(own).not.toMatch(/saman|competitor|benchmark/i);
    expect(own).not.toMatch(/free (delivery|shipping|transport)|pan-india/i);
    // The copy leaves lighting performance, cooling capacity, approvals and assembly timing to the project.
    expect(own).not.toMatch(/\blux\b|tonne|approval in|assembled in \d|days? on site/i);
    // Cooling capacity in tons of refrigeration (case-sensitive, so the table's <tr> tags are not read as TR).
    expect(own).not.toMatch(/\d\s?TR\b/);
    // The one place named is the owner's own yard, in the price sentence, as written.
    expect(own.match(/Bengaluru|Bangalore/g)).toEqual(["Bangalore"]);
  });
});

describe("Prefabricated Classroom: the base price (display only)", () => {
  const price = quoteOnlyPackagePrice(SKU, isPurchasable(ID))!;

  it("shows ONE GST-inclusive price, ₹4,82,620", () => {
    expect(price).toBeDefined();
    expect(price.basePrice).toBe(409_000);
    expect(sellPrice(price.basePrice)).toBe(482_620);
    expect(packagePriceInclGst(price)).toBe("₹4,82,620");
    expect(packagePriceLine(price)).toBe("Base price · ₹4,82,620 including 18% GST");
  });

  it("states what the price covers and what is quoted separately, in the copy's words for one door and a teaching board", () => {
    expect(price.covers).toBe(
      "The base price covers the classroom building and listed fit-out ex-works from our Bangalore yard, including the teaching board, storage shelf, windows, door, fans, lights and wiring. Desks, benches, projector and AC can be supplied by you or quoted as options.",
    );
    expect(price.quotedSeparately).toBe(
      "The customer prepares the plinth to the agreed drawing. Transport and on-site assembly are quoted separately for your location.",
    );
    expect(JSON.stringify(price)).not.toMatch(/proposed/i);
  });

  it("is shown only while the classroom is not sold online, and never also as price options or layouts", () => {
    expect(quoteOnlyPackagePrice(SKU, true)).toBeUndefined();
    expect(skusWithQuoteOnlyPriceOptions()).not.toContain(SKU);
    expect(quoteOnlyPriceOptions(SKU, false)).toBeUndefined();
    expect(quoteOnlyLayoutPrices(SKU, false)).toBeUndefined();
  });

  it("renders in the price box and the size table with no buy path, and is typed nowhere in the copy", () => {
    expect(view).toContain("<QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />");
    expect(content.match(/packagePriceInclGst\(price\)/g)).toHaveLength(1);
    // The delivery section repeats the price record's own sentences, never a typed copy of them.
    expect(content).toContain("{price && <p>{`${price.covers} ${price.quotedSeparately}`}</p>}");
    expect(content).not.toMatch(/₹|\bRs\.?\s?\d|\bINR\b|lakh|formatINR|sellPrice/i);
    expect(content).not.toMatch(/addToCart|useCart|BuyNowCTA/);
  });

  it("publishes no figure but the price and the GST rate", () => {
    // Every money-sized number (Indian grouping, a 1_000 literal or five-plus digits), every percentage and
    // every web domain in this listing's own files and records must be one of these: the stored and
    // published price and the GST rate. An allowlist, so the test never has to spell out a figure that must
    // stay off the site (the owner's tax breakdown and comparison).
    const MONEY = /\d{1,3}(?:,\d{2})*,\d{3}|\d{1,3}(?:_\d{3})+|\d{5,}/g;
    const PERCENT = /\d+(?:\.\d+)?\s?%/g;
    const DOMAIN = /[a-z0-9-]+\.(?:com|in|org|net|co)\b/gi;
    const allowed = new Set(["409_000", "409000", "4,82,620", "482620", "482_620", "18%"]);
    const unexpected = (text: string) =>
      [...(text.match(MONEY) ?? []), ...(text.match(PERCENT) ?? []), ...(text.match(DOMAIN) ?? [])].filter(
        (t) => !allowed.has(t.replace(/\s/g, "")),
      );
    const sources = {
      "PrefabricatedClassroomContent.tsx": content,
      // This listing's records in the shared catalogue, SEO, commerce and price files.
      product: JSON.stringify(product),
      seo: JSON.stringify(getProductSEO(ID, product.name)),
      commerce: JSON.stringify(getCommerce(ID)),
      price: JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      priceRecordComment: read("src/data/quoteOnlyPackagePrices.ts").split('"POC-PCR-3020": {')[0].split("Prefabricated Classroom (id 73)")[1] ?? "",
      commerceRecordComment: read("src/data/productCommerce.ts").split('id: "73", sku: "POC-PCR-3020"')[0].split("PREFABRICATED CLASSROOM")[1] ?? "",
      productRecordComment: read("src/data/products.ts").split('id: "73",')[0].split("PREFABRICATED CLASSROOM")[1] ?? "",
      seoRecordComment: read("src/data/productSEO.ts").split('"73": {')[0].split("Prefabricated Classroom (id 73)")[1] ?? "",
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

describe("Prefabricated Classroom: the owner's copy below the gallery", () => {
  it("keeps the owner's sections in order, with one quote button to the contact page", () => {
    const headings = [
      "Size and base price",
      "Classroom layout and included fit-out",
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
    expect(CLASSROOM_SIZE_ROWS).toEqual([
      { label: "External size", value: "30 × 20 ft" },
      { label: "Gross footprint", value: "600 sq ft" },
      { label: "Planned seating", value: "Up to 40 students, subject to the final furniture and aisle layout" },
    ]);
  });

  it("matches the pictures: one door with a vision panel, eight windows, a teaching board at floor level", () => {
    expect(CLASSROOM_LAYOUT.map((f) => f.lead)).toEqual([
      "Teaching wall",
      "Student area",
      "Daylight and ventilation",
      "Rear storage and access",
    ]);
    expect(CLASSROOM_LAYOUT[0].text).toBe(
      "A wall-mounted teaching board on the front end wall, which has no windows, with space and a socket for the teacher’s desk. A green chalkboard is shown; a whiteboard can be fitted instead on request. Pin-up boards, a projector screen bracket and a raised teacher’s platform can be added as options.",
    );
    expect(CLASSROOM_LAYOUT[2].text).toBe(
      "Three windows on each long wall and two in the rear end wall bring in daylight and allow cross-ventilation. Six ceiling fans serve the seating area.",
    );
    expect(CLASSROOM_LAYOUT[3].text).toBe(
      "A 10 ft shelf run for bags and books, a notice board and space for a wall clock. An outward-opening steel door with a vision panel is positioned at the rear of the room, and a second door can be added as an option.",
    );
    const spec = (label: string) => product.specifications.find((s) => s.label === label)?.value;
    expect(spec("Windows")).toBe(
      "Eight UPVC sliding windows with clear glazing, mesh and grilles: three on each long wall and two in the rear end wall",
    );
    expect(spec("Door")).toBe("One 3 ft-wide outward-opening steel door with a vision panel and a lever lock, at the rear of the room");
    expect(spec("Teaching Wall")).toBe("Wall-mounted teaching board on the front end wall, with space and a socket for the teacher’s desk");
    expect(spec("Options")).toMatch(/^Second door, pin-up boards, projector screen bracket, raised teacher’s platform, split AC/);
    // Everything a buyer reads (and the alts) drops the copy's layout the pictures do not show: no two or
    // separate doors, no six windows or 4 × 3 ft window size, no 12 ft whiteboard, no included 2 ft
    // platform, and no "sloped roof" (the pictures show a pitched roof).
    const seo = getProductSEO(ID, product.name);
    const pageText = [
      ownSource,
      JSON.stringify({ d: product.description, s: product.shortDescription, sp: product.specifications, f: product.features }),
      `${seo.title} ${seo.h1} ${seo.description} ${seo.keywords}`,
      getProductGalleryNote(SLUG) ?? "",
      getProductApplication(product.categorySlug, SLUG),
      JSON.stringify(quoteOnlyPackagePrice(SKU, false)),
      ...GALLERY.map((src) => getImageAltText(src) ?? ""),
    ].join(" ");
    expect(pageText).not.toMatch(
      /\btwo (3 ft-wide )?(outward-opening )?(steel )?doors|separate doors|doors near|both doors|\bsix (4 × 3 ft )?(UPVC )?(sliding )?windows|4 × 3 ft|12 ft whiteboard|2 ft-deep|platform defines|teaching wall fittings|sloped roof/i,
    );
    // The whiteboard appears only as the on-request alternative to the board shown.
    expect(pageText.match(/whiteboard/gi)).toHaveLength(1);
  });

  it("has the copy's site-quote paragraph and five FAQs, as written", () => {
    expect(CLASSROOM_SITE_QUOTE).toBe(
      "Share your student count, desk dimensions, delivery PIN code and site sketch. We’ll confirm the teaching wall, aisle layout, door position and plinth requirements before fabrication. The indicative fabrication period is 4–5 weeks. The assembly and electrical connection schedule is confirmed in the site quotation.",
    );
    expect(CLASSROOM_FAQS.map((f) => f.q)).toEqual([
      "How many students can it seat?",
      "What documents are available for school approval?",
      "Can it be air-conditioned?",
      "Can two classrooms share a veranda?",
      "Can the classroom be moved later?",
    ]);
    expect(CLASSROOM_FAQS[1].a).toBe(
      "We can provide the structural drawing and material specifications for project review. Your architect or school authority can confirm the applicable building, fire and recognition requirements for the site.",
    );
    // The specification table is the page's Specifications table, row for row (12 rows with the seating
    // and teaching wall rows).
    expect(product.specifications).toHaveLength(12);
    expect(product.specifications[0]).toEqual({ label: "External Dimensions", value: "30 × 20 ft" });
    expect(product.specifications[1]).toEqual({ label: "Gross Footprint", value: "600 sq ft" });
  });

  it("is rendered on this product's page only", () => {
    expect(view.match(/<PrefabricatedClassroomContent \/>/g)).toHaveLength(1);
    expect(view).toContain(`{slug === "${SLUG}" && <div className="mt-16"><PrefabricatedClassroomContent /></div>}`);
  });
});

describe("Prefabricated Classroom: images", () => {
  it("shows the owner's four views in the order the owner chose, whole", () => {
    expect(product.images).toEqual(GALLERY);
    expect(getProductGalleryFit(SLUG)).toBe("contain");
    expect(getBestProductImage(ID, product.categorySlug, product.images[0], SKU)).toBe(GALLERY[0]);
  });

  it("serves the owner's pictures byte for byte, plus only the IPTC AI source type Google Merchant Center requires", () => {
    GALLERY.forEach((src, i) => {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const buf = readFileSync(file);
      const bytes = buf.toString("latin1");
      expect({ src, webp: bytes.slice(0, 4) === "RIFF" && bytes.slice(8, 12) === "WEBP" }).toEqual({ src, webp: true });
      const served = describeServedWebp(buf);
      expect({ src, chunks: served.chunkIds }).toEqual({ src, chunks: ["VP8X", "VP8", "XMP"] });
      expect({ src, dropped: served.droppedSha256 }).toEqual({ src, dropped: GALLERY_SHA256[i] });
      expect({ src, flags: served.vp8xFlags }).toEqual({ src, flags: 0x04 });
      expect({ src, aiSource: served.xmp.includes(AI_DIGITAL_SOURCE_TYPE) }).toEqual({ src, aiSource: true });
      expect({ src, otherClaim: /c2pa|CreatorTool|CreateDate|ChatGPT|OpenAI|photo|concept|reference|label/i.test(served.xmp) }).toEqual({
        src,
        otherClaim: false,
      });
    });
  });

  it("uses alts matched to the pictures, never calls a view a photo, and shows no label", () => {
    expect(GALLERY.map((src) => getImageAltText(src))).toEqual([
      "30 × 20 ft prefabricated classroom with grilled windows and a steel door on its long side, two windows in the end wall and steps up to the entrance, on a paved school ground",
      "Inside the prefabricated classroom, with a teaching board and teacher’s desk at the front and rows of desks and benches beneath ceiling fans, with windows along both sides",
      "Long side of the prefabricated classroom straight on, with three grilled sliding windows and a steel door with a vision panel at one end",
      "Back wall of the prefabricated classroom with three grilled sliding windows under a pitched roof with gutters and downpipes",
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

  it("carries the one included-items note, shown in full, with no label wording", () => {
    const note = getProductGalleryNote(SLUG);
    expect(note).toBe(
      "The desks, benches and teacher’s furniture shown are not part of the standard price, and the plinth and entrance steps are built by the customer to the agreed drawing.",
    );
    expect(visibleImageCaption(note)).toBe(note);
    expect(note).not.toMatch(/photo|concept|reference|illustrat|render|\bAI\b|real\b|generated|visuali[sz]ation/i);
    expect(ownSource).not.toMatch(/visuali[sz]ation|shown in the (product )?images|illustrative/i);
  });
});

describe("Prefabricated Classroom: the portable cabin range card", () => {
  it("joins Office & Site (the owner's choice for the copy's 'Institutional') with no online price, linking to its own page", () => {
    expect(rangeGroupOf(product)).toBe("office-site");
    const card = portableCabinRangeModels(products).find((m) => m.id === ID)!;
    expect(card).toBeDefined();
    expect({ name: card.name, size: card.size, construction: card.construction, price: card.price, href: card.href }).toEqual({
      name: NAME,
      size: "30 × 20 ft (600 sq ft)",
      construction: "Mild-steel portal frame with 50 mm PUF sandwich panels",
      price: null,
      href: `/products/${SLUG}`,
    });
    expect(card.confirmConfiguration).toBe(false);
    expect(card.image).toBe(GALLERY[0]);
  });
});
