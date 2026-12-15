import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { DISPATCH_WORKING_DAYS } from "@/data/shippingZones";

/**
 * ONE DISPATCH WINDOW IN THE COPY (owner, 2026-12-15, #107 Q6: "Dispatched within 7–10 working
 * days", Monday to Saturday; was 7–15). Most pages print DISPATCH_WORKING_DAYS, but about ninety
 * lines typed the window by hand, so a change to the constant left them behind. This test reads
 * every source file and public/llms.txt and fails on any hand-typed "7–N working day(s)" or
 * "7 to N working days" whose N is not DISPATCH_WORKING_DAYS.max. Comments are skipped: some
 * quote the old wording on purpose.
 */
const ROOT = process.cwd();
const SKIP_DIRS = new Set(["node_modules", ".next", ".git"]);

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) sourceFiles(path, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\.ts$/.test(name)) out.push(path);
  }
  return out;
}

const WINDOW = /\b7\s?(?:–|-|—|to)\s?(\d+)\s?(?:working|Working)[\s-]?(?:days?|Days?)\b/g;
const COMMENT = /^\s*(\/\/|\*|\/\*|\{\/\*)/;

describe("hand-typed dispatch windows match DISPATCH_WORKING_DAYS", () => {
  it("every 7–N working-day window in the copy uses the published maximum", () => {
    const files = [...sourceFiles(join(ROOT, "src")), ...sourceFiles(join(ROOT, "app")), join(ROOT, "public", "llms.txt")];
    const wrong: string[] = [];
    for (const file of files) {
      readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
        if (COMMENT.test(line)) return;
        for (const m of line.matchAll(WINDOW)) {
          if (Number(m[1]) !== DISPATCH_WORKING_DAYS.max) wrong.push(`${relative(ROOT, file)}:${i + 1}: ${m[0]}`);
        }
      });
    }
    expect(wrong).toEqual([]);
  });

  it("the window is the owner's 7–10 working days", () => {
    expect(DISPATCH_WORKING_DAYS).toEqual({ min: 7, max: 10 });
  });
});
