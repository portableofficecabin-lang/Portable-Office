import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import { feedEligible, getCommerce, isPurchasable } from "./productCommerce";
import { products } from "./products";
import { quoteOnlyDeliveryNote } from "./quoteOnlyDeliveryNotes";

/**
 * Security Cabin and Workmen Accommodation G+1 state no delivery window while enquiry-only (owner, 2026-12-24, P3).
 *
 * Both pages printed the template's "Dispatch 7–10 working days + 1–10 working days transit" line and an
 * "8–20 Working Days" Delivery chip, although neither product is sold online and production has confirmed
 * no dispatch time for either. The Security Cabin record and copy also promised 7–10 working days for
 * "standard sizes" while the page sells no standard size. A quoteOnlyDeliveryNotes.ts entry now replaces the
 * template window on both pages, and the Security Cabin wording says the dispatch date comes with the
 * written quotation. No commerce record, price, feed entry or checkout file changes.
 */
// The test runner compiles JSX to React.createElement (tsconfig "jsx": "preserve"), so the server
// components rendered below need React in scope.
(globalThis as { React?: typeof React }).React = React;

const PAGES = [
  { id: "26", sku: "POC-SC-SECAB", note: "Dispatch and delivery estimates are confirmed in your quotation." },
  { id: "39", sku: "POC-WA-G1", note: "Dispatch, delivery and installation timelines are confirmed in your quotation." },
] as const;

/** Any stated day or week window, such as "7–10 working days", "8–20 Working Days" or "2-4 weeks". */
const WINDOW = /\b\d+\s*[–-]\s*\d+\s*(?:working\s+)?(?:days|weeks)\b/i;

describe("Security Cabin and Workmen Accommodation G+1 show the quotation note, not a delivery window", () => {
  for (const { id, sku, note } of PAGES) {
    it(`${sku}: enquiry-only, never fed, and shows its note only while not sold online`, () => {
      expect(getCommerce(id)?.sku).toBe(sku);
      expect(isPurchasable(id)).toBe(false);
      expect(feedEligible().some((c) => c.sku === sku)).toBe(false);
      expect(quoteOnlyDeliveryNote(sku, isPurchasable(id))).toBe(note);
      expect(WINDOW.test(note)).toBe(false);
      // The moment the SKU is sold online it shows its real dispatch window again.
      expect(quoteOnlyDeliveryNote(sku, true)).toBeUndefined();
    });

    it(`${sku}: the key-spec grid has no Delivery chip and no window`, () => {
      const commerce = getCommerce(id)!;
      const html = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce }));
      expect(html).toContain("SIZE");
      expect(html.includes("DELIVERY")).toBe(false);
      expect(WINDOW.test(html)).toBe(false);
    });
  }

  it("a fed SKU keeps its Delivery chip and window (the note never reaches a product sold online)", () => {
    const fed = feedEligible();
    expect(fed.length).toBeGreaterThan(0);
    const html = renderToStaticMarkup(React.createElement(ProductKeySpecs, { commerce: fed[0] }));
    expect(html).toContain("DELIVERY");
    expect(html).toContain(fed[0].deliveryDays);
  });

  it("the product template hides the trust-strip window and swaps the buy-box chip for the note", () => {
    const view = readFileSync("src/views/ProductDetailServer.tsx", "utf8");
    expect(view).toContain("const deliveryNote = quoteOnlyDeliveryNote(commerce?.sku, purchasable);");
    expect(view).toContain("{!deliveryNote && (");
    expect(view).toContain("{deliveryNote ? (");
  });
});

describe("Security Cabin record and copy promise no dispatch window", () => {
  const secab = products.find((p) => p.id === "26")!;

  it("its Dispatch Time row and features say the dispatch date comes with the written quotation", () => {
    expect(secab.sku).toBe("POC-SC-SECAB");
    const dispatch = secab.specifications.find((s) => s.label === "Dispatch Time")?.value ?? "";
    expect(dispatch).toBe("Confirmed in your written quotation");
    expect(secab.features).toContain("Pan-India delivery; dispatch date confirmed in your written quotation");
    const text = [
      secab.description ?? "",
      secab.shortDescription ?? "",
      ...secab.specifications.map((s) => `${s.label}: ${s.value}`),
      ...secab.features,
    ].join("\n");
    expect(WINDOW.test(text)).toBe(false);
  });

  it("its page copy (lead time and FAQ) states no window", () => {
    const content = readFileSync("src/components/products/SecurityCabinContent.tsx", "utf8");
    expect(WINDOW.test(content)).toBe(false);
    expect(content).toContain(
      "The dispatch date for every security cabin, standard or customised, is set out in your written quotation, together with transport and optional installation.",
    );
    expect(content).toContain(
      "Your written quotation states the dispatch date, delivery and installation for your cabin’s size, material and location.",
    );
  });
});

describe("Workmen Accommodation G+1 record and copy promise no dispatch window", () => {
  it("its record and page copy state no window (the quotation sets the programme)", () => {
    const waG1 = products.find((p) => p.id === "39")!;
    expect(waG1.sku).toBe("POC-WA-G1");
    const text = [
      waG1.description ?? "",
      waG1.shortDescription ?? "",
      ...waG1.specifications.map((s) => `${s.label}: ${s.value}`),
      ...waG1.features,
    ].join("\n");
    expect(WINDOW.test(text)).toBe(false);
    const content = readFileSync("src/components/products/WorkmenAccommodationContent.tsx", "utf8");
    expect(WINDOW.test(content)).toBe(false);
  });
});
