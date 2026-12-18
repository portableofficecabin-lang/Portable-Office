# Revised transport rates and today's shipping charges compared with quoted freight (round 3)

Date: 2026-12-18. Status: **PROPOSAL ONLY.** No shipping rate, checkout total, Razorpay amount, product
page or Merchant feed `<g:shipping>` value changes.

The owner asked, on 2026-12-18:
- "Calculate revised transportation rates using actual transporter quotations and product dimensions.
  Keep manufacturing and transportation costs private."
- "Prepare a comparison of existing shipping rates against actual quoted freight costs."
- "Do not assume that the existing four delivery zones are sufficient."

**The calculated rates and every rupee amount of the comparison are in a private file outside this public
repository** (`private-merchant-evidence/transport-rates-calculation-2026-12-18.md` on the office laptop).
This document gives the method, the structure and the result.

Companion documents: [transport calculations](transport-calculations-2026-12-18.md) (load classes and
the load count for each product), [rate card](freight-rate-card-2026-12-18.csv) (for the transporter to
fill in), and the [PIN-prefix band table](delivery-bands-by-pin-prefix-2026-12-18.csv) added here.

## 1. Result

**The four flat zones are not sufficient.** With the freight on record, today's charges fall short of the
cost of one standard 20 × 10 ft load:
- for most Zone 2 destinations outside the Bengaluru–Hosur belt;
- for Zone 3 beyond Tirupati;
- for all of Zone 4.

Long and wide loads cost about twice a standard load and are charged the same. The result still holds if
the cost per kilometre is assumed to be half the fitted figure (private file, §4).

## 2. What the figures are based on

- **No transporter rate card or transporter quotation is on record.** Downloads, Desktop, Documents and
  OneDrive were searched again on 2026-12-18.
- The only freight amounts on record are the **transport lines of the company's own quotations** (E1, E2,
  E5, E6 in the private evidence file). They charge transport "at actuals", so they are the closest
  record of real transport cost. They give:
  - a standard load close to the factory (E5);
  - a single cabin delivered about 280 km away, in Karur district (E1);
  - the ratio of a 40 × 12 ft load to a 12 × 10 ft load on the same job (E2);
  - two small security cabins sharing one truck (E6).
- Distances are **estimated** road distances from the Shoolagiri factory. They must be checked with a
  route planner before anything is built.

## 3. Why the four zones fail

| Zone today | PIN codes | Distance it spans (approx.) | Problem |
|---|---|---|---|
| Zone 1, free | 560, 562, 563, 635 | 0–130 km | A standard load still has a real cost here. Free delivery is the owner's choice (confirmed), so the company absorbs it. |
| Zone 2, one charge | rest of Karnataka and Tamil Nadu (56–64) | about 130–760 km | One charge from Tumakuru to Kanyakumari and Bidar. The one quotation with a known Zone 2 destination (E1, about 280 km) charged **more freight for one small cabin than the whole Zone 2 charge**. |
| Zone 3, one charge | Andhra Pradesh, Telangana, Kerala (50–53, 67–69) | about 150–1,200 km | One charge from Chittoor to Srikakulam. |
| Zone 4, one charge | the rest of India | about 600–3,000 km | One charge for Goa and for Delhi. |

The charge structure has three more problems:
- **It is charged per order, not per load.** An order of three cabins pays one charge.
- **It is the same for every size.** A 4 × 4 ft security cabin and a 40 × 12 ft module pay the same.
- **One routing mismatch.** Puducherry PIN codes beginning 605 match Zone 2's prefix "60", so they get the
  Zone 2 charge, although Zone 3's description says "Andhra Pradesh, Telangana, Kerala **and Puducherry**".
  Mahe (673) and Yanam (533) do fall in Zone 3. This is reported only; nothing was changed.

## 4. Proposed structure

**Charge = distance band of the delivery PIN × load class of the product × number of loads.** The charge
includes GST and is rounded **up** to the next ₹1,000.

### 4.1 Distance bands

Each 3-digit PIN prefix is given the band of its **farthest** usual delivery point, so the charge covers
the whole prefix. The full list is in the [band table](delivery-bands-by-pin-prefix-2026-12-18.csv): 100
South Indian prefixes and Goa, plus "all other prefixes".

| Band | Distance from the factory | Prefixes in the table | Example areas |
|---|---|---|---|
| **A** | today's Zone 1 prefixes (up to about 130 km) | 4 | Bengaluru, Hosur, Krishnagiri, Kolar |
| **B** | 131–300 km | 18 | Chennai, Salem, Vellore, Mysuru, Tirupati, Karur |
| **C** | 301–500 km | 37 | Coimbatore, Madurai, Thanjavur, Mangaluru, Hubballi, Kozhikode, Palakkad, Kurnool |
| **D** | 501–800 km | 31 | Kanyakumari, Tirunelveli, Kochi, Thiruvananthapuram, Belagavi, Kalaburagi, Hyderabad, Vijayawada, Goa |
| **E** | over 800 km | 10 + rest of India | Visakhapatnam, north Telangana, Maharashtra and beyond: **quoted per order, not sold online** |

### 4.2 Load classes

These are the classes in the [transport calculations](transport-calculations-2026-12-18.md) §2. The
multiplier compares each class with one standard load at the same distance.

| Class | What it covers | Multiplier | Evidence |
|---|---|---|---|
| XS | security cabins up to 6 × 6 ft, one or two per truck | 0.7 | E6 |
| S | one module up to 20 ft long and 10 ft wide | 1 | E5, E1 |
| L | one module 21–40 ft long, up to 10 ft wide | 2 (assumed) | **None.** Assumed equal to W, because a 40 ft module needs the same 40 ft trailer |
| W | one module 12 ft wide | 2, plus permit or escort if charged | E2; the permit cost is not on record |
| W, 14 ft wide | VIP Container Office 40 × 14 ft, Container Office 25 × 14 ft | quoted | over-dimensional; needs the transporter's permit cost |
| M | two or more modules, or G+1 / G+2 | quoted | owner, 2026-12-18: enquiry-only |

### 4.3 How firm each part is

| Part | Firmness |
|---|---|
| Band A, classes S and XS | **Evidenced** (E5, E6) |
| Band B, class S | **Evidenced** (E1 lies in Band B; the method reproduces it exactly) |
| Classes L and W | ratio from one job (E2) whose destination is unknown |
| Bands C and D | **Extrapolated** from the two evidenced points. Real long-haul rates per km usually fall, so these are probably on the high side. **They are not to be published until a transporter quotes** a standard load and a 40 ft load to one PIN in each of C and D. |
| Band E | quoted per order |

## 5. Comparison: today's charge against the cost of one standard load

Amounts are in the private file. "Short" means today's charge is less than the cost of the load on record
or calculated for that destination.

| Destination (PIN prefix) | Today's zone | Band | One standard load (S) | One 40 ft or 12 ft wide load (L/W) |
|---|---|---|---|---|
| Bengaluru (560) | 1 (free) | A | short (free by choice) | short (free by choice) |
| Tumakuru (572) | 2 | B | about covered | short |
| Chennai (600) | 2 | B | **short** | short, by more |
| Karur district (639), E1 | 2 | B | **short (evidenced)** | short, by more |
| Coimbatore (641), Madurai (625) | 2 | C | short | short, by more |
| Belagavi (590), Kanyakumari (629), Kalaburagi (585) | 2 | D | short | short |
| Tirupati (517) | 3 | B | about covered | short |
| Kochi (682), Hyderabad (500), Thiruvananthapuram (695) | 3 | D | short | short |
| Visakhapatnam (530) | 3 | E | short | short |
| Goa (403) | 4 | D | short | short |
| Pune (411), Mumbai (400), Kolkata (700), Delhi (110) | 4 | E | short | short |

**What this means for the live Merchant items:** the 29 live items use these zone charges today.
- The largest exposure is the 40 ft items (Portable Cabin 40ft Bunkhouse, Modern Container Office,
  Container Site Office). They are class L, at about twice the standard-load cost.
- The two Marketing Offices are handled by draft PR #508 (enquiry-only, not merged).

Nothing about the live items changes without the owner's separate approval.

## 6. How it would be built, once approved

1. **Data only, not protected.** Add the band table, class table and product-to-class map as data with
   tests. Nothing reads it yet. This can be reviewed on its own.
2. **Switch-on, protected.** This needs the owner's approval phrase and that PR's number. Checkout and
   the Razorpay order would compute band × class × loads. Every piece below must match the payable amount:
   - the feed's `<g:shipping>` entries, written per item by PIN range;
   - the Product JSON-LD shipping details;
   - the Shipping & Delivery page;
   - the terms.

   The feed already writes shipping per PIN range (12 entries per item today). The bands need more ranges
   per item, which must stay within Google's limit on repeated shipping entries.
3. **The live 29** stay on today's zones unless the owner separately approves moving them.
4. Before merge, the full protected regression runs in a fresh anonymous browser at 320 px and 1440 px
   (CLAUDE.md).

## 7. Decisions for the owner

| # | Decision |
|---|---|
| R1 | Approve the band × class × load structure (§4) in place of the four flat zones, for products added to Merchant from now on. |
| R2 | Get a transporter's written rate for one 20 × 10 ft load and one 40 × 12 ft load to one PIN in Bands B, C and D, and the permit or escort cost for a 12 ft wide load. Until then, only Bands A and B can be priced from evidence. |
| R3 | Band A: keep delivery free for new products (as for the live items), or charge it. |
| R4 | Charge per load, not per order (same as D4 in the transport calculations). |
| R5 | The live 29: keep today's zones, or move them to the bands (a separate approval; it changes live prices at checkout). |
| R6 | Puducherry 605: route it to Zone 3 as its description says, or correct the description. **Draft #513** corrects the description (no charge changes); the owner approves it by number. |
| R7 | Send the [request for quotation](transporter-rfq-2026-12-18.md) to transporters. Bands C–D and the L, W and permit costs stay unpublished until the replies arrive. The [product delivery structure](product-delivery-structure-2026-12-18.md) applies the rates per product and per vehicle. |
