import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";

/**
 * #361 (owner, 2026-11-30): unsupported wind, seismic and salt-spray figures, the unverified 80/60 μm paint
 * thicknesses and the Prefab Porta Cabin's unsupported "Service Life" / "Relocations" rows are not on the
 * page spec tables or in Google Shopping, and no removal promotes another unsupported row into the
 * highlights.
 */
async function feedItems(): Promise<Map<string, string>> {
  const xml = await merchantFeedGET().text();
  const items = new Map<string, string>();
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const id = /<g:id>([^<]*)<\/g:id>/.exec(m[1])?.[1];
    if (id) items.set(id, m[1]);
  }
  return items;
}
const highlights = (item: string) => [...item.matchAll(/<g:product_highlight>([^<]*)<\/g:product_highlight>/g)].map((m) => m[1]);
const detailNames = (item: string) => [...item.matchAll(/<g:attribute_name>([^<]*)<\/g:attribute_name>/g)].map((m) => m[1]);

describe("Shopping spec rows carry no unsupported claims (#361)", () => {
  it("no item submits the removed wind, seismic, salt-spray or paint-thickness figures", async () => {
    for (const [id, item] of await feedItems()) {
      const found = [/km\/h/i, /IS 875/, /seismic/i, /salt spray/i, /\d+\s*(μm|µm|microns?)/i, /m\/s\b/].filter((re) => re.test(item));
      expect({ id, found: found.map((re) => re.source) }).toEqual({ id, found: [] });
    }
  });

  it("Prefab Porta Cabin: Service Life and Relocations are gone from the page specs and the feed", async () => {
    const ppcb = products.find((p) => p.sku === "POC-PC-PPCB");
    expect(ppcb).toBeTruthy();
    const labels = ppcb!.specifications.map((s) => s.label);
    expect(labels.includes("Service Life")).toBe(false);
    expect(labels.includes("Relocations")).toBe(false);
    expect(labels.includes("Wind Load")).toBe(false);

    const item = (await feedItems()).get("POC-PC-PPCB");
    expect(item).toBeTruthy();
    const names = detailNames(item!);
    expect(names.includes("Service Life")).toBe(false);
    expect(names.includes("Relocations")).toBe(false);
    // Since 2026-12-04 the owner's six rows for the 20 × 20 ft configuration: six highlights, one per row.
    expect(highlights(item!).length).toBe(6);
    expect(highlights(item!).length).toBe(labels.length);
  });

  it("Prefab Porta Cabin page copy states no service-life or relocation figures", async () => {
    const { readFileSync } = await import("node:fs");
    const { stripComments } = await import("../lib/seo/cityBlocks");
    const ppcb = products.find((p) => p.sku === "POC-PC-PPCB")!;
    const copy = [ppcb.description, ppcb.shortDescription, ...ppcb.features, stripComments(readFileSync("src/components/products/PrefabPortaCabinContent.tsx", "utf8"))].join("\n");
    expect(/15\s*[–-]\s*25\+?\s*(-\s*)?years?/i.test(copy)).toBe(false);
    expect(/5\s*[–-]\s*10\s*(times|relocations)/i.test(copy)).toBe(false);
  });

  it("Labour hutments keep the frame material their product record states", async () => {
    const item = (await feedItems()).get("POC-LH-WORKER")!;
    expect(highlights(item)).toContain("Structure: Galvanized steel frames");
  });

  it("Pink container paint row states the coating system without thicknesses", async () => {
    const item = (await feedItems()).get("POC-CSC-PINK")!;
    expect(highlights(item)).toContain("Paint System: Epoxy primer + PU topcoat");
  });
});
