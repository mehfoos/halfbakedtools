// Making a file to a size the visitor chooses: try settings and keep the mildest whose real file fits.
// Same idea as the PDF tools' "Compress to a size" (copied, because tools never import from each other).
// `tryAt(t)` makes the file at strength t (0 mildest, 1 strongest) and returns its real size in bytes.
export type Fit<R> = { best: R | null; bestT: number | null; smallest: R; tries: number };

export async function fitToSize<R extends { size: number }>(target: number, tryAt: (t: number) => Promise<R>, maxTries = 8): Promise<Fit<R>> {
  let best: R | null = null, bestT: number | null = null, smallest: R | null = null, tries = 0;
  const run = async (t: number) => {
    const r = await tryAt(t); tries++;
    if (!smallest || r.size < smallest.size) smallest = r;
    if (r.size <= target && (bestT === null || t < bestT)) { best = r; bestT = t; }
    return r;
  };
  if ((await run(0)).size <= target) return { best, bestT, smallest: smallest!, tries };
  if ((await run(1)).size > target) return { best, bestT, smallest: smallest!, tries };
  let lo = 0, hi = 1;                       // lo: too big; hi: fits
  while (tries < maxTries && hi - lo > 0.01) {
    const t = (lo + hi) / 2;
    if ((await run(t)).size <= target) hi = t; else lo = t;
  }
  return { best, bestT, smallest: smallest!, tries };
}

/** Strength to settings. Mesh files: triangle tolerance, relative to edge length, from 0.2% (t = 0) to 20% (t = 1),
 *  evenly on a log scale. STEP files: the share of the smallest parts removed, up to 90%. */
export const meshTolerance = (t: number) => 0.002 * Math.pow(100, t);
export const partShareRemoved = (t: number) => 0.9 * t;
