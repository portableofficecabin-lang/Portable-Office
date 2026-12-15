import { describe, it, expect } from "vitest";

import { PRODUCT_BUYER_GUIDES, BUYER_GUIDE_CREDENTIALS, type GuideBullet, type GuideParagraph } from "./productBuyerGuides";
import { products, getProductDetailPath, categories } from "./products";
import { getCommerce } from "./productCommerce";

/**
 * The buyer guides render on Merchant-fed product pages, so their copy is held to the same rules as
 * every other surface of those pages: no second price, no invented facts. These checks fail the
 * build if a future edit slips one in.
 */

const paraText = (p: GuideParagraph) => (typeof p === "string" ? p : `${p.before} ${p.link.label}${p.after}`);
const bulletText = (b: GuideBullet) => (typeof b === "string" ? b : `${b.lead} ${b.text}`);

function allText(): { productId: string; text: string }[] {
  return PRODUCT_BUYER_GUIDES.flatMap((g) => [
    ...g.sections.flatMap((s) => [
      s.heading,
      ...(s.table ? [...s.table.columns, ...s.table.rows.flat()] : []),
      ...(s.paragraphs ?? []).map(paraText),
      ...(s.bullets ?? []).map(bulletText),
    ]),
    g.faqHeading,
    ...g.faqs.flatMap((f) => [f.question, f.answer]),
    ...(g.images ? [g.images.heading] : []),
    g.quote.heading,
    g.quote.text,
  ].map((text) => ({ productId: g.productId, text })));
}

/**
 * Guides that carry the owner's own page copy word for word, exempt from the five-section /
 * five-FAQ floor below because the owner wrote their length (owner, 2026-12-15: "Replace only the
 * surrounding prose and FAQs"). Their exact headings and questions are pinned in their own test
 * (bunkhouse40ftOwnerCopy.test.ts), so the copy cannot shrink further unnoticed.
 */
const OWNER_COPY_GUIDES = new Set(["7"]);

const STATIC_ROUTES = new Set(["/warranty", "/contact"]);
const productPaths = new Set(products.map((p) => getProductDetailPath(p)));
// Category pages that exist (a model page may point to the category that owns the head term).
const categoryPaths = new Set(categories.map((c) => `/products/category/${c.slug}`));

describe("product buyer guides", () => {
  it("each guide belongs to exactly one existing, priced catalogue product", () => {
    const ids = PRODUCT_BUYER_GUIDES.map((g) => g.productId);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(products.some((p) => p.id === id)).toBe(true);
      expect(getCommerce(id)?.priceConfirmed).toBe(true);
    }
  });

  it("never states a ₹ figure (the price box is the page's only price)", () => {
    for (const { productId, text } of [...allText(), { productId: "-", text: BUYER_GUIDE_CREDENTIALS }]) {
      expect({ productId, text, rupee: /₹|\bRs\.?\s?\d|\bINR\b|lakh/i.test(text) }).toEqual({ productId, text, rupee: false });
    }
  });

  it("never states a year, a warranty period, a certification or a performance claim", () => {
    const banned = [
      /\b(19|20)\d{2}\b/, // years date the copy and go stale
      /\b\d+\s*(-|–)?\s*(year|yr)s?\b.*warrant|warrant.*\b\d+\s*(year|yr)/i, // warranty periods live on /warranty only
      /\bISO\b|certif|BIS\b|compliant|complies|approved by/i,
      /years'? (of )?experience|\b\d+\+\s*(projects|clients|cabins|units)|\bhundreds of\b|\bthousands of\b/i,
      /we (have )?(installed|delivered|completed|supplied|built) (for|at|in)\b/i, // project claims
      /\bcheaper\b|\b\d+\s*%/i, // savings / percentage claims
    ];
    for (const { productId, text } of allText()) {
      for (const re of banned) {
        expect({ productId, text, pattern: String(re), hit: re.test(text) }).toEqual({ productId, text, pattern: String(re), hit: false });
      }
    }
  });

  it("links only to live product pages or known static routes", () => {
    for (const g of PRODUCT_BUYER_GUIDES) {
      for (const s of g.sections) {
        for (const p of s.paragraphs ?? []) {
          if (typeof p === "string") continue;
          const ok = productPaths.has(p.link.href) || STATIC_ROUTES.has(p.link.href) || categoryPaths.has(p.link.href);
          expect({ productId: g.productId, href: p.link.href, ok }).toEqual({ productId: g.productId, href: p.link.href, ok: true });
          // A guide never links to its own page.
          const self = products.find((x) => x.id === g.productId)!;
          expect(p.link.href).not.toBe(getProductDetailPath(self));
        }
      }
    }
  });

  it("headings and FAQ questions are unique across guides (no templated copy)", () => {
    const headings = PRODUCT_BUYER_GUIDES.flatMap((g) => [
      ...g.sections.map((s) => s.heading),
      g.faqHeading,
      ...(g.images ? [g.images.heading] : []),
      g.quote.heading,
    ]);
    expect(new Set(headings).size).toBe(headings.length);
    const questions = PRODUCT_BUYER_GUIDES.flatMap((g) => g.faqs.map((f) => f.question));
    expect(new Set(questions).size).toBe(questions.length);
  });

  it("every guide has at least five sections and five FAQs (owner-written copy excepted)", () => {
    for (const g of PRODUCT_BUYER_GUIDES) {
      if (OWNER_COPY_GUIDES.has(g.productId)) continue;
      expect(g.sections.length).toBeGreaterThanOrEqual(5);
      expect(g.faqs.length).toBeGreaterThanOrEqual(5);
    }
  });
});
