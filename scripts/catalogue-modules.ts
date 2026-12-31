/**
 * Catalogue modules: the slot helper (docs/catalogue-modules.md).
 *
 *   node --import tsx scripts/catalogue-modules.ts check        the three slot blocks are consistent (npm test runs the same check)
 *   node --import tsx scripts/catalogue-modules.ts where <id>   file:line of `// slot <id>` in each block
 *   node --import tsx scripts/catalogue-modules.ts next         lowest id free on this tree and on every content/ branch this clone knows
 *   node --import tsx scripts/catalogue-modules.ts add <count>  append <count> slots to every block (a replenish PR of its own)
 *   node --import tsx scripts/catalogue-modules.ts anchor-commerce
 *        insert the comment-only commerce block into src/data/productCommerce.ts. That file is protected
 *        (CLAUDE.md): run this only on a branch the owner has approved with the protected-flow sentence.
 *
 * Reads and writes only the slot files; reads other branches with `git show` (run `git fetch` first so
 * origin's content/ branches count). Never commits, pushes or changes any other file.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  ADD_GUARD_LAST_SLOTS,
  SLOT_BLOCK_FILES,
  addSlots,
  anchorCommerceSlots,
  checkSlotBlocks,
  hasSlotBlock,
  readSlotBlock,
  usedSlots,
  type SlotBlockName,
} from "../src/catalogue/slots";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NAMES = Object.keys(SLOT_BLOCK_FILES) as SlotBlockName[];
const readFile = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const texts = (): Record<SlotBlockName, string> =>
  Object.fromEntries(NAMES.map((n) => [n, readFile(SLOT_BLOCK_FILES[n])])) as Record<SlotBlockName, string>;

const git = (...args: string[]): string => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
const showAt = (ref: string, file: string): string | undefined => {
  try {
    return git("show", `${ref}:${file}`);
  } catch {
    return undefined;
  }
};

/** content/ branches, local and origin. */
function contentRefs(): string[] {
  const out = git("for-each-ref", "--format=%(refname)", "refs/heads/content/", "refs/remotes/origin/content/");
  return out.split("\n").map((s) => s.trim()).filter(Boolean);
}

/** Ids a ref already uses: its used slots in all three blocks, plus every numeric id in its products.ts and commerce records. */
function idsUsedAt(ref: string | undefined): Set<number> {
  const ids = new Set<number>();
  for (const name of NAMES) {
    const text = ref ? showAt(ref, SLOT_BLOCK_FILES[name]) : readFile(SLOT_BLOCK_FILES[name]);
    if (!text) continue;
    const block = readSlotBlock(text, name);
    if (!("problems" in block)) for (const id of usedSlots(block)) ids.add(id);
  }
  for (const file of ["src/data/products.ts", "src/data/productCommerce.ts"]) {
    const text = ref ? showAt(ref, file) : readFile(file);
    for (const m of (text ?? "").matchAll(/\bid:\s*"(\d+)"/g)) ids.add(Number(m[1]));
  }
  return ids;
}

function main(argv: string[]): number {
  const [command, arg] = argv;
  if (command === "check") {
    const result = checkSlotBlocks(texts());
    for (const w of result.warnings) console.warn(`warning: ${w}`);
    if (result.problems.length) {
      for (const p of result.problems) console.error(`problem: ${p}`);
      return 1;
    }
    const ids = result.blocks.modules!.ids;
    const commerce = result.commerceAnchored ? "commerce block in" : "no commerce block (records appended at the end of PRODUCT_COMMERCE)";
    console.log(`OK: slots ${ids[0]}–${ids[ids.length - 1]}, ${result.free.length} free; ${commerce}`);
    return 0;
  }
  if (command === "where") {
    const id = Number(arg);
    for (const name of NAMES) {
      const text = readFile(SLOT_BLOCK_FILES[name]);
      if (name === "commerce" && !hasSlotBlock(text, name)) {
        const lines = text.split("\n");
        const open = lines.findIndex((l) => l.startsWith("export const PRODUCT_COMMERCE"));
        const close = lines.findIndex((l, i) => i > open && l.replace(/\r$/, "") === "];");
        console.log(`commerce  ${SLOT_BLOCK_FILES[name]}:${close + 1} (no commerce block: append the record directly above this "];")`);
        continue;
      }
      const block = readSlotBlock(text, name);
      if ("problems" in block) {
        console.error(block.problems.join("; "));
        return 1;
      }
      const line = block.slotLine.get(id);
      if (!line) {
        console.error(`${name}: no slot ${arg}`);
        return 1;
      }
      console.log(`${name.padEnd(9)} ${SLOT_BLOCK_FILES[name]}:${line}`);
    }
    return 0;
  }
  if (command === "next") {
    const block = readSlotBlock(readFile(SLOT_BLOCK_FILES.modules), "modules");
    if ("problems" in block) {
      console.error(block.problems.join("; "));
      return 1;
    }
    const used = idsUsedAt(undefined);
    for (const ref of contentRefs()) for (const id of idsUsedAt(ref)) used.add(id);
    const free = block.ids.find((id) => !used.has(id));
    if (free === undefined) {
      console.error("no free slot: replenish first (add 40)");
      return 1;
    }
    console.log(String(free));
    return 0;
  }
  if (command === "add") {
    const count = Number(arg);
    const block = readSlotBlock(readFile(SLOT_BLOCK_FILES.modules), "modules");
    if ("problems" in block) {
      console.error(block.problems.join("; "));
      return 1;
    }
    const lastIds = new Set(block.ids.slice(-ADD_GUARD_LAST_SLOTS));
    for (const ref of contentRefs()) {
      const clash = [...idsUsedAt(ref)].filter((id) => lastIds.has(id));
      if (clash.length) {
        console.error(`refused: ${ref} uses slot ${clash.join(", ")} (among the last ${ADD_GUARD_LAST_SLOTS}); merge or renumber it first`);
        return 1;
      }
    }
    const current = texts();
    const present = NAMES.filter((n) => n !== "commerce" || hasSlotBlock(current[n], n));
    const next = { ...current };
    for (const n of present) next[n] = addSlots(current[n], n, count);
    const check = checkSlotBlocks(next);
    if (check.problems.length) {
      console.error(check.problems.join("\n"));
      return 1;
    }
    for (const name of present) fs.writeFileSync(path.join(ROOT, SLOT_BLOCK_FILES[name]), next[name]);
    console.log(`added ${count} slots to ${present.join(", ")}; now ${check.free.length} free`);
    return 0;
  }
  if (command === "anchor-commerce") {
    const block = readSlotBlock(readFile(SLOT_BLOCK_FILES.modules), "modules");
    if ("problems" in block) {
      console.error(block.problems.join("; "));
      return 1;
    }
    const current = texts();
    const next = { ...current, commerce: anchorCommerceSlots(current.commerce, block.ids) };
    // Refuses while a module's record is still appended at the end: the check then names it, and it moves
    // under its own slot by hand in the same approved PR.
    const check = checkSlotBlocks(next);
    if (check.problems.length) {
      console.error(check.problems.join("\n"));
      return 1;
    }
    fs.writeFileSync(path.join(ROOT, SLOT_BLOCK_FILES.commerce), next.commerce);
    console.log(`commerce block (${block.ids.length} slots, comment lines only) inserted after the PRODUCT_COMMERCE opening line`);
    return 0;
  }
  console.error("usage: node --import tsx scripts/catalogue-modules.ts check | where <id> | next | add <count> | anchor-commerce");
  return 2;
}

process.exitCode = main(process.argv.slice(2));
