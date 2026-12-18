# Security Cabin (POC-SC-SECAB): price proposal

Date: 2026-12-18. Status: **PROPOSAL ONLY.** No price, size or page text changes. The listing stays
enquiry-only and out of the Merchant feed until the owner confirms the items in section 5 and approves
the change.

## 1. What is on record today

| Item | On record | Source |
|---|---|---|
| Material | MS steel with PUF insulation | `src/data/products.ts`, id 26 |
| Size | **None.** The page says "confirmed in your written quotation" | same |
| Included fittings | **None.** Fittings are listed only as options (plywood floor with FRP or vinyl, aluminium or UPVC sliding windows with grill, MCB, LED lighting, AC provision) | same |
| Price | **None confirmed.** The earlier ₹3,30,400 belonged to the 8 × 8 ft rental cabin, a different model (owner, 2026-12-04). The 6 × 6 ft at ₹72,000 ex-GST was a competitor's size and price with no record of contents, and was withdrawn on 2026-12-10. | code comments, id 26 |
| SAMAN comparable | **None per size.** Every size on samanportable.com/product/security-cabins says "price on request, itemised in quotation". The only figure is a headline "₹175,000 inclusive of all taxes" with no size or configuration (checked 2026-12-13). | `docs/pricing/saman-price-proposal-2026-12-11.md` §4 |
| Manufacturing cost | **Not on record** | — |

The confirmed dimensions, specification and manufacturing cost that the owner asked this proposal to
be based on are therefore not yet available. No price is proposed from guesses. Section 3 is the
calculation, and it produces a price as soon as the owner's figures are entered.

## 1a. Update (later on 2026-12-18): sizes and fittings found in company quotations

The owner asked for every drawing, quotation and specification to be checked. Two recent company
quotations, held in a private evidence file outside this repository (E5, E6), give real sizes and
fit-outs:

| Size (L × W × H) | Built as | Fit-out listed in the quotation | Ref |
|---|---|---|---|
| **4 × 4 × 8 ft 6 in** | MS security cabin | UPVC window with safety grill (2), fixed glass (1), fan (1), LED light (1), bulkhead light (1), plug point (1), main entrance door (1) | E5, 16 Dec 2026 |
| **6 × 6 × 8 ft** | MS prefabricated security container | tube lights (2), fan (1), 5 A switch-and-socket (2), UPVC two-track sliding window 3 × 3 ft (1), fixed glass 4 × 3 ft (2), bulkhead light (1), entrance door (1) | E6, 18 Dec 2026 |

Each quotation also gives a selling rate for its size. The rates are **in the private evidence file**, not
here; they are selling prices quoted to customers, not manufacturing costs. Transport and unloading were
quoted as separate lines. Two 6 × 6 ft cabins shared one transport charge (E6), so small cabins need the
small-cabin delivery rate (rate card row 0), not the 20 ft load rate.

What this changes:
- Items 1 and 2 of section 5 now have candidates: **4 × 4 ft and 6 × 6 ft**, each with the fit-out above.
- Both are much smaller than the live Guard Security Cabin (20 × 10 ft) and the Portable Shop Cabin
  (10 × 10 ft), so neither duplicates them (section 4).
- If both sizes go online, they are **one product with two size listings** (shared item group, a
  self-canonical page per size, the size in each title), as in the size-listing plan.
- The owner still chooses the online selling price for each size. The quoted rates are the obvious
  candidates, and the private cost sheet checks them against cost.

## 2. Our own approved prices, as a cross-check

Approved MS steel cabins on this site, ex-GST per sq ft:

| Product | Size | Price ex-GST | Per sq ft | Status |
|---|---|---|---|---|
| Portable Shop Cabin (POC-PSC-1010) | 10 × 10 ft | ₹1,50,000 | ₹1,500 | live |
| Container Office 10 × 10 (POC-CO-10X10) | 10 × 10 ft | ₹1,38,000 | ₹1,380 | SAMAN rule, not yet live |
| Driver Rest & Dispatch Cabin (POC-DRDC-2010) | 20 × 10 ft | ₹2,88,000 | ₹1,440 | display price |
| Executive Portable Cabin (POC-PC-20EX) | 20 × 10 ft | ₹2,85,000 | ₹1,425 | live |
| Container Office 20 × 10 (POC-CO-20X10) | 20 × 10 ft | ₹2,40,000 | ₹1,200 | live |
| Guard Security Cabin (POC-SC-6GD), 4-side glazing, built-in desk | 20 × 10 ft | ₹4,80,000 | ₹2,400 | live |

What this shows:
- A **10 × 10 ft** MS + PUF security cabin with standard fittings would sit at about
  **₹1,38,000–₹1,50,000 ex-GST (₹1,62,840–₹1,77,000 incl. GST)**. That is the range of our own
  10 × 10 ft prices. SAMAN's only figure, an unsized ₹1,75,000 headline, falls in the same range,
  but it states no size, so it is not a like-for-like comparison.
- A **smaller** cabin (6 × 6, 6 × 8, 8 × 8 ft) cannot be priced by scaling per sq ft. The door, the
  windows with grills, the electrical board, the counter and the fabrication setup cost about the same
  whatever the size, so small cabins cost more per sq ft. They need the cost build-up in section 3.

## 3. Price calculation (cost build-up)

**The owner fills this in privately.** Cost figures must not be committed to this public repository;
only the final selling price goes on the website.

| Line | Quantity | Rate | Amount |
|---|---|---|---|
| MS frame and base (kg) | | | |
| Wall panels, PUF (sq ft) | | | |
| Roof panels, PUF, with slope (sq ft) | | | |
| Floor: plywood with FRP or vinyl (sq ft) | | | |
| Door (nos) | | | |
| Windows with grill (nos) | | | |
| Electricals: MCB board, LED lights, sockets (set) | | | |
| Writing counter / desk (if included) | | | |
| Paint and finishing | | | |
| Fabrication labour | | | |
| Factory overhead | | | |
| **Manufacturing cost (A)** | | | |
| Margin % (owner) (B) | | | |
| **Price ex-GST = A × (1 + B), rounded to the nearest ₹1,000** | | | |
| **Price incl. 18% GST** | | | |

Then check it against the market:
- At or below the 10 × 10 ft cross-check in §2 for a 10 × 10 ft cabin. For a smaller cabin, below the
  10 × 10 ft price.
- If SAMAN publishes a price for the same size later, a little below it (owner rule: SAMAN × 0.96).

## 4. Avoiding a duplicate or competing listing

- **Guard Security Cabin, 20 × 10 ft (POC-SC-6GD)** is live in Merchant. The Security Cabin must be a
  different size (smaller) and say so in its title: "Security Cabin, <L × W> ft".
- **Portable Shop Cabin, 10 × 10 ft (POC-PSC-1010)** is live at ₹1,77,000. If the Security Cabin is also
  10 × 10 ft, its included fittings must differ (for example a counter and windows on more sides) and
  the page must state them. Otherwise it is the same item under two names.

## 5. What the owner needs to confirm

1. Size (L × W × H) of the standard security cabin sold online.
2. Included fittings: door, number of windows, electricals, counter, floor finish.
3. The cost build-up in §3 and the margin, or the selling price to use.

After that: (a) page shows the size, fittings and price; (b) priceConfirmed and the Merchant release
are set in one configuration PR. That PR is protected, so it needs the approval phrase and its PR
number approved. Delivery is class S (standard) if the cabin is 20 × 10 ft or smaller.
