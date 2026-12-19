# Round 3: which products can be activated, and what each one still needs

Date: 2026-12-18. Source: `main` at 32dde4de (after #506), the catalogue in `src/data/`, and the documents
on the office laptop. Status: **REPORT ONLY.** No price, page, Add to Cart, checkout, shipping rule or feed
item changed in this PR.

This report adds the round-3 results to the [final readiness report](readiness-final-2026-12-18.md) of the
previous round, which stays the full product-by-product record.

## 1. Round-3 work and PR numbers

| Owner's item | Result | Where |
|---|---|---|
| 1. Retain the approved Container Office prices under the SAMAN rule | SAMAN's Container Office Cabin page is **unchanged** on 2026-12-18 (10×10 ₹1,43,750 · 20×8 ₹2,20,000 · 20×10 ₹2,50,000 · 30×10 ₹3,60,000 · 40×10 ₹4,75,000, + GST). Our prices stand: live 20 × 10 ft ₹2,83,200; proposed 10 × 10 ₹1,62,840, 20 × 8 ₹2,48,980, 30 × 10 ₹4,07,100, 40 × 10 ₹5,38,080. | no change |
| 2. Priority: Tool Crib and Driver Rest | Driver Rest: every check passes except the approvals. Tool Crib: its images do not show the specification (§2); the image brief is prepared privately. | §2, §4 |
| 3. Transport rates from actual costs; four zones not assumed sufficient | **The four flat zones are not sufficient.** A band × class × load structure is proposed. Amounts are private. | [transport proposal](transport-rates-proposal-round3-2026-12-18.md), [band table](delivery-bands-by-pin-prefix-2026-12-18.csv) |
| Round 3, item 2: today's shipping charges compared with quoted freight | Today's charges fall short of the cost of a standard load for most destinations beyond the Bengaluru–Hosur belt. | same, §5 |
| 4. Dispatch time | Proposal: 15–20 working days from payment, every made-to-order product, subject to confirmation | [dispatch correction](dispatch-time-correction-proposal-2026-12-18.md) |
| 5. Security Cabin 4 × 4 and 6 × 6 ft | SAMAN-rule prices ₹51,920 (4 × 4, low confidence) and ₹81,420 (6 × 6) | [Security Cabin proposals](../pricing/security-cabin-4x4-6x6-price-proposals-2026-12-18.md) |
| 6. Oversized, multi-module, G+1, G+2 stay enquiry-only | Kept: Workmen Accommodation G+1, Compact Workforce Site, G+2 Labour Colony, Courtyard House. **Draft PR #508** makes the two live Marketing Offices enquiry-only (not merged). | #508 |
| 7. Images match the dimensions and specification | §2 | §2 |
| 8. Size configurations without duplicates or cannibalisation | §3: two conflicts found with live items | §3 |
| 9. What can be activated | §4 | §4 |
| PR #503 (round-2 documents) | **Merged 2026-12-18** with the owner's approval (merge 11e9e184; checks 4/4 against main 153095e8). After the deploy: build-info 11e9e184, the live feed byte-identical (29 items), and all 29 landing pages pass (price visible = JSON-LD = feed). | #503 |

**Owner's follow-up of 2026-12-18** (after #503):
- **Delivery structure per product** (distance, dimensions, load category, vehicles):
  [product delivery structure](product-delivery-structure-2026-12-18.md).
- **Transporter quotations before any new freight rate is published:** a
  [request for quotation](transporter-rfq-2026-12-18.md), ready to send.
- **Puducherry PIN-code routing:** a separate correction, draft **#513** (description follows routing; no
  charge changes).
- **Security Cabin ₹51,920 (4 × 4 ft) and ₹81,420 (6 × 6 ft):** kept as proposed, pending manufacturing cost
  and specification confirmation.
- **Container Office 20 × 8 and 40 × 10 ft:**
  [specification comparison](container-office-20x8-40x10-spec-comparison-2026-12-18.md).
- **Priority (Driver Rest, Sleeping Cabin 20 × 10, Dining Hall 20 × 10):**
  [readiness pack](priority-three-readiness-2026-12-18.md).
- **Unsupported BOCW wording:** a separate correction, draft **#512**.
- **#508** stays a draft and is not merged.

Private files on the office laptop, kept out of this repository (`private-merchant-evidence/`):
- `transport-rates-calculation-2026-12-18.md`: rates per band and class, the comparison with amounts, and
  the sensitivity check;
- `security-cabin-quote-comparison-2026-12-18.md`;
- `tool-crib-image-brief-2026-12-18.md`.

## 2. Image check: do the pictures show the size and specification sold?

| Product | Size sold | Result | What is wrong, and what is needed |
|---|---|---|---|
| Driver Rest & Dispatch Cabin | 20 × 10 ft | **Pass** | A green cabin of about 20 × 10 ft with barred windows, canopy and steps; the interior shows the bench, counter, fan and sockets. |
| Tool Crib & Issue Counter | 20 × 8 ft | **Fail on specification** (size passes) | The counter is a bare steel shelf on brackets outside the shutter, **not a laminated counter**. There is **one** mesh-cage block behind the shutter, **not two cages** at the far end. **No high-level ventilators** in any view. The brief for replacements is in the private folder. |
| Sleeping Cabin | 20 × 10, 30 × 10 ft | **Pass** (exteriors) | The interiors show a different furnished layout, so the feed uses exteriors only. |
| Dining Hall | 20 × 10, 40 × 12 ft | **Pass** | — |
| Toilet & Shower Block | 40 × 10 ft | **Pass** | 40 ft block, separate entries with signage, ventilation louvres, end platforms |
| Studio House | 30 × 12 ft | **Pass** | Elevations about 3:1, as a 30 ft module should be |
| 1BHK House | 40 × 12 ft | **Pass** | Elevations about 4:1, as a 40 ft module should be |
| Container Office 10 × 10 / 20 × 8 / 30 × 10 / 40 × 10 | each size | **Fail** | No image of any of these sizes; the family images show a 20 ft unit. The family's interior image has no recorded source, so it is not used in the feed. |
| Security Cabin 4 × 4 / 6 × 6 | each size | **Fail** | The current images show a cabin with about 8–9 ft of frontage and a glazed aluminium door |
| Porta Cabin 40 × 12 | 40 × 12 ft | **Fail** | A different building (a glazed studio about 22–26 ft wide) |
| VIP Container Office 40 × 14 | 40 × 14 ft | **Fail** | Shows a 20 ft container |
| Container Office 25 × 14 | 25 × 14 ft | **Fail** | Not the unit sold |
| Used 20 ft containers (KRMG and 4 city pages) | the actual unit | **Fail** | Design views, not a photograph of the unit for sale |
| MS Container Office Cabin | not verifiable | **Fail** | Reference images; the size itself is not on record |

Pages on unmerged branches (Reception, Laundry, Training, Farm Stay) are checked by their own PRs.

## 3. Size configurations, exactly as they would be built

They use the size-family system already live for Container Office 20 × 10 ft (`src/data/productFamilies.ts`):
- each size gets its own page `/products/<parent>/<L>x<W>-ft`, its own SKU, price and images;
- every size of a product shares one `item_group_id`, and each has its own `<g:size>`;
- the parent page stays as the overview and has no single offer.

Titles come from the family's `variantFeedTitle()`, as on the live 20 × 10 ft page. Prices are the
owner-approved or SAMAN-rule prices, unchanged.

| Group (`item_group_id`) | SKU | Page | Price incl. GST | Load class | Feed image | Same-size live items: cannibalisation check |
|---|---|---|---|---|---|---|
| POC-SSC | POC-SSC-20X10 | `/products/standalone-sleeping-cabin/20x10-ft` | ₹1,99,420 | S | exterior | Executive, Steel and Guard cabins are 20 × 10 ft but are offices and a guard post: **no conflict** |
| POC-SSC | POC-SSC-30X10 | `/products/standalone-sleeping-cabin/30x10-ft` | ₹2,53,700 | L | exterior | none at 30 × 10: **no conflict** |
| POC-WDH | POC-WDH-20X10 | `/products/prefab-workmen-dining-hall/20x10-ft` | ₹1,71,100 | S | exterior | as Sleeping Cabin: **no conflict** |
| POC-WDH | POC-WDH-40X12 | `/products/prefab-workmen-dining-hall/40x12-ft` | ₹3,88,220 | W | exterior | Porta Cabin (held) and 1BHK House are 40 × 12 but are an office and a home: **no conflict** |
| POC-CO (exists) | POC-CO-10X10 | `/products/container-office/10x10-ft` (page exists) | ₹1,62,840 | S | **none yet** | Portable Shop Cabin 10 × 10 is a shop with a glass front: **no conflict** |
| POC-CO | POC-CO-30X10 | `/products/container-office/30x10-ft` (page exists) | ₹4,07,100 | L | **none yet** | **no conflict** |
| POC-CO | POC-CO-20X8 | `/products/container-office/20x8-ft` (page exists) | ₹2,48,980 | S | **none yet** | **CONFLICT:** the live Standard Site Office Container is 20 × 8 ft at ₹4,01,200 (Corten, 50 mm rockwool). The 20 × 8 size page has no specification yet, so nothing shows it is a different build. |
| POC-CO | POC-CO-40X10 | `/products/container-office/40x10-ft` (page exists) | ₹5,38,080 | L | **none yet** | **CONFLICT:** the live Container Site Office is 40 × 10 ft at ₹7,31,600 (MS, 15 workstations). "Container office 40 × 10" and "site office container 40 × 10" target the same search. |
| POC-SC-SECAB | POC-SC-SECAB-4X4 | `/products/security-cabin/4x4-ft` | ₹51,920 (proposed) | XS | **none yet** | the live Guard Security Cabin is 20 × 10: **no conflict** |
| POC-SC-SECAB | POC-SC-SECAB-6X6 | `/products/security-cabin/6x6-ft` | ₹81,420 (proposed) | XS | **none yet** | **no conflict** |

The SKU style follows the live `POC-CO-20X10` (`<L>X<W>`). The previous round's plan wrote `POC-SSC-2010`;
the live style is used here so that every size SKU follows one pattern.

**Toilet & Shower Block (POC-PTSB-4010)** has one size and **two layouts**: toilet-only at ₹7,02,100, and
toilets and showers at ₹7,61,100. Layout is not a size, and Google's variant attributes do not include it,
so it cannot be one item group. Two ways forward:
- **(a)** Two separate products with distinct titles ("Toilet Block, 40 × 10 ft" and "Toilet & Shower
  Block, 40 × 10 ft"), each with its own page.
- **(b) Recommended.** The page sells one layout online at one price, and the other is quoted. This keeps
  one page and one search intent.

The owner chooses (decision L1).

**The two conflicts (decision C1):**
- **Container Office 20 × 8 ft:** give it a written specification that differs from the Standard Site
  Office Container (for example MS with PUF against Corten with rockwool), or do not list it.
- **Container Office 40 × 10 ft:** do not list it while the Container Site Office is live at that size, or
  title it as the unfurnished shell ("Container Office Cabin 40 × 10 ft, Unfurnished") so that the two
  pages serve different searches.

Neither size has an image yet, so neither could be listed today anyway.

## 4. Which products can be activated

### 4.1 Ready as soon as the owner decides: no new information needed

| Product | Price incl. GST | Needs only |
|---|---|---|
| **Driver Rest & Dispatch Cabin** (POC-DRDC-2010) | ₹3,39,840 | R1 (delivery structure) and R3 (Band A free or charged); T1 (dispatch); the protected approval phrase and the configuration PR's number |
| **Sleeping Cabin 20 × 10 ft** (POC-SSC-20X10) | ₹1,99,420 | the same, plus approval of the size listing |
| **Dining Hall 20 × 10 ft** (POC-WDH-20X10) | ₹1,71,100 | the same |

These are class S. Bands A and B can be priced from the evidence on record. Bands C and D need a
transporter's rates (R2). Until those arrive, either online sale is limited to Band A and B PIN codes and
the Merchant shipping settings match that, or these products wait for R2.

### 4.2 Need more information or images first

| Product | Price incl. GST | Missing |
|---|---|---|
| Tool Crib & Issue Counter (POC-TCIC-2008) | ₹2,93,820 | **images that show the specification**, then as §4.1 |
| Sleeping Cabin 30 × 10, Toilet & Shower Block 40 × 10 | ₹2,53,700; ₹7,02,100 / ₹7,61,100 | long-load rate (R2); layout choice L1 for the toilet block; T6 |
| Dining Hall 40 × 12, Studio House 30 × 12, 1BHK House 40 × 12 | ₹3,88,220; ₹6,31,300; ₹8,36,620 | wide-load rate and permit cost (R2) |
| Container Office 10 × 10 / 30 × 10 | ₹1,62,840; ₹4,07,100 | an image of each size; R2 for 30 × 10 |
| Container Office 20 × 8 / 40 × 10 | ₹2,48,980; ₹5,38,080 | images, and the cannibalisation decision C1 |
| Security Cabin 4 × 4 / 6 × 6 | ₹51,920 / ₹81,420 proposed | panel, floor and door confirmation; cost check; price choice; images of each size |
| Porta Cabin 40 × 12, VIP Container Office 40 × 14, Container Office 25 × 14 | ₹16,52,000; ₹9,44,000; ₹14,16,000 | images of the unit sold; wide-load or over-dimensional rate |
| Used 20 ft containers (KRMG, KRSH, SIPCOT, CHN, NRSP) | as listed | a photograph of each actual unit; T5 |
| MS Container Office Cabin | none | a measured size and a duplicate check |
| Container Cafe & Restaurant | none | one format and size |

### 4.3 Enquiry-only by the owner's rule (not to be activated)

Workmen Accommodation G+1, Compact Workforce Site, G+2 Labour Colony and Portable Courtyard House. Draft
#508 proposes the same for the two Marketing Offices.

### 4.4 Never fed

Steel Portable Cabin (redirects), Construction Site Portable Office (duplicate), Shipping Container Rental,
the two container guides, the Peenya page and Individual House Construction.

## 5. Decisions, and what each one unlocks

| # | Decision | Unlocks |
|---|---|---|
| R1, R3, R4 | Band × class × load structure; Band A free or charged; per load | every product in §4.1 |
| R2 | Transporter's rates for Bands B–D, 40 ft and 12 ft wide loads, and the permit cost | Bands C and D for all; every L and W product |
| R5 | The live 29: keep the zones or move to bands | under-recovery on live items |
| R6 | Puducherry 605 routing | a routing mismatch on the live site |
| T1, T5, T6, T7 | Dispatch 15–20 from payment; stock containers; plumbing builds; build the change | every product (live and new) |
| C1 | Container Office 20 × 8 and 40 × 10 against the live same-size items | those two sizes |
| L1 | Toilet & Shower Block: one layout online, or two products | the toilet block |
| S2 | Security Cabin: specification gaps, price per size | both Security Cabin sizes |
| S3 | Images: Tool Crib (brief ready), Container Office sizes, Security Cabin sizes, Porta, VIP, CO-GEN, used units | 15 listings |
| D6 / #508 | Marketing Offices enquiry-only (draft #508); the other live G+1, G+2 and multi-module items | live risk |
| P | The protected approval phrase and each configuration PR's number | any switch-on |
