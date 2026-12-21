# Final Merchant readiness report: every remaining product and its blockers

Date: 2026-12-18 (second round). Source: `main` at b2d901ad (live build b2d901ad, verified), the live feed,
the catalogue in `src/data/`, and the company documents on the office laptop.

Status: **REPORT ONLY.** No price, page, Add to Cart, checkout, shipping rule or feed item changed. The
owner said: "Do not activate Add to Cart, change checkout, modify shipping logic or add Merchant feed items
without my separate approval." This report supersedes the first-round
[readiness report](readiness-2026-12-18.md) (merged as PR #497), which stays as the record of that round.

Companion documents in this round:
- [Transport calculations](transport-calculations-2026-12-18.md): product-wise, with the quotation evidence
- [Marketing Office delivery risk](marketing-office-delivery-risk-2026-12-18.md)
- [Dispatch-time table](dispatch-time-table-2026-12-18.md)
- [Dimension evidence](dimension-evidence-2026-12-18.md)
- [Security Cabin proposal](../pricing/security-cabin-price-proposal-2026-12-18.md), updated with quoted sizes
- From round one: [freight worksheet](freight-worksheet-2026-12-18.md), [rate card](freight-rate-card-2026-12-18.csv)
  (row 0 added), [size-listing plan](size-listings-plan-2026-12-18.md)

Quotation figures, freight amounts and customer details are in a private evidence file outside this
public repository. This report cites them as E1–E7.

## 1. Summary

| | Count |
|---|---|
| Live Merchant feed items (unchanged; checked after the #497 deploy) | **29** |
| Catalogue records not in the feed | **31** |
| Can enter Merchant **immediately** | **0** |
| **Priority: ready once the owner approves** (Driver Rest; Tool Crib also needs images that match its specification) | **2** |
| Online candidates, priced, blocked by delivery charge, size listings or dispatch time | 3 records (6 listings) |
| **Enquiry-only by owner decision** (G+1, G+2, multi-module; owner, 2026-12-18) | 4 |
| Blocked by images | 12 |
| Size, package or price not fixed | 3 |
| Never fed | 7 |
| **Total** | **31** |

Four facts drive most of the blockers:
1. **Delivery charges are unproven.** Company quotations price transport separately, and one quoted
   freight to a Zone 2 PIN exceeded the website's Zone 2 charge (E1). Decision D1 is open.
2. **Dispatch time conflicts.** The website and feed say dispatch in 7–10 working days. Every company
   quotation says delivery in 15–20 working days from advance (decision T1).
3. **Price per size.** Pages with several prices need one listing per size.
4. **Images.** The owner is sending images, and each used container needs a photograph of the actual unit.

## 2. Priority products: Tool Crib & Issue Counter and Driver Rest & Dispatch Cabin

### 2.1 Check results

| Check | Tool Crib & Issue Counter (POC-TCIC-2008) | Driver Rest & Dispatch Cabin (POC-DRDC-2010) |
|---|---|---|
| Price | ₹2,93,820 incl. GST, owner-approved 2026-12-17; stored ex-GST ₹2,49,000 | ₹3,39,840 incl. GST, owner-approved 2026-12-17; stored ex-GST ₹2,88,000 |
| Images | **Conditional.** No logo or text. But the page's final-verification PR (#498, draft) adds the gallery note "Images are design visualisations and may differ in detail from the specifications on this page." The owner kept the specification (laminated counter, two lockable mesh cages, two high-level ventilators) and will replace the images later. A feed image must show the item sold, so TCIC is fed only once the images match the specification, or the owner confirms they already do. | Pass: a 20 × 10 ft cabin with canopy and bench, as described |
| Dimensions | Corroborated: standard 20 × 8 ft container shell | Corroborated: the 20 × 10 ft size class appears in December quotations |
| Condition / identifiers | new / brand "Portable Office Cabin", `identifier_exists = no` | same |
| Returns | site-wide policy applies | same |
| Availability | in stock: made to order | same |
| Dispatch | **Fails:** page says "Confirmed in your written quotation"; needs a fixed time (T2) | **Fails:** same |
| Shipping | **Fails:** page says "Transport and placement are quoted separately"; the zone table is unproven (D1) | **Fails:** page says transport, unloading and placement are quoted separately; same D1 |
| Checkout | **Fails:** catalogued `kind: "custom"`, `priceConfirmed: false`, so not purchasable (protected) | same |
| Fixed scope | Page invites "Share your tool inventory so we can confirm the shelving and cage layout". Online, the layout must be the standard one shown; changes are quoted. | "The final site layout confirms the position of the entrance, yard-facing window and outdoor bench." Online, the standard layout is sold (handing can be mirrored); the cooler's external water connection stays a stated exclusion. |

### 2.2 What the owner must give

0. **Tool Crib images:** confirm the current images match the specification, or send the replacements.
   Driver Rest has no image blocker.
1. **D1:** confirm the zone charges cover one standard 20 ft load to the farthest PIN in every zone, or
   give the standard-load rates (rate card row 1). With no answer, these two cannot be priced for delivery.
2. **T2:** confirm dispatch in 7–10 working days for each fit-out.
3. **The protected approval phrase** for the configuration PR, then that PR's number.

### 2.3 The configuration PR, prepared but not built

Every file marked **P** is protected; the PR is built only after the phrase.

| File | Change |
|---|---|
| `src/data/productCommerce.ts` (**P**) | TCIC: `basePrice 0 → 249000`, `priceConfirmed false → true`, `kind "custom" → "product"`, `deliveryDays → DELIVERY` (the shared window), note updated. DRDC: the same with `288000`. `sellPrice()` gives exactly ₹2,93,820 and ₹3,39,840. **This one change makes both products purchasable and adds both to the feed** (neither has a feed exclusion). |
| `src/data/quoteOnlyPackagePrices.ts` | No change needed: the display-only price hides itself once a product is purchasable (`quoteOnlyPackagePrice()` returns nothing for purchasable SKUs). |
| `src/data/products.ts` | "Included in the Price": drop "(ex-works)". "Quoted Separately" becomes "Delivery: charged by PIN zone and shown at checkout before you pay. Optional installation at checkout." DRDC keeps "Not included: the external water connection for the cooler". |
| `ToolCribIssueCounterContainerContent.tsx`, `DriverRestDispatchCabinContent.tsx` | Replace "quoted separately" and "Request a Site Quote" wording with the buy-online wording; TCIC: "standard layout as shown; changes are quoted". |
| `merchantFeedPolicy.ts` (**P**) | Refresh the stale MSCO and CO-GEN notes in the same PR (round-one finding). |
| `src/data/quoteOnlyAvailabilityPill.ts` (added by #498) | Remove POC-TCIC-2008 from the set that hides the "Made to Order" pill; its test requires every listed SKU to be non-purchasable and absent from the feed. |
| Tests | `toolCribIssueCounterContainer.test.ts` and `driverRestDispatchCabin.test.ts` pin the enquiry state today (not purchasable, not fed, no offer); updated to pin the purchasable state. |

Coordination: the Tool Crib page's final-verification PR (#498, draft) does not touch
`productCommerce.ts`, `quoteOnlyPackagePrices.ts` or `products.ts`, but it adds the pill file and the
gallery note above. The configuration PR is built on top of #498 once #498 is merged or closed.

Before it is offered for merge, the full protected regression runs in a fresh anonymous browser at 320 px
and 1440 px: page price, Add to Cart, cart, guest-cart reload, checkout hydration, PIN code, delivery
charge, totals, Pay enabled (never clicked), JSON-LD offer, feed item, no horizontal overflow, and
quote-only products still not purchasable.

## 3. Listing structure: size listings and variants

The rule: one page per product × size, no two pages competing for the same "product + size" search, and
no two offers for the same item. Details are in the [size-listing plan](size-listings-plan-2026-12-18.md).

| Product | Structure | Why |
|---|---|---|
| Sleeping Cabin 20 × 10 / 30 × 10 ft | **One product family, two size variants**: a self-canonical child page per size, the size in each title, a shared `item_group_id` | Same product, different size; Google's variant model covers size |
| Dining Hall 20 × 10 / 40 × 12 ft | Same as above | Same |
| Toilet & Shower Block: toilet-only / toilets and showers | **Two separate products** with distinct titles; no shared `item_group_id` | They differ in layout, not size, and layout is not a Google variant attribute |
| Container Office 10 × 10 / 20 × 8 / 30 × 10 / 40 × 10 ft | Add to the existing Container Office family (20 × 10 ft is live) as size variants | The family already exists |
| Security Cabin 4 × 4 / 6 × 6 ft | One product family, two size variants | Sizes from the quotations; smaller than the live Guard Security Cabin (20 × 10) and Portable Shop Cabin (10 × 10), so no duplicate |
| MS Container Office Cabin | One listing, **only if** its measured build differs from Container Office 20 × 10 ft and MS Portable Cabins | Otherwise it is the same item at another price, so it is not listed |
| Used containers (KRMG and the city pages) | One listing per **actual photographed unit**; city pages without their own unit stay landing pages with no offer | Avoids duplicating the live Cargo Container for Sale and Pink container offers |
| Workmen Accommodation sizes | No Merchant listing: enquiry-only (owner) | Its size selector stays on the page |
| Branch pages (Reception, Laundry, Site Induction, Studio, 1BHK, Farm Stay) | Each its own product | Distinct use. Same-size pairs (Site Induction and Studio House, both 30 × 12 ft; 1BHK House and Porta Cabin, both 40 × 12 ft) need use-led titles so they don't target the same search |

## 4. Product-by-product table

Condition, identifiers and the return policy pass for every row, so the table lists only what blocks
each product.

| Product | SKU | Price incl. GST | Images | Dispatch | Shipping | Checkout | Status and remaining blockers |
|---|---|---|---|---|---|---|---|
| **Tool Crib & Issue Counter** | POC-TCIC-2008 | ₹2,93,820 | conditional: design visualisations that "may differ in detail" (#498) | T2 | D1 | protected change | **Priority:** images matching the spec (owner replacing them), D1, T2, phrase + PR approval (§2) |
| **Driver Rest & Dispatch Cabin** | POC-DRDC-2010 | ₹3,39,840 | pass | T2 | D1 | protected change | **Priority:** same |
| Sleeping Cabin 20 × 10 ft | POC-SSC | ₹1,99,420 | exteriors pass; interior shows a different furnished layout | T2 | D1 | size listing | Size listing; interior views stay off the feed; D1; T2 |
| Sleeping Cabin 30 × 10 ft | POC-SSC | ₹2,53,700 | as above | T3 | long load (D2) | size listing | Size listing; long-load rate; T3 |
| Dining Hall 20 × 10 ft | POC-WDH | ₹1,71,100 | pass | T2 | D1 | size listing | Size listing; D1; T2 |
| Dining Hall 40 × 12 ft | POC-WDH | ₹3,88,220 | pass | T3 | wide load (D2) | size listing | Size listing; wide-load rate; T3 |
| Toilet & Shower Block, toilet-only | POC-PTSB-4010 | ₹7,02,100 | pass | T3 | long load (D2) | two listings | Two products; long-load rate; T3 |
| Toilet & Shower Block, toilets and showers | POC-PTSB-4010 | ₹7,61,100 | pass | T3 | long load (D2) | two listings | as above |
| Workmen Accommodation G+1 | POC-WA-G1 | ₹22,16,040 – ₹44,82,820 (40 × 24 ft unpriced) | pass | — | multi-load + crane | — | **Enquiry-only (owner).** Page chip says "8–20 Working Days" (fix proposed, T4) |
| Compact Workforce Site | POC-CWS | ₹29,94,840 | pass | — | multi-load | — | **Enquiry-only (owner)** |
| 120 × 24 ft G+2 Labour Colony | POC-LC-120G2 | ₹67,24,820 | pass | — | multi-load + stacking | — | **Enquiry-only (owner)** |
| Portable Courtyard House | POC-PCH-2x3012 | ₹12,85,020 | pass | — | 2 wide loads | — | **Enquiry-only (owner)**: two modules |
| Porta Cabin 40 × 12 ft | POC-PC-PORTA | ₹16,52,000 | **fail:** a different building | site says 7–10 (T3) | wide load | purchasable on the site | Owner's images; wide-load rate; height and steel to confirm |
| VIP Container Office 40 × 14 ft | POC-VIP-40 | ₹9,44,000 | **fail:** a 20 ft container | site says 7–10 (T3) | wide load | purchasable on the site | Owner's images; wide-load rate and permit |
| Container Office 25 × 14 ft | POC-CO-GEN | ₹14,16,000 | **fail:** not the unit sold | site says 7–10 (T3) | wide load | purchasable on the site | Owner's images; wide-load rate |
| Container Office 10 × 10 ft | POC-CO-10X10 | ₹1,62,840 (SAMAN rule, not entered) | **fail:** none of this size | T2 | D1 | not priced yet | Images; price entry; D1; T2 |
| Container Office 20 × 8 ft | POC-CO-20X8 | ₹2,48,980 (SAMAN rule) | **fail** | T2 | D1 | not priced yet | as above |
| Container Office 30 × 10 ft | POC-CO-30X10 | ₹4,07,100 (SAMAN rule) | **fail** | T3 | long load | not priced yet | Images; long-load rate; T3 |
| Container Office 40 × 10 ft | POC-CO-40X10 | ₹5,38,080 (SAMAN rule) | **fail** | T3 | long load | not priced yet | as above |
| Used 20 ft container (As-Is) | POC-SC-KRMG | ₹59,000 | **fail:** design views, not the unit | 7–10 while in stock | D1 | purchasable on the site | Photograph of the actual unit, matched to its container number |
| Refurbished 20 ft (Krishnagiri page) | POC-SC-KRSH | ₹1,77,000 | **fail** | as above | D1 | purchasable on the site | Actual-unit photograph; not a duplicate of live offers; "Refurbished" vs condition `used` |
| Refurbished 20 ft (SIPCOT page) | POC-SC-SIPCOT | ₹1,77,000 | **fail** | as above | D1 | purchasable on the site | as above |
| Used 20 ft WWT (Chennai page) | POC-SC-CHN | ₹1,49,000 | **fail** | as above | D1 | purchasable on the site | as above |
| Refurbished 20 ft (Narasapura page) | POC-SC-NRSP | ₹1,48,000 | **fail** | as above | D1 | purchasable on the site | as above |
| MS Container Office Cabin | POC-CO-MSCO | none confirmed | logo removed; reference images | after size | after size | not purchasable | **Size not verifiable**; duplicate check against Container Office 20 × 10 ft and MS Portable Cabins |
| Security Cabin | POC-SC-SECAB | none confirmed | to check per size | 7–10 if confirmed | small-cabin rate (row 0) | not purchasable | Choose sizes (4 × 4, 6 × 6 ft found in quotations) and their online prices |
| Container Cafe & Restaurant | POC-CCR-CUSTOM | none | stacked cafe images | — | — | custom | Not a single product; one format and size needed |
| Steel Portable Cabin | POC-PC-STEEL | — | — | — | — | redirects | **Never fed:** same as MS Portable Cabins; 301 verified |
| Construction Site Portable Office | POC-SOC-CSPO | — | — | — | — | — | **Never fed:** duplicate of POC-SOC-20ST |
| Shipping Container Rental | POC-SC-RENT | — | — | — | — | — | **Never fed:** rental |
| Cargo Storage Containers guide | POC-CSC-GUIDE | — | — | — | — | — | **Never fed:** guide page |
| Cargo Containers guide | POC-CC-GUIDE | — | — | — | — | — | **Never fed:** guide page |
| Peenya container page | POC-SC-PNYA | — | — | — | — | — | **Never fed:** sells the live POC-CC-FS offer |
| Individual House Construction | POC-CIB-RCC | — | — | — | — | — | **Never fed:** a service |

Branch pages (not on the website yet; the same rules apply once merged):

| Page | Price incl. GST | Class | Blockers once merged |
|---|---|---|---|
| Resort Reception Cabin 20 × 10 ft | ₹3,52,820 | S | D1, T2, protected switch-on |
| Laundry Room Cabin 20 × 10 ft | ₹3,76,420 | S | D1, T2, protected switch-on |
| Site Induction & Training Cabin 30 × 12 ft | ₹5,77,020 | W | wide-load rate, T3, title vs Studio House |
| Studio House 30 × 12 ft | ₹6,31,300 | W | wide-load rate, T3 |
| 1BHK House 40 × 12 ft | ₹8,36,620 | W | wide-load rate, T3 |
| Farm Stay Cottage 20 × 12 ft (PR #495) | ₹4,23,620 per unit | W | wide-load rate, T3 |

## 5. Live feed items: issues reported, nothing changed

| Issue | Items | Decision |
|---|---|---|
| Delivery and assembly cannot be fully charged online | Marketing Office ₹84,00,000; Prefab Marketing Office ₹1,16,00,000 ([risk report](marketing-office-delivery-risk-2026-12-18.md): **high**) | D6. Recommended: enquiry-only |
| G+1, G+2 or multi-module but purchasable, against the owner's new rule | Labour Colony (G+2), Luxury Villa (G+1), Family Home 2BHK (800 sq ft, module count not on record), Prefab Porta Cabin (two modules) | D6 |
| 40 ft loads on the flat zone charge | 40ft Bunkhouse, Modern Container Office, Container Site Office | D1 / D2 |
| Dispatch 7–10 vs quotation template 15–20 | all 29 | T1 |
| Wide loads sold on the website (not in the feed) at the flat zone charge | Porta Cabin, VIP Container Office, Container Office 25 × 14 ft | D2 |

## 6. Everything the owner needs to decide or send

| # | Decision | Unblocks |
|---|---|---|
| D1 | Do the zone charges cover one standard 20 ft load in every zone? (One record says not for far Tamil Nadu.) | Tool Crib, Driver Rest and every class-S listing |
| D2 | Transporter rates, rate card rows 0–6 | Long, wide and small-cabin listings |
| D4 | Delivery charge per order or per load | Orders of several units |
| D6 | Live G+1, G+2 and multi-module items, including both Marketing Offices: keep, or move to enquiry-only | Live risk |
| T1 | 7–10 working days dispatch, or the quotation's 15–20? Align the other one | All products |
| T2 | Confirm 7–10 for each class-S and small-cabin row | Tool Crib, Driver Rest, size listings |
| T3 | Dispatch time for long and wide builds | Long and wide listings |
| T4 | Approve two wording fixes (Workmen Accommodation chip, Security Cabin dispatch row) | Page accuracy |
| S1 | MS Container Office Cabin: measured size | MSCO |
| S2 | Security Cabin: which sizes to sell, and their online prices | SECAB |
| S3 | Images: Porta, VIP, Container Office sizes; photographs of actual used units | 12 image-blocked items |
| S4 | Container Cafe & Restaurant: one format and size, if it is to be sold | CCR |
| S5 | Export the AutoCAD drawings to PDF; authorise the Supabase connector or export the quotations list | Dimension and freight evidence |
| P | The protected approval phrase and the configuration PR number | Any switch-on |

## 7. Work done in this round

| Item | Result |
|---|---|
| PR #497 (round-one documents) | **Merged** 2026-12-18 by owner approval. Merge commit b2d901ad (parents 26c8467e and cabc1fb2: no concurrent merge). |
| Its production deploy | Attempt 1 failed at "Configure SSH" (ssh-keyscan timed out 5 times). Nothing reached the server; the site stayed on 26c8467e (checked). The failed job was re-run once, and attempt 2 succeeded (deploy and verification steps green). |
| Live check after the deploy | build-info = b2d901ad; the feed has the same 29 items; Tool Crib, Driver Rest, Marketing Office, MS Container Office and home pages return 200; Steel Portable Cabin 301 → MS Portable Cabin. |
| Protected files | Not touched. No Add to Cart, checkout, shipping or feed change. |
