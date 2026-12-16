# Claims #107: owner decisions of 15 December 2026, and what this release changes

This records the owner's answers to the open questions in `issue-107-claims-approval.md`, and exactly what the branch `claims/issue-107-owner-decisions` changes to apply them. Nothing here is live until the owner approves the pull request by number.

## 1. Dispatch window: confirmed as 7–10 working days

- **#107 decision Q6 (this release):** "The approved dispatch window is 7–10 working days, Monday to Saturday. Replace the previous 7–15 working-day dispatch wording with 'Dispatched within 7–10 working days.'"
- **The claims-copy brief of the same day** (branch `claims/steel-grade-bocw-nbc-copy`), item 4, had said: "Keep '7–15 working days' and the existing Monday–Saturday schedule."
- **Owner's answer, 15 December 2026:** 7–10 working days stands. The claims-copy branch changes no dispatch wording, so it is not affected.

## 2. The decisions

| # | Decision (owner, 2026-12-15) | Applied as |
|---|---|---|
| Q4 | Replace the unverified "from ₹1.5 lakh" fallback on the Porta Cabin page with "Request a Quote." Preserve confirmed fixed prices. | The fallback sentence now reads "Request a Quote." The page sells POC-PC-PORTA at its fixed ₹16,52,000, so the fallback is not shown today; the fixed price is unchanged. |
| Q6 | Dispatch 7–10 working days, Monday to Saturday. Keep transit and installation separate. Check product pages, site configuration, structured data and Merchant handling. Document feed or handling changes. | Section 3. |
| Q7 | List the four products and the exact specifications that need confirmation. Keep confirmed specifications; omit unsupported values from the proposed copy. | Section 4. |
| Q8 | Use December 2023 where the copy refers to the business's establishment. Remove unsupported years-in-business and project-count claims. | "With over a decade of experience" (blog) → "Established in December 2023". Jigani page "years of expertise in manufacturing …" → "manufacturing … since December 2023". Home page "hundreds of businesses across India trust us" → "businesses across India choose us". |
| Q10 | Remove "ISO-grade" from the remaining line. Keep "Corten steel" only where the material is documented. Review the shared steel-grade row and the two Cargo Container pages. | "ISO-grade corten steel structure" → "Corten steel structure" (Cargo Containers). The two cargo guide pages' material rows drop "ASTM A588", "IS 2062" and "AISI 304/316L". The Cargo Containers page's FRAME / MATERIAL chip "Corten (ASTM A588) / MS (IS 2062)" → "Corten Steel / Mild Steel". An image alt drops "ISO certified". Cabin Portable's frame row drops "CORTEN Steel": its record names no frame material, so Corten was undocumented. The shared Steel Grade row is changed by the claims-copy PR, not repeated here. |
| Q11 | Both rental descriptions: outbound and return freight chargeable separately; loading and unloading at the customer's site are the customer's responsibility; factory handling is ours; installation scope confirmed in the quotation. | Both lines (refurbished industrial container, used wind-and-water-tight container) now say exactly that. The second line also said "insurance … included"; that is dropped with the rest of the old sentence. |
| Q12 | Remove the percentage savings claims against RCC. Keep factual comparisons supported by the specifications. | 17 claims removed: 15 in product data and 2 in product structured-data descriptions. Where a line also stated a fact, the fact stays ("Recyclable steel and relocatable modular structures"; "Reusable across projects — relocate the hutments to your next site"). The Merchant feed already dropped every sentence containing "%", so the feed text does not change. |

## 3. Dispatch, Merchant Center and checkout (Q6)

One setting, `DISPATCH_WORKING_DAYS` in `src/data/shippingZones.ts`, goes from `{ min: 7, max: 15 }` to `{ min: 7, max: 10 }`. Everything that reads it follows:

| Where | Before | After |
|---|---|---|
| Merchant feed, every item and every region | `<g:min_handling_time>7` · `<g:max_handling_time>15` | `7` · `10` |
| Merchant feed handling days | `Monday-Saturday` | unchanged |
| Merchant feed transit times by zone | 1–2 · 2–4 · 3–5 · 5–10 days | unchanged |
| Product JSON-LD `handlingTime` (every product page) | 7–15 days | 7–10 days |
| Product pages: Dispatch chip | "Within 7–15 working days" | "Within 7–10 working days" |
| Product pages: Delivery chip and door-to-door rows | 8–25 working days | 8–20 working days |
| Checkout "Estimated delivery" | zone 1 8–17 · zone 2 9–19 · zone 3 10–20 · zone 4 12–25 | 8–12 · 9–14 · 10–15 · 12–20 |
| Shipping policy | "7 – 15 working days after order confirmation and payment" | "7 – 10 working days (Monday to Saturday) after …" |

**Feed text changes** (the 29 items, their prices, availability, titles and images are unchanged):
- POC-SOC-SPOC description and Delivery row: "Dispatched within 7–15 working days" → "7–10".
- The door-to-door detail row: "8–25 working days — 7–15 working days dispatch …" → "8–20 … 7–10 …".
- POC-PC-CABPORT frame row and highlight: "Mild Steel / Galvanized Iron / CORTEN Steel" → "Mild Steel / Galvanized Iron" (Q10).

**Not changed:** prices, GST, freight rates, installation, cart, Razorpay amounts, purchasability and feed eligibility. `Checkout.tsx` is not edited; only the delivery estimate it prints moves.

**Merchant Center, manual step for the owner after the release is live:** if a handling time is also set in Merchant Center under Shipping and returns, set it to 7–10 business days, Monday to Saturday, so it matches the feed.

**Text typed by hand:** 109 lines repeated "7–15 working days" instead of reading the setting. They are on product pages, product data and spec rows, the 100 promotion pages (including four titles, "| 7-10 Day Dispatch"), 22 lines on 16 city pages, the FAQ, the custom-product policy, a blog post and `llms.txt`. All now say 7–10. A new test, `src/data/dispatchWindowCopy.test.ts`, fails if any hand-typed "7–N working days" ever differs from the setting again.

## 4. Specifications awaiting the owner's confirmation (Q7)

All four products are in the Merchant feed. Their feed rows are unchanged by this release.

### 4.1 Prefabricated Portable Cabin: POC-PC-PREFAB, ₹3,24,500, `/products/prefabricated-portable-cabin`

The feed and the page describe two different builds. Nothing is changed until you say which one ₹3,24,500 buys.

| Part | Feed, spec rows and record | Page (your supplied copy) |
|---|---|---|
| Frame | "Hot-dip galvanized MS steel framework"; feature "Hot-dip galvanized steel for superior corrosion resistance" | "welded from MS C-channel (75 × 40 mm) or RHS (50 × 50 × 3 mm)"; "Galvanised C and Z purlins" |
| Walls | "PUF insulated sandwich panels"; "PUF core with vapor barrier protection" | "1.5–2 mm MS sheet — or GI / PPGI … 30–50 mm glass wool or rock wool"; PUF panel walls listed as an upgrade |
| Floor | "Marine plywood with vinyl/laminate finish" | "18 mm cement board … 2 mm vinyl" |
| Acoustics | "Up to 40dB noise reduction" | no figure |

Once you choose, the losing values are removed. If they are the feed's, that change needs your Merchant approval.

### 4.2 MS Portable Cabin: POC-PC-MSPC, ₹5,19,200, `/products/ms-portable-cabin`

- **Kept** (feed and most of the page): MS C-channel 75 × 40 mm or RHS 50 × 50 × 3 mm frame; 1.5–2 mm MS sheet with 30–50 mm insulation; 18 mm cement board with 2 mm vinyl.
- **Removed:** "1–2 mm MS sheets", "+ 50 mm PUF/glass wool insulation", roof "50 mm insulation", "25–50 mm glass wool or rock wool".
- **To confirm:** the insulation material (the page says glass wool or rock wool) and the roof insulation thickness.

### 4.3 Standard Site Office Container: POC-SOC-20ST, ₹4,01,200, `/products/standard-site-office-container`

- **Kept:** Corten steel container with 50 mm rockwool (confirmed by the owner on 2026-12-08).
- **Removed** from the shared site-office guide, which also appears on `/products/container-site-office`: the "40-50mm" PUF thickness (two lines) and "We install 40-50mm PUF insulation on walls and roof".
- **To confirm:**
  - Is PUF offered on the site-office range? The guide still lists "PUF, or rockwool" as options.
  - The guide's "Corten steel shell" line also shows on Container Site Office (POC-CSO-4010), whose record says an MS (mild steel) container.

### 4.4 Labour Hutments & Staff Accommodation: POC-LH-STAFF, ₹2,95,000, `/products/prefabricated-labour-hutments-staff-accommodation`

- **Kept:** modular steel frame, 3–5 mm sections; 40–60 mm PUF/EPS panels with 0.4–0.5 mm PPGI skins.
- **Changed:**
  - The feature card "40–50mm PUF/EPS" now reads "40–60mm".
  - "(BS 476 Class 1)" is removed twice.
  - "Zone V earthquake compliant" is removed.
- **To confirm:**
  - The panel core density (32–40 kg/m³) and conductivity (0.022–0.028 W/mK).
  - The "40–80 mm based on climate" option.
  - Any fire test report (BS 476) or seismic design behind the removed claims.
- **Removed by the claims-copy PR:** the FAQ sentence "designed for Zone V earthquake compliance" sits inside that PR's FAQ change, which now ends the answer at "heavy-duty steel framing". It is not edited here.

### 4.5 The owner's answers, 16 December 2026, and what changed (branch `claims/issue-107-q7-specs`)

The search of the laptop's quotations, drawings, BOMs and supplier data sheets found nothing that settled any of the four products, so the owner answered directly.

| Product | Owner's answer | Change |
|---|---|---|
| Prefabricated Portable Cabin (POC-PC-PREFAB) | "Page build": ₹3,24,500 buys the build the page describes. The answer also approves the feed text change. | The record's spec rows and features now state the page's build. Frame: welded MS, C-channel 75 × 40 mm or RHS 50 × 50 × 3 mm, galvanised C and Z roof purlins. Walls: 1.5–2 mm MS sheet (or GI / PPGI) with an inner lining, PUF walls as an upgrade. Insulation: 30–50 mm glass wool or rock wool in the walls and roof. Floor: 18 mm cement board with 2 mm vinyl. Removed: "hot-dip galvanized" (row and feature), "PUF sandwich panels", "PUF core with vapor barrier", "marine plywood", the "up to 40dB" row and "double-wall … vapor barrier". The feature "epoxy zinc phosphate primer and PU topcoat" restates the page. The spec rows reach the Merchant feed as product details and highlights; this page's Product JSON-LD carries no spec rows or features. Title, price, image and availability are unchanged. |
| MS Portable Cabin (POC-PC-MSPC) | Glass wool or rock wool is correct, and the roof uses the same 30–50 mm. | The page's build list and specification table now name "30–50 mm glass wool or rock wool" for the walls and the roof, as the page's FAQ already did. The record and feed rows are unchanged. |
| Site-office range | PUF is offered; Container Site Office (POC-CSO-4010) is MS. | The shared site-office guide keeps "PUF, or rockwool". Its shell line now follows each product's recorded material: "Corten steel shell" on the Standard Site Office Container (POC-SOC-20ST) and "MS (mild steel) container shell" on Container Site Office. The guide used to say Corten on both. |
| Labour Hutments & Staff Accommodation (POC-LH-STAFF) | "Check it from saman website." | SAMAN's PUF panel page (samanportable.com/product/puf-panel, read 16 Dec 2026) publishes "PUF (PUR), 40 ± 2 kg/m³ density" and "0.022–0.024 W/m·K", with thicknesses of 30–200 mm. Its labour hutment page offers 30–40 mm PUF walls, 40–60 mm on request, and 80 mm in its calculator. Changes: density 32–40 kg/m³ becomes 40 ± 2 kg/m³, and 0.022–0.028 W/mK becomes 0.022–0.024 W/m·K, both labelled as the PUF core. The 40–80 mm option is kept, because SAMAN's range supports 80 mm as a standard size. These are SAMAN's published values adopted on the owner's instruction, not a test certificate for our panels. The fire and seismic claims stay removed. |

**Also under Q10:** two product meta descriptions said "ISO-certified" without a record: Cargo Storage Containers and Cargo Container for Sale Bangalore. Both now just say "steel units" or "new & used units".

**Kept from coming back:** `src/data/claimDecisions.test.ts` reads the copy of every source file (strings and JSX text, not comments) and fails if a claim the owner ruled out returns:
- a 10-year warranty;
- "ISO-grade";
- ISO certification;
- decade, years-of-experience or project-count claims;
- "from ₹1.5 lakh";
- percentage savings against RCC;
- "local teams in".

It also pins the four Q7 answers. The dispatch window has its own test (`dispatchWindowCopy.test.ts`).

## 5. Related claims this release does not change

- **Steel Grade row** ("MS CR Sheet / CRCA Sheet — IS 513 & IS 2062 · Corten") on about 44 product pages: replaced by the claims-copy PR. That PR's Material row reads each product's recorded material. The Cargo Containers guide, whose material here becomes "Corten Steel / Mild Steel", then shows the row; the two PRs pass their tests in either merge order.
- **Cargo Storage Containers guide:**
  - The general steel-types section gives "ASTM A588/A606, 355 MPa", "Mild Steel (IS 2062 Grade B)" and "Stainless Steel (AISI 304/316L)".
  - "welding reinforcements per IS 800".
  - "NBC fire safety compliance" (twice).
- **Container-office city pages** (for example Sarjapur, Tumkur): "Structural steel grade — IS 2062 or specified equivalent".
- **Narsapura shipping-container page:** "fire-resistant panels conforming to BS 476 Class 1".
- **Percentages that are not savings against RCC:** "90–95% material recovery", "90% recyclable steel content", "80% material value retained", "40% more visual attention", "100% project-based customization".
- **Rental wording outside the two descriptions:** the menu's "Monthly rental with delivery and installation" and the rental page's "with site delivery, pickup, and extension support". The Rental page already says delivery charges are not in the rental rate.

## 6. Release notes

- **City sitemap dates:** 16 city pages change, so their `<lastmod>` is withheld until `npm run seo:lastmod` is rerun after this merges. The owner's order is #105 (Athipattu image), then the sitemap-date refresh. If this PR merges later, one more rerun dates these 16 pages.
- **Checks on this branch:**
  - Unit tests, type and lint ratchets, and a production build.
  - A page-by-page comparison with main: same 325 sitemap URLs. Every text difference is listed in section 7.
  - A feed comparison: 29 items; only the changes in section 3.
  - The guest purchase flow, stopping at an enabled Pay button, at 320 and 1440 px:
    - MS Portable Cabin passes every check.
    - Labour Hutments & Staff Accommodation passes every purchase step. Its visible-text check still finds the BOCW and NBC lines that are on main today; the claims-copy PR removes them.

## 7. Every copy change

Generated from the diff against main `077a5bb5`: `[-removed-]` and `{+added+}`. Line numbers are those on this branch.

| Where | Change ([-removed-] {+added+}) |
|---|---|
| `public/llms.txt:3` | …labour accommodations. Standard units dispatch in [-7-15-]{+7-10+} working days, with delivery across Indi… |
| `components/home/WhyChooseUs.tsx:50` | …ployment to eco-friendly construction — here's why[-hundreds of-] businesses across India [-trust-]{+choose+} us [-with-]{+for+} their space needs. |
| `components/products/CabinPortableContent.tsx:215` | …dard 20 ft cabin bought online: dispatched within [-7–15-]{+7–10+} working days of order confirmation</li> |
| `components/products/CabinPortableContent.tsx:432` | <li>• Dispatch: within [-7–15-]{+7–10+} working days of order confirmation</li> |
| `components/products/CabinPortableContent.tsx:631` | …tandard units bought online are dispatched within [-7–15-]{+7–10+} working days, so early confirmation hel… |
| `components/products/CargoShippingContainerContent.tsx:39` | …dard products bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Com… |
| `components/products/CargoStorageContainersContent.tsx:289` | [-alt="ISO certified cargo-]{+alt="Cargo+} storage container ready for conversion… |
| `components/products/CargoStorageContainersPinkContent.tsx:72` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation. Rep… |
| `components/products/CargoStorageContainersPinkContent.tsx:420` | …<li>• Bought online: dispatched in [-7–15-]{+7–10+} working days</li> |
| `components/products/ConstructionSitePortableOfficeContent.tsx:255` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days", |
| `components/products/ConstructionSitePortableOfficeContent.tsx:356` | …tandard units bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; pla… |
| `components/products/ContainerOfficeContent.tsx:750` | …dard products bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; cus… |
| `components/products/ContainerOfficeGenericContent.tsx:95` | …dard products bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, wit… |
| `components/products/ContainerOfficeGenericContent.tsx:543` | …andard 20 ft cabin", timeline: "Dispatched within [-7–15-]{+7–10+} working days (bought online)" }, |
| `components/products/LabourHutmentsStaffAccommodationContent.tsx:132` | …eavy-duty modular steel framing (3–5mm sections). [-40–50mm-]{+40–60mm+} PUF/EPS insulated panels providing ther… |
| `components/products/LabourHutmentsStaffAccommodationContent.tsx:142` | desc: "Fire-retardant panel [-options (BS 476 Class 1).-]{+options.+} Concealed FRLS wiring in PVC conduits.… |
| `components/products/LabourHutmentsStaffAccommodationContent.tsx:214` | …Name="h-4 w-4 text-accent shrink-0 mt-0.5" />Fire [-extinguishers,-]{+extinguishers and+} smoke [-detectors, Zone V earthquake compliant</li>-]{+detectors</li>+} |
| `components/products/MSContainerOfficeCabinContent.tsx:133` | …tandard sizes bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `components/products/MSContainerOfficeCabinContent.tsx:353` | …? "Standard sizes bought online dispatched within [-7–15-]{+7–10+} working days" |
| `components/products/MSPortableCabinContent.tsx:84` | "Wall panels: [-1–2-]{+1.5–2+} mm MS sheets externally with 30–50 mm i… |
| `components/products/MSPortableCabinContent.tsx:143` | ["Wall panels", "MS sheet (1.5–2 mm) + [-50-]{+30–50+} mm[-PUF/glass wool-] insulation"], |
| `components/products/MSPortableCabinContent.tsx:144` | ["Roof type", "Sloping MS roof with[-50 mm-] insulation and EPDM waterproofing"], |
| `components/products/MSPortableCabinContent.tsx:334` | "Thermal insulation: [-25–50-]{+30–50+} mm glass wool or rock wool", |
| `components/products/MarketingOfficeContent.tsx:30` | …"A stock unit bought online is dispatched within [-7–15-]{+7–10+} working days. A branded sales gallery b… |
| `components/products/MarketingOfficeContent.tsx:139` | …. Stock units bought online are dispatched within [-7–15-]{+7–10+} working days; |
| `components/products/MetalPortableCabinContent.tsx:467` | Delivery is 8 to [-25-]{+20+} working days, pan-India, from our Tamil… |
| `components/products/OfficePortableCabinContent.tsx:144` | …ndard designs bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; on-… |
| `components/products/OfficePortableCabinContent.tsx:212` | …onfigurations bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation", |
| `components/products/PortaCabinContent.tsx:248` | …er sizes' prices — dropped on a purchasable page. {+Owner,+} |
| `components/products/PortaCabinContent.tsx:249` | {+              // 2026-12-15 (#107 Q4): the unverified "2025 pricing from ₹1.5 lakh … ₹8 lakh+" fallback+} |
| `components/products/PortaCabinContent.tsx:250` | {+              // is now "Request a Quote."; the confirmed fixed price (offer branch) is unchanged.+} |
| `components/products/PortaCabinContent.tsx:253` | …s, electrical fittings, insulation, and flooring. [-2025 pricing from ₹1.5 lakh for basic 10×8 ft to ₹8 lakh+ for fully furnished 40×10 ft offices.",-]{+Request a Quote.",+} |
| `components/products/PortableCabinContent.tsx:143` | …t office cabin bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, the… |
| `components/products/PortableCabinsCategoryContent.tsx:14` | * [-7–15-]{+7–10+} working days dispatch plus zone transit… |
| `components/products/PrefabBuildingCategoryContent.tsx:13` | * company.ts), and [-7–15-]{+7–10+} working days dispatch + 1–5 days transi… |
| `components/products/PrefabBuildingCategoryContent.tsx:71` | …ry while your site is being prepared. Dispatch is [-7–15-]{+7–10+} working days from order confirmation, w… |
| `components/products/PrefabBuildingCategoryContent.tsx:220` | …in parallel rather than end to end. Dispatch is [-7–15-]{+7–10+} working days from order confirmation |
| `components/products/PrefabMarketingOfficeContent.tsx:39` | …diness. Units bought online are dispatched within [-7–15-]{+7–10+} working days; other specifications foll… |
| `components/products/PrefabPortaCabinContent.tsx:23` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Cus… |
| `components/products/PrefabricatedPortableCabinContent.tsx:245` | confirmed [-7–15-]{+7–10+} working-day dispatch window, which is s… |
| `components/products/SecurityCabinContent.tsx:51` | a: "Standard sizes [-ship-]{+are dispatched+} within [-7–15-]{+7–10+} working days. Fully customised designs… |
| `components/products/SecurityCabinContent.tsx:468` | …-foreground">Standard sizes are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Ful… |
| `components/products/ShippingContainerChennaiContent.tsx:27` | …ines", description: "Bought online: dispatched in [-7–15-]{+7–10+} working days; fitted offices and homes… |
| `components/products/ShippingContainerChennaiContent.tsx:81` | …dard container bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `components/products/ShippingContainerChennaiContent.tsx:363` | …"Standard container bought online: dispatched in [-7–15-]{+7–10+} working days", |
| `components/products/ShippingContainerContent.tsx:404` | …tandard products bought online: dispatched within [-7–15-]{+7–10+} working days of order confirmation</li> |
| `components/products/ShippingContainerKrishnagiriContent.tsx:27` | …ndow", description: "Bought online: dispatched in [-7–15-]{+7–10+} working days; custom builds follow your… |
| `components/products/ShippingContainerKrishnagiriContent.tsx:66` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `components/products/ShippingContainerNarsapuraContent.tsx:34` | { icon: Truck, title: [-"7–15-]{+"7–10+} Working-Day Dispatch", desc: "Bought on… |
| `components/products/ShippingContainerNarsapuraContent.tsx:76` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation from… |
| `components/products/ShippingContainerPeenyaContent.tsx:87` | …`The container bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation from… |
| `components/products/ShippingContainerPeenyaContent.tsx:364` | …<li>Units bought online dispatched within [-7–15-]{+7–10+} working days; custom builds per written… |
| `components/products/ShippingContainerSIPCOTContent.tsx:25` | { icon: Clock, title: [-"7–15-]{+"7–10+} Working-Day Dispatch", description: "Bo… |
| `components/products/ShippingContainerSIPCOTContent.tsx:65` | …tandard units bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `components/products/ShippingContainerSIPCOTContent.tsx:185` | …"Units bought online dispatched within [-7–15-]{+7–10+} working days to Sriperumbudur, Gummidip… |
| `components/products/SiteOfficeContainerContent.tsx:70` | …itle: "Dispatch Window", desc: "Dispatched within [-7–15-]{+7–10+} working days of order confirmation" }, |
| `components/products/SiteOfficeContainerContent.tsx:106` | …t-sm text-accent font-semibold">Dispatched within [-7–15-]{+7–10+} working days</td> |
| `components/products/SiteOfficeContainerContent.tsx:152` | "Insulation options: [-PUF (40-50mm)-]{+PUF,+} or rockwool for fire resistance", |
| `components/products/SiteOfficeContainerContent.tsx:256` | "Wall and roof insulation:[-40-50mm-] PUF or rockwool panels for noise and he… |
| `components/products/SiteOfficeContainerContent.tsx:550` | …tandard units bought online are dispatched within [-7–15-]{+7–10+} working days; custom fit-outs follow yo… |
| `components/products/SiteOfficeContainerContent.tsx:784` | a: [-"We install 40-50mm PUF insulation on walls-]{+"Walls+} and [-roof,-]{+roof are insulated,+} reducing heat transfer significantly. C… |
| `components/products/SteelPortableCabinContent.tsx:468` | …r across India. Dispatch from the factory is 7 to [-15-]{+10+} working days depending on |
| `components/products/SteelPortableCabinContent.tsx:469` | …size and customisation; door to door, allow 8 to [-25-]{+20+} working days once transit to your |
| `components/products/SteelPortableOfficeContainerContent.tsx:26` | …: Truck, title: "Speed", desc: "Dispatched within [-7–15-]{+7–10+} working days; on-site placement depends… |
| `components/products/SteelPortableOfficeContainerContent.tsx:34` | …very and installation take?", a: "Standard cabins [-ship-]{+are dispatched+} within [-7–15-]{+7–10+} working days after order confirmation.… |
| `components/products/VipContainerOfficeContent.tsx:72` | …dard products bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; del… |
| `components/promotions/ShippingContainerBangaloreContent.tsx:117` | ["Time to ready", [-"7–15-]{+"7–10+} working days + transit", "2–3 months"], |
| `components/promotions/ShippingContainerBangaloreContent.tsx:151` | …tandard units bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; cus… |
| `components/promotions/ShippingContainerBangaloreContent.tsx:327` | …tandard units bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; del… |
| `data/cityPages.ts:633` | { title: "Experience", text: [-"years of expertise in manufacturing-]{+"manufacturing+} portable cabins, container offices, security cabins, bunk houses, and portable [-toilets."-]{+toilets since December 2023."+} }, |
| `data/cityPages.ts:650` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:2616` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:3338` | …rtable cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; spe… |
| `data/cityPages.ts:3356` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Cus… |
| `data/cityPages.ts:5250` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:5905` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, whi… |
| `data/cityPages.ts:6693` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Cus… |
| `data/cityPages.ts:6785` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:6987` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:7204` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:7432` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:7681` | …standard unit bought online is dispatched within [-7–15-]{+7–10+} working days of order confirmation, and… |
| `data/cityPages.ts:8271` | …onfigurations bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Cus… |
| `data/cityPages.ts:9284` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; lar… |
| `data/cityPages.ts:9297` | …office cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Cus… |
| `data/cityPages.ts:10871` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; lar… |
| `data/cityPages.ts:10889` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. For… |
| `data/cityPages.ts:17352` | …office cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation; lar… |
| `data/cityPages.ts:17398` | …office cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Tra… |
| `data/cityPages.ts:32619` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation. Lar… |
| `data/cityPages.ts:70256` | text: "dispatched within [-7–15-]{+7–10+} working days of order confirmation and… |
| `data/cityPages.ts:70305` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days of order confirmation and… |
| `data/faqs.ts:78` | …products bought online are dispatched within 7 to [-15-]{+10+} working days of order confirmation. Cus… |
| `data/productBuyingFacts.ts:31` | /** [-"7–15-]{+"7–10+} working days" — dispatch after an onlin… |
| `data/productCommerce.ts:746` | …size: "20ft / 40ft / 40ft HC", material: "Corten [-(ASTM A588)-]{+Steel+} / [-MS (IS 2062)",-]{+Mild Steel",+} bestFor: "Freight & Storage", |
| `data/productFamilies.ts:383` | …ot sold online, so the online door-to-door window [-(8–25-]{+(8–20+} working days) does not apply (owner, 20… |
| `data/productSEO.ts:3` | …o-door window (dispatch + zone transit), the same [-8–25-]{+8–20+} the Delivery chip shows. Was a hand-typ… |
| `data/productSEO.ts:89` | …ndia — 20ft & 40ft units. Insulated, relocatable, [-7–15-]{+7–10+} working-day dispatch. PAN-India shippin… |
| `data/productSEO.ts:95` | …PUF insulated panels & quick on-site installation.[-30–40% cheaper than traditional construction.-] Call or WhatsApp us!", |
| `data/productSEO.ts:219` | …ial projects. Move-in ready with insulated panels.[-20–35% lifecycle savings.-] Call us!", |
| `data/productSEO.ts:266` | …or conversion — storage, offices, homes & cafés. [-7–15-]{+7–10+} working-day dispatch. Request a free qu… |
| `data/productSEO.ts:271` | …orage, offices & labour colonies for KIADB plots. [-7–15-]{+7–10+} working-day dispatch.", |
| `data/products.ts:300` | …ished — units bought online are dispatched within [-7–15-]{+7–10+} working days; custom builds follow your… |
| `data/products.ts:625` | [-      "30–40% cheaper than traditional construction",-] |
| `data/products.ts:627` | [-      "70–80% less construction waste",-] |
| `data/products.ts:671` | "Dispatched within [-7–15-]{+7–10+} working days of order confirmation",[-"20–30% more economical than traditional construction",-] |
| `data/products.ts:836` | …purpose: the template renders a "Dispatch: Within [-7–15-]{+7–10+} working |
| `data/products.ts:837` | …G_DAYS, and JSON-LD handlingTime carries the same [-7–15.-]{+7–10.+} An |
| `data/products.ts:1130` | [-      "Up to 60% cheaper than traditional construction",-] |
| `data/products.ts:1214` | [-      "40–60% lower project cost than conventional site-built office space",-] |
| `data/products.ts:1251` | [-      "20–30% cheaper than traditional RCC/brick construction with 80% material recovery on relocation",-] |
| `data/products.ts:1253` | "Fire-retardant [-panels (BS 476 Class 1)-]{+panel options+} with concealed FRLS wiring", |
| `data/products.ts:1345` | [-"20–35% lifecycle savings through reusability-]{+"Reusable+} across [-3–10 projects",-]{+projects — relocate the hutments to your next site",+} |
| `data/products.ts:1363` | …iner conversions. MS, GI, FRP, and sandwich panel [-construction. 40-60% cheaper than RCC construction, delivered across India.",-]{+construction.",+} |
| `data/products.ts:1368` | …"Frame Material", value: "Mild Steel / Galvanized [-Iron / CORTEN Steel"-]{+Iron"+} }, |
| `data/products.ts:1377` | [-      "40-60% cheaper than RCC construction",-] |
| `data/products.ts:1420` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days" }, |
| `data/products.ts:1429` | "Pan-India delivery; dispatched within [-7–15-]{+7–10+} working days", |
| `data/products.ts:1486` | …–60 mm), and modular furniture. Dispatched within [-7–15-]{+7–10+} working days; on-site placement depends… |
| `data/products.ts:1497` | …{ label: "Delivery", value: "Dispatched within [-7–15-]{+7–10+} working days; on-site placement depends… |
| `data/products.ts:1506` | [-      "30–50% cost savings over brick-and-mortar site offices",-] |
| `data/products.ts:1528` | …luded, for storage and offices; dispatched within [-7–15-]{+7–10+} working days when bought online.", |
| `data/products.ts:1540` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days (bought online); custom bu… |
| `data/products.ts:1548` | "Dispatched within [-7–15-]{+7–10+} working days when bought online", |
| `data/products.ts:1577` | …ices and modular homes, we deliver cost-effective [-solutions with 20–35% savings over conventional construction.-]{+solutions.+} Our Tamil Nadu factory near Hosur, back… |
| `data/products.ts:1584` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days (bought online); custom bu… |
| `data/products.ts:1597` | "Dispatched within [-7–15-]{+7–10+} working days when bought online", |
| `data/products.ts:1613` | …tukottai, Gummidipoondi, Ranipet, and Hosur, with [-7–15-]{+7–10+} working-day dispatch for units bought o… |
| `data/products.ts:1617` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days (bought online)" }, |
| `data/products.ts:1629` | "Rental [-packages with transport, installation,-]{+packages: outbound+} and [-pick-up included",-]{+return freight are chargeable separately; loading and unloading at your site are your responsibility, factory handling is ours; installation scope is confirmed in your quotation",+} |
| `data/products.ts:1645` | …s, homes, cafés & labour camps, dispatched within [-7–15-]{+7–10+} working days when bought online.", |
| `data/products.ts:1655` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days (bought online); fitted bu… |
| `data/products.ts:1659` | "Dispatched within [-7–15-]{+7–10+} working days when bought online", |
| `data/products.ts:1665` | "Monthly [-rentals with delivery, insurance,-]{+rentals: outbound+} and [-pickup included",-]{+return freight are chargeable separately; loading and unloading at your site are your responsibility, factory handling is ours; installation scope is confirmed in your quotation",+} |
| `data/products.ts:1691` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days from our Tamil Nadu factor… |
| `data/products.ts:1731` | { label: "Dispatch Time", value: [-"7–15-]{+"7–10+} working days from our Tamil Nadu factor… |
| `data/products.ts:1765` | { label: "Steel Type", value: "Corten [-(ASTM A588), Mild Steel (IS 2062), Stainless (AISI 304/316L)"-]{+steel, mild steel or stainless steel"+} }, |
| `data/products.ts:1797` | { label: "Material", value: "Corten [-Steel (ASTM A588), Mild Steel (IS 2062), Stainless Steel (AISI 304/316L)"-]{+steel, mild steel or stainless steel"+} }, |
| `data/products.ts:1806` | [-"ISO-grade corten-]{+"Corten+} steel structure with corrugated wall pa… |
| `data/products.ts:1888` | [-      "50–70% faster deployment and 40–60% cost savings versus traditional masonry construction",-] |
| `data/products.ts:1986` | …s with dormitories, kitchens, toilets, and dining [-halls. 20–40% cheaper than RCC, installed across India.",-]{+halls.",+} |
| `data/products.ts:2003` | [-      { label: "Cost Savings", value: "20–40% lower than conventional RCC construction" },-] |
| `data/products.ts:2009` | [-"20–40% cost savings versus RCC with recyclable-]{+"Recyclable+} steel and relocatable modular structure… |
| `data/products.ts:2275` | // "Dispatch: Within [-7–15-]{+7–10+} working days" chip and the JSON-LD handlingTime carry [-7–15;-]{+7–10;+} |
| `data/seoPromotions.ts:881` | …tandard units bought online are dispatched within [-7-15-]{+7-10+} working days of order confirmation, wit… |
| `data/seoPromotions.ts:897` | …Case()} units bought online are dispatched within [-7-15-]{+7-10+} working days of order confirmation, wit… |
| `data/seoPromotions.ts:936` | " \| [-7-15-]{+7-10+} Day Dispatch", |
| `data/seoPromotions.ts:987` | …${mainKeyword} with fast turnaround. Dispatch in [-7-15-]{+7-10+} working days, MCB-protected wiring & fi… |
| `data/seoPromotions.ts:1019` | `Dispatch in [-7-15-]{+7-10+} working days; transit to ${location} ${… |
| `data/shippingZones.ts:35` | {+* Owner decision, 2026-12-15 (#107 Q6): "Dispatched within 7–10 working days", Monday to+} |
| `data/shippingZones.ts:36` | {+ * Saturday. Was 7–15. The feed's handling time, the Product JSON-LD handlingTime, the product+} |
| `data/shippingZones.ts:37` | {+ * pages' Dispatch and Delivery chips and checkout's estimated delivery all read this value.+} |
| `data/shippingZones.ts:39` | …port const DISPATCH_WORKING_DAYS = { min: 7, max: [-15-]{+10+} } as const; |
| `lib/seo/structured-data.ts:28` | …ntainer offices, site cabins & prefab structures. [-7–15-]{+7–10+} working-day dispatch. Call now!", |
| `views/CustomProductPolicy.tsx:116` | …dard products bought online are dispatched within [-<strong>7–15-]{+<strong>7–10+} working days</strong> of order confirma… |
| `views/ProductDetailServer.tsx:727` | …e real dispatch lead time (DISPATCH_WORKING_DAYS, [-7–15-]{+7–10+} working days), |
| `views/ShippingDelivery.tsx:124` | …S.min} – {DISPATCH_WORKING_DAYS.max} working days {+(Monday to Saturday)+} after order confirmation and payment. L… |
| `views/blog/PortableCabinManufacturersBangalore.tsx:365` | …andard cabins bought online are dispatched within [-7–15-]{+7–10+} working days, then 1–2 working days in… |
| `views/blog/PortableCabinManufacturersBangalore.tsx:472` | …acked by our Bangalore office in Electronic City. [-With over a decade of experience,-]{+Established in December 2023,+} we deliver customized, high-quality por… |
