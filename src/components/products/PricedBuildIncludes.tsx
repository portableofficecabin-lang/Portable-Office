import { Check } from "lucide-react";
import type { PricedBuild } from "@/data/pricedBuilds";

/**
 * "This price is for …" — the configuration and the fittings a fixed price buys, rendered INSIDE the
 * price box so a buyer reads them next to the figure (src/data/pricedBuilds.ts holds the list and
 * says where each fact comes from). Server component, no ₹ figure of its own: the price box above
 * it shows the one price. Text wraps (min-w-0, break-words), so it cannot widen the box on mobile.
 */
export function PricedBuildIncludes({ build, className = "" }: { build: PricedBuild; className?: string }) {
  return (
    <div className={`border-t border-border/60 pt-4 ${className}`}>
      <p className="text-sm font-semibold text-foreground break-words">
        This price is for the standard {build.size} build, with:
      </p>
      <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
        {build.included.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground break-words">
        <span className="font-medium text-foreground">Not in this price:</span> {build.notIncluded}
      </p>
    </div>
  );
}
