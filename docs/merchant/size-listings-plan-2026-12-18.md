# Size-listing plan — one Merchant listing per priced size

Date: 2026-12-18. Status: **PLAN ONLY.** Nothing here is built yet. Each size listing makes a size
purchasable, which is a protected change, so it is built only after the owner approves this plan and
gives the protected approval phrase.

> **Update, later on 2026-12-18:** the final structure for each product is in §3 of the
> [final readiness report](readiness-final-2026-12-18.md). Changes since this plan: the Workmen
> Accommodation sizes stay enquiry-only (owner), and the Security Cabin gets two size listings
> (4 × 4 and 6 × 6 ft, from company quotations) if the owner approves them.

## 1. Why sizes need their own listings

Google allows **one price per feed item**, and that price must be the one the landing page shows. A
page that shows two or more prices (a size selector or a layout chooser) cannot be one feed item. Each
size becomes its own item, with its own SKU, price, images and landing URL, grouped under one
`item_group_id` so that Google shows them as sizes of one product.

## 2. How: reuse the existing size-family system

The site already does this for the Container Office Cabin (`src/data/productFamilies.ts`). Its
20 × 10 ft size is live in the feed as POC-CO-20X10 at `/products/container-office/20x10-ft`. The same
system is used for every new size, so nothing new is invented:

- The **parent page stays** at its current URL as the overview with the size selector. Existing rankings
  and links keep working. No URL is removed or redirected.
- Each priced size gets a **child page** `/products/<parent>/<size>` with a self-referencing canonical,
  its own H1 and title ("<Product>, <L × W> ft"), its own price box, and Add to Cart once approved.
- `<g:item_group_id>` is shared and `<g:size>` differs, so Google groups the sizes instead of treating
  them as duplicates.
- Built-in safety: a size page is indexed and enters the sitemap and feed **only** when it has a
  confirmed price, an approved page (`contentComplete`) and its own image
  (`variantIsSearchEligible` / `variantIsFeedEligible`). An unpriced size cannot leak into search.

## 3. Keyword cannibalisation guard

Owner rule (2026-11-05): one product × place intent per page.

- The parent targets the product family ("Workmen Accommodation G+1"). Each child targets only its size
  ("Workmen Accommodation 60 × 24 ft G+1"). Children never repeat each other's size in titles, meta
  descriptions, H1s or intros.
- No city or place names on size pages; place intent stays with the city pages.
- Body copy differs per size (rooms, beds, layout, area). Shared paragraphs stay on the parent.
- Before release: `npm run seo:inventory` shows no new H1 × place collision against production, and the
  8-word overlap check between sibling sizes stays at or below 9%.

## 4. The listings

Prices are the owner-approved prices, unchanged.

| Parent page (today) | Proposed size listings: SKU, price incl. GST | Images per size | Notes |
|---|---|---|---|
| Standalone Workmen Sleeping Cabin (POC-SSC) | POC-SSC-2010 · 20 × 10 ft · ₹1,99,420<br>POC-SSC-3010 · 30 × 10 ft · ₹2,53,700 | Yes, both sizes | Interior views show a different furnished layout from the package, so the feed image is the exterior and the interiors are dropped from the feed only |
| Prefab Workmen Dining Hall (POC-WDH) | POC-WDH-2010 · 20 × 10 ft · ₹1,71,100<br>POC-WDH-4012 · 40 × 12 ft · ₹3,88,220 | Yes, both sizes | 40 × 12 ft waits for the wide-load delivery charge |
| Workmen Accommodation G+1 (POC-WA-G1) | POC-WA-G1-6024 · ₹22,16,040<br>POC-WA-G1-8024 · ₹29,54,720<br>POC-WA-G1-9024 · ₹33,02,820<br>POC-WA-G1-10024 · ₹38,14,820<br>POC-WA-G1-12024 · ₹44,82,820 | Yes, every size | 40 × 24 ft has no price, so no listing. All sizes wait for the multi-load delivery and crane decision (freight worksheet D3, D5) |
| Container Office Cabin (family exists) | POC-CO-10X10 · ₹1,62,840<br>POC-CO-20X8 · ₹2,48,980<br>POC-CO-30X10 · ₹4,07,100<br>POC-CO-40X10 · ₹5,38,080 | **No.** The owner is sending them | Size pages already exist (unpriced, so not indexed). Prices follow the SAMAN rule (SAMAN × 0.96). Each size is released when its image arrives |

The 40 × 10 ft Toilet & Shower Block (POC-PTSB-4010) has one size and **two layouts** (toilet-only
₹7,02,100; toilet-plus-shower ₹7,61,100). Layout is not a size, so these become two separate products
with distinct titles ("Toilet Block 40 × 10 ft" and "Toilet & Shower Block 40 × 10 ft"), not a size
family. The current page remains the parent overview.

Single-price pages need no split: Tool Crib (POC-TCIC-2008), Driver Rest (POC-DRDC-2010), Compact
Workforce Site (POC-CWS), G+2 Labour Colony (POC-LC-120G2) and Courtyard House (POC-PCH-2x3012).

## 5. Duplicates to avoid

| Risk | Rule |
|---|---|
| Sleeping Cabin 20 × 10, Dining Hall 20 × 10, Driver Rest 20 × 10 (same footprint) | Different fit-outs and titles. Each is its own product; no overlapping title words beyond the size. |
| Workmen Accommodation 60 × 24 G+1 vs Compact Workforce Site (contains a 60 × 24 G+1 block) | The site is a three-building package; its title and copy say so and do not target "workmen accommodation 60 × 24". |
| G+2 Labour Colony 120 × 24 vs live Labour Colony 80 × 24 G+2 (POC-LC-PREFAB) | Different sizes and titles. The live item is unchanged. |
| MS Container Office Cabin vs Container Office 20 × 10 / MS Portable Cabins | See the readiness report §6: one offer per identical build. |
