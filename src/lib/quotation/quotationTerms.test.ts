import { describe, it, expect } from "vitest";
import {
  DEFAULT_RENTAL_TERMS,
  DEFAULT_SALE_TERMS,
  drawTermsBox,
  layoutTermsBox,
  normalizeQuotationType,
  optionalColumnsToDrop,
  parseTermPoints,
  rentalTermsOf,
  selectedTerms,
  termsDbPayload,
  termsFromDbRow,
  termsHeading,
  type TermsLayoutPoint,
} from "./quotationTerms";

describe("default terms", () => {
  it("keeps the existing Sales terms unchanged", () => {
    expect([...DEFAULT_SALE_TERMS]).toEqual([
      "GST extra as applicable",
      "Transportation extra unless specified",
      "Delivery timeline depends on advance payment",
      "Work starts after work order / advance",
      "Quotation validity: 7 days",
      "Additional work will be charged extra",
    ]);
  });

  it("has the owner's six Rental terms, numbered 1–6", () => {
    expect(DEFAULT_RENTAL_TERMS).toHaveLength(6);
    expect(parseTermPoints(DEFAULT_RENTAL_TERMS).map((p) => p.marker)).toEqual(["1.", "2.", "3.", "4.", "5.", "6."]);
    expect(DEFAULT_RENTAL_TERMS[0]).toBe(
      "1. Rental security deposit. The client shall pay the rental security deposit stated in this quotation.",
    );
    expect(DEFAULT_RENTAL_TERMS[2]).toBe("3. Minimum rental period. The minimum rental period is six months.");
    expect(DEFAULT_RENTAL_TERMS[5]).toBe(
      "6. Loading and unloading at our factory. We will handle loading for dispatch and unloading on return at our factory.",
    );
  });

  it("names each set's heading", () => {
    expect(termsHeading("sale")).toBe("Sales Terms & Conditions");
    expect(termsHeading("rental")).toBe("Rental Terms & Conditions");
  });
});

describe("selected terms (Sale / Rental kept separate)", () => {
  it("treats a quotation saved before the split as Sale with its saved terms", () => {
    const old = { terms: ["Old term A", "Old term B"] };
    expect(normalizeQuotationType(undefined)).toBe("sale");
    expect(selectedTerms(old)).toEqual(["Old term A", "Old term B"]);
    expect(rentalTermsOf(old)).toEqual([...DEFAULT_RENTAL_TERMS]);
  });

  it("switching type never changes either set", () => {
    let q = { quotation_type: "sale" as const, terms: ["Sale edited"], rental_terms: ["Rental edited"] } as {
      quotation_type: "sale" | "rental";
      terms: string[];
      rental_terms?: string[];
    };
    q = { ...q, quotation_type: "rental" };
    expect(selectedTerms(q)).toEqual(["Rental edited"]);
    q = { ...q, quotation_type: "sale" };
    expect(selectedTerms(q)).toEqual(["Sale edited"]);
    expect(q.rental_terms).toEqual(["Rental edited"]);
  });
});

describe("parseTermPoints", () => {
  it("keeps typed numbering and bullets exactly as typed", () => {
    const points = parseTermPoints(["1. First", "2) Second", "(a) Third", "iv. Fourth", "• Fifth", "- Sixth", "1.2. Seventh"]);
    expect(points.map((p) => [p.marker, p.typed, p.lines])).toEqual([
      ["1.", true, ["First"]],
      ["2)", true, ["Second"]],
      ["(a)", true, ["Third"]],
      ["iv.", true, ["Fourth"]],
      ["•", true, ["Fifth"]],
      ["-", true, ["Sixth"]],
      ["1.2.", true, ["Seventh"]],
    ]);
  });

  it("shows plain points on separate lines as bullets", () => {
    const points = parseTermPoints(["GST extra", "Transport extra\nInstallation extra"]);
    expect(points.map((p) => [p.marker, p.typed, p.lines])).toEqual([
      ["•", false, ["GST extra"]],
      ["•", false, ["Transport extra"]],
      ["•", false, ["Installation extra"]],
    ]);
  });

  it("keeps a line break inside a numbered point and starts new points at typed markers", () => {
    const points = parseTermPoints(["1. Rental security deposit.\r\nThe client shall pay it.\n2. Freight\n\nPlain after blank"]);
    expect(points.map((p) => [p.marker, p.lines])).toEqual([
      ["1.", ["Rental security deposit.", "The client shall pay it."]],
      ["2.", ["Freight"]],
      ["•", ["Plain after blank"]],
    ]);
  });

  it("does not read figures as numbering", () => {
    const points = parseTermPoints(["1.5 tonnes crane needed", "18% GST extra", "-5% discount", "2026 rates"]);
    expect(points.every((p) => p.marker === "•" && !p.typed)).toBe(true);
    expect(points.map((p) => p.lines[0])).toEqual(["1.5 tonnes crane needed", "18% GST extra", "-5% discount", "2026 rates"]);
  });

  it("drops empty entries, so empty terms produce no points", () => {
    expect(parseTermPoints([])).toEqual([]);
    expect(parseTermPoints(["", "   ", "\n\n"])).toEqual([]);
  });
});

describe("layoutTermsBox", () => {
  const pts = (n: number, lines = 1): TermsLayoutPoint[] =>
    Array.from({ length: n }, (_, i) => ({ marker: `${i + 1}.`, lines: Array.from({ length: lines }, (_, j) => `p${i + 1} l${j + 1}`) }));
  const geo = { pageTop: 12, pageBottom: 279 };

  it("fits short terms in one box on the current page", () => {
    const segs = layoutTermsBox(pts(6), { ...geo, top: 100 });
    expect(segs).toHaveLength(1);
    expect(segs[0].newPage).toBe(false);
    expect(segs[0].continued).toBe(false);
    expect(segs[0].lines).toHaveLength(6);
    expect(segs[0].bottom).toBeLessThanOrEqual(279);
  });

  it("keeps the heading with the first point", () => {
    const segs = layoutTermsBox(pts(2, 3), { ...geo, top: 265 });
    expect(segs[0].newPage).toBe(true);
    expect(segs[0].continued).toBe(false);
    expect(segs[0].top).toBe(12);
  });

  it("continues on the next page with a (continued) segment and keeps each point whole", () => {
    const segs = layoutTermsBox(pts(30, 2), { ...geo, top: 150 });
    expect(segs.length).toBeGreaterThan(1);
    expect(segs[1].newPage).toBe(true);
    expect(segs[1].continued).toBe(true);
    for (const s of segs) {
      expect(s.bottom).toBeLessThanOrEqual(279 + 0.01);
      expect(s.lines[0].marker).not.toBeNull(); // no segment starts mid-point
    }
    const markers = segs.flatMap((s) => s.lines.filter((l) => l.marker).map((l) => l.marker));
    expect(markers).toHaveLength(30);
  });

  it("splits only a point taller than a whole page", () => {
    const segs = layoutTermsBox([{ marker: "1.", lines: Array.from({ length: 90 }, (_, i) => `l${i}`) }], { ...geo, top: 12 });
    expect(segs.length).toBeGreaterThan(1);
    expect(segs.flatMap((s) => s.lines)).toHaveLength(90);
    expect(segs[1].lines[0].marker).toBeNull();
  });

  it("lays out nothing for no points", () => {
    expect(layoutTermsBox([], { ...geo, top: 50 })).toEqual([]);
  });
});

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

describe("drawTermsBox (jsPDF)", () => {
  it("draws the selected heading, keeps the text and continues across pages", async () => {
    const jsPDF = await loadJsPdf();
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const long = Array.from({ length: 24 }, (_, i) => `${i + 1}. Point ${i + 1}. ${"A long wrapped sentence for the box. ".repeat(4)}`);
    const end = drawTermsBox(doc, { heading: termsHeading("rental"), terms: long, x: 12, y: 200, width: 186, pageTop: 12, pageBottom: 279 });
    expect(doc.getNumberOfPages()).toBeGreaterThan(1);
    expect(end).toBeGreaterThan(12);
    const pdf = doc.output();
    expect(pdf).toContain("(Rental Terms & Conditions) Tj");
    expect(pdf).toContain("(Rental Terms & Conditions \\(continued\\)) Tj");
  });

  it("returns y unchanged and draws nothing for empty terms", async () => {
    const jsPDF = await loadJsPdf();
    const doc = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
    const before = doc.output().length;
    expect(drawTermsBox(doc, { heading: "x", terms: ["", " "], x: 12, y: 80, width: 186, pageTop: 12, pageBottom: 279 })).toBe(80);
    expect(doc.output().length).toBe(before);
  });
});

describe("database sync", () => {
  it("writes the printed set to `terms` and both sets to their own columns", () => {
    const q = { quotation_type: "rental" as const, terms: ["S1", "S2\nline"], rental_terms: ["1. R1\nmore"] };
    expect(termsDbPayload(q)).toEqual({
      terms: "1. R1\nmore",
      quotation_type: "rental",
      sale_terms: ["S1", "S2\nline"],
      rental_terms: ["1. R1\nmore"],
    });
    expect(termsFromDbRow(termsDbPayload(q))).toEqual(q); // round trip keeps line breaks inside points
  });

  it("reads a row saved before the split exactly as before", () => {
    expect(termsFromDbRow({ terms: "A\nB\n\nC" })).toEqual({ quotation_type: "sale", terms: ["A", "B", "C"] });
    expect(termsFromDbRow({ terms: null })).toEqual({ quotation_type: "sale", terms: [...DEFAULT_SALE_TERMS] });
    expect(termsFromDbRow({ terms: "X", quotation_type: "sale", sale_terms: null, rental_terms: null })).toEqual({
      quotation_type: "sale",
      terms: ["X"],
    });
  });

  it("keeps an emptied set empty", () => {
    expect(termsFromDbRow(termsDbPayload({ quotation_type: "sale", terms: [] }))).toEqual({ quotation_type: "sale", terms: [] });
  });

  it("trusts `terms` when another screen edited the printed set", () => {
    const row = { ...termsDbPayload({ quotation_type: "sale", terms: ["Old"], rental_terms: ["R"] }), terms: "Edited in Sales Quotation" };
    expect(termsFromDbRow(row)).toEqual({ quotation_type: "sale", terms: ["Edited in Sales Quotation"], rental_terms: ["R"] });
  });

  it("drops only the missing migration's columns on a schema error", () => {
    const keys = ["id", "terms", "advance_paid", "balance_due", "quotation_type", "sale_terms", "rental_terms"];
    expect(optionalColumnsToDrop(keys, { code: "PGRST204", message: "Could not find the 'rental_terms' column of 'quotations' in the schema cache" })).toEqual([
      "quotation_type",
      "sale_terms",
      "rental_terms",
    ]);
    expect(optionalColumnsToDrop(keys, { code: "PGRST204", message: "Could not find the 'advance_paid' column" })).toEqual([
      "advance_paid",
      "balance_due",
    ]);
    expect(optionalColumnsToDrop(keys, { code: "PGRST204", message: "schema cache" })).toHaveLength(5);
    expect(optionalColumnsToDrop(keys, { code: "42501", message: "permission denied" })).toEqual([]);
    expect(optionalColumnsToDrop(["id", "terms"], { code: "PGRST204", message: "schema cache" })).toEqual([]);
  });
});
