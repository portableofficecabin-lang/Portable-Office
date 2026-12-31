// SERVER COMPONENT: "Portable Cabin Models, Sizes & Prices" on the range hub (/products/portable-cabin).
// Takes the place of the text-only models table (PortableCabinModelsTable, 2026-10-10; file kept) with photo cards in five
// groups, type filters and a comparison of up to three models (owner brief, 2026-12-03). The heading,
// the link to every model's product page and the two closing links are kept.
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Product } from "@/data/products";
import { portableCabinRangeModels } from "@/data/portableCabinRange";
import { CONCEPT_VIEW_LABEL, REFERENCE_IMAGE_LABEL, SHOW_IMAGE_LABELS } from "@/data/productImageDisclosure";
import { enquiryCardPriceFor, type EnquiryCardPrice } from "@/data/enquiryCardPrices";
import { PortableCabinRange } from "@/components/products/PortableCabinRange";

const linkClass =
  "inline-flex items-center gap-1.5 font-semibold text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded";

export function PortableCabinRangeSection({ products }: { products: Product[] }) {
  const models = portableCabinRangeModels(products);
  if (models.length === 0) return null;
  // The display price of each model not sold online, from the same record as its product page and listing
  // card (owner brief 2026-12-24). Worked out here, on the server, and handed to the client cards.
  const enquiryPrices: Record<string, EnquiryCardPrice> = {};
  for (const m of models) {
    const enquiry = m.price === null ? enquiryCardPriceFor(m.id) : undefined;
    if (enquiry) enquiryPrices[m.id] = enquiry;
  }

  return (
    <section aria-labelledby="portable-cabin-models-heading">
      <h2 id="portable-cabin-models-heading" className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-3">
        Portable Cabin Models, Sizes &amp; Prices
      </h2>
      <p className="text-muted-foreground leading-relaxed mb-6 max-w-3xl">
        {/* Models not sold online now show their product page's display price too (owner brief 2026-12-24), so
            the cart-and-checkout promise is limited to the models sold online, and the owner's decision-7
            sentence for enquiry-only products follows. */}
        Every model below shows its GST-inclusive price, the same figure you will see on its product page, or
        &ldquo;Request a quote&rdquo; where it is built to your brief. Models sold online are charged that price in
        the cart and at checkout, where transport and optional installation are calculated from your delivery
        PIN code. Final quotations for enquiry-only products depend on the selected configuration and applicable
        delivery charges.{" "}
        {/* Explains the image labels, so it shows only while they do (SHOW_IMAGE_LABELS, owner 2026-12-15). */}
        {SHOW_IMAGE_LABELS && (
          <>
            Images marked &ldquo;{CONCEPT_VIEW_LABEL}&rdquo; are AI-generated, and images marked &ldquo;
            {REFERENCE_IMAGE_LABEL}&rdquo; have an unverified source or show a different configuration: neither
            is a verified photograph of the unit sold.{" "}
          </>
        )}
        Open a model for its full specification table and gallery.
      </p>

      <PortableCabinRange models={models} enquiryPrices={enquiryPrices} />

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 max-w-5xl">
        <li className="rounded-xl border border-border/60 bg-card p-4 text-sm">
          <Link href="/products/category/portable-cabins" className={linkClass}>
            Browse the Portable Cabins category
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mt-1 text-muted-foreground">
            Product cards with photos, the buying guide and the full A–Z catalogue.
          </p>
        </li>
        <li className="rounded-xl border border-border/60 bg-card p-4 text-sm">
          <Link href="/products/metal-portable-cabin" className={linkClass}>
            Compare MS, galvanised and colour-coated builds
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="mt-1 text-muted-foreground">
            The metal portable cabin guide explains which skin suits which site before you choose.
          </p>
        </li>
      </ul>
    </section>
  );
}
