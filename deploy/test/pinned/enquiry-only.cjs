// Checks a saved Cloud Kitchen page: its own structured data offers nothing for sale, and the
// page has no Add to Cart / Buy Now button.
const h = require("node:fs").readFileSync(process.argv[2], "utf8");
const all = [...h.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)].flatMap((m) => {
  const j = JSON.parse(m[1]);
  return j["@graph"] || j;
});
const own = all.filter((x) => [].concat(x["@type"]).includes("Product") && /cloud kitchen/i.test(x.name || ""));
const offers = own.filter((x) => x.offers).length;
const buy = (h.match(/>\s*(Add to Cart|Buy Now)\s*</gi) || []).length;
const quote = /Request a Quote/i.test(h);
console.log("  structured data blocks " + all.length + ", Cloud Kitchen products " + own.length + ", with an offer " + offers + "; buy buttons " + buy + "; quote route " + quote);
process.exit(all.length && offers === 0 && buy === 0 && quote ? 0 : 1);
