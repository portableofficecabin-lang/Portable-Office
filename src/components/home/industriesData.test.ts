import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { industries } from "./industriesData";

/**
 * Home page "Industries we serve" (owner, 2026-12-10). The pop-up shows example images from the
 * asset library whose sources are not verified, and several are generated pictures (the security
 * cabin, the Koramangala and SIPCOT containers, the porta cabin and site office shots). So neither
 * the section copy nor any alt text may present them as real installations, delivered or installed
 * work, photographs, or pictures of a named place: alt text describes only what is visible.
 */
const CLAIM = /\breal\b|\bdeliver(?:ed|y|s)?\b|\binstall(?:ed|ation|ations)?\b|\bphoto(?:graph)?s?\b|Koramangala|SIPCOT/i;

describe("Industries section wording", () => {
  it("the intro offers the pop-up images as examples, not real installations", () => {
    const section = readFileSync(join(process.cwd(), "src/components/home/IndustriesSection.tsx"), "utf8");
    // Visible JSX text only: drop line comments and {/* … */} blocks.
    const visible = section.replace(/\/\/.*$/gm, "").replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\s+/g, " ");
    expect(visible).not.toMatch(/real installations/i);
    expect(visible).toContain("tap any industry to see example cabins for that sector.");
  });

  it("no card or pop-up alt text claims a real, delivered or installed unit, a photograph or a named place", () => {
    const alts = industries.flatMap((industry) => [industry.card.alt, ...industry.gallery.map((g) => g.alt)]);
    expect(alts).toHaveLength(36);
    for (const alt of alts) expect({ alt, claim: CLAIM.test(alt) }).toEqual({ alt, claim: false });
  });
});
