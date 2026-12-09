// One-off: convert the four AI-generated images supplied for /products/porta-cabin (id 9,
// POC-PC-PORTA) on 2026-12-09 to optimized WebP under public/images/products/. Re-runnable; skips
// any missing source.
//
// PROVENANCE: the supplied "cabin (1)…(4).webp" files are pixel-identical to originals from AI
// image tools, each carrying signed C2PA content credentials with the IPTC digital source type
// "trainedAlgorithmicMedia": three from Seedream (BytePlus ModelArk; dola-seedream-5-5 and
// dola-seedream-5-0-pro) and one from Ideogram V_4_0, all created 2026-12-09. Converting them to
// WebP had stripped that metadata. So under the badge rule (owner, 2026-12-08) each is a CONFIRMED
// AI-generated image: "Concept view" badge and alt text (CONCEPT_VIEW_IMAGES in
// productImageDisclosure.ts), "-concept-" file names, and the same IPTC digital source type written
// into each website copy's own XMP below. The originals and their credentials stay in
// image-backups/ (gitignored, the owner's private provenance record); only the WebP files ship.
//
// FULL FRAMES, NO CROP: each image is square and is only scaled down (never up). The gallery shows
// them with object-fit: contain (productGalleryFit), so nothing is cut off or stretched.
//
// NONE SHOWS THE 40 FT × 12 FT UNIT SOLD: the owner says the cabin shown is smaller, and no image on
// the page may stand for the product (NO_EXACT_PRODUCT_PHOTO: no JSON-LD / og:image / cart thumbnail).
import sharp from "sharp";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SRC_DIR = "image-backups/public/images/products/porta-cabin-originals/ai-originals";
const OUT_DIR = "public/images/products";
mkdirSync(OUT_DIR, { recursive: true });

// Gallery order: the three-quarter exterior first (it is also the card image), then the long
// side, the interior and the roof.
const MAP = [
  {
    src: "exterior-angled-seedream-5-5.png",
    dst: "porta-cabin-concept-exterior-angled.webp",
    tool: "Seedream 5.5 (dola-seedream-5-5), BytePlus ModelArk",
    created: "2026-12-09T13:31:41Z",
    text: "A green and beige profiled-steel porta cabin design seen from a front corner, with three grilled sliding windows under small sunshades along its side, standing on concrete blocks at a construction site.",
  },
  {
    src: "exterior-side-seedream-5-0-pro.jpg",
    dst: "porta-cabin-concept-exterior-side.webp",
    tool: "Seedream 5.0 Pro (dola-seedream-5-0-pro), BytePlus ModelArk",
    created: "2026-12-09T13:51:17Z",
    text: "The long side of a green and beige profiled-steel porta cabin design, with three grilled sliding windows under sunshades, standing on concrete blocks behind a heap of excavated earth.",
  },
  {
    src: "interior-office-seedream-5-0-pro.jpg",
    dst: "porta-cabin-concept-interior-office.webp",
    tool: "Seedream 5.0 Pro (dola-seedream-5-0-pro), BytePlus ModelArk",
    created: "2026-12-09T14:02:01Z",
    text: "A porta cabin interior design set up as an office, with plywood-finish walls and ceiling, recessed lights, grilled windows, two desks, an office chair, a two-seater sofa and a bookshelf.",
  },
  {
    src: "roof-aerial-ideogram-v4.png",
    dst: "porta-cabin-concept-roof-aerial.webp",
    tool: "Ideogram V_4_0",
    created: "2026-12-09T13:54:31Z",
    text: "A green and beige profiled-steel porta cabin design seen from above, showing its profiled roof sheets and three grilled windows, on a concrete base at a construction site.",
  },
];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const xmpFor = ({ tool, created, text }) => `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"
    xmlns:xmp="http://ns.adobe.com/xap/1.0/"
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"
    xmp:CreatorTool="${esc(tool)}"
    xmp:CreateDate="${created}">
   <dc:description>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">Concept view: AI-generated image, not a photograph. ${esc(text)}</rdf:li>
    </rdf:Alt>
   </dc:description>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="r"?>`;

for (const item of MAP) {
  const from = join(SRC_DIR, item.src);
  if (!existsSync(from)) { console.warn("MISSING:", item.src); continue; }
  const to = join(OUT_DIR, item.dst);
  const { width: w0, height: h0 } = await sharp(from).metadata();
  const encoded = await sharp(from)
    .resize({ width: 1600, withoutEnlargement: true })
    .withXmp(xmpFor(item))
    .webp({ quality: 80, effort: 6 })
    .toBuffer({ resolveWithObject: true });
  writeFileSync(to, encoded.data);
  console.log("wrote", item.dst, `${encoded.info.width}×${encoded.info.height}`, `${Math.round(encoded.info.size / 1024)} KB (from ${w0}×${h0}, ${item.tool})`);
}
