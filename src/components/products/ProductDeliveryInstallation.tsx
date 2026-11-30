// SERVER COMPONENT — "Delivery and installation" on the product pages in PRODUCT_DELIVERY_SECTION_IDS.
// Every line comes from src/data/deliveryCopy.ts, which reads src/data/shippingZones.ts — the same table
// checkout charges from and the same sentences the Shipping & Delivery pop-up prints — so the page can
// never promise more than the cart and checkout sell. No ₹ figure (the page's price box is its only price).
import { MinusCircle, Truck, Wrench, CheckCircle2, type LucideIcon } from "lucide-react";

import { PRODUCT_DELIVERY_SECTION_IDS, productDeliveryGroups, type WhatsIncludedGroup } from "@/data/deliveryCopy";

const ICONS: Record<WhatsIncludedGroup["kind"], LucideIcon> = {
  included: CheckCircle2,
  delivery: Truck,
  installation: Wrench,
  excluded: MinusCircle,
};

export function ProductDeliveryInstallation({ productId }: { productId: string }) {
  if (!PRODUCT_DELIVERY_SECTION_IDS.includes(productId)) return null;
  return (
    <section className="mt-16" aria-labelledby="delivery-installation">
      <h2 id="delivery-installation" className="font-display text-2xl font-bold text-foreground mb-4">
        Delivery and installation
      </h2>
      <ul className="grid gap-4 md:grid-cols-3">
        {productDeliveryGroups().map((g) => {
          const Icon = ICONS[g.kind];
          return (
            <li key={g.title} className="rounded-xl border border-border/60 bg-card p-5">
              <h3 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                <Icon className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
                {g.title}
              </h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground leading-relaxed list-disc pl-5">
                {g.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
