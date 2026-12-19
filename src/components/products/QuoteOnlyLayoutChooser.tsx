"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Check, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { QuoteOnlyLayoutChooserView } from "@/data/quoteOnlyLayoutPrices";

// The enquiry form is click-only: defer its chunk out of the page's first-load JS, as
// DesignOptionQuoteButton does. (EnquiryModal returns null when closed, so gating the mount loses nothing.)
const EnquiryModal = dynamic(
  () => import("@/components/products/EnquiryModal").then((m) => ({ default: m.EnquiryModal })),
  { ssr: false },
);

/**
 * The price box of a quote-only product with owner-approved layout prices (quoteOnlyLayoutPrices.ts;
 * today only the Prefab Toilet & Bathroom Block for Labour Camps): "Choose your layout", one card per layout with
 * each section's fixtures and the layout's GST-inclusive base price, the "Request a Site Quote" button and
 * the owner's note directly below. Rendered by ProductDetailServer.tsx in place of "Contact us for pricing".
 *
 * The props are prepared on the server (layoutChooserView): display strings only, because a client
 * component's props are serialised into the page HTML, and the stored pre-GST figures must not be.
 *
 * Each card is ONE control: a native radio button inside its <label>, so a click anywhere on the card
 * selects the layout and the arrow keys move between layouts, as in the Workmen Accommodation size
 * selector. The first layout is selected on the server and on the client alike, so hydration matches.
 * "Request a Site Quote" opens the site's enquiry form (EnquiryModal) with the selected layout as its
 * design option (owner's copy: "pass the selected layout into the enquiry form"), so the admin Enquiries,
 * Leads and CRM screens show which layout was asked about.
 *
 * Display only: no Add to Cart, no cart, checkout or payment, no JSON-LD offer, no Merchant feed item.
 * Every card wraps its text, so nothing scrolls sideways on a 320 px phone.
 */
export function QuoteOnlyLayoutChooser({
  view,
  product,
  sku,
}: {
  view: QuoteOnlyLayoutChooserView;
  /** Only the id and name are read by the enquiry form. */
  product: { id: string; name: string };
  sku?: string;
}) {
  const { heading, priceLabel, priceNote, layouts } = view;
  const [selectedId, setSelectedId] = useState(layouts[0]?.id);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const selected = layouts.find((layout) => layout.id === selectedId) ?? layouts[0];
  if (!selected) return null;

  return (
    <section
      id="choose-your-layout"
      aria-labelledby="choose-your-layout-heading"
      className="bg-muted rounded-xl p-4 sm:p-6 mb-6"
      data-layout-prices={sku}
    >
      <h2 id="choose-your-layout-heading" className="font-display text-xl font-bold text-foreground">
        {heading}
      </h2>
      <fieldset className="m-0 mt-4 min-w-0 border-0 p-0">
        <legend className="sr-only">{heading}</legend>
        <div className="grid gap-3">
          {layouts.map((layout) => {
            const isSelected = layout.id === selected.id;
            return (
              <label
                key={layout.id}
                data-layout-card={layout.id}
                data-selected={isSelected ? "true" : "false"}
                className={`relative block min-w-0 cursor-pointer rounded-xl border-2 bg-card p-4 text-left transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background ${
                  isSelected ? "border-accent bg-accent/5 shadow-sm" : "border-border hover:border-accent/50"
                }`}
              >
                <input
                  type="radio"
                  name="quote-only-layout"
                  value={layout.id}
                  checked={isSelected}
                  onChange={() => setSelectedId(layout.id)}
                  className="sr-only"
                />
                <span className="block pr-8 font-display text-lg font-bold leading-tight text-foreground">{layout.name}</span>
                {/* Each section and its fixtures, in the owner's column order (men's, then ladies'). */}
                <span className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
                  {layout.sections.map((section) => (
                    <span key={section.label} className="contents" data-layout-section={section.label}>
                      <span className="font-medium text-foreground">{section.label}</span>
                      <span className="text-muted-foreground">{section.fixtures}</span>
                    </span>
                  ))}
                </span>
                <span className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t border-border/60 pt-3">
                  <span className="text-sm text-muted-foreground">{priceLabel}</span>
                  <span className="whitespace-nowrap font-display text-2xl font-bold text-foreground" data-layout-price={layout.id}>
                    {layout.price}
                  </span>
                </span>
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground shadow"
                  >
                    <Check className="h-4 w-4" />
                  </span>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <Button
        type="button"
        variant="accent"
        size="lg"
        className="mt-4 h-auto min-h-12 w-full whitespace-normal px-4 py-3 text-center"
        aria-haspopup="dialog"
        aria-label={`Request a Site Quote for the ${selected.enquiryName}`}
        data-site-quote-selected={selected.id}
        onClick={() => setEnquiryOpen(true)}
      >
        Request a Site Quote <ChevronRight className="ml-1 h-4 w-4 shrink-0" aria-hidden="true" />
      </Button>
      <p className="text-sm text-muted-foreground mt-3">{priceNote}</p>
      {enquiryOpen && (
        <EnquiryModal
          product={product}
          designOption={selected.enquiryName}
          isOpen={enquiryOpen}
          onClose={() => setEnquiryOpen(false)}
        />
      )}
    </section>
  );
}
