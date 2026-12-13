// Compression settings and the search for a file size: pure, tested in Node with a pretend encoder.

/** Ready-made settings. This tool's own choices, not from a standard. `long`: largest side in pixels (never enlarged). */
export const PRESETS = {
  light: { label: "Light", quality: 0.85, long: 4096 },
  recommended: { label: "Recommended", quality: 0.75, long: 2560 },
  strong: { label: "Strong", quality: 0.6, long: 1920 },
  extreme: { label: "Extreme", quality: 0.45, long: 1280 },
} as const;
export type PresetId = keyof typeof PRESETS;

export type Encoder = (quality: number, scale: number) => Promise<number>;
export type Found = { quality: number; scale: number; bytes: number; tries: number; met: boolean };

/**
 * The mildest setting found whose file is at most `limit` bytes. First quality alone at full size, by halving the
 * range 0.30-0.95 (at most 6 tries); if even 0.30 is too big, the picture is made smaller, at quality 0.6, by the
 * square root of (limit / size) times 0.95 each time, at most 8 times. `lossy` false: size only.
 * The best result is returned even when the limit wasn't met (`met` false), so the page can say so.
 */
export async function findForSize(encode: Encoder, limit: number, lossy: boolean): Promise<Found> {
  let tries = 0, best: Found = { quality: 1, scale: 1, bytes: Infinity, tries: 0, met: false };
  const run = async (quality: number, scale: number) => {
    tries++;
    const bytes = await encode(quality, scale), met = bytes <= limit;
    const better = met ? !best.met || quality * scale > best.quality * best.scale : !best.met && bytes < best.bytes;
    if (better) best = { quality, scale, bytes, tries, met };
    return bytes;
  };
  let last: number;
  if (lossy) {
    let lo = 0.3, hi = 0.95;
    last = await run(hi, 1);
    if (last > limit) {
      last = await run(lo, 1);
      if (last <= limit) {
        for (let i = 0; i < 4 && hi - lo > 0.02; i++) {
          const mid = Math.round((lo + hi) * 50) / 100;
          if (await run(mid, 1) <= limit) lo = mid; else hi = mid;
        }
      }
    }
  } else last = await run(1, 1);
  const q = lossy ? 0.6 : 1;
  let scale = 1;
  for (let i = 0; i < 8 && !best.met; i++) {
    scale = Math.max(0.02, scale * Math.sqrt(limit / last) * 0.95);
    last = await run(q, scale);
  }
  return { ...best, tries };
}

/** "1.2 MB", "340 kB", "900 bytes": SI units (1 kB = 1000 bytes), as file managers on phones show them. */
export function size(bytes: number): string {
  if (bytes < 1000) return `${bytes} bytes`;
  if (bytes < 1e6) return `${(bytes / 1e3).toFixed(bytes < 1e4 ? 1 : 0)} kB`;
  return `${(bytes / 1e6).toFixed(bytes < 1e7 ? 2 : 1)} MB`;
}
