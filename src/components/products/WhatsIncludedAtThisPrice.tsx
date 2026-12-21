// SERVER COMPONENT — "What's included at this price" and, separately, the product's other sizes, grades,
// upgrades and custom packages. Renders only for products with a verified entry in src/data/productInclusions.ts
// that are sold online (shownInclusionGroupsFor); for every other product it renders nothing. Delivery and installation lines come from deliveryCopy.ts
// (= shippingZones.ts, what checkout charges). No ₹ figure: the price box carries the page's one price.
import Link from "next/link";
import { CheckCircle2, MinusCircle, ShieldCheck, Truck, Wrench, type LucideIcon } from "lucide-react";

import { PRODUCT_INCLUSIONS, shownInclusionGroupsFor, type InclusionGroup, type InclusionLine } from "@/data/productInclusions";

const ICONS: Record<InclusionGroup["kind"], LucideIcon> = {
  included: CheckCircle2,
  warranty: ShieldCheck,
  delivery: Truck,
  installation: Wrench,
  excluded: MinusCircle,
};

function Line({ line }: { line: InclusionLine }) {
  if (typeof line === "string") return <li>{line}</li>;
  return (
    <li>
      <Link href={line.href} className="text-accent hover:underline">
        {line.text}
      </Link>
    </li>
  );
}

const lineKey = (line: InclusionLine) => (typeof line === "string" ? line : line.href + line.text);

export function WhatsIncludedAtThisPrice({ productId }: { productId: string }) {
  const groups = shownInclusionGroupsFor(productId);
  const entry = PRODUCT_INCLUSIONS[productId];
  if (!groups || !entry) return null;
  return (
    <>
      <section className="mt-16" aria-labelledby="whats-included-at-this-price">
        <h2 id="whats-included-at-this-price" className="font-display text-2xl font-bold text-foreground mb-4">
          What&apos;s included at this price
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {groups.map((g) => {
            const Icon = ICONS[g.kind];
            return (
              <li key={g.title} className="rounded-xl border border-border/60 bg-card p-5">
                <h3 className="font-display text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                  <Icon className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
                  {g.title}
                </h3>
                <ul className="space-y-1.5 text-sm text-muted-foreground leading-relaxed list-disc pl-5">
                  {g.lines.map((line) => (
                    <Line key={lineKey(line)} line={line} />
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="mt-12" aria-labelledby="other-sizes-and-packages">
        <h2 id="other-sizes-and-packages" className="font-display text-2xl font-bold text-foreground mb-4">
          {entry.otherHeading}
        </h2>
        <p className="text-muted-foreground leading-relaxed mb-4 max-w-3xl">None of these is included in this price.</p>
        <ul className="space-y-2 text-muted-foreground leading-relaxed list-disc pl-5 max-w-3xl">
          {entry.other.map((line) => (
            <Line key={lineKey(line)} line={line} />
          ))}
        </ul>
      </section>
    </>
  );
}
