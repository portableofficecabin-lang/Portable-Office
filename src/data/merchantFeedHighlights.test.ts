import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";

/**
 * #361 (owner, 2026-11-30): unsupported wind, seismic and salt-spray figures and the unverified 80/60 μm
 * paint thicknesses are not submitted to Google Shopping, and removing a row never promotes another
 * unverified row into the highlights. Rows marked `feedHighlight: false` stay in product_detail.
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

  it("Prefab Porta Cabin: the removed highlight is not refilled by an unverified row", async () => {
    const item = (await feedItems()).get("POC-PC-PPCB");
    expect(item).toBeTruthy();
    const h = highlights(item!);
    expect(h.some((x) => x.startsWith("Service Life:"))).toBe(false);
    expect(h.some((x) => x.startsWith("Relocations:"))).toBe(false);
    expect(h.length).toBe(5);
    // Still submitted as product details, exactly as the page shows them.
    expect(detailNames(item!).includes("Service Life")).toBe(true);
    expect(detailNames(item!).includes("Relocations")).toBe(true);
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
