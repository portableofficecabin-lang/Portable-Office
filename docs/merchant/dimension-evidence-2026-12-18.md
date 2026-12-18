# Dimension evidence for every product not yet in Merchant

Date: 2026-12-18. Status: **CHECK ONLY.** No size, price or page was changed. The owner asked: "Check all
available drawings, quotations, images and specifications before confirming product dimensions."

## 1. What was checked

| Source | What was found |
|---|---|
| Catalogue and page specifications (`src/data/products.ts`, `productCommerce.ts`, `productFamilies.ts`) | The stated size of every product. On the pages added since 2026-12-10, the size comes from the owner's approved page brief. |
| Product images (`public/images/…`, `src/assets/products/…`) | Whether the pictures show the size sold. See the [final report](readiness-final-2026-12-18.md) for image blockers. |
| Company quotations on the office laptop (Quotation Pro PDFs of 19 Oct – 18 Dec 2026, and one itemised Word quotation) | Sizes actually quoted to customers. Figures are kept in a private evidence file outside this repository; here they are cited as E1–E7 by size only. |
| Drawings on the office laptop | Six AutoCAD files (AutoCAD 2018 format, including one named "Porta Cabin System (20' x 40')"). **They could not be read**: no DWG viewer is installed. One PDF floor plan ("Porta Cabin System.pdf") shows 10 workstations and a manager cabin but **no dimensions**. |
| Documents of other firms | An invoice and purchase order of a different company (Porta Cabin Systems, Hoskote) and a customer's concept for a hydrogen-generator enclosure. **Not used**: they are not this company's products. |
| Quotation Pro database (every saved quotation) | **Not searched.** The Supabase connector is not authorised in this session. |

## 2. Product-by-product result

Status key: **Owner-stated** = the size is in the owner's approved page brief and nothing on record
contradicts it. **Corroborated** = a company quotation or a standard container size matches it. **Not
verifiable** = no record supports any one size.

| Product | SKU | Size on the page | Evidence | Status |
|---|---|---|---|---|
| Tool Crib & Issue Counter | POC-TCIC-2008 | 20 × 8 ft (160 sq ft) | "New 20 × 8 ft steel container" shell, the standard 20 ft container footprint; the images show a 20 ft container | **Corroborated** |
| Driver Rest & Dispatch Cabin | POC-DRDC-2010 | 20 × 10 ft (200 sq ft) | Page brief; 20 × 10 × 8 ft 6 in cabins are a regular build in the December quotations (E4, E5) | **Corroborated** (size class) |
| Sleeping Cabin | POC-SSC | 20 × 10 ft; 30 × 10 ft | Page brief; each size has its own images | Owner-stated |
| Dining Hall | POC-WDH | 20 × 10 ft; 40 × 12 ft | Page brief; a 40 × 12 × 8 ft 6 in module was quoted in November (E2) | Owner-stated; 40 × 12 ft size class corroborated |
| Toilet & Shower Block | POC-PTSB-4010 | 40 × 10 ft | Page brief | Owner-stated |
| Workmen Accommodation G+1 | POC-WA-G1 | 40–120 × 24 ft | Page brief | Owner-stated (enquiry-only) |
| Compact Workforce Site | POC-CWS | 60 × 24 ft G+1 + 30 × 10 ft + 24 × 12 ft | Page brief | Owner-stated (enquiry-only) |
| G+2 Labour Colony | POC-LC-120G2 | 120 × 24 ft, G+2 | Page brief | Owner-stated (enquiry-only) |
| Portable Courtyard House | POC-PCH-2x3012 | two 30 × 12 ft modules | Page brief | Owner-stated (enquiry-only) |
| Porta Cabin | POC-PC-PORTA | 40 × 12 × 9 ft | Catalogue. A 40 × 12 ft module was quoted (E2), but at 8 ft 6 in high and in GI, not 9 ft MS. The drawing named "20' x 40'" could not be opened. **The images show a different building** (a glazed studio about 22–26 ft wide). | Size class corroborated; **height and build not corroborated**; images blocked |
| VIP Container Office | POC-VIP-40 | 40 × 14 × 9 ft | Catalogue only; the images show a 20 ft container | Owner-stated; images blocked |
| Container Office 25 × 14 ft | POC-CO-GEN | 25 × 14 ft | Catalogue only | Owner-stated; images blocked |
| Container Office 10 × 10 / 20 × 8 / 30 × 10 / 40 × 10 ft | POC-CO-… | as named | Size pages of the Container Office family; SAMAN-rule prices | Owner-stated; no images of these sizes |
| **MS Container Office Cabin** | POC-CO-MSCO | **none**: "Dimensions confirmed in your quotation" | No quotation, drawing or job card names this product. The 20 × 10 ft cabins in E4 and E5 are quoted as "portable (office) cabin", not as this product, so they cannot set its size. The pictures are reference images. | **Not verifiable.** Nothing changed. |
| **Security Cabin** | POC-SC-SECAB | none: "Confirmed in your written quotation" | Two December quotations: an MS security cabin **4 × 4 × 8 ft 6 in** (E5) and an MS prefabricated security container **6 × 6 × 8 ft** with a listed fit-out (E6) | **Corroborated for two sizes.** The owner chooses which, if any, are sold online. |
| Used 20 ft containers | KRMG, KRSH, SIPCOT, CHN, NRSP | 20 × 8 × 8 ft 6 in | ISO standard 20 ft container | **Corroborated** (standard size). Each still needs a photograph of the actual unit. |
| Container Cafe & Restaurant | POC-CCR-CUSTOM | a range of formats | — | Not a single size |
| Branch pages: Reception, Laundry (20 × 10), Site Induction, Studio (30 × 12), 1BHK (40 × 12), Farm Stay (20 × 12) | per branch | as named | Page briefs; the 20 × 10 ft and 40 × 12 ft size classes are corroborated by E2, E4 and E5 | Owner-stated |

## 3. What would close the gaps

1. **MS Container Office Cabin:** a tape-measured size (L × W × H) of the unit being sold, or its drawing.
   Then run the duplicate check against Container Office 20 × 10 ft (₹2,83,200, live) and MS Portable
   Cabins (live). See the [final report](readiness-final-2026-12-18.md).
2. **Security Cabin:** choose the size(s) to sell. The quotations give 4 × 4 ft and 6 × 6 ft with their
   fit-outs. See the updated [Security Cabin proposal](../pricing/security-cabin-price-proposal-2026-12-18.md).
3. **Porta Cabin 40 × 12 ft:** confirm the height (9 ft on the page; 8 ft 6 in in the November quotation)
   and the steel (MS or GI). Export the "Porta Cabin System (20' x 40')" drawing to PDF if it is this
   cabin.
4. **AutoCAD drawings:** export each drawing to PDF with dimensions (AutoCAD → Plot → PDF) and drop the
   PDFs in Downloads; they can then be matched to products.
5. **Quotation Pro database:** authorise the Supabase connector (claude.ai connector settings, or
   `claude mcp`), or export the quotations list. Every saved quotation can then be searched for these
   products' sizes and freight.
