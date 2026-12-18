# Dispatch-time table for every product not yet in Merchant

Date: 2026-12-18. Status: **PROPOSAL ONLY.** No page, feed or checkout wording changes. The owner's
rule: use 7–10 working days "only where manufacturing capacity supports it".

## 1. What is published today, and the one conflict found

- **Website and Merchant feed:** "Dispatched within 7–10 working days", Monday to Saturday (owner decision
  of 2026-12-15, `DISPATCH_WORKING_DAYS` in `src/data/shippingZones.ts`), plus 1–10 working days transit
  by zone. Every one of the 29 live feed items sends `min_handling_time 7` / `max_handling_time 10`.
- **The company's written quotations:** every Quotation Pro PDF on record says "Delivery Timeline: 15–20
  working days from advance" (private evidence E7). This is the default text in
  `src/views/admin/QuotationPro.tsx` line 720, and it appears on quotations for standard 20 × 10 ft cabins
  and small security cabins too.

**Conflict:** for a Zone 1 PIN the website implies delivery in 8–12 working days (7–10 + 1–2 transit). The
company's own quotations promise 15–20. Only one of them can describe the factory's real capacity. This
affects the 29 live items as well. The owner confirms which figure is right; nothing is changed here.

Nothing on record measures manufacturing capacity: no production schedule, job cards or dispatch log.
So **no product below is marked "capacity confirmed"**. Every proposal waits for the owner's yes.

## 2. How each proposal was set

| Class | Proposal | Why |
|---|---|---|
| S (one standard module, ≤ 20 × 10 ft) | **7–10 working days, if the owner confirms capacity** | The same build class as live items that already promise 7–10 (e.g. Container Office 20 × 10 ft, Executive Portable Cabin 20 ft). |
| XS (small security cabins) | **7–10 working days, if confirmed** | Smaller build than class S; but the two quotations for them say 15–20. |
| L / W (21–40 ft long, or 12–14 ft wide) | **Owner states the figure** | Nothing on record shows that a 40 ft or wide build is dispatched in 7–10. If the figure is longer, Merchant accepts a per-item handling time, so the live items stay at 7–10. |
| M (G+1, G+2, multi-module) | **None needed: enquiry-only** | Owner, 2026-12-18. The programme is set in the written quotation. |
| Used container from stock | **7–10, only while that unit is in stock** | Nothing is built; dispatch depends on the unit being in the yard. |

## 3. Product-by-product table

"Page today" is the dispatch or delivery wording the product page shows now.

| Product | SKU | Class | Page today | Proposed for Merchant | Owner confirms |
|---|---|---|---|---|---|
| Tool Crib & Issue Counter | POC-TCIC-2008 | S | "Delivery: Confirmed in your written quotation" | **7–10 working days** | capacity for the shelving, cages and counter fit-out |
| Driver Rest & Dispatch Cabin | POC-DRDC-2010 | S | "Delivery: Confirmed in your written quotation" | **7–10 working days** | capacity for the dispatch fit-out |
| Sleeping Cabin 20 × 10 ft | POC-SSC | S | "Dispatch and delivery estimates are confirmed in your quotation." | 7–10 | capacity |
| Sleeping Cabin 30 × 10 ft | POC-SSC | L | same | owner states | figure |
| Dining Hall 20 × 10 ft | POC-WDH | S | same | 7–10 | capacity |
| Dining Hall 40 × 12 ft | POC-WDH | W | same | owner states | figure |
| Toilet & Shower Block, both layouts | POC-PTSB-4010 | L | "Delivery: Confirmed in your written quotation" | owner states (plumbing and sanitary fit-out) | figure |
| Container Office 10 × 10 ft | POC-CO-10X10 | S | "Set out in your written quotation" | 7–10 | capacity |
| Container Office 20 × 8 ft | POC-CO-20X8 | S | same | 7–10 | capacity |
| Container Office 30 × 10 ft | POC-CO-30X10 | L | same | owner states | figure |
| Container Office 40 × 10 ft | POC-CO-40X10 | L | same | owner states | figure |
| Porta Cabin 40 × 12 ft | POC-PC-PORTA | W | **"Dispatch: Within 7–10 working days"** (purchasable on the website today) | owner confirms 7–10, or states the figure | capacity for a 40 × 12 ft build |
| VIP Container Office 40 × 14 ft | POC-VIP-40 | W | **"Within 7–10 working days"** (purchasable today) | as above | capacity |
| Container Office 25 × 14 ft | POC-CO-GEN | W | **"Within 7–10 working days"** (purchasable today) | as above | capacity |
| Security Cabin | POC-SC-SECAB | XS | "Delivery: 8–20 Working Days"; its specifications also say "Dispatch Time: 7–10 working days" | 7–10, after the sizes are fixed | capacity (the quotations say 15–20) |
| MS Container Office Cabin | POC-CO-MSCO | S or L | "Dispatch and delivery estimates are confirmed in your quotation." | after the size is measured | size first |
| Used 20 ft container (As-Is) | POC-SC-KRMG | stock | "Within 7–10 working days" (purchasable today) | 7–10 while in stock | the unit is in the yard |
| Used containers on city pages | KRSH, SIPCOT, CHN, NRSP | stock | "Within 7–10 working days" (purchasable today) | 7–10 while in stock | each unit is in the yard |
| Workmen Accommodation G+1 | POC-WA-G1 | M | **"Delivery: 8–20 Working Days"** (the generic chip) | none: enquiry-only | see note 1 |
| Compact Workforce Site | POC-CWS | M | "Delivery: Confirmed in your written quotation" | none: enquiry-only | — |
| 120 × 24 ft G+2 Labour Colony | POC-LC-120G2 | M | same | none: enquiry-only | — |
| Portable Courtyard House | POC-PCH-2x3012 | M | same | none: enquiry-only | — |
| Container Cafe & Restaurant | POC-CCR-CUSTOM | custom | "Firm timeline given with your quotation" | none: not a single product | — |
| Resort Reception (branch) | POC-RRC-2010 | S | per its branch | 7–10 | capacity |
| Laundry Room (branch) | POC-PLR-2010 | S | per its branch | 7–10 | capacity |
| Site Induction & Training (branch) | POC-SITC-3012 | W | per its branch | owner states | figure |
| Studio House (branch) | POC-PSH-3012 | W | per its branch | owner states | figure |
| 1BHK House (branch) | POC-P1BHK-4012 | W | per its branch | owner states | figure |
| Farm Stay Cottage (PR #495) | per its PR | W | per its PR | owner states | figure |

Never fed, so no Merchant dispatch time is needed: Steel Portable Cabin (redirects), Construction Site
Portable Office (duplicate of POC-SOC-20ST), Shipping Container Rental, the two container guides, the
Peenya page and Individual House Construction.

## 4. Notes

1. **Workmen Accommodation G+1 page wording.** Its delivery chip shows the generic "8–20 Working Days",
   while its own text says the programme, crane and stacking are set in the written quotation. A G+1
   block of up to 120 × 24 ft is unlikely to arrive in 8 working days. Suggested fix, after approval: the
   same "Dispatch and delivery estimates are confirmed in your quotation." note the Sleeping Cabin and
   Dining Hall pages use (`src/data/quoteOnlyDeliveryNotes.ts`). That is a page-wording change, not a
   checkout change.
2. **Security Cabin page wording.** "Dispatch Time: 7–10 working days" sits on an enquiry-only page whose
   size is not fixed. Align it once the sizes and dispatch time are confirmed.
3. **Per-item handling time.** The feed already writes `min_handling_time` and `max_handling_time` for every
   item. Long and wide products can get their own figure without touching the 29 live items. That is a
   change to the protected feed and JSON-LD logic, so it needs the protected approval.

## 5. Owner decisions

- **T1.** Which is right for a standard 20 ft cabin: dispatch in 7–10 working days (website and feed) or
  delivery in 15–20 working days from advance (quotation template)? Then align the other one.
- **T2.** Confirm 7–10 for each class-S and class-XS row above, or give the real figure.
- **T3.** Give the dispatch time for each L and W row (30 × 10, 40 × 10, 40 × 12, 40 × 14, 25 × 14,
  30 × 12, the 40 × 10 toilet block).
- **T4.** Approve the two wording fixes in §4 (Workmen Accommodation chip, Security Cabin dispatch row).
