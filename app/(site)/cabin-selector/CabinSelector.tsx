"use client";

/**
 * The /cabin-selector chooser, results and comparison. Local to this page on purpose: it does not
 * use or change the shared storefront ProductCard, so no product card anywhere else is affected.
 *
 * It shows no price and has no cart, checkout or payment path. Each model links to its existing
 * product page, which keeps the price and the purchase or enquiry options. "Request a Layout &
 * Quote" opens the site's existing quote form (EnquiryModal) as a design option, which records the
 * enquiry with the model (when one is chosen) and shows "Priced on quotation", never a figure.
 */

import { useCallback, useEffect, useId, useMemo, useRef, useState, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Check, FileText, Phone, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { OptimizedImage } from "@/components/OptimizedImage";
import { COMPANY } from "@/lib/company";
import { cn } from "@/lib/utils";
import {
  CABIN_SELECTOR_QUESTION,
  COMPARE_ROWS,
  MAX_COMPARE,
  generalEnquiry,
  modelEnquiry,
  toggleCompare,
  type ResolvedPick,
  type ResolvedUse,
  type SelectorEnquiry,
  type SelectorFact,
  type SelectorModel,
  type SelectorUseId,
} from "@/data/cabinSelector";

// Click-only form: its chunk loads when a button is pressed, as on the product pages.
const EnquiryModal = dynamic(
  () => import("@/components/products/EnquiryModal").then((m) => ({ default: m.EnquiryModal })),
  { ssr: false },
);

const NOT_LISTED = "Not listed. See the model's page.";

/** Long words and sizes wrap instead of widening a 320 px screen. */
const wrap = "[overflow-wrap:anywhere]";

function FactValue({ fact }: { fact: SelectorFact | undefined }) {
  if (!fact) return <span className="text-muted-foreground">{NOT_LISTED}</span>;
  if (fact.parts.length === 1 && fact.parts[0].label === null) return <span className={wrap}>{fact.parts[0].value}</span>;
  return (
    <ul className="space-y-1.5">
      {fact.parts.map((p) => (
        <li key={`${p.label}-${p.value}`} className={wrap}>
          {p.label ? <span className="font-medium text-foreground">{`${p.label}: `}</span> : null}
          <span>{p.value}</span>
        </li>
      ))}
    </ul>
  );
}

function ModelCard({
  pick,
  badge,
  inCompare,
  onToggle,
  priority,
}: {
  pick: ResolvedPick;
  badge: "Recommended" | "Alternative";
  inCompare: boolean;
  onToggle: (model: SelectorModel) => void;
  priority: boolean;
}) {
  const { model, note, fitLabel } = pick;
  const titleId = useId();
  const quick = (["size", "area", "capacity"] as const).filter((k) => model.facts[k]);
  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-2xl border bg-card shadow-card",
        badge === "Recommended" ? "border-accent/60" : "border-border",
      )}
    >
      <div className="relative">
        <OptimizedImage
          src={model.image}
          alt={model.imageAlt}
          aspectRatio="4/3"
          className="w-full"
          priority={priority}
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow",
            badge === "Recommended" ? "bg-gradient-to-r from-accent to-amber-light text-white" : "bg-card text-foreground",
          )}
        >
          {badge}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 id={titleId} className={cn("font-display text-lg font-bold leading-snug text-foreground", wrap)}>
          {model.name}
        </h3>
        {fitLabel && <p className="mt-1 text-sm font-semibold text-accent">{fitLabel}</p>}
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note}</p>
        {quick.length > 0 && (
          <dl className="mt-4 space-y-2 text-sm">
            {quick.map((k) => (
              <div key={k}>
                <dt className="font-medium text-foreground">{COMPARE_ROWS.find((r) => r.key === k)?.label}</dt>
                <dd className="text-muted-foreground">
                  <FactValue fact={model.facts[k]} />
                </dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-5">
          <Button asChild variant="outline" className="h-auto min-h-11 w-full whitespace-normal py-2 text-center">
            <Link href={model.href} aria-describedby={titleId}>
              View specifications
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
          <Button
            type="button"
            variant={inCompare ? "navy" : "secondary"}
            className="h-auto min-h-11 w-full whitespace-normal py-2 text-center"
            aria-pressed={inCompare}
            aria-describedby={titleId}
            onClick={() => onToggle(model)}
          >
            {inCompare ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            {inCompare ? "Added to comparison" : "Add to comparison"}
          </Button>
        </div>
      </div>
    </article>
  );
}

function ModelActions({
  model,
  onQuote,
  onRemove,
  stacked,
}: {
  model: SelectorModel;
  onQuote: (model: SelectorModel, trigger: HTMLElement) => void;
  onRemove: (model: SelectorModel) => void;
  stacked?: boolean;
}) {
  const btn = "h-auto min-h-11 w-full whitespace-normal py-2 text-center";
  return (
    <div className={cn("flex flex-col gap-2", stacked ? "sm:flex-row sm:flex-wrap" : "")}>
      <Button asChild variant="outline" className={cn(btn, stacked && "sm:w-auto")}>
        <Link href={model.href} aria-label={`View specifications for ${model.name}`}>
          View specifications
          <ArrowRight aria-hidden="true" />
        </Link>
      </Button>
      <Button
        type="button"
        variant="accent"
        className={cn(btn, stacked && "sm:w-auto")}
        aria-haspopup="dialog"
        aria-label={`Request a Layout & Quote for ${model.name}`}
        onClick={(e: MouseEvent<HTMLButtonElement>) => onQuote(model, e.currentTarget)}
      >
        <FileText aria-hidden="true" />
        Request a Layout & Quote
      </Button>
      <Button
        type="button"
        variant="ghost"
        className={cn(btn, stacked && "sm:w-auto")}
        aria-label={`Remove ${model.name} from the comparison`}
        onClick={() => onRemove(model)}
      >
        <X aria-hidden="true" />
        Remove
      </Button>
    </div>
  );
}

export function CabinSelector({ uses }: { uses: ResolvedUse[] }) {
  const uid = useId();
  const [selectedUse, setUseId] = useState<SelectorUseId | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [fullNotice, setFullNotice] = useState("");
  const [enquiry, setEnquiry] = useState<SelectorEnquiry | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  const models = useMemo(() => {
    const map = new Map<string, SelectorModel>();
    for (const u of uses) for (const p of [u.recommended, ...u.alternatives]) map.set(p.model.id, p.model);
    return map;
  }, [uses]);

  const active = uses.find((u) => u.id === selectedUse);
  const compared = compare.map((id) => models.get(id)).filter((m): m is SelectorModel => m !== undefined);
  const rows = COMPARE_ROWS.filter((r) => compared.some((m) => m.facts[r.key]));

  const chooseUse = (id: SelectorUseId) => {
    setUseId(id);
    setFullNotice("");
    const u = uses.find((x) => x.id === id);
    if (u) setStatus(`Showing ${1 + u.alternatives.length} models for ${u.label}.`);
  };

  const onToggle = (model: SelectorModel) => {
    const r = toggleCompare(compare, model.id);
    if (r.full) {
      const msg = `You can compare up to ${MAX_COMPARE} models. Remove one to add ${model.name}.`;
      setFullNotice(msg);
      setStatus(msg);
      return;
    }
    setCompare(r.next);
    setFullNotice("");
    setStatus(
      r.added
        ? `${model.name} added to the comparison (${r.next.length} of ${MAX_COMPARE}).`
        : `${model.name} removed from the comparison.`,
    );
  };

  const onRemove = (model: SelectorModel) => {
    setCompare((c) => c.filter((x) => x !== model.id));
    setFullNotice("");
    setStatus(`${model.name} removed from the comparison.`);
  };

  const openEnquiry = (e: SelectorEnquiry, trigger: HTMLElement) => {
    triggerRef.current = trigger;
    setEnquiry(e);
  };

  const closeEnquiry = useCallback(() => {
    setEnquiry(null);
    // Return focus to the button that opened the form.
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  // Keyboard support around the shared form, without changing it: Escape closes it, and the first
  // field takes focus once the form's chunk has loaded.
  useEffect(() => {
    if (!enquiry) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") closeEnquiry();
    };
    document.addEventListener("keydown", onKey);
    let tries = 0;
    let raf = 0;
    const focusFirst = () => {
      const el = modalRef.current?.querySelector<HTMLElement>("input:not([type='hidden']), textarea");
      if (el) el.focus();
      else if (tries++ < 180) raf = requestAnimationFrame(focusFirst);
    };
    raf = requestAnimationFrame(focusFirst);
    return () => {
      document.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [enquiry, closeEnquiry]);

  return (
    <div className="space-y-14">
      {/* 1. What will you use the cabin for? */}
      <section aria-labelledby={`${uid}-question`}>
        <fieldset className="min-w-0">
          <legend id={`${uid}-question`} className="font-display text-2xl font-bold text-foreground sm:text-3xl">
            {CABIN_SELECTOR_QUESTION}
          </legend>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            Choose one. You will see a recommended model and up to two alternatives, with their sizes and fittings.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-5">
            {uses.map((u, i) => {
              const checked = selectedUse === u.id;
              return (
                <label key={u.id} className="group relative block min-w-0 cursor-pointer">
                  <input
                    type="radio"
                    name={`${uid}-use`}
                    value={u.id}
                    checked={checked}
                    onChange={() => chooseUse(u.id)}
                    className="peer sr-only"
                  />
                  <span
                    className={cn(
                      // Phones: a compact row (thumbnail beside the text) so all five fit on one screen.
                      "flex h-full flex-row overflow-hidden rounded-2xl border-2 bg-card shadow-card transition-colors min-[420px]:flex-col",
                      "border-border group-hover:border-accent/50",
                      "peer-checked:border-accent peer-checked:bg-accent/5",
                      "peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2",
                    )}
                  >
                    <OptimizedImage
                      src={u.image}
                      alt={u.imageAlt}
                      aria-hidden
                      aspectRatio="4/3"
                      className="w-28 shrink-0 self-center min-[420px]:w-full"
                      priority={i === 0}
                      prefetch={i > 0}
                      sizes="(max-width: 420px) 112px, (max-width: 1024px) 50vw, 20vw"
                    />
                    <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 py-3 pl-3 pr-12 min-[420px]:justify-start min-[420px]:p-4">
                      <span className="font-display text-base font-bold leading-snug text-foreground">{u.label}</span>
                      <span className="text-sm leading-snug text-muted-foreground">{u.summary}</span>
                    </span>
                  </span>
                  {checked && (
                    <span
                      aria-hidden="true"
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white shadow"
                    >
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>
      </section>

      {/* 2. Recommended model and alternatives for the chosen use */}
      <section aria-labelledby={`${uid}-results`} className="scroll-mt-28">
        {active ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <h2 id={`${uid}-results`} className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                  {`Suitable cabins for ${active.label}`}
                </h2>
                <p className="mt-2 text-muted-foreground">
                  Sizes and fittings are as listed on each model&apos;s specifications page.
                </p>
              </div>
              {compared.length > 0 && (
                <a href="#compare" className="shrink-0 font-semibold text-accent underline-offset-4 hover:underline">
                  {`View comparison (${compared.length} of ${MAX_COMPARE})`}
                </a>
              )}
            </div>
            {fullNotice && (
              <p className="mt-4 rounded-lg border border-accent/40 bg-accent/5 p-3 text-sm text-foreground">{fullNotice}</p>
            )}
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {[active.recommended, ...active.alternatives].map((pick, i) => (
                <ModelCard
                  key={pick.model.id}
                  pick={pick}
                  badge={i === 0 ? "Recommended" : "Alternative"}
                  inCompare={compare.includes(pick.model.id)}
                  onToggle={onToggle}
                  priority={false}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-muted-foreground">
            <h2 id={`${uid}-results`} className="font-display text-xl font-bold text-foreground">
              Suitable cabins
            </h2>
            <p className="mt-2">Choose a use above to see the recommended cabin and its alternatives.</p>
          </div>
        )}
      </section>

      {/* 3. Side-by-side comparison of up to three models */}
      <section id="compare" aria-labelledby={`${uid}-compare`} className="scroll-mt-28">
        <h2 id={`${uid}-compare`} className="font-display text-2xl font-bold text-foreground sm:text-3xl">
          Compare models
        </h2>
        <p className="mt-2 text-muted-foreground">
          {compared.length === 0
            ? `Use “Add to comparison” on up to ${MAX_COMPARE} models, from one use or several.`
            : `${compared.length} of ${MAX_COMPARE} selected. Prices are on each model's own page.`}
        </p>

        {compared.length > 0 && (
          <>
            {/* Tablet and desktop: one column per model. */}
            <div className="mt-6 hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
              <table className="w-full table-fixed border-collapse text-left text-sm">
                <caption className="sr-only">Comparison of the selected models</caption>
                <colgroup>
                  <col className="w-36 lg:w-44" />
                  {compared.map((m) => (
                    <col key={m.id} />
                  ))}
                </colgroup>
                <thead>
                  <tr className="border-b border-border align-top">
                    <td className="p-4" />
                    {compared.map((m) => (
                      <th key={m.id} scope="col" className="p-4 font-normal">
                        <OptimizedImage
                          src={m.image}
                          alt={m.imageAlt}
                          aspectRatio="4/3"
                          className="w-full rounded-lg"
                          sizes="(max-width: 1024px) 30vw, 25vw"
                        />
                        <Link
                          href={m.href}
                          className={cn("mt-3 block font-display text-base font-bold leading-snug text-foreground hover:text-accent", wrap)}
                        >
                          {m.name}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.key} className="border-b border-border align-top">
                      <th scope="row" className="bg-muted/40 p-4 font-semibold text-foreground">
                        {r.label}
                      </th>
                      {compared.map((m) => (
                        <td key={m.id} className="p-4 text-muted-foreground">
                          <FactValue fact={m.facts[r.key]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="align-top">
                    <th scope="row" className="bg-muted/40 p-4 font-semibold text-foreground">
                      Next step
                    </th>
                    {compared.map((m) => (
                      <td key={m.id} className="p-4">
                        <ModelActions model={m} onQuote={(mm, t) => openEnquiry(modelEnquiry(mm), t)} onRemove={onRemove} />
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Phones: the same information, one model under another. */}
            <div className="mt-6 space-y-6 md:hidden">
              {compared.map((m) => (
                <article key={m.id} aria-label={m.name} className="overflow-hidden rounded-2xl border border-border bg-card">
                  <OptimizedImage src={m.image} alt={m.imageAlt} aspectRatio="4/3" className="w-full" sizes="100vw" />
                  <div className="p-5">
                    <h3 className={cn("font-display text-lg font-bold leading-snug text-foreground", wrap)}>
                      <Link href={m.href} className="hover:text-accent">
                        {m.name}
                      </Link>
                    </h3>
                    <dl className="mt-4 space-y-4 text-sm">
                      {rows.map((r) => (
                        <div key={r.key}>
                          <dt className="font-semibold text-foreground">{r.label}</dt>
                          <dd className="mt-1 text-muted-foreground">
                            <FactValue fact={m.facts[r.key]} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-5">
                      <ModelActions model={m} onQuote={(mm, t) => openEnquiry(modelEnquiry(mm), t)} onRemove={onRemove} stacked />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* 4. Custom requirements */}
      <section
        aria-labelledby={`${uid}-custom`}
        className="rounded-2xl border border-border bg-muted/40 p-5 sm:p-8"
      >
        <h2 id={`${uid}-custom`} className="font-display text-2xl font-bold text-foreground">
          Need a different size, layout or several units?
        </h2>
        <p className="mt-2 max-w-3xl leading-relaxed text-muted-foreground">
          Send your requirement and our sales team will reply to confirm the details before preparing a written quotation.
        </p>
        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="accent"
            size="lg"
            className="h-auto min-h-12 w-full whitespace-normal py-3 text-center sm:w-auto"
            aria-haspopup="dialog"
            onClick={(e) => openEnquiry(generalEnquiry(active?.label), e.currentTarget)}
          >
            <FileText aria-hidden="true" />
            Request a Layout & Quote
          </Button>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span>
              {"Prefer to talk? Call "}
              <a href={`tel:${COMPANY.phones[0].e164}`} className="font-medium text-accent hover:underline">
                {COMPANY.phones[0].display}
              </a>
            </span>
          </p>
        </div>
      </section>

      <p role="status" aria-live="polite" className="sr-only">
        {status}
      </p>

      {enquiry && (
        <div ref={modalRef}>
          <EnquiryModal
            product={enquiry.product}
            designOption={enquiry.designOption}
            isOpen
            onClose={closeEnquiry}
          />
        </div>
      )}
    </div>
  );
}
