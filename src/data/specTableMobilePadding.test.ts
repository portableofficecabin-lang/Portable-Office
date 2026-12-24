import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/**
 * Owner decision (2026-12-24): the product-page Specifications table must not cut text off on a 320 px phone.
 * The table sits in a rounded card with overflow-hidden, so a table wider than the card is clipped without any
 * page-level horizontal scroll to show it. Below sm (640 px) the cells use 12 px side padding (px-3) and a value
 * word too long for its cell may break ([overflow-wrap:anywhere]); from sm up the cells keep px-6 and normal
 * wrapping, exactly as before. Styling only: no wording, data, structured data or feed change.
 */
describe("product page: Specifications table fits a 320 px phone", () => {
  const stripComments = (code: string) => code.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  const source = stripComments(readFileSync("src/views/ProductDetailServer.tsx", "utf8"));
  const start = source.indexOf(">Specifications</h2>");
  const block = source.slice(start, source.indexOf("</table>", start));

  it("renders the Specifications table once, in its rounded overflow-hidden card", () => {
    expect(start > 0).toBe(true);
    expect(source.split(">Specifications</h2>").length).toBe(2);
    expect(block.includes('<div className="bg-card rounded-xl shadow-card overflow-hidden">')).toBe(true);
    expect(block.includes('<table className="w-full">')).toBe(true);
  });

  it("uses 12 px side padding below sm and the original 24 px from sm up, on both cells", () => {
    expect(block.includes('<td className="px-3 sm:px-6 py-4 font-medium text-foreground w-1/3">{spec.label}</td>')).toBe(true);
    expect(block.includes('<td className="px-3 sm:px-6 py-4 text-muted-foreground max-sm:[overflow-wrap:anywhere]">{spec.value}</td>')).toBe(true);
    expect(/<td className="px-6 /.test(block)).toBe(false);
  });

  it("lets only a value word break, and only below sm, so labels never split mid-word and desktop wraps as before", () => {
    expect((block.match(/max-sm:\[overflow-wrap:anywhere\]/g) ?? []).length).toBe(1);
    expect(/(^|[\s"'`])(\[overflow-wrap:anywhere\]|break-all|break-words|overflow-x-hidden|overflow-x-auto)(?=[\s"'`]|$)/m.test(block)).toBe(false);
  });

  it("keeps the rows, their order, keys and striping unchanged", () => {
    expect(block.includes("{(product.specifications || []).map((spec, index) => (")).toBe(true);
    expect(block.includes('<tr key={spec.label} className={index % 2 === 0 ? "bg-muted/30" : "bg-card"}>')).toBe(true);
    expect((block.match(/<td /g) ?? []).length).toBe(2);
  });
});
