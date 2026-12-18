# Google Merchant readiness report — every product not yet in the feed

Date: 2026-12-18. Source: `main` at 26c8467e (live build 26c8467e), the live feed at
https://portableofficecabin.com/api/merchant-feed, and the catalogue files in `src/data/`.

Status: **REPORT ONLY.** Nothing in this document changes a page, a price, the cart, checkout, the
Merchant feed or Razorpay. No product has been switched to Add to Cart and no feed item has been added.
The owner approves the final configuration (section 9) before any of it is built.

> **Superseded later on 2026-12-18** by the [final readiness report](readiness-final-2026-12-18.md), which adds
> the quotation evidence, the owner's enquiry-only decision for G+1, G+2 and multi-module buildings, and a
> dispatch-time table. This file stays as the record of PR #497.

Companion documents:
- [Freight worksheet and transporter rate card](freight-worksheet-2026-12-18.md) ([CSV](freight-rate-card-2026-12-18.csv))
- [Size-listing plan](size-listings-plan-2026-12-18.md)
- [Security Cabin price proposal](../pricing/security-cabin-price-proposal-2026-12-18.md)

---

## 1. Summary

| | Count |
|---|---|
| Live Merchant feed items today (unchanged) | **29** |
| Catalogue records not in the feed | **31** (27 product pages + 4 Container Office size pages; a fifth size, 20 × 12 ft, is not published) |
| Can enter Merchant **immediately** with no further owner input | **0** |
| Ready **once the owner approves** the configuration and confirms the standard delivery charge covers a 20 ft load | **2** (Tool Crib & Issue Counter, Driver Rest & Dispatch Cabin) |
| Priced, but blocked by delivery charges and/or per-size listings | 7 pages (14 listings) |
| Blocked by images (owner is sending them, or a used unit needs its own photograph) | 12 |
| Blocked by size, package or price not on record | 3 (plus the unpriced Workmen Accommodation 40 × 24 ft size) |
| Never fed (not a single product, or a duplicate) | 7 |
| **Total** | **31** |

No product can enter today. Every remaining product needs the owner's approval. Most also need one of
these first:

1. **A delivery charge that is known before payment.** Every display-only price on the site excludes
   transport, unloading and placement. Google accepts only products whose delivery charge is shown
   before payment.
2. **A fixed dispatch time.** Six pages say their delivery time is "confirmed in your written
   quotation". The feed promises dispatch in 7–10 working days for every item.
3. **One listing per size.** Pages that show several prices need one listing per size (see the
   size-listing plan).
4. **Images, sizes or prices the owner has said they will supply.**

## 2. Work completed in this request

| Item | Result | Evidence |
|---|---|---|
| 1. MST logo removal PR | **Done.** PR #493 passed all four GitHub checks (test, lint, typecheck, build), was merged on 2026-12-18 at 07:02 UTC and was deployed. | The live `/_next/static/media/ms-container-office-cabin-main.1cc397bf.webp` (170,722 bytes) is byte-identical to the logo-free file in `src/assets/products/` (sha1 ef052e4f…). The old logo version was sha1 ca33ab83…. |
| 2. MS Portable Cabin = Steel Portable Cabin | **Kept as is.** | Live `/products/steel-portable-cabin` returns 301 to `/products/ms-portable-cabin`, and POC-PC-MSPC is the only offer. POC-PC-STEEL stays out of the feed. |
| 7. MS Container Office Cabin size | **Checked; not verifiable from records. No size or price changed.** | See section 6. |
| 12. Protected purchase flow | **Not touched.** Add to Cart is not switched on and no feed items were added. | This PR changes files under `docs/` only. |

Still open from earlier: the feed-policy note for POC-CO-MSCO still gives the logo as its reason
(`src/data/merchantFeedPolicy.ts`). That file is part of the protected feed logic, so the note is
updated in the approved configuration PR. MSCO stays out of the feed for the reasons in section 6.

## 3. What was checked for every product

| Check | Rule applied |
|---|---|
| Images | They show the product being sold, at the size being sold, with no logo, watermark or promotional text. Renders and design visualisations are acceptable when they show the unit sold and are never described as photographs (owner, 2026-12-10). A **used** container must show the actual unit being sold. |
| Availability | `inStock` in the catalogue. The feed sends `in_stock` with a 7–10 working-day dispatch time, so a product needs a fixed dispatch time. |
| Condition | `new` for everything we build. `used` for resold containers (`src/data/productCondition.ts`). |
| Identifiers | Brand "Portable Office Cabin" for our own builds. No brand for resold units. `identifier_exists = no` (no GTIN or MPN exists). The SKU is never sent as an MPN. |
| Price | One fixed GST-inclusive price, the same on the product card, page, cart, checkout, Razorpay, JSON-LD and feed. Owner-approved prices are kept exactly. |
| Shipping | Known before payment and equal at checkout and in `<g:shipping>`. Today that means the four PIN zones: ₹0 / ₹18,000 / ₹28,000 / ₹45,000 per order. |
| Returns | One site-wide policy: no returns of a delivered unit; cancellation within 48 hours for a full refund if manufacturing has not started (`/refund-policy`, `MerchantReturnNotPermitted` in JSON-LD). It applies to every product and blocks none of them. |
| Checkout | Add to Cart and full online payment must work. Today only `kind: "product"` + `priceConfirmed` + `inStock` products qualify (protected logic). |

Identifiers, condition and the return policy pass for every product below, so the tables list only the
checks that fail.

## 4. Ready once the owner approves (2 products)

Both are single 20 ft modules, priced, with clean images that show the build sold and no logo.

| Product | SKU | Approved price (incl. GST) | Images | Still needed before it can be sold online |
|---|---|---|---|---|
| Tool Crib & Issue Counter Container, 20 × 8 ft | POC-TCIC-2008 | ₹2,93,820 | Pass: 20 ft container with a roller shutter and counter, matching the page | (a) Owner confirms the standard PIN-zone charges cover delivery of one 20 ft load ([freight worksheet](freight-worksheet-2026-12-18.md) §2). (b) A fixed dispatch time; the page says "confirmed in your written quotation". (c) Page wording changes from "transport quoted separately" to the checkout delivery charge. (d) The protected approval to sell it online. |
| Driver Rest & Dispatch Cabin, 20 × 10 ft | POC-DRDC-2010 | ₹3,39,840 | Pass: 20 ft cabin with a canopy entrance, matching the page | Same (a)–(d). |

## 5. Blocked: priced, but needs delivery charges and/or per-size listings

The prices below are the owner-approved display prices. They are retained exactly and **exclude**
transport, unloading and placement.

| Product | SKU today | Listing(s) needed | Approved price(s) incl. GST | Delivery class | Exact blockers |
|---|---|---|---|---|---|
| Standalone Workmen Sleeping Cabin | POC-SSC | 20 × 10 ft; 30 × 10 ft | ₹1,99,420; ₹2,53,700 | Standard; Long | One page shows two prices, so it needs one listing per size. 30 × 10 ft needs a long-load delivery charge. Each size has its own images, but both interior views show a different furnished layout from the package (20 × 10 ft view: 4 bunks and 4 lockers, package 3 and 6), so only the exterior views go to the feed. The page says "transport and placement quoted separately". |
| Prefab Workmen Dining Hall | POC-WDH | 20 × 10 ft; 40 × 12 ft | ₹1,71,100; ₹3,88,220 | Standard; Wide + long | Needs one listing per size; each size has its own images. 40 × 12 ft needs a wide-load delivery charge. Site water and drain connections are excluded, which the page already says. |
| 40 × 10 ft Prefab Toilet & Shower Block | POC-PTSB-4010 | Toilet-only; Toilet-plus-shower | ₹7,02,100; ₹7,61,100 | Long | Two layouts at two prices, so two listings with distinct titles. A 40 ft load has no confirmed delivery charge (owner, 2026-12-10). No fixed dispatch time. |
| Workmen Accommodation G+1 | POC-WA-G1 | 60, 80, 90, 100, 120 × 24 ft | ₹22,16,040; ₹29,54,720; ₹33,02,820; ₹38,14,820; ₹44,82,820 | Multi-load + crane stacking | One listing per size (each size has its own images). Delivery is several loads plus crane stacking, and the page says the quotation decides who arranges the crane. The **40 × 24 ft size has no price** and stays enquiry-only. |
| Compact Workforce Site | POC-CWS | one package | ₹29,94,840 | Multi-load | Three buildings, so several loads. No fixed dispatch time. Catalogued as a custom project build. |
| 120 × 24 ft G+2 Labour Colony | POC-LC-120G2 | one | ₹67,24,820 | Multi-load + crane stacking | Several loads and a stacking crane. No fixed dispatch time. Custom project build. |
| Portable Courtyard House (two 30 × 12 ft modules) | POC-PCH-2x3012 | one | ₹12,85,020 | Two wide loads | Two 12 ft-wide modules. No fixed dispatch time. Custom project build. |

## 6. Blocked: size, package or price not on record

| Product | SKU | Exact blocker | What the owner needs to supply |
|---|---|---|---|
| MS Container Office Cabin | POC-CO-MSCO | **The size cannot be verified.** No drawing, quotation, job card or measured record in the repo states its size. The page says "Dimensions confirmed in your quotation". Neither the 15 × 10 ft (pinned 2026-07) nor the 20 × 10 ft (stated 2026-12-10) is confirmed. The pictures are reference images (the gallery note says the cabin shown may differ), so they cannot set the size. The logo is now removed (#493). | The build's measured size and fittings. The price then follows the SAMAN rule (SAMAN MS Porta Cabin × 0.96, e.g. 20 × 10 ft = ₹2,54,880 incl. GST). **Duplicate check:** if it is a 20 × 10 ft MS cabin, it must differ in build from POC-CO-20X10 (Container Office 20 × 10 ft, ₹2,83,200, live) and POC-PC-MSPC (MS Portable Cabins, ₹5,19,200, live). If it does not, keep one offer, because two offers for the same item at different prices break Merchant's one-price rule. |
| Security Cabin | POC-SC-SECAB | No size, fittings or price on record. SAMAN publishes no price per size. | Size, fittings and a cost sheet. See the [Security Cabin price proposal](../pricing/security-cabin-price-proposal-2026-12-18.md). |
| Container Cafe & Restaurant | POC-CCR-CUSTOM | A range (10/20/40 ft, 2 × 40 ft, stacked), not one product. Its images show a two-storey stacked cafe. | One format and one size, if it is to be sold online. |
| Workmen Accommodation 40 × 24 ft | (within POC-WA-G1) | No price. | A price, if it is to be sold online. |

## 7. Blocked: images (owner is sending them)

| Product | SKU | Price (incl. GST) | Image problem | Other blockers |
|---|---|---|---|---|
| Porta Cabin, 40 × 12 ft | POC-PC-PORTA | ₹16,52,000 (confirmed) | The images show a glazed garden studio about 22–26 ft wide, not the 40 × 12 ft MS cabin sold. | Wide 40 ft load: delivery charge unconfirmed. |
| VIP Container Office, 40 × 14 ft | POC-VIP-40 | ₹9,44,000 (confirmed) | All five images show a converted 20 ft container, not the 40 × 14 ft unit. | Wide 40 ft load: delivery charge unconfirmed. |
| Container Office, 25 × 14 ft | POC-CO-GEN | ₹14,16,000 (confirmed) | The images do not show the 25 × 14 ft MS steel unit sold. The hold note in `merchantFeedPolicy.ts` is out of date (it says container-office-1…5 are not wired in, but they are now the gallery) and is refreshed when the owner's images arrive. | Wide load: delivery charge unconfirmed. |
| Container Office 10 × 10 ft | POC-CO-10X10 | ₹1,62,840 (SAMAN rule, owner instruction 2026-12-18) | No image of this size. The size page uses the family gallery. | Standard load. The price is entered only in the approved configuration PR. |
| Container Office 20 × 8 ft | POC-CO-20X8 | ₹2,48,980 (SAMAN rule) | No image of this size. | Standard load. |
| Container Office 30 × 10 ft | POC-CO-30X10 | ₹4,07,100 (SAMAN rule) | No image of this size. | Long load. |
| Container Office 40 × 10 ft | POC-CO-40X10 | ₹5,38,080 (SAMAN rule) | No image of this size. | Long load. |
| Used 20 ft Shipping Container (As-Is) | POC-SC-KRMG | ₹59,000 | A used unit must show **the actual unit sold**. Its only images are design views. | Needs a photograph of that unit, with its container number matched to the stock record. |
| Used/refurbished 20 ft containers on city pages | POC-SC-KRSH, POC-SC-SIPCOT, POC-SC-CHN, POC-SC-NRSP | ₹1,77,000; ₹1,77,000; ₹1,49,000; ₹1,48,000 | No photograph of an actual unit. | Each is a city landing page, not one stocked unit. To be fed, each must be a distinct, photographed unit and must not duplicate POC-CC-FS or POC-CSC-PINK (both live). Two are named "Refurbished" but carry condition `used`; that is decided before feeding. |

## 8. Never fed

| Product | SKU | Reason |
|---|---|---|
| Steel Portable Cabin | POC-PC-STEEL | Same cabin as MS Portable Cabins (owner, 2026-12-18). The URL 301-redirects to `/products/ms-portable-cabin`, and the record is kept for old carts. |
| Construction Site Portable Office | POC-SOC-CSPO | Same build as POC-SOC-20ST (owner, 2026-12-08). One offer only. |
| Shipping Container Rental | POC-SC-RENT | Monthly rent. Google Shopping accepts outright sales only. |
| Cargo Storage Containers / Cargo Containers guides | POC-CSC-GUIDE, POC-CC-GUIDE | Guide pages, not one product. |
| Used container, Peenya page | POC-SC-PNYA | Location page that sells the POC-CC-FS offer, which is already live. |
| Individual House Construction | POC-CIB-RCC | A construction service, not a product. |

## 9. Live feed items (29): kept as they are

These stay exactly as they are (titles, prices, images and shipping). One owner instruction does
affect them: item 3 says to use the four zones only "where the rates cover actual delivery costs".
These live items are long, wide or multi-load builds that use the same flat per-order zone charge:

POC-PC-40BH (40 ft), POC-CO-40MD (40 ft), POC-CSO-4010 (40 ft), POC-PC-PPCB (two 20 × 10 ft modules),
POC-PH-2BHK (module count not stated), POC-PH-3LUX (G+1, 60 × 25 ft), POC-LC-PREFAB (80 × 24 ft G+2),
POC-MO-CNTR (40 × 65 ft) and POC-PMO-165 (165 × 58 ft). The live POC-MO-CNTR (₹84,00,000) and
POC-PMO-165 (₹1,16,00,000) charge at most ₹45,000 delivery.

The [freight worksheet](freight-worksheet-2026-12-18.md) covers them too. Changing their shipping
changes a live Merchant product and the protected checkout, so it needs a separate, explicit approval.
Nothing is changed here.

## 10. Pages still on branches (not on the website yet)

These follow the same rules once their own PRs merge. All are display-only (enquiry) today.

| Page | Branch / PR | Approved price (incl. GST) | Delivery class |
|---|---|---|---|
| Site Induction & Training Cabin, 30 × 12 ft | content/site-induction-training-cabin (no PR) | ₹5,77,020 | Wide |
| Portable Studio House, 30 × 12 ft | content/portable-studio-home (no PR) | ₹6,31,300 | Wide |
| Portable 1BHK House, 40 × 12 ft | content/portable-1bhk-home (no PR) | ₹8,36,620 | Wide + long |
| Prefab Farm Stay Cottage, 20 × 12 ft | PR #495 | ₹4,23,620 per unit | Wide |
| Resort Reception Cabin, 20 × 10 ft | not pushed yet | ₹3,52,820 | Standard |
| Prefab Laundry Room Cabin, 20 × 10 ft | not pushed yet | ₹3,76,420 | Standard |

## 11. The final configuration to approve

When the owner has supplied section 12, one configuration PR per group is opened as a draft. Each one
changes protected commerce files, so each needs **the protected approval phrase and the owner's
approval of that PR number**:

| Group | Products | Files (protected marked P) |
|---|---|---|
| A. Standard 20 ft builds | POC-TCIC-2008 and POC-DRDC-2010 first. Then, as their other blockers clear: SSC 20 × 10 ft, WDH 20 × 10 ft, CO 10 × 10 ft and CO 20 × 8 ft (after their images), plus Reception and Laundry once merged | `productCommerce.ts` (P: kind, priceConfirmed, deliveryDays), `productFamilies.ts` (P: size listings), `merchantFeedPolicy.ts` (P), page copy for the delivery wording, tests |
| B. Per-product freight | every Long, Wide and Multi-load product, and the live ones in section 9 if the owner chooses | `shippingZones.ts` + `src/lib/pricing/orderTotals.ts` + Cart/Checkout + feed `<g:shipping>` (all P) |
| C. Image releases | PORTA, VIP-40, CO-GEN, CO sizes, KRMG | gallery files, `merchantFeedPolicy.ts` (P) |
| D. MSCO and Security Cabin | after the size and package are confirmed | `products.ts`, `productCommerce.ts` (P), `merchantFeedPolicy.ts` (P) |

Every configuration PR is tested in a fresh anonymous browser at 320 px and 1440 px before it is
offered for merge: page price, Add to Cart, cart, guest-cart reload, checkout hydration, PIN code,
delivery charge, totals, Pay enabled (never clicked), JSON-LD, feed item, no horizontal overflow, and
quote-only products still not purchasable.

## 12. Decisions and material needed from the owner

1. **Standard delivery:** does ₹0 / ₹18,000 / ₹28,000 / ₹45,000 per order cover one 20 ft load,
   up to 10 ft wide, to the farthest PIN code in each zone? (Rate card row 1.)
2. **Transporter rate card** for long, wide and multi-load deliveries, plus crane charges
   ([CSV](freight-rate-card-2026-12-18.csv)).
3. **Two or more units in one order:** one delivery charge per order (as today) or one per unit or per load?
4. **Dispatch time** for Tool Crib, Driver Rest, Toilet Block, Compact Workforce Site, G+2 Labour
   Colony and Courtyard House (each now says "confirmed in your written quotation").
5. **MS Container Office Cabin:** the measured size and fittings of the build sold.
6. **Security Cabin:** size, fittings and the cost sheet (send the costs privately, not in this repo).
7. **Images:** Porta 40 × 12, VIP 40 × 14, Container Office 25 × 14 and 10 × 10 / 20 × 8 / 30 × 10 / 40 × 10,
   a photograph of the actual used KRMG container, and of any used city-page unit to be listed.
8. **Workmen Accommodation 40 × 24 ft:** a price, if it should be sold online.
9. **Container Cafe & Restaurant:** one format and size, if it should be sold online.
10. **Approval** of the final configuration, given as the protected approval phrase and the PR number.
