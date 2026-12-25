/**
 *   npm run merchant:readiness                    every product that is not in the feed, with its blockers
 *   npm run merchant:readiness -- --sku POC-ABC   one product
 *   npm run merchant:readiness -- --json          machine-readable
 * Read-only.
 */
import { duplicateIdentities, merchantReadiness } from "./ci/merchantReadiness";

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const only = args.includes("--sku") ? args[args.indexOf("--sku") + 1] : undefined;
  const log = console.log;
  // The feed route explains each exclusion on the console; the blockers below already carry it.
  console.log = console.warn = () => {};
  const rows = (await merchantReadiness()).filter((r) => !only || r.sku === only);
  console.log = log;
  if (rows.length === 0) {
    console.error(`no product has the SKU ${only}`);
    return 2;
  }
  if (args.includes("--json")) {
    console.log(JSON.stringify(rows, null, 2));
    return 0;
  }
  for (const r of rows.filter((x) => only || !x.fed)) {
    const price = r.price ? `₹${r.price.toLocaleString("en-IN")} incl. GST` : "no price";
    console.log(`\n${r.sku}  (id ${r.id}, ${price})  ${r.name}${r.fed ? "  IN THE FEED" : ""}`);
    for (const b of r.blockers) console.log(`   - ${b}`);
  }
  const duplicates = duplicateIdentities();
  for (const d of duplicates) console.log(`DUPLICATE  ${d}`);
  console.log(`\n${rows.filter((r) => r.fed).length} in the feed, ${rows.filter((r) => !r.fed).length} not, ${duplicates.length} duplicate ids, SKUs or pages`);
  return duplicates.length === 0 ? 0 : 1;
}

main().then((code) => { process.exitCode = code; });
