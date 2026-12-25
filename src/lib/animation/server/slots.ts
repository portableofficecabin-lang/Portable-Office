/**
 * PER-PROCESS CONCURRENCY SLOTS — SERVER ONLY.
 *
 * Three studio actions are heavy on the server itself, not only at a provider: image analysis
 * holds every reference image in memory, a render submission loads each scene's frames, and an
 * export runs ffmpeg. The usage counters (./guard.ts) limit how OFTEN they run; these slots limit
 * how many run AT ONCE in this process, so a burst cannot exhaust its memory or CPU while the
 * shop's own pages share the same process. A request that finds no free slot is told to retry.
 *
 * In-process on purpose: the slots protect this process's own memory and CPU, which is exactly
 * what an in-process counter measures. This module imports nothing.
 */

export const SLOTS = {
  analyze: 2,
  render: 1,
  assemble: 1,
  duplicate: 2,
} as const;

export type SlotName = keyof typeof SLOTS;

const busy = new Map<SlotName, number>();

/** Take a slot, or get null when all are in use. Call the returned function once to give it back. */
export function tryAcquireSlot(name: SlotName, max: number = SLOTS[name]): (() => void) | null {
  const inUse = busy.get(name) ?? 0;
  if (inUse >= max) return null;
  busy.set(name, inUse + 1);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    busy.set(name, Math.max(0, (busy.get(name) ?? 1) - 1));
  };
}

/** For tests: how many of a slot are in use. */
export function slotsInUse(name: SlotName): number {
  return busy.get(name) ?? 0;
}
