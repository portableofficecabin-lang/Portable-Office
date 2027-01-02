// Product images by category and specific products
import type { StaticImageData } from "next/image";
import { resolveImageUrl } from "@/utils/resolveImageUrl";
import portableCabin from "@/assets/products/portable-cabin.jpg";
import containerOfficeWoodGlass from "@/assets/products/container-office-wood-glass.webp";
import siteOfficeContainer from "@/assets/products/site-office-container.webp";
import containerOffice from "@/assets/products/container-office.webp";
import prefabHome from "@/assets/products/prefab-home.webp";
import portableToilet from "@/assets/products/portable-toilet.jpg";
import securityCabin from "@/assets/products/security-cabin.jpg";
import standardSiteOfficeContainer from "@/assets/products/standard-site-office-container.webp";
import luxuryPrefabVilla from "@/assets/products/luxury-prefab-villa.webp";
import portaCabin from "@/assets/products/porta-cabin.webp";
import msPortableCabin from "@/assets/products/ms-portable-cabin.webp";
import shippingContainerMain from "@/assets/products/shipping-container-stacked.webp";
import usedShippingContainerMain from "@/assets/products/used-shipping-container-main.webp";
import usedShippingContainerDisplay from "@/assets/products/used-shipping-container-third.webp";
import prefabPortaCabinCrane from "@/assets/products/prefab-porta-cabin-exterior.webp";
import cabinsInOfficeModern from "@/assets/products/cabins-in-office-modern.webp";
import steelPortableOfficeContainerCrane from "@/assets/products/steel-portable-office-container-crane.webp";
import cargoStorageContainersMain from "@/assets/products/cargo-storage-containers-main.webp";
import cargoContainersMain from "@/assets/products/cargo-containers-main.webp";
import cargoStorageContainersPinkMain from "@/assets/products/cargo-storage-containers-pink-main.webp";

/*
 * FEED IMAGE = PAGE IMAGE (owner brief 2026-12-04: "check that the feed image URL loads and that
 * the pictured model matches the landing page").
 *
 * Four fed SKUs below, and the Office Portable Cabin (products.ts id 21), used a bundled asset
 * (src/assets/products) as their lead image. The Merchant feed instead sent the public file of the
 * same name, which is a DIFFERENT picture: route.ts STABLE_IMAGE_BASENAMES rewrites the bundled URL
 * to /images/products/<same name>. Now the lead image IS that public file. The product page, its
 * card, og:image, the Product JSON-LD image and the feed show one picture, and the submitted feed
 * image is unchanged. The bundled scenes stay in the content sections that import them.
 *
 * Why each takes the feed's picture rather than the page's:
 *   CC-FS (17) ......... the page showed a port stack of many containers, not the one unit sold
 *   LH-STAFF (22) ...... the page showed a multi-block G+1 colony, not the one unit in the cart
 *   LH-WORKER (24) ..... the page showed an aerial view of a whole colony; same reason
 *   CABPORT (25) ....... both show the same kind of cabin; the page scene adds a CAT-branded
 *                        excavator (another company's brand)
 * Both versions of each are renders, not photographs of a delivered unit.
 *
 * NOT changed, because the right picture depends on an answer only the owner can give:
 *   PPCB (23) .......... answered 2026-12-04 (20 ft × 20 ft); its page and feed image change in #421.
 *   CO-CABIN (27) ...... page: a glass executive cabin; feed: a 1 m² phone booth. Which is priced?
 *   SPOC (28) .......... page: a small cabin on a crane hook; feed: a long container office with
 *                        a door and two windows. Which length is priced?
 *   PINK (37) .......... feed: a container with door sets on its long side; page: one long plain
 *                        container. Which one shows the unit sold?
 */
const CC_FS_LEAD = "/images/products/cargo-container-for-sale-main.webp";
const LH_STAFF_LEAD = "/images/products/labour-hutments-staff-accommodation-1.webp";
const LH_WORKER_LEAD = "/images/products/labor-hutments-aerial.webp";
const CABPORT_LEAD = "/images/products/cabin-portable-site.webp";

// Category-level images
export const categoryImages: Record<string, string | StaticImageData> = {
  "portable-cabins": portableCabin,
  "site-office-containers": siteOfficeContainer,
  "container-offices": containerOffice,
  "prefab-homes": prefabHome,
  "portable-toilet-cabins": portableToilet,
  "security-cabins": securityCabin,
  // Was the TGHU-numbered truck photo (issue #100). No catalogue product falls back to this
  // today; it only fills in for a product in this category that has no photo of its own.
  "cargo-storage-shipping-containers": "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-three-quarter.webp",
};

// Product-specific images by product ID or SKU
export const productImages: Record<string, string | StaticImageData> = {
  // Owner-supplied FRONT photo (Aug 2026) — must match products.ts images[0] so the
  // card, page, OG and feed all show the same primary image.
  "1": "/images/products/executive-portable-cabin-20ft-front-view.webp",
  "POC-PC-20EX": "/images/products/executive-portable-cabin-20ft-front-view.webp",
  "executive-portable-cabin-20ft": "/images/products/executive-portable-cabin-20ft-front-view.webp",
  "2": standardSiteOfficeContainer,
  "POC-SOC-20ST": standardSiteOfficeContainer,
  "standard-site-office-container": standardSiteOfficeContainer,
  "8": "/images/products/luxury-prefab-villa-g1-main.webp",
  "POC-PH-3LUX": "/images/products/luxury-prefab-villa-g1-main.webp",
  "luxury-prefab-villa": "/images/products/luxury-prefab-villa-g1-main.webp",
  "9": "/images/products/porta-cabin-front-v2.webp",
  "POC-PC-PORTA": "/images/products/porta-cabin-front-v2.webp",
  "porta-cabin": "/images/products/porta-cabin-front-v2.webp",
  "7": "/images/products/portable-cabin-40ft-bunkhouse-front.webp",
  "POC-PC-40BH": "/images/products/portable-cabin-40ft-bunkhouse-front.webp",
  "portable-cabin-40ft-bunkhouse": "/images/products/portable-cabin-40ft-bunkhouse-front.webp",
  "4": "/images/products/family-prefab-home-2bhk-main.webp",
  "POC-PH-2BHK": "/images/products/family-prefab-home-2bhk-main.webp",
  "family-prefab-home-2bhk": "/images/products/family-prefab-home-2bhk-main.webp",
  // 2026-12-01: follows the Container Office gallery's new lead image (products.ts id 10).
  "10": "/images/products/container-office-3.webp",
  "POC-CO-GEN": "/images/products/container-office-3.webp",
  "container-office": "/images/products/container-office-3.webp",
  "11": "/images/products/ms-portable-cabin-front.webp",
  "POC-PC-MSPC": "/images/products/ms-portable-cabin-front.webp",
  "ms-portable-cabin": "/images/products/ms-portable-cabin-front.webp",
  // Portable Shop Cabin — three-quarter render of the glazed front. Must stay identical to
  // products.ts images[0] so the card, the product page, the OG image and the feed all match.
  "48": "/images/products/portable-shop-cabin/portable-shop-cabin-front-three-quarter.webp",
  "POC-PSC-1010": "/images/products/portable-shop-cabin/portable-shop-cabin-front-three-quarter.webp",
  "portable-shop-cabin": "/images/products/portable-shop-cabin/portable-shop-cabin-front-three-quarter.webp",
  // Steel Portable Cabin — front elevation. Must stay identical to products.ts images[0]
  // so the card, the product page, the OG image and the feed all show the same primary shot.
  "46": "/images/products/steel-portable-cabin/steel-portable-cabin-front.webp",
  "POC-PC-STEEL": "/images/products/steel-portable-cabin/steel-portable-cabin-front.webp",
  "steel-portable-cabin": "/images/products/steel-portable-cabin/steel-portable-cabin-front.webp",
  // Container Cafe & Restaurant — the container kitchen render. Must stay identical to products.ts
  // images[0] so the card, the product page and the OG image all show the same primary shot.
  "47": "/images/products/container-cafe-restaurant/container-cafe-restaurant-kitchen.webp",
  "POC-CCR-CUSTOM": "/images/products/container-cafe-restaurant/container-cafe-restaurant-kitchen.webp",
  "container-cafe-restaurant": "/images/products/container-cafe-restaurant/container-cafe-restaurant-kitchen.webp",
  // Portable Worker Sleeping Cabin — the front-corner view. Must stay identical to products.ts images[0]
  // so the card, the product page and the OG image all show the same primary view. Never fed.
  "49": "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-front-corner.webp",
  "POC-SSC": "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-front-corner.webp",
  "standalone-sleeping-cabin": "/images/products/standalone-sleeping-cabin/standalone-sleeping-cabin-front-corner.webp",
  // Prefab Workers’ Camp Package — the aerial view of all three buildings. Must stay identical to products.ts
  // images[0] so the card, the product page and the OG image all show the same primary view. Never fed.
  "50": "/images/products/compact-workforce-site/compact-workforce-site-aerial.webp",
  "POC-CWS": "/images/products/compact-workforce-site/compact-workforce-site-aerial.webp",
  "compact-workforce-site": "/images/products/compact-workforce-site/compact-workforce-site-aerial.webp",
  // 120 × 24 ft G+2 Labour Colony — the three-quarter view (owner, 2026-12-17: all five views, exteriors
  // first; the rear elevation until then). Must stay identical to products.ts images[0] so the card, the
  // product page and the OG image all show the same primary view. Never fed.
  "51": "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-three-quarter.webp",
  "POC-LC-120G2": "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-three-quarter.webp",
  "labour-colony-120x24-g2": "/images/products/labour-colony-120x24-g2/labour-colony-120x24-g2-three-quarter.webp",
  // Portable Canteen Cabin for Workers — the 40 × 12 ft hall's three-quarter exterior. Must stay identical to
  // products.ts images[0] so the card, the product page and the OG image all show the same primary view.
  // Never fed.
  "52": "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-three-quarter.webp",
  "POC-WDH": "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-three-quarter.webp",
  "prefab-workmen-dining-hall": "/images/products/prefab-workmen-dining-hall/prefab-workmen-dining-hall-40x12-three-quarter.webp",
  // Prefab Toilet & Bathroom Block for Labour Camps — the long side with the men's and ladies' entrances. Must
  // stay identical to products.ts images[0] so the card, the product page and the OG image all show the
  // same primary view. Never fed.
  "53": "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-side.webp",
  "POC-PTSB-4010": "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-side.webp",
  "prefab-toilet-shower-block-40x10": "/images/products/prefab-toilet-shower-block/prefab-toilet-shower-block-side.webp",
  // Tool Store Container with Issue Counter — the three-quarter view with the shutter open (owner, 2026-12-17:
  // "All 4: order 2, 3, 4, 1"). Must stay identical to products.ts images[0] so the card, the product page
  // and the OG image all show the same primary view. Never fed.
  "54": "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-three-quarter.webp",
  "POC-TCIC-2008": "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-three-quarter.webp",
  "tool-crib-issue-counter-container": "/images/products/tool-crib-issue-counter-container/tool-crib-issue-counter-container-three-quarter.webp",
  // Driver Rest Room Cabin for Warehouses — the outside from a front corner (owner, 2026-12-17: "All 3: order 3,
  // 1, 2"). Must stay identical to products.ts images[0] so the card, the product page and the OG image
  // all show the same primary view. Never fed.
  "56": "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-three-quarter.webp",
  "POC-DRDC-2010": "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-three-quarter.webp",
  "driver-rest-dispatch-cabin": "/images/products/driver-rest-dispatch-cabin/driver-rest-dispatch-cabin-three-quarter.webp",
  // Portable Courtyard House — the front corner, the owner's first view (2026-12-18). Must stay identical
  // to products.ts images[0] so the card, the product page and the OG image all show the same primary
  // view. Never fed.
  "60": "/images/products/portable-courtyard-house/portable-courtyard-house-front-corner.webp",
  "POC-PCH-2x3012": "/images/products/portable-courtyard-house/portable-courtyard-house-front-corner.webp",
  "portable-courtyard-house": "/images/products/portable-courtyard-house/portable-courtyard-house-front-corner.webp",
  // Portable Studio House, 30 × 12 ft — the front-corner view (owner, 2026-12-17: "All 4: order 1, 2, 4, 3").
  // Must stay identical to products.ts images[0] so the card, the product page and the OG image all show
  // the same primary view. Never fed.
  "57": "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front-corner.webp",
  "POC-PSH-3012": "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front-corner.webp",
  "portable-studio-home-30x12": "/images/products/portable-studio-home-30x12/portable-studio-home-30x12-front-corner.webp",
  // Portable 1BHK House — the front corner (owner, 2026-12-17: "All 4: order 2, 3, 1, 4"). Must stay
  // identical to products.ts images[0] so the card, the product page and the OG image all show the same
  // primary view. Never fed.
  "58": "/images/products/portable-1bhk-home/portable-1bhk-home-front-corner.webp",
  "POC-P1BHK-4012": "/images/products/portable-1bhk-home/portable-1bhk-home-front-corner.webp",
  "portable-1bhk-home": "/images/products/portable-1bhk-home/portable-1bhk-home-front-corner.webp",
  // Prefab Laundry Room Cabin — the front corner, the copy's main exterior view (2026-12-18). Must stay
  // identical to products.ts images[0] so the card, the product page and the OG image all show the same
  // primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-23 (see products.ts); the unedited file stays on disk.
  "62": "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter-v2.webp",
  "POC-PLR-2010": "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter-v2.webp",
  "prefab-laundry-room-cabin": "/images/products/prefab-laundry-room-cabin/prefab-laundry-room-cabin-three-quarter-v2.webp",
  // Prefab Farm Stay Cottage — the front-corner view (owner, 2026-12-17: "All 4: order 2, 1, 3, 4"). Must
  // stay identical to products.ts images[0] so the card, the product page and the OG image all show the
  // same primary view. Never fed.
  "59": "/images/products/portable-farm-stay-room/portable-farm-stay-room-front-corner.webp",
  "POC-PFSR-2012": "/images/products/portable-farm-stay-room/portable-farm-stay-room-front-corner.webp",
  "portable-farm-stay-room": "/images/products/portable-farm-stay-room/portable-farm-stay-room-front-corner.webp",
  // Weighbridge Operator Cabin — the front-corner view beside the weighbridge (owner, 2026-12-19: "All 5:
  // order 2, 1, 3, 4, 5"). Must stay identical to products.ts images[0] so the card, the product page and
  // the OG image all show the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-23 (see products.ts); the unedited file stays on disk.
  "63": "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter-v2.webp",
  "POC-WOC-1008": "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter-v2.webp",
  "weighbridge-operator-cabin": "/images/products/weighbridge-operator-cabin/weighbridge-operator-cabin-three-quarter-v2.webp",
  // Prefabricated Classroom — the front-corner view with the door and the rear end wall (owner, 2026-12-19:
  // "All 4: order 2, 3, 4, 1"). Must stay identical to products.ts images[0] so the card, the product page
  // and the OG image all show the same primary view. Never fed.
  "73": "/images/products/prefabricated-classroom/prefabricated-classroom-front-corner.webp",
  "POC-PCR-3020": "/images/products/prefabricated-classroom/prefabricated-classroom-front-corner.webp",
  "prefabricated-classroom": "/images/products/prefabricated-classroom/prefabricated-classroom-front-corner.webp",
  // Portable Bakery Outlet Cabin — the front corner (owner, 2026-12-19: "All 4: order 2, 1, 3, 4"), as the
  // cleaned -v2 view since 2026-12-22 (owner's choice, version B; see products.ts). Must stay identical to
  // products.ts images[0] so the card, the product page and the OG image all show the same primary view.
  // Never fed.
  "72": "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front-corner-v2.webp",
  "POC-BKO-2010": "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front-corner-v2.webp",
  "portable-bakery-outlet-cabin": "/images/products/portable-bakery-outlet-cabin/portable-bakery-outlet-cabin-front-corner-v2.webp",
  // Portable School Library — the front-corner view (owner, 2026-12-19: "All 4: order 2, 4, 3, 1"). Must
  // stay identical to products.ts images[0] so the card, the product page and the OG image all show the same
  // primary view. Never fed.
  "75": "/images/products/portable-school-library/portable-school-library-front-corner.webp",
  "POC-PSL-3012": "/images/products/portable-school-library/portable-school-library-front-corner.webp",
  "portable-school-library": "/images/products/portable-school-library/portable-school-library-front-corner.webp",
  // Portable CCTV Monitoring Room Cabin — the front three-quarter view, first in the owner's chosen order
  // (2026-12-19: "All 4: order 2, 3, 4, 1"). Must stay identical to products.ts images[0] so the card, the
  // product page and the OG image all show the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-22 (see products.ts); the unedited file stays on disk.
  "68": "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-three-quarter-v2.webp",
  "POC-CMR-2010": "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-three-quarter-v2.webp",
  "portable-cctv-monitoring-room-cabin": "/images/products/portable-cctv-monitoring-room-cabin/portable-cctv-monitoring-room-cabin-three-quarter-v2.webp",
  // Portable Mobile Repair Shop Cabin — the front corner (owner, 2026-12-19: "All 4: order 2, 4, 3, 1").
  // Must stay identical to products.ts images[0] so the card, the product page and the OG image all show
  // the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-22 (see products.ts); the unedited file stays on disk.
  "71": "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front-corner-v2.webp",
  "POC-MRS-1010": "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front-corner-v2.webp",
  "portable-mobile-repair-shop-cabin": "/images/products/portable-mobile-repair-shop-cabin/portable-mobile-repair-shop-cabin-front-corner-v2.webp",
  // Portable Flower Shop — the perspective (front three-quarter) view (2026-12-24). Must stay identical to
  // products.ts images[0] so the card, the product page and the OG image all show the same primary view. Never fed.
  "84": "/images/products/portable-flower-shop/portable-flower-shop-10x10.webp",
  "POC-PFS-1010": "/images/products/portable-flower-shop/portable-flower-shop-10x10.webp",
  "portable-flower-shop": "/images/products/portable-flower-shop/portable-flower-shop-10x10.webp",
  // Portable Computer Lab — the front three-quarter view with the end wall (owner, 2026-12-19: "All 4:
  // order 2, 4, 1, 3"). Must stay identical to products.ts images[0] so the card, the product page and the
  // OG image all show the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-23 (see products.ts); the unedited file stays on disk.
  "74": "/images/products/portable-computer-lab/portable-computer-lab-front-corner-v2.webp",
  "POC-PCL-4012": "/images/products/portable-computer-lab/portable-computer-lab-front-corner-v2.webp",
  "portable-computer-lab": "/images/products/portable-computer-lab/portable-computer-lab-front-corner-v2.webp",
  // Portable Maintenance Workshop — the front three-quarter view with the double doors open (owner,
  // 2026-12-19: "All 4: order 2, 4, 3, 1"). Must stay identical to products.ts images[0] so the card, the
  // product page and the OG image all show the same primary view. Never fed.
  "69": "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-three-quarter.webp",
  "POC-PMW-4012": "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-three-quarter.webp",
  "portable-maintenance-workshop": "/images/products/portable-maintenance-workshop/portable-maintenance-workshop-three-quarter.webp",
  // Portable Ticket Counter Cabin — the front-corner view with the service window (owner, 2026-12-19: "All 4:
  // order 2, 4, 3, 1"). Must stay identical to products.ts images[0] so the card, the product page and the
  // OG image all show the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-23 (see products.ts); the unedited file stays on disk.
  "70": "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front-corner-v2.webp",
  "POC-TCC-1008": "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front-corner-v2.webp",
  "portable-ticket-counter-cabin": "/images/products/portable-ticket-counter-cabin/portable-ticket-counter-cabin-front-corner-v2.webp",
  // Portable First Aid Room Cabin — the front corner (owner, 2026-12-19: "All 4: order 2, 3, 4, 1"). Must
  // stay identical to products.ts images[0] so the card, the product page and the OG image all show the
  // same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-23 (see products.ts); the unedited file stays on disk.
  "67": "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front-corner-v2.webp",
  "POC-FAR-2010": "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front-corner-v2.webp",
  "portable-first-aid-room-cabin": "/images/products/portable-first-aid-room-cabin/portable-first-aid-room-cabin-front-corner-v2.webp",
  // Portable Salon Cabin — the front corner (owner, 2026-12-19: "All 4: order 2, 3, 4, 1"). Must stay
  // identical to products.ts images[0] so the card, the product page and the OG image all show the same
  // primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-22 (see products.ts); the unedited file stays on disk.
  "66": "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner-v2.webp",
  "POC-SLN-2010": "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner-v2.webp",
  "portable-salon-cabin": "/images/products/portable-salon-cabin/portable-salon-cabin-front-corner-v2.webp",
  // Portable Retail Showroom — the front-corner view (owner, 2026-12-19: "All 4: order 1, 4, 3, 2"). Must
  // stay identical to products.ts images[0] so the card, the product page and the OG image all show the
  // same primary view. Never fed.
  "65": "/images/products/portable-retail-showroom/portable-retail-showroom-three-quarter.webp",
  "POC-PRS-3012": "/images/products/portable-retail-showroom/portable-retail-showroom-three-quarter.webp",
  "portable-retail-showroom": "/images/products/portable-retail-showroom/portable-retail-showroom-three-quarter.webp",
  // Resort Reception Cabin — the outside from a front corner (owner, 2026-12-18: "All 4: order 2, 3, 1,
  // 4"). Must stay identical to products.ts images[0] so the card, the product page and the OG image all
  // show the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-23 (see products.ts); the unedited file stays on disk.
  "61": "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter-v2.webp",
  "POC-RRC-2010": "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter-v2.webp",
  "resort-reception-cabin": "/images/products/resort-reception-cabin/resort-reception-cabin-three-quarter-v2.webp",
  // Electrical Control Room Cabin — the front three-quarter view, first in the owner's chosen order
  // (2026-12-19: "All 5: order 2, 3, 4, 5, 1"). Must stay identical to products.ts images[0] so the card,
  // the product page and the OG image all show the same primary view. Never fed.
  // Main image as the cleaned -v2 view since 2026-12-22 (see products.ts); the unedited file stays on disk.
  "64": "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter-v2.webp",
  "POC-ECR-2010": "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter-v2.webp",
  "electrical-control-room-cabin": "/images/products/electrical-control-room-cabin/electrical-control-room-cabin-three-quarter-v2.webp",
  // Portable Glass Office Cabin — the front three-quarter view (owner, 2026-12-23: "2, 1, 4, 3"). Must stay
  // identical to products.ts images[0] so the card, the product page and the OG image all show the same
  // primary view. Never fed.
  "76": "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front-corner.webp",
  "POC-PGO-4010": "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front-corner.webp",
  "portable-glass-office-cabin": "/images/products/portable-glass-office-cabin/portable-glass-office-cabin-front-corner.webp",
  // Portable Restaurant Cabin — the front three-quarter view (owner, 2026-12-24: "2, 1, 3, 4"). Must stay
  // identical to products.ts images[0] so the card, the product page and the OG image all show the same
  // primary view. Never fed.
  "78": "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front-corner.webp",
  "POC-PRC-4012": "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front-corner.webp",
  "portable-restaurant-cabin": "/images/products/portable-restaurant-cabin/portable-restaurant-cabin-front-corner.webp",
  // Portable Cloud Kitchen — the front three-quarter view (2026-12-24). Must stay identical to products.ts
  // images[0] so the card, the product page and the OG image all show the same primary view. Never fed.
  "79": "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front-corner.webp",
  "POC-PCK-2010": "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front-corner.webp",
  "portable-cloud-kitchen": "/images/products/portable-cloud-kitchen/portable-cloud-kitchen-front-corner.webp",
  // Container Coffee Shop — the front three-quarter view (2026-12-24). Must stay identical to products.ts
  // images[0] so the card, the product page and the OG image all show the same primary view. Never fed.
  "77": "/images/products/container-coffee-shop/container-coffee-shop-front-corner.webp",
  "POC-CCS-2010": "/images/products/container-coffee-shop/container-coffee-shop-front-corner.webp",
  "container-coffee-shop": "/images/products/container-coffee-shop/container-coffee-shop-front-corner.webp",
  // Portable Training Room Cabin — the interior with seating facing the display wall (owner, 2026-12-17:
  // "All 4: order 1, 4, 3, 2"). Must stay identical to products.ts images[0] so the card, the product page
  // and the OG image all show the same primary view. Never fed.
  "55": "/images/products/site-induction-training-cabin/site-induction-training-cabin-interior.webp",
  "POC-SITC-3012": "/images/products/site-induction-training-cabin/site-induction-training-cabin-interior.webp",
  "site-induction-training-cabin": "/images/products/site-induction-training-cabin/site-induction-training-cabin-interior.webp",
  // 20ft Storage Container: three-quarter render (issue #100). Must stay identical to products.ts
  // images[0] so the card, page, OG, JSON-LD and feed all show the same primary image.
  "12": "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-three-quarter.webp",
  "POC-CSC-2040": "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-three-quarter.webp",
  "cargo-storage-container-shipping-container": "/images/products/storage-container-corten-steel/20ft-storage-container-corten-steel-three-quarter.webp",
  "14": shippingContainerMain,
  "POC-SC-40HC": shippingContainerMain,
  "shipping-container": shippingContainerMain,
  "shipping-container-for-sale": shippingContainerMain,
  "16": usedShippingContainerDisplay,
  "POC-SC-USED": usedShippingContainerDisplay,
  "used-shipping-container-for-sale": usedShippingContainerDisplay,
  "17": CC_FS_LEAD,
  "POC-CC-FS": CC_FS_LEAD,
  "cargo-container-for-sale": CC_FS_LEAD,
  "18": "/images/products/shipping-container-rental-yard.webp",
  "POC-SC-RENT": "/images/products/shipping-container-rental-yard.webp",
  "shipping-container-rental": "/images/products/shipping-container-rental-yard.webp",
  "15": "/images/products/construction-site-portable-office-site-office.webp",
  "POC-SOC-CSPO": "/images/products/construction-site-portable-office-site-office.webp",
  "construction-site-portable-office": "/images/products/construction-site-portable-office-site-office.webp",
  "19": "/images/products/site-office-container-manufacturers-exterior.webp",
  "POC-SOC-MFR": "/images/products/site-office-container-manufacturers-exterior.webp",
  "site-office-container-manufacturers": "/images/products/site-office-container-manufacturers-exterior.webp",
  "22": LH_STAFF_LEAD,
  "POC-LH-STAFF": LH_STAFF_LEAD,
  "prefabricated-labour-hutments-&-staff-accommodation": LH_STAFF_LEAD,
  "23": prefabPortaCabinCrane,
  /* Was prefabPortaCabinCrane — the SIBLING product's photo, borrowed because this SKU had
     no image of its own. It is what the live Merchant feed was sending as g:image_link. Now
     points at the product's own factory-yard photo. getProductImageById() wins over
     products.ts images[0], so this line is the one that actually decides the feed image. */
  "POC-PC-PREFAB": "/images/products/prefabricated-portable-cabin/prefabricated-portable-cabin-factory-yard.webp",
  "prefab-porta-cabin": prefabPortaCabinCrane,
  "24": LH_WORKER_LEAD,
  "POC-LH-WORKER": LH_WORKER_LEAD,
  "labor-hutments": LH_WORKER_LEAD,
  "25": CABPORT_LEAD,
  "POC-PC-CABPORT": CABPORT_LEAD,
  "cabin-portable": CABPORT_LEAD,
  "26": "/images/products/security-cabin-residential-gate.webp",
  "POC-SC-SECAB": "/images/products/security-cabin-residential-gate.webp",
  "security-cabin": "/images/products/security-cabin-residential-gate.webp",
  "27": cabinsInOfficeModern,
  "POC-CO-CABIN": cabinsInOfficeModern,
  "cabins-in-office": cabinsInOfficeModern,
  "28": steelPortableOfficeContainerCrane,
  "POC-SOC-SPOC": steelPortableOfficeContainerCrane,
  "steel-portable-office-container": steelPortableOfficeContainerCrane,
  // Used 20 ft as-is container: the first gallery image, a labelled "Concept view" (owner, 2026-12-08;
  // products.ts id 29). The old crane file stays: seoPromotions.ts and the Bangalore promotion use it.
  "29": "/images/products/used-20ft-shipping-container-as-is-concept-three-quarter.webp",
  "POC-SC-KRMG": "/images/products/used-20ft-shipping-container-as-is-concept-three-quarter.webp",
  "used-20ft-shipping-container-as-is-grade": "/images/products/used-20ft-shipping-container-as-is-concept-three-quarter.webp",
  "30": "/images/products/shipping-container-krishnagiri-storage.webp",
  "POC-SC-KRSH": "/images/products/shipping-container-krishnagiri-storage.webp",
  "refurbished-20ft-shipping-container-premium": "/images/products/shipping-container-krishnagiri-storage.webp",
  "31": "/images/products/shipping-container-sipcot-yard.webp",
  "POC-SC-SIPCOT": "/images/products/shipping-container-sipcot-yard.webp",
  "refurbished-20ft-shipping-container-industrial": "/images/products/shipping-container-sipcot-yard.webp",
  "32": "/images/products/shipping-container-chennai-port.webp",
  "POC-SC-CHN": "/images/products/shipping-container-chennai-port.webp",
  "used-20ft-shipping-container-wind-water-tight": "/images/products/shipping-container-chennai-port.webp",
  "33": "/images/products/shipping-container-narsapura-yard.webp",
  "POC-SC-NRSP": "/images/products/shipping-container-narsapura-yard.webp",
  "refurbished-20ft-shipping-container": "/images/products/shipping-container-narsapura-yard.webp",
  "34": "/images/products/shipping-container-peenya-industrial.webp",
  "POC-SC-PNYA": "/images/products/shipping-container-peenya-industrial.webp",
  "used-20ft-shipping-container-cargo-worthy": "/images/products/shipping-container-peenya-industrial.webp",
  "35": cargoStorageContainersMain,
  "POC-CSC-GUIDE": cargoStorageContainersMain,
  "cargo-storage-containers": cargoStorageContainersMain,
  "36": cargoContainersMain,
  "POC-CC-GUIDE": cargoContainersMain,
  "cargo-containers": cargoContainersMain,
  "37": cargoStorageContainersPinkMain,
  "POC-CSC-PINK": cargoStorageContainersPinkMain,
  "cargo-storage-containers-pink": cargoStorageContainersPinkMain,
  "38": "/images/products/cargo-shipping-container-main.webp",
  "POC-SC-CARGO": "/images/products/cargo-shipping-container-main.webp",
  "cargo-shipping-container": "/images/products/cargo-shipping-container-main.webp",
  // 60 × 24 ft G+1 Workmen Accommodation: the first gallery image, AI-generated (owner, 2026-12-13).
  "39": "/images/products/workmen-accommodation-60x24-g1-three-quarter.webp",
  "POC-WA-G1": "/images/products/workmen-accommodation-60x24-g1-three-quarter.webp",
  "workmen-accommodation": "/images/products/workmen-accommodation-60x24-g1-three-quarter.webp",
  "40": "/images/products/labour-colony-aerial-main.png",
  "POC-LC-PREFAB": "/images/products/labour-colony-aerial-main.png",
  "labour-colony": "/images/products/labour-colony-aerial-main.png",
  // Public-path strings (not bundled imports) — the pattern products 7/9/10/11 already use.
  "42": "/images/products/container-site-office-main.webp",
  "POC-CSO-4010": "/images/products/container-site-office-main.webp",
  "container-site-office": "/images/products/container-site-office-main.webp",
  "43": "/images/products/marketing-office-main.webp",
  "POC-MO-CNTR": "/images/products/marketing-office-main.webp",
  "marketing-office": "/images/products/marketing-office-main.webp",
  "44": "/images/products/prefab-marketing-office-main.webp",
  "POC-PMO-165": "/images/products/prefab-marketing-office-main.webp",
  "prefab-marketing-office": "/images/products/prefab-marketing-office-main.webp",
};

// Get image for a specific product
export const getProductImageById = (productId: string, sku?: string): string | null => {
  const image = productImages[productId] ?? (sku ? productImages[sku] : undefined);
  if (!image) return null;
  return resolveImageUrl(image);
};

// Get image for a category (fallback)
export const getProductImage = (categorySlug: string): string => {
  return resolveImageUrl(categoryImages[categorySlug]) || resolveImageUrl(portableCabin);
};

// Get the best available image for a product
export const getBestProductImage = (
  productId: string,
  categorySlug: string,
  // Accepts a path string OR a static image import ({ src }). The body already
  // normalises via resolveImageUrl(), so this only widens the type to match what
  // callers pass (product.images[0] is Array<string | { src }>). Fixing it here fixes
  // every call site — ProductCard, FeaturedProducts and the [slug] page — at once.
  existingImage?: string | { src: string },
  sku?: string
): string => {
  // First, check for product-specific image
  const productSpecificImage = getProductImageById(productId, sku);
  if (productSpecificImage) return productSpecificImage;
  
  // Then, check if there's an existing valid image (not placeholder)
  const resolvedExisting = resolveImageUrl(existingImage);
  if (resolvedExisting && !resolvedExisting.includes("placeholder")) {
    return resolvedExisting;
  }
  
  // Finally, fall back to category image
  return getProductImage(categorySlug);
};
