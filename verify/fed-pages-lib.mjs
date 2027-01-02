// Helpers that read a product page: its text, prices, structured data and images. No network or file access.
import { createHash } from "node:crypto";

export const sha = (s) => createHash("sha256").update(s).digest("hex");
export const fileName = (p) => p.replace(/^\/+/, "").replace(/[^a-z0-9]+/gi, "_") || "home";

// Entities used by React/Next in server HTML.
export const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#([0-9]+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Text a visitor can read (hidden accordion text included, scripts/styles/RSC stream excluded), one block per line. */
export function visibleText(html) {
  const body = (html.match(/<body[^>]*>([\s\S]*)<\/body>/i) ?? [, html])[1];
  return decode(body
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    // Line breaks at block and table-cell ends only: inline wrappers (a, span, button) must not turn a markup-only
    // change into a text difference.
    .replace(/<\/(p|div|li|tr|td|th|h[1-6]|section|article|header|footer|table|ul|ol|dt|dd)>/gi, "\n")
    .replace(/<[^>]+>/g, " "))
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
}

export function jsonLd(html) {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => {
    try { return JSON.parse(m[1]); } catch { return { unparsed: m[1] }; }
  });
}

export function imageUrls(html, ld) {
  const out = new Set();
  const attr = (re) => { for (const m of html.matchAll(re)) out.add(decode(m[1])); };
  const set = (re) => { for (const m of html.matchAll(re)) for (const part of decode(m[1]).split(/,\s+(?=\S)/)) { const u = part.trim().split(/\s+/)[0]; if (u) out.add(u); } };
  attr(/<img\b[^>]*?\ssrc="([^"]+)"/gi);
  set(/\ssrc[sS]et="([^"]+)"/g);
  set(/\simage[sS]rc[sS]et="([^"]+)"/g);
  attr(/<meta\b[^>]*?(?:property|name)="(?:og:image|twitter:image)(?::url)?"[^>]*?content="([^"]+)"/gi);
  attr(/<meta\b[^>]*?content="([^"]+)"[^>]*?(?:property|name)="(?:og:image|twitter:image)(?::url)?"/gi);
  const walk = (v, key) => {
    if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
    else if (typeof v === "string" && /^(image|logo|thumbnailUrl|contentUrl)$/.test(key ?? "")) out.add(v);
  };
  walk(ld);
  return [...out].sort();
}

export const rupees = (text) => [...text.matchAll(/₹\s?[0-9][0-9,]*(?:\.[0-9]+)?/g)].map((m) => m[0].replace(/\s/g, ""));

export const metaContent = (html, name) => decode((html.match(new RegExp(`<meta\\b[^>]*?name="${name}"[^>]*?content="([^"]*)"`, "i")) ?? [, ""])[1]);
export const titleOf = (html) => decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) ?? [, ""])[1]);
export const canonicalOf = (html) => (html.match(/<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"/i) ?? [, null])[1];

export const feedItems = (xml) => [...xml.matchAll(/<item>[\s\S]*?<\/item>/g)].map((m) => m[0]);
export const feedField = (item, tag) => decode(((item.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) ?? [, ""])[1]).replace(/<!\[CDATA\[|\]\]>/g, "").trim());

export const POLICY_PAGES = ["/terms-and-conditions", "/privacy-policy", "/shipping", "/refund-policy", "/payment-policy", "/custom-product-policy", "/warranty"];
