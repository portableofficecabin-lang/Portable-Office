# Dispatch-time correction proposal: 15–20 working days

Date: 2026-12-18. Status: **PROPOSAL ONLY, SUBJECT TO THE OWNER'S CONFIRMATION.** No page, checkout,
feed or JSON-LD text changes.

The owner asked, on 2026-12-18: "Prepare a separate dispatch-time correction proposal using 15–20 working
days from advance, subject to my confirmation." This proposal stands apart from the
[dispatch-time table](dispatch-time-table-2026-12-18.md) of the previous round. That table proposed keeping
7–10 days where capacity allowed; this one applies the 15–20 working days the company's own quotations
promise.

## 1. The conflict being corrected

| Where | What it says today |
|---|---|
| Website, checkout, Product JSON-LD and Merchant feed (all 29 live items) | "Dispatched within **7–10 working days**", Monday to Saturday, plus 1–10 working days in transit by zone. The feed sends `min_handling_time 7` and `max_handling_time 10` for every item. |
| Every company quotation (Quotation Pro default text, `src/views/admin/QuotationPro.tsx`) | "Delivery Timeline: **15–20 working days from advance**" |

Both cannot be right for the same factory. Google requires the handling time to be accurate. If an order
placed online arrives later than the published window, that is an accuracy problem for Merchant
listings, and for Google Customer Reviews once they are switched on.

## 2. Proposed wording and figures

| Item | Today | Proposed |
|---|---|---|
| Dispatch window (`DISPATCH_WORKING_DAYS` in `src/data/shippingZones.ts`) | 7–10 working days | **15–20 working days** |
| Counted on | Monday to Saturday | unchanged |
| Counted from | not stated on the website | **"from payment"** for online orders. Online orders are paid in full, so the quotation's "from advance" becomes "from payment". Written quotations keep "from advance". |
| Website wording | "Dispatched within 7–10 working days" | "Dispatched within 15–20 working days of payment (Monday to Saturday)" |
| Feed `min_handling_time` / `max_handling_time` | 7 / 10 | **15 / 20** |
| Product JSON-LD `handlingTime` | 7–10 days | 15–20 days |
| Door-to-door estimate (dispatch + transit), shown on product pages and at checkout | Zone 1: 8–12 · Zone 2: 9–14 · Zone 3: 10–15 · Zone 4: 12–20 · product pages: "8–20 Working Days" | Zone 1: **16–22** · Zone 2: **17–24** · Zone 3: **18–25** · Zone 4: **20–30** · product pages: "**16–30 Working Days**" |

One figure for every made-to-order product needs no per-product code. Everything above reads the one
constant, except the hand-written copy listed in §4.

## 3. Product by product

| Products | Class | Today | Proposed | Note |
|---|---|---|---|---|
| **Live fabricated items (24)**: Executive Portable Cabin 20ft, Portable Shop Cabin, MS Portable Cabin, Prefabricated Portable Cabin, Office Portable Cabin, Prefab Labour Hutment, Labour Hutment, Prefab Porta Cabin 20 × 20, Portable Cabin (PUF), Modular Office Cabin, Steel Office Container, Standard Site Office Container, Portable Cabin 40ft Bunkhouse, Modern Container Office 40 × 8, Portable Toilet Block 4-Unit, Guard Security Cabin, Site Office Container (MFR), Container Site Office 40 × 10, Container Office 20 × 10, Family Prefab Home 2BHK, Luxury Prefab Villa G+1, Prefab Labour Colony, Marketing Office, Prefab Marketing Office | S, L, M | 7–10 | **15–20** | The two Marketing Offices leave the feed if draft PR #508 is approved. The G+1, G+2 and multi-module items have their own decision (D6). |
| **Live container items (5)**: Storage Container 20ft (POC-CSC-2040), Shipping Container 20ft GP (POC-SC-40HC), Cargo Shipping Container (POC-SC-CARGO), Used Cargo Container (POC-CC-FS, used), Pink Cargo Storage Container (POC-CSC-PINK, used) | supplied | 7–10 | **15–20**, or the owner keeps a shorter figure | Supplied as containers rather than fabricated, so they may ship sooner. A shorter figure for these five needs a per-item handling time in the feed and JSON-LD (protected logic). One figure for all is simpler. **Owner chooses (T5).** |
| Tool Crib & Issue Counter, Driver Rest & Dispatch Cabin | S | "Confirmed in your written quotation" | **15–20** when they go online | priority products |
| Sleeping Cabin 20 × 10 / 30 × 10, Dining Hall 20 × 10 / 40 × 12 | S, L, W | quotation note | 15–20 | size listings |
| Toilet & Shower Block 40 × 10 | L | quotation note | 15–20, **or the owner states a longer figure** | plumbing and sanitary fit-out |
| Container Office 10 × 10 / 20 × 8 / 30 × 10 / 40 × 10 | S, L | quotation note | 15–20 | size listings |
| Porta Cabin 40 × 12, VIP Container Office 40 × 14, Container Office 25 × 14 (purchasable on the website, not fed) | W | **7–10** (shown on the page today) | **15–20** | the same constant corrects them |
| Security Cabin 4 × 4 / 6 × 6 | XS | "8–20 Working Days" chip, plus a "Dispatch Time: 7–10 working days" specification row | 15–20 | the specification row must change with it (T4 of the dispatch-time table) |
| Used 20 ft containers on city pages (KRMG, KRSH, SIPCOT, CHN, NRSP) | stock | 7–10 | as T5 | each still needs a photograph of the actual unit |
| Studio House 30 × 12, 1BHK House 40 × 12 (on the website, enquiry-only), and the branch pages (Reception, Laundry, Training, Farm Stay) | S, W | quotation note | 15–20 when they go online | |
| Workmen Accommodation G+1, Compact Workforce Site, G+2 Labour Colony, Courtyard House | M | quotation note (G+1 shows the generic chip) | **none: enquiry-only** | the written quotation sets the programme |

## 4. What would change in the code, once confirmed

About 129 references to the dispatch window (the constant or a hand-typed "7–10") sit in 35 source files.
Six test files pin today's figure.

| Group | Files | Protected? |
|---|---|---|
| The constant: `DISPATCH_WORKING_DAYS` | `src/data/shippingZones.ts` | **Yes, in effect.** Checkout's estimated delivery, the Merchant feed handling time (`app/api/merchant-feed/route.ts`) and the Product JSON-LD `handlingTime` (`src/lib/seo/structured-data.ts`) all read it. |
| Pages that read the constant | product page and size page (`ProductDetailServer.tsx`, `ProductVariantView.tsx`), shipping pop-up, Shipping & Delivery policy page (`ShippingDelivery.tsx`), Google Customer Reviews opt-in (`googleCustomerReviews.ts`, off today) | follow automatically |
| Hand-typed "7–10" copy | home page (hero, Why Choose Us, How It Works), category pages, container pages (Bangalore, SIPCOT, Peenya, Narasapura, Krishnagiri, Chennai, For Sale), Porta Cabin, Prefabricated Portable Cabin, Cabin Portable, Portable Shop Cabin, Steel Portable Cabin, Projects, Cities We Serve, FAQs, SEO promotions, buyer facts and guides, `products.ts`, `cityPages.ts`, the organisation description in `structured-data.ts` | text only, but the JSON-LD file is protected |
| Tests | `dispatchWindowCopy.test.ts`, `shippingPostalRanges.test.ts`, `promotionBuyerFacts.test.ts`, `claimDecisions.test.ts`, `sitewideClaims.test.ts`, `shippingBangaloreFaq.test.ts` | updated to pin 15–20 |
| Quotation Pro | already says 15–20 | no change |

Because the change alters the live feed, the JSON-LD offers and checkout's delivery estimate for all 29
live items, it needs **the owner's separate approval, the protected approval phrase and that PR's
number**. After merge, Merchant Center reads the new handling time at the next feed fetch, and Google
shows later delivery dates on the listings.

Before merge, the full protected regression runs in a fresh anonymous browser at 320 px and 1440 px: the
price, cart and totals must not change, only the estimate.

## 5. Owner decisions

| # | Decision |
|---|---|
| T1 | Confirm **15–20 working days** as the dispatch time for online orders, counted from payment, Monday to Saturday. |
| T5 | The five stock-container items, and used containers generally: 15–20 like everything else, or a shorter figure (needs per-item handling time). |
| T6 | Toilet & Shower Block and other plumbing-heavy builds: 15–20, or a longer figure. |
| T7 | Approve building the change as one PR (protected), after T1. |
