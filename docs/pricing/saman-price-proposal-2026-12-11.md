# Proposed prices for unpriced products outside Merchant (SAMAN comparison, 2026-12-11)

Status: **PROPOSAL ONLY** (re-checked 2026-12-13, section 2a). Nothing in this file changes a price, a page, checkout or the Merchant feed. The prices take effect only after the owner approves the exact code change in section 6, which a separate commit then applies.

## 1. Rule applied (owner's standing instruction, 2026-12-11)

- **Compare like for like.** For each product outside Merchant that still needs a price, find the closest priced configuration on https://www.samanportable.com/, comparing size, materials and included fittings.
- **Basis.** Compare on the same GST basis. SAMAN publishes ex-GST prices ("+ GST", "ex-factory, ex-GST at base specification") and charges 18% GST. We store prices ex-GST and the customer pays `sellPrice()` = ex-GST × 1.18 (src/lib/pricing/gst.ts).
- **"Slightly below".** Our ex-GST price = SAMAN's ex-GST price × 0.96, rounded down to the nearest ₹1,000 (about 4% below). The owner can change this percentage; every figure below is recomputed from it.
- **Our specifications, fittings and images are used throughout.** Nothing is copied from SAMAN except the published price used for comparison.
- **Flags.** SAMAN showing only a "from" price, or having no comparable build, flags the SKU. So does our own listing not stating one size.
- **Untouched.** Confirmed prices and the 28 existing Merchant offers do not change. Freight and installation are compared separately (section 5).

SAMAN pages were read on 2026-12-11.

## 2. Priced: Container Office sizes (5 SKUs)

**Our product.** Container Office family (parent POC-CO-GEN, 25 × 14 ft, confirmed price, unchanged). Five sizes are published without a price (`unpricedContainerOfficeSize` in src/data/productFamilies.ts). Every size ships with the family's standard fit-out (`CONTAINER_OFFICE_INCLUDED`):
- 50 mm PUF / EPS / Rockwool sandwich wall panels;
- concealed copper wiring with MCB board and LED lighting;
- vinyl or laminate floor on cement board;
- powder-coated aluminium or uPVC windows with glass;
- steel entrance door with lock;
- provision for a split AC;
- corner lifting hooks.

**SAMAN match.** Container Office Cabin, https://www.samanportable.com/product/container-offices/container-office-cabin:
- MS frame, corrugated steel cladding, finished as an office, 8.5 ft high;
- per-size door and window counts and an approved desk plan;
- electrical with lights, sockets and a dedicated AC circuit;
- split-AC provision.

The sizes match ours one for one.

| SKU | Size | SAMAN ex-GST | SAMAN incl. 18% GST | Our ex-GST (proposed) | Our incl. 18% GST (proposed) | Difference ex-GST | Difference incl. GST |
|---|---|---:|---:|---:|---:|---:|---:|
| POC-CO-10X10 | 10 × 10 ft (100 sq ft) | ₹1,43,750 | ₹1,69,625 | ₹1,38,000 | ₹1,62,840 | −₹5,750 (−4.0%) | −₹6,785 |
| POC-CO-20X8 | 20 × 8 ft (160 sq ft) | ₹2,20,000 | ₹2,59,600 | ₹2,11,000 | ₹2,48,980 | −₹9,000 (−4.1%) | −₹10,620 |
| POC-CO-20X10 | 20 × 10 ft (200 sq ft) | ₹2,50,000 | ₹2,95,000 | ₹2,40,000 | ₹2,83,200 | −₹10,000 (−4.0%) | −₹11,800 |
| POC-CO-30X10 | 30 × 10 ft (300 sq ft) | ₹3,60,000 | ₹4,24,800 | ₹3,45,000 | ₹4,07,100 | −₹15,000 (−4.2%) | −₹17,700 |
| POC-CO-40X10 | 40 × 10 ft (400 sq ft) | ₹4,75,000 | ₹5,60,500 | ₹4,56,000 | ₹5,38,080 | −₹19,000 (−4.0%) | −₹22,420 |

**Differences the owner should confirm before approving** (our side, not SAMAN's):
- **Materials.** Our panels are insulated sandwich panels (PUF / EPS / Rockwool). SAMAN's base build is an MS frame with corrugated steel cladding, with PUF 50 mm as standard insulation in its configurator. Comparable, but our panel type is still "PUF / EPS / Rockwool", an either/or.
- **Doors and windows.** SAMAN fixes the count per size, e.g. 10 × 10: 1 door, 3 windows; 30 × 10: 2 doors, 8 windows. Ours lists one steel door and unspecified windows. Confirm the count per size.
- **Height.** SAMAN is 8.5 ft. Our size pages say the height is confirmed per size.
- **AC.** Ours: "provision for a split AC". The parent's spec row says "Split AC sized to container volume". Both SAMAN and the proposed price assume provision only, with no AC unit included.
- **Furniture.** SAMAN's size descriptions mention an approved desk plan. We include no furniture, and the comparison assumes none.

### 2a. Re-check on 2026-12-13, like for like

The owner confirmed on 2026-12-13 that the 20 × 10 ft renders show our own build and that its height is 8 ft 6 in. The owner also asked for the price to sit a little below SAMAN. SAMAN's Container Office Cabin page was read again on 2026-12-13: every published price and package is unchanged from 2026-12-11. The proposed prices in the table above are kept.

**Why the sizes are not priced in proportion.** SAMAN charges less per square foot as the cabin gets bigger, and each size's package has its own door, window and partition count. The proposed prices follow the same pattern, about 4% below SAMAN at every size.

| Size | SAMAN package (doors / windows / partition / seats) | SAMAN ex-GST | SAMAN per sq ft | Our proposed ex-GST | Ours per sq ft | Our proposed incl. 18% GST |
|---|---|---:|---:|---:|---:|---:|
| 10 × 10 ft | 1 / 3 / 0 / 4 | ₹1,43,750 | ₹1,437.50 | ₹1,38,000 | ₹1,380 | ₹1,62,840 |
| 20 × 8 ft | 1 / 6 / 0 / 3 | ₹2,20,000 | ₹1,375 | ₹2,11,000 | ₹1,318.75 | ₹2,48,980 |
| 20 × 10 ft | 1 / 6 / 0 / 5 | ₹2,50,000 | ₹1,250 | ₹2,40,000 | ₹1,200 | ₹2,83,200 |
| 30 × 10 ft | 2 / 8 / 0 / 12 | ₹3,60,000 | ₹1,200 | ₹3,45,000 | ₹1,150 | ₹4,07,100 |
| 40 × 10 ft | 3 / 10 / 1 / 15 | ₹4,75,000 | ₹1,187.50 | ₹4,56,000 | ₹1,140 | ₹5,38,080 |

So our proposed 40 × 10 ft is ₹4,56,000 ex-GST (₹1,140 per sq ft), not twice the 20 × 10 ft (₹4,80,000), just as SAMAN's ₹4,75,000 is less than twice its ₹2,50,000. SAMAN's 40 × 10 ft package also carries three doors, ten windows and a manager-cabin partition, and needs trailer approach and a crane at site. Our 40 × 10 ft has no record yet for those counts, so its price stays a proposal until they are confirmed (and its freight; section 5).

**20 × 10 ft built to our own record, priced on SAMAN's own configurator.** Our recorded 20 × 10 ft has 1 door, 3 windows, 2 fans, 4 LED lights and 1 split-AC provision. SAMAN's configurator, for the same size and fittings with 25 mm glass wool insulation, gives:

| SAMAN configurator line | Ex-GST |
|---|---:|
| Base cabin 20 × 10 ft (1 steel door, sloped roof, MS frame and walls, vinyl floor, MDF lining) | ₹2,00,000 |
| 3 uPVC sliding windows, 3 × 3 ft (₹610 per sq ft) | ₹16,470 |
| 25 mm glass wool on walls and ceiling, about 710 sq ft at ₹30 | ₹21,300 |
| 4 LED panel lights at ₹1,250 | ₹5,000 |
| 2 ceiling fans at ₹2,200 | ₹4,400 |
| 1 split-AC provision | ₹1,250 |
| **Total** | **≈ ₹2,48,420** (≈ ₹2,93,136 incl. GST) |

| 20 × 10 ft | Ex-GST | Incl. 18% GST | Ours is lower by (ex-GST) |
|---|---:|---:|---:|
| SAMAN published package | ₹2,50,000 | ₹2,95,000 | ₹10,000 |
| SAMAN configurator, our spec | ≈ ₹2,48,420 | ≈ ₹2,93,136 | ≈ ₹8,420 |
| **Ours (draft #456)** | **₹2,40,000** | **₹2,83,200** | |

On every basis, ours is a little below SAMAN. Neither price includes transport, unloading, crane or installation. Our page shows one figure only, ₹2,83,200 including GST. It shows no SAMAN figure, crossed-out price or "save ₹…" line: the Merchant rules forbid a second or old price on a fed page. The comparison lives in this document and in PR #456.

## 3. Flagged: SAMAN has a comparable build, but our listing states no single size

Each of these needs one size from the owner. Each row shows the price the rule gives for the size named. None is proposed until the size is confirmed.

| SKU | Our listing today | SAMAN comparable | SAMAN ex-GST / incl. GST | Rule gives (ex-GST / incl. GST) |
|---|---|---|---|---|
| POC-CO-MSCO, MS Container Office Cabin (enquiry-only since #451) | MS frame (ISMB/ISMC), MS or GI corrugated sheets with 40–60 mm insulation, sloped double-skin roof, MS chequered base + 18 mm marine ply + vinyl, concealed wiring/MCB/LED/sockets/AC points, steel or aluminium windows with grills. **Size: "confirmed in your quotation".** | MS Porta Cabin, https://www.samanportable.com/product/porta-cabins/ms-porta-cabin (IS 2062 MS frame, 1.6 mm corrugated shell). Sizes: 10×10 ₹1,29,375; 20×8 ₹1,98,000; 20×10 ₹2,25,000; 20×12 ₹2,59,200; 30×10 ₹3,24,000; 40×10 ₹4,27,500 (all + GST). | e.g. 20 × 10 ft: ₹2,25,000 / ₹2,65,500 | 20 × 10 ft: ₹2,16,000 / ₹2,54,880. SAMAN has no 15 × 10 ft size (our old image set was labelled 15 × 10). |
| POC-WA-G1, Workmen Accommodation G+1 (enquiry-only since #453) | G+1, modular steel frame, PUF/EPS sandwich or PPGI panels, 40–60 mm PUF. **Dimensions, rooms/beds and fittings: "confirmed in your written quotation".** Installation includes crane and stacking of the upper floor. | Labour Colony 60 × 24 ft G+1, 2,880 sq ft, https://www.samanportable.com/product/labor-colony (₹675/sq ft, capacity confirmed at quotation). Also Prefab Labor Camps 60 × 24 G+1, ₹19,56,960, 58–72 workers. | ₹19,44,000 / ₹22,93,920 | 60 × 24 ft G+1: ₹18,66,000 / ₹22,01,880. Also needs: room/bed layout, toilets, and how crane/stacking is charged (see section 5). |

## 4. Flagged: no comparable priced build on SAMAN, or not a fixed product

| SKU | Why flagged |
|---|---|
| POC-SC-SECAB, Security Cabin | SAMAN publishes no security-cabin price: every size in its table says "price on request, itemised in quotation" (https://www.samanportable.com/product/security-cabins, /security-cabins/frp-security-cabin). The page's only figure is a headline "₹175,000 inclusive of all taxes" with no size or configuration. Our listing also states no size. |
| POC-CCR-CUSTOM, Container Cafe & Restaurant | SAMAN has priced cafe ladders: Container Cafe from ₹2,03,500, Modular Container Cafe from ₹1,48,500, Container Restaurant from ₹2,20,000 (+ GST, per size). Our listing is a built-to-order range (10/20/40 ft, 2 × 40 ft, stacked; kiosk to full restaurant) with no single build, and its images show a two-storey stacked cafe. Pick one format and size first. |
| POC-CIB-RCC, Individual House Construction | An RCC construction service priced per sq ft after a site visit. SAMAN sells no comparable build. |
| POC-CO-20X12 | Unpublished. Not confirmed as a size we manufacture (productFamilies.ts). SAMAN's Container Office Cabin has no 20 × 12 ft size. |

Not in scope, because they are not products to price: POC-CC-GUIDE and POC-CSC-GUIDE (guide pages) and POC-SC-PNYA (a location page that sells POC-CC-FS).

## 5. Freight and installation (compared separately; no change proposed)

| | SAMAN (as published) | Ours (live) |
|---|---|---|
| Delivery charge | Free within Bangalore city and Delhi NCR. Elsewhere by road distance, "tentative, confirmed once your delivery location and order are confirmed": 20 ft open trailer ₹25,000–30,000 at 100–150 km, rising per 50 km band; 40 ft open trailer ₹30,000–35,000 at 100–150 km up to ₹1,12,500–1,22,500 at 950–1,000 km. | One flat GST-inclusive charge per order, by PIN zone, shown before payment: Zone 1 (PIN codes starting 560, 562, 563, 635) ₹0, Zone 2 (Karnataka & Tamil Nadu) ₹18,000, Zone 3 (South India) ₹28,000, Zone 4 (rest of India) ₹45,000 (src/data/shippingZones.ts). |
| Installation / unloading | "Installation required, confirmed in fixed quotation". Transport, installation, foundations and craneage are quoted separately. Unloading by crane or by hand is arranged at quotation. | Optional installation ₹15,000 incl. GST per order, added at checkout: levelling, positioning, handover, crane/hydra for standard single-unit placements. Multi-unit or stacked placement is not sold online. |
| Effect on the proposed prices | SAMAN's product prices exclude freight and installation; so do ours. The product-price comparison above is therefore like for like. | Our freight is usually lower and fixed before payment. **Owner rule (2026-12-10): freight for 40 ft, 12–14 ft-wide and G+1 units stays UNCONFIRMED until checked against transporter rates.** That affects POC-CO-40X10 and POC-WA-G1. The ₹15,000 installation line cannot cover a G+1 block's crane and stacking. |

## 6. Exact code change proposed for approval (NOT applied in this PR)

Turning these prices on makes the five sizes purchasable: price on the page, Add to Cart, cart, checkout and the Razorpay order. That is protected purchase-flow behaviour, so it needs the owner's approval of these exact values and the protected phrase.

On approval, `src/data/productFamilies.ts` changes as follows:
- **New helper.** Add `pricedContainerOfficeSize(lengthFt, widthFt, baseRupees)`. It spreads `unpricedContainerOfficeSize(...)` and sets:
  - `basePricePaise: baseRupees * 100`;
  - `priceConfirmed: true`;
  - `leadTime: DELIVERY`;
  - a note recording the owner's approval date and this comparison.
- **Calls.** Replace the five calls:
  - `unpricedContainerOfficeSize(10, 10)` → `pricedContainerOfficeSize(10, 10, 138_000)`
  - `unpricedContainerOfficeSize(20, 8)` → `pricedContainerOfficeSize(20, 8, 211_000)`
  - `unpricedContainerOfficeSize(20, 10)` → `pricedContainerOfficeSize(20, 10, 240_000)`
  - `unpricedContainerOfficeSize(30, 10)` → `pricedContainerOfficeSize(30, 10, 345_000)`
  - `unpricedContainerOfficeSize(40, 10)` → `pricedContainerOfficeSize(40, 10, 456_000)`
- **Unchanged.** `unpricedContainerOfficeSize(20, 12, { published: false })` stays as it is. `merchantEligible` and `contentComplete` stay false for all five, so **the Merchant feed stays at 28 items, byte-identical**, and the sizes stay noindex and out of the sitemap and ProductGroup offers. Adding any of them to Merchant is a separate decision.
- **Tests.** Any test that pins these five sizes as unpriced is updated to the new prices. Nothing else changes.

Checks before the owner's merge approval:
- full test suite, lint and typecheck ratchets, production build;
- Merchant feed byte-identical to live;
- the fresh-browser guest purchase flow at 320 and 1440 px for each size (page price = cart = checkout "Items (incl. 18% GST)" = sellPrice), up to an enabled Pay button, never clicked;
- the 28 Merchant offers unchanged.

MSCO and WA-G1 follow the same way, once the owner confirms their size and contents.

**20 × 10 ft, 2026-12-13.** Draft PR #456 takes the 20 × 10 ft further than this section. It has its own recorded specification, the owner-confirmed renders and the same ₹2,40,000 ex-GST, and it is added to the Merchant feed (29 items; the 28 live items stay byte-identical). #456 still needs the owner's approval by number and the protected-flow phrase. If #456 is approved, the 20 × 10 ft line above is not applied a second time.
