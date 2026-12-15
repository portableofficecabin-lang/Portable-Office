/**
 * CITY PAGE SSR / FOLD AUDIT — proves that every piece of essential SEO content on a
 * /cities-we-serve/<slug> page is present in the INITIAL server HTML, exactly as a crawler that
 * executes no JavaScript receives it.
 *
 *   npx tsx scripts/city-page-ssr-audit.ts <origin> [slug ...] [--dom] [--json <file>] [--verbose]
 *
 *   <origin>   http://localhost:3002 (a `next start` of the production build) or
 *              https://portableofficecabin.com (the live site) — the same checks run against both.
 *   slug ...   defaults to every entry in src/data/cityPages.ts.
 *   --dom      also render each page in headless Chrome (JavaScript ON) and report any essential
 *              item that exists only after hydration ("CSR-only"). Needs Chrome or Edge installed.
 *   --json     write the full per-page results to a file.
 *
 * WHAT IS MEASURED
 *   The expected content is derived from the page's own data entry (src/data/cityPages.ts), so the
 *   audit cannot drift from the template: H1, tagline, intro paragraphs, every section heading,
 *   intro, bullet title + text, specification line, FAQ question + answer, CTA copy and buttons,
 *   related links, disclaimer, image sources + alt text + caption, contact details, breadcrumb,
 *   <title>, meta description, canonical, og:image and the FAQPage / BreadcrumbList JSON-LD.
 *
 *   • "server coverage"  = items found in the server HTML with every <script> block removed (the
 *                          RSC payload inside <script> is NOT counted), divided by all items.
 *   • "fold coverage"    = the same for the above-the-fold subset: breadcrumb trail, H1, tagline,
 *                          hero image (src, alt, eager/high-priority loading) and the first intro
 *                          paragraph.
 *   • "CSR-only"         = (with --dom) items absent from the server HTML but present in the
 *                          JavaScript-rendered DOM, divided by all items. Without --dom the
 *                          audit still proves the server side; it just cannot observe hydration.
 *   • "CSR-only fold"    = the same calculation restricted to the defined fold subset.
 *   A requested --dom check that cannot run is a failure, never a reported zero.
 *   Hydration scripts and optional UI interactivity are never counted as content.
 *
 * Exit code 1 when any page fails any check, so it can gate CI like scripts/robots-policy.test.ts.
 */

import { execFileSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";

import { CITY_PAGES, type CityPage } from "../src/data/cityPages";
import { visibleImageCaption } from "../src/data/productImageDisclosure";
import { COMPANY } from "../src/lib/company";

/* ------------------------------------------------------------------ args --------------------- */

const argv = process.argv.slice(2);
const origin = (argv.find((a) => a.startsWith("http")) ?? "").replace(/\/$/, "");
if (!origin) {
  console.error("usage: npx tsx scripts/city-page-ssr-audit.ts <origin> [slug ...] [--dom] [--json file]");
  process.exit(2);
}
const wantDom = argv.includes("--dom");
const verbose = argv.includes("--verbose");
const jsonOut = argv.includes("--json") ? argv[argv.indexOf("--json") + 1] : undefined;
const slugArgs = argv.filter((a) => !a.startsWith("http") && !a.startsWith("--") && a !== jsonOut);
const pages = slugArgs.length ? CITY_PAGES.filter((p) => slugArgs.includes(p.slug)) : CITY_PAGES;
if (slugArgs.length && pages.length !== slugArgs.length) {
  console.error("unknown slug(s): " + slugArgs.filter((s) => !pages.some((p) => p.slug === s)).join(", "));
  process.exit(2);
}

const UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

/* ------------------------------------------------------------------ text normalisation ------- */

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)));
}
const squash = (s: string) => s.replace(/\s+/g, " ").trim();

/** Server HTML minus every <script> (RSC payload, hydration) and HTML comments (React text joins). */
function stripScripts(html: string): string {
  return html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
}
/** Visible-ish text of a document: tags removed, entities decoded, whitespace squashed. */
function textOf(html: string): string {
  return squash(decodeEntities(stripScripts(html).replace(/<[^>]+>/g, " ")));
}
/** Attribute-level search space: scripts/comments removed, entities decoded, whitespace squashed. */
function markupOf(html: string): string {
  return squash(decodeEntities(stripScripts(html)));
}

/* ------------------------------------------------------------------ expected items ----------- */

interface Item {
  group: string;
  label: string;
  /** what must appear in the visible text (after normalisation) … */
  text?: string;
  /** … or in the markup (attributes, hrefs) */
  markup?: string;
  /** custom predicate over (markup, text) for structural checks */
  test?: (markup: string, text: string) => boolean;
  fold?: boolean;
}

function imageNeedle(src: string): RegExp {
  // next/image rewrites the src through /_next/image?url=<encoded>&w=…; the raw path also appears
  // when images are unoptimized. Accept either.
  const enc = encodeURIComponent(src).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const raw = src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(${enc}|${raw})`);
}

function expectedItems(p: CityPage, pageUrl: string): Item[] {
  const items: Item[] = [];
  const t = (group: string, label: string, text: string, fold = false) =>
    items.push({ group, label, text: squash(text), fold });
  const m = (group: string, label: string, markup: string, fold = false) =>
    items.push({ group, label, markup: squash(markup), fold });
  // Image captions render through visibleImageCaption (owner 2026-12-15: no "Concept view" /
  // "Reference image" wording under a picture), so expect what the page shows: the caption minus
  // its label words, and no figcaption at all when nothing but a label was left.
  const c = (label: string, caption: string | undefined) => {
    const shown = visibleImageCaption(caption);
    if (shown) t("images", label, shown);
  };

  // metadata
  items.push({ group: "metadata", label: "<title> = metaTitle", test: (mk) => mk.includes(`<title>${squash(p.metaTitle)}</title>`) });
  m("metadata", "meta description = metaDescription", `name="description" content="${p.metaDescription}"`);
  m("metadata", "canonical = page URL", `rel="canonical" href="${pageUrl}"`);
  m("metadata", "og:url = page URL", `property="og:url" content="${pageUrl}"`);
  items.push({ group: "metadata", label: "og:image = hero image", test: (mk) => new RegExp(`property="og:image" content="[^"]*${p.heroImage.src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(mk) });
  // Optional og:image dimensions (since 2026-11-07): the hero's width and height.
  if (p.ogImageDimensions) {
    m("metadata", "og:image:width = hero width", `property="og:image:width" content="${p.heroImage.width}"`);
    m("metadata", "og:image:height = hero height", `property="og:image:height" content="${p.heroImage.height}"`);
  }
  items.push({ group: "metadata", label: "no noindex robots meta", test: (mk) => !/name="robots" content="[^"]*noindex/i.test(mk) });
  m("metadata", "geo.region", `name="geo.region" content="${p.geo.region}"`);
  if (p.publication) {
    m("metadata", "organization author", `name="author" content="${COMPANY.tradingName}"`);
    m("metadata", "recorded publication date", `name="dcterms.created" content="${p.publication.publishedOn}"`);
    m("metadata", "recorded update date", `name="dcterms.modified" content="${p.publication.updatedOn}"`);
    t("provenance", "visible organization byline", `By ${COMPANY.tradingName}`, true);
    items.push({
      group: "provenance", label: "author profile link", fold: true,
      test: (mk) => /<a\b(?=[^>]*href="\/about-us")(?=[^>]*rel="author")[^>]*>[^<]+<\/a>/.test(mk),
    });
    for (const [label, date] of [["Published", p.publication.publishedOn], ["Updated", p.publication.updatedOn]]) {
      items.push({
        group: "provenance", label: `visible ${label.toLowerCase()} date ${date}`, fold: true,
        test: (mk) => new RegExp(`${label}\\s*<time\\b[^>]*datetime="${date}"[^>]*>[^<]+</time>`, "i").test(mk),
      });
    }
    items.push({ group: "jsonld", label: "WebPage author and dates", test: () => false });
  }

  // above the fold
  t("fold", "breadcrumb: Home", "Home", true);
  t("fold", "breadcrumb: Cities We Serve", "Cities We Serve", true);
  t("fold", "H1", p.h1, true);
  items.push({ group: "fold", label: "H1 is an <h1>", fold: true, test: (mk) => new RegExp(`<h1[^>]*>${squash(p.h1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h1>`).test(mk) });
  t("fold", "tagline", p.tagline, true);
  items.push({ group: "fold", label: "hero image src", fold: true, test: (mk) => imageNeedle(p.heroImage.src).test(mk) });
  m("fold", "hero image alt", `alt="${p.heroImage.alt}"`, true);
  items.push({
    group: "fold",
    label: "hero image not lazy (LCP priority: preload link / eager / fetchpriority high)",
    fold: true,
    test: (mk) => {
      // next/image `priority` renders the <img> WITHOUT loading="lazy" and emits a
      // <link rel="preload" as="image" imagesrcset=…> for it; some versions also add
      // fetchpriority="high" or loading="eager" on the tag. Any of those proves LCP priority;
      // loading="lazy" on the hero is always a failure.
      const enc = encodeURIComponent(p.heroImage.src).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const raw = p.heroImage.src.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const tag = mk.match(new RegExp(`<img[^>]*(${enc}|${raw})[^>]*>`));
      if (!tag) return false;
      const img = tag[0];
      if (/loading="lazy"/i.test(img)) return false;
      const preloaded = new RegExp(`<link[^>]*rel="preload"[^>]*as="image"[^>]*(${enc}|${raw})`, "i").test(mk);
      return preloaded || /fetchpriority="high"/i.test(img) || /loading="eager"/i.test(img);
    },
  });
  items.push({ group: "fold", label: "hero image has width+height", fold: true, test: (mk) => { const tag = mk.match(new RegExp(`<img[^>]*(${encodeURIComponent(p.heroImage.src).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})[^>]*>`)); return !!tag && /width="\d+"/.test(tag[0]) && /height="\d+"/.test(tag[0]); } });
  t("fold", "intro paragraph 1", p.intro[0], true);

  // body copy
  p.intro.slice(1).forEach((s, i) => t("intro", `intro paragraph ${i + 2}`, s));
  // Optional intro links (since 2026-11-07): label text and href.
  (p.introLinks ?? []).forEach((l, i) => { t("intro", `intro link ${i + 1} "${l.label}"`, l.label); m("intro", `intro link ${i + 1} href ${l.href}`, `href="${l.href}"`); });
  // Optional section (since 2026-11-07): audited whenever the page sets it.
  if (p.whyHeading) {
    t("why", "why heading", p.whyHeading);
    t("why", "why intro", p.whyIntro ?? "");
  }
  (p.whyBullets ?? []).forEach((b, i) => { t("why", `why bullet ${i + 1} title`, b.title ?? ""); t("why", `why bullet ${i + 1} text`, b.text); });
  // Optional why table (since 2026-11-04): caption, every header and every cell.
  if (p.whyTable) {
    t("why", "why table caption", p.whyTable.caption);
    p.whyTable.headers.forEach((x, j) => t("why", `why table header ${j + 1}`, x));
    p.whyTable.rows.forEach((row, r) => row.forEach((x, c) => t("why", `why table row ${r + 1} cell ${c + 1}`, x)));
    items.push({ group: "why", label: "why table is a <table> with row headers", test: (mk) => /<table[\s\S]*<th[^>]*scope="row"/.test(mk) });
  }
  if (p.whyOutro) t("why", "why outro", p.whyOutro);
  // Optional why links (since 2026-11-09): label text and href.
  (p.whyLinks ?? []).forEach((l, i) => { t("why", `why link ${i + 1} "${l.label}"`, l.label); m("why", `why link ${i + 1} href ${l.href}`, `href="${l.href}"`); });
  // Optional why inline link (since 2026-11-10): the sentence before it, the label and the href.
  if (p.whyInlineLink) {
    t("why", "why inline link lead-in", p.whyInlineLink.before);
    t("why", `why inline link "${p.whyInlineLink.link.label}"`, p.whyInlineLink.link.label);
    m("why", `why inline link href ${p.whyInlineLink.link.href}`, `href="${p.whyInlineLink.link.href}"`);
  }
  if (p.featureImage) {
    items.push({ group: "images", label: "feature image src", test: (mk) => imageNeedle(p.featureImage!.src).test(mk) });
    m("images", "feature image alt", `alt="${p.featureImage.alt}"`);
    c("feature image caption", p.featureImage.caption);
  }
  // Optional section (since 2026-11-08): audited whenever the page sets it.
  if (p.solutionsHeading) {
    t("solutions", "solutions heading", p.solutionsHeading);
    t("solutions", "solutions intro", p.solutionsIntro ?? "");
    (p.solutions ?? []).forEach((s, i) => { t("solutions", `layout ${i + 1} title`, s.title ?? ""); t("solutions", `layout ${i + 1} text`, s.text); });
    (p.solutions ?? []).forEach((s, i) => { if (s.link) t("solutions", `layout ${i + 1} link`, s.link.label); });
    // Optional checklist under a solutions item (since 2026-11-16): every bullet's title and text.
    (p.solutions ?? []).forEach((s, i) => s.bullets?.forEach((b, j) => {
      if (b.title) t("solutions", `layout ${i + 1} bullet ${j + 1} title`, b.title);
      t("solutions", `layout ${i + 1} bullet ${j + 1} text`, b.text);
    }));
    // Optional captioned images under a solutions item (since 2026-11-05): src, alt and caption.
    (p.solutions ?? []).forEach((s, i) => s.images?.forEach((img, j) => {
      items.push({ group: "images", label: `layout ${i + 1} image ${j + 1} src`, test: (mk) => imageNeedle(img.src).test(mk) });
      m("images", `layout ${i + 1} image ${j + 1} alt`, `alt="${img.alt}"`);
      c(`layout ${i + 1} image ${j + 1} caption`, img.caption);
    }));
    // Optional solutions table (since 2026-11-07): caption, headers and every cell.
    if (p.solutionsTable) {
      t("solutions", "solutions table caption", p.solutionsTable.caption);
      p.solutionsTable.headers.forEach((x, j) => t("solutions", `solutions table header ${j + 1}`, x));
      p.solutionsTable.rows.forEach((row, r) => row.forEach((x, c) => t("solutions", `solutions table row ${r + 1} cell ${c + 1}`, x)));
    }
    // Optional solutions outro (since 2026-11-08).
    if (p.solutionsOutro) t("solutions", "solutions outro", p.solutionsOutro);
  }
  // Optional section (since 2026-11-08): audited whenever the page sets it.
  if (p.featuresHeading) {
    t("features", "features heading", p.featuresHeading);
    t("features", "features intro", p.featuresIntro ?? "");
    (p.features ?? []).forEach((f, i) => t("features", `feature line ${i + 1}`, f));
    t("features", "sizes note", p.sizesNote ?? "");
    // Optional features links (since 2026-11-08): label text and href.
    (p.featuresLinks ?? []).forEach((l, i) => { t("features", `features link ${i + 1} "${l.label}"`, l.label); m("features", `features link ${i + 1} href ${l.href}`, `href="${l.href}"`); });
    // Optional inline-link paragraph after those links (since 2026-11-15): lead-in, link text and href.
    if (p.featuresInlineLink) { const il = p.featuresInlineLink; t("features", "features inline link lead-in", il.before); t("features", `features inline link "${il.link.label}"`, il.link.label); m("features", `features inline link href ${il.link.href}`, `href="${il.link.href}"`); }
  }
  p.gallery?.forEach((g, i) => { items.push({ group: "images", label: `gallery ${i + 1} src`, test: (mk) => imageNeedle(g.src).test(mk) }); m("images", `gallery ${i + 1} alt`, `alt="${g.alt}"`); });
  // Optional gallery captions (since 2026-11-05): audited whenever an image sets one.
  p.gallery?.forEach((g, i) => c(`gallery ${i + 1} caption`, g.caption));
  // Optional section (since 2026-10-21): audited whenever the page sets it.
  if (p.industriesHeading) {
    t("industries", "industries heading", p.industriesHeading);
    t("industries", "industries intro", p.industriesIntro ?? "");
    (p.industries ?? []).forEach((b, i) => { t("industries", `industry ${i + 1} title`, b.title ?? ""); t("industries", `industry ${i + 1} text`, b.text); });
  }
  // Optional visible caption on the hero image (audited since 2026-11-05).
  c("hero caption", p.heroImage.caption);
  // Optional section (since 2026-11-07): audited whenever the page sets it; the interior image renders
  // inside it.
  if (p.customHeading) {
    t("custom", "custom heading", p.customHeading);
    if (p.interiorImage) { items.push({ group: "images", label: "interior image src", test: (mk) => imageNeedle(p.interiorImage!.src).test(mk) }); m("images", "interior image alt", `alt="${p.interiorImage.alt}"`); }
    // Optional visible caption on the interior image (audited since 2026-11-05).
    c("interior caption", p.interiorImage?.caption);
    t("custom", "custom intro", p.customIntro ?? "");
    (p.customBullets ?? []).forEach((b, i) => { t("custom", `custom bullet ${i + 1} title`, b.title ?? ""); t("custom", `custom bullet ${i + 1} text`, b.text); });
    t("custom", "custom outro", p.customOutro ?? "");
    // Optional custom links (since 2026-11-05): label text and href.
    (p.customLinks ?? []).forEach((l, i) => { t("custom", `custom link ${i + 1} "${l.label}"`, l.label); m("custom", `custom link ${i + 1} href ${l.href}`, `href="${l.href}"`); });
  }
  // Optional section (since 2026-10-21): audited whenever the page sets it.
  if (p.whyUsHeading) {
    t("whyUs", "why-us heading", p.whyUsHeading);
    t("whyUs", "why-us intro", p.whyUsIntro ?? "");
    (p.whyUsBullets ?? []).forEach((b, i) => { t("whyUs", `why-us bullet ${i + 1} title`, b.title ?? ""); t("whyUs", `why-us bullet ${i + 1} text`, b.text); });
  }
  t("areas", "areas heading", p.areasHeading);
  t("areas", "areas text", p.areasText);
  // Optional areas links (since 2026-11-07): label text and href.
  (p.areasLinks ?? []).forEach((l, i) => { t("areas", `areas link ${i + 1} "${l.label}"`, l.label); m("areas", `areas link ${i + 1} href ${l.href}`, `href="${l.href}"`); });
  // Optional areas inline link (since 2026-11-16 in this audit): lead-in, label and href.
  if (p.areasInlineLink) {
    const il = p.areasInlineLink;
    t("areas", "areas inline link lead-in", il.before);
    t("areas", `areas inline link "${il.link.label}"`, il.link.label);
    m("areas", `areas inline link href ${il.link.href}`, `href="${il.link.href}"`);
  }
  // Optional section (since 2026-11-07): audited whenever the page sets it.
  if (p.howHeading) {
    t("how", "how heading", p.howHeading);
    if (p.howIntro) t("how", "how intro", p.howIntro);
    (p.howSteps ?? []).forEach((s, i) => { t("how", `step ${i + 1} title`, s.title ?? ""); if (s.text) t("how", `step ${i + 1} text`, s.text); });
    if (p.howOutro) t("how", "how outro", p.howOutro);
    // Optional how links (since 2026-11-08): label text and href.
    (p.howLinks ?? []).forEach((l, i) => { t("how", `how link ${i + 1} "${l.label}"`, l.label); m("how", `how link ${i + 1} href ${l.href}`, `href="${l.href}"`); });
  }
  (p.extraSections ?? []).forEach((s, i) => {
    t("extra", `extra section ${i + 1} heading`, s.heading);
    // Optional image (since 2026-11-07): src, alt and caption.
    if (s.image) {
      const img = s.image;
      items.push({ group: "images", label: `extra section ${i + 1} image src`, test: (mk) => imageNeedle(img.src).test(mk) });
      m("images", `extra section ${i + 1} image alt`, `alt="${img.alt}"`);
      c(`extra section ${i + 1} image caption`, img.caption);
    }
    (s.paragraphs ?? []).forEach((x, j) => t("extra", `extra section ${i + 1} paragraph ${j + 1}`, x));
    // Optional table (since 2026-11-04): caption, every header and every cell.
    if (s.table) {
      t("extra", `extra section ${i + 1} table caption`, s.table.caption);
      s.table.headers.forEach((x, j) => t("extra", `extra section ${i + 1} table header ${j + 1}`, x));
      s.table.rows.forEach((row, r) => row.forEach((x, c) => t("extra", `extra section ${i + 1} table row ${r + 1} cell ${c + 1}`, x)));
      items.push({ group: "extra", label: `extra section ${i + 1} table is a <table> with row headers`, test: (mk) => /<table[\s\S]*<th[^>]*scope="row"/.test(mk) });
    }
    (s.bullets ?? []).forEach((b, j) => { t("extra", `extra section ${i + 1} bullet ${j + 1} title`, b.title ?? ""); t("extra", `extra section ${i + 1} bullet ${j + 1} text`, b.text); });
    // Optional numbered list (since 2026-11-07): the section's bullets render inside an <ol>.
    if (s.ordered && s.bullets && s.bullets.length > 0) m("extra", `extra section ${i + 1} numbered list`, `<ol class="list-decimal pl-6`);
    (s.closing ?? []).forEach((x, j) => t("extra", `extra section ${i + 1} closing ${j + 1}`, x));
    // Optional links (since 2026-11-05): label text and href.
    (s.links ?? []).forEach((l, j) => { t("extra", `extra section ${i + 1} link ${j + 1} "${l.label}"`, l.label); m("extra", `extra section ${i + 1} link ${j + 1} href ${l.href}`, `href="${l.href}"`); });
    // Optional inline-link paragraphs (since 2026-11-10): lead-in, label and href.
    (s.inlineLinks ?? []).forEach((il, j) => {
      t("extra", `extra section ${i + 1} inline link ${j + 1} lead-in`, il.before);
      t("extra", `extra section ${i + 1} inline link ${j + 1} "${il.link.label}"`, il.link.label);
      m("extra", `extra section ${i + 1} inline link ${j + 1} href ${il.link.href}`, `href="${il.link.href}"`);
    });
    // Optional H3 sub-sections (since 2026-11-16), at the end of the section: the heading inside an <h3>,
    // then paragraphs, bullets, the numbered-list markup when `ordered`, and closing paragraphs.
    (s.subsections ?? []).forEach((sub, k) => {
      const at = `extra section ${i + 1} subsection ${k + 1}`;
      const headRe = new RegExp(`<h3[^>]*>${squash(sub.heading).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}</h3>`);
      items.push({ group: "extra", label: `${at} heading is an <h3>`, test: (mk) => headRe.test(mk) });
      (sub.paragraphs ?? []).forEach((x, j) => t("extra", `${at} paragraph ${j + 1}`, x));
      (sub.bullets ?? []).forEach((b, j) => { t("extra", `${at} bullet ${j + 1} title`, b.title ?? ""); t("extra", `${at} bullet ${j + 1} text`, b.text); });
      if (sub.ordered && sub.bullets && sub.bullets.length > 0) m("extra", `${at} numbered list`, `<ol class="list-decimal pl-6`);
      (sub.closing ?? []).forEach((x, j) => t("extra", `${at} closing ${j + 1}`, x));
      // Optional inline-link paragraphs (since 2026-11-17): lead-in, label and href.
      (sub.inlineLinks ?? []).forEach((il, j) => {
        t("extra", `${at} inline link ${j + 1} lead-in`, il.before);
        t("extra", `${at} inline link ${j + 1} "${il.link.label}"`, il.link.label);
        m("extra", `${at} inline link ${j + 1} href ${il.link.href}`, `href="${il.link.href}"`);
      });
    });
    // Optional placement (since 2026-11-04): an "afterSolutions" section sits between the solutions
    // heading and the next fixed heading in the visible text. A page without those optional sections
    // (since 2026-11-07/08) is checked against the headings either side instead: before it the why
    // heading (else the H1, which always renders first); after it the first later section the page sets
    // (features, industries, custom, why-us), else the areas heading.
    if (s.placement === "afterSolutions") {
      const before = p.solutionsHeading ?? p.whyHeading ?? p.h1;
      const after = p.featuresHeading ?? p.industriesHeading ?? p.customHeading ?? p.whyUsHeading ?? p.areasHeading;
      items.push({
        group: "extra",
        label: `extra section ${i + 1} renders after the solutions`,
        test: (_mk, tx) => {
          const a = tx.indexOf(squash(before));
          const b = a >= 0 ? tx.indexOf(squash(s.heading), a) : -1;
          const c = b >= 0 ? tx.indexOf(squash(after), b) : -1;
          return a >= 0 && b > a && c > b;
        },
      });
    }
    // Optional placement (since 2026-11-10): an "afterIntro" section sits between the first intro
    // paragraph and the why heading in the visible text (a page without a why section: the first
    // later section it sets, as for "afterSolutions" above, else the areas heading).
    if (s.placement === "afterIntro") {
      const after = p.whyHeading ?? p.solutionsHeading ?? p.featuresHeading ?? p.industriesHeading ?? p.customHeading ?? p.whyUsHeading ?? p.areasHeading;
      items.push({
        group: "extra",
        label: `extra section ${i + 1} renders after the intro`,
        test: (_mk, tx) => {
          const a = tx.indexOf(squash(p.intro[0] ?? p.h1));
          const b = a >= 0 ? tx.indexOf(squash(s.heading), a) : -1;
          const c = b >= 0 ? tx.indexOf(squash(after), b) : -1;
          return a >= 0 && b > a && c > b;
        },
      });
    }
  });
  t("faq", "FAQ section heading", "Frequently Asked Questions");
  p.faqs.forEach((f, i) => { t("faq", `FAQ ${i + 1} question`, f.question); t("faq", `FAQ ${i + 1} answer`, f.answer); });
  t("cta", "CTA heading", p.ctaHeading);
  t("cta", "CTA text", p.ctaText);
  t("cta", "CTA button", p.ctaButtonLabel ?? "Get a Free Quotation");
  m("cta", "CTA button → /contact", `href="/contact"`);
  (p.ctaSecondaryLinks ?? [{ label: "Explore Container Offices", href: "/products" }, { label: "Container Office on Rent", href: "/rental-service" }]).forEach((l) => { t("cta", `secondary button "${l.label}"`, l.label); m("cta", `secondary href ${l.href}`, `href="${l.href}"`); });
  // Optional hero contact row and on-page enquiry form (since 2026-11-04).
  if (p.heroCta) m("cta", "hero quotation button target", p.enquiryForm ? `href="#category-enquiry"` : `href="/contact"`);
  // Optional Call / WhatsApp button labels (since 2026-11-07), when the contact buttons are shown.
  if ((p.ctaContactButtons ?? true) || p.heroCta) {
    if (p.callButtonLabel) t("cta", `call button "${p.callButtonLabel}"`, p.callButtonLabel);
    if (p.whatsappButtonLabel) t("cta", `WhatsApp button "${p.whatsappButtonLabel}"`, p.whatsappButtonLabel);
  }
  if (p.enquiryForm) {
    t("form", "enquiry form heading", p.enquiryForm.heading);
    t("form", "enquiry form intro", p.enquiryForm.intro);
    for (const label of ["Size required", "Quantity *", "Delivery town or city *", "Additional specifications"]) t("form", `enquiry form field "${label}"`, label);
    m("form", "enquiry form anchor", `id="category-enquiry"`);
    // Optional rental exclusion (since 2026-11-05): no <option> in the form names a rental model.
    if (p.enquiryForm.excludeRentalModels)
      items.push({ group: "form", label: "enquiry form lists no rental model", test: (mk) => !/<option[^>]*>[^<]*\bRental\b/i.test(mk) });
  }
  if (p.relatedLinksHeading) t("links", "related links heading", p.relatedLinksHeading);
  p.relatedLinks?.forEach((l) => { t("links", `related "${l.label}"`, l.label); m("links", `related href ${l.href}`, `href="${l.href}"`); });
  if (p.nearbyLinks) {
    t("links", "nearby links heading", p.nearbyLinks.heading);
    p.nearbyLinks.links.forEach((l) => { t("links", `nearby "${l.label}"`, l.label); m("links", `nearby href ${l.href}`, `href="${l.href}"`); });
  }
  if (p.disclaimer) t("legal", "disclaimer", p.disclaimer);

  // contact details rendered by the layout (footer) — the page must not depend on JS for them
  t("contact", "phone (footer/CTA)", COMPANY.phones[0].display);
  t("contact", "sales email", COMPANY.email.sales);

  // structured data
  items.push({ group: "jsonld", label: "FAQPage JSON-LD matches the FAQ list", test: (_mk, _t) => false }); // replaced below
  items.push({ group: "jsonld", label: "BreadcrumbList JSON-LD ends at this page", test: (_mk, _t) => false }); // replaced below
  return items;
}

/** JSON-LD is inside <script>, so it is checked on the RAW html, not the script-stripped text. */
function checkJsonLd(html: string, p: CityPage, pageUrl: string): { faq: boolean; breadcrumb: boolean; provenance: boolean; detail: string } {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  let faq = false;
  let breadcrumb = false;
  let provenance = !p.publication;
  const notes: string[] = [];
  for (const b of blocks) {
    let j: unknown;
    try { j = JSON.parse(b); } catch { notes.push("invalid JSON-LD block"); continue; }
    const node = j as { "@type"?: string; mainEntity?: { name: string; acceptedAnswer?: { text: string } }[]; itemListElement?: { name: string; item?: string }[] };
    if (node["@type"] === "WebPage" && p.publication) {
      const webpage = j as {
        url?: string; name?: string; datePublished?: string; dateModified?: string;
        author?: { "@type"?: string; name?: string; url?: string };
        publisher?: { "@type"?: string; name?: string; url?: string };
      };
      provenance = webpage.url === pageUrl && webpage.name === p.h1
        && webpage.datePublished === p.publication.publishedOn
        && webpage.dateModified === p.publication.updatedOn
        && webpage.author?.["@type"] === "Organization"
        && webpage.author.name === COMPANY.tradingName
        && webpage.author.url === `${COMPANY.url}/about-us`
        && webpage.publisher?.["@type"] === "Organization"
        && webpage.publisher.name === COMPANY.tradingName
        && webpage.publisher.url === COMPANY.url;
      if (!provenance) notes.push("WebPage author/publisher or recorded dates do not match the page");
    }
    if (node["@type"] === "FAQPage" && Array.isArray(node.mainEntity)) {
      const names = node.mainEntity.map((q) => squash(q.name));
      const sameCount = names.length === p.faqs.length;
      const allMatch = p.faqs.every((f, i) => names[i] === squash(f.question) && squash(node.mainEntity![i].acceptedAnswer?.text ?? "") === squash(f.answer));
      faq = sameCount && allMatch;
      if (!faq) notes.push(`FAQPage has ${names.length} questions, data has ${p.faqs.length}${sameCount ? ", text mismatch" : ""}`);
    }
    if (node["@type"] === "BreadcrumbList" && Array.isArray(node.itemListElement)) {
      const last = node.itemListElement[node.itemListElement.length - 1];
      // The last crumb is named by the H1 — the text of the visible trail — not the meta title (2026-10-14).
      breadcrumb = node.itemListElement.length === 3 && last?.item === pageUrl && squash(last?.name ?? "") === squash(p.h1);
      if (!breadcrumb) notes.push(`BreadcrumbList last item: ${last?.item} (${last?.name})`);
    }
  }
  if (!blocks.length) notes.push("no JSON-LD blocks");
  if (!provenance) notes.push("missing or mismatched WebPage provenance");
  return { faq, breadcrumb, provenance, detail: notes.join("; ") };
}

/* ------------------------------------------------------------------ fetch helpers ------------ */

async function fetchHtml(url: string): Promise<{ status: number; html: string; headers: Headers }> {
  const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "manual" });
  return { status: res.status, html: await res.text(), headers: res.headers };
}

async function headStatus(url: string): Promise<number> {
  try {
    const res = await fetch(url, { method: "GET", headers: { "User-Agent": UA }, redirect: "manual" });
    return res.status;
  } catch {
    return 0;
  }
}

function chromePath(): string | undefined {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
  ].filter(Boolean) as string[];
  return candidates.find((c) => existsSync(c));
}

/** JavaScript-rendered DOM (hydrated) via headless Chrome. */
function renderedDom(url: string): string | undefined {
  const chrome = chromePath();
  if (!chrome) return undefined;
  try {
    return execFileSync(
      chrome,
      ["--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", "--virtual-time-budget=8000", "--dump-dom", url],
      { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"], timeout: 60000 },
    );
  } catch {
    return undefined;
  }
}

/* ------------------------------------------------------------------ audit one page ----------- */

interface PageResult {
  slug: string;
  url: string;
  status: number;
  cache: string;
  items: number;
  found: number;
  serverCoveragePct: number;
  foldItems: number;
  foldFound: number;
  foldCoveragePct: number;
  csrOnlyPct: number | null;
  csrOnlyFoldPct: number | null;
  csrOnlyItems: string[];
  metadataOk: boolean;
  jsonLdOk: boolean;
  heroOk: boolean;
  linksChecked: number;
  linksBroken: string[];
  imagesChecked: number;
  imagesBroken: string[];
  missing: string[];
  jsonLdDetail: string;
  pass: boolean;
}

async function auditPage(p: CityPage): Promise<PageResult> {
  const path = `/cities-we-serve/${p.slug}`;
  const url = origin + path;
  const canonicalUrl = `https://portableofficecabin.com${path}`;
  const { status, html, headers } = await fetchHtml(url);
  const mk = markupOf(html);
  const tx = textOf(html);
  const items = expectedItems(p, canonicalUrl);
  const ld = checkJsonLd(html, p, canonicalUrl);
  // splice the two structural JSON-LD results in
  items[items.length - 2].test = () => ld.faq;
  items[items.length - 1].test = () => ld.breadcrumb;
  const provenanceItem = items.find((it) => it.group === "jsonld" && it.label === "WebPage author and dates");
  if (provenanceItem) provenanceItem.test = () => ld.provenance;

  const evaluate = (mkSrc: string, txSrc: string) =>
    items.map((it) => {
      let ok = false;
      if (it.test) ok = it.test(mkSrc, txSrc);
      else if (it.text !== undefined) ok = txSrc.includes(it.text);
      else if (it.markup !== undefined) ok = mkSrc.includes(it.markup);
      return ok;
    });
  const serverOk = evaluate(mk, tx);
  const found = serverOk.filter(Boolean).length;
  const foldIdx = items.map((it, i) => (it.fold ? i : -1)).filter((i) => i >= 0);
  const foldFound = foldIdx.filter((i) => serverOk[i]).length;
  const missing = items.filter((_, i) => !serverOk[i]).map((it) => `${it.group}: ${it.label}`);

  // links: every internal href on the page (outside scripts) must resolve on the same origin
  const hrefs = [...new Set([...mk.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]))].filter((h) => !h.startsWith("/_next/"));
  const linksBroken: string[] = [];
  for (const h of hrefs) {
    const s = await headStatus(origin + h);
    if (s !== 200) linksBroken.push(`${h} → ${s}`);
  }
  // images: every page-data image must be fetchable as the raw file and through the optimizer URL used in the HTML
  const imgSrcs = [
    p.heroImage.src,
    p.featureImage?.src,
    p.interiorImage?.src,
    ...(p.gallery ?? []).map((g) => g.src),
    ...(p.solutions ?? []).flatMap((s) => (s.images ?? []).map((img) => img.src)),
  ].filter(Boolean) as string[];
  const imagesBroken: string[] = [];
  for (const src of imgSrcs) {
    const s = await headStatus(origin + src);
    if (s !== 200) imagesBroken.push(`${src} → ${s}`);
    const opt = mk.match(new RegExp(`src="(/_next/image\\?url=${encodeURIComponent(src).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^"]*)"`));
    if (opt) {
      const so = await headStatus(origin + decodeEntities(opt[1]));
      if (so !== 200) imagesBroken.push(`${opt[1]} → ${so}`);
    }
  }

  // hydrated DOM (optional): essential items that exist only after JavaScript
  let csrOnlyPct: number | null = null;
  let csrOnlyFoldPct: number | null = null;
  const csrOnlyItems: string[] = [];
  if (wantDom) {
    const dom = renderedDom(url);
    if (dom) {
      const domOk = evaluate(markupOf(dom), textOf(dom));
      if (domOk.every(Boolean)) {
        items.forEach((it, i) => { if (!serverOk[i] && domOk[i]) csrOnlyItems.push(`${it.group}: ${it.label}`); });
        csrOnlyPct = Math.round((csrOnlyItems.length / items.length) * 10000) / 100;
        const foldCsrOnly = foldIdx.filter((i) => !serverOk[i] && domOk[i]).length;
        csrOnlyFoldPct = Math.round((foldCsrOnly / foldIdx.length) * 10000) / 100;
      } else {
        missing.push("hydrated DOM: expected page content is missing; comparison is incomplete");
      }
    } else {
      missing.push("hydrated DOM: requested --dom comparison could not run");
    }
  }

  const metadataOk = items.filter((it) => it.group === "metadata").every((it) => serverOk[items.indexOf(it)]);
  const heroOk = items.filter((it) => it.label.startsWith("hero image")).every((it) => serverOk[items.indexOf(it)]);
  const domOk = !wantDom || (csrOnlyPct === 0 && csrOnlyFoldPct === 0);
  const pass = status === 200 && found === items.length && linksBroken.length === 0 && imagesBroken.length === 0 && ld.faq && ld.breadcrumb && ld.provenance && domOk;
  return {
    slug: p.slug,
    url,
    status,
    cache: headers.get("x-nextjs-cache") ?? headers.get("cache-control") ?? "",
    items: items.length,
    found,
    serverCoveragePct: Math.round((found / items.length) * 10000) / 100,
    foldItems: foldIdx.length,
    foldFound,
    foldCoveragePct: Math.round((foldFound / foldIdx.length) * 10000) / 100,
    csrOnlyPct,
    csrOnlyFoldPct,
    csrOnlyItems,
    metadataOk,
    jsonLdOk: ld.faq && ld.breadcrumb && ld.provenance,
    heroOk,
    linksChecked: hrefs.length,
    linksBroken,
    imagesChecked: imgSrcs.length,
    imagesBroken,
    missing,
    jsonLdDetail: ld.detail,
    pass,
  };
}

/* ------------------------------------------------------------------ main --------------------- */

(async () => {
  console.log(`city-page SSR/fold audit against ${origin} — ${pages.length} page(s)${wantDom ? " (+ headless DOM comparison)" : ""}\n`);
  const results: PageResult[] = [];
  for (const p of pages) {
    const r = await auditPage(p);
    results.push(r);
    const tag = r.pass ? "PASS" : "FAIL";
    console.log(
      `${tag}  ${r.slug}\n` +
        `      status ${r.status} (${r.cache || "no cache header"}) | server ${r.found}/${r.items} = ${r.serverCoveragePct}% | fold ${r.foldFound}/${r.foldItems} = ${r.foldCoveragePct}%` +
        ` | CSR-only ${r.csrOnlyPct === null ? (wantDom ? "unavailable (DOM check failed)" : "n/a (no --dom)") : r.csrOnlyPct + "%"}\n` +
        `      CSR-only fold ${r.csrOnlyFoldPct === null ? "n/a (no DOM measurement)" : r.csrOnlyFoldPct + "%"}\n` +
        `      metadata ${r.metadataOk ? "ok" : "FAIL"} | JSON-LD ${r.jsonLdOk ? "ok" : "FAIL " + r.jsonLdDetail} | hero ${r.heroOk ? "ok" : "FAIL"} | links ${r.linksChecked} checked, ${r.linksBroken.length} broken | images ${r.imagesChecked} checked, ${r.imagesBroken.length} broken`,
    );
    if (r.missing.length) console.log("      failed checks: " + r.missing.slice(0, 12).join(" · ") + (r.missing.length > 12 ? ` … (+${r.missing.length - 12})` : ""));
    if (r.csrOnlyItems.length) console.log("      CSR-only: " + r.csrOnlyItems.join(" · "));
    if (r.linksBroken.length) console.log("      broken links: " + r.linksBroken.join(" · "));
    if (r.imagesBroken.length) console.log("      broken images: " + r.imagesBroken.join(" · "));
    if (verbose) console.log("      items: " + r.items + ", groups: " + [...new Set(expectedItems(p, "").map((i) => i.group))].join(", "));
  }
  if (jsonOut) writeFileSync(jsonOut, JSON.stringify(results, null, 2));
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n${results.length - failed}/${results.length} pages passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => {
  console.error(e);
  process.exit(2);
});
