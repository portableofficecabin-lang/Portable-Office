import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { COMPANY } from "@/lib/company";
import { cn } from "@/lib/utils";

/** One cart row, as the WhatsApp message lists it. */
export interface QuotationCartRow {
  name: string;
  quantity: number;
}

/**
 * Shown on the cart and the checkout IN PLACE OF "Proceed to Checkout" / "Pay" when
 * computeTotals() sets `quotationRequired`: the cart holds a cabin sold online one per order,
 * on its own (src/lib/pricing/singleUnitOffers.ts), together with something else or more than
 * one of it. The customer's cart is left exactly as it is; this only offers the quotation route.
 *
 * Buttons wrap (whitespace-normal, h-auto) so a long label never runs past a 320px viewport.
 */
export function QuotationRequiredNotice({
  message,
  rows,
  stacked = false,
  className,
}: {
  message: string;
  rows: readonly QuotationCartRow[];
  /** Always stack the two buttons (for a narrow column such as the checkout summary). */
  stacked?: boolean;
  className?: string;
}) {
  const text = `Hi, I'd like a quotation for: ${rows.map((r) => `${r.name} × ${r.quantity}`).join("; ")}`;
  const whatsapp = `${COMPANY.whatsapp.url}?text=${encodeURIComponent(text)}`;
  return (
    <div role="status" data-quotation-required className={cn("rounded-lg border border-accent/40 bg-accent/5 p-4", className)}>
      <div className="flex items-start gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">This order needs a quotation</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed break-words">{message}</p>
        </div>
      </div>
      <div className={cn("mt-4 flex flex-col gap-3", !stacked && "sm:flex-row")}>
        <Button
          variant="accent"
          size="lg"
          className={cn("h-auto min-h-12 px-5 py-3 whitespace-normal text-balance leading-snug", !stacked && "sm:flex-1")}
          asChild
        >
          <Link href="/contact">Request a quotation</Link>
        </Button>
        <Button variant="outline" size="lg" className="h-auto min-h-12 px-5 py-3 whitespace-normal leading-snug" asChild>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer">
            WhatsApp us
          </a>
        </Button>
      </div>
    </div>
  );
}
