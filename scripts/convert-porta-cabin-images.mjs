// One-off: convert the four owner-supplied images for /products/porta-cabin (id 9, POC-PC-PORTA)
// to optimized WebP under public/images/products/. Re-runnable; skips any missing source.
//
// The sources ("cabin (1).webp" … "cabin (4).webp") came in the owner's "40'x12' porta cabin"
// folder on 2026-12-09. Copy them to image-backups/ (gitignored, the existing home for originals);
// only the renamed WebP files ship.
//
// FULL FRAMES, NO CROP: each image is square (2048 × 2048) and is only scaled down (never up). The
// gallery shows them with object-fit: contain (productGalleryFit), so nothing is cut off or
// stretched. New file names, because the image optimizer caches by URL for a year
// (images.minimumCacheTTL), so re-using a name would keep serving an old variant.
//
// NONE IS CONFIRMED AS THE 40 FT × 12 FT UNIT SOLD ON THE PAGE: the owner says the cabin shown is
// smaller, and the files carry no camera or generator metadata, so under the badge rule (owner,
// 2026-12-08) all four are "Reference image": "-reference" file names, per-image alt text and an
// on-image badge (productImageCaptions.ts), and a gallery note.
import sharp from "sharp";
import { mkdirSync, existsSync, statSync, copyFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SRC_DIR = "image-backups/public/images/products/porta-cabin-originals";
const OUT_DIR = "public/images/products";
mkdirSync(OUT_DIR, { recursive: true });

// Gallery order: the three-quarter exterior first (it is also the card, JSON-LD and OG image),
// then the long side, the interior and the roof.
const MAP = [
  ["cabin (1).webp", "porta-cabin-reference-exterior-angled.webp"],
  ["cabin (2).webp", "porta-cabin-reference-exterior-side.webp"],
  ["cabin (3).webp", "porta-cabin-reference-interior-office.webp"],
  ["cabin (4).webp", "porta-cabin-reference-roof-aerial.webp"],
];

for (const [src, dst] of MAP) {
  const from = join(SRC_DIR, src);
  if (!existsSync(from)) { console.warn("MISSING:", src); continue; }
  const to = join(OUT_DIR, dst);
  const { width: w0, height: h0 } = await sharp(from).metadata();
  const encoded = await sharp(from)
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  // A source that is already a small WebP at or under 1600 px can come out larger after a
  // re-encode; ship the original bytes then (same pixels, no second generation loss).
  if (w0 <= 1600 && encoded.info.size >= statSync(from).size) {
    copyFileSync(from, to);
    console.log("copied", dst, `${w0}×${h0}`, `${Math.round(statSync(to).size / 1024)} KB (original kept)`);
  } else {
    writeFileSync(to, encoded.data);
    console.log("wrote ", dst, `${encoded.info.width}×${encoded.info.height}`, `${Math.round(encoded.info.size / 1024)} KB (from ${w0}×${h0})`);
  }
}
