import { describe, it, expect } from "vitest";
import { addLegalFooter, legalFooterTop } from "./pdfFooter";

// The unit-test runner defines a minimal `window` (see scripts/vitest-compat-register.mjs), which
// jsPDF's Node build adopts as its global object; lend it Node's own atob/btoa before loading jsPDF.
const loadJsPdf = async () => {
  const w = (globalThis as unknown as { window?: Record<string, unknown> }).window;
  if (w) {
    w.atob ??= globalThis.atob;
    w.btoa ??= globalThis.btoa;
  }
  return (await import("jspdf")).default;
};

const PT_PER_MM = 72 / 25.4;

describe("addLegalFooter", () => {
  it("prints the same two lines at the same place as before (8pt italic, last baseline 5 mm from the bottom)", async () => {
    const jsPDF = await loadJsPdf();
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    addLegalFooter(doc);
    const pdf = doc.output();
    // First line baseline 297 - 5 - 3.2 = 288.8 mm from the top = 8.2 mm from the bottom.
    const y = (8.2 * PT_PER_MM).toFixed(2);
    expect(pdf).toMatch(new RegExp(`[\\d.]+ ${y.replace(".", "\\.")}\\d* Td\\s*\\(This document is electronically generated`));
    expect(pdf).toContain("(Technology Act, 2000.) Tj");
  });
});

describe("legalFooterTop", () => {
  it("is the cap-height top of the footer's first line on A4", async () => {
    const jsPDF = await loadJsPdf();
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const top = legalFooterTop(doc);
    // 288.8 mm baseline minus 0.72 × 8 pt.
    expect(Math.abs(top - (288.8 - (0.72 * 8) / PT_PER_MM)) < 1e-3).toBe(true);
  });

  it("leaves the document's font settings unchanged and draws nothing", async () => {
    const jsPDF = await loadJsPdf();
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    doc.setFont("courier", "bold");
    doc.setFontSize(13);
    const before = doc.output();
    legalFooterTop(doc);
    expect(doc.getFont().fontName).toBe("courier");
    expect(doc.getFont().fontStyle).toBe("bold");
    expect(doc.getFontSize()).toBe(13);
    expect(doc.output()).toBe(before);
  });
});
