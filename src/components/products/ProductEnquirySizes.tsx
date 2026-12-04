import Link from "next/link";

import { getProductEnquirySizes } from "@/data/productEnquirySizes";

/**
 * OTHER SIZES ON ENQUIRY: the sizes a product page lists apart from the one configuration its fixed
 * price buys (content rules in src/data/productEnquirySizes.ts). Renders nothing for a product
 * without an entry, so mounting it on every product page is free.
 *
 * Server component, plain HTML: no structured data, no price, no buy button.
 */

const p = "leading-relaxed text-muted-foreground";
const linkClass = "font-medium text-foreground underline underline-offset-4 hover:text-primary";

export function ProductEnquirySizes({ productId }: { productId: string }) {
  const section = getProductEnquirySizes(productId);
  if (!section) return null;

  return (
    <section className="mt-10 space-y-4" aria-labelledby={`enquiry-sizes-${productId}`}>
      <h2 id={`enquiry-sizes-${productId}`} className="font-display text-xl font-bold text-foreground md:text-2xl">
        {section.heading}
      </h2>
      <p className={p}>{section.intro}</p>
      <ul className="space-y-3">
        {section.options.map((option) => (
          <li key={option.label} className="rounded-xl bg-card px-5 py-4 shadow-card break-words">
            <span className="font-medium text-foreground">{option.label}:</span>{" "}
            <span className={p}>{option.detail}</span>{" "}
            <Link href={option.link.href} className={linkClass}>
              {option.link.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
