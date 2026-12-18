# Marketing Office and Prefab Marketing Office: delivery-charge risk

Date: 2026-12-18. Status: **INVESTIGATION ONLY.** Both products stay exactly as they are: price, Add to
Cart, checkout, shipping and feed item (owner, 2026-12-18: "Keep all existing website prices and Merchant
feed products unchanged"). Any change needs the owner's separate approval.

| | Marketing Office | Prefab Marketing Office |
|---|---|---|
| SKU | POC-MO-CNTR | POC-PMO-165 |
| Price (incl. GST) | ₹84,00,000 | ₹1,16,00,000 |
| Size the price buys | 40 × 65 ft compound (2,600 sq ft) | 165 × 58 ft building (9,570 sq ft) |
| How it is built | "out of container modules … delivered finished" | a "building system": panels, steel truss roof, "assembled on your site" |
| In the Merchant feed and purchasable online | yes | yes |

## 1. What a customer pays online today

Read from the code (`src/data/shippingZones.ts`, `src/lib/pricing/orderTotals.ts`, `src/views/Checkout.tsx`):

| Line | Amount (incl. GST) |
|---|---|
| Product | ₹84,00,000 or ₹1,16,00,000 |
| Delivery, one flat charge per order by PIN zone | ₹0 (Zone 1) / ₹18,000 / ₹28,000 / ₹45,000 (Zone 4) |
| Optional "On-site installation & positioning" | ₹15,000. Its scope: "Crane/hydra charges at site are included for standard single-unit placements." |
| Checkout's closing line | "All prices include 18% GST. This is the final amount payable." |

The feed sends the same four delivery charges to Google, and dispatch in 7–10 working days.

## 2. What the pages promise

- **Marketing Office:** "An online order is paid in full at checkout: the price on this page, the transport
  charge for your PIN code, and any optional charge you choose there"
  (`src/components/products/MarketingOfficeContent.tsx` line 66). The page also says "It lands on site.
  Trailer to your gate, crane down, levelled, connected" (line 349), and "A stock unit bought online is
  dispatched within 7–10 working days" (line 30).
- **Prefab Marketing Office:** online orders pay "the price on this page, the transport charge for your PIN
  code, and any optional charge" (`PrefabMarketingOfficeContent.tsx` line 70). For a layout to the
  customer's plan, the quotation is "Itemised — structure, transport and assembly shown separately"
  (line 319). Assembly is "Typically three to ten days depending on size" (line 322).

So the online price **excludes** transport and assembly. Online, the only way to pay for them is the
≤ ₹45,000 zone charge and the ₹15,000 single-unit installation option.

## 3. Undercharging risk

| # | Risk | Marketing Office | Prefab Marketing Office | Level |
|---|---|---|---|---|
| R1 | **Transport is charged once per order, but the building travels as several loads.** | 2,600 sq ft. The largest single modules we list are 40 ft long and 10–14 ft wide (400–560 sq ft), so it is at least 5 loads, and about 7 if built from 40 × 10 ft modules. The module count is not on record. | 9,570 sq ft of panels, trusses and joinery on several trucks; the count is not on record. | **High** |
| R2 | **Freight is not covered even for one load in some zones.** | The company's own quotations charge transport per cabin, and a wide 40 ft load at about twice a 20 ft load (private evidence E2). Zone 1 is free whatever the number of loads. | same | **High** |
| R3 | **Crane and assembly cannot be paid online.** | Several modules must be craned and joined ("crane down, levelled, connected"). The ₹15,000 option covers standard single-unit placements only. | 3–10 days of on-site assembly by a crew; the ₹15,000 option does not describe this work. | **High** |
| R4 | **Merchant compliance.** Collecting crane, assembly or extra freight after payment contradicts "This is the final amount payable" and Google's rule that the checkout total matches the listing and its shipping. | yes | yes | **High** |
| R5 | **Dispatch promise.** The feed and page promise dispatch in 7–10 working days. The company's quotation template says 15–20 working days from advance even for a standard cabin, and nothing on record shows the capacity to build these in 7–10. | yes | yes | Medium |
| R6 | **Payment limit.** No amount cap exists in our code. Whether the company's Razorpay account accepts one payment of ₹84 lakh or ₹1.16 crore depends on the account's transaction limit, shown only in the Razorpay dashboard. Purchase checks stop at an enabled Pay button and never pay, so this is untested. | yes | yes | Unknown |

**Size of the gap (Marketing Office, planning example only):** if the 40 × 65 ft compound is 7 loads at the
wide-load benchmark in the private evidence file, transport alone is several times the ₹45,000 maximum,
before any crane. In Zone 1 the customer pays ₹0 for all of it.

## 4. The same pattern in other live items

These are also live, purchasable and in the feed, and are G+1, G+2 or multi-module, so they meet the
owner's new rule "Keep G+1, G+2 and multi-module buildings enquiry-only until complete transportation and
installation costs are confirmed":

- **POC-LC-PREFAB** Labour Colony, 80 × 24 ft G+2, ₹49,56,000. Its page promises "Turnkey installation
  across 20+ states" (`LabourColonyContent.tsx` line 62), but checkout collects at most ₹45,000 + ₹15,000.
- **POC-PH-3LUX** Luxury Prefab Villa, G+1, 60 × 25 ft, ₹42,48,000.
- **POC-PH-2BHK** Family Prefab Home 2BHK, 800 sq ft (module count not on record), ₹21,24,000.
- **POC-PC-PPCB** Prefab Porta Cabin, two joined 20 × 10 ft modules, ₹3,30,400: two standard loads for one
  charge. The gap is small, but it is still multi-module.

## 5. Options (the owner chooses; nothing changes until then)

| Option | What changes | Effect |
|---|---|---|
| **A. Keep as is** | nothing | The risk above is accepted: the company absorbs extra freight, crane and assembly, or charges them after payment, which breaks Merchant's checkout-total rule. |
| **B. Enquiry-only** (recommended) | Both products, and the items in §4 if the owner agrees, leave Add to Cart and the feed. Pages keep their prices as display prices, with "Request a quote". | Matches the owner's 2026-12-18 rule for multi-module buildings and removes the risk at once. Changes live Merchant products, so it needs the owner's separate approval and the protected approval phrase. |
| **C. Price it properly** | Product-specific delivery (loads × rate per zone) plus a mandatory, priced crane and assembly line. | Needs the transporter's rates, crane day rates and assembly cost first. It is the largest change to protected checkout code. |

Recommendation: **B** for both Marketing Office products now. Revisit C once the rate card (D2) and the
crane and assembly costs are known. Until the owner decides, nothing changes.
