// node enquiry-only.cjs enquiry|sale page.html
//   enquiry: no offer anywhere in the page's structured data, no buy button, and a quote route
//   sale:    the opposite (an offer and a buy button), which proves that this check can see both
const [mode, file] = process.argv.slice(2);
const h = require("node:fs").readFileSync(file, "utf8");
const blocks = [...h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const types = new Set();
let offers = 0;
const walk = (x) => {
  if (!x || typeof x !== "object") return;
  if (x["@type"]) for (const t of [].concat(x["@type"])) types.add(t);
  if (x.offers) offers++;
  Object.values(x).forEach(walk);
};
blocks.forEach(walk);
const text = h.replace(/<script[\s\S]*?<\/script>/g, "");
const buy = (text.match(/>\s*(Add to Cart|Buy Now)\b/gi) || []).length;
const quote = /Request a Quote/i.test(text);
console.log("  [" + mode + "] structured data: " + ([...types].join(", ") || "none") + "; offers " + offers + "; buy buttons " + buy + "; quote route " + quote);
const ok = mode === "sale" ? offers > 0 && buy > 0 : mode === "enquiry" && blocks.length > 0 && offers === 0 && buy === 0 && quote;
process.exit(ok ? 0 : 1);
