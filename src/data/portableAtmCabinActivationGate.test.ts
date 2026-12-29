// The Portable ATM Cabin's production activation gate (src/test/activationGate.ts). This process is switched off,
// as production is: the listing is the #558 enquiry-only release, so the gate requires nothing today. The change
// that sells it online or feeds it without the test switch fails here until every owner confirmation below is
// recorded and the confirmed primary image leads the page, the card and the feed.
import { describe, it, expect } from "vitest";
import {
  PRODUCTION_ACTIVATION_APPROVAL,
  activationGateFailures,
  pendingActivationItems,
  type ActivationGateInput,
  type OwnerConfirmation,
} from "../test/activationGate";
import { getProductById } from "./products";
import { feedEligible, isPurchasable } from "./productCommerce";
import { getBestProductImage } from "./productImages";
import { MERCHANT_BATCH_SKUS, MERCHANT_LIVE_SKUS } from "./merchantLiveOffers";
import { feedImageDropsFor } from "./merchantFeedPolicy";
import { isConversionCandidate, isConversionCandidateActive } from "@/lib/commerce/conversionActivation";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ID = "80";
const SKU = "POC-ATM-0808";

/**
 * The conditions of the owner's approval of 2026-12-25 for this product ("FINAL APPROVAL — PORTABLE ATM CABIN
 * (#558) RELEASE AND MERCHANT CONVERSION": "Do not activate an ineligible or incomplete Merchant listing"), and
 * the owner's approval of the activation itself. Fill one in only from the owner's confirmation, with its date.
 */
const CONFIRMATIONS: Record<string, OwnerConfirmation> = {
  // §6: a genuine, accurate primary product image that shows no excluded ATM equipment or misleading bank
  // branding, consistent with the specifications and included items. detail = its served path.
  primaryPhoto: null,
  // §3: the standard manufacturing specifications (door hardware, front shutter, steel sections, threshold ramp,
  // machine bay depth), so the rows still marked proposed can be stated; §2's dispatch window is feasible.
  manufacturingSpecifications: null,
  // §2: the actual dispatch location.
  dispatchLocation: null,
  // §5: the transport vehicle for one 8 × 8 ft cabin, and the zone charges (or the reported freight adjustment).
  vehicleAndFreight: null,
  // §7: Add to Cart, Buy Now, guest checkout, GST, transport, order creation, gateway, webhook and confirmation,
  // verified in test mode, and the production payment settings.
  paymentFunctionality: null,
  // The payment provider's written per-payment limit covers the order total (cards and net banking; UPI's limit
  // is below ₹1,19,180).
  razorpayLimit: null,
  // §11: the 1024 px horizontal scrolling of the buy box is resolved, at 320, 375, 768, 1024, 1280 and 1440 px.
  responsiveLayout: null,
  // The owner's approval of the production activation, a separate operation from this candidate.
  [PRODUCTION_ACTIVATION_APPROVAL]: null,
};

/**
 * The two views that show an ATM machine and signage lettering, which the standard price leaves out (§3, §6), so
 * neither can be the primary image. The back view (portable-atm-cabin-back.webp) is not ruled out here: whether
 * it, or a new image, leads is the owner's confirmation of primaryPhoto.
 */
const RULED_OUT_VIEWS = [
  "/images/products/portable-atm-cabin/portable-atm-cabin-front-corner.webp",
  "/images/products/portable-atm-cabin/portable-atm-cabin-front.webp",
];

const product = getProductById(ID)!;
const pathOf = (image: string | { src: string }) => (typeof image === "string" ? image : image.src);
/** The feed's primary image: the first gallery image left after this SKU's feed image drops (the feed route's rule). */
const feedPrimary = (): string | undefined => {
  const drops = feedImageDropsFor(SKU);
  return product.images.map(pathOf).find((url) => !url.includes("placeholder") && !drops.some((frag) => url.includes(frag)));
};
const gate = (): ActivationGateInput => ({
  soldOnlineOrFed:
    isPurchasable(ID) || feedEligible().some((c) => c.id === ID) || MERCHANT_BATCH_SKUS.has(SKU) || MERCHANT_LIVE_SKUS.has(SKU),
  confirmations: CONFIRMATIONS,
  primaryImageCondition: "primaryPhoto",
  primaryImages: [
    pathOf(product.images[0]),
    getBestProductImage(ID, product.categorySlug, product.images[0], SKU),
    feedPrimary() ?? "(no feed image left)",
  ],
  ruledOutPrimaryImages: RULED_OUT_VIEWS,
});

/** Every non-test source file under src/ and app/, relative to the repo root. */
const sourceFiles = (dir: string): string[] =>
  readdirSync(join(process.cwd(), dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (statSync(join(process.cwd(), rel)).isDirectory()) return sourceFiles(rel);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [rel] : [];
  });

describe("Portable ATM Cabin: its reads of the shared conversion switch", () => {
  // portableAtmCabin.test.ts pins its registry line; this pins where its switched wording is chosen, so a merge
  // that drops or adds a reader fails here.
  it("is read by the switch only in the three data files the shared switch allows", () => {
    const readers = [...sourceFiles("src"), ...sourceFiles("app")].filter((f) =>
      readFileSync(join(process.cwd(), f), "utf8").includes(`isConversionCandidateActive("${SKU}")`),
    );
    expect(readers.sort()).toEqual(["src/data/merchantLiveOffers.ts", "src/data/productSEO.ts", "src/data/products.ts"]);
  });
});

describe("Portable ATM Cabin: the production activation gate", () => {
  it("holds today: a switched-off process neither sells it online nor feeds it", () => {
    expect(isConversionCandidate(SKU)).toBe(true);
    expect(isConversionCandidateActive(SKU)).toBe(false);
    expect(gate().soldOnlineOrFed).toBe(false);
    expect(activationGateFailures(gate())).toEqual([]);
  });

  it("would stop an activation today: no owner confirmation is recorded yet, and a view showing the ATM machine leads", () => {
    expect(feedPrimary()).toBe(RULED_OUT_VIEWS[0]);
    expect(pendingActivationItems(gate())).toEqual([
      "primaryPhoto: no owner confirmation recorded",
      "manufacturingSpecifications: no owner confirmation recorded",
      "dispatchLocation: no owner confirmation recorded",
      "vehicleAndFreight: no owner confirmation recorded",
      "paymentFunctionality: no owner confirmation recorded",
      "razorpayLimit: no owner confirmation recorded",
      "responsiveLayout: no owner confirmation recorded",
      "productionActivationApproval: no owner confirmation recorded",
      `primary image ruled out: ${RULED_OUT_VIEWS[0]}`,
    ]);
    expect(activationGateFailures({ ...gate(), soldOnlineOrFed: true })).toEqual(pendingActivationItems(gate()));
  });
});
