import Link from "next/link";
import Image from "next/image";
import { Check, ChevronRight, Truck, Ruler } from "lucide-react";
import { catalogueContentFor } from "@/catalogue/content";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { JsonLd } from "@/components/JsonLd";
import { ProductGallery } from "@/components/products/ProductGallery";
import { ProductActions } from "@/components/products/ProductActions";
import { ProductKeySpecs } from "@/components/products/ProductKeySpecs";
import { ProductReviews } from "@/components/products/ProductReviews";
import type { ProductReview } from "@/components/products/ProductReviews";
import { ProductRatingSummary } from "@/components/products/ProductRatingSummary";
import type { RatingSummary } from "@/lib/reviews/summary";
import {
  getProductById,
  getProductBySlug,
  getProductDetailPath,
  getProductSlug,
  type Product,
} from "@/data/products";
import { getBestProductImage } from "@/data/productImages";
import {
  getImageSourceLabel,
  hasExactProductPhoto,
  isPhotoNoticeImage,
  visibleImageLabel,
} from "@/data/productImageDisclosure";
import {
  getImageAltText,
  imageTitleFromAlt,
  getImageBadge,
  getImageCaption,
  getProductGalleryFit,
  getProductGalleryNote,
} from "@/data/productImageCaptions";
import { getProductApplication } from "@/data/productApplications";
import { getCommerce, hasGenuineSalePrice, isPurchasable, offerProductIdFor } from "@/data/productCommerce";
import { brandRowLabel } from "@/data/productIdentifiers";
import { templateMaterialRow } from "@/data/productMaterialRow";
import { builtUpAreaSqFt, getFamilyBySlug, publishedVariants } from "@/data/productFamilies";
import { ProductSizeSelector } from "@/components/products/ProductSizeSelector";
import { generateProductGroupSchema, productGroupNodeId, variantUrl } from "@/lib/seo/productGroupSchema";
import { linkParentProductToGroup } from "@/lib/seo/parentVariantNode";
import { DISPATCH_WORKING_DAYS, TRANSIT_WORKING_DAYS } from "@/data/shippingZones";
import { GST_PERCENT_LABEL, formatINR, gstAmount, sellPrice } from "@/lib/pricing/gst";
import { resolveImageUrl } from "@/utils/resolveImageUrl";
import { generateProductStructuredData, generateBreadcrumbSchema } from "@/lib/seo/structured-data";
import { getProductH1, getProductSEO } from "@/data/productSEO";
import { ProductDeliveryInstallation } from "@/components/products/ProductDeliveryInstallation";
import { WhatsIncludedAtThisPrice } from "@/components/products/WhatsIncludedAtThisPrice";
import { ConstructionSitePortableOfficeContent } from "@/components/products/ConstructionSitePortableOfficeContent";
import { SiteOfficeContainerManufacturersContent } from "@/components/products/SiteOfficeContainerManufacturersContent";
import { ContainerOfficeContent } from "@/components/products/ContainerOfficeContent";
import { MSContainerOfficeCabinContent } from "@/components/products/MSContainerOfficeCabinContent";
import { quoteOnlyDeliveryNote } from "@/data/quoteOnlyDeliveryNotes";
import { AVAILABILITY_PILL_LABEL, showsAvailabilityPill } from "@/data/quoteOnlyAvailabilityPill";
import { showsFeaturedBadge } from "@/data/pageOnlyFeaturedBadge";
import { quoteOnlyPriceOptions } from "@/data/quoteOnlyPriceOptions";
import { QuoteOnlyPriceOptionsTable } from "@/components/products/QuoteOnlyPriceOptionsTable";
import { quoteOnlyPackagePrice } from "@/data/quoteOnlyPackagePrices";
import { relatedRailExclusionsFor } from "@/data/relatedRailExclusions";
import { layoutChooserView, quoteOnlyLayoutPrices } from "@/data/quoteOnlyLayoutPrices";
import { QuoteOnlyLayoutChooser } from "@/components/products/QuoteOnlyLayoutChooser";
import { QuoteOnlyPackagePriceBox } from "@/components/products/QuoteOnlyPackagePriceBox";
import { QuoteOnlyBasePackage } from "@/components/products/QuoteOnlyBasePackage";
import { WorkmenSizeSelector, type WorkmenSizeView } from "@/components/products/WorkmenSizeSelector";
import { WORKMEN_DEFAULT_SIZE_ID, workmenSizeOptions, type WorkmenSizeOption } from "@/data/workmenSizeSelector";
import { DINING_HALL_DEFAULT_SIZE_ID, diningHallSizeOptions } from "@/data/workmenDiningHall";
import {
  SLEEPING_CABIN_DEFAULT_SIZE_ID,
  SLEEPING_CABIN_RADIO_GROUP,
  sleepingCabinSizeOptions,
} from "@/data/standaloneSleepingCabinSizes";
import { ContainerOfficeGenericContent } from "@/components/products/ContainerOfficeGenericContent";
import { FreshInsightSection } from "@/components/products/FreshInsightSection";
import { ProductGuidesSection } from "@/components/products/ProductGuidesSection";
import { PortableCabinGuideLinks } from "@/components/products/PortableCabinGuideLinks";
import { ProductContextLinks } from "@/components/products/ProductContextLinks";
import { CATEGORY_LINKS } from "@/data/categoryLandings";
import { pinnedRelatedProducts } from "@/data/merchantRelatedRails";
import { relatedTilePrices } from "@/data/relatedTilePrices";
import { PortaCabinContent } from "@/components/products/PortaCabinContent";
import { MSPortableCabinContent } from "@/components/products/MSPortableCabinContent";
import { SteelPortableCabinContent } from "@/components/products/SteelPortableCabinContent";
import { OfficePortableCabinContent } from "@/components/products/OfficePortableCabinContent";
import { PrefabricatedPortableCabinContent } from "@/components/products/PrefabricatedPortableCabinContent";
import { ShippingContainerForSaleContent } from "@/components/products/ShippingContainerForSaleContent";
import { UsedShippingContainerForSaleContent } from "@/components/products/UsedShippingContainerForSaleContent";
import { CargoContainerForSaleContent } from "@/components/products/CargoContainerForSaleContent";
import { ShippingContainerRentalContent } from "@/components/products/ShippingContainerRentalContent";
import { LabourHutmentsStaffAccommodationContent } from "@/components/products/LabourHutmentsStaffAccommodationContent";
import { PrefabPortaCabinContent } from "@/components/products/PrefabPortaCabinContent";
import { LaborHutmentsContent } from "@/components/products/LaborHutmentsContent";
import { CabinPortableContent } from "@/components/products/CabinPortableContent";
import { PortableShopCabinContent } from "@/components/products/PortableShopCabinContent";
import { SecurityCabinContent } from "@/components/products/SecurityCabinContent";
import { CabinsInOfficeContent } from "@/components/products/CabinsInOfficeContent";
import { SteelPortableOfficeContainerContent } from "@/components/products/SteelPortableOfficeContainerContent";
import { ShippingContainerKormangalaContent } from "@/components/products/ShippingContainerKormangalaContent";
import { ShippingContainerKrishnagiriContent } from "@/components/products/ShippingContainerKrishnagiriContent";
import { ShippingContainerSIPCOTContent } from "@/components/products/ShippingContainerSIPCOTContent";
import { ShippingContainerChennaiContent } from "@/components/products/ShippingContainerChennaiContent";
import { ShippingContainerNarsapuraContent } from "@/components/products/ShippingContainerNarsapuraContent";
import { ShippingContainerPeenyaContent } from "@/components/products/ShippingContainerPeenyaContent";
import { CargoStorageContainersContent } from "@/components/products/CargoStorageContainersContent";
import { CargoContainersContent } from "@/components/products/CargoContainersContent";
import { CargoStorageContainersPinkContent } from "@/components/products/CargoStorageContainersPinkContent";
import { CargoShippingContainerContent } from "@/components/products/CargoShippingContainerContent";
import { WorkmenAccommodationContent } from "@/components/products/WorkmenAccommodationContent";
import { LabourColonyContent } from "@/components/products/LabourColonyContent";
import { SiteOfficeContainerContent } from "@/components/products/SiteOfficeContainerContent";
import { VipContainerOfficeContent } from "@/components/products/VipContainerOfficeContent";
import { MarketingOfficeContent } from "@/components/products/MarketingOfficeContent";
import { PrefabMarketingOfficeContent } from "@/components/products/PrefabMarketingOfficeContent";
import { ConstructionIndividualBuildingContent } from "@/components/products/ConstructionIndividualBuildingContent";
import { ContainerCafeRestaurantContent } from "@/components/products/ContainerCafeRestaurantContent";
import { StandaloneSleepingCabinContent } from "@/components/products/StandaloneSleepingCabinContent";
import { CompactWorkforceSiteContent } from "@/components/products/CompactWorkforceSiteContent";
import { LabourColony120x24G2Content } from "@/components/products/LabourColony120x24G2Content";
import { PrefabWorkmenDiningHallContent } from "@/components/products/PrefabWorkmenDiningHallContent";
import { PrefabToiletShowerBlockContent } from "@/components/products/PrefabToiletShowerBlockContent";
import { ToolCribIssueCounterContainerContent } from "@/components/products/ToolCribIssueCounterContainerContent";
import { DriverRestDispatchCabinContent } from "@/components/products/DriverRestDispatchCabinContent";
import { PortableCourtyardHouseContent } from "@/components/products/PortableCourtyardHouseContent";
import { PortableStudioHomeContent } from "@/components/products/PortableStudioHomeContent";
import { Portable1BhkHomeContent } from "@/components/products/Portable1BhkHomeContent";
import { PrefabLaundryRoomCabinContent } from "@/components/products/PrefabLaundryRoomCabinContent";
import { PortableFarmStayRoomContent } from "@/components/products/PortableFarmStayRoomContent";
import { WeighbridgeOperatorCabinContent } from "@/components/products/WeighbridgeOperatorCabinContent";
import { PrefabricatedClassroomContent } from "@/components/products/PrefabricatedClassroomContent";
import { PortableBakeryOutletCabinContent } from "@/components/products/PortableBakeryOutletCabinContent";
import { PortableSchoolLibraryContent } from "@/components/products/PortableSchoolLibraryContent";
import { PortableCctvMonitoringRoomCabinContent } from "@/components/products/PortableCctvMonitoringRoomCabinContent";
import { PortableMobileRepairShopCabinContent } from "@/components/products/PortableMobileRepairShopCabinContent";
import { PortableFlowerShopContent } from "@/components/products/PortableFlowerShopContent";
import { PortableComputerLabContent } from "@/components/products/PortableComputerLabContent";
import { PortableMaintenanceWorkshopContent } from "@/components/products/PortableMaintenanceWorkshopContent";
import { PortableTicketCounterCabinContent } from "@/components/products/PortableTicketCounterCabinContent";
import { PortableFirstAidRoomCabinContent } from "@/components/products/PortableFirstAidRoomCabinContent";
import { PortableSalonCabinContent } from "@/components/products/PortableSalonCabinContent";
import { PortableRetailShowroomContent } from "@/components/products/PortableRetailShowroomContent";
import { ResortReceptionCabinContent } from "@/components/products/ResortReceptionCabinContent";
import { ElectricalControlRoomCabinContent } from "@/components/products/ElectricalControlRoomCabinContent";
import { PortableGlassOfficeCabinContent } from "@/components/products/PortableGlassOfficeCabinContent";
import { PortableRestaurantCabinContent } from "@/components/products/PortableRestaurantCabinContent";
import { PortableCloudKitchenContent } from "@/components/products/PortableCloudKitchenContent";
import { ProductBuyerGuide } from "@/components/products/ProductBuyerGuide";
import { SiteOfficeOwnSection } from "@/components/products/SiteOfficeOwnSection";
import { siteOfficeShellLine } from "@/data/siteOfficeOwnSections";
import { ProductEnquirySizes } from "@/components/products/ProductEnquirySizes";

const SITE = "https://portableofficecabin.com";

interface Props {
  product: Product;
  reviews: ProductReview[];
  reviewSummary: RatingSummary;
  allProducts: Product[];
  slug: string; // normalized (no .html)
}

export function ProductDetailServer({ product, reviews, reviewSummary, allProducts, slug }: Props) {
  const isStaticProduct = !!getProductBySlug(slug);

  const fallbackImage = getBestProductImage(
    product.id,
    product.categorySlug,
    // images[] holds either a path string or a static import; normalise to a URL
    // first, exactly as galleryImages does below, so both forms behave identically.
    resolveImageUrl(product.images?.[0]) || undefined,
    product.sku,
  );
  const galleryImages = (() => {
    const extras = (product.images || [])
      .map((i) => resolveImageUrl(i))
      .filter((i) => i && !i.includes("placeholder"));
    const list = extras.length > 0 ? extras : [fallbackImage];
    return Array.from(new Set(list));
  })();

  /** Products kept off this page's related rail (src/data/relatedRailExclusions.ts, owner 2026-12-23);
   *  none for most pages. Dropping them from the rotated list leaves the rail it would have without them. */
  const railExclusions = relatedRailExclusionsFor(product.id);
  /* RELATED PRODUCTS — the three products that FOLLOW this one in its category, wrapping round.
   * The old rule was "the first three products of the category", so every page in a category
   * showed the same trio, and the products at the top of the list were never linked from the ones
   * below them. Rotating from the current product's own position gives each product a different,
   * deterministic set of neighbours and links every product in the category at least once. The
   * order is the merged catalogue order, so an admin re-sort is honoured. The new Merchant pages keep
   * their pinned rows instead (merchantRelatedRails.ts), so a later listing cannot move them. */
  const relatedProducts = pinnedRelatedProducts(product.id, allProducts) ?? (() => {
    const siblings = allProducts.filter((p) => p.categorySlug === product.categorySlug);
    const index = siblings.findIndex((p) => p.id === product.id);
    const rotated = index >= 0 ? [...siblings.slice(index + 1), ...siblings.slice(0, index)] : siblings;
    return rotated.filter((p) => p.id !== product.id && !railExclusions.includes(p.id)).slice(0, 3);
  })();
  /* A category with fewer than three other products left the rail short — the toilet block, the
   * only product in its category, had no related links at all. The gap is filled from the
   * category's hand-picked crossSellProductIds (src/data/categoryLandings.ts): genuinely related
   * products from OTHER categories, never synonyms. Same-category neighbours always come first. */
  const crossSellProducts =
    relatedProducts.length >= 3
      ? []
      : (CATEGORY_LINKS[product.categorySlug]?.crossSellProductIds ?? [])
          .map((id) => allProducts.find((p) => p.id === id))
          .filter(
            (p): p is Product =>
              !!p && p.id !== product.id && !railExclusions.includes(p.id) && !relatedProducts.some((r) => r.id === p.id),
          )
          .slice(0, 3 - relatedProducts.length);
  const relatedRail = [...relatedProducts, ...crossSellProducts];
  /** Each tile's approved price, as its catalogue card shows it; none on a Merchant landing page. */
  const relatedPrices = relatedTilePrices({ productId: product.id }, relatedRail.map((p) => p.id));
  /** Thumbnail for a related card — same order as the gallery: the product's first real image,
   *  else the catalogue's best image for it. The old rail drew a placeholder icon on every card. */
  const relatedImageFor = (p: Product): string =>
    (p.images || [])
      .map((i) => resolveImageUrl(i))
      .find((url) => url && !url.includes("placeholder")) ??
    getBestProductImage(p.id, p.categorySlug, resolveImageUrl(p.images?.[0]) || undefined, p.sku);

  const productSEO = getProductSEO(product.id, product.name);
  const productH1 = getProductH1(product.id, product.name);
  const productSlug = getProductSlug(product);
  const productCanonicalUrl = `${SITE}${getProductDetailPath(product)}`;
  const categoryPath = `/products/category/${product.categorySlug}`;

  // The commerce catalog — not Product.price — is the authority on money and on what may be
  // sold. `purchasable` is the SINGLE predicate that gates the fixed price shown below, the
  // Add to Cart CTA and the JSON-LD `offers` block, so the three can never disagree.
  const commerce = getCommerce(product.id);
  const purchasable = isPurchasable(product.id);
  /** Set only for a quote-only SKU that states no delivery window (quoteOnlyDeliveryNotes.ts). */
  const deliveryNote = quoteOnlyDeliveryNote(commerce?.sku, purchasable);
  const sellingPrice = commerce ? sellPrice(commerce.basePrice) : undefined;

  // The offer this page SELLS. It is the product itself, except on a location page that sells
  // another product's offer (offerProductIdFor: the Peenya page sells Cargo Container for Sale).
  // There the price, the buy buttons, the SKU label and the dispatch line are that product's, so
  // the cart, checkout and Razorpay charge exactly what its own page shows. The H1, copy, spec
  // chips and JSON-LD stay this page's own (a location page's JSON-LD carries no offer). For every
  // other product `buyable` and `buyPrice` are exactly `purchasable` and `sellingPrice`.
  const offerProductId = offerProductIdFor(product.id);
  const offerProduct = offerProductId !== product.id ? getProductById(offerProductId) : undefined;
  const offerCommerce = offerProduct ? getCommerce(offerProductId) : commerce;
  const buyable = offerProduct ? isPurchasable(offerProductId) : purchasable;
  const buyPrice = offerProduct && offerCommerce ? sellPrice(offerCommerce.basePrice) : sellingPrice;
  /** Set only for a quote-only SKU whose owner-set options are listed with prices (quoteOnlyPriceOptions.ts). */
  const priceOptions = quoteOnlyPriceOptions(commerce?.sku, buyable);
  /** Set only for a quote-only package with an owner-approved package price (quoteOnlyPackagePrices.ts). */
  const packagePrice = quoteOnlyPackagePrice(commerce?.sku, buyable);
  /** Set only for a quote-only SKU with owner-approved layout prices (quoteOnlyLayoutPrices.ts). */
  const layoutPrices = quoteOnlyLayoutPrices(commerce?.sku, buyable);
  /** False only for a quote-only SKU whose page shows no "Made to Order" pill (quoteOnlyAvailabilityPill.ts). */
  const availabilityPill = showsAvailabilityPill(commerce?.sku, buyable);
  /** `product.featured`, or a SKU whose own page alone shows the "Featured" image badge (pageOnlyFeaturedBadge.ts). */
  const featuredBadge = showsFeaturedBadge(commerce?.sku, product.featured);
  /**
   * TRUE for a SKU that is civil work performed on the customer's site, not a unit we fabricate
   * and ship (today: POC-CIB-RCC, the RCC house build). The shared product template below is
   * written for manufactured cabins and states three things that are simply false of a house
   * cast in place, which is why they are gated on this flag:
   *   · "Pan-India Delivery · Dispatch 7-15 days + 1-5 days transit" — nothing is dispatched;
   *     the programme is agreed after a site visit and is stated lower down.
   *   · the "Material" row (a cabin's documented material, productMaterialRow.ts; a shared
   *     sheet-steel "Steel Grade" row until 2026-12-15) — an RCC frame is reinforcement bar to
   *     IS 1786 and concrete to IS 456, so this page states its structure in its own row instead.
   *   · the "Application" row, which fell through to the generic "Site offices, accommodation,
   *     storage & modular building solutions across India" (now given a real home-construction
   *     entry in productApplications.ts as well).
   * Brand and the MSME registration stay: both are true of every SKU.
   */
  const isOnSiteService = commerce?.kind === "service";

  /**
   * TRUE for a built-to-brief project (kind "custom" — today only POC-CCR-CUSTOM, the Container
   * Cafe & Restaurant). Its scope, steel and programme are set per quotation, so two template
   * claims written for standard cabins are withheld:
   *   · "Pan-India Delivery · Dispatch 7-15 days + 1-5 days transit" — the build time depends on
   *     the format; the firm timeline comes with the quotation (commerce.deliveryDays says so).
   *   · the "Material" row — no grade has been confirmed for this build. Its structure is
   *     described in the product's own specifications instead.
   */
  const isBuiltToBrief = commerce?.kind === "custom";

  /**
   * Handed to the long-form category content (ContainerOfficeContent,
   * PortaCabinContent). When set, those components suppress every generic ₹ range / per-sq-ft
   * claim and show THIS figure instead — so the content section can never publish a number that
   * contradicts the buy box, the cart, the JSON-LD or the Merchant feed. Quote-only pages get
   * `undefined` and keep their indicative ranges, where no chargeable price exists to contradict.
   */
  const contentOffer =
    buyable && commerce && buyPrice !== undefined
      ? { productId: offerProductId, sellPriceInr: buyPrice, name: commerce.h1Title }
      : undefined;

  // The <h1> is the commerce catalog's short, clean product name. getProductH1() still drives
  // the SEO metadata elsewhere, but several of its titles are keyword-stuffed ("… – Types,
  // Pricing & Guide"), which is a poor page title AND a weak match for the Merchant feed item.
  // h1Title is the single name a shopper sees. Falls back to getProductH1() only if a product
  // has no commerce row at all.
  const pageH1 = commerce?.h1Title || productH1;

  // A strikethrough is rendered ONLY against a price the product genuinely sold at
  // (hasGenuineSalePrice → compareAtBasePrice > basePrice). No SKU has one today, so this
  // renders nothing — inventing a "was" price is a fake discount (GMC misrepresentation and,
  // in India, a misleading advertisement under the CPA). The saving is COMPUTED from the two
  // real numbers; no promotional copy is asserted.
  const compareAtPrice =
    offerCommerce && hasGenuineSalePrice(offerCommerce) && offerCommerce.compareAtBasePrice !== undefined
      ? sellPrice(offerCommerce.compareAtBasePrice)
      : undefined;
  const savePercent =
    compareAtPrice !== undefined && buyPrice !== undefined && compareAtPrice > buyPrice
      ? Math.round(((compareAtPrice - buyPrice) / compareAtPrice) * 100)
      : undefined;

  /**
   * ── PRODUCT FAMILY (this page is a size ladder's PARENT / overview page) ──────────────
   *
   * Set only when a published family in src/data/productFamilies.ts declares this slug as
   * its parent. Three things follow, all purely additive:
   *
   *   1. A "Choose your size" panel of REAL crawlable links, server-rendered above the
   *      price, so every standard size is discoverable in the first HTTP response.
   *   2. A `ProductGroup` JSON-LD node beside the existing Product node — byte-identical
   *      to the one every size page emits, so a crawler resolves the whole ladder to ONE
   *      group.
   *   3. If one of the family's sizes is served BY THIS PAGE (`rendersAtParent`), the
   *      page's existing Product node gains `size` + `isVariantOf`. The Container Office
   *      Cabin's 25 ft x 14 ft build is exactly that: a real, owner-priced size that has
   *      lived here for a long time. Without this it would be the one PRICED size in the
   *      ladder sitting OUTSIDE the group Google is shown. Its offers, aggregateRating and
   *      reviews are untouched — this only adds the two variant properties.
   */
  const family = getFamilyBySlug(slug);
  const parentRenderedVariant = family
    ? publishedVariants(family).find((v) => v.rendersAtParent)
    : undefined;
  const sizeVariantOf =
    family && parentRenderedVariant
      ? {
          size: parentRenderedVariant.sizeLabelPlain,
          groupNodeId: productGroupNodeId(family),
          productGroupID: family.productGroupId,
          groupName: family.groupTitle,
          groupUrl: `${SITE}/products/${family.slug}`,
        }
      : undefined;

  /* No photograph of the unit sold (productImageDisclosure.ts): the gallery still shows its labelled
   * examples, but no image is published as this product's own photo in the JSON-LD. */
  const markupImages = hasExactProductPhoto(product) ? galleryImages : [];

  const structuredData = generateProductStructuredData({
    ...(sizeVariantOf ? { sizeVariantOf } : {}),
    // `id` lets the schema helper read the same commerce catalog and apply the same
    // isPurchasable() gate — no price/availability is emitted for quote-only products.
    id: product.id,
    // IDENTICAL to the visible <h1> below (and to what the Merchant feed must send).
    name: pageH1,
    description: productSEO.description,
    images: markupImages,
    sku: product.sku,
    // The slug AS IT SITS UNDER /products/ (the schema helper composes `/products/${slug}`):
    // nested "parent/child" for a product child, so url and offers.url equal the canonical
    // page URL — a JSON-LD offer pointing at the flat redirecting URL would be a mismatch.
    slug: getProductDetailPath(product).replace(/^\/products\//, ""),
    keywords: productSEO.keywords,
    category: product.category,
    reviews,
    ratingSummary: reviewSummary,
  });
  // A product child's crumb trail includes its parent product between the category and
  // itself — matching the nested URL (/products/<parent>/<child>) segment for segment.
  const parentProduct = product.parentSlug ? getProductBySlug(product.parentSlug) : undefined;
  const breadcrumb = generateBreadcrumbSchema([
    { name: "Home", url: SITE },
    { name: "Products", url: `${SITE}/products` },
    { name: product.category, url: `${SITE}${categoryPath}` },
    ...(parentProduct
      ? [{ name: getCommerce(parentProduct.id)?.h1Title || parentProduct.name, url: `${SITE}${getProductDetailPath(parentProduct)}` }]
      : []),
    { name: pageH1, url: productCanonicalUrl },
  ]);

  const productGroupSchema = family ? generateProductGroupSchema(family, markupImages) : undefined;

  /* PROTECTED (Product JSON-LD): the size this parent page sells (rendersAtParent, POC-CO-GEN) is ONE
     entity. The page's Product node takes that size's @id and the group's hasVariant entry becomes a
     bare reference to it, instead of a second full Product node with the same SKU. No offer, price,
     image, name or URL changes. See src/lib/seo/parentVariantNode.ts. */
  const { product: pageProductNode, group: pageGroupNode } = linkParentProductToGroup(
    structuredData,
    productGroupSchema,
    family && parentRenderedVariant ? `${variantUrl(family, parentRenderedVariant)}#product` : undefined,
  );

  const cs = product.categorySlug;
  /* A catalogue module's own page section (src/catalogue/views.ts, docs/catalogue-modules.md): undefined
     for every product that is not a module or has no section, which then renders nothing. */
  const CatalogueContent = catalogueContentFor(product.id);

  /* The shared site-office guide (SiteOfficeContainerContent) renders on the static site-office
     products that have no content component of their own: today the 20 ft × 8 ft Standard Site
     Office Container (id 2) and the 40 ft × 10 ft Container Site Office (id 42). Each of those two
     also gets its own section under its Specifications table (SiteOfficeOwnSection), which mentions
     the guide only while the guide is still on the page. Where the guide belongs is decided from
     Search Console data (owner, 27 Nov 2026). */
  const rendersSharedSiteOfficeGuide =
    isStaticProduct &&
    cs === "site-office-containers" &&
    !["construction-site-portable-office", "site-office-container-manufacturers", "steel-portable-office-container"].includes(slug);

  /**
   * TRUE for a product whose build specification the owner has not yet confirmed — today only
   * the Portable Shop Cabin (id 48): its wall, roof and floor materials and its warranty are still
   * "[confirm …]" in the owner's copy (2026-10-18). Two generic template claims would otherwise
   * state an unconfirmed specification for it, so both are withheld on this page only:
   *   · the "Material" row (the product's documented material);
   *   · the Warranty tab of the Shipping & Delivery modal — the policy's structural term depends
   *     on the cabin's material, so no term can be shown as applying to it.
   * Every other product is unchanged. Remove the slug once the owner confirms the build.
   */
  const hasUnconfirmedBuildSpec = slug === "portable-shop-cabin";

  /**
   * The "Material" row's value: this product's documented material (commerce `material`, verbatim),
   * or null where it has none or where it names a steel grade nothing on record verifies. Owner,
   * 2026-12-15: replaces the shared "Steel Grade" row, which stated IS 513 & IS 2062 and Corten on
   * every page (productMaterialRow.ts).
   */
  const documentedMaterial = templateMaterialRow(commerce);

  /* FALLBACK image alt/title, used only for gallery images that have no caption of their own
   * in productImageCaptions.
   *
   * Rewritten 2026-09-07. The old value was
   *     `${pageH1} — ${productPrimaryKeyword} by Portable Office Cabin, ${category} manufacturer in India`
   * which repeated the product name twice and then asserted "manufacturer in India". On
   * /products/construction-individual-building that produced five identical 142-character alts
   * reading "Construction Individual Building — construction individual building by Portable
   * Office Cabin, Home Construction manufacturer in India – view 1…5" — keyword stuffing, and
   * factually wrong as well: that SKU is civil work cast on the customer's plot, so nothing about
   * it is manufactured. Alt text now names the product and, where it is a real manufactured unit,
   * says so once. The per-image "– view N" suffix added downstream keeps them distinct. */
  const imageAlt = isOnSiteService
    ? `${pageH1} — ${product.category} project by Portable Office Cabin`
    : `${pageH1} — ${product.category} by Portable Office Cabin`;
  const imageTitle = `${pageH1} | ${product.category} — Portable Office Cabin`;

  /* Per-image alt/title, aligned with galleryImages.
   *
   * A hand-written caption (productImageCaptions) is the best description we have of what is
   * actually IN the frame, so it leads. Since 2026-09-07 it is no longer followed by
   * `| ${productPrimaryKeyword}, ${category} by Portable Office Cabin` — that tail repeated the
   * page's keyword on every single image and pushed captioned alts past 200 characters, which is
   * the pattern this cluster was penalised for. The product name still prefixes it so the alt
   * stands on its own out of context; nothing else is appended.
   *
   * Uncaptioned images fall back to the generic alt with a "view N" suffix to keep them unique.
   * An image with owner-specified alt text (productImageAltText) uses it verbatim instead; its hover
   * tooltip drops a hidden "Design visualisation of" opening (imageTitleFromAlt), and is otherwise the alt.
   * The same rule names the images of each size in the Workmen Accommodation size selector below. */
  const imageMetaFor = (img: string, i: number) => {
    const altText = getImageAltText(img);
    if (altText) {
      return { alt: altText, title: imageTitleFromAlt(altText) };
    }
    const caption = getImageCaption(img);
    if (caption) {
      return {
        alt: `${pageH1} — ${caption}`,
        title: `${pageH1} — ${caption} | Portable Office Cabin`,
      };
    }
    return {
      alt: `${imageAlt} – view ${i + 1}`,
      title: `${imageTitle} – view ${i + 1}`,
    };
  };
  const imageMeta = galleryImages.map((img, i) => imageMetaFor(img, i));
  /* An image recorded as a reference image or a concept view (not a photo of the unit sold) also
   * carries a visible on-image label: the same badge the related-product tiles and home cards show
   * (getImageBadge: its productImageLabels entry, its card disclosure, a confirmed AI-generated
   * image, or an alt that opens "Reference image of"). The key is only added when there is one, so
   * every other gallery receives exactly what it did before. */
  const withImageBadge = (meta: { alt: string; title: string }, img: string) => {
    const label = getImageBadge(img);
    return label ? { ...meta, label } : meta;
  };
  const labelledImageMeta = imageMeta.map((meta, i) => withImageBadge(meta, galleryImages[i]));

  /* The Workmen Accommodation size selector (owner's brief, 2026-12-15; workmenSizeSelector.ts): one
   * option per size, in the size table's order, each with its own images and their alt/title/label,
   * named exactly as the gallery's above (the 60 × 24 ft size's images ARE the gallery, so its alts
   * are unchanged). Undefined on every other page, and whenever the SKU has no price options (which
   * includes it ever becoming purchasable): those pages keep the gallery-and-price layout below. */
  const withSizeImageMeta = (size: WorkmenSizeOption): WorkmenSizeView => ({
    ...size,
    imageMeta: size.images.map((img, i) => withImageBadge(imageMetaFor(img, i), img)),
  });
  const workmenSizeViews: WorkmenSizeView[] | undefined = workmenSizeOptions({
    sku: commerce?.sku,
    priceOptions,
    galleryImages,
  })?.map(withSizeImageMeta);
  /* The Portable Canteen Cabin for Workers's two sizes (owner's page copy, 2026-12-17; workmenDiningHall.ts), in
   * the same selector, named by the same rule. Undefined on every other page and whenever the SKU has no
   * price options. */
  const diningHallSizeViews: WorkmenSizeView[] | undefined = diningHallSizeOptions({
    sku: commerce?.sku,
    priceOptions,
    galleryImages,
  })?.map(withSizeImageMeta);
  /* The Portable Worker Sleeping Cabin's two furnished sizes (owner's page copy, 2026-12-17;
   * standaloneSleepingCabinSizes.ts), in the same selector, named by the same rule. Undefined on every
   * other page and whenever the SKU has no price options. */
  const sleepingCabinSizeViews: WorkmenSizeView[] | undefined = sleepingCabinSizeOptions({
    sku: commerce?.sku,
    priceOptions,
    galleryImages,
  })?.map(withSizeImageMeta);
  /** The page's size selector, if it has one: its sizes, the size selected on load and its radio group. */
  const sizeSelector = workmenSizeViews
    ? { sizes: workmenSizeViews, defaultSizeId: WORKMEN_DEFAULT_SIZE_ID, radioGroupName: undefined }
    : diningHallSizeViews
      ? { sizes: diningHallSizeViews, defaultSizeId: DINING_HALL_DEFAULT_SIZE_ID, radioGroupName: "prefab-workmen-dining-hall-size" }
      : sleepingCabinSizeViews
        ? { sizes: sleepingCabinSizeViews, defaultSizeId: SLEEPING_CABIN_DEFAULT_SIZE_ID, radioGroupName: SLEEPING_CABIN_RADIO_GROUP }
        : undefined;

  // Trust strip values: size (dimensions/area) + delivery. The rating + review count
  // are rendered by <ProductRatingSummary> (a client island seeded with reviewSummary),
  // so the top strip live-updates in lock-step with the reviews section below.
  const sizeSpec = (product.specifications || []).find((s) =>
    /dimension|^size|floor area|total area|sq ?ft|carpet area/i.test(s.label),
  );
  const sizeText = sizeSpec?.value;

  /* The info column beside the gallery, in four blocks, so the Workmen Accommodation size selector
   * can place them around its own gallery (WorkmenSizeSelector.tsx) while every other product page
   * renders them, in this order, in the same <div> as before. */
  /** Category link and SKU, the <h1> and the trust strip. */
  const productHeading = (
    <>
      <div className="flex items-center gap-4 mb-2">
        <Link
          href={categoryPath}
          className="text-accent font-medium text-sm tracking-wider hover:underline"
          data-category={product.categorySlug}
          title={`${product.category} — Portable Office Cabin`}
        >
          {/* Uppercased in the markup (not via CSS) so the exact category
              text appears in View Page Source / SSR HTML for crawlers. */}
          {product.category.toUpperCase()}
        </Link>
        <span className="text-xs text-muted-foreground font-mono bg-muted px-3 py-1 rounded-full">
          SKU: {offerProduct && offerCommerce ? offerCommerce.sku : product.sku}
        </span>
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground mb-4">
        {pageH1}
      </h1>

      {/* Trust & info strip — rating, size, Pan-India delivery + timeline */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-5 text-sm">
        {/* Star rating + review count (live-refreshing client island) */}
        <ProductRatingSummary productSlug={slug} initialSummary={reviewSummary} />

        {/* Size */}
        {sizeText && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Ruler className="h-4 w-4 text-accent" />
            <span className="font-medium text-foreground">Size:</span> {sizeText}
          </div>
        )}

        {/* Pan-India delivery + timeline. Hidden for on-site civil work: nothing is
            dispatched or transported, and the real programme is stated further down.
            Hidden for a built-to-brief project too: its timeline comes with the quote.
            Both windows come from shippingZones.ts — the dispatch window the feed's
            handling time uses and the zone transit range its transit times use — so this
            line cannot drift from them (it used to say a hand-typed "1–5 days transit"). */}
        {!isOnSiteService && !isBuiltToBrief && (
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Truck className="h-4 w-4 text-accent" />
            <span className="font-medium text-foreground">Pan-India Delivery</span>
            {/* No window for a quote-only SKU with a delivery note (quoteOnlyDeliveryNotes.ts):
                its estimate comes with the quotation, as the buy box says. */}
            {!deliveryNote && (
            <span>{`· Dispatch ${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days + ${TRANSIT_WORKING_DAYS.min}–${TRANSIT_WORKING_DAYS.max} working days transit`}</span>
            )}
          </div>
        )}
      </div>
    </>
  );
  /** Description, the brand / application / steel-grade box and a product family's size links. */
  const productIntro = (
    <>
      {/* The ISO 9001:2015 badge (IsoCertificationBadge) is not shown while the owner's
          certificate is pending: no certifying body, scope or validity is on record
          (claims inventory E1). The component is kept so it can be restored. */}
      {/^\s*</.test(product.description || "") ? (
        <div
          className="prose prose-sm sm:prose-base max-w-none text-muted-foreground mb-6 prose-headings:text-foreground prose-strong:text-foreground prose-a:text-accent"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
      ) : (
        <p className="text-lg text-muted-foreground mb-6 whitespace-pre-line">
          {product.description}
        </p>
      )}

      {/* Brand, Application & Material — shown on all product pages. A resold second-hand
          unit we did not build says "Sold by" instead of "Brand" (productIdentifiers.ts). */}
      <div className="border border-border/60 rounded-xl p-4 mb-6 bg-card/50">
        <dl className="space-y-3 text-sm">
          <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3">
            <dt className="font-semibold text-foreground sm:w-32 shrink-0">{brandRowLabel(commerce?.sku ?? product.sku)}</dt>
            <dd className="text-muted-foreground">Portable Office Cabin</dd>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 border-t border-border/40 pt-3">
            <dt className="font-semibold text-foreground sm:w-32 shrink-0">Application</dt>
            <dd className="text-muted-foreground">{getProductApplication(product.categorySlug, slug)}</dd>
          </div>
          {/* The product's documented material (documentedMaterial above). On a cast-in-place
              RCC house it is replaced by the structural row that governs the work. Withheld
              where the owner has not confirmed the build (hasUnconfirmedBuildSpec), on a
              built-to-brief project, and where the material names an unverified grade. */}
          {hasUnconfirmedBuildSpec ? null : isOnSiteService ? (
            <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 border-t border-border/40 pt-3">
              <dt className="font-semibold text-foreground sm:w-32 shrink-0">Structure</dt>
              <dd className="text-muted-foreground">
                RCC frame — concrete to IS 456, reinforcement to IS 1786, block masonry to
                IS 2185. Grades are fixed in your written specification.
              </dd>
            </div>
          ) : isBuiltToBrief || !documentedMaterial ? null : (
            <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 border-t border-border/40 pt-3">
              <dt className="font-semibold text-foreground sm:w-32 shrink-0">Material</dt>
              <dd className="text-muted-foreground">{documentedMaterial}</dd>
            </div>
          )}
          <div className="flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-3 border-t border-border/40 pt-3">
            <dt className="font-semibold text-foreground sm:w-32 shrink-0">MSME Certified</dt>
            <dd className="text-muted-foreground font-mono">UDYAM-TN-11-0068545</dd>
          </div>
        </dl>
      </div>

      {/* CHOOSE YOUR SIZE — only on a product family's parent page.
          Real <Link>s in the server HTML, so every standard size is crawlable
          without JavaScript and the URL alone decides which size is selected. */}
      {family && (
        <ProductSizeSelector
          family={family}
          /* This page IS the family's parent-rendered size, so that size shows as the
             selected one — a visitor on /products/container-office is looking at the
             25 ft x 14 ft build, not at "no size chosen". */
          selectedSizeSlug={parentRenderedVariant?.sizeSlug}
          className="mb-6"
        />
      )}
    </>
  );
  /** The price box: fixed price, the owner's price options, an indicative price, or "Contact us". */
  const priceBox = (
    <>
      {/* PRICE.
          Purchasable → the ONE fixed, GST-inclusive figure the customer actually pays
          for the item, straight from sellPrice(). It is the same number in the cart, at
          checkout, in the JSON-LD Offer and in the Merchant feed. There is deliberately
          no "price may vary" disclaimer: the base price is fixed, and a disclaimer that
          contradicts it is exactly the landing-page mismatch GMC disapproves for.
          Quote-only → no number at all. Showing an unconfirmed figure as if it were
          payable is the misrepresentation we are here to remove. */}
      {buyable && buyPrice !== undefined ? (
        <div className="bg-muted rounded-xl p-6 mb-6">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {/* Renders for NO SKU today — compareAtBasePrice is deliberately unset
                everywhere. It appears only where the unit genuinely sold higher. */}
            {compareAtPrice !== undefined && (
              <span className="text-xl text-muted-foreground line-through">
                {formatINR(compareAtPrice)}
              </span>
            )}
            <span className="font-display text-4xl font-bold text-foreground">
              {formatINR(buyPrice)}
            </span>
            {savePercent !== undefined && savePercent > 0 && (
              <span className="text-sm font-semibold text-accent bg-accent/10 px-2.5 py-1 rounded-full">
                Save {savePercent}%
              </span>
            )}
          </div>
          {/* The price above is the final, all-in figure for the item. */}
          <div className="text-sm text-muted-foreground mt-1">Inclusive of all taxes</div>
          {/* A family's parent page sells ONE size (rendersAtParent): name that configuration
              beside the price, from the size's own definition (length x width), so the price
              can never read as covering the other sizes in the selector above. Today this is
              only the Container Office Cabin's 25 ft x 14 ft unit (350 sq ft). */}
          {parentRenderedVariant && (
            <p className="text-sm font-medium text-foreground mt-2">
              {`Price for one ${parentRenderedVariant.sizeLabel} unit (${builtUpAreaSqFt(parentRenderedVariant)} sq ft)`}
            </p>
          )}
          {/* Required disclosure and genuinely true: freight is distance-based per
              src/data/shippingZones.ts and installation is a separate optional line. */}
          <p className="text-sm text-muted-foreground mt-3">
            Transport &amp; installation charges calculated at checkout based on delivery
            pincode.
          </p>
          {/* A location page selling another product's offer says so, because the cart
              and checkout show that product's name. */}
          {offerProduct && offerCommerce && (
            <p className="text-sm text-muted-foreground mt-3">
              Bought online as our{" "}
              <Link href={getProductDetailPath(offerProduct)} className="text-accent hover:underline">
                {offerCommerce.h1Title}
              </Link>{" "}
              listing (SKU {offerCommerce.sku}): the same item at the same price. Your cart
              and checkout show it under that name.
            </p>
          )}
        </div>
      ) : priceOptions ? (
        /* QUOTE-ONLY, with owner-set price options (quoteOnlyPriceOptions.ts): the owner's
           comparison table (configuration, gross area per floor, total gross floor area, base
           price including GST), the owner's note directly below it, and what the base package
           includes, stated once. Each row links to that option's own section further down,
           which repeats its price with the same note and holds its "Request a Site Quote"
           button; an option without a price shows "Request a Site Quote" in the price column.
           On phones each row stacks as label/value pairs, so nothing scrolls sideways.
           Display only: there is no Add to Cart, the JSON-LD carries no offer and the product
           stays out of the Merchant feed, because freight, unloading and stacking still need a
           quotation for the site. The table and the note are QuoteOnlyPriceOptionsTable, shared
           with the "Compare sizes" block; this price box is not rendered on a page with the size
           selector (the Workmen Accommodation page), whose selector shows the selected size's
           price and states the base package once. */
        <div className="bg-muted rounded-xl p-4 sm:p-6 mb-6" data-price-options={commerce?.sku}>
          <QuoteOnlyPriceOptionsTable priceOptions={priceOptions} />
          <QuoteOnlyBasePackage
            className="mt-4 border-t border-border/60 pt-4 space-y-1 text-sm"
            includes={priceOptions.includes}
            includedItems={priceOptions.includedItems}
            quotedSeparately={priceOptions.quotedSeparately}
            areaNote={priceOptions.areaNote}
          />
        </div>
      ) : packagePrice ? (
        /* QUOTE-ONLY PACKAGE OR BLOCK with an owner-approved price (the products are the keys of
           quoteOnlyPackagePrices.ts; not listed here, so a new page never edits this comment): one
           GST-inclusive price and, in the owner's words,
           what it covers and what is quoted separately. Display only: no Add to Cart, no JSON-LD offer,
           no Merchant feed item; the page's own copy holds the "Request a Site Quote" button. */
        <QuoteOnlyPackagePriceBox packagePrice={packagePrice} sku={commerce?.sku} />
      ) : layoutPrices ? (
        /* QUOTE-ONLY with owner-approved layout prices (quoteOnlyLayoutPrices.ts; today only the 40 × 10 ft
           Prefab Toilet & Bathroom Block for Labour Camps): "Choose your layout", one card per layout with each section's
           fixtures and its GST-inclusive base price, the "Request a Site Quote" button, which carries the
           selected layout into the enquiry form, and the owner's note. Display only: no Add to Cart, no
           JSON-LD offer, no Merchant feed item. The chooser is a client component, so it gets display
           strings only (layoutChooserView), never the stored pre-GST figures. */
        <QuoteOnlyLayoutChooser
          view={layoutChooserView(layoutPrices)}
          product={{ id: product.id, name: pageH1 }}
          sku={commerce?.sku}
        />
      ) : commerce?.showIndicativePrice ? (
        /* QUOTE-ONLY, but the owner has supplied an indicative project price.
           The figure is shown as a clearly-labelled "starting from" with GST
           broken out and the total spelled in full, so nothing is implied to be
           payable online: there is no Add to Cart, and feedEligible() still
           excludes this SKU (kind:"custom" + priceConfirmed:false). Every number
           comes from sellPrice()/gstAmount() so the page can never drift from the
           arithmetic used everywhere else on the site. */
        <div className="bg-muted rounded-xl p-6 mb-6">
          <div className="text-sm font-medium text-muted-foreground">
            Starting from
            {commerce.size ? ` · ${commerce.size}` : ""}
          </div>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-2">
            <span className="font-display text-4xl font-bold text-foreground">
              {formatINR(sellPrice(commerce.basePrice))}
            </span>
            <span className="text-sm text-muted-foreground">
              incl. {GST_PERCENT_LABEL} GST
            </span>
          </div>

          <dl className="mt-4 space-y-1.5 border-t border-border/60 pt-3 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">Base price (excl. GST)</dt>
              <dd className="font-medium text-foreground">
                {formatINR(commerce.basePrice)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-muted-foreground">GST @ {GST_PERCENT_LABEL}</dt>
              <dd className="font-medium text-foreground">
                {formatINR(gstAmount(commerce.basePrice))}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-border/60 pt-2">
              <dt className="font-semibold text-foreground">Total payable</dt>
              <dd className="font-display text-lg font-bold text-foreground">
                {formatINR(sellPrice(commerce.basePrice))}
              </dd>
            </div>
          </dl>

          <p className="text-sm text-muted-foreground mt-3">
            Indicative project price for the configuration above
            {commerce.size ? ` (${commerce.size})` : ""}. Transport and installation
            are quoted separately by site. Send us your capacity, layout and location
            and our team will share a written quotation with the binding figure.
          </p>
        </div>
      ) : (
        <div className="bg-muted rounded-xl p-6 mb-6">
          <div className="font-display text-2xl font-bold text-foreground">
            Contact us for pricing
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            This unit is priced per requirement. Send us your size, specification and
            delivery location and our team will share a written quotation.
          </p>
        </div>
      )}
    </>
  );
  /** Key specs, delivery and availability, the buy or contact buttons, and the key features. */
  const productBuyBox = (
    <>
      {/* Key specs — true for purchasable AND quote-only SKUs alike; only the price
          is gated. Driven entirely by getKeySpecs(commerce). */}
      {commerce && <ProductKeySpecs commerce={commerce} className="mb-6" />}

      {/* Delivery window + fulfilment status, server-rendered right above the CTAs.

          A PURCHASABLE product is a standard, fixed-price item you can buy and pay for
          online right now, so it must NOT read as "not in stock". It shows "Available to
          Order" and the real dispatch lead time (DISPATCH_WORKING_DAYS, 7–10 working days),
          which is byte-identical to the <g:min/max_handling_time> in the Merchant feed and
          to the handlingTime in the JSON-LD — so the page, the feed and the schema agree.
          Showing "Made to Order" beside a working Add-to-Cart button is precisely the kind
          of mixed signal ("user cannot complete purchase") that suspended the account.

          A QUOTE-ONLY SKU keeps its own deliveryDays window. Its pill reads "Available to Order"
          too (AVAILABILITY_PILL_LABEL, owner 2026-12-21: every product is available to order, on
          enquiry); it no longer reads "Made to Order". Its buttons stay WhatsApp / Call.

          The visible wording is decoupled from the JSON-LD availability ENUM by design: the
          schema still emits InStock for `inStock` SKUs (availability answers "can you fulfil
          this order?"). Do NOT let the price or the availability enum drift from the markup. */}
      {commerce && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4 text-sm">
          {/* A quote-only SKU listed in quoteOnlyDeliveryNotes.ts states no window at all
              (owner, 2026-12-04: MS Container Office Cabin, #426); every other SKU is unchanged. */}
          {deliveryNote ? (
            <span className="flex items-start gap-1.5 text-muted-foreground">
              <Truck className="h-4 w-4 shrink-0 mt-0.5 text-accent" />
              <span>{deliveryNote}</span>
            </span>
          ) : (
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <Truck className="h-4 w-4 text-accent" />
            <span className="font-medium text-foreground">
              {buyable ? "Dispatch:" : "Delivery:"}
            </span>{" "}
            {buyable
              ? `Within ${DISPATCH_WORKING_DAYS.min}–${DISPATCH_WORKING_DAYS.max} working days`
              : commerce.deliveryDays}
          </span>
          )}
          {/* Left out only for a quote-only SKU listed in quoteOnlyAvailabilityPill.ts; a purchasable
              SKU always keeps its "Available to Order" pill. */}
          {availabilityPill && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground">
            <span
              className={`h-2 w-2 rounded-full ${commerce.inStock ? "bg-green-500" : "bg-amber-500"}`}
              aria-hidden="true"
            />
            {AVAILABILITY_PILL_LABEL}
          </span>
          )}
        </div>
      )}

      <ProductActions product={product} showWarranty={!hasUnconfirmedBuildSpec} />

      {/* Features */}
      <div className="border-t border-border pt-6">
        <h3 className="font-display font-semibold text-lg mb-4">Key Features</h3>
        <ul className="grid sm:grid-cols-2 gap-3">
          {(product.features || []).map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{feature}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  return (
    <>
      {/* ▶ LCP ELEMENT (product detail, mobile): the main product gallery image.
          On mobile the lg:grid-cols-2 layout stacks, so this image is the first and
          largest above-the-fold paint (the H1 sits below it). It is optimized three
          ways: (1) ProductGallery renders it via next/image with `priority`, which
          ITSELF injects the correct <link rel=preload as=image imagesrcset=…
          imagesizes=…> into <head> — pointing at the /_next/image variant the browser
          will actually request; (2) `sizes="(max-width:1024px) 100vw, 50vw"` keeps
          that variant slot-sized (AVIF/WebP); (3) the 4/3 aspect-ratio box reserves
          space → no CLS.

          There is deliberately NO hand-written preload here any more. The previous one
          pointed at the RAW file (`/images/products/x.webp`) while next/image fetches
          `/_next/image?url=…&w=750&q=75` — a different URL, so it preloaded a file the
          optimized path never uses. Verified in the served HTML: it downloaded the
          full-size original at fetchPriority=high alongside the real LCP fetch, taking
          bandwidth from the image it was meant to accelerate. The raw file is only ever
          used by OptimizedImage's stage-2 fallback, i.e. when the optimizer has already
          failed — which is not a path worth preloading for. */}
      <Layout>
        <JsonLd data={pageGroupNode ? [pageProductNode, breadcrumb, pageGroupNode] : [pageProductNode, breadcrumb]} />

      {/* Breadcrumb */}
      <section className="bg-muted/50 py-4 border-b border-border">
        <div className="container-custom">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-muted-foreground hover:text-accent">Home</Link>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Link href="/products" className="text-muted-foreground hover:text-accent">Products</Link>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <Link href={categoryPath} className="text-muted-foreground hover:text-accent">
              {product.category}
            </Link>
            <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            {/* A product child sits under its parent product, as in the URL and the BreadcrumbList
                JSON-LD above. The visible trail used to skip this crumb, so the two disagreed. */}
            {parentProduct && (
              <>
                <Link
                  href={getProductDetailPath(parentProduct)}
                  className="text-muted-foreground hover:text-accent truncate"
                >
                  {getCommerce(parentProduct.id)?.h1Title || parentProduct.name}
                </Link>
                <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              </>
            )}
            {/* Same text as the page <h1> and as the last crumb of the BreadcrumbList JSON-LD. The two
                used to differ (catalogue name vs commerce H1, e.g. "MS Portable Cabins" vs
                "MS Portable Cabin"), so the visible trail and the markup disagreed. */}
            <span className="text-foreground font-medium truncate" aria-current="page">{pageH1}</span>
          </nav>
        </div>
      </section>

      {/* Product Detail */}
      <section className="section-padding">
        <div className="container-custom">
          {/* The Workmen Accommodation page (POC-WA-G1) shows the owner's size selector here (owner's
              brief, 2026-12-15): the gallery on the left; the size cards, the selected size's details,
              price and "Request a Site Quote" on the right, then the rest of the info column; on
              mobile the size cards come above the image. The Portable Canteen Cabin for Workers page (POC-WDH)
              shows the same selector for its two sizes (owner's page copy, 2026-12-17), and so does the
              Portable Worker Sleeping Cabin (POC-SSC) for its two furnished sizes (owner's page copy,
              2026-12-17). Every other product page renders the gallery and the info column exactly as before. */}
          {sizeSelector && priceOptions ? (
            <WorkmenSizeSelector
              sizes={sizeSelector.sizes}
              defaultSizeId={sizeSelector.defaultSizeId}
              radioGroupName={sizeSelector.radioGroupName}
              sizeLegend={priceOptions.sizeLegend}
              priceLabel={priceOptions.priceLabel}
              header={productHeading}
              details={
                <>
                  {productIntro}
                  {productBuyBox}
                </>
              }
              priceNote={priceOptions.priceNote}
              includes={priceOptions.includes}
              includedItems={priceOptions.includedItems}
              quotedSeparately={priceOptions.quotedSeparately}
              areaNote={priceOptions.areaNote}
              product={{ id: product.id, name: product.name }}
              gallery={{
                productName: product.name,
                productImageAlt: imageAlt,
                productImageTitle: imageTitle,
                featured: featuredBadge,
                inStock: product.inStock,
                purchasable: buyable,
                note: getProductGalleryNote(slug),
              }}
            />
          ) : (
            <div className="grid lg:grid-cols-2 gap-12">
              <ProductGallery
                galleryImages={galleryImages}
                productName={product.name}
                productImageAlt={imageAlt}
                productImageTitle={imageTitle}
                imageMeta={labelledImageMeta}
                featured={featuredBadge}
                inStock={product.inStock}
                purchasable={buyable}
                availabilityPill={availabilityPill}
                note={getProductGalleryNote(slug)}
                fit={getProductGalleryFit(slug)}
              />

              {/* Info */}
              <div>
                {productHeading}
                {productIntro}
                {priceBox}
                {productBuyBox}
              </div>
            </div>
          )}

          {/* Compare sizes: the owner's comparison table (2026-12-14), one row per size, each linking to
              its section below. On the Workmen Accommodation page it sits under the size selector,
              which shows the selected size's price beside the gallery (owner's brief, 2026-12-15); the
              Portable Canteen Cabin for Workers's two sizes likewise (owner's size table, 2026-12-17). */}
          {sizeSelector && priceOptions && (
            <section id="compare-sizes" aria-labelledby="compare-sizes-heading" className="mt-16">
              <h2 id="compare-sizes-heading" className="font-display text-2xl font-bold text-foreground mb-6">
                Compare sizes
              </h2>
              <div className="bg-muted rounded-xl p-4 sm:p-6" data-price-options={commerce?.sku}>
                <QuoteOnlyPriceOptionsTable priceOptions={priceOptions} />
              </div>
            </section>
          )}

          {/* Specifications. Below sm (640 px) the cells use 12 px side padding, and a value word too long for its
              cell may break, so a long label or value never makes the table wider than its overflow-hidden card
              (at 320 px the 24 px padding pushed long words past the card and cut them off). From sm up the cells
              keep px-6 and normal wrapping, exactly as before. Wording and data are unchanged. */}
          <div className="mt-16">
            <h2 className="font-display text-2xl font-bold text-foreground mb-6">Specifications</h2>
            <div className="bg-card rounded-xl shadow-card overflow-hidden">
              <table className="w-full">
                <tbody>
                  {(product.specifications || []).map((spec, index) => (
                    <tr key={spec.label} className={index % 2 === 0 ? "bg-muted/30" : "bg-card"}>
                      <td className="px-3 sm:px-6 py-4 font-medium text-foreground w-1/3">{spec.label}</td>
                      <td className="px-3 sm:px-6 py-4 text-muted-foreground max-sm:[overflow-wrap:anywhere]">{spec.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Site-office pair: the product's OWN section, directly under its Specifications table.
              Renders nothing for any product without an entry in src/data/siteOfficeOwnSections.ts. */}
          <SiteOfficeOwnSection productId={product.id} sharedGuideBelow={rendersSharedSiteOfficeGuide} />
          {/* Sizes sold apart from the priced configuration in the table above (enquiry only, no ₹).
              Renders only for products listed in src/data/productEnquirySizes.ts. */}
          <ProductEnquirySizes productId={product.id} />
          {/* Delivery and installation terms in the HTML, from the checkout constants (deliveryCopy.ts).
              Renders only for PRODUCT_DELIVERY_SECTION_IDS (the 4-unit toilet block). */}
          <ProductDeliveryInstallation productId={product.id} />
          {/* "What's included at this price" + a separate section for other sizes, grades and packages.
              Renders only for products with a verified entry in src/data/productInclusions.ts. */}
          <WhatsIncludedAtThisPrice productId={product.id} />

          {/* A catalogue module's own page section (src/catalogue/views.ts); nothing for any other product. */}
          {CatalogueContent && <div className="mt-16"><CatalogueContent /></div>}

          {/* Category-specific content (server-rendered) */}
          {/* No general toilet guide on portable-toilet PRODUCT pages (owner, 30 Nov 2026): PortableToiletContent is
              the main content of the /products/portable-toilet-cabin types page (#358) and stays there only. Rendering
              it here too made the 4-unit block page ~86% the same text as that page. */}
          {cs === "portable-cabins" && slug === "porta-cabin" && <div className="mt-16"><PortaCabinContent offer={contentOffer} /></div>}
          {cs === "portable-cabins" && slug === "ms-portable-cabin" && <div className="mt-16"><MSPortableCabinContent /></div>}
          {cs === "portable-cabins" && slug === "steel-portable-cabin" && <div className="mt-16"><SteelPortableCabinContent /></div>}
          {cs === "portable-cabins" && slug === "office-portable-cabin" && <div className="mt-16"><OfficePortableCabinContent /></div>}
          {cs === "portable-cabins" && slug === "prefabricated-portable-cabin" && <div className="mt-16"><PrefabricatedPortableCabinContent /></div>}
          {cs === "portable-cabins" && slug === "prefabricated-labour-hutments-staff-accommodation" && <div className="mt-16"><LabourHutmentsStaffAccommodationContent /></div>}
          {cs === "portable-cabins" && slug === "prefab-porta-cabin" && <div className="mt-16"><PrefabPortaCabinContent /></div>}
          {cs === "portable-cabins" && slug === "labor-hutments" && <div className="mt-16"><LaborHutmentsContent /></div>}
          {cs === "portable-cabins" && slug === "cabin-portable" && <div className="mt-16"><CabinPortableContent /></div>}
          {cs === "portable-cabins" && slug === "portable-shop-cabin" && <div className="mt-16"><PortableShopCabinContent offer={contentOffer} /></div>}
          {cs === "site-office-containers" && slug === "construction-site-portable-office" && <div className="mt-16"><ConstructionSitePortableOfficeContent offer={contentOffer} /></div>}
          {cs === "site-office-containers" && slug === "site-office-container-manufacturers" && <div className="mt-16"><SiteOfficeContainerManufacturersContent /></div>}
          {cs === "site-office-containers" && slug === "steel-portable-office-container" && <div className="mt-16"><SteelPortableOfficeContainerContent /></div>}
          {rendersSharedSiteOfficeGuide && <div className="mt-16"><SiteOfficeContainerContent offer={contentOffer} shellLine={siteOfficeShellLine(commerce?.material)} /></div>}
          {cs === "container-offices" && slug === "container-office" && <div className="mt-16"><ContainerOfficeGenericContent /></div>}
          {cs === "container-offices" && slug === "ms-container-office-cabin" && <div className="mt-16"><MSContainerOfficeCabinContent /></div>}
          {cs === "container-offices" && slug === "cabins-in-office" && <div className="mt-16"><CabinsInOfficeContent /></div>}
          {cs === "container-offices" && slug === "vip-container-office" && <div className="mt-16"><VipContainerOfficeContent /></div>}
          {/* SLUG-ONLY on purpose: the owner recategorises products in the admin DB (2026-08-16:
              Marketing Office moved to the DB-driven "Prefab Building" category), and a cs guard
              here silently dropped the whole owner-written narrative when categorySlug changed.
              These copy blocks belong to the PRODUCT (its slug is its identity), not to whatever
              category it is filed under this month. */}
          {slug === "marketing-office" && <div className="mt-16"><MarketingOfficeContent /></div>}
          {slug === "prefab-marketing-office" && <div className="mt-16"><PrefabMarketingOfficeContent /></div>}
          {slug === "construction-individual-building" && <div className="mt-16"><ConstructionIndividualBuildingContent /></div>}
          {slug === "container-cafe-restaurant" && <div className="mt-16"><ContainerCafeRestaurantContent /></div>}
          {/* Owner's page copy, 2026-12-15, rewritten 2026-12-17 (enquiry-only; its sizes, furnishings and
              prices are in the size selector above). */}
          {slug === "standalone-sleeping-cabin" && <div className="mt-16"><StandaloneSleepingCabinContent /></div>}
          {/* Owner's page copy, 2026-12-15 (enquiry-only package; its price is also in the price box above). */}
          {slug === "compact-workforce-site" && <div className="mt-16"><CompactWorkforceSiteContent /></div>}
          {/* Owner's listing copy, 2026-12-16 (enquiry-only block; its listed price is also in the price box above). */}
          {slug === "labour-colony-120x24-g2" && <div className="mt-16"><LabourColony120x24G2Content /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its sizes and prices are in the size selector above). */}
          {slug === "prefab-workmen-dining-hall" && <div className="mt-16"><PrefabWorkmenDiningHallContent /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its layouts and prices are in the price box above). */}
          {slug === "prefab-toilet-shower-block-40x10" && <div className="mt-16"><PrefabToiletShowerBlockContent /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its ex-works price is also in the price box above). */}
          {slug === "tool-crib-issue-counter-container" && <div className="mt-16"><ToolCribIssueCounterContainerContent /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its ex-works price is also in the price box above). */}
          {slug === "driver-rest-dispatch-cabin" && <div className="mt-16"><DriverRestDispatchCabinContent /></div>}
          {/* Owner's page copy, 2026-12-18 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-courtyard-house" && <div className="mt-16"><PortableCourtyardHouseContent /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its ex-works price is also in the price box above). */}
          {slug === "portable-studio-home-30x12" && <div className="mt-16"><PortableStudioHomeContent /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-1bhk-home" && <div className="mt-16"><Portable1BhkHomeContent /></div>}
          {/* Owner's page copy, 2026-12-18 (enquiry-only; its base price is also in the price box above). */}
          {slug === "prefab-laundry-room-cabin" && <div className="mt-16"><PrefabLaundryRoomCabinContent /></div>}
          {/* Owner's page copy, 2026-12-17 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "portable-farm-stay-room" && <div className="mt-16"><PortableFarmStayRoomContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "weighbridge-operator-cabin" && <div className="mt-16"><WeighbridgeOperatorCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "prefabricated-classroom" && <div className="mt-16"><PrefabricatedClassroomContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-bakery-outlet-cabin" && <div className="mt-16"><PortableBakeryOutletCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "portable-school-library" && <div className="mt-16"><PortableSchoolLibraryContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-cctv-monitoring-room-cabin" && <div className="mt-16"><PortableCctvMonitoringRoomCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-mobile-repair-shop-cabin" && <div className="mt-16"><PortableMobileRepairShopCabinContent /></div>}
          {/* Owner's page copy, 2026-12-24 (enquiry-only). Its price table and GST answer read the price-box record. */}
          {slug === "portable-flower-shop" && <div className="mt-16"><PortableFlowerShopContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "portable-computer-lab" && <div className="mt-16"><PortableComputerLabContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-maintenance-workshop" && <div className="mt-16"><PortableMaintenanceWorkshopContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "portable-ticket-counter-cabin" && <div className="mt-16"><PortableTicketCounterCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-first-aid-room-cabin" && <div className="mt-16"><PortableFirstAidRoomCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "portable-salon-cabin" && <div className="mt-16"><PortableSalonCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its ex-works base price is also in the price box above). */}
          {slug === "portable-retail-showroom" && <div className="mt-16"><PortableRetailShowroomContent /></div>}
          {/* Owner's page copy, 2026-12-18 (enquiry-only; its ex-works price is also in the price box above). */}
          {slug === "resort-reception-cabin" && <div className="mt-16"><ResortReceptionCabinContent /></div>}
          {/* Owner's page copy, 2026-12-19 (enquiry-only; its base price is also in the price box above). */}
          {slug === "electrical-control-room-cabin" && <div className="mt-16"><ElectricalControlRoomCabinContent /></div>}
          {/* Owner's page copy, 2026-12-23 (enquiry-only; its ex-works price is also in the price box above). */}
          {slug === "portable-glass-office-cabin" && <div className="mt-16"><PortableGlassOfficeCabinContent /></div>}
          {/* Owner's page copy, 2026-12-24 (enquiry-only; its ex-works price is also in the price box above). */}
          {slug === "portable-restaurant-cabin" && <div className="mt-16"><PortableRestaurantCabinContent /></div>}
          {/* Owner's page copy, 2026-12-24 (enquiry-only). Its "Pricing" sentence reads the price-box record. */}
          {slug === "portable-cloud-kitchen" && <div className="mt-16"><PortableCloudKitchenContent /></div>}
          {/* marketing-office + prefab-marketing-office carry their own full narrative above —
              without them in this exclusion list the generic container copy rendered TWICE-over
              beneath the owner's copy (live bug fixed 2026-08-16). */}
          {isStaticProduct && cs === "container-offices" && !["container-office","ms-container-office-cabin","cabins-in-office","vip-container-office","marketing-office","prefab-marketing-office"].includes(slug) && <div className="mt-16"><ContainerOfficeContent offer={contentOffer} /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "shipping-container-for-sale" && <div className="mt-16"><ShippingContainerForSaleContent offer={contentOffer} /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "used-shipping-container-for-sale" && <div className="mt-16"><UsedShippingContainerForSaleContent offer={contentOffer} /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "cargo-container-for-sale" && <div className="mt-16"><CargoContainerForSaleContent offer={contentOffer} /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "shipping-container-rental" && <div className="mt-16"><ShippingContainerRentalContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "used-20ft-shipping-container-as-is-grade" && <div className="mt-16"><ShippingContainerKormangalaContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "refurbished-20ft-shipping-container-premium" && <div className="mt-16"><ShippingContainerKrishnagiriContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "refurbished-20ft-shipping-container-industrial" && <div className="mt-16"><ShippingContainerSIPCOTContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "used-20ft-shipping-container-wind-water-tight" && <div className="mt-16"><ShippingContainerChennaiContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "refurbished-20ft-shipping-container" && <div className="mt-16"><ShippingContainerNarsapuraContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "used-20ft-shipping-container-cargo-worthy" && <div className="mt-16"><ShippingContainerPeenyaContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "cargo-storage-containers" && <div className="mt-16"><CargoStorageContainersContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "cargo-containers" && <div className="mt-16"><CargoContainersContent /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "cargo-storage-containers-pink" && <div className="mt-16"><CargoStorageContainersPinkContent offer={contentOffer} /></div>}
          {cs === "cargo-storage-shipping-containers" && slug === "cargo-shipping-container" && <div className="mt-16"><CargoShippingContainerContent /></div>}
          {cs === "g1-workmen-accommodation" && slug === "workmen-accommodation" && <div className="mt-16"><WorkmenAccommodationContent /></div>}
          {cs === "g1-workmen-accommodation" && slug === "labour-colony" && <div className="mt-16"><LabourColonyContent /></div>}
          {cs === "security-cabins" && slug === "security-cabin" && <div className="mt-16"><SecurityCabinContent /></div>}

          {/* Buyer guide for the catalogue products that have no *Content component of their own
              (Guard Security Cabin, 40ft Bunkhouse, Luxury Prefab Villa, 20ft Storage Container).
              Keyed by the static catalogue id; renders nothing for every other product. */}
          <ProductBuyerGuide productId={product.id} />

          {/* PORTABLE CABINS — hub + guide cross-links, server-rendered on every product in the
              category. This REPLACES the former fallback that rendered the hub's entire long-form
              guide (PortableCabinContent) on any portable-cabins product without copy of its own:
              the identical ten-section text was live on /products/portable-cabin, the Executive
              20ft and the 40ft Bunkhouse at once. The hub now owns that text; product pages link
              up to it (and to three relevant guides) instead. Removed 2026-10-10 with approval. */}
          {cs === "portable-cabins" && <PortableCabinGuideLinks productSlug={slug} />}

          {/* Fresh, in-depth, original sections for SEO pages */}
          <FreshInsightSection slug={slug || ""} />

          {/* Child tier of the SEO hierarchy: "Guides & buying help" grid linking every
              /products/<slug>/<child> page. Registry-driven (productChildPages.ts) and
              renders nothing for products without children, so mounting it unconditionally
              is free today and lights up per product as child groups are authored. */}
          <ProductGuidesSection parentSlug={slug || ""} />

          {/* Category-matched delivery-area and buying-guide links, plus a route back to the
              category comparison. Same link lists as the category page; nothing for categories
              without an entry in CATEGORY_LINKS. */}
          <ProductContextLinks categorySlug={product.categorySlug} categoryName={product.category} />

          {/* Customer Reviews (server-rendered list + client submit) */}
          <ProductReviews
            initialReviews={reviews}
            initialSummary={reviewSummary}
            productSlug={slug}
            productName={pageH1}
          />

          {/* Related Products */}
          {relatedRail.length > 0 && (
            <div className="mt-16">
              {/* flex-wrap below sm: on a phone, a long category ("Related G+1 Workmen Accommodation")
                  plus the nowrap View All button is wider than the screen, so the button drops below
                  the heading. sm and up keep the single row. */}
              <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-y-3 mb-6">
                {/* ONE template literal → ONE contiguous text node, so the raw server HTML carries
                    "Related Portable Cabins" without React's <!-- --> separator (the site-wide
                    SSR-diff convention, see the "Showing …" note in src/views/Products.tsx). */}
                <h2 className="font-display text-2xl font-bold text-foreground">
                  {crossSellProducts.length > 0 ? "Related Products" : `Related ${product.category}`}
                </h2>
                <Button variant="outline" asChild>
                  <Link href={categoryPath}>
                    View All
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedRail.map((related) => {
                  const tileImage = relatedImageFor(related);
                  const tilePrice = relatedPrices.get(related.id);
                  /* The tile badges its image as the product's own gallery does (getImageBadge); a
                   * product with no exact photo badges any other image too. A badged tile image with
                   * recorded alt text ("Concept view of …", "Reference image of …") uses it, so the
                   * alt says what the badge says; any other tile keeps the generic alt. */
                  const tileBadge =
                    getImageBadge(tileImage) ??
                    (!hasExactProductPhoto(related) && !isPhotoNoticeImage(tileImage)
                      ? getImageSourceLabel(tileImage)
                      : undefined);
                  return (
                  <Link
                    key={related.id}
                    href={getProductDetailPath(related)}
                    className="group bg-card rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all"
                  >
                    <div className="relative aspect-video bg-muted">
                      <Image
                        src={tileImage}
                        alt={
                          (tileBadge && getImageAltText(tileImage)) ||
                          `${getCommerce(related.id)?.h1Title || related.name} — ${related.category} by Portable Office Cabin`
                        }
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                      {/* The pill shows only while image labels are on (SHOW_IMAGE_LABELS, off since the
                          owner's 2026-12-15 request); tileBadge still picks the tile's alt text above. */}
                      {visibleImageLabel(tileBadge) && (
                        <span className="absolute top-3 right-3 z-10 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white">
                          {visibleImageLabel(tileBadge)}
                        </span>
                      )}
                    </div>
                    <div className="p-4">
                      <span className="block text-[11px] font-medium uppercase tracking-wider text-accent">
                        {related.category}
                      </span>
                      {/* The commerce H1 where one exists, so the anchor matches the destination page's <h1>. */}
                      <h3 className="mt-1 font-semibold text-foreground group-hover:text-accent transition-colors line-clamp-1">
                        {getCommerce(related.id)?.h1Title || related.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {related.shortDescription}
                      </p>
                      {tilePrice && (
                        <p className="mt-2 font-semibold text-foreground">
                          {tilePrice.text}
                          <span className="block text-xs font-normal text-muted-foreground">{tilePrice.note}</span>
                        </p>
                      )}
                    </div>
                  </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>
      </Layout>
    </>
  );
}
