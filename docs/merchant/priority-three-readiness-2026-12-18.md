# Merchant readiness: Driver Rest & Dispatch Cabin, Sleeping Cabin 20 × 10 ft, Dining Hall 20 × 10 ft

Date: 2026-12-18. Status: **PLAN ONLY.** Nothing is switched on. The owner asked: "Prioritize Driver Rest,
Sleeping Cabin 20 × 10 ft and Dining Hall 20 × 10 ft for Merchant readiness" and "Keep all protected
purchase-flow changes pending separate approval."

These three need **no new information**: price, size, images and specification are all on record. What
remains are the owner's decisions and the protected switch-on.

> **Correction, 2026-12-22.** The Images row below was wrong for all three. It checked each view's size and
> file only, not whether the view matches what the page says. Comparing every feature in the copy with the
> views found:
>
> - **Driver Rest:** the copy described a separate dispatch room, an internal sliding window, seating on two
>   walls, a notice board, a water-cooler point and a roof-extension outdoor bench. The views show none of
>   these: one room with a steel bench, a charging shelf and a counter at the far end.
> - **Sleeping Cabin 20 × 10 ft:** the interior shows four double bunks and four lockers and no table. The
>   package has three bunks, six lockers and a folding table.
> - **Dining Hall:** both interiors show a stainless-steel serving counter; the copy said laminated. The
>   40 × 12 ft interior also shows more tables than the copy's four. That is a separate open question.
>
> The owner chose the corrections on 2026-12-22:
>
> - Driver Rest's text is matched to the views. Its price of ₹3,39,840 is kept for now, and the owner will
>   confirm whether it still fits the reduced fit-out.
> - The 20 × 10 ft sleeping cabin's interior view is hidden.
> - The counter is called stainless steel.
>
> These are made in a separate draft PR. All three stay enquiry-only, and the decisions in §2 are still
> open.

## 1. Check results

| Check | Driver Rest & Dispatch Cabin | Sleeping Cabin 20 × 10 ft | Dining Hall 20 × 10 ft |
|---|---|---|---|
| Record today | POC-DRDC-2010 (id 56), `kind: "custom"`, `priceConfirmed: false` | POC-SSC (id 49), two sizes on one page, `priceConfirmed: false` | POC-WDH (id 52), two sizes on one page, `priceConfirmed: false` |
| Price incl. GST (owner-approved) | **₹3,39,840** (₹2,88,000 before GST) | **₹1,99,420** (₹1,69,000) | **₹1,71,100** (₹1,45,000) |
| Where the price is shown today | display-only package price (`quoteOnlyPackagePrices.ts`) | size selector, display only (`quoteOnlyPriceOptions.ts`) | size selector, display only (`quoteOnlyPriceOptions.ts`) |
| Size | 20 × 10 ft: **pass** | 20 × 10 ft: **pass** | 20 × 10 ft: **pass** |
| Images | ~~pass~~ **failed; text corrected 2026-12-22** (see the correction above): `driver-rest-dispatch-cabin-three-quarter.webp` (feed image), entrance, interior | **pass** (exteriors): `standalone-sleeping-cabin-front-corner.webp` (feed image), side. ~~The interior shows a different furnished layout, so it is not used as a feed image.~~ The interior does not match the package and is **hidden from the page** since 2026-12-22. | ~~pass~~ **failed on the counter material; corrected 2026-12-22**: `prefab-workmen-dining-hall-20x10-three-quarter.webp` (feed image), entrance, rear, interior |
| Condition, brand, identifiers | new; "Portable Office Cabin"; `identifier_exists = no` | same | same |
| Availability | in stock, made to order | same | same |
| Returns | site-wide policy | same | same |
| Dispatch | **open:** the page says "Confirmed in your written quotation". Needs T1 (15–20 working days, or another figure) | **open:** same | **open:** same |
| Delivery charge | **open:** class S, 1 vehicle per unit ([delivery structure](product-delivery-structure-2026-12-18.md)). Needs R1/R3/R4; Bands C–D need transporter rates (R2) | same | same |
| Duplicate / cannibalisation | none: a driver rest room; other 20 × 10 ft items are offices or a guard post | none: a sleeping cabin | none: a dining hall |
| Cart and checkout | **blocked (protected):** not purchasable | blocked | blocked |

## 2. Decisions that unlock all three

| # | Decision | Choices |
|---|---|---|
| T1 | Dispatch time for online orders | 15–20 working days from payment (proposed), or another figure |
| R1 | Delivery structure | band × class × vehicles (proposed), or today's four zones for these three only |
| R3 | Band A (Bengaluru–Hosur belt) | free, as for the live items, or charged |
| R2 / scope | Far bands | wait for transporter rates, **or** sell these three online to Band A and B PIN codes only for now. Merchant's shipping settings would then match: no shipping offered to other PINs, and the page asks those buyers for a quotation. |
| P | Protected approval | the phrase "I approve changing the protected Merchant purchase flow." and the configuration PR's number |

## 3. The configuration PR, once approved (not built)

One PR for all three. Files marked **P** are protected.

| File | Change |
|---|---|
| `src/data/productCommerce.ts` (**P**) | DRDC: `basePrice 0 → 288000`, `priceConfirmed → true`, `kind "custom" → "product"`, `deliveryDays` → the shared dispatch window. `sellPrice()` gives exactly ₹3,39,840. SSC and WDH: the parents stay enquiry-only, because their pages show two sizes. |
| `src/data/productFamilies.ts` (**P**: feed and offer eligibility) | Two new families, built the same way as the live Container Office 20 × 10 ft: **POC-SSC** (parent id 49) with size POC-SSC-20X10 at ₹1,69,000 before GST, and **POC-WDH** (parent id 52) with POC-WDH-20X10 at ₹1,45,000. Pages `/products/standalone-sleeping-cabin/20x10-ft` and `/products/prefab-workmen-dining-hall/20x10-ft`, their own titles and images. The 30 × 10 and 40 × 12 ft sizes are added unpriced for online sale, so they stay out of the cart and the feed until their long or wide-load rate exists. |
| `src/data/shippingZones.ts` (**P**), or the new delivery table | Only if R1 changes the charge for these products |
| `src/data/quoteOnlyPackagePrices.ts`, `quoteOnlyPriceOptions.ts`, `quoteOnlyDeliveryNotes.ts` | DRDC's display-only price hides itself once it is purchasable (no edit). SSC and WDH: the parent's size selector points the 20 × 10 ft size to its buyable page. |
| `DriverRestDispatchCabinContent.tsx`, `StandaloneSleepingCabinContent.tsx`, `PrefabWorkmenDiningHallContent.tsx`, `products.ts` | "Request a Site Quote", "quoted separately" and "confirmed in your written quotation" become the buy-online wording on the 20 × 10 ft pages: delivery charged by PIN code and shown at checkout before payment, optional installation at checkout. DRDC keeps "Not included: the external water connection for the cooler". |
| Tests | `driverRestDispatchCabin.test.ts`, `standaloneSleepingCabin.test.ts`, `prefabWorkmenDiningHall.test.ts` pin today's enquiry state; they are updated to pin the purchasable 20 × 10 ft state. `offFeedProductPageMeta.test.ts` and `portableCabinRange.test.ts` are re-checked. |

**Effect:**
- The feed grows from 29 to 32 items (DRDC, POC-SSC-20X10, POC-WDH-20X10).
- The other 29 items stay byte-identical. That is checked by rendering the feed before and after, item by item.

Before it is offered for merge, the full protected regression runs in a fresh anonymous browser at 320 px
and 1440 px for each of the three:
- page price and JSON-LD offer;
- Add to Cart, the guest cart and a reload;
- checkout hydration with no redirect and no sign-in prompt;
- PIN codes in each zone or band, totals, and Pay enabled (never clicked);
- no horizontal overflow;
- quote-only products still not purchasable.

## 4. Order of work

1. The owner decides T1, R1, R3 and the far-band scope (§2).
2. The configuration PR is built and verified as in §3, and opened as a draft.
3. The owner approves it with the phrase and the PR number. Then: merge, deploy, live check, and a Merchant
   Center feed fetch.
