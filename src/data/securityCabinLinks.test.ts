import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { getProductBuyerGuide } from "./productBuyerGuides";
import { REFERENCE_IMAGE_LABEL, visibleImageLabel } from "./productImageDisclosure";

/**
 * Security cabins (Search Console phase, 2026-11-27): both model pages point to the category, which
 * owns "security cabin(s)"; /products/security-cabin gains a WhatsApp action; its two content images
 * have no recorded source, so each is captioned "Reference image", without a location claim.
 */
const content = readFileSync(join(process.cwd(), "src/components/products/SecurityCabinContent.tsx"), "utf8");

describe("security cabin pages", () => {
  it("/products/security-cabin offers WhatsApp and links the category", () => {
    expect(content).toContain("href={COMPANY.whatsapp.url}");
    expect(content).toMatch(/href="\/products\/category\/security-cabins"[^>]*>\s*security cabins\s*<\/Link>/);
  });

  it("its content images keep reference-image alts with no location claim; no caption while image labels are off", () => {
    const alts = [...content.matchAll(/alt="([^"]+)"/g)].map((m) => m[1]);
    expect(alts.length).toBe(2);
    for (const alt of alts) {
      expect(alt.startsWith("Reference image of ")).toBe(true);
      expect(/Bangalore|India/.test(alt)).toBe(false);
    }
    // Both "Reference image" captions stay in the code behind the image-label switch, which has been
    // off since the owner's 2026-12-15 request ("i dont want any label below the picture").
    const gated = /visibleImageLabel\(REFERENCE_IMAGE_LABEL\) && \(\s*<figcaption[^>]*>\{REFERENCE_IMAGE_LABEL\}<\/figcaption>/g;
    expect((content.match(gated) ?? []).length).toBe(2);
    expect(content).not.toMatch(/<figcaption[^>]*>Reference image<\/figcaption>/);
    expect(visibleImageLabel(REFERENCE_IMAGE_LABEL)).toBeUndefined();
    expect(content).not.toMatch(/Illustrative/);
  });

  it("the Guard Security Cabin guide links the category", () => {
    const guide = getProductBuyerGuide("6")!;
    const links = guide.sections.flatMap((s) => s.paragraphs ?? []).filter((p) => typeof p !== "string");
    expect(links.some((p) => typeof p !== "string" && p.link.href === "/products/category/security-cabins" && p.link.label === "security cabins")).toBe(true);
  });
});
