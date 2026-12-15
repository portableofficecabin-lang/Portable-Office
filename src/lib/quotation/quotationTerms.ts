import type jsPDF from "jspdf";

/**
 * Quotation Pro — Sale / Rental Terms & Conditions.
 *
 * A quotation carries two independent, editable sets of terms and prints only the selected one:
 *   - `terms`        the Sales Terms & Conditions. This is the field every quotation saved before
 *                    the Sale/Rental split already has, so an older quotation keeps its saved terms
 *                    and opens as a Sale quotation.
 *   - `rental_terms` the Rental Terms & Conditions (absent on older quotations until Rental is
 *                    first selected, when the six defaults below are filled in).
 * `quotation_type` says which set the preview and PDF show. Switching never touches the other set.
 */
export type QuotationType = "sale" | "rental";

export interface QuotationTermsFields {
  quotation_type?: QuotationType;
  terms: string[];
  rental_terms?: string[];
}

/** The Sales terms Quotation Pro has always started new quotations with (unchanged wording). */
export const DEFAULT_SALE_TERMS: readonly string[] = [
  "GST extra as applicable",
  "Transportation extra unless specified",
  "Delivery timeline depends on advance payment",
  "Work starts after work order / advance",
  "Quotation validity: 7 days",
  "Additional work will be charged extra",
];

/** The owner's six default Rental terms (wording and numbering as supplied, 2026-12-04). */
export const DEFAULT_RENTAL_TERMS: readonly string[] = [
  "1. Rental security deposit. The client shall pay the rental security deposit stated in this quotation.",
  "2. Both-way freight charges. Transportation charges apply for delivery from our factory to the client’s site and for return from the client’s site to our factory.",
  "3. Minimum rental period. The minimum rental period is six months.",
  "4. Loading and unloading at the client’s site. The client shall arrange and bear the cost of unloading at delivery and loading for return at their site.",
  "5. Transportation responsibility. The client shall arrange and pay for transportation in both directions.",
  "6. Loading and unloading at our factory. We will handle loading for dispatch and unloading on return at our factory.",
];

export const normalizeQuotationType = (value: unknown): QuotationType => (value === "rental" ? "rental" : "sale");

export const termsHeading = (type: QuotationType): string =>
  type === "rental" ? "Rental Terms & Conditions" : "Sales Terms & Conditions";

/** The rental set of a quotation, falling back to the defaults when it has never been filled in. */
export const rentalTermsOf = (q: QuotationTermsFields): string[] => q.rental_terms ?? [...DEFAULT_RENTAL_TERMS];

/** The set the preview and PDF print: the Sales or the Rental terms, never both. */
export const selectedTerms = (q: QuotationTermsFields): string[] =>
  normalizeQuotationType(q.quotation_type) === "rental" ? rentalTermsOf(q) : (q.terms ?? []);

/* ------------------------------------------------------------------------------------------------
 * Points: how the typed terms are displayed.
 *
 *  - Every term box starts a new point.
 *  - A line that starts with the user's own number or bullet ("1.", "2)", "(a)", "iv.", "•", "-")
 *    starts a new point and keeps that marker exactly as typed.
 *  - A plain line (no number or bullet) is shown as a "•" bullet point — unless it sits directly
 *    under a line the user numbered or bulleted, in which case it is a line break inside that point.
 *  - A blank line ends the current point.
 * ---------------------------------------------------------------------------------------------- */
export interface TermPoint {
  /** The marker as typed ("1.", "(a)", "-"), or "•" for a plain point. */
  marker: string;
  /** True when the user typed the marker; false for an automatic bullet. */
  typed: boolean;
  /** The point's lines, hard line breaks preserved; the first line has its marker removed. */
  lines: string[];
}

// "1." "12)" "1.2." "(3)" "a." "B)" "(c)" "iv." "(ii)" — must be followed by whitespace or end of line,
// so "1.5 tonnes" or "18% GST" are never read as numbering.
const NUMBER_MARKER = /^(\(\s*(?:\d+|[a-zA-Z]|[ivx]+|[IVX]+)\s*\)|(?:\d+(?:\.\d+)*|[a-zA-Z]|[ivx]+|[IVX]+)[.)])(?:\s+(.*))?$/;
// Bullet glyphs that are unambiguous even without a following space.
const GLYPH_BULLET = /^([•·▪◦●○■□➤►✓✔])\s*(.*)$/;
// Dash / asterisk bullets need a following space, so "-5%" or "*Note" stay plain text.
const DASH_BULLET = /^([-–—*])(?:\s+(.*))?$/;

const matchMarker = (line: string): { marker: string; text: string } | null => {
  const m = NUMBER_MARKER.exec(line) ?? GLYPH_BULLET.exec(line) ?? DASH_BULLET.exec(line);
  return m ? { marker: m[1].replace(/\s+/g, ""), text: (m[2] ?? "").trim() } : null;
};

export function parseTermPoints(terms: readonly string[]): TermPoint[] {
  const points: TermPoint[] = [];
  for (const entry of terms) {
    let current: TermPoint | null = null; // each term box starts a new point
    for (const raw of String(entry ?? "").replace(/\r\n?/g, "\n").split("\n")) {
      const line = raw.trim();
      if (!line) {
        current = null;
        continue;
      }
      const marked = matchMarker(line);
      if (marked) {
        current = { marker: marked.marker, typed: true, lines: [marked.text] };
        points.push(current);
      } else if (current?.typed) {
        current.lines.push(line);
      } else {
        current = { marker: "•", typed: false, lines: [line] };
        points.push(current);
      }
    }
  }
  return points;
}

/* ------------------------------------------------------------------------------------------------
 * PDF: the terms box, laid out page by page.
 * ---------------------------------------------------------------------------------------------- */
// Geometry in mm, type sizes in pt.
const PAD_X = 4;
const PAD_TOP = 3.4;
const HEADING_SIZE = 10;
const HEADING_ASCENT = 3.1; // box top + PAD_TOP → heading baseline
const HEADING_GAP = 2.5; // heading baseline → top of the first line
const HEADING_BLOCK = PAD_TOP + HEADING_ASCENT + HEADING_GAP;
const BODY_SIZE = 8.2;
const LINE_H = 3.75;
const LINE_BASELINE = 2.75; // line top → baseline
const POINT_GAP = 1.6;
const PAD_BOTTOM = 2.6; // bottom of the last line box → box bottom
const MARKER_GAP = 1.8;
const BOX_FILL: [number, number, number] = [243, 244, 246]; // light grey
const BOX_BORDER: [number, number, number] = [75, 85, 99]; // visible dark-grey border
const BOX_BORDER_WIDTH = 0.35;
const EPS = 0.01;

export interface TermsLayoutPoint {
  marker: string;
  /** Already wrapped to the text column; every entry is one printed line. */
  lines: string[];
}

export interface TermsBoxLine {
  /** Printed only on a point's first line; continuation lines align under the text. */
  marker: string | null;
  text: string;
  baseline: number;
}

export interface TermsBoxSegment {
  /** True when this segment starts on a new page (the caller adds the page before drawing). */
  newPage: boolean;
  /** True for every segment after the first: its heading reads "… (continued)". */
  continued: boolean;
  top: number;
  bottom: number;
  headingBaseline: number;
  lines: TermsBoxLine[];
}

/**
 * Pure page layout for the terms box: where it starts, where each line goes and where it breaks
 * onto a new page. The heading always stays with the first point; a point moves to the next page
 * whole when it fits on one page and is split line by line only when it is taller than a page.
 */
export function layoutTermsBox(
  points: readonly TermsLayoutPoint[],
  geo: { top: number; pageTop: number; pageBottom: number },
): TermsBoxSegment[] {
  const segments: TermsBoxSegment[] = [];
  if (points.length === 0) return segments;

  const capacity = geo.pageBottom - geo.pageTop - HEADING_BLOCK - PAD_BOTTOM; // line space on a fresh page
  let seg!: TermsBoxSegment;
  let cy = 0; // top of the next line

  const start = (top: number, newPage: boolean) => {
    seg = { newPage, continued: segments.length > 0, top, bottom: top, headingBaseline: top + PAD_TOP + HEADING_ASCENT, lines: [] };
    segments.push(seg);
    cy = top + HEADING_BLOCK;
  };
  const close = () => {
    seg.bottom = cy + PAD_BOTTOM;
  };
  const fits = (height: number) => cy + height + PAD_BOTTOM <= geo.pageBottom + EPS;
  const place = (marker: string | null, text: string, gapBefore: number) => {
    cy += gapBefore;
    seg.lines.push({ marker, text, baseline: cy + LINE_BASELINE });
    cy += LINE_H;
  };

  // Keep the heading with the first point (or with as much of it as one page can hold).
  const firstHeight = Math.min(points[0].lines.length * LINE_H, capacity);
  const atPageTop = geo.top <= geo.pageTop + EPS;
  if (!atPageTop && geo.top + HEADING_BLOCK + firstHeight + PAD_BOTTOM > geo.pageBottom + EPS) start(geo.pageTop, true);
  else start(geo.top, false);

  for (const point of points) {
    const lines = point.lines.length > 0 ? point.lines : [""];
    const height = lines.length * LINE_H;
    const gap = seg.lines.length > 0 ? POINT_GAP : 0;

    if (fits(gap + height)) {
      lines.forEach((text, i) => place(i === 0 ? point.marker : null, text, i === 0 ? gap : 0));
      continue;
    }
    if (height <= capacity + EPS && seg.lines.length > 0) {
      // Fits on one page: keep the point together on the next page.
      close();
      start(geo.pageTop, true);
      lines.forEach((text, i) => place(i === 0 ? point.marker : null, text, 0));
      continue;
    }
    // Taller than a page: split it, but never leave a lone line at the foot of a page.
    let gapBefore = gap;
    if (seg.lines.length > 0 && !fits(gap + 2 * LINE_H)) {
      close();
      start(geo.pageTop, true);
      gapBefore = 0;
    }
    lines.forEach((text, i) => {
      if (!fits(gapBefore + LINE_H) && seg.lines.length > 0) {
        close();
        start(geo.pageTop, true);
        gapBefore = 0;
      }
      place(i === 0 ? point.marker : null, text, gapBefore);
      gapBefore = 0;
    });
  }
  close();
  return segments;
}

// Helvetica in jsPDF prints WinAnsi characters only; other bullet glyphs print as "•" in the PDF.
const PDF_SAFE_MARKER_GLYPHS = new Set(["•", "·", "-", "–", "—", "*"]);
const pdfMarker = (marker: string) => (marker.length === 1 && !PDF_SAFE_MARKER_GLYPHS.has(marker) ? "•" : marker);

export interface DrawTermsBoxOptions {
  heading: string;
  terms: readonly string[];
  x: number;
  y: number;
  width: number;
  pageTop: number;
  pageBottom: number;
}

/**
 * Draws the selected terms in a bordered, light-grey box and returns the y below it. Draws nothing
 * (and returns `y` unchanged) when the terms are empty.
 */
export function drawTermsBox(doc: jsPDF, o: DrawTermsBoxOptions): number {
  const points = parseTermPoints(o.terms);
  if (points.length === 0) return o.y;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(BODY_SIZE);
  const markers = points.map((p) => pdfMarker(p.marker));
  const markerWidth = Math.max(...markers.map((m) => doc.getTextWidth(m))) + MARKER_GAP;
  const markerX = o.x + PAD_X;
  const textX = markerX + markerWidth;
  const textWidth = o.width - 2 * PAD_X - markerWidth;
  const laid: TermsLayoutPoint[] = points.map((p, i) => ({
    marker: markers[i],
    lines: p.lines.flatMap((line) => (line ? (doc.splitTextToSize(line, textWidth) as string[]) : [""])),
  }));

  const segments = layoutTermsBox(laid, { top: o.y, pageTop: o.pageTop, pageBottom: o.pageBottom });
  for (const seg of segments) {
    if (seg.newPage) doc.addPage();
    doc.setFillColor(...BOX_FILL);
    doc.setDrawColor(...BOX_BORDER);
    doc.setLineWidth(BOX_BORDER_WIDTH);
    doc.rect(o.x, seg.top, o.width, seg.bottom - seg.top, "FD");

    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(HEADING_SIZE);
    doc.text(seg.continued ? `${o.heading} (continued)` : o.heading, markerX, seg.headingBaseline);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(BODY_SIZE);
    for (const line of seg.lines) {
      if (line.marker) doc.text(line.marker, markerX, line.baseline);
      if (line.text) doc.text(line.text, textX, line.baseline);
    }
  }
  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);
  return segments[segments.length - 1].bottom;
}

/* ------------------------------------------------------------------------------------------------
 * Database sync (public.quotations).
 *
 *  - `terms` (text)            the printed terms, newline-separated — the column's meaning since it was
 *                              created; Sales Quotation reads and edits it too.
 *  - `quotation_type` (text)   'sale' | 'rental'               (migration 20261204120000)
 *  - `sale_terms` (jsonb)      the Sales set, one string per point (keeps line breaks inside a point)
 *  - `rental_terms` (jsonb)    the Rental set, likewise
 * ---------------------------------------------------------------------------------------------- */
export interface QuotationTermsRow {
  terms?: unknown;
  quotation_type?: unknown;
  sale_terms?: unknown;
  rental_terms?: unknown;
}

const toStringArray = (value: unknown): string[] | null =>
  Array.isArray(value) && value.every((v) => typeof v === "string") ? [...(value as string[])] : null;
const splitPrinted = (text: string) => text.split("\n").filter(Boolean);

export function termsDbPayload(q: QuotationTermsFields) {
  return {
    terms: selectedTerms(q).join("\n"),
    quotation_type: normalizeQuotationType(q.quotation_type),
    sale_terms: q.terms ?? [],
    rental_terms: q.rental_terms ?? null,
  };
}

/** quotations columns added by later migrations, grouped by migration. */
export const QUOTATION_OPTIONAL_COLUMN_GROUPS: readonly (readonly string[])[] = [
  ["advance_paid", "balance_due"], // 20260630120000_quotation_advance_balance
  ["quotation_type", "sale_terms", "rental_terms"], // 20261204120000_quotation_sale_rental_terms
  ["document"], // 20261208170000_quotation_full_document (see quotationSync.ts)
];

/**
 * After a failed quotations upsert: the columns to leave out of the retry because the database has
 * not been migrated for them yet. When the error names a column, only that column's migration group
 * is dropped; an unnamed schema error drops every optional column still in the payload. Any other
 * error returns [] (no retry).
 */
export function optionalColumnsToDrop(payloadKeys: readonly string[], error: { code?: string; message?: string }): string[] {
  const msg = error.message || "";
  const schemaError =
    error.code === "PGRST204" || /schema cache|advance_paid|balance_due|quotation_type|sale_terms|rental_terms/i.test(msg);
  if (!schemaError) return [];
  const present = QUOTATION_OPTIONAL_COLUMN_GROUPS.filter((g) => g.some((c) => payloadKeys.includes(c)));
  const named = present.filter((g) => g.some((c) => msg.includes(c)));
  return (named.length > 0 ? named : present).flat().filter((c) => payloadKeys.includes(c));
}

export function termsFromDbRow(row: QuotationTermsRow): Required<Pick<QuotationTermsFields, "quotation_type">> & QuotationTermsFields {
  const type = normalizeQuotationType(row.quotation_type);
  const printed = typeof row.terms === "string" ? row.terms : null;
  let sale = toStringArray(row.sale_terms);
  let rental = toStringArray(row.rental_terms);

  if (sale === null) {
    // A row saved before the Sale/Rental split: its `terms` are the Sales terms (old behaviour kept).
    if (type === "sale") sale = printed ? splitPrinted(printed) : [...DEFAULT_SALE_TERMS];
    else sale = [...DEFAULT_SALE_TERMS];
  } else if (type === "sale" && printed !== null && sale.join("\n") !== printed) {
    // The printed terms were edited elsewhere (Sales Quotation) after this set was stored.
    sale = splitPrinted(printed);
  }
  if (type === "rental" && printed !== null && (rental === null || rental.join("\n") !== printed)) {
    rental = splitPrinted(printed);
  }

  return { quotation_type: type, terms: sale, ...(rental ? { rental_terms: rental } : {}) };
}
