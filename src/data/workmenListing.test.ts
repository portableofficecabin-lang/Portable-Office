import { describe, it, expect } from "vitest";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { products } from "./products";

/**
 * Owner, 2026-12-01 (#392): the Workmen Accommodation (POC-WA-G1) Shopping listing carries no
 * unsupported BIS or NBC wording. Feed items are built from the title, the description and the
 * specification rows (never from `features`), so both the spec rows and the rendered item are checked.
 */
const BIS_NBC = /\b(BIS|NBC)\b/;

async function feedItem(sku: string): Promise<string | undefined> {
  const xml = await merchantFeedGET().text();
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    if (m[1].includes(`<g:id>${sku}</g:id>`)) return m[1];
  }
  return undefined;
}

describe("Workmen Accommodation listing (#392)", () => {
  it("spec rows, which become feed highlights and details, carry no BIS / NBC claim", () => {
    const wa = products.find((p) => p.sku === "POC-WA-G1");
    expect(wa).toBeTruthy();
    for (const s of wa!.specifications) {
      expect({ row: s.label, bisNbc: BIS_NBC.test(`${s.label} ${s.value}`) }).toEqual({ row: s.label, bisNbc: false });
    }
  });

  it("description and title carry no BIS / NBC claim", () => {
    const wa = products.find((p) => p.sku === "POC-WA-G1")!;
    expect(BIS_NBC.test(`${wa.name} ${wa.description} ${wa.shortDescription}`)).toBe(false);
  });

  it("when the item is in the feed, its rendered XML carries no BIS / NBC wording", async () => {
    const item = await feedItem("POC-WA-G1");
    if (item) expect(BIS_NBC.test(item)).toBe(false);
  });
});
