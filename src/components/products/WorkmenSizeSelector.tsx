"use client";

import { useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductGallery } from "@/components/products/ProductGallery";
import { QuoteOnlyBasePackage } from "@/components/products/QuoteOnlyBasePackage";
import type { WorkmenSizeOption } from "@/data/workmenSizeSelector";

// The enquiry form is click-only: defer its chunk out of the page's first-load JS, as
// DesignOptionQuoteButton does. (EnquiryModal returns null when closed, so gating the mount loses nothing.)
const EnquiryModal = dynamic(
  () => import("@/components/products/EnquiryModal").then((m) => ({ default: m.EnquiryModal })),
  { ssr: false },
);

/** One size, as the server prepared it: the option (workmenSizeSelector.ts) plus each image's alt/title. */
export interface WorkmenSizeView extends WorkmenSizeOption {
  /** Per-image alt/title (and optional visible label), aligned with `images`, as ProductGallery takes them. */
  imageMeta: { alt: string; title: string; label?: string }[];
}

interface WorkmenSizeSelectorProps {
  /** The sizes, in card order. */
  sizes: WorkmenSizeView[];
  /** The size selected on first render (server and client alike, so hydration matches). */
  defaultSizeId: string;
  /** The page's title block (category, SKU, <h1>, trust strip), server-rendered. */
  header: ReactNode;
  /** The rest of the info column (description, specification box, key specs, delivery, contact buttons, features). */
  details: ReactNode;
  /** The owner's note, shown directly below each confirmed price. */
  priceNote: string;
  /** What the listed base prices include (the sentence, then its items), and what is quoted separately (stated once). */
  includes: string;
  includedItems?: readonly string[];
  quotedSeparately: string;
  /** How the floor areas are measured. */
  areaNote?: string;
  /** The product the enquiry is recorded against; the selected size is sent with it. */
  product: { id: string; name: string };
  /** The radio group's name, unique to the page's one selector. Workmen Accommodation keeps its original name. */
  radioGroupName?: string;
  /** The heading over the size cards, and the label over the selected size's price (the owner's words). */
  sizeLegend?: string;
  priceLabel?: string;
  /** ProductGallery's product-level props (the images and their alts come from the selected size). */
  gallery: {
    productName: string;
    productImageAlt: string;
    productImageTitle?: string;
    featured?: boolean;
    inStock?: boolean;
    purchasable?: boolean;
    note?: string;
  };
}

/**
 * The size selector and gallery at the top of the Workmen Accommodation page (owner's brief, 2026-12-15).
 *
 * ONE piece of state, the selected size, drives everything that depends on it: the card highlight, the
 * main gallery image and the thumbnails, the dimensions, the floor area, the price (or "Request a Site
 * Quote" for a size without one) and the size sent with the enquiry. The gallery is the site's
 * ProductGallery, keyed by the size, so switching sizes remounts it on that size's first image; a
 * thumbnail inside a size changes only the main image.
 *
 * Each card is ONE control: a native radio button inside its <label>, so a click anywhere on the card,
 * image included, selects the size, and the arrow keys move between sizes as in any radio group.
 *
 * Layout. Desktop: the gallery on the left; the title, the size cards, the selected size's details,
 * price and "Request a Site Quote" on the right, then the rest of the info column. Mobile (one column):
 * the title, then the size cards ABOVE the image, so a customer can switch sizes and see the image
 * change without scrolling back, then the selected size's details and price, then the rest. The DOM
 * order is the mobile order; on desktop each block is placed in its grid cell.
 *
 * Display only: no cart, checkout or payment. "Request a Site Quote" opens the site's enquiry form
 * (EnquiryModal), recorded against the product with the selected size as its design option, so the
 * admin Enquiries, Leads and CRM screens show which size was asked about.
 *
 * The Portable Canteen Cabin for Workers (owner's page copy, 2026-12-17; workmenDiningHall.ts) uses the same
 * selector for its two single-storey sizes. A size without `totalArea` is single-storey: in place of the
 * G+1 rows (dimensions as the outside footprint, floors, area per floor and in total) it shows its
 * dimensions, its floor area and the owner's layout sentence. Two sizes get two cards side by side at
 * every width. Workmen Accommodation's six G+1 sizes render exactly as before.
 *
 * The Portable Worker Sleeping Cabin (owner's page copy, 2026-12-17; standaloneSleepingCabinSizes.ts) uses it
 * for its two furnished single-storey sizes: after the floor area, a "Sleeps" row and a "Furnishings
 * included" list (both optional, so the dining hall renders as before), and the owner's price label
 * "Price incl. 18% GST" (`priceLabel`, set per product; it defaults to "Base price including GST").
 */

/** Two sizes: two cards side by side at every width (about 45% of the column each, up to ~280 px). */
const TWO_CARD_GRID = "grid grid-cols-2 gap-3";
const TWO_CARD_IMAGE_SIZES = "(max-width: 1024px) 45vw, 280px";
/* Six sizes since the owner's 120 × 24 ft copy (2026-12-16; five since the 90 × 24 ft copy of the same
   day). One row of six only in the full-width column from 768 px, where a card is about 110 px wide or
   more, enough for "120 × 24 ft" on one line; otherwise two rows of three (from 640 px, and in the
   right-hand column beside the gallery from 1024 px, which is about 456 to 584 px wide), and three rows
   of two on phones. */
const SIX_CARD_GRID = "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6 lg:grid-cols-3";
const SIX_CARD_IMAGE_SIZES = "(max-width: 640px) 45vw, (max-width: 768px) 30vw, (max-width: 1024px) 15vw, 190px";

export function WorkmenSizeSelector({
  sizes,
  defaultSizeId,
  header,
  details,
  priceNote,
  includes,
  includedItems,
  quotedSeparately,
  areaNote,
  product,
  gallery,
  radioGroupName = "workmen-accommodation-size",
  sizeLegend = "Choose a size",
  priceLabel = "Base price including GST",
}: WorkmenSizeSelectorProps) {
  const [selectedId, setSelectedId] = useState(defaultSizeId);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const selected = sizes.find((size) => size.id === selectedId) ?? sizes[0];
  if (!selected) return null;
  const twoCards = sizes.length <= 2;

  return (
    <div className="grid gap-x-12 gap-y-6 lg:grid-cols-2" data-workmen-size-selector="">
      <div className="min-w-0 lg:col-start-2 lg:row-start-1">{header}</div>

      {/* The size cards. Above the image on mobile; under the title, beside the gallery, on desktop. */}
      <fieldset className="m-0 min-w-0 border-0 p-0 lg:col-start-2 lg:row-start-2">
        <legend className="mb-3 text-sm font-semibold text-foreground">{sizeLegend}</legend>
        {/* The card grid for the number of sizes (TWO_CARD_GRID / SIX_CARD_GRID above). */}
        <div className={twoCards ? TWO_CARD_GRID : SIX_CARD_GRID}>
          {sizes.map((size) => {
            const isSelected = size.id === selected.id;
            const cardImage = size.images[0];
            return (
              <label
                key={size.id}
                data-size-card={size.id}
                data-selected={isSelected ? "true" : "false"}
                className={`relative flex min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border-2 bg-card text-left transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background ${
                  isSelected ? "border-accent bg-accent/5 shadow-sm" : "border-border hover:border-accent/50"
                }`}
              >
                <input
                  type="radio"
                  name={radioGroupName}
                  value={size.id}
                  checked={isSelected}
                  onChange={() => setSelectedId(size.id)}
                  className="sr-only"
                />
                {/* The representative image: the size's first image. Decorative here (alt=""), because
                    the card's text names the size; the gallery carries the descriptive alts. A size with
                    no confirmed image gets a text-only card. */}
                {cardImage && (
                  <span className="relative block aspect-[3/2] bg-muted">
                    <Image
                      src={cardImage}
                      alt=""
                      fill
                      sizes={twoCards ? TWO_CARD_IMAGE_SIZES : SIX_CARD_IMAGE_SIZES}
                      className="object-cover"
                    />
                  </span>
                )}
                <span
                  className={`flex flex-1 flex-wrap content-center items-baseline gap-x-1 px-3 py-2.5 ${
                    cardImage ? "" : "min-h-[5.5rem] justify-center text-center"
                  }`}
                >
                  <span className="text-sm font-semibold leading-tight text-foreground">{size.footprint}</span>
                  {size.floors && (
                    <>
                      {" "}
                      <span className="text-sm font-medium leading-tight text-muted-foreground">{size.floors}</span>
                    </>
                  )}
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground shadow"
                  >
                    <Check className="h-4 w-4" />
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* The gallery of the selected size. Keyed by the size: switching sizes starts on its first image.
          "contain" shows every image whole in the 4:3 frame. The sizes' images are 3:2, 1:1, 4:3, 16:9 and
          3:1 (the 120 × 24 ft rear view), so no staircase, roof or stair foot is cropped, and the frame keeps
          its height when the size changes. */}
      <div className="min-w-0 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:self-start" data-size-gallery={selected.id}>
        {selected.images.length > 0 ? (
          <ProductGallery
            key={selected.id}
            galleryImages={selected.images}
            imageMeta={selected.imageMeta}
            productName={gallery.productName}
            productImageAlt={gallery.productImageAlt}
            productImageTitle={gallery.productImageTitle}
            featured={gallery.featured}
            inStock={gallery.inStock}
            purchasable={gallery.purchasable}
            note={gallery.note}
            fit="contain"
          />
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-muted p-6 text-center">
            <p className="font-display text-2xl font-bold text-foreground">{selected.label}</p>
          </div>
        )}
      </div>

      {/* The selected size: dimensions, floor area, price and the enquiry. */}
      <section
        aria-label="Selected size"
        className="min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6 lg:col-start-2 lg:row-start-3"
        data-selected-size={selected.id}
      >
        <div aria-live="polite" aria-atomic="true">
          <p className="text-sm font-medium text-muted-foreground">Selected size</p>
          <p className="mt-0.5 font-display text-2xl font-bold text-foreground" data-selected-label="">
            {selected.label}
          </p>
          {selected.layout && (
            <p className="mt-2 inline-flex rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              {selected.layout}
            </p>
          )}
          {selected.totalArea !== undefined ? (
            /* A G+1 block (Workmen Accommodation). */
            <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Dimensions</dt>
              <dd className="font-medium text-foreground" data-selected-dimensions="">
                {`${selected.footprint} (outside footprint)`}
              </dd>
              <dt className="text-muted-foreground">Floors</dt>
              <dd className="font-medium text-foreground">{selected.configuration}</dd>
              <dt className="text-muted-foreground">Floor area</dt>
              <dd className="font-medium text-foreground" data-selected-area="">
                {`${selected.areaPerFloor} per floor, ${selected.totalArea} in total (gross)`}
              </dd>
            </dl>
          ) : (
            /* A single-storey size (Portable Canteen Cabin for Workers): its dimensions, floor area and the owner's
               layout sentence, as the owner's size table gives them. */
            <dl className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
              <dt className="text-muted-foreground">Dimensions</dt>
              <dd className="font-medium text-foreground" data-selected-dimensions="">
                {selected.footprint}
              </dd>
              <dt className="text-muted-foreground">Floor area</dt>
              <dd className="font-medium text-foreground" data-selected-area="">
                {selected.areaPerFloor}
              </dd>
              {selected.layoutSummary && (
                <>
                  <dt className="text-muted-foreground">Layout</dt>
                  <dd className="font-medium text-foreground" data-selected-layout="">
                    {selected.layoutSummary}
                  </dd>
                </>
              )}
              {selected.sleeps && (
                <>
                  <dt className="text-muted-foreground">Sleeps</dt>
                  <dd className="font-medium text-foreground" data-selected-sleeps="">
                    {selected.sleeps}
                  </dd>
                </>
              )}
              {selected.furnishings && selected.furnishings.length > 0 && (
                <>
                  {/* On phones the list goes under its label, full width: beside the label it would
                      wrap every item at 320 px. */}
                  <dt className="col-span-2 text-muted-foreground sm:col-span-1">Furnishings included</dt>
                  <dd className="col-span-2 font-medium text-foreground sm:col-span-1" data-selected-furnishings="">
                    <ul className="list-disc space-y-0.5 pl-4">
                      {selected.furnishings.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </dd>
                </>
              )}
            </dl>
          )}
          <div className="mt-4 rounded-lg bg-muted p-4" data-selected-price="">
            {selected.price !== undefined ? (
              <>
                <p className="text-sm font-medium text-muted-foreground">{priceLabel}</p>
                <p className="mt-1 font-display text-3xl font-bold text-foreground">{selected.price}</p>
                <p className="mt-1 text-sm text-muted-foreground">{priceNote}</p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-muted-foreground">Price</p>
                <p className="mt-1 font-display text-2xl font-bold text-foreground">Request a Site Quote</p>
              </>
            )}
          </div>
        </div>
        <Button
          type="button"
          variant="accent"
          size="lg"
          className="mt-4 h-auto min-h-12 w-full whitespace-normal px-4 py-3 text-center"
          aria-haspopup="dialog"
          aria-label={`Request a Site Quote for the ${selected.label}`}
          data-site-quote-selected={selected.id}
          onClick={() => setEnquiryOpen(true)}
        >
          Request a Site Quote <ChevronRight className="ml-1 h-4 w-4 shrink-0" aria-hidden="true" />
        </Button>
        <QuoteOnlyBasePackage
          className="mt-4 space-y-1 border-t border-border/60 pt-4 text-sm"
          includes={includes}
          includedItems={includedItems}
          quotedSeparately={quotedSeparately}
          areaNote={areaNote}
        />
      </section>

      <div className="min-w-0 lg:col-start-2 lg:row-start-4">{details}</div>

      {enquiryOpen && (
        <EnquiryModal
          product={product}
          designOption={selected.label}
          isOpen={enquiryOpen}
          onClose={() => setEnquiryOpen(false)}
        />
      )}
    </div>
  );
}
