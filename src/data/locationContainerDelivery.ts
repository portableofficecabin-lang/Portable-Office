/**
 * LOCAL DELIVERY LINE for the location shipping-container product pages (Krishnagiri, SIPCOT,
 * Chennai, Narsapura, Peenya).
 *
 * Each page names the places it serves. Whether delivery to a place is free or charged is NOT
 * written by hand: it is read from the zone table checkout charges from (src/data/shippingZones.ts,
 * via resolveShippingZone), using one real PIN code per place. So a page can never call a place
 * "free delivery" that checkout would charge for, and when the owner changes the zones the
 * sentence follows on its own.
 *
 * No rupee figure is printed: the charged zones say only what OTHER_ZONES_LINE already says
 * (charged by zone, shown at checkout before payment), so the product price stays the only ₹
 * amount on these pages.
 */
import { resolveShippingZone } from "@/data/shippingZones";

export interface DeliveryPlace {
  /** The place as the page names it. */
  name: string;
  /** One real 6-digit PIN code in that place: used only to look up its delivery zone. */
  pincode: string;
}

/**
 * The places each location container page names in its opening copy, keyed by product id. The
 * PIN code is the place's own (head post office or the estate's), and is never printed: only its
 * first three digits appear, and only for a free-delivery place. A place with its own
 * shipping-container city page is never listed (one product × place intent per page; tested).
 */
export const LOCATION_CONTAINER_PLACES: Readonly<Record<string, readonly DeliveryPlace[]>> = {
  // Refurbished 20 ft (Premium), /products/refurbished-20ft-shipping-container-premium. Dharmapuri
  // has its own shipping-container page, so it is linked to rather than named here.
  "30": [
    { name: "Krishnagiri", pincode: "635001" },
    { name: "Rayakottai", pincode: "635116" },
    { name: "Bargur", pincode: "635104" },
  ],
  // Refurbished 20 ft (Industrial), /products/refurbished-20ft-shipping-container-industrial.
  "31": [
    { name: "SIPCOT Hosur", pincode: "635126" },
    { name: "Sriperumbudur", pincode: "602105" },
    { name: "Oragadam", pincode: "602105" },
    { name: "Irungattukottai", pincode: "602117" },
    { name: "Gummidipoondi", pincode: "601201" },
    { name: "Ranipet", pincode: "632401" },
  ],
  // Used 20 ft WWT, /products/used-20ft-shipping-container-wind-water-tight.
  "32": [
    { name: "Chennai", pincode: "600001" },
    { name: "Ennore", pincode: "600057" },
    { name: "Kattupalli", pincode: "600120" },
  ],
  // Refurbished 20 ft, /products/refurbished-20ft-shipping-container (Narsapura).
  "33": [
    { name: "Narsapura", pincode: "563133" },
    { name: "Vemgal", pincode: "563157" },
    { name: "Malur", pincode: "563130" },
    { name: "Kolar", pincode: "563101" },
  ],
  // Used 20 ft cargo-worthy, /products/used-20ft-shipping-container-cargo-worthy (Peenya).
  // Jalahalli West has its own shipping-container page, so Jalahalli is not named here.
  "34": [
    { name: "Peenya", pincode: "560058" },
    { name: "Dasarahalli", pincode: "560057" },
    { name: "Nagasandra", pincode: "560073" },
  ],
};

/** "A", "A and B", "A, B and C" (or "A, B or C" with conjunction "or"). */
function listOf(items: string[], conjunction: "and" | "or" = "and"): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${conjunction} ${items[items.length - 1]}`;
}

export interface LocationDeliverySplit {
  free: DeliveryPlace[];
  charged: DeliveryPlace[];
}

/** Splits the places into checkout's free zone and every charged zone. Throws on a bad PIN code. */
export function splitByDeliveryCharge(places: readonly DeliveryPlace[]): LocationDeliverySplit {
  const split: LocationDeliverySplit = { free: [], charged: [] };
  for (const place of places) {
    const zone = resolveShippingZone(place.pincode);
    if (!zone) throw new Error(`locationContainerDelivery: "${place.pincode}" (${place.name}) is not a 6-digit PIN code`);
    (zone.rate === 0 ? split.free : split.charged).push(place);
  }
  return split;
}

/**
 * One or two sentences, e.g. "Delivery is free to Krishnagiri and Rayakottai (PIN codes beginning
 * 635). Transport to Dharmapuri is charged by delivery zone and shown at checkout before you pay."
 */
export function locationDeliveryLine(places: readonly DeliveryPlace[]): string {
  const { free, charged } = splitByDeliveryCharge(places);
  const sentences: string[] = [];
  if (free.length > 0) {
    const prefixes = [...new Set(free.map((p) => p.pincode.slice(0, 3)))];
    sentences.push(
      `Delivery is free to ${listOf(free.map((p) => p.name))} (PIN codes beginning ${listOf(prefixes, "or")}).`,
    );
  }
  if (charged.length > 0) {
    sentences.push(
      `Transport to ${listOf(charged.map((p) => p.name))} is charged by delivery zone and shown at checkout before you pay.`,
    );
  }
  return sentences.join(" ");
}

/** The delivery line for a location container page, by product id. */
export function locationContainerDeliveryLine(productId: string): string {
  const places = LOCATION_CONTAINER_PLACES[productId];
  if (!places) throw new Error(`locationContainerDelivery: no places recorded for product ${productId}`);
  return locationDeliveryLine(places);
}
