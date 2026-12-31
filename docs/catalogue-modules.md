# Catalogue modules: one product, one file

## Why

Before this change, every new product page added its records to the end of the same lists in nine shared files: products.ts, productCommerce.ts, productSEO.ts, productImages.ts, productImageCaptions.ts, productApplications.ts, quoteOnlyPackagePrices.ts, portableCabinRange.ts and ProductDetailServer.tsx. Two pages built at the same time inserted at the same line, so every open page PR conflicted after each merge. Each conflict then had to be resolved by hand or by `scripts/merge-main-append.mjs`.

From id 88 on, a product is added as a **catalogue module**: one file that holds the product's data. The seven shared data files and the product page read every module automatically. A new product edits none of them.

## What a new product adds

| File | What |
|---|---|
| `src/catalogue/products/p<id>-<slug>.ts` (new) | the module: product record, SEO, image text, gallery note and fit, application line, display-only quote price, range card |
| `src/catalogue/products/p<id>-<slug>.test.ts` (new, optional) | the product's own tests |
| `src/components/products/<Name>Content.tsx` (new) | the page's own content section, as before |
| `public/images/products/<slug>/…` (new) | the gallery images |
| `src/catalogue/registry.ts` | one line under `// slot <id>` |
| `src/catalogue/views.ts` | one line under `// slot <id>` (only if the page has a content section) |
| `src/data/productCommerce.ts` | the commerce record (see below) |

The registry and views lines are the only other shared edits. Each sits under the product's own pre-placed `// slot <id>` comment. Two products with different ids therefore insert at different places, separated by an unchanged line, and git merges them cleanly in either order. Two branches that claim the same id insert at the same place and conflict: that conflict is the alarm for a duplicate id.

**The commerce record, in two stages.** productCommerce.ts is a protected commerce file (CLAUDE.md), so this change leaves it byte-identical.

- **Until the owner approves the commerce block:** the record is appended at the end of the `PRODUCT_COMMERCE` array, exactly as for every product today. That one spot is the only place two new products can still conflict. `scripts/merge-main-append.mjs` and the page-branch updater already resolve it by keeping both records.
- **Once the owner approves it** (the exact protected-flow sentence, the PR approved by number, and the guest purchase-flow regression at 320 and 1440 px): `node --import tsx scripts/catalogue-modules.ts anchor-commerce` inserts the commerce block, `// slot 88`…`// slot 127`. It is comment lines only, placed directly after the `PRODUCT_COMMERCE` opening line. Each record then goes under its own `// slot <id>`, and no shared file conflicts at all. The block sits at the top, not the end, because every pending product branch appends at the end.

`npm test` (src/catalogue/catalogueModules.test.ts) proves both stages on the real files with `git merge-file`:
- with the block (seeded in memory while the file does not have it), ids 88 and 89 merge cleanly both ways in all three files, into the same result, and two different products under one id conflict;
- without it, the registry and views merge cleanly, and only the two commerce records at the end of productCommerce.ts conflict.

## Adding product N

1. Pick the id: `node --import tsx scripts/catalogue-modules.ts next` (run `git fetch` first). It prints the lowest slot id that is free on this tree and on every `content/` branch this clone knows.
2. Write the module. Its export name is `p` plus the id padded to three digits:

```ts
// src/catalogue/products/p088-portable-tea-stall.ts
import { defineCatalogueModule } from "@/catalogue/types";

export default defineCatalogueModule({
  product: {
    id: "88",
    sku: "POC-PTS-1010",
    name: "Portable Tea Stall – 10 × 10 ft",
    slug: "portable-tea-stall",
    category: "Portable Cabins",
    categorySlug: "portable-cabins",
    description: "…",
    shortDescription: "…",
    specifications: [{ label: "Size", value: "10 × 10 ft (100 sq ft)" }],
    features: ["…"],
    images: [
      "/images/products/portable-tea-stall/portable-tea-stall-front-corner.webp",
      "/images/products/portable-tea-stall/portable-tea-stall-front.webp",
    ],
    featured: false,
    inStock: true,
  },
  seo: { title: "…", description: "…", keywords: "…" },
  imageAltText: {
    "portable-tea-stall-front-corner.webp": "…",
    "portable-tea-stall-front.webp": "…",
  },
  galleryNote: "…",
  galleryFit: "contain",
  application: "…",
  // Enquiry-only: the one GST-inclusive display price, stored before GST in whole rupees.
  quoteOnlyPrice: { label: "Ex-works price", basePrice: 100_000, covers: "…", quotedSeparately: "…" },
  range: { group: "shops", cardAlt: ["portable-tea-stall-front-corner.webp", "Portable Tea Stall – 10 × 10 ft: …"] },
});
```

3. Register it in `src/catalogue/registry.ts`, directly below `// slot 88`:

```ts
// slot 88
export { default as p088 } from "./products/p088-portable-tea-stall";
// slot 89
```

4. If the page has its own content section, add it to `src/catalogue/views.ts`, directly below `// slot 88`. The component takes no props.

```ts
export { PortableTeaStallContent as v088 } from "@/components/products/PortableTeaStallContent";
```

5. Add the commerce record to `src/data/productCommerce.ts`. Put it directly below `// slot 88` if the commerce block is in; otherwise append it at the end of the `PRODUCT_COMMERCE` array, as today. Write it exactly as for any product. For an enquiry-only page that is `kind: "custom"`, `priceConfirmed: false`, `basePrice: 0`, so isPurchasable() and feedEligible() stay false.
6. `node --import tsx scripts/catalogue-modules.ts where 88` prints the three places as `file:line`.
7. Run `npm test`. Then run the usual checks: typecheck, lint, build, and the page and Merchant checks the release rules require.

Modules are pure data. They import only TYPES from `src/data/*`, plus values from leaf modules that import nothing from the catalogue (for prices, `@/lib/pricing/gst`). Every shared catalogue file imports the modules, so any other value import would create an import cycle.

## What the tests check (npm test)

`src/catalogue/catalogueModules.test.ts`:

- **Slots:** the blocks hold the same consecutive slot ids, and each used slot holds only its own id's line or record. Every commerce record from id 88 on belongs to a module. Once the commerce block is in, each one sits under its own slot. A half-present block (one marker line without the other) fails.
- **Commerce block:** `anchorCommerceSlots()` adds comment lines only, directly after the opening line, keeps the file's line endings, and refuses to run twice.
- **Registry:** every module file is registered once, under its own name. The export name matches the product id, and page content exists only for modules.
- **Module rules** (src/catalogue/validate.ts):
  - id within the slots; SKU and slug well formed;
  - name, category, descriptions, specification rows, features and SEO present;
  - every image a public path that exists under `public/`; image text only for the module's own images; a valid range group;
  - no price on the product record (one source of truth);
  - commerce record present, with the same SKU and stock state;
  - a purchasable product: a whole positive price and the site's 18% GST arithmetic, and no display-only price as well;
  - an enquiry-only product: never in the Merchant feed and `basePrice` 0; its display price a whole positive number with the same GST arithmetic.
- **Site-wide:** product ids, SKUs, slugs and URLs, and commerce ids and SKUs, are unique across every product, modules included.
- **Merchant feed:** the feed is rebuilt in process. Each of the 30 live items (`src/catalogue/merchantFeed30.baseline.json`, from the live feed fd549ccc) must be byte-identical. Change an entry only with the owner's approval of that product change.
- **Merge-conflict markers:** none in `src`, `app`, `scripts`, `docs` or `.github`.
- **Negative cases:** each check above is run on a deliberately broken fixture and must fail. The cases are a misnamed export, an id that disagrees with its name, a duplicate key, an image outside `/images/`, an enquiry-only product in the feed, a non-whole price, and others.

A duplicate also fails while the catalogue loads, before any test runs: two modules claiming the same key, or a module key that a shared file already holds, throws, so the build stops.

## Replenishing slots

`check` warns when fewer than 20 slots are free. On a fresh branch from the latest main, run `node --import tsx scripts/catalogue-modules.ts add 40`. It appends 40 slots to every block present, above each end line, and keeps each file's line endings. Once the commerce block is in, adding to it is a productCommerce.ts change, with the same approval as the block itself. It refuses while any of the last 10 slots is used, on this tree or on any `content/` branch. Open it as a PR of its own. Never renumber, reorder or delete slot lines: open branches insert relative to them.

## Existing products are unchanged

Products with ids below 88 stay exactly where they are, in the nine shared files. This change moves none of them, and no existing record, id, SKU, slug, price, image, SEO text or commerce setting changes.

Each of the seven shared data files gains one block at its end that attaches the modules' entries; in products.ts it is one line after the array. ProductDetailServer.tsx gains one lookup and one render line. productCommerce.ts is unchanged. With no module registered, every attach adds nothing, so the site's output is unchanged.

The wiring sits at the end of each file, after the lists, and the page-branch updater accepts the new files. Pending branches append inside the lists, so they and this change touch different lines.

## Pending product branches (migration)

Branches cut before this change keep working unchanged:

- They append their records at the end of the shared lists, as before. They merge onto main with this change by `scripts/merge-main-append.mjs`, or by the page-branch updater, exactly as today.
- No product data moves, so none of their verified results is invalidated, and the release order does not change.
- Tested with `git merge-tree` (no checkout) against all 11 pending release heads on 31 Dec 2026: stack-1229/01-coffee … 10-fix-55-meta and content/workmen-40x24-price. This change merges into each of them with **0 conflicts**. With the commerce block included as well, placed at the top of the array, it is still 0 conflicts for all 11. Placed at the end of the array, the block conflicted with all 10 stack heads, which is why it goes at the top.

Recommended order: the pending pages release in their approved order, and this change lands at its own approved slot. Either order works with no hand edits. Pages added later can still be the old kind until their branch is rebuilt as a module; nothing forces a conversion.

New pages from id 88 on use modules. Moving an existing product into a module is optional and done one product per PR. Its acceptance check is that the merged catalogue, the feed and every page are byte-identical before and after.

## Commerce stays in productCommerce.ts

A module carries no commerce record. The record (price, purchasability, feed eligibility) stays in `src/data/productCommerce.ts`, because that file is the protected commerce identity (CLAUDE.md). Two later steps each need the owner's protected-flow approval and the full guest purchase-flow regression:
1. the comment-only commerce block (`anchor-commerce`), which removes the last shared conflict;
2. optionally, moving commerce records into the modules, which changes that file's code.

## Rollback

Revert the merge commit of this change. It is additive, so the revert removes only:
- `src/catalogue/`;
- the wiring block at the end of each shared data file, the products.ts line and the ProductDetailServer.tsx lookup and render lines;
- the page-branch rule lines;
- `scripts/catalogue-modules.ts`, this document and the tests.

The commerce block, if it was approved later, is reverted by its own commit. If modules were added after this change, first move their records back into the shared files with the same content; their tests then show the same catalogue.
