/**
 * Test helpers: read one offer out of the Merchant feed XML the route generates (app/api/merchant-feed/route.ts),
 * so a product test can check the exact price, availability, landing page, main image, handling time and shipping
 * it submits. Test-only; nothing in the site imports this.
 */

/** The body of the one <item> whose <g:id> is `sku`. Throws when there is none, or more than one. */
export function feedItemBody(xml: string, sku: string): string {
  const bodies = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map((m) => m[1])
    .filter((body) => body.match(/<g:id>([^<]+)<\/g:id>/)?.[1] === sku);
  if (bodies.length !== 1) throw new Error(`expected one feed item for ${sku}, found ${bodies.length}`);
  return bodies[0];
}

/** The first value of a top-level (not inside <g:shipping>) element of the item. */
function field(body: string, tag: string): string | undefined {
  const outside = body.replace(/<g:shipping>[\s\S]*?<\/g:shipping>/g, "");
  return outside.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`))?.[1].trim();
}

export interface FeedItemFields {
  title?: string;
  price?: string;
  availability?: string;
  link?: string;
  imageLink?: string;
  handling: { min?: string; max?: string };
}

/** The item's buying fields, as submitted. */
export function feedItem(xml: string, sku: string): FeedItemFields {
  const body = feedItemBody(xml, sku);
  return {
    title: field(body, "g:title"),
    price: field(body, "g:price"),
    availability: field(body, "g:availability"),
    link: field(body, "g:link"),
    imageLink: field(body, "g:image_link"),
    handling: { min: field(body, "g:min_handling_time"), max: field(body, "g:max_handling_time") },
  };
}

/** Every <g:shipping> entry of the item, whitespace-normalised, in feed order. */
export function feedShipping(xml: string, sku: string): string[] {
  return [...feedItemBody(xml, sku).matchAll(/<g:shipping>([\s\S]*?)<\/g:shipping>/g)].map((m) => m[1].replace(/\s+/g, " ").trim());
}
