import type jsPDF from "jspdf";

export const LEGAL_FOOTER_TEXT =
  "This document is electronically generated and is valid without a physical signature or company seal as per applicable provisions of the Information Technology Act, 2000.";

// Layout of the legal footer (page units are mm, as in every PDF that uses it).
const LEGAL_FONT_SIZE = 8; // pt
const LEGAL_LINE_HEIGHT = 3.2;
const LEGAL_LAST_BASELINE_FROM_BOTTOM = 5;
const LEGAL_SIDE_MARGINS = 20; // total, left + right
const HELVETICA_CAP_HEIGHT = 0.72; // em
const PT_TO_MM = 25.4 / 72;

/**
 * Adds the IT Act 2000 legal footer (small, italic, centered) to the bottom
 * of every page of a jsPDF document. Call immediately before `doc.save()`.
 */
export function addLegalFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    const prevSize = doc.getFontSize();
    doc.setFont("helvetica", "italic");
    doc.setFontSize(LEGAL_FONT_SIZE);
    doc.setTextColor(110, 110, 110);
    const lines = doc.splitTextToSize(LEGAL_FOOTER_TEXT, pageWidth - LEGAL_SIDE_MARGINS) as string[];
    const startY = pageHeight - LEGAL_LAST_BASELINE_FROM_BOTTOM - (lines.length - 1) * LEGAL_LINE_HEIGHT;
    doc.text(lines, pageWidth / 2, startY, { align: "center" });
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(prevSize);
  }
}

/**
 * Top edge of the legal footer that addLegalFooter() prints on every page: the cap height above
 * its first line's baseline, in page units from the top. Anything drawn above it never touches the
 * footer. Measures with the footer's own font and leaves the document's font settings unchanged.
 */
export function legalFooterTop(doc: jsPDF): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const prevFont = doc.getFont();
  const prevSize = doc.getFontSize();
  doc.setFont("helvetica", "italic");
  doc.setFontSize(LEGAL_FONT_SIZE);
  const lines = doc.splitTextToSize(LEGAL_FOOTER_TEXT, pageWidth - LEGAL_SIDE_MARGINS) as string[];
  doc.setFont(prevFont.fontName, prevFont.fontStyle);
  doc.setFontSize(prevSize);
  const firstBaseline = pageHeight - LEGAL_LAST_BASELINE_FROM_BOTTOM - (lines.length - 1) * LEGAL_LINE_HEIGHT;
  return firstBaseline - LEGAL_FONT_SIZE * HELVETICA_CAP_HEIGHT * PT_TO_MM;
}
