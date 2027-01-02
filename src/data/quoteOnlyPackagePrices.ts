import { formatINR, GST_PERCENT_LABEL, gstAmount, sellPrice } from "@/lib/pricing/gst";

/**
 * OWNER-APPROVED PACKAGE PRICE FOR A QUOTE-ONLY PACKAGE OR SINGLE LISTED BLOCK.
 *
 * A quote-only product page normally shows "Contact us for pricing" where a purchasable product shows
 * its price (ProductDetailServer.tsx). For a SKU listed here, that block instead shows ONE
 * GST-inclusive price (a package total, or the listed price of one block), followed by what it covers
 * and what is quoted separately, in the owner's words (QuoteOnlyPackagePriceBox.tsx). The product's own
 * copy repeats the same figure in its price section, read from this record, so the two can never differ.
 *
 * DISPLAY ONLY. Nothing here makes the product purchasable: no Add to Cart, no cart or checkout line,
 * no JSON-LD offer and no Merchant feed item. Those still follow the commerce record
 * (productCommerce.ts: priceConfirmed false), which this file does not touch. Keyed by SKU, the stable
 * commerce identity, and applied ONLY while the SKU is not purchasable, so a purchasable SKU always
 * shows its one fixed price.
 *
 * The price is stored ex-GST in whole rupees, like ProductCommerce.basePrice; the page shows
 * sellPrice(basePrice), the same GST arithmetic as every other price on the site.
 */
export interface QuoteOnlyPackagePrice {
  /** Shown before the figure, e.g. "Base package price". Left out where the owner's wording has none (POC-SC-KRMG). */
  label?: string;
  /** Package price before GST, in whole rupees (POC-PMO-165 is the one documented exception). */
  basePrice: number;
  /** What the package price covers (owner's wording). Left out where the owner's wording has none (POC-SC-KRMG). */
  covers?: string;
  /** What is quoted separately, outside the package price (owner's wording). */
  quotedSeparately: string;
  /**
   * Show the GST arithmetic on its own line under the figure ("<base> base price + <GST> GST (18%)"), with
   * the figure itself marked "incl. GST". Set only where the owner asked for the breakdown (POC-SC-KRMG,
   * 2026-12-21); every other entry keeps its tax breakdown off the page.
   */
  gstBreakdown?: boolean;
}

const QUOTE_ONLY_PACKAGE_PRICES: Readonly<Record<string, QuoteOnlyPackagePrice>> = {
  /*
   * Prefab Workers’ Camp Package (id 50). Owner's page copy, 2026-12-15: three buildings planned around one
   * site layout (a 60 × 24 ft G+1 sleeping block, a 30 × 10 ft dining unit and a 24 × 12 ft washroom
   * unit), shown as ONE GST-inclusive base package price beside "Request a Site Quote", enquiry-only.
   * The owner approved the package price the same day ("Approve, show ₹29,94,840"), so the draft's word
   * "Proposed" is not shown. Only the package total is published.
   *
   * ₹25,38,000 before GST; sellPrice() gives ₹29,94,840 including 18% GST exactly (whole rupees).
   */
  "POC-CWS": {
    label: "Base package price",
    basePrice: 2_538_000,
    covers: "The base package covers the three buildings, including their specified internal wiring, plumbing and fittings.",
    quotedSeparately:
      "Foundations, water tanks, septic or sewer connections, external water, drainage and power connections, kitchen appliances, loose furniture, transport, unloading and installation are quoted separately.",
  },
  /*
   * 120 × 24 ft G+2 Labour Colony (id 51). Owner's listing copy, 2026-12-16: one three-storey block on
   * its own page, enquiry-only with "Request a Site Quote". The owner approved the separate listing and
   * its price the same day ("Approve both"): "The listed price is ₹67,24,820 including 18% GST for the
   * specified block." Only that GST-inclusive figure is published; the owner's price breakdown stays off
   * the page. The written site quotation confirms the rest, in the owner's words below.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹67,24,820 including 18% GST exactly.
   */
  "POC-LC-120G2": {
    label: "Listed price",
    basePrice: 5_699_000,
    covers: "The listed price is for the specified block.",
    quotedSeparately:
      "Your written site quotation confirms the room and bed count, fittings, base drawing, installation scope, crane and stacking requirements, and transport charges.",
  },
  /*
   * Tool Store Container with Issue Counter (id 54). Owner's page copy, 2026-12-17: one 20 × 8 ft fitted tool
   * room, enquiry-only with "Request a Site Quote". The owner approved the price and the included fit-out
   * the same day ("Approve, show ₹2,93,820"): "The displayed price of ₹2,93,820 including GST is ex-works
   * and covers the container, shelving, cages, counter, shutter and electrical fit-out. Transport and
   * placement are quoted separately." Only that GST-inclusive figure is published; the owner's price
   * breakdown and benchmark stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹2,93,820 including 18% GST exactly.
   */
  "POC-TCIC-2008": {
    label: "Ex-works price",
    basePrice: 249_000,
    covers: "The price covers the container, shelving, cages, counter, shutter and electrical fit-out.",
    quotedSeparately: "Transport and placement are quoted separately.",
  },
  /*
   * Driver Rest Room Cabin for Warehouses (id 56). Owner's page copy, 2026-12-17: one 20 × 10 ft insulated cabin,
   * enquiry-only with "Request a Site Quote". The owner approved the price and the included fit-out the
   * same day ("Approve, show ₹3,39,840"), so the draft's word "Proposed" is not shown. On 2026-12-22 the
   * owner had the layout text matched to the views ("Text to match pictures"): one room with a steel
   * bench, a charging shelf and a dispatch counter, with no separate dispatch room, internal window,
   * water-cooler point or outdoor bench. The price was kept as approved; the owner confirms it still fits
   * the fit-out as now described. The package covers the cabin and that fit-out; transport, unloading and
   * placement are quoted separately. Only that GST-inclusive figure is published; the owner's price
   * breakdown, benchmark and planning seat estimate stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹3,39,840 including 18% GST exactly.
   */
  "POC-DRDC-2010": {
    label: "Ex-works base price",
    basePrice: 288_000,
    covers:
      "The ex-works package includes the cabin and its fit-out: the steel bench, the charging shelf with sockets and USB points, the dispatch counter, the barred sliding windows, the ceiling fan, the tube light, and the entrance steps and canopy.",
    quotedSeparately: "Transport, unloading and placement are quoted separately.",
  },
  /*
   * Portable Courtyard House (id 60). Owner's page copy, 2026-12-18: two 30 × 12 ft modules (living and
   * kitchen; two bedrooms and a bathroom) joined by a covered sit-out, enquiry-only with "Request a Site
   * Quote" and kept out of the Merchant feed. The owner's copy sets ONE GST-inclusive base price and says
   * what it covers: "The GST-inclusive base price covers both fitted modules and the covered sit-out roof.
   * Paving or decking, foundation work, freight and crane hire are quoted separately." Only that
   * GST-inclusive figure is published; the owner's tax breakdown and benchmark stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-PCH-2x3012": {
    label: "Base price",
    basePrice: 1_089_000,
    covers: "The base price covers both fitted modules and the covered sit-out roof.",
    quotedSeparately: "Paving or decking, foundation work, freight and crane hire are quoted separately.",
  },
  /*
   * Portable Studio House, 30 × 12 ft (id 57). Owner's page copy, 2026-12-17: one factory-finished studio
   * module, enquiry-only with "Request a Site Quote". The owner approved the price and the standard
   * fit-out the same day ("Approve, show ₹6,31,300"): "The displayed price covers the standard studio
   * ex-works. Your written quotation itemises transport to your PIN code, unloading and placement, the
   * base, utility connections and any upgrades you choose." Only that GST-inclusive figure is published;
   * the owner's price breakdown and benchmark stay off the page, and the four upgrades are quoted on
   * request.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹6,31,300 including 18% GST exactly.
   */
  "POC-PSH-3012": {
    label: "Ex-works price",
    basePrice: 535_000,
    covers: "The displayed price covers the standard studio ex-works.",
    quotedSeparately:
      "Your written quotation itemises transport to your PIN code, unloading and placement, the base, utility connections and any upgrades you choose.",
  },
  /*
   * Marketing Office (id 43) and Prefab Marketing Office (id 44). Owner, 2026-12-18: convert both to
   * enquiry-only listings; multi-module buildings stay enquiry-only until their complete delivery costs
   * are confirmed. Both were sold online at the owner's GST-inclusive prices (2026-08-16), ₹84,00,000 and
   * ₹1,16,00,000. The pages keep showing those same figures, now as display-only content, so no price on
   * the site changes.
   *
   * basePrice is the commerce record's own base (productCommerce.ts ids 43 and 44), so the shown figure
   * is exactly the figure the product was sold at. POC-PMO-165 is the one record here that is not whole
   * rupees: no whole-rupee base gives ₹1,16,00,000 under sellPrice() (9,830,508 → ₹1,15,99,999;
   * 9,830,509 → ₹1,16,00,001), so it carries the same deliberate fraction as its commerce record.
   */
  "POC-MO-CNTR": {
    label: "Listed price",
    basePrice: 7_118_644,
    covers: "The listed price is for the 40 ft × 65 ft compound as specified on this page.",
    quotedSeparately:
      "Transport, unloading, crane placement and installation are priced for your site in your written quotation.",
  },
  "POC-PMO-165": {
    label: "Listed price",
    basePrice: 9_830_508.47,
    covers: "The listed price is for the 165 ft × 58 ft building as specified on this page.",
    quotedSeparately:
      "Transport, foundations, on-site assembly and site services are priced for your site in your written quotation.",
  },
  /*
   * Portable 1BHK House (id 58). Owner's page copy, 2026-12-17: one 40 × 12 ft home with a private
   * bedroom, a living room, a kitchenette and a bathroom, enquiry-only with "Request a Site Quote". The
   * owner approved the displayed price and the standard fit-out the same day ("Approve, show
   * ₹8,36,620"). The owner's words: "The base price is ex-works. Transport, unloading and placement,
   * foundation, site utility connections, and optional upgrades are quoted separately." Only that
   * GST-inclusive figure is published; the owner's price breakdown and benchmark stay off the page, and
   * the four upgrades are quoted on request.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹8,36,620 including 18% GST exactly.
   */
  "POC-P1BHK-4012": {
    label: "Base price",
    basePrice: 709_000,
    covers: "The base price is ex-works.",
    quotedSeparately:
      "Transport, unloading and placement, foundation, site utility connections, and optional upgrades are quoted separately.",
  },
  /*
   * Prefab Laundry Room Cabin (id 62). Owner's page copy, 2026-12-18: one 20 × 10 ft laundry room with a
   * wet area, a folding and ironing area and linen shelving, enquiry-only with "Request a Site Quote" and
   * kept out of the Merchant feed. The copy's pricing rule: "Display only [the GST-inclusive price].
   * Keep the listing enquiry-only, without online checkout." `covers` is the copy's own line under the
   * price, word for word; `quotedSeparately` is its "Quoted separately" list as one sentence. Only the
   * GST-inclusive figure is published: the draft's word "Proposed", the owner's tax breakdown, rate per
   * square foot and competitor benchmark stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-PLR-2010": {
    label: "Base price",
    basePrice: 319_000,
    covers: "Includes cabin, plumbing, electrical provisions, folding counter and linen storage. Washing machines and dryer are optional.",
    quotedSeparately:
      "Transportation, crane hire and placement, the civil foundation, and the external water supply, drainage and electrical connections are quoted separately.",
  },
  /*
   * Prefab Farm Stay Cottage (id 59). Owner's page copy, 2026-12-17: a private 20 × 12 ft guest room with
   * an attached bathroom, ordered as one room or as several matching units, enquiry-only with "Request a
   * Site Quote". The owner approved the price per room and the standard fit-out the same day ("Approve,
   * show ₹4,23,620"): "The base price is ex-works. Transport, unloading and placement, the foundation,
   * and site utility connections are quoted separately." Only that GST-inclusive figure is published;
   * the owner's price breakdown and benchmark stay off the page, and the three upgrades (covered sit-out,
   * air conditioning, furniture package) are quoted on request.
   *
   * Stored before GST in whole rupees, per unit; sellPrice() gives ₹4,23,620 including 18% GST exactly.
   */
  "POC-PFSR-2012": {
    label: "Base price per unit",
    basePrice: 359_000,
    covers: "The base price is ex-works.",
    quotedSeparately: "Transport, unloading and placement, the foundation, and site utility connections are quoted separately.",
  },
  /*
   * Weighbridge Operator Cabin (id 63). Owner's page copy, 2026-12-19: one 10 × 8 ft fitted operator cabin
   * with a console desk, enquiry-only with "Request a Site Quote" and kept out of the Merchant feed. The
   * owner approved showing the base price the same day ("Approve, show ₹1,52,220"), after the check the
   * copy asked for against the security cabins in the Merchant feed. `covers` and `quotedSeparately` are
   * the copy's "Delivery and site quotation" sentences, word for word. Only the GST-inclusive figure is
   * published: the owner's tax breakdown and benchmark stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹1,52,220 including 18% GST exactly.
   */
  "POC-WOC-1008": {
    label: "Base price",
    basePrice: 129_000,
    covers:
      "The displayed base price covers the fitted cabin ex-works from our Bangalore yard. The weighbridge vendor supplies the indicator, PC, printer and UPS.",
    quotedSeparately: "Transport, lifting, placement and the plinth or steel stand are quoted separately.",
  },
  /*
   * Prefabricated Classroom (id 73). Owner's page copy, 2026-12-19: one 30 × 20 ft classroom building
   * planned for up to 40 students, enquiry-only with "Request a Site Quote" and kept out of the Merchant
   * feed, with "₹4,82,620 including GST as the single customer-facing price". `covers` and
   * `quotedSeparately` are the copy's "Delivery and site quotation" sentences, for the one door and the
   * teaching board the pictures show (owner, "Match the pictures"). Only the GST-inclusive figure is
   * published: the owner's tax breakdown and price comparison stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹4,82,620 including 18% GST exactly.
   */
  "POC-PCR-3020": {
    label: "Base price",
    basePrice: 409_000,
    covers:
      "The base price covers the classroom building and listed fit-out ex-works from our Bangalore yard, including the teaching board, storage shelf, windows, door, fans, lights and wiring. Desks, benches, projector and AC can be supplied by you or quoted as options.",
    quotedSeparately:
      "The customer prepares the plinth to the agreed drawing. Transport and on-site assembly are quoted separately for your location.",
  },
  /*
   * Portable Bakery Outlet Cabin (id 72). Owner's page copy, 2026-12-19: one 20 × 10 ft bakery outlet with
   * a glass front, a display and billing counter, a hand-wash basin and stock shelving (matched to the
   * pictures, owner, 2026-12-19), enquiry-only with "Request a Site Quote" and kept out of the Merchant
   * feed. `covers` is the copy's "Delivery and site quotation" sentences on what the base price covers and
   * on the optional equipment, word for word but for the canopy the pictures show and the stock shelving in
   * place of the stock room; `quotedSeparately` is its next sentence, word for word. Only the
   * GST-inclusive figure is published: the owner's tax breakdown, benchmarks and price comparison stay off
   * the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-BKO-2010": {
    label: "Base price",
    basePrice: 315_000,
    covers:
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including the glass front, canopy, counter run, dry display, preparation top, basin, stock shelving, internal plumbing and wiring. The chilled display unit, oven, coffee machine and AC can be customer-supplied or quoted separately.",
    quotedSeparately:
      "Transport, crane placement, plinth work and external water and drainage connections are quoted for your location.",
  },
  /*
   * Container Juice Bar, 10 × 10 ft (id 85). Owner's page copy, 2026-12-24: one 10 × 10 ft prefabricated juice
   * bar with a serving hatch and ledge, a separate glass entrance door, an illuminated signage fascia, a
   * stainless steel juicer and blender workstation, fruit display shelving, a two-basin wash sink, a hand-wash
   * basin and a refrigeration bay, enquiry-only (the copy's process starts with an enquiry and a quotation)
   * and never fed. The copy gives the price as its "Standard Package Price" table, whose last row is "Total
   * price including GST: ₹2,32,460". `label` is the table's heading; `covers` is the copy's "Price basis"
   * line, word for word; `quotedSeparately` is what the standard package leaves out (owner, 2026-12-24),
   * then the copy's transport sentence after "Not Included in the Price", word for word. Only the
   * GST-inclusive figure is published: the table's pre-GST and GST rows stay off the page, as on every
   * other enquiry-only page (`gstBreakdown` would show them, if the owner asks).
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹2,32,460 including 18% GST exactly.
   */
  "POC-CJB-1010": {
    label: "Standard package price",
    basePrice: 197_000,
    covers: "Price basis: Ex-works, standard configuration.",
    quotedSeparately:
      "The standard package price does not include juicers, blenders, refrigeration equipment, fruit, drinks or brand signage. The illuminated fascia is included without brand lettering or graphics. " +
      "Transportation and unloading charges will be confirmed separately according to the delivery location.",
  },
  /*
   * Portable School Library (id 75). Owner's page copy, 2026-12-19: one 30 × 12 ft fitted library with
   * shelving, reading tables, a librarian's desk and counter and a children's corner, enquiry-only with
   * "Request a Site Quote" and kept out of the Merchant feed. The owner approved showing the base price the
   * same day ("Approve, show ₹5,80,560"). `covers` and `quotedSeparately` are the copy's "Delivery and site
   * quotation" sentences, word for word. Only the GST-inclusive figure is published: the owner's tax
   * breakdown and benchmark stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹5,80,560 including 18% GST exactly.
   */
  "POC-PSL-3012": {
    label: "Base price",
    basePrice: 492_000,
    covers:
      "The base price covers the fitted library ex-works from our Bangalore yard, including the shelving, reading furniture, librarian’s desk and counter, children’s fittings, windows, lighting and wiring. Books, catalogue equipment, AC and dehumidification equipment can be customer-supplied or quoted as options.",
    quotedSeparately: "Transport, crane placement and plinth work are quoted separately.",
  },
  /*
   * Sold online since the 20 × 10 ft Merchant batch (owner brief 2026-12-23), so no longer quote-only: the CCTV
   * Monitoring Room (POC-CMR-2010) and Resort Reception (POC-RRC-2010) cabins, and since the owner's brief of
   * 2026-12-24 the Electrical Control Room (POC-ECR-2010). Their display-only base prices moved, unchanged, to
   * productCommerce.ts basePrice (298000, 299000, 297000), the one figure the page, cart, checkout, Razorpay
   * order, JSON-LD and feed now share. The entries are in git history should one return to enquiry-only.
   */
  /*
   * Portable Mobile Repair Shop Cabin (id 71). Owner's page copy, 2026-12-19: one 10 × 10 ft fitted phone
   * repair cabin with an L-shaped repair bench, lockable storage and an accessory display (matched to the
   * pictures, owner, 2026-12-19), enquiry-only with "Request a Site Quote" and kept out of the Merchant
   * feed. `covers` is the copy's "Delivery and site quotation" sentences on what the base price covers and
   * on the options, word for word but for the fittings the pictures show (canopy, side window and entrance
   * steps) in place of the roller shutter and service counter; `quotedSeparately` is its next sentence,
   * word for word. Only the GST-inclusive figure is published: the owner's tax breakdown and price
   * comparison stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-MRS-1010": {
    label: "Base price",
    basePrice: 159_000,
    covers:
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including the glass front, canopy, side window, entrance steps, accessory display, repair bench and storage. Tools, soldering equipment, POS machine and split AC are customer-supplied or quoted as options.",
    quotedSeparately: "Transport, lifting, placement and plinth work are quoted for your location.",
  },
  /*
   * Portable Flower Shop, 10 × 10 ft (id 84). Owner's page copy, 2026-12-24: one 10 × 10 ft prefabricated flower
   * shop with a toughened glass front and entrance, a fixed front canopy, a tiled wet floor
   * with drainage, a stainless steel conditioning sink, a bucket-filling tap, a chiller bay and a bouquet and
   * garland workstation, enquiry-only (the copy's order process starts with an enquiry and a quotation) and never
   * fed. The copy gives the price as a table: the standard package price, GST at the site's one rate and the
   * total including GST, so `gstBreakdown` shows the same breakdown in this box (the owner's copy asks for it, as
   * the POC-SC-KRMG brief did). `label` is the copy's heading in its own words; `covers` is the copy's price
   * basis and `quotedSeparately` its transport sentence (owner's words, 2026-12-24). The copy's "Included in the Price" and
   * "Not Included in the Price" lists are on the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the copy's total including GST exactly.
   */
  "POC-PFS-1010": {
    label: "Standard package price",
    basePrice: 195_000,
    covers: "Price basis: Ex-works, standard configuration.",
    quotedSeparately: "Transportation, unloading and positioning charges are confirmed separately according to your delivery PIN code.",
    gstBreakdown: true,
  },
  /*
   * Portable Computer Lab (id 74). Owner's page copy, 2026-12-19: one 40 × 12 ft fitted computer lab with
   * 20 workstation positions, enquiry-only with "Request a Site Quote" and kept out of the Merchant feed.
   * The owner approved showing the base price the same day ("Approve, show ₹7,72,900"). `covers` and
   * `quotedSeparately` are the copy's "Delivery and site quotation" sentences, with the panelled ceiling
   * the pictures show (owner, "Match the pictures"). Only the GST-inclusive figure is published: the
   * owner's tax breakdown and price comparison stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹7,72,900 including 18% GST exactly.
   */
  "POC-PCL-4012": {
    label: "Base price",
    basePrice: 655_000,
    covers:
      "The base price covers the fitted lab ex-works from our Bangalore yard, including workstation counters, trunking, sockets, network points, the rack and UPS provisions, the teacher’s station, panelled ceiling and lighting. Computers, active network equipment, UPS, projector and AC units are customer-supplied or quoted separately.",
    quotedSeparately:
      "Freight, crane placement and plinth work are quoted for your location. We confirm transport and site access for the 40 ft-long, 12 ft-wide unit with the transporter before accepting the order.",
  },
  /*
   * Portable Maintenance Workshop (id 69). Owner's page copy, 2026-12-19: one 40 × 12 ft fitted maintenance
   * workshop, enquiry-only with "Request a Quote" and kept out of the Merchant feed. The copy's publication
   * instructions set the one figure shown: "Display only one GST-inclusive price: ₹7,65,820". `covers`
   * and `quotedSeparately` are the copy's price-section sentences; the first sentence of `covers` points
   * to the base configuration the page lists. Only the GST-inclusive figure is published: the owner's tax
   * breakdown and price comparison stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹7,65,820 including 18% GST exactly.
   */
  "POC-PMW-4012": {
    label: "Base price",
    basePrice: 649_000,
    covers:
      "The base price covers the fitted workshop in the base configuration listed on this page. Machine tools, compressor, chain block and additional optional equipment are quoted separately.",
    quotedSeparately:
      "Transportation, crane unloading, placement and foundation work are not included. Freight charges are confirmed with the transporter according to the delivery location and approved transport route before order confirmation.",
  },
  /*
   * Portable Ticket Counter Cabin (id 70). Owner's page copy, 2026-12-19: one 10 × 8 ft fitted ticket and
   * billing cabin, enquiry-only with "Request a Site Quote" and kept out of the Merchant feed. The owner
   * approved showing the base price the same day ("Approve, show ₹1,49,860"), after the check the copy
   * asked for against the security cabins in the Merchant feed. `covers` and `quotedSeparately` are the
   * copy's "Delivery and site quotation" sentences, for the one service window the pictures show (owner,
   * "Match the pictures"). Only the GST-inclusive figure is published: the owner's
   * tax breakdown and price comparisons stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹1,49,860 including 18% GST exactly.
   */
  "POC-TCC-1008": {
    label: "Base price",
    basePrice: 127_000,
    covers:
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including the counter, service window, night shutter and listed fittings. POS equipment, split AC and signage artwork are customer-supplied or quoted as options.",
    quotedSeparately: "Transport, placement and plinth work are quoted for your location.",
  },
  /*
   * Portable First Aid Room Cabin (id 67). Owner's page copy, 2026-12-19: one 20 × 10 ft fitted first aid
   * room with a treatment area, a hand-wash station, an attendant's desk and rear storage (matched to the
   * pictures, owner, 2026-12-19), enquiry-only with "Request a Site Quote" and kept out of the Merchant
   * feed. `covers` is the copy's "Delivery and site quotation" sentences on what the base price covers and
   * on what is customer-supplied or optional, word for word but for the dressing trolley in place of the
   * dressing counter, and the outdoor light above the entrance and the green cross on the door, both
   * included (owner, 2026-12-23); `quotedSeparately` is its next sentence, word for word. Only the
   * GST-inclusive figure is published: the owner's tax breakdown and pricing notes stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-FAR-2010": {
    label: "Base price",
    basePrice: 312_000,
    covers:
      "The displayed base price covers the fitted cabin ex-works from our Bangalore yard, including the examination bed, dressing trolley, medicine cabinet, hand-wash basin, outdoor light above the entrance, green cross on the door, internal plumbing and wiring. Medicines, consumables and the oxygen set are customer-supplied or separately quoted. Split AC and geyser are optional.",
    quotedSeparately: "Transport, crane placement, plinth work and external utility connections are quoted for your location.",
  },
  /*
   * Portable Salon Cabin (id 66). Owner's page copy, 2026-12-19: one 20 × 10 ft fitted salon with two
   * styling stations, a shampoo basin and a reception counter (matched to the pictures, owner, 2026-12-19),
   * enquiry-only with "Request a Site Quote" and kept out of the Merchant feed. `covers` is the copy's
   * "Delivery and site quotation" sentences on what the base price covers and on the options, word for
   * word but for the reception counter in place of the waiting bench; `quotedSeparately` is its next
   * sentence, word for word. Only the GST-inclusive figure is published: the owner's tax breakdown, area
   * benchmark and price comparison stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-SLN-2010": {
    label: "Base price",
    basePrice: 325_000,
    covers:
      "The base price covers the fitted cabin ex-works from our Bangalore yard, including both styling stations, the shampoo basin, reception counter, internal plumbing and wiring. Salon chairs, the geyser and split AC units can be quoted as options or supplied by you.",
    quotedSeparately:
      "Freight, crane placement, plinth work and external water, drainage and power connections are quoted separately.",
  },
  /*
   * Portable Retail Showroom (id 65). Owner's page copy, 2026-12-19: one 30 × 12 ft glass-front
   * showroom with a display floor, a billing counter and a stock room, enquiry-only with "Request a Site
   * Quote" and kept out of the Merchant feed. `covers` and `quotedSeparately` are the copy's "Delivery and
   * site quotation" lines on what the base price covers, its options and freight, shortened for the price
   * box; the section itself (PortableRetailShowroomContent) has them in full, so the box does not repeat
   * the whole paragraph. Only the GST-inclusive figure is published: the owner's tax breakdown and
   * area-based benchmark stay off the page.
   *
   * Stored before GST in whole rupees; sellPrice() gives the owner's GST-inclusive figure exactly.
   */
  "POC-PRS-3012": {
    label: "Base price",
    basePrice: 495_000,
    covers:
      "The base price is ex-works and covers the fitted showroom, including the glass frontage, display fittings, billing counter and stock room. The roller shutter, AC units and signage artwork are quoted as options.",
    quotedSeparately: "Freight, crane placement and plinth work are quoted for your location.",
  },
  /*
   * Used 20 ft Shipping Container, As-Is Grade (id 29). Enquiry-only since 2026-12-21 (#530): not sold online,
   * no Add to Cart, no JSON-LD offer and no Merchant feed item. The owner's price, 2026-12-18: "the price of
   * this container is 1,40,000 and gst is extra and also the transportation"; 2026-12-19: "how much is
   * 1,40,000 plus 18% gst show that much". Owner brief, 2026-12-21: show it in this box as "₹1,65,200 incl.
   * GST", then "₹1,40,000 base price + ₹25,200 GST (18%)", then "Availability, dispatch date, transport and
   * unloading are confirmed in your written quotation.", keeping the Call and WhatsApp enquiry. So, unlike
   * the entries above, it has no label, shows the GST breakdown, and its one note is `quotedSeparately`.
   * Owner brief, 2026-12-22: the note beside the price reads "Availability is confirmed in your written
   * quotation." The page's delivery note (quoteOnlyDeliveryNotes.ts) already says that dispatch, transport
   * and unloading are confirmed in the quotation, so the box no longer repeats it.
   *
   * basePrice here is the owner's price before GST. The commerce record's basePrice (50000, the old ₹59,000
   * online price) is a record only and is never shown (productCommerce.ts; krmgEnquiryOnly.test.ts).
   * Stored before GST in whole rupees; sellPrice() gives ₹1,65,200 including 18% GST exactly.
   */
  "POC-SC-KRMG": {
    basePrice: 140_000,
    gstBreakdown: true,
    quotedSeparately: "Availability is confirmed in your written quotation.",
  },
  /*
   * Portable Glass Office Cabin (id 76). Owner's page copy, 2026-12-23: one 40 × 10 ft office with a
   * toughened glass front, a meeting room, a private office and a pantry, enquiry-only with "Request a Site
   * Quote" and excluded from the Merchant feed. The owner approved the price the same day ("Approve the
   * price"). `label`, `covers` and `quotedSeparately` are the copy's price block, word for word. Only the
   * GST-inclusive figure is published.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹7,61,100 including 18% GST exactly.
   */
  "POC-PGO-4010": {
    label: "Ex-works price",
    basePrice: 645_000,
    covers: "Ex-works price for the cabin as specified.",
    quotedSeparately:
      "Transport, unloading and placement are quoted for your delivery PIN code. Furniture, split AC units, blinds and the washroom option are priced separately.",
  },
  /*
   * Portable Restaurant Cabin (id 78). Owner's page copy, 2026-12-24: one 40 × 12 ft restaurant with a
   * dining room for 24 and a dedicated kitchen, enquiry-only with "Request a Quote" and excluded from the
   * Merchant feed. The copy's own "Price" line and "Pricing" section give the GST-inclusive ex-works figure.
   * `covers` and `quotedSeparately` are the copy's "Pricing" section, word for word. The one exception:
   * the owner's later condition (PR #555, when approving the page) that transportation, unloading and
   * placement charges are confirmed separately for the delivery PIN code AND the transportation route,
   * so "transportation route" is added to `quotedSeparately`. Only the GST-inclusive figure is published.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹9,26,300 including 18% GST exactly.
   */
  "POC-PRC-4012": {
    label: "Ex-works price",
    basePrice: 785_000,
    covers:
      "The standard package includes the cabin structure, dining furniture, kitchen counters, sinks, exhaust hood, service pass, internal electrical fittings and plumbing provisions as specified.",
    quotedSeparately:
      "Transportation, unloading, positioning and additional customisations are quoted separately according to the delivery PIN code, transportation route and project requirements.",
  },
  /*
   * Portable Cloud Kitchen, 20 × 10 ft (id 79). Owner's page copy, 2026-12-24: one 20 × 10 ft cloud kitchen
   * with a 10 ft cooking line, an 8 ft exhaust hood, preparation and washing areas and a rider dispatch
   * hatch, enquiry-only with the copy's "Request a Quote" and never fed. The copy gives the price: ₹5,25,100
   * inclusive of 18% GST, ex-works. `covers` names the ex-works standard model and `quotedSeparately` is the
   * copy's "Pricing" sentence on transportation, word for word. Only the GST-inclusive figure is published.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹5,25,100 including 18% GST exactly.
   */
  "POC-PCK-2010": {
    label: "Ex-works price",
    basePrice: 445_000,
    covers: "Ex-works price for the standard 20 × 10 ft Portable Cloud Kitchen.",
    quotedSeparately:
      "Transportation, unloading, positioning and additional customisation charges will be quoted separately according to the delivery location and project requirements.",
  },
  /*
   * Container Coffee Shop, 20 × 10 ft (id 77). Owner's page copy, 2026-12-24: one 20 × 10 ft coffee shop with a
   * service counter, an espresso bench, a takeaway serving hatch and seating for up to eight, enquiry-only with
   * the copy's "Request a Quote" and never fed. The copy gives the price: ₹4,22,440 inclusive of 18% GST,
   * ex-works. `covers` names the ex-works standard model and `quotedSeparately` is the copy's "Pricing and
   * Delivery" sentence, word for word. Only the GST-inclusive figure is published.
   *
   * Stored before GST in whole rupees; sellPrice() gives ₹4,22,440 including 18% GST exactly.
   */
  "POC-CCS-2010": {
    label: "Ex-works price",
    basePrice: 358_000,
    covers: "Ex-works price for the standard 20 × 10 ft Container Coffee Shop.",
    quotedSeparately:
      "Transportation, unloading, positioning and any additional customisation will be quoted separately based on the delivery location and site requirements.",
  },
};

/** The package price shown for `sku`, or undefined (show the normal quote-only block). */
export function quoteOnlyPackagePrice(sku: string | undefined, purchasable: boolean): QuoteOnlyPackagePrice | undefined {
  if (!sku || purchasable) return undefined;
  return QUOTE_ONLY_PACKAGE_PRICES[sku];
}

/** The SKUs with a package price (for tests). */
export function skusWithQuoteOnlyPackagePrice(): string[] {
  return Object.keys(QUOTE_ONLY_PACKAGE_PRICES);
}

/** "including 18% GST", from the one GST rate the whole site uses. */
export const PACKAGE_PRICE_GST_NOTE = `including ${GST_PERCENT_LABEL} GST`;

/** The GST-inclusive package price, formatted, e.g. "₹29,94,840". */
export const packagePriceInclGst = (price: QuoteOnlyPackagePrice): string => formatINR(sellPrice(price.basePrice));

/** "Base package price · ₹29,94,840 including 18% GST", the owner's one-line wording. */
export const packagePriceLine = (price: QuoteOnlyPackagePrice): string =>
  `${price.label ? `${price.label} · ` : ""}${packagePriceInclGst(price)} ${PACKAGE_PRICE_GST_NOTE}`;

/** The short note beside a figure whose GST breakdown follows on the next line (`gstBreakdown`). */
export const PACKAGE_PRICE_INCL_GST_SHORT = "incl. GST";

/**
 * "<base> base price + <GST> GST (18%)": the line under the figure of an entry with `gstBreakdown`, from the
 * same GST arithmetic as every other price on the site (gstAmount() = sellPrice() − base).
 */
export const packagePriceGstBreakdown = (price: QuoteOnlyPackagePrice): string =>
  `${formatINR(price.basePrice)} base price + ${formatINR(gstAmount(price.basePrice))} GST (${GST_PERCENT_LABEL})`;

/** The note under the figure: what the price covers, then what is quoted separately, as one paragraph. */
export const packagePriceNote = (price: QuoteOnlyPackagePrice): string =>
  [price.covers, price.quotedSeparately].filter(Boolean).join(" ");
