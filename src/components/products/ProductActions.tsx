"use client";

import { useRouter } from "next/navigation";
import { MessageCircle, Phone, ShoppingCart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ShippingDeliveryModal } from "@/components/products/ShippingDeliveryModal";
import { useCart } from "@/contexts/CartContext";
import { getCommerce, isPurchasable, offerProductIdFor } from "@/data/productCommerce";
import { COMPANY } from "@/lib/company";
import type { Product } from "@/data/products";

// ShippingDeliveryModal is kept statically imported because it renders an inline
// trigger button that must be present in the SSR HTML (deferring it would pop the
// button in after hydration and shift the content below — a CLS risk).

// Client island for the product CTAs (cart is client-only). Kept minimal so the
// surrounding product content stays server-rendered.
export function ProductActions({
  product,
  showWarranty = true,
}: {
  product: Product;
  /** Passed to the Shipping & Delivery modal; false hides its Warranty tab (see the modal). */
  showWarranty?: boolean;
}) {
  const { addToCart } = useCart();
  const router = useRouter();

  // The SAME predicate that gates the fixed price on the page, the JSON-LD `offers` block and
  // Merchant feed inclusion. A product a customer cannot actually buy at the listed price must
  // never show Add to Cart — that is the mismatch that got the account suspended.
  // The id actually bought: the product itself, or — on a location page that sells another
  // product's offer (offerProductIdFor) — that product, so the cart line, checkout and Razorpay
  // order are that product at its own price. Identical to product.id for every other product.
  const offerId = offerProductIdFor(product.id);
  const purchasable = isPurchasable(offerId);
  // A built-to-brief project (kind "custom" — the Container Cafe & Restaurant) gets its delivery
  // terms and timeline in the written quotation. The shared modal states fixed ones (7–14 working
  // days, free delivery within 50 km, a damage-free guarantee, a 1–2 day installation), which this
  // page must not promise, so it is not offered there. Every other SKU is unchanged.
  const showShippingTerms = getCommerce(product.id)?.kind !== "custom";

  return (
    <>
      {/* Phones (below sm) stack the buttons in a column; from sm up they sit side by side. The
          buttons grow with `sm:flex-1`, never a bare `flex-1`: in the column, flex-1's 0 basis
          overrides the large button's h-12, which squashed Buy Now, Add to Cart and WhatsApp Us to
          about 24 px while Call Us stayed 48 px (owner decision D6, 2026-12-24). Styling only. */}
      <div className="flex flex-col sm:flex-row gap-4 mb-4">
        {purchasable ? (
          /* Buying is a real path for this SKU: fixed price, in stock, payable in full.
             The buy path is the only primary CTA — no quote button beside it. Buy Now
             adds the item and goes straight to the cart (which owns quantity and
             checkout); Add to Cart stays on the page and raises the toast. */
          <>
            <Button
              variant="accent"
              size="lg"
              className="sm:flex-1"
              onClick={async () => {
                await addToCart(offerId);
                router.push("/cart");
              }}
            >
              <Zap className="mr-2 h-5 w-5" />
              Buy Now
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="sm:flex-1"
              onClick={() => addToCart(offerId)}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
          </>
        ) : (
          /* Quote-only SKU (made-to-order, rental, service/guide/location page, or a price the
             owner has not confirmed). No cart CTA — there is no price to charge. The owner-chosen
             path is direct contact: WhatsApp (primary) + the Call button below. */
          <Button variant="accent" size="lg" className="sm:flex-1" asChild>
            <a
              href={`${COMPANY.whatsapp.url}?text=${encodeURIComponent(`Hi, I'm interested in ${product.name}`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="mr-2 h-5 w-5" />
              WhatsApp Us
            </a>
          </Button>
        )}
        <Button variant="outline" size="lg" asChild>
          <a href="tel:+919731897976">
            <Phone className="mr-2 h-5 w-5" />
            Call Us
          </a>
        </Button>
      </div>
      {showShippingTerms && (
        <div className="mb-8">
          {/* A purchasable SKU's transport is priced by PIN-code zone at checkout, so the modal
              states the checkout terms; quote-only SKUs keep the written-quotation wording. */}
          <ShippingDeliveryModal showWarranty={showWarranty} transportAtCheckout={purchasable} />
        </div>
      )}
    </>
  );
}
