/**
 *   npm run merchant:baseline                          compare every fed product with its baseline file
 *   npm run merchant:baseline -- --record POC-ABC-2010 record ONE product's current state
 *
 * Record only a change the owner has approved for that product, or a product newly approved for the
 * feed. There is no "record everything" switch on purpose: each SKU has to be named, and its JSON
 * file then shows the exact change in the pull request. `_shared` is GST, delivery and installation.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { BASELINE_DIR, collectMerchantBaseline, diffMerchantBaseline, readMerchantBaseline } from "./ci/merchantBaseline";

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const toRecord = args.flatMap((a, i) => (a === "--record" ? [args[i + 1]] : []));
  const log = console.log;
  // The feed route explains each exclusion on the console; that is not this command's output.
  console.log = console.warn = () => {};
  const now = await collectMerchantBaseline();
  console.log = log;

  for (const sku of toRecord) {
    const entry = sku ? now.get(sku) : undefined;
    if (!entry) {
      console.error(`${sku ?? "--record"}: not a product in the feed; nothing recorded`);
      return 2;
    }
    mkdirSync(BASELINE_DIR, { recursive: true });
    writeFileSync(join(BASELINE_DIR, `${sku}.json`), `${JSON.stringify(entry, null, 2)}\n`);
    console.log(`recorded ${sku}`);
  }

  const diffs = diffMerchantBaseline(readMerchantBaseline(), now);
  for (const d of diffs) console.log(`DIFFERENT  ${d}`);
  console.log(diffs.length === 0 ? `OK: ${now.size - 1} fed products match their baseline` : `${diffs.length} difference(s)`);
  return diffs.length === 0 ? 0 : 1;
}

main().then((code) => { process.exitCode = code; });
