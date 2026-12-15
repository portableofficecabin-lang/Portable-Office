"use client";

import { useEffect } from "react";
import { mountGcrOptIn, type GcrDocument, type GcrOptInPayload, type GcrWindow } from "@/lib/reviews/googleCustomerReviews";

/**
 * Google Customer Reviews survey opt-in for ONE verified order. Renders nothing of its own: Google
 * draws its dialog over the order confirmation screen. Mount it only with a payload from
 * buildGcrOptIn(), which is null while the programme is off.
 */
export function GoogleCustomerReviewsOptIn({ payload }: { payload: GcrOptInPayload }) {
  useEffect(() => {
    mountGcrOptIn(payload, window as unknown as GcrWindow, document as unknown as GcrDocument);
  }, [payload]);
  return null;
}
