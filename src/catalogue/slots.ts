/**
 * THE THREE SLOT BLOCKS OF THE MODULAR CATALOGUE (docs/catalogue-modules.md), read and checked as text.
 *
 *   modules   src/catalogue/registry.ts     export { default as p088 } from "./products/p088-<slug>";
 *   views     src/catalogue/views.ts        export { ExampleContent as v088 } from "@/components/products/…";
 *   commerce  src/data/productCommerce.ts   the product's commerce record, { id: "88", sku: "…", … },
 *
 * Each block is a run of `// slot N` comment lines between a start and an end line. A product with id N
 * puts its lines directly below `// slot N`, so two products with different ids insert at different places
 * and merge cleanly; a duplicate id inserts at the same place and conflicts.
 *
 * The commerce block is OPTIONAL. productCommerce.ts is a protected commerce file (CLAUDE.md), so its
 * block (comment lines only, made by anchorCommerceSlots) lands only with the owner's protected-flow
 * approval. Until then a module's commerce record is appended at the end of PRODUCT_COMMERCE as before,
 * and that one file is the only shared place two new products can still conflict.
 *
 * Pure functions on file text, shared by catalogueModules.test.ts (npm test) and
 * scripts/catalogue-modules.ts (check | where | next | add).
 */

export type SlotBlockName = "modules" | "views" | "commerce";

export const SLOT_BLOCK_FILES: Readonly<Record<SlotBlockName, string>> = {
  modules: "src/catalogue/registry.ts",
  views: "src/catalogue/views.ts",
  commerce: "src/data/productCommerce.ts",
};

/** Blocks a tree may leave out entirely (see the note above). */
export const OPTIONAL_SLOT_BLOCKS: readonly SlotBlockName[] = ["commerce"];

/** Fewer free slots than this on main: plan a replenish (`add 40`). */
export const LOW_SLOT_WARNING = 20;
/** `add` refuses while any of the last this many slots is used. */
export const ADD_GUARD_LAST_SLOTS = 10;

export interface SlotBlock {
  name: SlotBlockName;
  /** 1-based line numbers of the block's start and end comment lines. */
  startLine: number;
  endLine: number;
  /** Slot ids in file order. */
  ids: number[];
  /** Slot id → 1-based line number of its `// slot N` line. */
  slotLine: Map<number, number>;
  /** Slot id → the lines placed directly below its slot line (empty when the slot is free). */
  content: Map<number, string[]>;
}

const startMarker = (name: SlotBlockName) => `// ── catalogue slots: ${name} (docs/catalogue-modules.md) ──`;
const endMarker = (name: SlotBlockName) => `// ── end of catalogue slots: ${name} ──`;
const SLOT_LINE = /^\s*\/\/ slot (\d+)\s*$/;

/** Splits text into lines, dropping a trailing "\r" so CRLF and LF files read the same. */
export function textLines(text: string): string[] {
  return text.split("\n").map((line) => line.replace(/\r$/, ""));
}

/** TRUE when the text holds a start or an end line of the block (a half-present block is a problem for readSlotBlock). */
export function hasSlotBlock(text: string, name: SlotBlockName): boolean {
  return textLines(text).some((line) => line.trim() === startMarker(name) || line.trim() === endMarker(name));
}

/** Reads one block. Returns a list of problems instead when the block is missing or malformed. */
export function readSlotBlock(text: string, name: SlotBlockName): SlotBlock | { problems: string[] } {
  const lines = textLines(text);
  const starts = lines.flatMap((line, i) => (line.trim() === startMarker(name) ? [i] : []));
  const ends = lines.flatMap((line, i) => (line.trim() === endMarker(name) ? [i] : []));
  if (starts.length !== 1 || ends.length !== 1 || ends[0] < starts[0]) {
    return { problems: [`${name}: expected one start and one end line, found ${starts.length} start and ${ends.length} end`] };
  }
  const block: SlotBlock = {
    name,
    startLine: starts[0] + 1,
    endLine: ends[0] + 1,
    ids: [],
    slotLine: new Map(),
    content: new Map(),
  };
  const problems: string[] = [];
  let current: number | undefined;
  for (let i = starts[0] + 1; i < ends[0]; i++) {
    const slot = SLOT_LINE.exec(lines[i]);
    if (slot) {
      current = Number(slot[1]);
      if (block.slotLine.has(current)) problems.push(`${name}: slot ${current} appears twice (line ${i + 1})`);
      block.ids.push(current);
      block.slotLine.set(current, i + 1);
      block.content.set(current, []);
    } else if (current === undefined) {
      if (lines[i].trim() !== "") problems.push(`${name}: line ${i + 1} sits above the first slot line`);
    } else {
      block.content.get(current)!.push(lines[i]);
    }
  }
  for (let k = 1; k < block.ids.length; k++) {
    if (block.ids[k] !== block.ids[k - 1] + 1) {
      problems.push(`${name}: slot ${block.ids[k]} follows slot ${block.ids[k - 1]} (slots must be consecutive)`);
    }
  }
  if (block.ids.length === 0) problems.push(`${name}: the block has no slot lines`);
  return problems.length ? { problems } : block;
}

const pad3 = (id: number) => String(id).padStart(3, "0");
const meaningful = (lines: string[]) => lines.filter((line) => line.trim() !== "");

/** The ids whose slot holds something, in one block. */
export function usedSlots(block: SlotBlock): number[] {
  return block.ids.filter((id) => meaningful(block.content.get(id) ?? []).length > 0);
}

/** What may sit under slot N of each block. Returns the problems with one slot's lines. */
export function checkSlotContent(name: SlotBlockName, id: number, lines: string[]): string[] {
  const body = meaningful(lines);
  if (body.length === 0) return [];
  const where = `${name} slot ${id}`;
  if (name === "modules") {
    const expected = new RegExp(`^export \\{ default as p${pad3(id)} \\} from "\\./products/p${pad3(id)}-[a-z0-9]+(?:-[a-z0-9]+)*";$`);
    if (body.length !== 1 || !expected.test(body[0].trim())) {
      return [`${where}: expected exactly one line: export { default as p${pad3(id)} } from "./products/p${pad3(id)}-<slug>";`];
    }
    return [];
  }
  if (name === "views") {
    const expected = new RegExp(`^export \\{ [A-Za-z_$][A-Za-z0-9_$]* as v${pad3(id)} \\} from "[^"]+";$`);
    if (body.length !== 1 || !expected.test(body[0].trim())) {
      return [`${where}: expected exactly one line: export { <Component> as v${pad3(id)} } from "<path>";`];
    }
    return [];
  }
  // commerce: one commerce record whose every `id: "…"` is this slot's id.
  const ids = [...body.join("\n").matchAll(/\bid:\s*"([^"]+)"/g)].map((m) => m[1]);
  if (ids.length !== 1 || ids[0] !== String(id)) {
    return [`${where}: expected one commerce record with id "${id}", found ids [${ids.join(", ")}]`];
  }
  return [];
}

export interface SlotCheck {
  problems: string[];
  warnings: string[];
  /** Free slot ids (free in every block), ascending. */
  free: number[];
  blocks: Partial<Record<SlotBlockName, SlotBlock>>;
  /** FALSE while productCommerce.ts has no commerce block (commerce records are appended at its end). */
  commerceAnchored: boolean;
}

/** Checks the blocks together: same slot ids everywhere, each slot holding only its own id. */
export function checkSlotBlocks(texts: Readonly<Record<SlotBlockName, string>>): SlotCheck {
  const problems: string[] = [];
  const warnings: string[] = [];
  const blocks: Partial<Record<SlotBlockName, SlotBlock>> = {};
  const commerceAnchored = hasSlotBlock(texts.commerce, "commerce");
  for (const name of Object.keys(SLOT_BLOCK_FILES) as SlotBlockName[]) {
    if (OPTIONAL_SLOT_BLOCKS.includes(name) && !hasSlotBlock(texts[name], name)) continue;
    const read = readSlotBlock(texts[name], name);
    if ("problems" in read) problems.push(...read.problems);
    else blocks[name] = read;
  }
  const modules = blocks.modules;
  const views = blocks.views;
  const commerce = blocks.commerce;
  if (!modules || !views || (commerceAnchored && !commerce)) return { problems, warnings, free: [], blocks, commerceAnchored };

  const range = (b: SlotBlock) => `${b.ids[0]}–${b.ids[b.ids.length - 1]}`;
  const present = commerce ? [modules, views, commerce] : [modules, views];
  for (const b of present.slice(1)) {
    if (b.ids.join(",") !== modules.ids.join(",")) {
      problems.push(`${b.name}: slots ${range(b)} differ from modules slots ${range(modules)}`);
    }
  }
  for (const b of present) {
    for (const id of b.ids) problems.push(...checkSlotContent(b.name, id, b.content.get(id) ?? []));
  }
  const usedModules = new Set(usedSlots(modules));
  for (const id of usedSlots(views)) {
    if (!usedModules.has(id)) problems.push(`views slot ${id}: page content for an id with no module`);
  }
  // Without the commerce block, moduleProblems() still requires each module's commerce record (by id).
  const usedCommerce = new Set(commerce ? usedSlots(commerce) : []);
  if (commerce) {
    for (const id of usedModules) {
      if (!usedCommerce.has(id)) problems.push(`modules slot ${id}: the module has no commerce record under commerce slot ${id}`);
    }
    for (const id of usedCommerce) {
      if (!usedModules.has(id)) problems.push(`commerce slot ${id}: a commerce record for an id with no module`);
    }
  }
  const free = modules.ids.filter((id) => !usedModules.has(id) && !usedCommerce.has(id));
  if (free.length < LOW_SLOT_WARNING) {
    warnings.push(`only ${free.length} free catalogue slots left: replenish with "add 40" in a PR of its own`);
  }
  return { problems, warnings, free, blocks, commerceAnchored };
}

/**
 * productCommerce.ts text with the commerce block (comment lines only) inserted directly after the
 * `export const PRODUCT_COMMERCE … = [` line, holding the given slot ids. The top of the array, not its
 * end, because every pending product branch appends at the end: there the block would conflict with each
 * of them. Line endings kept. Landing its output needs the owner's protected-flow approval (CLAUDE.md).
 */
export function anchorCommerceSlots(text: string, ids: readonly number[]): string {
  if (hasSlotBlock(text, "commerce")) throw new Error("commerce: the slot block is already there");
  if (ids.length === 0) throw new Error("commerce: no slot ids given");
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(eol);
  const open = lines.findIndex((line) => line.startsWith("export const PRODUCT_COMMERCE"));
  if (open < 0 || !lines[open].trimEnd().endsWith("= [")) throw new Error("commerce: the PRODUCT_COMMERCE opening line was not found");
  const indent = "  ";
  lines.splice(open + 1, 0, `${indent}${startMarker("commerce")}`, ...ids.map((id) => `${indent}// slot ${id}`), `${indent}${endMarker("commerce")}`);
  return lines.join(eol);
}

/**
 * Text of one block's file with `count` more slot lines appended above its end line, keeping the file's
 * line endings and the block's indentation. Throws while any of the last ADD_GUARD_LAST_SLOTS slots is used.
 */
export function addSlots(text: string, name: SlotBlockName, count: number): string {
  if (!Number.isInteger(count) || count < 1 || count > 200) throw new Error(`add: count must be 1–200, not ${count}`);
  const read = readSlotBlock(text, name);
  if ("problems" in read) throw new Error(read.problems.join("; "));
  const lastIds = read.ids.slice(-ADD_GUARD_LAST_SLOTS);
  const usedLast = lastIds.filter((id) => meaningful(read.content.get(id) ?? []).length > 0);
  if (usedLast.length) throw new Error(`add: ${name} slots ${usedLast.join(", ")} (among the last ${ADD_GUARD_LAST_SLOTS}) are used`);
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split(eol);
  const endIndex = read.endLine - 1;
  const indent = /^\s*/.exec(lines[endIndex])![0];
  const last = read.ids[read.ids.length - 1];
  const added = Array.from({ length: count }, (_, k) => `${indent}// slot ${last + 1 + k}`);
  lines.splice(endIndex, 0, ...added);
  return lines.join(eol);
}
