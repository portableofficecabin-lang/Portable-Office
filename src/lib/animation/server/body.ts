/**
 * REQUEST BODY SIZE CAPS — SERVER ONLY.
 *
 * `request.json()`, `request.text()` and `request.formData()` all read the WHOLE body into memory
 * before anything can look at it, so a route that calls them accepts a body of any size. Every
 * studio route reads its body through readBodyCapped() instead: a declared Content-Length over the
 * cap is refused without reading, and an undeclared (chunked) body is read only until it passes
 * the cap. Either way, no more than the cap plus one chunk is ever held in memory.
 */

import { MAX_IMAGE_BYTES } from "../validation";

/** JSON bodies: the largest real one is a storyboard edit, well under this. */
export const JSON_BODY_MAX_BYTES = 512 * 1024;
/** One image upload: the image limit plus room for the multipart wrapping and the form fields. */
export const UPLOAD_BODY_MAX_BYTES = MAX_IMAGE_BYTES + 1024 * 1024;
/** Provider webhooks: a status notification, never a video. */
export const WEBHOOK_BODY_MAX_BYTES = 64 * 1024;

export type CappedBody =
  | { ok: true; bytes: Uint8Array<ArrayBuffer> }
  | { ok: false; reason: "too-large" | "unreadable" };

export async function readBodyCapped(request: Request, maxBytes: number): Promise<CappedBody> {
  const declared = request.headers.get("content-length");
  if (declared !== null && declared.trim() !== "") {
    const n = Number(declared);
    if (!Number.isFinite(n) || n < 0) return { ok: false, reason: "unreadable" };
    if (n > maxBytes) {
      await request.body?.cancel().catch(() => undefined);
      return { ok: false, reason: "too-large" };
    }
  }

  if (!request.body) return { ok: true, bytes: new Uint8Array(new ArrayBuffer(0)) };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return { ok: false, reason: "too-large" };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, reason: "unreadable" };
  }

  const bytes = new Uint8Array(new ArrayBuffer(total));
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, bytes };
}
