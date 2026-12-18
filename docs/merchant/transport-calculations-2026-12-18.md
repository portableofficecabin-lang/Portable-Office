# Product-wise transport calculations: standard, long, wide and multi-load cabins

Date: 2026-12-18. Status: **CALCULATION SHEET ONLY.** No shipping rate, checkout total, Razorpay amount or
feed `<g:shipping>` value changes. The owner said on 2026-12-18: "Do not activate Add to Cart, change
checkout, modify shipping logic or add Merchant feed items without my separate approval."

This sheet builds on the [freight worksheet](freight-worksheet-2026-12-18.md) and its
[rate card](freight-rate-card-2026-12-18.csv). It adds the evidence found in the company's own quotations,
a load count for every product, and the owner's decision to keep multi-load buildings enquiry-only.

## 1. Evidence from the company's own quotations

Seven documents on the office laptop were checked: the Quotation Pro PDFs dated 19 Oct to 18 Dec 2026 and
one itemised quotation in Word. They are listed as **E1–E7** in a private evidence file kept **outside**
this public repository (quoted figures and customer details stay private). What they show:

1. **Transport is always a separate line.** Every quotation says "Transportation: extra at actuals", and
   the latest one also lists unloading separately.
2. **A wide 40 ft load costs about twice a 20 ft load.** One quotation charges a 40 × 12 ft cabin about
   twice the freight of a 12 × 10 ft cabin (E2).
3. **Zone 2 may not cover a far Tamil Nadu delivery.** The one quotation with a known Zone 2 destination
   (a Tamil Nadu PIN outside Zone 1) charged **more freight for one small 8 × 8 ft cabin than the website's
   whole Zone 2 charge** (E1).
4. **Small security cabins travel for a fraction of a 20 ft load.** One 4 × 4 ft cabin had its own small
   transport charge (E5), and two 6 × 6 ft cabins shared one transport charge (E6).
5. **No quotation has a Zone 3 or Zone 4 destination**, so nothing on record tests ₹28,000 or ₹45,000.
6. **No quotation prices crane stacking or multi-day assembly.** The large multi-module quotation (E3)
   leaves transport "at actuals".

**Result for decision D1:** the records do **not** show that the zone charges cover a standard 20 ft load
in every zone, and one record points the other way. The transporter's rates are still needed (rate card
rows 0–6) before any new product is sold online with the zone charges.

## 2. Delivery classes and formulas

| Class | Definition | Loads | Formula per zone *z* (incl. GST, rounded **up** to ₹1,000) |
|---|---|---|---|
| **XS: Small cabin** | 10 × 10 ft or smaller, several fit on one truck (security cabins, 8 × 8 ft cabins) | part of one load | `R0[z]` for up to *n* cabins per truck (owner states *n*) |
| **S: Standard** | one module up to 20 ft long and 10 ft wide, single storey | 1 | `R1[z]` |
| **L: Long** | one module 21–40 ft long, up to 10 ft wide | 1 | `R2[z]` |
| **W: Wide** | one module wider than 10 ft (12–14 ft) | 1 | `R3[z] + R4[z]` (permit and escort, if charged) |
| **M: Multi-load** | two or more modules, or G+1 / G+2 stacking | 2 or more | **Enquiry-only** (owner, 2026-12-18). For the written quotation: `Σ loads × R1/R2/R3[z] + R4 per wide load + R5 × lifts + R6 × crane days` |

`R0…R6` are the rows of the rate card. Row 0 (small-cabin load) is added in this PR. Unloading stays the
separate optional checkout line (₹15,000 today) for XS, S, L and W: it is not added to the delivery charge.

When per-class charges are approved, one charge per **order** (today's rule) under-recovers for orders
of several units. Decision D4 sets whether the charge applies per order or per load.

## 3. Product-wise sheet: candidates for online sale

"Checkout today" is what checkout would charge if the product were sold online with today's zone table:
₹0 / ₹18,000 / ₹28,000 / ₹45,000 per order, Zones 1–4.

| Product | SKU | Size | Class | Loads | Delivery charge, once approved | Other blocker |
|---|---|---|---|---|---|---|
| **Tool Crib & Issue Counter** | POC-TCIC-2008 | 20 × 8 ft | S | 1 | `R1[z]`. The zone table is used only if D1 confirms it covers one standard load in every zone | Priority product, see [final report](readiness-final-2026-12-18.md) §2 |
| **Driver Rest & Dispatch Cabin** | POC-DRDC-2010 | 20 × 10 ft | S | 1 | `R1[z]`, as above | Priority product |
| Sleeping Cabin 20 × 10 ft | POC-SSC | 20 × 10 ft | S | 1 | `R1[z]` | Size listing; interior views |
| Sleeping Cabin 30 × 10 ft | POC-SSC | 30 × 10 ft | L | 1 | `R2[z]` | Size listing |
| Dining Hall 20 × 10 ft | POC-WDH | 20 × 10 ft | S | 1 | `R1[z]` | Size listing |
| Dining Hall 40 × 12 ft | POC-WDH | 40 × 12 ft | W | 1 | `R3[z] + R4[z]` | Size listing |
| Toilet & Shower Block, both layouts | POC-PTSB-4010 | 40 × 10 ft | L | 1 | `R2[z]` | Two listings; dispatch time |
| Container Office 10 × 10 ft | POC-CO-10X10 | 10 × 10 ft | S | 1 | `R1[z]` | Images |
| Container Office 20 × 8 ft | POC-CO-20X8 | 20 × 8 ft | S | 1 | `R1[z]` | Images |
| Container Office 30 × 10 ft | POC-CO-30X10 | 30 × 10 ft | L | 1 | `R2[z]` | Images |
| Container Office 40 × 10 ft | POC-CO-40X10 | 40 × 10 ft | L | 1 | `R2[z]` | Images |
| Porta Cabin | POC-PC-PORTA | 40 × 12 ft | W | 1 | `R3[z] + R4[z]` | Images |
| VIP Container Office | POC-VIP-40 | 40 × 14 ft | W | 1 | `R3[z] + R4[z]`. A 14 ft width is likely over-dimensional cargo, so ask the transporter for the permit cost | Images |
| Container Office 25 × 14 ft | POC-CO-GEN | 25 × 14 ft | W | 1 | `R3[z] + R4[z]` | Images |
| Used 20 ft container (As-Is) | POC-SC-KRMG | 20 × 8 ft | S | 1 | `R1[z]` | Photo of the actual unit |
| Used containers on city pages | KRSH, SIPCOT, CHN, NRSP | 20 × 8 ft | S | 1 each | `R1[z]` | Photo of the actual unit |
| Security Cabin 4 × 4 / 6 × 6 ft | POC-SC-SECAB | sizes found in quotations | XS | shares a load | `R0[z]` | Sizes and price to approve |
| MS Container Office Cabin | POC-CO-MSCO | not verifiable | S or L | 1 | after the size is measured | Size; duplicate check |
| Resort Reception (branch) | POC-RRC-2010 | 20 × 10 ft | S | 1 | `R1[z]` | Page not merged |
| Laundry Room (branch) | POC-PLR-2010 | 20 × 10 ft | S | 1 | `R1[z]` | Page not merged |
| Site Induction & Training (branch) | POC-SITC-3012 | 30 × 12 ft | W | 1 | `R3[z] + R4[z]` | Page not merged |
| Studio House (branch) | POC-PSH-3012 | 30 × 12 ft | W | 1 | `R3[z] + R4[z]` | Page not merged |
| 1BHK House (branch) | POC-P1BHK-4012 | 40 × 12 ft | W | 1 | `R3[z] + R4[z]` | Page not merged |
| Farm Stay Cottage (PR #495) | (per its PR) | 20 × 12 ft | W | 1 | `R3[z] + R4[z]` | Page not merged |

## 4. Multi-load buildings: enquiry-only (owner, 2026-12-18)

The owner wrote: "Keep G+1, G+2 and multi-module buildings enquiry-only until complete transportation and
installation costs are confirmed." These stay **enquiry-only and out of the feed**. Their delivery is
priced per site in the written quotation with the formula in §2:

| Building | SKU | Make-up on record | Loads | What the quotation must price |
|---|---|---|---|---|
| Workmen Accommodation G+1 (40, 60, 80, 90, 100, 120 × 24 ft) | POC-WA-G1 | G+1; module sizes not on record | not on record | loads, unloading lifts, stacking crane days, staircase and walkway erection |
| Compact Workforce Site | POC-CWS | 60 × 24 ft G+1 block + 30 × 10 ft dining + 24 × 12 ft washroom | the block's modules + 1 long + 1 wide | as above |
| 120 × 24 ft G+2 Labour Colony | POC-LC-120G2 | G+2; module sizes not on record | not on record | as above, with two stacked floors |
| Portable Courtyard House | POC-PCH-2x3012 | two 30 × 12 ft modules + sit-out roof | 2 wide | 2 × (`R3 + R4`), 2 lifts, sit-out roof erection |

The load count is needed only for quotations now, not for the website (decision D5).

## 5. Live items that do not fit the owner's rules (reported, not changed)

The owner also said: "Keep all existing website prices and Merchant feed products unchanged." These
items are live, purchasable and in the feed, and use the flat per-order zone charge:

| Live item | SKU | Size | Class | Conflict |
|---|---|---|---|---|
| Portable Cabin 40ft Bunkhouse | POC-PC-40BH | 40 × 10 ft | L | Zone charge not confirmed for a 40 ft load (owner, 2026-12-10) |
| Modern Container Office | POC-CO-40MD | 40 × 8 ft | L | as above |
| Container Site Office | POC-CSO-4010 | 40 × 10 ft | L | as above |
| Prefab Porta Cabin | POC-PC-PPCB | two 20 × 10 ft modules | M (2 standard loads) | **Multi-module**: the owner's enquiry-only rule would apply |
| Family Prefab Home 2BHK | POC-PH-2BHK | 800 sq ft, module count not on record | M (likely) | as above, if more than one module |
| Luxury Prefab Villa G+1 | POC-PH-3LUX | 60 × 25 ft, G+1 | M + stacking | **G+1**: the owner's enquiry-only rule would apply |
| Labour Colony | POC-LC-PREFAB | 80 × 24 ft, G+2 | M + stacking | **G+2**: the owner's enquiry-only rule would apply; page promises "Turnkey installation" |
| Marketing Office | POC-MO-CNTR | 40 × 65 ft | M | see the [Marketing Office risk report](marketing-office-delivery-risk-2026-12-18.md) |
| Prefab Marketing Office | POC-PMO-165 | 165 × 58 ft | M | see the same report |

Website-only items (purchasable on the site, **not** in the feed) with long or wide loads at the flat
zone charge: **Porta Cabin 40 × 12 ft, VIP Container Office 40 × 14 ft and Container Office 25 × 14 ft**.
The same under-recovery risk applies there.

These live items keep their current state until the owner decides **D6**.

## 6. Decisions for the owner

- **D1.** Do the zone charges cover one standard 20 ft load to the farthest PIN in each zone? The records
  suggest not for far Tamil Nadu (E1). Answer from the transporter's rates (rate card row 1).
- **D2.** The transporter's rates, rows 0–6 of the [rate card](freight-rate-card-2026-12-18.csv), per zone.
- **D3. Settled 2026-12-18:** G+1, G+2 and multi-module buildings stay enquiry-only.
- **D4.** Orders of several units: one charge per order (today) or per load?
- **D5.** Load counts: needed only for quotations, and for the live items in §5 if they stay online.
- **D6.** The live items in §5 that are G+1, G+2 or multi-module: keep them online as they are (owner
  instruction 1), or move them to enquiry-only (owner instruction 4)? Either answer needs the owner's
  separate approval, because it changes live Merchant products.
