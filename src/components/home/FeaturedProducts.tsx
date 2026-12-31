// SERVER COMPONENT — no "use client". The featured product names, categories, GST-inclusive prices
// and detail links are server-rendered, so they are all present in the initial HTML for SEO. Its only
// client code is the listing card's own buttons (ProductCardActions.tsx, owner decision D2,
// 2026-12-24): Buy Now and Add to Cart for a product sold online, WhatsApp and Call Us for a
// quote-only one, behind the same isPurchasable() gate, with the same "Available to Order" badge.
//
// Data comes from getAllProductsMerged() — the SAME server-side, ISR-cached (page revalidate),
// cookie-less read the product listing/detail pages use. It merges any admin overrides from
// Supabase over the static catalog and falls back to the static catalog if Supabase is
// unreachable, so the homepage can never fail to render its featured products. Prices/availability
// still come from the commerce catalog (productCommerce.ts), so this card can never disagree with
// the product page, the cart, the JSON-LD or the Merchant feed.
import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllProductsMerged } from "@/lib/products/server";
import { getBestProductImage } from "@/data/productImages";
import {
  getEveryCardImageLabel,
  getImageSourceLabel,
  hasExactProductPhoto,
  isPhotoNoticeImage,
  visibleImageLabel,
} from "@/data/productImageDisclosure";
import { getImageBadge } from "@/data/productImageCaptions";
import { getProductDetailPath, type Product } from "@/data/products";
import { OptimizedImage } from "@/components/OptimizedImage";
import { ProductCardButtons, ProductCardHoverAddToCart } from "@/components/products/ProductCardActions";
import { getCommerce, isPurchasable, offerProductIdFor, priceUnitSuffix } from "@/data/productCommerce";
import { AVAILABILITY_PILL_LABEL } from "@/data/quoteOnlyAvailabilityPill";
import { isMerchantCard } from "@/data/merchantLiveOffers";
import { enquiryCardPriceFor } from "@/data/enquiryCardPrices";
import { GST_PERCENT_LABEL, formatINR, sellPrice } from "@/lib/pricing/gst";

/**
 * What the listing card (ProductCard) decides for a product, from the same helpers, so a homepage card
 * shows the same price, "Available to Order" badge and buttons as that product's card on /products.
 * offerId is the product itself, or, on a location page that sells another product's offer, that product.
 */
function cardOffer(product: Product) {
  const offerId = offerProductIdFor(product.id);
  const purchasable = isPurchasable(offerId);
  const merchantCard = isMerchantCard(product.id);
  return {
    offerId,
    purchasable,
    // ProductCard's badge rule, word for word (homepagePopularChoices.test.ts keeps the two identical).
    showsAvailabilityPill: product.inStock || (purchasable && !merchantCard),
    // An enquiry-only listing's display price, as its listing card shows it (enquiryCardPrices.ts).
    enquiryPrice: purchasable ? undefined : enquiryCardPriceFor(product.id),
  };
}

export async function FeaturedProducts() {
  const allProducts = await getAllProductsMerged();
  const displayProducts = allProducts.filter((p) => p.featured).slice(0, 6);

  if (displayProducts.length === 0) {
    return null;
  }

  // Each card with what the listing card decides for its product (cardOffer above).
  const cards = displayProducts.map((product) => ({ product, ...cardOffer(product) }));

  return (
    <section className="section-padding bg-muted/50">
      <div className="container-custom">
        {/* SEO Content Block */}
        <div className="bg-card border border-border/50 rounded-2xl p-6 lg:p-8 mb-12">
          <h3 className="font-display font-bold text-xl text-foreground mb-3">Applications of Portable Workspaces</h3>
          <p className="text-muted-foreground leading-relaxed text-sm">
            The versatility of portable workspaces makes them an essential part of modern infrastructure for a wide range of industries. On construction sites, portable cabins serve as site offices, meeting rooms, and storage units, providing a comfortable and functional environment for project teams. Educational institutions use modular office containers and elegant prefab units as temporary classrooms, administrative blocks, or staff rooms, especially during periods of expansion or renovation. Security cabins and portable toilets are indispensable for maintaining safety and hygiene at both public events and busy work sites. Businesses in sales and service sectors benefit from the ability to quickly deploy and relocate office spaces as their needs evolve. In cities like Chennai and across India, these flexible solutions help clients meet their operational goals efficiently, supporting everything from infrastructure projects to day-to-day business operations. With tailored applications and modern design, portable workspaces are redefining what's possible for organizations seeking smart, scalable, and elegant space solutions.
          </p>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-4">
          <div>
            <span className="inline-block text-accent font-semibold text-sm uppercase tracking-wider mb-3">
              FEATURED PRODUCTS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-foreground">
              Popular Choices
            </h2>
          </div>
          <Button variant="outline" asChild>
            <Link href="/products">
              View All Products
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <p className="text-muted-foreground text-sm mb-12 max-w-3xl">
          Many portable office cabins feature powder-coated windows, which offer enhanced durability, weather protection, and improved aesthetics.
        </p>

        {/* Products Grid */}
        <div className="reveal-stagger grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {cards.map(({ product, offerId, purchasable, showsAvailabilityPill, enquiryPrice }, index) => (
            <div
              key={product.id}
              className="group bg-gradient-to-br from-card via-card to-muted/30 rounded-2xl overflow-hidden shadow-card hover:shadow-2xl transition-all duration-500 animate-fade-up border border-border/50 hover:border-accent/30"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Image */}
              <div className="relative aspect-[4/3] bg-muted overflow-hidden">
                <OptimizedImage 
                  src={getBestProductImage(product.id, product.categorySlug, product.images?.[0], product.sku)} 
                  alt={product.name}
                  className="w-full h-full transition-transform duration-700 group-hover:scale-110"
                  aspectRatio="4/3"
                  priority={index < 3}
                />
                
                {/* Gradient overlay for better text visibility */}
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
                
                {/* Badges (left) and the image's label (right) share ONE wrapping row, as on the listing
                    card (ProductCard): when the card is too narrow, the label drops onto its own line
                    instead of being drawn over "Featured" / "Available to Order". */}
                <div className="absolute top-4 left-4 right-4 flex flex-wrap items-start gap-2">
                  {product.featured && (
                    <span className="bg-gradient-to-r from-accent to-amber-light text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                      ⭐ Featured
                    </span>
                  )}
                  {/* "Available to Order" (AVAILABILITY_PILL_LABEL, owner 2026-12-21), on the listing
                      card's rule (cardOffer above). */}
                  {showsAvailabilityPill && (
                    <span className="bg-gradient-to-r from-green-500 to-green-600 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-lg">
                      {AVAILABILITY_PILL_LABEL}
                    </span>
                  )}

                  {/* The card image carries the badge its product gallery shows (getImageBadge:
                      "Reference image", or "Concept view" for a confirmed AI-generated image); an image
                      labelled on every card (the Security Cabin's, productImageDisclosure.ts) carries
                      its label here too, and a product with no photograph of the unit sold
                      (productImageDisclosure.ts) badges any other image. A text-only notice image shows
                      no product, so it carries no badge. */}
                  {(() => {
                    const cardImage = getBestProductImage(product.id, product.categorySlug, product.images?.[0], product.sku);
                    // None while image labels are off (SHOW_IMAGE_LABELS, owner 2026-12-15).
                    const badge = isPhotoNoticeImage(cardImage)
                      ? undefined
                      : visibleImageLabel(
                          getImageBadge(cardImage) ??
                            getEveryCardImageLabel(cardImage) ??
                            (!hasExactProductPhoto(product) ? getImageSourceLabel(cardImage) : undefined),
                        );
                    return badge ? (
                      <span className="relative z-10 ml-auto rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
                        {badge}
                      </span>
                    ) : null;
                  })()}
                </div>

                {/* Product Name on Image — a visual label only. The card's ONE heading is the <h3>
                    below; this used to be a second <h3> with the same text, so every product name
                    appeared twice in the heading outline (and was read twice by screen readers).
                    Same classes on a <p>: font-display is set explicitly and preflight zeroes both
                    elements' margins, so it renders identically. */}
                <div className="absolute bottom-0 left-0 right-0 p-4" aria-hidden="true">
                  <p className="font-display font-bold text-lg text-white drop-shadow-lg line-clamp-2">
                    {product.name}
                  </p>
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-gradient-to-b from-primary/70 via-primary/80 to-primary/90 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                  <Button size="sm" variant="secondary" className="shadow-lg" asChild>
                    <Link href={getProductDetailPath(product)}>
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </Link>
                  </Button>
                  {/* The listing card's hover Add to Cart, for a purchasable product only. It replaces an
                      "Enquire Now" button that had no action (removed, owner decision D2). */}
                  <ProductCardHoverAddToCart productId={product.id} />
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1 h-4 bg-gradient-to-b from-accent to-amber-light rounded-full" />
                  <span className="text-xs text-accent font-bold uppercase tracking-wider">
                    {product.category.toUpperCase()}
                  </span>
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-2 group-hover:text-accent transition-colors">
                  {product.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-5 line-clamp-2">
                  {product.shortDescription}
                </p>
                
                <div className="flex items-center justify-between pt-4 border-t border-border/50">
                  {purchasable ? (
                    <div>
                      <span className="text-xs text-muted-foreground">Price (incl. {GST_PERCENT_LABEL} GST)</span>
                      {/* The price of the id the buttons below sell (offerId), as on the listing card. */}
                      <div className="font-display font-bold text-xl bg-gradient-to-r from-accent to-amber-light bg-clip-text text-transparent">
                        {formatINR(sellPrice(getCommerce(offerId)!.basePrice))}{priceUnitSuffix(offerId)}
                      </div>
                    </div>
                  ) : enquiryPrice !== undefined ? (
                    /* An enquiry-only listing with a display price: the listing card's block, word for word
                       ("Starting from" for several priced sizes, the figure, then its note). Display only:
                       the buttons below stay WhatsApp and Call Us. */
                    <div>
                      {enquiryPrice.prefix && (
                        <span className="block text-xs text-muted-foreground">{enquiryPrice.prefix}</span>
                      )}
                      <div className="font-display font-bold text-xl bg-gradient-to-r from-accent to-amber-light bg-clip-text text-transparent">
                        {`${enquiryPrice.amount}${enquiryPrice.unit}`}
                      </div>
                      <span className="text-xs text-muted-foreground">{enquiryPrice.note}</span>
                    </div>
                  ) : (
                    <div>
                      <span className="text-xs text-muted-foreground">Available to order</span>
                      <div className="font-display font-bold text-lg text-foreground">Contact us for pricing</div>
                    </div>
                  )}
                  <Link 
                    href={getProductDetailPath(product)}
                    className="text-accent font-semibold text-sm flex items-center gap-1 hover:gap-3 transition-all bg-accent/10 px-4 py-2 rounded-full hover:bg-accent/20"
                  >
                    Details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {/* The listing card's own buttons (ProductCardActions.tsx): Buy Now and Add to Cart for a
                    product sold online (Buy Now opens the cart), WhatsApp and Call Us for a quote-only one. */}
                <ProductCardButtons productId={product.id} productName={product.name} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
