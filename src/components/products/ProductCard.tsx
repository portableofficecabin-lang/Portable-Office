"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, MessageCircle, Phone, ShoppingCart, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product, getProductDetailPath } from "@/data/products";
import { getBestProductImage } from "@/data/productImages";
import { getCommerce, hasGenuineSalePrice, isPurchasable, offerProductIdFor, priceUnitSuffix } from "@/data/productCommerce";
import { formatINR, sellPrice } from "@/lib/pricing/gst";
import { OptimizedImage } from "@/components/OptimizedImage";
import { useCart } from "@/contexts/CartContext";
import { COMPANY } from "@/lib/company";
import { getCardImageDisclosure, visibleImageLabel } from "@/data/productImageDisclosure";
import { enquiryCardPrice, enquiryCardPriceNote } from "@/data/enquiryCardPrices";
import { AVAILABILITY_PILL_LABEL } from "@/data/quoteOnlyAvailabilityPill";
import { cardSizeOptions } from "@/data/productCardSizes";

interface ProductCardProps {
  product: Product;
  /** @deprecated The card no longer renders an enquiry trigger — quote-only SKUs
   *  show WhatsApp + Call CTAs instead. Kept so existing call sites compile. */
  onEnquire?: (product: Product) => void;
  /** Eager-load + fetchPriority high for the first above-the-fold card so it can
   *  be the LCP element on listing/category pages without a lazy-load round-trip. */
  priority?: boolean;
  /** Eager-load at LOW fetch priority (no preload) — for the rest of the first
   *  visible row(s): painted straight from the server HTML so SSR audits don't
   *  count them as client-rendered, while staying behind the LCP fetch. */
  prefetch?: boolean;
}

export function ProductCard({ product, priority = false, prefetch = false }: ProductCardProps) {
  const { addToCart } = useCart();
  const router = useRouter();
  const productImage = getBestProductImage(product.id, product.categorySlug, product.images?.[0], product.sku);
  // Accurate alt text and, for an image that is not a photograph of the unit, a visible "Reference
  // image" or "Concept view" badge (productImageDisclosure.ts).
  const imageDisclosure = getCardImageDisclosure(productImage);
  // The visible badge (none while image labels are off, owner 2026-12-15); the alt text is unchanged.
  const imageLabel = visibleImageLabel(imageDisclosure?.label);

  // Same commerce catalog, same isPurchasable() gate as the product page and the JSON-LD, so
  // the card price is the identical GST-inclusive integer the product page shows. Quote-only
  // SKUs show no cart CTA, and no price unless the owner approved showing their display price
  // on the card (enquiryCardPrices.ts: four enquiry-only Prefab Homes and the used As-Is container).
  // offerId is product.id for every product except a location page that sells another
  // product's offer (offerProductIdFor): its card shows and adds that product, at its price.
  const offerId = offerProductIdFor(product.id);
  const commerce = getCommerce(offerId);
  const purchasable = isPurchasable(offerId);
  const sellingPrice = commerce ? sellPrice(commerce.basePrice) : undefined;
  // A product family sold in several sizes (today Container Office, id 10): the shopper chooses a
  // size on the card before Buy Now or Add to Cart, and the card shows that size's SKU, price and
  // page. Nothing is chosen until the shopper chooses (owner, 2026-12-21: "Never pick a size
  // silently"). Undefined for every other product, which keeps its single-offer behaviour below.
  const sizeOptions = cardSizeOptions(product.id);
  const choosesSize = sizeOptions !== undefined;
  const [selectedSizeId, setSelectedSizeId] = useState("");
  const selectedSize = sizeOptions?.find((o) => o.variantId === selectedSizeId);
  const sizeSelectId = useId();
  // Shows the Buy Now / Add to Cart row; `buyId` is what those buttons add (none until a size is chosen).
  const sellsOnline = choosesSize || purchasable;
  const buyId = choosesSize ? selectedSize?.variantId : purchasable ? offerId : undefined;
  const buyName = selectedSize ? `${product.name}, ${selectedSize.label}` : product.name;

  // Display only: the same figure as the product page's price box. The WhatsApp and Call
  // buttons below stay, because the listing still cannot be bought online.
  const enquiryPrice = sellsOnline ? undefined : enquiryCardPrice(product.id);

  // Struck-through "was" price — only where the unit genuinely sold at it (no SKU today).
  // Same helper, same sellPrice(), so the card can never disagree with the product page.
  const compareAtPrice =
    commerce && hasGenuineSalePrice(commerce) && commerce.compareAtBasePrice !== undefined
      ? sellPrice(commerce.compareAtBasePrice)
      : undefined;

  return (
    // flex-col + w-full: in a grid row every card is as tall as the tallest, and the price, Details and
    // buy rows sit at the bottom (mt-auto below), so they line up across the row in every category.
    <div className="group w-full flex flex-col bg-gradient-to-br from-card via-card to-muted/30 rounded-2xl overflow-hidden shadow-card hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 border border-border/50 hover:border-accent/30">
      {/* Image */}
      <div className="relative aspect-[4/3] bg-muted overflow-hidden">
        <div className="w-full h-full transition-transform duration-700 group-hover:scale-110">
          <OptimizedImage
            src={productImage}
            alt={imageDisclosure?.alt ?? `${product.name} – ${product.category} by Portable Office Cabin, India`}
            title={`${product.name} | ${product.category} – Portable Office Cabin`}
            aspectRatio="4/3"
            className="w-full h-full"
            priority={priority}
            prefetch={prefetch}
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          />
        </div>
        
        {/* Gradient overlay for better text visibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
        
        {/* Badges (left) and the image's disclosure label (right) share ONE wrapping row: when the
            card is too narrow for all of them, the label drops onto its own line instead of being
            drawn over "Featured" / "Available to Order". The row has no z-index of its own, so the
            badges still sit under the hover overlay as before; the label keeps z-10 and stays
            visible on hover, as it did when it was positioned on its own. */}
        <div className="absolute top-4 left-4 right-4 flex flex-wrap items-start gap-2">
          {product.featured && (
            <span className="bg-gradient-to-r from-accent to-amber-light text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
              ⭐ Featured
            </span>
          )}
          {/* Every product reads "Available to Order" (AVAILABILITY_PILL_LABEL, owner 2026-12-21),
              whether it is bought online or ordered on enquiry; a quote-only SKU no longer reads
              "Made to Order". The wording changes nothing else: the buttons below still follow
              isPurchasable(). A card that sells online always shows it (owner, 2026-12-21: every
              orderable card shows the badge), even if the database's display flag `inStock` is off;
              any other card keeps the `inStock` gate. The ✓ tick was dropped as it connoted on-hand stock. */}
          {(sellsOnline || product.inStock) && (
            <span className="bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
              {AVAILABILITY_PILL_LABEL}
            </span>
          )}
          {imageLabel && (
            <span className="relative z-10 ml-auto rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
              {imageLabel}
            </span>
          )}
        </div>

        {/* Product Name on Image */}
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <h3 className="font-display font-bold text-lg text-white drop-shadow-lg line-clamp-2">
            {product.name}
          </h3>
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-primary/70 via-primary/80 to-primary/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <Button size="sm" variant="secondary" className="shadow-lg" asChild>
            <Link href={getProductDetailPath(product)}>
              <Eye className="mr-2 h-4 w-4" />
              View Details
            </Link>
          </Button>
          {/* Not on a size-choice card: this button sits over the image, away from the size picker. */}
          {purchasable && !choosesSize && (
            <Button size="sm" variant="accent" className="shadow-lg" onClick={() => addToCart(offerId)}>
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-gradient-to-b from-accent to-amber-light rounded-full" />
            <span className="text-xs text-accent font-bold uppercase tracking-wider">
              {product.category.toUpperCase()}
            </span>
          </div>
          {/* The chosen size's own SKU once a size is chosen; until then the card's SKU as before. */}
          <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-1 rounded">
            SKU: {selectedSize ? selectedSize.sku : offerId !== product.id && commerce ? commerce.sku : product.sku}
          </span>
        </div>
        <h3 className="font-display font-bold text-xl text-foreground mb-2 group-hover:text-accent transition-colors">
          {product.name}
        </h3>
        <p className="text-muted-foreground text-sm mb-5 line-clamp-2">
          {product.shortDescription}
        </p>

        {/* Pinned to the bottom of the card (mt-auto), so this group lines up across a grid row. */}
        <div className="mt-auto">
          {/* Size-choice card: only sizes that pass the checkout gates are offered, in the family's
              order, with no size preselected. Each size's price appears only once it is chosen, so the
              card never shows a price range or a second size's figure. */}
          {sizeOptions && (
            <div className="mb-4">
              <label htmlFor={sizeSelectId} className="block text-xs font-semibold text-foreground mb-1.5">
                Size
              </label>
              <select
                id={sizeSelectId}
                value={selectedSizeId}
                onChange={(e) => setSelectedSizeId(e.target.value)}
                className="w-full h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <option value="" disabled>
                  Choose a size
                </option>
                {sizeOptions.map((option) => (
                  <option key={option.variantId} value={option.variantId}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-4 border-t border-border/50">
            {choosesSize ? (
              <div aria-live="polite">
                {selectedSize ? (
                  <>
                    <div className="font-display font-bold text-xl bg-gradient-to-r from-accent to-amber-light bg-clip-text text-transparent">
                      {formatINR(selectedSize.price)}
                    </div>
                    <span className="text-xs text-muted-foreground">Incl. taxes</span>
                  </>
                ) : (
                  <span className="text-muted-foreground text-sm font-medium">Choose a size to see its price</span>
                )}
              </div>
            ) : purchasable && sellingPrice !== undefined ? (
              <div>
                <div className="flex items-baseline gap-2">
                  {compareAtPrice !== undefined && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatINR(compareAtPrice)}
                    </span>
                  )}
                  <div className="font-display font-bold text-xl bg-gradient-to-r from-accent to-amber-light bg-clip-text text-transparent">
                    {formatINR(sellingPrice)}{priceUnitSuffix(offerId)}
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">Incl. taxes</span>
              </div>
            ) : enquiryPrice !== undefined ? (
              <div>
                <div className="font-display font-bold text-xl bg-gradient-to-r from-accent to-amber-light bg-clip-text text-transparent">
                  {enquiryPrice}
                </div>
                <span className="text-xs text-muted-foreground">{enquiryCardPriceNote(product.id)}</span>
              </div>
            ) : (
              <span className="text-muted-foreground text-sm font-medium">Contact us for pricing</span>
            )}
            <Link
              href={selectedSize?.path ?? getProductDetailPath(product)}
              className="shrink-0 text-accent font-semibold text-sm flex items-center gap-1 hover:gap-3 transition-all bg-accent/10 px-4 py-2 rounded-full hover:bg-accent/20"
            >
              Details
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Purchasable → buying is the primary path (fixed price, payable in full):
              Buy Now adds the item and goes to the cart; Add to Cart stays on the page.
              Size-choice card → the same two buttons, disabled until a size is chosen, then adding
              that size's own id (addToCart refuses anything that is not purchasable).
              Quote-only → talk to us directly on WhatsApp or by phone (owner-chosen CTA). */}
          {sellsOnline ? (
            <div className="grid grid-cols-2 gap-3 mt-5">
              <Button
                variant="accent"
                disabled={!buyId}
                onClick={async () => {
                  if (!buyId) return;
                  await addToCart(buyId);
                  router.push("/cart");
                }}
                aria-label={buyId ? `Buy ${buyName} now` : `Choose a size of ${product.name} to buy it now`}
              >
                <Zap className="mr-2 h-4 w-4" />
                Buy Now
              </Button>
              <Button
                variant="outline"
                disabled={!buyId}
                onClick={() => {
                  if (buyId) addToCart(buyId);
                }}
                aria-label={buyId ? `Add ${buyName} to cart` : `Choose a size of ${product.name} to add it to the cart`}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Cart
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 mt-5">
              <Button variant="accent" asChild>
                <a
                  href={`${COMPANY.whatsapp.url}?text=${encodeURIComponent(`Hi, I'm interested in ${product.name}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WhatsApp us about ${product.name}`}
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a
                  href={`tel:${COMPANY.phones[0].e164}`}
                  aria-label={`Call us about ${product.name}`}
                >
                  <Phone className="mr-2 h-4 w-4" />
                  Call Us
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
