/**
 * THE CATALOGUE MODULE REGISTRY (docs/catalogue-modules.md).
 *
 * One line per product module, directly below its own `// slot N` line, where N is the product id:
 *
 *   // slot 88
 *   export { default as p088 } from "./products/p088-<slug>";
 *   // slot 89
 *
 * The export name is "p" + the id padded to three digits. Two pages with different ids insert below
 * different slot lines, separated by an unchanged line, so git merges them cleanly in either order; two
 * pages that claim the same id insert at the same place and conflict, which is the alarm for a duplicate.
 *
 * Nothing else goes in this file. Slot lines are comments; never renumber, reorder or delete them.
 * Replenish with `node scripts/catalogue-modules.mjs add 40` in a PR of its own.
 */
export {};

// ── catalogue slots: modules (docs/catalogue-modules.md) ──
// slot 88
// slot 89
// slot 90
// slot 91
// slot 92
// slot 93
// slot 94
// slot 95
// slot 96
// slot 97
// slot 98
// slot 99
// slot 100
// slot 101
// slot 102
// slot 103
// slot 104
// slot 105
// slot 106
// slot 107
// slot 108
// slot 109
// slot 110
// slot 111
// slot 112
// slot 113
// slot 114
// slot 115
// slot 116
// slot 117
// slot 118
// slot 119
// slot 120
// slot 121
// slot 122
// slot 123
// slot 124
// slot 125
// slot 126
// slot 127
// ── end of catalogue slots: modules ──
