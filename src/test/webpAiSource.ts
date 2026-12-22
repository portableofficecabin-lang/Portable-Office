import { createHash } from "node:crypto";

/**
 * TEST HELPER for product pictures whose supplied originals are AI-generated (C2PA content credentials,
 * IPTC digital source type "trainedAlgorithmicMedia") but reached the site as plain WebPs with that
 * metadata stripped. Google Merchant Center requires such images to carry the marker ("All images
 * created using generative AI must contain metadata indicating that the image was AI generated"), so
 * the served copy gets it back WITHOUT re-encoding: the owner's VP8 bitstream is kept byte for byte,
 * and only a VP8X header (XMP flag) and one XMP chunk are added.
 *
 * describeServedWebp() lets a test prove exactly that: rebuilding the simple one-chunk WebP from the
 * served file's VP8 chunk must give the SHA-256 of the file the owner dropped, and the only metadata
 * is the IPTC source type: no C2PA manifest, no tool, no date and no visible-label wording. A picture the
 * site has had to edit (for example mirrored to match the other views) is re-encoded, so its test pins the
 * edited file’s own VP8 hash instead and keeps the same marker: an edited AI picture is still AI-generated.
 */
export const AI_DIGITAL_SOURCE_TYPE =
  'Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"';

export interface ServedWebp {
  /** RIFF chunk ids in file order, e.g. ["VP8X", "VP8", "XMP"]. */
  chunkIds: string[];
  /** SHA-256 of the simple WebP rebuilt from the VP8 chunk alone: the owner's dropped file. */
  droppedSha256: string | null;
  /** VP8X flag byte (0x04 = XMP present), or null without a VP8X chunk. */
  vp8xFlags: number | null;
  /** The XMP packet as text ("" when absent). */
  xmp: string;
}

export function describeServedWebp(bytes: Buffer): ServedWebp {
  const chunkIds: string[] = [];
  let vp8: Buffer | null = null;
  let vp8xFlags: number | null = null;
  let xmp = "";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    let i = 12;
    while (i + 8 <= bytes.length) {
      const id = bytes.toString("latin1", i, i + 4);
      const size = bytes.readUInt32LE(i + 4);
      const data = bytes.subarray(i + 8, i + 8 + size);
      chunkIds.push(id.trim());
      if (id === "VP8 ") vp8 = data;
      if (id === "VP8X") vp8xFlags = data[0] ?? null;
      if (id === "XMP ") xmp = data.toString("utf8");
      i += 8 + size + (size & 1);
    }
  }
  let droppedSha256: string | null = null;
  if (vp8) {
    const pad = vp8.length & 1 ? Buffer.alloc(1) : Buffer.alloc(0);
    const head = Buffer.alloc(20);
    head.write("RIFF", 0, "latin1");
    head.writeUInt32LE(4 + 8 + vp8.length + pad.length, 4);
    head.write("WEBP", 8, "latin1");
    head.write("VP8 ", 12, "latin1");
    head.writeUInt32LE(vp8.length, 16);
    droppedSha256 = createHash("sha256").update(Buffer.concat([head, vp8, pad])).digest("hex");
  }
  return { chunkIds, droppedSha256, vp8xFlags, xmp };
}
