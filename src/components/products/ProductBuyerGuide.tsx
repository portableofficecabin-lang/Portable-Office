import Link from "next/link";
import { CheckCircle, ChevronDown, MessageCircle, Phone } from "lucide-react";

import { OptimizedImage } from "@/components/OptimizedImage";
import { COMPANY } from "@/lib/company";
import {
  BUYER_GUIDE_CREDENTIALS,
  getProductBuyerGuide,
  type GuideBullet,
  type GuideParagraph,
  type GuideTable,
} from "@/data/productBuyerGuides";
import { getImageAltText } from "@/data/productImageCaptions";

/**
 * PRODUCT BUYER GUIDE — renders the long-form buying help in src/data/productBuyerGuides.ts for the
 * few catalogue products that have no dedicated *Content component. Renders nothing for any other
 * product, so mounting it on every product page is free.
 *
 * Server component. FAQ answers sit inside native <details> elements so they are in the server HTML
 * (a Radix accordion unmounts closed panels), and no FAQPage JSON-LD is emitted: these are Merchant
 * landing pages, and the product's structured data stays exactly as it is. A guide's own images
 * render in a section after the FAQs, outside the product gallery, so they are not in the Product
 * JSON-LD image list or the Merchant feed.
 */

const h2 = "font-display text-2xl font-bold text-foreground md:text-3xl";
const h3 = "font-display text-xl font-semibold text-foreground md:text-2xl";
const p = "leading-relaxed text-muted-foreground";
const linkClass = "font-medium text-foreground underline underline-offset-4 hover:text-primary";

function Heading({ level = 2, children }: { level?: 2 | 3; children: string }) {
  return level === 3 ? <h3 className={h3}>{children}</h3> : <h2 className={h2}>{children}</h2>;
}

function Bullet({ value }: { value: GuideBullet }) {
  if (typeof value === "string") return <span className={p}>{value}</span>;
  return (
    <span className={p}>
      <strong className="font-semibold text-foreground">{value.lead}</strong> {value.text}
    </span>
  );
}

const bulletKey = (value: GuideBullet) => (typeof value === "string" ? value : value.lead);

/**
 * A real table from the sm breakpoint up. Below it each row stacks into labelled cells (the header
 * row is hidden and every cell shows its column name), so a narrow phone never scrolls sideways.
 */
function Table({ table }: { table: GuideTable }) {
  return (
    <div className="rounded-xl border bg-card">
      <table className="w-full border-collapse text-left">
        <thead className="hidden border-b bg-muted/30 sm:table-header-group">
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col" className="px-5 py-3 text-sm font-semibold text-foreground">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.join("|")} className="block border-b py-2 last:border-0 sm:table-row sm:py-0">
              {row.map((cell, i) => (
                <td key={table.columns[i]} className="block px-5 py-2 align-top sm:table-cell sm:py-4">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground sm:hidden">
                    {table.columns[i]}
                  </span>
                  <span className={i < row.length - 1 ? "font-semibold text-foreground" : p}>{cell}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Paragraph({ value }: { value: GuideParagraph }) {
  if (typeof value === "string") return <p className={p}>{value}</p>;
  return (
    <p className={p}>
      {value.before}{" "}
      <Link href={value.link.href} className={linkClass}>
        {value.link.label}
      </Link>
      {value.after}
    </p>
  );
}

export function ProductBuyerGuide({ productId }: { productId: string }) {
  const guide = getProductBuyerGuide(productId);
  if (!guide) return null;

  return (
    <div className="mt-16 space-y-12">
      {guide.sections.map((section) => (
        <section key={section.heading} className="space-y-4">
          <Heading level={section.level}>{section.heading}</Heading>
          {/* A section renders its table first, then its list, then its paragraphs (e.g. the
              warranty pointer); a section with neither table nor list is just its paragraphs. */}
          {section.table && <Table table={section.table} />}
          {section.bullets && (
            <ul className="space-y-3">
              {section.bullets.map((item) => (
                <li key={bulletKey(item)} className="flex items-start gap-3">
                  <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                  <Bullet value={item} />
                </li>
              ))}
            </ul>
          )}
          {section.paragraphs?.map((para, i) => <Paragraph key={i} value={para} />)}
        </section>
      ))}

      <section className="space-y-4">
        <Heading level={guide.faqHeadingLevel}>{guide.faqHeading}</Heading>
        <div className="divide-y divide-border rounded-xl border bg-card">
          {guide.faqs.map((faq) => (
            <details key={faq.question} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                <span>{faq.question}</span>
                <ChevronDown
                  className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className={`mt-3 ${p}`}>{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {guide.images && (
        <section className="space-y-4">
          <Heading level={guide.images.level}>{guide.images.heading}</Heading>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Each image keeps its own proportions (no crop). A panorama wider than 5:2 spans both
                columns so it is not shown as a thin strip. */}
            {guide.images.files.map((img) => {
              const wide = img.width / img.height > 2.5;
              return (
                <OptimizedImage
                  key={img.src}
                  src={img.src}
                  alt={getImageAltText(img.src) ?? ""}
                  className={wide ? "rounded-xl sm:col-span-2" : "rounded-xl"}
                  aspectRatio={`${img.width}/${img.height}`}
                  sizes={wide ? "100vw" : "(max-width: 640px) 100vw, 50vw"}
                />
              );
            })}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-accent/30 bg-accent/5 p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-foreground md:text-2xl">{guide.quote.heading}</h2>
        <p className={`mt-3 ${p}`}>{guide.quote.text}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center rounded-lg bg-primary px-5 py-2.5 font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Request a quotation
          </Link>
          <a
            href={COMPANY.whatsapp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-5 py-2.5 font-semibold text-foreground hover:bg-muted"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp {COMPANY.whatsapp.display}
          </a>
          <a
            href={`tel:${COMPANY.phones[0].e164}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border px-5 py-2.5 font-semibold text-foreground hover:bg-muted"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {COMPANY.phones[0].display}
          </a>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{BUYER_GUIDE_CREDENTIALS}</p>
      </section>
    </div>
  );
}
