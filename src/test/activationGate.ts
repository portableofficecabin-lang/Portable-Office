/**
 * The production activation gate of a Merchant conversion candidate (src/lib/commerce/conversionActivation.ts).
 *
 * A candidate is enquiry-only everywhere but a verified isolated test environment. Its production activation is
 * a later change that makes it sold online without the switch (its record no longer depends on it, or it leaves
 * CONVERSION_CANDIDATES). Each candidate's gate test runs in a switched-off process and asks
 * activationGateFailures():
 * - while the product is neither sold online nor fed there, nothing is required, so the branch stays green;
 * - once it is, every condition its owner's approval names must carry the owner's confirmation, with its date,
 *   and its primary image must be the confirmed one and none of the images the approval rules out.
 * So an activation change cannot skip them. A confirmation is filled in only from the owner's own record.
 * Every product also needs PRODUCTION_ACTIVATION_APPROVAL, the owner's dated approval of the activation itself
 * (a separate, explicitly approved operation): it is required even where a product's list leaves it out.
 * Pure: no product or catalogue imports, like conversionActivation.ts.
 */

/** The condition every product needs: the owner's approval of the production activation itself. */
export const PRODUCTION_ACTIVATION_APPROVAL = "productionActivationApproval";

/** The owner's confirmation of one activation condition, or null until it is recorded. */
export type OwnerConfirmation = { readonly confirmedOn: string; readonly detail: string } | null;

export interface ActivationGateInput {
  /** True when this switched-off process sells the product online or feeds it. */
  readonly soldOnlineOrFed: boolean;
  /** Every condition the owner's approval names, keyed by a short name (PRODUCTION_ACTIVATION_APPROVAL is added if absent). */
  readonly confirmations: Readonly<Record<string, OwnerConfirmation>>;
  /** The condition whose detail is the served path of the confirmed primary image. */
  readonly primaryImageCondition: string;
  /** The primary image as the page, the card and the feed (after its image drops) use it today. */
  readonly primaryImages: readonly string[];
  /** Images the approval rules out as the primary image. */
  readonly ruledOutPrimaryImages: readonly string[];
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Everything still standing between the product and its activation, whatever its state today. */
export function pendingActivationItems(input: ActivationGateInput): string[] {
  const pending: string[] = [];
  if (!(input.primaryImageCondition in input.confirmations)) pending.push(`${input.primaryImageCondition}: not a listed condition`);
  const conditions: Record<string, OwnerConfirmation> = { ...input.confirmations };
  if (!(PRODUCTION_ACTIVATION_APPROVAL in conditions)) conditions[PRODUCTION_ACTIVATION_APPROVAL] = null;
  for (const [condition, confirmation] of Object.entries(conditions)) {
    if (!confirmation || !ISO_DATE.test(confirmation.confirmedOn) || confirmation.detail.trim() === "") {
      pending.push(`${condition}: no owner confirmation recorded`);
    }
  }
  const photo = input.confirmations[input.primaryImageCondition]?.detail;
  for (const image of new Set(input.primaryImages)) {
    if (input.ruledOutPrimaryImages.includes(image)) pending.push(`primary image ruled out: ${image}`);
    else if (photo && image !== photo) pending.push(`primary image is not the confirmed one: ${image}`);
  }
  return pending;
}

/** What stops the product being sold online or fed: nothing while it is neither. */
export function activationGateFailures(input: ActivationGateInput): string[] {
  return input.soldOnlineOrFed ? pendingActivationItems(input) : [];
}
