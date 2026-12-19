# Product-specific delivery structure: distance, dimensions, load category and vehicles

Date: 2026-12-18. Status: **PROPOSAL ONLY.** No shipping rate, checkout total, Razorpay amount or feed
value changes. The owner asked: "Prepare a product-specific delivery structure based on distance, cabin
dimensions, load category and number of vehicles."

It builds on the [transport-rate proposal](transport-rates-proposal-round3-2026-12-18.md) (distance bands
and load classes) and the [band table](delivery-bands-by-pin-prefix-2026-12-18.csv). The rupee rate for
each band and class stays private until a transporter quotes. See the
[transporter request for quotation](transporter-rfq-2026-12-18.md).

## 1. The formula

```
delivery charge = band rate [band of the delivery PIN] [load class of the product] × number of vehicles
number of vehicles = ceiling(units ordered ÷ units per vehicle) × modules per unit
```

- **Band:** A–E by the PIN code's 3-digit prefix ([band table](delivery-bands-by-pin-prefix-2026-12-18.csv)).
  Band E (over 800 km) is quoted, not sold online.
- **Load class**, from the module's length and width:

| Class | Module size | Vehicle | Typical units per vehicle |
|---|---|---|---|
| XS | up to 6 × 6 ft (security cabins) | light commercial vehicle, 14–17 ft deck | 2 (E6: two 6 × 6 ft on one truck) |
| S | up to 20 ft long and 10 ft wide | 20–22 ft flatbed truck | 1. Two 10 × 10 ft units only if the transporter confirms |
| L | 21–40 ft long, up to 10 ft wide | 32 ft truck (up to 30 ft modules) or 40 ft flatbed trailer | 1 |
| W | 12 ft wide | as L, plus over-width permit or escort if required | 1 |
| W-ODC | 14 ft wide | over-dimensional cargo trailer with permit | 1. **Always quoted** |
| M | two or more modules, or stacked (G+1, G+2) | several vehicles, plus a crane | **Quoted: enquiry-only (owner)** |

- **Height:** most modules are 8 ft 6 in. Some live items are 9 ft 6 in (Executive 20ft, Portable Cabin 40ft
  Bunkhouse, Modern Container Office) and the Porta Cabin is 9 ft. On a flatbed deck, a taller module may
  need a low-bed trailer. The transporter confirms this per height in the request for quotation.
- **Widths over about 8 ft 6 in** exceed a standard truck body. Whether a 10 ft wide module needs a permit
  is one of the questions for the transporter.
- **Weights** of the modules are not on record. The transporter will ask for them. The owner supplies an
  approximate weight per module (§4).
- **Unloading** stays the separate optional installation line at checkout (₹15,000 today; crane or hydra for
  a standard single-unit placement). It is not part of the delivery charge.

## 2. Products to be added to Merchant

| Product | SKU | Size L × W × H | Modules | Class | Vehicle | Units per vehicle | Vehicles for 1 / 2 / 3 units |
|---|---|---|---|---|---|---|---|
| **Driver Rest & Dispatch Cabin** (priority) | POC-DRDC-2010 | 20 × 10 ft | 1 | S | 20 ft flatbed | 1 | 1 / 2 / 3 |
| **Sleeping Cabin 20 × 10 ft** (priority) | POC-SSC-20X10 | 20 × 10 ft | 1 | S | 20 ft flatbed | 1 | 1 / 2 / 3 |
| **Dining Hall 20 × 10 ft** (priority) | POC-WDH-20X10 | 20 × 10 ft | 1 | S | 20 ft flatbed | 1 | 1 / 2 / 3 |
| Tool Crib & Issue Counter | POC-TCIC-2008 | 20 × 8 × 8 ft 6 in | 1 | S | 20 ft flatbed or container trailer | 1 | 1 / 2 / 3 |
| Sleeping Cabin 30 × 10 ft | POC-SSC-30X10 | 30 × 10 ft | 1 | L | 32 ft truck | 1 | 1 / 2 / 3 |
| Dining Hall 40 × 12 ft | POC-WDH-40X12 | 40 × 12 ft | 1 | W | 40 ft trailer, over-width | 1 | 1 / 2 / 3 |
| Toilet & Shower Block | POC-PTSB-4010 | 40 × 10 ft | 1 | L | 40 ft trailer | 1 | 1 / 2 / 3 |
| Container Office 10 × 10 ft | POC-CO-10X10 | 10 × 10 × 8 ft 6 in | 1 | S | 20 ft flatbed | 1 (2 if confirmed) | 1 / 2 / 3 (1 / 1 / 2 if 2 fit) |
| Container Office 20 × 8 ft | POC-CO-20X8 | 20 × 8 × 8 ft 6 in | 1 | S | 20 ft flatbed | 1 | 1 / 2 / 3 |
| Container Office 30 × 10 ft | POC-CO-30X10 | 30 × 10 × 8 ft 6 in | 1 | L | 32 ft truck | 1 | 1 / 2 / 3 |
| Container Office 40 × 10 ft | POC-CO-40X10 | 40 × 10 × 8 ft 6 in | 1 | L | 40 ft trailer | 1 | 1 / 2 / 3 |
| Security Cabin 4 × 4 ft | POC-SC-SECAB-4X4 | 4 × 4 × 8 ft 6 in | 1 | XS | light commercial vehicle | 2 (more if confirmed) | 1 / 1 / 2 |
| Security Cabin 6 × 6 ft | POC-SC-SECAB-6X6 | 6 × 6 × 8 ft | 1 | XS | light commercial vehicle | 2 (E6) | 1 / 1 / 2 |
| Studio House | POC-PSH-3012 | 30 × 12 ft | 1 | W | 32 ft truck, over-width | 1 | 1 / 2 / 3 |
| 1BHK House | POC-P1BHK-4012 | 40 × 12 ft | 1 | W | 40 ft trailer, over-width | 1 | 1 / 2 / 3 |
| Porta Cabin | POC-PC-PORTA | 40 × 12 × 9 ft | 1 | W | 40 ft trailer, over-width; height to confirm | 1 | 1 / 2 / 3 |
| VIP Container Office | POC-VIP-40 | 40 × 14 × 9 ft | 1 | W-ODC | ODC trailer | 1 | quoted |
| Container Office 25 × 14 ft | POC-CO-GEN | 25 × 14 ft | 1 | W-ODC | ODC trailer | 1 | quoted |
| Used and refurbished 20 ft containers | KRMG, KRSH, SIPCOT, CHN, NRSP | 20 × 8 × 8 ft 6 in | 1 | S | 20 ft container trailer | 1 | 1 / 2 / 3 |
| Reception, Laundry (branches) | POC-RRC-2010, POC-PLR-2010 | 20 × 10 ft | 1 | S | 20 ft flatbed | 1 | 1 / 2 / 3 |
| Training Cabin (branch) | POC-SITC-3012 | 30 × 12 ft | 1 | W | 32 ft truck, over-width | 1 | 1 / 2 / 3 |
| Farm Stay Cottage (PR #495) | per its PR | 20 × 12 ft | 1 | W | 20 ft flatbed, over-width | 1 | 1 / 2 / 3 |

**Enquiry-only (owner rule), delivery quoted per site:**
- Workmen Accommodation G+1: module make-up not on record.
- Compact Workforce Site: G+1 block, plus 1 L-class and 1 W-class module.
- G+2 Labour Colony 120 × 24 ft: not on record.
- Courtyard House: 2 W-class modules, so 2 vehicles plus 2 lifts.
- Marketing Office and Prefab Marketing Office: several loads plus crane or assembly (draft #508).

## 3. The 29 live Merchant items (reported; no change without the owner's approval, R5)

| Live item | Size on record | Class | Vehicles per unit | Note |
|---|---|---|---|---|
| Executive Portable Cabin 20ft | 20 × 10 × 9 ft 6 in | S | 1 | 9 ft 6 in height |
| Portable Shop Cabin | 10 × 10 ft | S | 1 (½ if two fit) | |
| Steel Office Container (SPOC) | "10 ft to 40 ft" | S to L | 1 | **the priced length is not on record** |
| Storage Container 20ft, Shipping Container 20ft GP, Used Cargo Container, Pink Cargo Container, Cargo Shipping Container | 20 ft containers | S | 1 | |
| Standard Site Office Container | 20 × 8 × 8 ft 6 in | S | 1 | |
| Portable Toilet Block 4-Unit | 20 × 8 × 8 ft | S | 1 | |
| Guard Security Cabin | 20 × 10 × 8 ft | S | 1 | |
| Container Office 20 × 10 ft | 20 × 10 × 8 ft 6 in | S | 1 | |
| Portable Cabin 40ft Bunkhouse | 40 × 10 × 9 ft 6 in | L | 1 | 9 ft 6 in height |
| Modern Container Office | 40 × 8 × 9 ft 6 in | L | 1 | 9 ft 6 in height |
| Container Site Office | 40 × 10 ft | L | 1 | |
| Prefab Porta Cabin 20 × 20 | two 20 × 10 ft modules | **M** | **2** | multi-module (D6) |
| Family Prefab Home 2BHK, Luxury Villa G+1, Labour Colony G+2 | not fixed / G+1 / G+2 | **M** | several | multi-module or stacked (D6) |
| Marketing Office, Prefab Marketing Office | 40 × 65 ft; 165 × 58 ft | **M** | several | draft #508 |
| MS Portable Cabin, Prefabricated Portable Cabin, Office Portable Cabin, Portable Cabin (PUF), Modular Office Cabin, Site Office Container (MFR), Labour Hutment, Prefab Labour Hutment | **"Custom sizes"** | unknown | unknown | **The size of the priced configuration is not on record**, so no class can be assigned. Needed before any per-class charge applies to them. |

## 4. What is needed to finish the structure

1. **Transporter rates** for each class in Bands B–D, and the over-width and over-dimensional permit costs (the
   [request for quotation](transporter-rfq-2026-12-18.md)).
2. **Approximate weight per module** for each row in §2. The transporter prices by vehicle, but needs the weight
   to choose it.
3. **Units per vehicle** confirmed by the transporter for 10 × 10 ft cabins and security cabins.
4. **Size of the priced configuration** for the eight live "Custom sizes" items and the Steel Office Container (§3), if they are ever moved to
   per-class charges.
5. **Approval** of the structure (R1, R3, R4 in the transport proposal), then a protected build PR.
