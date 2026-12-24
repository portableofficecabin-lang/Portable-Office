"use client";

// The purchase and enquiry buttons of a product card, in ONE place for both cards that show them: the
// listing card (ProductCard: /products and the category pages) and the homepage "Popular Choices" card
// (FeaturedProducts, a server component that renders these as its only client island). The markup and the
// actions are the listing card's, moved here unchanged, so the two cards can never offer a product
// different actions (owner decision D2, 2026-12-24).
//
// The gate is the one the product page, the JSON-LD offer and the Merchant feed use: isPurchasable() on the
// id actually sold (offerProductIdFor: the product itself, or, on a location page that sells another
// product's offer, that product). addToCart refuses anything that is not purchasable, as a second line.
import { useRouter } from "next/navigation";
import { MessageCircle, Phone, ShoppingCart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/contexts/CartContext";
import { isPurchasable, offerProductIdFor } from "@/data/productCommerce";
import { COMPANY } from "@/lib/company";

/**
 * The always-visible pair under the card's price.
 * Purchasable: buying is the primary path (fixed price, payable in full). Buy Now adds the item and goes to
 * the cart; Add to Cart stays on the page.
 * Quote-only: talk to us directly on WhatsApp or by phone (owner-chosen CTA); never a cart button.
 */
export function ProductCardButtons({ productId, productName }: { productId: string; productName: string }) {
  const { addToCart } = useCart();
  const router = useRouter();
  const offerId = offerProductIdFor(productId);
  const purchasable = isPurchasable(offerId);

  return (
    <>
      {purchasable ? (
        <div className="grid grid-cols-2 gap-3 mt-5">
          <Button
            variant="accent"
            onClick={async () => {
              await addToCart(offerId);
              router.push("/cart");
            }}
            aria-label={`Buy ${productName} now`}
          >
            <Zap className="mr-2 h-4 w-4" />
            Buy Now
          </Button>
          <Button
            variant="outline"
            onClick={() => addToCart(offerId)}
            aria-label={`Add ${productName} to cart`}
          >
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 mt-5">
          <Button variant="accent" asChild>
            <a
              href={`${COMPANY.whatsapp.url}?text=${encodeURIComponent(`Hi, I'm interested in ${productName}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp us about ${productName}`}
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              WhatsApp
            </a>
          </Button>
          <Button variant="outline" asChild>
            <a
              href={`tel:${COMPANY.phones[0].e164}`}
              aria-label={`Call us about ${productName}`}
            >
              <Phone className="mr-2 h-4 w-4" />
              Call Us
            </a>
          </Button>
        </div>
      )}
    </>
  );
}

/** The image's hover overlay button beside View Details (mouse only): Add to Cart, for a purchasable product only. */
export function ProductCardHoverAddToCart({ productId }: { productId: string }) {
  const { addToCart } = useCart();
  const offerId = offerProductIdFor(productId);
  if (!isPurchasable(offerId)) return null;

  return (
    <Button size="sm" variant="accent" className="shadow-lg" onClick={() => addToCart(offerId)}>
      <ShoppingCart className="mr-2 h-4 w-4" />
      Add to Cart
    </Button>
  );
}
