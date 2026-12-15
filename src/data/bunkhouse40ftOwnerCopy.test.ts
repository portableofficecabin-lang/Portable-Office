import { describe, it, expect } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getProductBuyerGuide, type GuideBullet, type GuideParagraph } from "./productBuyerGuides";
import { products } from "./products";
import { getCommerce } from "./productCommerce";
import { getImageAltText, getImageBadge, getImageLabel } from "./productImageCaptions";
import { CARD_IMAGE_DISCLOSURE, CONCEPT_VIEW_IMAGES } from "./productImageDisclosure";

/**
 * Owner's page copy for the Portable Cabin 40ft Bunkhouse (id 7, POC-PC-40BH), 2026-12-15:
 * "Replace only the surrounding prose and FAQs. Keep the existing product title, displayed price,
 * images, published specifications, structured data and Merchant feed unchanged." The owner also
 * supplied four AI-generated views (ChatGPT gpt-image, signed C2PA) and chose, the same day: show
 * them in their own section (not the gallery), use all four, no visible label, and leave the Key
 * Features list unchanged.
 */

const ID = "7";
const SKU = "POC-PC-40BH";
const AI_SOURCE = 'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

/** The gallery as it was before the owner's copy; it is also the JSON-LD image list and the feed's image source. */
const GALLERY = [
  "/images/products/portable-cabin-40ft-bunkhouse-side.webp",
  "/images/products/portable-cabin-40ft-bunkhouse-angle.webp",
  "/images/products/portable-cabin-40ft-bunkhouse-dimensions.webp",
  "/images/products/portable-cabin-40ft-bunkhouse-rear-utilities.webp",
];

const VIEWS = [
  "/images/products/portable-cabin-40ft-bunkhouse-view-angled.webp",
  "/images/products/portable-cabin-40ft-bunkhouse-view-long-side.webp",
  "/images/products/portable-cabin-40ft-bunkhouse-view-sleeping-area.webp",
  "/images/products/portable-cabin-40ft-bunkhouse-view-roof.webp",
];

const paraText = (p: GuideParagraph) => (typeof p === "string" ? p : `${p.before} ${p.link.label}${p.after}`);
const bulletText = (b: GuideBullet) => (typeof b === "string" ? b : `${b.lead} ${b.text}`);
const basename = (url: string) => url.split("/").pop()!;

const guide = getProductBuyerGuide(ID)!;
const product = products.find((p) => p.id === ID)!;

describe("40ft Bunkhouse page copy (owner, 2026-12-15)", () => {
  it("renders the owner's size-table row, sections and FAQs word for word", () => {
    expect(guide.sections.map((s) => [s.heading, s.level ?? 2])).toEqual([
      ["40 ft Bunkhouse", 2],
      ["Inside the cabin", 3],
      ["Delivery and site preparation", 3],
    ]);
    expect(guide.sections[0].table).toEqual({
      columns: ["Cabin size", "Sleeping capacity", "Best suited for"],
      rows: [
        [
          "40 × 10 × 9.5 ft · Single unit",
          "8 to 12 people · Six double bunks",
          "A crew that needs sleeping space, an attached bathroom with shower and a pantry in one finished cabin.",
        ],
      ],
    });
    expect(guide.sections[0].paragraphs).toEqual([
      "The 40 ft Bunkhouse gives your crew sleeping space, a bathroom and a pantry in one self-contained cabin. It arrives as a single fitted unit, ready to use once it is positioned and connected to water, drainage and power. It suits survey crews, maintenance teams and the first crew mobilising to a new site.",
    ]);
    expect(guide.sections[1].bullets).toEqual([
      { lead: "Sleeping area:", text: "Six double bunks for 8 to 12 people." },
      { lead: "Bathroom:", text: "Attached bathroom with a shower." },
      { lead: "Pantry:", text: "In-cabin space for preparing refreshments." },
      { lead: "Air conditioning:", text: "Two fitted 1.5-ton split ACs." },
    ]);
    expect(guide.sections[2].paragraphs).toEqual([
      "The Bunkhouse is delivered as one finished cabin on a trailer. Prepare a firm, level placement area and allow access for the delivery vehicle and unloading equipment. Have water, drainage and a suitable power supply ready before use.",
      "The displayed price is for the cabin as specified. Confirm transport and placement arrangements for your site before ordering.",
    ]);
    expect([guide.faqHeading, guide.faqHeadingLevel]).toEqual(["Frequently asked questions", 3]);
    expect(guide.faqs).toEqual([
      {
        question: "What does the site need before the Bunkhouse arrives?",
        answer: "A firm, level placement area, clear access for the delivery vehicle and unloading equipment, and suitable water, drainage and power connections. Share your site access details so the placement and connection requirements can be confirmed before delivery.",
      },
      {
        question: "Can I use two Bunkhouses at the same site?",
        answer: "Yes. Each cabin has its own bathroom and pantry, so two units can be placed side by side and used independently. Confirm the spacing, vehicle access and utility connections when planning the layout.",
      },
    ]);
  });

  it("leaves out the claims the owner removed (occupancy promise, lockers, fire equipment, exits, unloading method)", () => {
    const text = [
      ...guide.sections.flatMap((s) => [
        s.heading,
        ...(s.table ? s.table.rows.flat() : []),
        ...(s.paragraphs ?? []).map(paraText),
        ...(s.bullets ?? []).map(bulletText),
      ]),
      ...guide.faqs.flatMap((f) => [f.question, f.answer]),
    ].join("\n");
    expect(text).not.toMatch(/same[- ]day|move in|locker|extinguisher|smoke detector|fire|emergency exit|crane|hydra|welfare/i);
  });

  it("keeps the product's title, price, specifications and gallery as they were", () => {
    expect(product.sku).toBe(SKU);
    expect(product.name).toBe("Portable Cabin 40ft Bunkhouse");
    expect(product.price).toBe(965000);
    expect(product.specifications).toEqual([
      { label: "Dimensions", value: "40ft x 10ft x 9.5ft" },
      { label: "Capacity", value: "8-12 persons" },
      { label: "Bunks", value: "6 double bunks" },
      { label: "Bathroom", value: "Attached with shower" },
      { label: "Kitchen", value: "Pantry area" },
      { label: "AC", value: "2 x 1.5 ton split" },
    ]);
    expect(product.images).toEqual(GALLERY);
    const commerce = getCommerce(ID)!;
    expect({
      sku: commerce.sku,
      basePrice: commerce.basePrice,
      priceConfirmed: commerce.priceConfirmed,
      h1Title: commerce.h1Title,
      feedTitle: commerce.feedTitle,
    }).toEqual({
      sku: SKU,
      basePrice: 965000,
      priceConfirmed: true,
      h1Title: "Portable Cabin 40ft Bunkhouse",
      feedTitle: "Portable Bunkhouse Cabin 40x10 ft with Bathroom for Worker Accommodation | Portable Office Cabin",
    });
  });

  it("shows the four views, in the owner's chosen order, in their own section and not in the gallery", () => {
    expect(guide.images?.files.map((f) => f.src)).toEqual(VIEWS);
    for (const view of VIEWS) expect(product.images).not.toContain(view);
  });

  it("serves every view from public/ with its AI provenance (IPTC digital source type) in the XMP and its real size", () => {
    for (const { src, width, height } of guide.images!.files) {
      const file = join(process.cwd(), "public", src);
      expect({ src, exists: existsSync(file) }).toEqual({ src, exists: true });
      const bytes = readFileSync(file);
      expect({ src, webp: bytes.toString("ascii", 0, 4) + bytes.toString("ascii", 8, 12) }).toEqual({ src, webp: "RIFFWEBP" });
      expect({ src, aiSource: bytes.toString("latin1").includes(AI_SOURCE) }).toEqual({ src, aiSource: true });
      // VP8X canvas size (24-bit little-endian, minus one) — the aspect ratio the page reserves.
      expect(bytes.toString("ascii", 12, 16)).toBe("VP8X");
      const canvas = { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 };
      expect({ src, ...canvas }).toEqual({ src, width, height });
    }
  });

  it("gives every view an alt naming what is visible, with no label and no photo, size, locker or fan wording", () => {
    for (const view of VIEWS) {
      const file = basename(view);
      const alt = getImageAltText(view) ?? "";
      expect({ file, hasAlt: alt.length > 40 }).toEqual({ file, hasAlt: true });
      expect({ file, alt, bad: /photo|concept|illustrative|reference image|\b40\s*ft\b|locker|\bfans?\b/i.test(alt) }).toEqual({ file, alt, bad: false });
      expect({ file, label: getImageLabel(view), badge: getImageBadge(view) }).toEqual({ file, label: undefined, badge: undefined });
      expect({ file, concept: file in CONCEPT_VIEW_IMAGES, card: view in CARD_IMAGE_DISCLOSURE || file in CARD_IMAGE_DISCLOSURE }).toEqual({
        file,
        concept: false,
        card: false,
      });
    }
  });

  it("keeps the views out of the Merchant feed and leaves the Bunkhouse item's image as it was", async () => {
    const xml = await merchantFeedGET().text();
    for (const view of VIEWS) expect(xml).not.toContain(basename(view).replace(/\.webp$/, ""));
    const item = xml.split(/<item\b[^>]*>/).slice(1).map((s) => s.split("</item>")[0]).find((s) => s.includes(`<g:id>${SKU}</g:id>`));
    expect(item).toBeDefined();
    expect(item).toMatch(/<g:image_link>[^<]*portable-cabin-40ft-bunkhouse-side[^<]*<\/g:image_link>/);
  });
});
