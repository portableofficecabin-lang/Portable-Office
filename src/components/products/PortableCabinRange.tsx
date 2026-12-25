"use client";

// CLIENT COMPONENT: the range cards on /products/portable-cabin, with the five type filters and a
// side-by-side comparison of up to three models (owner brief, 2026-12-03).
//
// Data comes from portableCabinRangeModels() (src/data/portableCabinRange.ts): names, sizes, builds and
// GST-inclusive prices from the commerce records, so nothing here types a price. Every card is in the
// server HTML (the filter only hides cards), so every product link is crawlable whatever is selected.
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";

import { OptimizedImage } from "@/components/OptimizedImage";
import { MAX_COMPARE, RANGE_GROUPS, type RangeGroupId, type RangeModel } from "@/data/portableCabinRange";
import { visibleImageLabel } from "@/data/productImageDisclosure";
import type { EnquiryCardPrice } from "@/data/enquiryCardPrices";

const inr = (n: number): string => `₹${n.toLocaleString("en-IN")}`;
const groupLabel = (id: RangeGroupId) => RANGE_GROUPS.find((g) => g.id === id)?.label ?? id;

function Price({ model, enquiry }: { model: RangeModel; enquiry?: EnquiryCardPrice }) {
  if (model.price === null) {
    // Not sold online. Where the model's product page shows an approved display price, the card shows it
    // too, read from the same record as the listing card (enquiryCardPrices.ts, worked out on the server by
    // PortableCabinRangeSection so the price records stay out of this bundle; owner brief 2026-12-24), and
    // keeps "Request a quote". model.price stays null: it is the ONLINE price, which this is not.
    return (
      <>
        {enquiry && (
          <>
            <span data-price-enquiry={enquiry.inr}>
              {enquiry.prefix && <span className="text-xs text-muted-foreground">{`${enquiry.prefix} `}</span>}
              <span className="font-display text-xl font-bold text-foreground tabular-nums">{`${enquiry.amount}${enquiry.unit}`}</span>{" "}
              <span className="text-xs text-muted-foreground">{`${enquiry.note.charAt(0).toLowerCase()}${enquiry.note.slice(1)}`}</span>
            </span>{" "}
          </>
        )}
        <Link
          href="/contact"
          className={enquiry ? "inline-block text-xs font-semibold text-accent hover:underline" : "font-semibold text-accent hover:underline"}
          data-price="quote"
        >
          Request a quote
        </Link>
      </>
    );
  }
  return (
    <>
      <span data-price={model.price}>
        <span className="font-display text-xl font-bold text-foreground tabular-nums">{inr(model.price)}</span>{" "}
        <span className="text-xs text-muted-foreground">incl. GST</span>
      </span>
      {model.confirmConfiguration && (
        <>
          {" "}
          <Link
            href="/contact"
            className="inline-block text-xs font-semibold text-accent hover:underline"
            data-config="confirm"
          >
            Confirm configuration for this price
          </Link>
        </>
      )}
    </>
  );
}

/** The commerce build, or a "Confirm construction" link where the records do not establish it. */
function Construction({ model }: { model: RangeModel }) {
  if (model.construction === null) {
    return (
      <Link href="/contact" className="font-semibold text-accent hover:underline" data-construction="confirm">
        Confirm construction
      </Link>
    );
  }
  return <>{model.construction}</>;
}

/** The commerce size, or a "Confirm size for this price" link where the records do not tie it to the price. */
function Size({ model }: { model: RangeModel }) {
  if (model.size === null) {
    return (
      <Link href="/contact" className="font-semibold text-accent hover:underline" data-size="confirm">
        Confirm size for this price
      </Link>
    );
  }
  return <>{model.size}</>;
}

export function PortableCabinRange({
  models,
  enquiryPrices = {},
}: {
  models: RangeModel[];
  /** Display prices of the models not sold online, by product id (enquiryCardPriceFor, on the server). */
  enquiryPrices?: Readonly<Record<string, EnquiryCardPrice>>;
}) {
  const [filter, setFilter] = useState<RangeGroupId | "all">("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const compareRef = useRef<HTMLHeadingElement>(null);

  const counts = useMemo(() => {
    const c = new Map<RangeGroupId, number>();
    for (const m of models) c.set(m.group, (c.get(m.group) ?? 0) + 1);
    return c;
  }, [models]);
  const shown = filter === "all" ? models.length : counts.get(filter) ?? 0;
  const chosen = selected.map((id) => models.find((m) => m.id === id)).filter((m): m is RangeModel => !!m);

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      const next = selected.filter((x) => x !== id);
      setSelected(next);
      if (next.length < 2) setComparing(false);
    } else if (selected.length < MAX_COMPARE) {
      setSelected([...selected, id]);
    }
  };
  const openCompare = () => {
    setComparing(true);
    requestAnimationFrame(() => {
      compareRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      compareRef.current?.focus({ preventScroll: true });
    });
  };

  const filterButton = (id: RangeGroupId | "all", label: string, count: number) => (
    <button
      key={id}
      type="button"
      aria-pressed={filter === id}
      data-filter={id}
      onClick={() => setFilter(id)}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        filter === id
          ? "border-accent bg-accent text-accent-foreground"
          : "border-border bg-card text-foreground hover:border-accent/60"
      }`}
    >
      {label} <span className="tabular-nums opacity-80">({count})</span>
    </button>
  );

  return (
    <div data-range-root>
      <div role="group" aria-label="Filter models by type" className="flex flex-wrap gap-2">
        {filterButton("all", "All models", models.length)}
        {RANGE_GROUPS.map((g) => filterButton(g.id, g.label, counts.get(g.id) ?? 0))}
      </div>
      <p aria-live="polite" className="mt-3 text-sm text-muted-foreground" data-range-status>
        Showing {shown} of {models.length} models{filter === "all" ? "" : `: ${groupLabel(filter)}`}. Tick
        &ldquo;Compare&rdquo; on up to {MAX_COMPARE} models to see them side by side.
      </p>

      {comparing && chosen.length >= 2 && (
        <section aria-labelledby="compare-models-heading" className="mt-8 rounded-2xl border border-border bg-card p-4 sm:p-6" data-compare-panel>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h3 id="compare-models-heading" ref={compareRef} tabIndex={-1} className="scroll-mt-36 font-display text-xl font-bold text-foreground outline-none">
              Compare {chosen.length} models
            </h3>
            <button type="button" onClick={() => setComparing(false)} className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" aria-hidden="true" /> Close comparison
            </button>
          </div>
          <p className="mb-2 text-xs text-muted-foreground sm:hidden">Swipe the table sideways to see every model.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <thead>
                <tr className="text-left align-top">
                  <th scope="col" className="sticky left-0 z-10 w-28 bg-card py-2 pr-3 font-semibold text-muted-foreground sm:w-36">Model</th>
                  {chosen.map((m) => (
                    <th key={m.id} scope="col" className="py-2 pr-4 font-semibold" data-compare-col={m.id}>
                      <Link href={m.href} className="text-accent hover:underline">{m.name}</Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    ["Price", (m: RangeModel) => <Price model={m} enquiry={enquiryPrices[m.id]} />],
                    ["Type", (m: RangeModel) => groupLabel(m.group)],
                    ["Size", (m: RangeModel) => <Size model={m} />],
                    ["Construction", (m: RangeModel) => <Construction model={m} />],
                    ["Best for", (m: RangeModel) => m.bestFor],
                  ] as const
                ).map(([label, cell]) => (
                  <tr key={label} className="border-t border-border/60 align-top">
                    <th scope="row" className="sticky left-0 z-10 bg-card py-2 pr-3 text-left font-medium text-muted-foreground">{label}</th>
                    {chosen.map((m) => (
                      <td key={m.id} className="py-2 pr-4 text-foreground" data-compare-cell={label}>{cell(m)}</td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t border-border/60">
                  <td className="sticky left-0 z-10 bg-card" />
                  {chosen.map((m) => (
                    <td key={m.id} className="py-2 pr-4">
                      <button type="button" onClick={() => toggle(m.id)} className="text-sm text-muted-foreground underline hover:text-foreground">
                        Remove {m.name}
                      </button>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {models.map((m, i) => {
          const isSelected = selected.includes(m.id);
          const full = !isSelected && selected.length >= MAX_COMPARE;
          // The class must switch too: "flex" would otherwise override the hidden attribute.
          const filteredOut = filter !== "all" && filter !== m.group;
          return (
            <li
              key={m.id}
              hidden={filteredOut}
              data-model={m.id}
              data-group={m.group}
              className={`${filteredOut ? "hidden" : "flex"} flex-col overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card`}
            >
              <div className="relative">
                <OptimizedImage
                  src={m.image}
                  alt={m.imageAlt}
                  aspectRatio="4/3"
                  className="w-full"
                  geoTag={false}
                  prefetch={i < 3}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                />
                {/* No pill while image labels are off (SHOW_IMAGE_LABELS, owner 2026-12-15). */}
                {visibleImageLabel(m.imageLabel) && (
                  <span className="absolute bottom-3 left-3 z-10 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium text-white" data-image-label>
                    {visibleImageLabel(m.imageLabel)}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-bold uppercase tracking-wider text-accent">{groupLabel(m.group)}</span>
                <h3 className="mt-1 font-display text-lg font-bold text-foreground">
                  <Link href={m.href} className="hover:text-accent">{m.name}</Link>
                </h3>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-muted-foreground">Size:</dt>
                    <dd className="text-foreground"><Size model={m} /></dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="shrink-0 text-muted-foreground">Construction:</dt>
                    <dd className="text-foreground"><Construction model={m} /></dd>
                  </div>
                </dl>
                <div className="mt-auto pt-4">
                  <div className="border-t border-border/50 pt-4">
                    <Price model={m} enquiry={enquiryPrices[m.id]} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <Link href={m.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
                      View model <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <label
                      className={`inline-flex items-center gap-2 text-sm ${full ? "cursor-not-allowed text-muted-foreground/60" : "cursor-pointer text-foreground"}`}
                      title={full ? `You can compare up to ${MAX_COMPARE} models` : undefined}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={full}
                        onChange={() => toggle(m.id)}
                        className="h-4 w-4 accent-[hsl(var(--accent))]"
                        data-compare={m.id}
                        aria-label={`Compare ${m.name}`}
                      />
                      Compare
                    </label>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {selected.length > 0 && (
        <div className="sticky bottom-3 z-20 mt-6 pr-16 sm:pr-20" data-compare-tray>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur">
            <GitCompareArrows className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
            <span className="text-sm text-foreground">
              {selected.length} of {MAX_COMPARE} selected
              {selected.length >= MAX_COMPARE ? " (the most you can compare)" : ""}
            </span>
            <button
              type="button"
              onClick={openCompare}
              disabled={selected.length < 2}
              className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
              data-compare-open
            >
              {selected.length < 2 ? "Select one more to compare" : `Compare ${selected.length} models`}
            </button>
            <button type="button" onClick={() => { setSelected([]); setComparing(false); }} className="text-sm text-muted-foreground underline hover:text-foreground" data-compare-clear>
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
