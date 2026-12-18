# Freight worksheet — product-wise delivery charges for Merchant

Date: 2026-12-18. Status: **WORKSHEET ONLY.** No rate, checkout total or feed `<g:shipping>` value
changes until the owner fills in the rate card and approves the result (owner decision of 2026-12-10:
freight for 40 ft, 12–14 ft-wide and G+1 units stays unconfirmed until it is checked against the
transporter's rates).

No transporter figure is assumed or estimated here. Every cost cell stays blank until the owner fills
it in from the company's transporter: [freight-rate-card-2026-12-18.csv](freight-rate-card-2026-12-18.csv)
(it opens in Excel).

> **Update, later on 2026-12-18:** the product-wise calculations, with the evidence from company
> quotations, are in [transport-calculations-2026-12-18.md](transport-calculations-2026-12-18.md).
> Decision D3 is settled: G+1, G+2 and multi-module buildings stay enquiry-only (owner). Rate card
> row 0 (small-cabin load) was added.

## 1. How delivery is charged today

Source: `src/data/shippingZones.ts` and `src/lib/pricing/orderTotals.ts`.

| Zone | PIN codes | Charge per **order** (incl. GST) | Transit |
|---|---|---|---|
| Zone 1 | 560, 562, 563, 635 | ₹0 | 1–2 working days |
| Zone 2 | rest of Karnataka and Tamil Nadu | ₹18,000 | 2–4 |
| Zone 3 | Andhra Pradesh, Telangana, Kerala, Puducherry | ₹28,000 | 3–5 |
| Zone 4 | rest of India (fallback) | ₹45,000 | 5–10 |

- One flat charge per order, whatever the size or the number of units. Three 40 ft cabins to Zone 3
  cost ₹28,000 in total.
- Unloading by crane or hydra is the optional "Installation" line: ₹15,000 per order, for standard
  single-unit placements.
- Crane work for stacked or multi-unit placement is not sold online. It needs a separate written
  quotation, agreed before payment.
- The same zone charges are sent to Google as `<g:shipping>` for every feed item.

## 2. Delivery classes

| Class | Definition | Loads | Charge used |
|---|---|---|---|
| **S: Standard** | One module, up to 20 ft long and up to 10 ft wide, single storey | 1 | The four zones, **only if** the owner confirms rate-card row 1 is covered in every zone |
| **L: Long** | One module 21–40 ft long, up to 10 ft wide | 1 | Its own zone table, from rate-card row 2 |
| **W: Wide** | One module wider than 10 ft (12–14 ft), any length | 1 | Its own zone table, from rows 3–4 |
| **M: Multi-load** | Two or more modules or loads, or G+1 / G+2 stacking | 2 or more (owner states the count) | Its own zone table: loads × the load rate, plus crane and stacking (rows 5–6) |

Product-wise calculation, per zone, all including GST as the transporter invoices it:

```
delivery(zone) = Σ over the product's loads  rate[class of that load][zone]
               + permit / escort[zone]          for each wide load, if the transporter charges it
               + unloading lift × lifts          only if unloading is included in delivery (see note)
               + stacking crane per day × days   M class with G+1 / G+2
website charge  = delivery(zone), rounded UP to the next ₹1,000
```

Note: today unloading is a separate, optional checkout line (₹15,000), not part of delivery. Keep it
that way for S, L and W. For M class, the crane is part of putting up the building, so either include
it in delivery or keep the building enquiry-only. That is the owner's choice (decision D3 below).

## 3. Products waiting to enter Merchant

Fill the "Website charge" columns from the formula once the rate card is complete. "Current" is what
checkout would charge today if the product were sold online with the zone table.

| Product | SKU | Size | Class | Loads | Current Z1 / Z2 / Z3 / Z4 | Website charge Z1 / Z2 / Z3 / Z4 |
|---|---|---|---|---|---|---|
| Tool Crib & Issue Counter | POC-TCIC-2008 | 20 × 8 ft | S | 1 | ₹0 / 18,000 / 28,000 / 45,000 | = zones if row 1 is covered |
| Driver Rest & Dispatch Cabin | POC-DRDC-2010 | 20 × 10 ft | S | 1 | same | = zones if row 1 is covered |
| Sleeping Cabin 20 × 10 | POC-SSC (size) | 20 × 10 ft | S | 1 | same | = zones if row 1 is covered |
| Dining Hall 20 × 10 | POC-WDH (size) | 20 × 10 ft | S | 1 | same | = zones if row 1 is covered |
| Container Office 10 × 10 | POC-CO-10X10 | 10 × 10 ft | S | 1 | same | = zones if row 1 is covered |
| Container Office 20 × 8 | POC-CO-20X8 | 20 × 8 ft | S | 1 | same | = zones if row 1 is covered |
| Used container (As-Is) | POC-SC-KRMG | 20 × 8 ft | S | 1 | same | = zones if row 1 is covered |
| Security Cabin | POC-SC-SECAB | not confirmed | S (if ≤ 20 × 10) | 1 | same | after its size is confirmed |
| MS Container Office Cabin | POC-CO-MSCO | not confirmed | S or L | 1 | same | after its size is confirmed |
| Sleeping Cabin 30 × 10 | POC-SSC (size) | 30 × 10 ft | L | 1 | same | row 2 |
| Container Office 30 × 10 | POC-CO-30X10 | 30 × 10 ft | L | 1 | same | row 2 |
| Container Office 40 × 10 | POC-CO-40X10 | 40 × 10 ft | L | 1 | same | row 2 |
| Toilet & Shower Block (both layouts) | POC-PTSB-4010 | 40 × 10 ft | L | 1 | same | row 2 |
| Dining Hall 40 × 12 | POC-WDH (size) | 40 × 12 ft | W | 1 | same | rows 3 + 4 |
| Porta Cabin | POC-PC-PORTA | 40 × 12 ft | W | 1 | same | rows 3 + 4 |
| VIP Container Office | POC-VIP-40 | 40 × 14 ft | W | 1 | same | rows 3 + 4 |
| Container Office 25 × 14 | POC-CO-GEN | 25 × 14 ft | W | 1 | same | rows 3 + 4 |
| Portable Courtyard House | POC-PCH-2x3012 | two 30 × 12 ft modules | M (2 wide loads) | 2 | same | 2 × (rows 3 + 4) |
| Workmen Accommodation G+1 (5 sizes) | POC-WA-G1 | 60–120 × 24 ft, G+1 | M + stacking | owner states per size | same | loads × row 2 or 3, + rows 5–6 |
| Compact Workforce Site | POC-CWS | 3 buildings incl. a 60 × 24 ft G+1 block | M + stacking | owner states | same | as above |
| G+2 Labour Colony | POC-LC-120G2 | 120 × 24 ft, G+2 | M + stacking | owner states | same | as above |

Pages still on branches, for when they merge: Resort Reception 20 × 10 ft and Laundry Room 20 × 10 ft
(S); Site Induction 30 × 12 ft, Studio House 30 × 12 ft, Farm Stay Cottage 20 × 12 ft (W);
1BHK House 40 × 12 ft (W).

## 4. Live feed items in the larger classes (no change without explicit approval)

These are already in Merchant and charge the flat zone rate today. They are listed so that the owner's
rule "use the four zones only where the rates cover actual delivery costs" can be checked against them
too. Changing any of them changes a live Merchant product and the protected checkout.

| Product | SKU | Size | Class | Price (incl. GST) |
|---|---|---|---|---|
| Portable Cabin 40ft Bunkhouse | POC-PC-40BH | 40 × 10 ft | L | ₹11,38,700 |
| Modern Container Office | POC-CO-40MD | 40 × 8 ft | L | ₹18,88,000 |
| Container Site Office | POC-CSO-4010 | 40 × 10 ft | L | ₹7,31,600 |
| Prefab Porta Cabin | POC-PC-PPCB | two 20 × 10 ft modules | M (2 standard loads) | ₹3,30,400 |
| Family Prefab Home 2BHK | POC-PH-2BHK | module count not stated | M? | ₹21,24,000 |
| Luxury Prefab Villa G+1 | POC-PH-3LUX | 60 × 25 ft, G+1 | M + stacking | ₹42,48,000 |
| Labour Colony | POC-LC-PREFAB | 80 × 24 ft, G+2 | M + stacking | ₹49,56,000 |
| Marketing Office | POC-MO-CNTR | 40 × 65 ft | M | ₹84,00,000 |
| Prefab Marketing Office | POC-PMO-165 | 165 × 58 ft | M | ₹1,16,00,000 |

Live items listed as "Custom sizes" (MSPC, PREFAB, OFFICE, CABPORT, LH-STAFF, LH-WORKER, SOC-SPOC,
SOC-MFR, CO-CABIN) sell one standard configuration online. Their larger options are quoted, so they
stay in class S unless the owner says otherwise.

## 5. What the change would look like (after approval only)

- Each SKU gets a delivery class, and each class gets its own four-zone table (Zone 1–4 stay the same
  PIN-code areas). Checkout, Razorpay, JSON-LD and the feed's per-item `<g:shipping>` all read the same
  table, so they cannot disagree.
- Multi-load buildings are charged per building from the owner's load count.
- Every one of these is a protected change (`shippingZones.ts`, `src/lib/pricing/orderTotals.ts`, Cart, Checkout,
  Razorpay validation, feed). It is built only after the approval phrase, and is tested end-to-end at
  320 px and 1440 px.

## 6. Decisions needed

- **D1.** Rate-card row 1: does the current zone charge cover one standard load to the farthest PIN in
  each zone? If not, give the figures to use.
- **D2.** Rows 2–6 from the transporter, per zone.
- **D3.** For G+1 / G+2 buildings: include the crane and stacking in the online price, or keep those
  buildings enquiry-only?
- **D4.** Orders of two or more units: one charge per order (as today), or one per load?
- **D5.** The load count for each multi-load building (WA sizes, CWS, LC-120G2, PH-2BHK, PH-3LUX,
  LC-PREFAB, MO-CNTR, PMO-165).
