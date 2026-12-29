import { describe, it, expect } from "vitest";
import { PRODUCTION_ACTIVATION_APPROVAL, activationGateFailures, pendingActivationItems, type ActivationGateInput } from "./activationGate";

const CONCEPT = "/images/products/example/concept-front.webp";
const PHOTO = "/images/products/example/standard-package.webp";
const confirmed = (detail: string) => ({ confirmedOn: "2027-01-05", detail });

const allConfirmed: ActivationGateInput = {
  soldOnlineOrFed: true,
  confirmations: {
    primaryPhoto: confirmed(PHOTO),
    dispatchLocation: confirmed("the factory the owner names"),
    [PRODUCTION_ACTIVATION_APPROVAL]: confirmed("the owner's approval of this activation"),
  },
  primaryImageCondition: "primaryPhoto",
  primaryImages: [PHOTO, PHOTO],
  ruledOutPrimaryImages: [CONCEPT],
};

describe("the production activation gate of a conversion candidate", () => {
  it("requires nothing while the product is neither sold online nor fed", () => {
    const today: ActivationGateInput = {
      ...allConfirmed,
      soldOnlineOrFed: false,
      confirmations: { primaryPhoto: null, dispatchLocation: null },
      primaryImages: [CONCEPT],
    };
    expect(activationGateFailures(today)).toEqual([]);
    expect(pendingActivationItems(today)).toEqual([
      "primaryPhoto: no owner confirmation recorded",
      "dispatchLocation: no owner confirmation recorded",
      "productionActivationApproval: no owner confirmation recorded",
      `primary image ruled out: ${CONCEPT}`,
    ]);
  });

  it("lets a product be sold online or fed once every condition is confirmed and the confirmed photo leads", () => {
    expect(activationGateFailures(allConfirmed)).toEqual([]);
  });

  it("stops an activation that skips a confirmation, dates one badly or leaves it empty", () => {
    expect(activationGateFailures({ ...allConfirmed, confirmations: { ...allConfirmed.confirmations, dispatchLocation: null } })).toEqual([
      "dispatchLocation: no owner confirmation recorded",
    ]);
    expect(
      activationGateFailures({ ...allConfirmed, confirmations: { ...allConfirmed.confirmations, dispatchLocation: { confirmedOn: "soon", detail: "x" } } }),
    ).toEqual(["dispatchLocation: no owner confirmation recorded"]);
    expect(
      activationGateFailures({ ...allConfirmed, confirmations: { ...allConfirmed.confirmations, dispatchLocation: { confirmedOn: "2027-01-05", detail: " " } } }),
    ).toEqual(["dispatchLocation: no owner confirmation recorded"]);
  });

  it("always requires the owner's approval of the activation itself, even where a product's list leaves it out", () => {
    const { [PRODUCTION_ACTIVATION_APPROVAL]: _approval, ...readinessOnly } = allConfirmed.confirmations;
    expect(_approval).not.toBeNull();
    expect(activationGateFailures({ ...allConfirmed, confirmations: readinessOnly })).toEqual([
      "productionActivationApproval: no owner confirmation recorded",
    ]);
  });

  it("stops an activation led by a ruled-out image, or by any image but the confirmed photo", () => {
    expect(activationGateFailures({ ...allConfirmed, primaryImages: [CONCEPT, PHOTO] })).toEqual([`primary image ruled out: ${CONCEPT}`]);
    const other = "/images/products/example/other.webp";
    expect(activationGateFailures({ ...allConfirmed, primaryImages: [other] })).toEqual([`primary image is not the confirmed one: ${other}`]);
    expect(activationGateFailures({ ...allConfirmed, primaryImageCondition: "photo" })).toEqual(["photo: not a listed condition"]);
  });
});
