import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { after, before, describe, it } from "node:test";
import { clashes, lowestFree, parseProducts, validate } from "../reserve-product.mjs";

const TOOL = resolve("scripts/reserve-product.mjs");
const file = (...products) =>
  `export const products: Product[] = [\n${products.map(([id, sku, slug]) => `  {\n    id: "${id}",\n    sku: "${sku}",\n    slug: "${slug}",\n  },\n`).join("")}];\n`;

describe("reservation rules", () => {
  it("reads id, SKU and slug, and only from the products list", () => {
    const text = `export const categories = [\n  {\n    id: "x",\n  },\n];\n${file(["88", "POC-A-1", "a"], ["89", "POC-B-1", "b"])}`;
    assert.deepEqual(parseProducts(text), [{ id: "88", sku: "POC-A-1", slug: "a" }, { id: "89", sku: "POC-B-1", slug: "b" }]);
  });

  it("refuses malformed values", () => {
    assert.equal(validate({ id: "88", sku: "POC-ABC-2010", slug: "portable-flower-shop" }).length, 0);
    assert.equal(validate({ id: "8x", sku: "poc-abc", slug: "Portable Shop" }).length, 3);
  });

  it("finds the same id, SKU or slug on two branches, but not one product on two stacked branches", () => {
    const main = [{ id: "1", sku: "POC-M", slug: "m" }];
    const a = { name: "a", products: [...main, { id: "88", sku: "POC-A", slug: "a" }] };
    assert.equal(clashes(main, [a, { ...a, name: "stacked" }]).length, 0);
    assert.match(clashes(main, [a, { name: "b", products: [{ id: "88", sku: "POC-B", slug: "b" }] }]).join(), /^id 88/);
    assert.match(clashes(main, [a, { name: "b", products: [{ id: "89", sku: "POC-A", slug: "b" }] }]).join(), /^SKU POC-A/);
    assert.match(clashes(main, [{ name: "b", products: [{ id: "89", sku: "POC-M", slug: "b" }] }]).join(), /reuses the SKU/);
  });

  it("gives the lowest free id", () => assert.equal(lowestFree(new Set(["88", "89", "91"])), 90));
});

describe("against a real git remote", () => {
  let dir, one, two;
  const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"] });
  const tool = (cwd, ...args) =>
    new Promise((done) => {
      const child = spawn(process.execPath, [TOOL, ...args], { cwd });
      let text = "";
      child.stdout.on("data", (d) => (text += d));
      child.stderr.on("data", (d) => (text += d));
      child.on("close", (code) => done({ code, text: text.trim() }));
    });

  before(() => {
    dir = mkdtempSync(join(tmpdir(), "reserve-"));
    git(dir, "init", "-q", "--bare", "-b", "main", "origin.git");
    git(dir, "clone", "-q", "origin.git", "one");
    one = join(dir, "one");
    two = join(dir, "two");
    git(one, "config", "user.name", "Test");
    git(one, "config", "user.email", "test@example.invalid");
    git(one, "checkout", "-q", "-B", "main");
    mkdirSync(join(one, "src/data"), { recursive: true });
    const commit = (...products) => {
      writeFileSync(join(one, "src/data/products.ts"), file(...products));
      git(one, "add", "-A");
      git(one, "commit", "-q", "-m", "products");
    };
    commit(["87", "POC-OLD-1", "old"]);
    git(one, "push", "-q", "origin", "main");
    git(one, "checkout", "-q", "-b", "content/first");
    commit(["87", "POC-OLD-1", "old"], ["88", "POC-FIRST-1", "first"]);
    git(one, "push", "-q", "origin", "content/first");
    git(dir, "clone", "-q", "origin.git", "two");
  });
  after(() => rmSync(dir, { recursive: true, force: true }));

  it("skips an id an open branch uses, and refuses to reserve it", async () => {
    assert.deepEqual(await tool(two, "next"), { code: 0, text: "89" });
    assert.equal((await tool(two, "add", "88", "POC-NEW-1", "new")).code, 1);
    assert.equal((await tool(two, "add", "90", "POC-OLD-1", "new")).code, 1);
  });

  it("two clones asking for the same id at the same moment: exactly one gets it, whole", async () => {
    const results = await Promise.all([tool(one, "add", "89", "POC-ONE-1", "one"), tool(two, "add", "89", "POC-TWO-1", "two")]);
    assert.deepEqual(results.map((r) => r.code).sort(), [0, 1], JSON.stringify(results));
    const tags = (await tool(one, "list")).text.split("\n");
    assert.equal(tags.length, 3, tags.join());
  });

  it("refuses the same SKU or slug under another id, and leaves nothing half-reserved", async () => {
    const sku = (await tool(one, "list")).text.match(/reserve\/sku-(\S+)/)[1];
    assert.equal((await tool(two, "add", "95", sku, "another")).code, 1);
    assert.equal((await tool(one, "list")).text.split("\n").length, 3);
    assert.deepEqual(await tool(two, "next"), { code: 0, text: "90" });
  });

  it("check passes, then fails once a second branch uses the same id", async () => {
    assert.equal((await tool(two, "check")).code, 0);
    git(one, "checkout", "-q", "-b", "content/second", "origin/main");
    writeFileSync(join(one, "src/data/products.ts"), file(["87", "POC-OLD-1", "old"], ["88", "POC-SECOND-1", "second"]));
    git(one, "commit", "-qam", "clash");
    git(one, "push", "-q", "origin", "content/second");
    const result = await tool(two, "check");
    assert.equal(result.code, 1);
    assert.match(result.text, /id 88/);
  });

  it("releases only with --yes", async () => {
    const [id, sku, slug] = (await tool(one, "list")).text.split("\n").map((t) => t.replace(/^reserve\/(id|sku|slug)-/, ""));
    assert.equal((await tool(one, "release", id, sku, slug)).code, 2);
    assert.equal((await tool(one, "release", id, sku, slug, "--yes")).code, 0);
    assert.equal((await tool(one, "list")).text, "");
  });
});
