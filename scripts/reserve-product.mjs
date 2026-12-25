#!/usr/bin/env node
/**
 * RESERVE a product id, SKU and page address before starting a new product page.
 *
 *   node scripts/reserve-product.mjs next                              the lowest free id
 *   node scripts/reserve-product.mjs add <id> <SKU> <slug>             reserve all three, or none
 *   node scripts/reserve-product.mjs list                              every reservation
 *   node scripts/reserve-product.mjs check                             the same id, SKU or slug on two branches
 *   node scripts/reserve-product.mjs release <id> <SKU> <slug> --yes   give an unused reservation back
 *
 * A reservation is three git tags on origin (reserve/id-88, reserve/sku-POC-ABC-2010, reserve/slug-...),
 * pushed together with --atomic and never with --force. If any of the three already exists, git refuses
 * all of them, so two people can never hold the same id, however close together they ask. It is not a
 * file, so it adds no shared line for branches to conflict on, and a tag starts no workflow or deploy.
 *
 * `next`, `add` and `check` also read products.ts on main and on every unmerged content/ branch, so ids
 * taken before this tool existed count too.
 */
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";

const REMOTE = process.env.RESERVE_REMOTE ?? "origin";
const PRODUCTS = "src/data/products.ts";
export const FIRST_ID = 88;

const git = (args, options = {}) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "pipe"], ...options });

/** The id, SKU and explicit slug of every record in the text of products.ts. */
export function parseProducts(text) {
  const start = text.search(/^export const products\b/m);
  const out = [];
  for (const line of text.slice(Math.max(start, 0)).split(/\r?\n/)) {
    const m = line.match(/^ {4}(id|sku|slug): "([^"]+)",/);
    if (!m) continue;
    if (m[1] === "id") out.push({ id: m[2] });
    else if (out.length > 0) out[out.length - 1][m[1]] = m[2];
  }
  return out;
}

export const validate = ({ id, sku, slug }) => {
  const problems = [];
  if (!/^[1-9]\d*$/.test(id ?? "")) problems.push(`id "${id}" is not a number`);
  if (!/^POC-[A-Z0-9]+(-[A-Z0-9]+)*$/.test(sku ?? "")) problems.push(`SKU "${sku}" is not like POC-ABC-2010`);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) problems.push(`slug "${slug}" is not like portable-flower-shop`);
  return problems;
};

export const tagsFor = ({ id, sku, slug }) => [`reserve/id-${id}`, `reserve/sku-${sku}`, `reserve/slug-${slug}`];

/**
 * Ids, SKUs and slugs that two different branches both ADD. `branches` is [{ name, products }] and `main`
 * the products already on main, which every branch carries.
 */
export function clashes(main, branches) {
  const onMain = new Set(main.map((p) => p.id));
  const holders = new Map();
  for (const { name, products } of branches) {
    for (const p of products.filter((x) => !onMain.has(x.id))) {
      for (const [what, value] of [["id", p.id], ["SKU", p.sku], ["slug", p.slug]]) {
        if (!value) continue;
        const key = `${what} ${value}`;
        const rows = holders.get(key) ?? [];
        rows.push({ name, identity: `${p.id} ${p.sku}` });
        holders.set(key, rows);
      }
    }
  }
  const out = [];
  for (const [key, rows] of holders) {
    // One product on a branch stacked on another branch is the same product, not a clash.
    if (new Set(rows.map((r) => r.identity)).size > 1) out.push(`${key}: ${rows.map((r) => `${r.name} (${r.identity})`).join(", ")}`);
  }
  for (const { name, products } of branches) {
    for (const p of products.filter((x) => !onMain.has(x.id))) {
      const taken = main.find((m) => m.sku === p.sku || (p.slug && m.slug === p.slug));
      if (taken) out.push(`${name}: product ${p.id} reuses the SKU or slug of product ${taken.id} on main`);
    }
  }
  return out;
}

const productsAt = (ref) => {
  try { return parseProducts(git(["show", `${ref}:${PRODUCTS}`])); } catch { return []; }
};

function readBranches() {
  git(["fetch", "--quiet", REMOTE, `+refs/heads/main:refs/remotes/${REMOTE}/main`, `+refs/heads/content/*:refs/remotes/${REMOTE}/content/*`]);
  const main = `${REMOTE}/main`;
  const names = git(["for-each-ref", "--no-merged", main, "--format=%(refname:short)", `refs/remotes/${REMOTE}/content/`]).split("\n").filter(Boolean);
  // An old branch behind main carries only ids main has; it holds no reservation.
  return { main: productsAt(main), branches: names.map((name) => ({ name, products: productsAt(name) })) };
}

function reservations() {
  return git(["ls-remote", "--tags", "--refs", REMOTE, "reserve/*"]).split("\n").filter(Boolean).map((l) => l.split("refs/tags/")[1]);
}

/**
 * A tag object no other reservation can equal. It must be unique: git calls pushing an existing tag with
 * the SAME object "up to date" and reports success, which would hand one SKU to two people. A different
 * object is always refused.
 */
function reservationObject({ id, sku, slug }, commit) {
  const when = `${Math.floor(Date.now() / 1000)} +0000`;
  const text = `object ${commit}\ntype commit\ntag product-reservation\ntagger product-reservation <reservation@users.noreply.github.com> ${when}\n\nid ${id}, ${sku}, /products/${slug}\n${randomUUID()}\n`;
  return git(["mktag"], { input: text }).trim();
}

const usedIds = ({ main, branches }, tags) =>
  new Set([...main, ...branches.flatMap((b) => b.products)].map((p) => p.id).concat(tags.filter((t) => t.startsWith("reserve/id-")).map((t) => t.slice("reserve/id-".length))));

export function lowestFree(used, from = FIRST_ID) {
  let id = from;
  while (used.has(String(id))) id++;
  return id;
}

function run(argv) {
  const [command, id, sku, slug] = argv;
  if (command === "list") {
    for (const t of reservations()) console.log(t);
    return 0;
  }
  if (command === "next") {
    console.log(lowestFree(usedIds(readBranches(), reservations())));
    return 0;
  }
  if (command === "check") {
    const { main, branches } = readBranches();
    const found = clashes(main, branches);
    for (const f of found) console.error(`CLASH  ${f}`);
    console.log(found.length === 0 ? `OK: ${main.length} products on main, ${branches.length} open content branches, no clash` : `${found.length} clash(es)`);
    return found.length === 0 ? 0 : 1;
  }
  if (command === "add" || command === "release") {
    const wanted = { id, sku, slug };
    const problems = validate(wanted);
    if (problems.length > 0) { console.error(problems.join("\n")); return 2; }
    const tags = tagsFor(wanted);
    if (command === "release") {
      if (!argv.includes("--yes")) { console.error(`This deletes ${tags.join(", ")} on ${REMOTE}. Add --yes to confirm.`); return 2; }
      const missing = tags.filter((t) => !reservations().includes(t));
      if (missing.length > 0) { console.error(`not reserved: ${missing.join(", ")}; nothing released`); return 1; }
      git(["push", "--atomic", REMOTE, ...tags.map((t) => `:refs/tags/${t}`)]);
      console.log(`released ${tags.join(", ")}`);
      return 0;
    }
    const all = readBranches();
    const taken = [...all.main.map((p) => ({ ...p, where: "main" })), ...all.branches.flatMap((b) => b.products.map((p) => ({ ...p, where: b.name })))]
      .find((p) => p.id === id || p.sku === sku || (p.slug && p.slug === slug));
    if (taken) { console.error(`already used by product ${taken.id} ${taken.sku} on ${taken.where}; nothing reserved`); return 1; }
    const object = reservationObject(wanted, git(["rev-parse", `${REMOTE}/main`]).trim());
    try {
      git(["push", "--atomic", REMOTE, ...tags.map((t) => `${object}:refs/tags/${t}`)]);
    } catch (e) {
      const held = reservations().filter((t) => tags.includes(t));
      console.error(held.length > 0 ? `already reserved: ${held.join(", ")}; nothing reserved` : `the push failed; nothing reserved\n${e.stderr ?? e}`);
      return 1;
    }
    console.log(`reserved id ${id}, ${sku}, /products/${slug}`);
    return 0;
  }
  console.error("usage: reserve-product.mjs next | list | check | add <id> <SKU> <slug> | release <id> <SKU> <slug> --yes");
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = run(process.argv.slice(2));
