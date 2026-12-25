/**
 * MERCHANT BASELINE: what every product in the Google Merchant feed looks like and costs, as data.
 *
 * merchantLiveOffers.test.ts pins WHICH products are fed. This pins WHAT each of them is: its feed
 * entry, commerce record, page content, image files and the amount checkout charges in every zone.
 * One JSON file per SKU in scripts/ci/baseline/merchant/, so an approved change to one product
 * touches one file and two approved changes never conflict.
 *
 * src/data/merchantBaseline.test.ts compares the code with these files on every PR. The command line
 * (scripts/merchant-baseline.ts) prints the differences and records an approved one.
 *
 * Nothing is re-implemented here: the feed comes from the real route and the totals from the same
 * computeTotals() that the cart, checkout and the Razorpay order use.
 */
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { GET as merchantFeedGET } from "../../app/api/merchant-feed/route";
import { getCommerce, PRODUCT_COMMERCE } from "@/data/productCommerce";
import { getProductById, getProductDetailPath, getVariantProduct } from "@/data/products";
import { getProductSEO } from "@/data/productSEO";
import {
  DISPATCH_BUSINESS_DAYS_FEED,
  DISPATCH_WORKING_DAYS,
  INSTALLATION,
  INSTALLATION_NOT_COVERED,
  INSTALLATION_SCOPE,
  SHIPPING_ZONES,
} from "@/data/shippingZones";
import { GST_RATE } from "@/lib/pricing/gst";
import { computeTotals } from "@/lib/pricing/orderTotals";
import { resolveImageUrl } from "@/utils/resolveImageUrl";

export type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

export const BASELINE_DIR = "scripts/ci/baseline/merchant";
/** Charges and terms every fed product shares; it has its own file beside the SKUs. */
export const SHARED_KEY = "_shared";

/** One serviceable PIN per zone, in SHIPPING_ZONES order. */
const ZONE_PINS: Readonly<Record<string, string>> = {
  "zone-1": "560001",
  "zone-2": "570001",
  "zone-3": "500001",
  "zone-4": "110001",
};

const sha256 = (data: string | Buffer) => createHash("sha256").update(data).digest("hex");
/** Drops undefined values and class instances, so the result equals what the JSON file reads back. */
const plain = (value: unknown): Json => JSON.parse(JSON.stringify(value ?? null)) as Json;

function findAsset(fileName: string, dir = "src/assets"): string | undefined {
  if (!existsSync(dir)) return undefined;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const hit = findAsset(fileName, path);
      if (hit) return hit;
    } else if (entry.name === fileName) return path;
  }
  return undefined;
}

/** The SHA-256 of the file behind an image URL, so a picture replaced under the same name is caught. */
function imageSha(url: string): string {
  const path = decodeURIComponent(url.replace(/^https?:\/\/[^/]+/, "").replace(/\?.*$/, ""));
  const bundled = path.match(/^\/_next\/static\/media\/(.+)\.[a-f0-9]{8}\.(\w+)$/);
  const file = bundled ? findAsset(`${bundled[1]}.${bundled[2]}`) : join("public", path);
  return file && existsSync(file) ? sha256(readFileSync(file)) : "FILE NOT FOUND";
}

const unescapeXml = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

/** Every element of a feed item except <g:shipping>, which is identical for all items (see SHARED_KEY). */
function feedFields(item: string): { fields: JsonObject; shipping: string } {
  const shipping = [...item.matchAll(/<g:shipping>[\s\S]*?<\/g:shipping>/g)].map((m) => m[0]).join("\n");
  const rest = item.replace(/<g:shipping>[\s\S]*?<\/g:shipping>/g, "");
  const fields: JsonObject = {};
  for (const [, tag, body] of rest.matchAll(/<([\w:]+)>([\s\S]*?)<\/\1>/g)) {
    const value = unescapeXml(body.trim());
    const seen = fields[tag];
    if (seen === undefined) fields[tag] = value;
    else fields[tag] = Array.isArray(seen) ? [...seen, value] : [seen, value];
  }
  return { fields, shipping };
}

function charges(productId: string): JsonObject {
  const out: JsonObject = {};
  for (const zone of SHIPPING_ZONES) {
    const pincode = ZONE_PINS[zone.id];
    if (!pincode) throw new Error(`merchantBaseline: add a PIN code for ${zone.id} to ZONE_PINS`);
    for (const wantsInstallation of [false, true]) {
      const t = computeTotals({ items: [{ productId, quantity: 1 }], pincode, wantsInstallation });
      out[`${zone.id}, PIN ${pincode}${wantsInstallation ? ", with installation" : ""}`] = {
        item: t.itemsSubtotal,
        shipping: t.shipping,
        installation: t.installation,
        amountPaise: t.amountPaise,
        payable: t.payable,
      };
    }
  }
  const two = computeTotals({ items: [{ productId, quantity: 2 }], pincode: "560001" });
  out["two units, PIN 560001"] = { amountPaise: two.amountPaise, payable: two.payable, quotationRequired: two.quotationRequired };
  return out;
}

/** The current state of the code: one entry per fed SKU, plus SHARED_KEY. */
export async function collectMerchantBaseline(): Promise<Map<string, JsonObject>> {
  const xml = await merchantFeedGET().text();
  const out = new Map<string, JsonObject>();
  const shippingBlocks = new Set<string>();

  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const { fields, shipping } = feedFields(item);
    shippingBlocks.add(shipping);
    const sku = String(fields["g:id"]);
    const commerce = PRODUCT_COMMERCE.find((c) => c.sku === sku);
    const product = commerce && (getProductById(commerce.id) ?? getVariantProduct(commerce.id));
    if (!commerce || !product) throw new Error(`merchantBaseline: ${sku} is fed but has no product record`);

    const { note: _internalNote, ...record } = getCommerce(commerce.id) ?? commerce;
    const gallery = product.images.map((image) => resolveImageUrl(image));
    const fedImages = [fields["g:image_link"], fields["g:additional_image_link"]].flat().filter((u): u is string => typeof u === "string");
    out.set(sku, {
      feed: fields,
      commerce: plain(record),
      page: plain({
        path: getProductDetailPath(product),
        name: product.name,
        category: product.categorySlug,
        shortDescription: product.shortDescription,
        description: product.description,
        specifications: product.specifications,
        features: product.features,
        images: gallery,
        inStock: product.inStock,
        seo: getProductSEO(product.id, product.name),
      }),
      imageFiles: Object.fromEntries([...new Set([...fedImages, ...gallery])].sort().map((url) => [url, imageSha(url)])),
      checkout: charges(commerce.id),
    });
  }

  if (shippingBlocks.size !== 1) {
    throw new Error(`merchantBaseline: the feed carries ${shippingBlocks.size} different delivery tables; it must carry one`);
  }
  out.set(SHARED_KEY, plain({
    gstRate: GST_RATE,
    dispatchWorkingDays: DISPATCH_WORKING_DAYS,
    dispatchBusinessDays: DISPATCH_BUSINESS_DAYS_FEED,
    installation: INSTALLATION,
    installationScope: INSTALLATION_SCOPE,
    installationNotCovered: INSTALLATION_NOT_COVERED,
    shippingZones: SHIPPING_ZONES,
    feedShippingSha256: sha256([...shippingBlocks][0]),
  }) as JsonObject);
  return out;
}

/** The recorded state. */
export function readMerchantBaseline(dir = BASELINE_DIR): Map<string, JsonObject> {
  const out = new Map<string, JsonObject>();
  if (!existsSync(dir)) return out;
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
    out.set(file.slice(0, -".json".length), JSON.parse(readFileSync(join(dir, file), "utf8")) as JsonObject);
  }
  return out;
}

const isObject = (v: Json | undefined): v is JsonObject => typeof v === "object" && v !== null && !Array.isArray(v);
const show = (v: Json | undefined) => {
  if (v === undefined) return "(absent)";
  const s = JSON.stringify(v);
  return s.length > 160 ? `${s.slice(0, 157)}...` : s;
};

function diffValue(path: string, was: Json | undefined, now: Json | undefined, out: string[]): void {
  if (JSON.stringify(was) === JSON.stringify(now)) return;
  if (isObject(was) && isObject(now)) {
    // By key, so the same content in another key order is no difference.
    for (const key of new Set([...Object.keys(was), ...Object.keys(now)])) diffValue(`${path} > ${key}`, was[key], now[key], out);
    return;
  }
  if (Array.isArray(was) && Array.isArray(now)) {
    if (was.length !== now.length) out.push(`${path}: ${was.length} entries, now ${now.length}`);
    for (let i = 0; i < Math.max(was.length, now.length); i++) diffValue(`${path}[${i}]`, was[i], now[i], out);
    return;
  }
  out.push(`${path}: was ${show(was)}, now ${show(now)}`);
}

/** Every difference, as readable lines. Empty means every protected product is exactly as recorded. */
export function diffMerchantBaseline(was: Map<string, JsonObject>, now: Map<string, JsonObject>): string[] {
  const out: string[] = [];
  for (const [sku, entry] of was) {
    const current = now.get(sku);
    if (current) diffValue(sku, entry, current, out);
    else out.push(`${sku}: was in the Merchant feed and is not any more`);
  }
  for (const sku of now.keys()) if (!was.has(sku)) out.push(`${sku}: is in the Merchant feed but has no baseline file`);
  return out;
}
