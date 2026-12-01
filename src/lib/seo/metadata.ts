const SITE_URL = "https://portableofficecabin.com";

export const siteConfig = {
  url: SITE_URL,
  name: "Portable Office Cabin",
  defaultOgImage: `${SITE_URL}/og-image.jpg`,
  geoRegion: "IN-KA",
  geoPlacename: "Bangalore, Karnataka, India",
  geoPosition: "12.9716;77.5946",
  icbm: "12.9716, 77.5946",
};

export function buildCanonical(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

/**
 * Force any image reference to a fully-qualified https URL.
 *
 * A RELATIVE og:image does not render — Facebook/WhatsApp/X and Google's rich-result
 * preview all require an absolute URL. Several callers hand us a Next static-import path
 * ("/_next/static/media/…"), so absolutising here (rather than at each call site) means no
 * page can ship a broken social image.
 */
function toAbsoluteImage(url: string): string {
  if (!url) return siteConfig.defaultOgImage;
  if (url.startsWith("http")) return url;
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

type GeoMeta = {
  region: string;
  placename: string;
  position: string;
  icbm: string;
};

export function buildPageMetadata({
  title,
  absoluteTitle,
  description,
  keywords,
  path,
  image,
  ogImage,
  imageAlt,
  imageWidth,
  imageHeight,
  noindex = false,
  ogType = "website",
  geo,
}: {
  title?: string;
  absoluteTitle?: string;
  description: string;
  keywords?: string;
  path: string;
  /**
   * The page's own primary image — for a product page, the SAME photo the gallery shows
   * (and the same one <g:image_link> sends to Merchant Center). Absolute or root-relative;
   * it is absolutised for you. OPTIONAL — omit it and the site-wide og-image.jpg is used,
   * exactly as before.
   *
   * `null` = publish NO social image at all (no og:image, no twitter:image, a "summary" card):
   * for a product with no photograph of the unit sold (productImageDisclosure.ts), where both a
   * render and the site default (a photo of a different unit) would misrepresent it.
   */
  image?: string | null;
  /** @deprecated Older alias for `image`. Kept so existing callers keep working. */
  ogImage?: string;
  /** Alt text for the social image. Optional. */
  imageAlt?: string;
  /**
   * The social image's ACTUAL pixel size, emitted as og:image:width / og:image:height. Optional and
   * used only when both are given (first used by Shipping & Storage Containers in Bellandur); unset =
   * no dimension tags, exactly as before.
   */
  imageWidth?: number;
  imageHeight?: number;
  /**
   * Withhold the page from search. Use ONLY for a page that is genuinely not ready to
   * rank — e.g. a standard size whose selling price is not confirmed yet, where
   * indexing it would publish an incomplete offer. Defaults to indexable.
   */
  noindex?: boolean;
  ogType?: "website" | "article" | "product";
  geo?: GeoMeta;
}) {
  const canonical = buildCanonical(path);
  const resolvedImage = image === null ? null : toAbsoluteImage(image ?? ogImage ?? siteConfig.defaultOgImage);
  const resolvedTitle = absoluteTitle ?? title ?? siteConfig.name;
  const titleField = absoluteTitle ? { absolute: absoluteTitle } : resolvedTitle;
  const geoMeta = geo ?? {
    region: siteConfig.geoRegion,
    placename: siteConfig.geoPlacename,
    position: siteConfig.geoPosition,
    icbm: siteConfig.icbm,
  };

  return {
    title: titleField,
    description,
    /* `keywords` is DELIBERATELY NOT EMITTED (2026-09-07).
     *
     * Google has ignored <meta name="keywords"> since 2009 and Bing treats it as a spam signal.
     * It bought this site nothing and actively hurt: seven pages in the Home Construction cluster
     * each shipped 6-13 comma-separated terms drawn from the SAME head phrase ("building
     * construction contractor", "house construction Bangalore", …), so the one place the overlap
     * was machine-readable was a tag that only ever reads as over-optimisation.
     *
     * The PARAMETER is kept on purpose. Every caller still passes its keyword list, and those
     * lists are genuinely useful documentation of what each page is meant to rank for — they are
     * the working notes behind the title, H1 and body copy. They simply stop being published.
     * Delete the param only if you also want to lose that record. */
    alternates: { canonical },
    // Public SEO pages are explicitly indexable. This lives here (not on the root
    // layout) so it applies ONLY to real content pages built via this helper — NOT
    // to the not-found boundary or private routes. That prevents the layout's
    // index,follow from colliding with Next's auto noindex on 404 renders (which
    // produced the contradictory "index, follow" + "noindex" Ahrefs flagged).
    // `follow` stays true even when noindex: the page still passes link equity to the
    // parent and siblings it links to, which is what we want for a temporarily withheld size.
    robots: noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: resolvedTitle,
      description,
      url: canonical,
      siteName: siteConfig.name,
      ...(resolvedImage
        ? {
            images: [
              {
                ...(imageAlt ? { url: resolvedImage, alt: imageAlt } : { url: resolvedImage }),
                ...(imageWidth && imageHeight ? { width: imageWidth, height: imageHeight } : {}),
              },
            ],
          }
        : {}),
      type: ogType,
      locale: "en_IN",
    },
    twitter: resolvedImage
      ? {
          card: "summary_large_image" as const,
          title: resolvedTitle,
          description,
          images: [resolvedImage],
        }
      : { card: "summary" as const, title: resolvedTitle, description },
    other: {
      "geo.region": geoMeta.region,
      "geo.placename": geoMeta.placename,
      "geo.position": geoMeta.position,
      ICBM: geoMeta.icbm,
    },
  };
}
