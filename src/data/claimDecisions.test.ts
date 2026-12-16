import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { products } from "@/data/products";

/**
 * OWNER CLAIM DECISIONS STAY DECIDED (issue #107). The owner ruled these claims out of the copy
 * (record: docs/claims/issue-107-owner-decisions-2026-12-15.md). They had been typed by hand in many
 * places, which is how they spread in the first place, so one stray line could bring a claim back.
 * This test reads the COPY of every source file under src/ and app/ (string literals, template
 * text and JSX text, via the TypeScript parser; comments are not copy and are ignored) plus
 * public/llms.txt, and fails on any claim below. The dispatch window has its own test
 * (dispatchWindowCopy.test.ts).
 *
 * To change a decision, change it here in the same PR, with the owner's approval of that PR.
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

interface CopyLine {
  where: string;
  text: string;
}

/** Every piece of copy in a TS/TSX file: string literals, template text and JSX text. */
function copyIn(file: string): CopyLine[] {
  const src = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: CopyLine[] = [];
  const visit = (node: ts.Node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
      out.push({ where: `${relative(ROOT, file)}:${line}`, text: node.text });
    }
    node.forEachChild(visit);
  };
  visit(sf);
  return out;
}

function allCopy(): CopyLine[] {
  const files = [...sourceFiles(join(ROOT, "src")), ...sourceFiles(join(ROOT, "app"))];
  const llms = join(ROOT, "public", "llms.txt");
  return [
    ...files.flatMap(copyIn),
    ...readFileSync(llms, "utf8").split(/\r?\n/).map((text, i) => ({ where: `public/llms.txt:${i + 1}`, text })),
  ];
}

const RULED_OUT: { decision: string; pattern: RegExp; allow?: RegExp }[] = [
  {
    decision: "warranty is by material (5–25 years, /warranty): no 10-year warranty",
    pattern: /\b10[- ]?years?[- ](?:structural )?warrant/i,
  },
  { decision: "Q10: ISO is not a steel grade", pattern: /\bISO[- ]grade/i },
  {
    decision: "Q10: no ISO certification claim without a record",
    pattern: /\bISO[- ]certifi/i,
    // Buying advice in a blog post about what to look for in any manufacturer, not a claim about us.
    allow: /ISO-certified processes add confidence/,
  },
  {
    decision: "Q8: established December 2023, so no decade, years-of-expertise or hundreds-of-customers claims",
    pattern: /over a decade|more than a decade|hundreds of (?:businesses|clients|customers|projects)|years of expertise/i,
  },
  {
    decision: "Q8: no years-of-experience or project-count claims",
    pattern: /\b\d+\+ ?years?(?:'|’)?(?: of)? experience|\b\d{3,}\+ projects/i,
  },
  {
    decision: "Q4: no 'from ₹1.5 lakh' starting price",
    pattern: /(?:from|starts? (?:at|from)) ₹ ?1\.5 ?(?:lakh|L\b)/i,
  },
  {
    decision: "Q12: no percentage savings against RCC",
    pattern: /\d\s?%[^.]{0,60}\bRCC\b|\bRCC\b[^.]{0,60}\d\s?%/i,
  },
  { decision: "promotions: no 'local teams in <location>' (there is no local office)", pattern: /local teams in/i },
];

describe("claims the owner ruled out stay out of the copy (#107)", () => {
  const copy = allCopy();

  it("reads the copy of the whole site", () => {
    expect(copy.length).toBeGreaterThan(10_000);
  });

  for (const rule of RULED_OUT) {
    it(rule.decision, () => {
      const found = copy
        .filter((c) => rule.pattern.test(c.text) && !(rule.allow && rule.allow.test(c.text)))
        .map((c) => `${c.where}: ${c.text.trim().slice(0, 160)}`);
      expect(found).toEqual([]);
    });
  }
});

describe("#107 Q7 specifications (owner answers, 16 Dec 2026)", () => {
  const copyText = (file: string) => copyIn(join(ROOT, file)).map((c) => c.text).join(" | ");

  it("Prefabricated Portable Cabin (id 13): the record states the page's build, which is what ₹3,24,500 buys", () => {
    const p = products.find((x) => x.id === "13");
    expect(p?.sku).toBe("POC-PC-PREFAB");
    const record = [...(p?.specifications ?? []).map((s) => `${s.label}: ${s.value}`), ...(p?.features ?? [])].join(" | ");
    expect(record).not.toMatch(/hot-dip|PUF insulated sandwich|marine plywood|40 ?dB|vapou?r barrier/i);
    expect(record).toContain("C-channel 75 × 40 mm or RHS 50 × 50 × 3 mm");
    expect(record).toContain("30–50 mm glass wool or rock wool");
    expect(record).toContain("18 mm cement board with 2 mm vinyl");
  });

  it("MS Portable Cabin: 30–50 mm glass wool or rock wool in the walls and the roof", () => {
    const page = copyText("src/components/products/MSPortableCabinContent.tsx");
    expect(page).toContain("MS sheet (1.5–2 mm) + 30–50 mm glass wool or rock wool");
    expect(page).toContain("Sloping MS roof with 30–50 mm glass wool or rock wool insulation and EPDM waterproofing");
  });

  it("Labour Hutments & Staff Accommodation: PUF core figures follow SAMAN's published panel spec", () => {
    const page = copyText("src/components/products/LabourHutmentsStaffAccommodationContent.tsx");
    expect(page).not.toMatch(/32\s?[–-]\s?40 ?kg|0\.022\s?[–-]\s?0\.028/);
    expect(page).toContain("40 ± 2 kg/m³");
    expect(page).toContain("0.022–0.024 W/m·K");
  });
});
