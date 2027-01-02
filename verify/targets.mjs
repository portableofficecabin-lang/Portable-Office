// Prints the build matrix for the workflow: main first, then every page in pages.json.
import fs from "node:fs";
const p = JSON.parse(fs.readFileSync(new URL("./pages.json", import.meta.url), "utf8")), sha = /^[0-9a-f]{40}$/;
const t = [{ id: "main", sha: p.main }, ...Object.entries(p.pages).map(([id, e]) => ({ id, sha: e.sha }))];
if (!t.every((x) => sha.test(x.sha) && /^(main|\d+)$/.test(x.id))) throw new Error("pages.json needs full commit ids");
console.log(`targets=${JSON.stringify(t)}`);
