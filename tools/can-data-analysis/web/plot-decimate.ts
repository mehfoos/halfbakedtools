// Fast, exact reading of long signals for plots: binary search on sample times, an optional lowest/highest
// pyramid over the values, and the per-pixel-column reduction the plots draw. Pure: typed arrays in, typed arrays
// out, so it runs on the page, in a worker and in tests alike.
//
// The reduction keeps, for each pixel column, the first, lowest, highest and last real sample (in time order).
// This is the "M4" reduction of Jugel, Jerzak, Hackenbroich and Markl, "M4: A Visualization-Oriented Time Series
// Data Aggregation", PVLDB 7(10), 2014: drawn as lines it gives the same pixels as drawing every sample, and every
// point drawn is a real sample (nothing averaged, nothing made up). NA samples (NaN) are never drawn; a line is
// broken wherever an NA lies between two drawn samples.

/** First index i in [lo, hi) with t[i] >= x (hi when there is none). t ascending. */
export function lowerBound(t: Float64Array, x: number, lo = 0, hi = t.length): number {
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (t[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** First index i in [lo, hi) with t[i] > x (hi when there is none). t ascending. */
export function upperBound(t: Float64Array, x: number, lo = 0, hi = t.length): number {
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (t[mid] <= x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// ---------------------------------------------------------------- pyramid

/** Index of the lowest / highest value is NONE when every sample of the block is NA. */
export const NONE = 0xffffffff;

export interface PyramidLevel {
  /** Samples per block (fan^(level+1)). */
  size: number;
  /** Index of the lowest finite value in each block, or NONE. */
  lo: Uint32Array;
  /** Index of the highest finite value in each block, or NONE. */
  hi: Uint32Array;
  /** Number of NA samples in each block. */
  nan: Uint32Array;
}

/** Lowest/highest/NA-count summaries over blocks of fan, fan², fan³ … samples. */
export interface Pyramid {
  n: number;
  levels: PyramidLevel[];
}

/** Builds the pyramid in one pass over v plus a small pass per level (about 3 % more memory than v for fan 32). */
export function buildPyramid(v: Float64Array, fan = 32): Pyramid {
  const n = v.length;
  const levels: PyramidLevel[] = [];
  if (n < fan * 2) return { n, levels };
  // Level 0 from the samples.
  let size = fan;
  let blocks = Math.ceil(n / size);
  let lo = new Uint32Array(blocks), hi = new Uint32Array(blocks), nan = new Uint32Array(blocks);
  for (let b = 0; b < blocks; b++) {
    const s = b * size, e = Math.min(n, s + size);
    let mn = NONE, mx = NONE, mnv = 0, mxv = 0, nn = 0;
    for (let i = s; i < e; i++) {
      const x = v[i];
      if (x !== x) { nn++; continue; }
      if (mn === NONE) { mn = mx = i; mnv = mxv = x; continue; }
      if (x < mnv) { mnv = x; mn = i; }
      if (x > mxv) { mxv = x; mx = i; }
    }
    lo[b] = mn; hi[b] = mx; nan[b] = nn;
  }
  levels.push({ size, lo, hi, nan });
  // Higher levels from the level below.
  while (blocks > 1) {
    const below = levels[levels.length - 1];
    const nb = Math.ceil(blocks / fan);
    if (nb < 2) break;
    size *= fan;
    lo = new Uint32Array(nb); hi = new Uint32Array(nb); nan = new Uint32Array(nb);
    for (let b = 0; b < nb; b++) {
      const s = b * fan, e = Math.min(blocks, s + fan);
      let mn = NONE, mx = NONE, nn = 0;
      for (let c = s; c < e; c++) {
        nn += below.nan[c];
        const cl = below.lo[c], ch = below.hi[c];
        if (cl === NONE) continue;
        if (mn === NONE || v[cl] < v[mn]) mn = cl;
        if (mx === NONE || v[ch] > v[mx]) mx = ch;
      }
      lo[b] = mn; hi[b] = mx; nan[b] = nn;
    }
    levels.push({ size, lo, hi, nan });
    blocks = nb;
  }
  return { n, levels };
}

const cache = new WeakMap<Float64Array, Pyramid>();
/** Series longer than this get a pyramid (built once, kept while the values array lives). */
export const PYRAMID_FROM = 65536;

/** The pyramid for these values, built on first use and cached; null for short series (plain scans are as fast). */
export function pyramidFor(v: Float64Array): Pyramid | null {
  if (v.length < PYRAMID_FROM) return null;
  let p = cache.get(v);
  if (!p || p.n !== v.length) { p = buildPyramid(v); cache.set(v, p); }
  return p;
}

/**
 * Uses a pyramid built elsewhere for these values (the page's worker builds it next to the decoding, then sends it
 * with the values, so the first draw does not stop the page). It must have been built from exactly these values.
 */
export function adoptPyramid(v: Float64Array, p: Pyramid): void {
  if (p.n === v.length && v.length >= PYRAMID_FROM) cache.set(v, p);
}

/** Forget the cached pyramid (only needed if a values array is changed in place). */
export function forgetPyramid(v: Float64Array): void { cache.delete(v); }

// Picks the biggest block at a level <= maxLevel that starts at i and ends at or before b; -1 = single sample.
function levelAt(p: Pyramid | null, i: number, b: number, maxLevel: number): number {
  if (!p) return -1;
  for (let L = Math.min(maxLevel, p.levels.length - 1); L >= 0; L--) {
    const s = p.levels[L].size;
    if (i % s === 0 && i + s <= b) return L;
  }
  return -1;
}
// Same, for a block that ends at j and starts at or after a.
function levelEndingAt(p: Pyramid | null, j: number, a: number, maxLevel: number): number {
  if (!p) return -1;
  for (let L = Math.min(maxLevel, p.levels.length - 1); L >= 0; L--) {
    const s = p.levels[L].size;
    if (j % s === 0 && j - s >= a) return L;
  }
  return -1;
}

/** Index of the first finite sample in [a, b), or -1. */
export function firstFinite(v: Float64Array, p: Pyramid | null, a: number, b: number, maxLevel = 99): number {
  let i = a;
  while (i < b) {
    const L = levelAt(p, i, b, maxLevel);
    if (L < 0) { if (v[i] === v[i]) return i; i++; continue; }
    const lv = p!.levels[L], blk = i / lv.size;
    if (lv.nan[blk] < lv.size) return firstFinite(v, p, i, i + lv.size, L - 1);
    i += lv.size;
  }
  return -1;
}

/** Index of the last finite sample in [a, b), or -1. */
export function lastFinite(v: Float64Array, p: Pyramid | null, a: number, b: number, maxLevel = 99): number {
  let j = b;
  while (j > a) {
    const L = levelEndingAt(p, j, a, maxLevel);
    if (L < 0) { if (v[j - 1] === v[j - 1]) return j - 1; j--; continue; }
    const lv = p!.levels[L], blk = j / lv.size - 1;
    if (lv.nan[blk] < lv.size) return lastFinite(v, p, j - lv.size, j, L - 1);
    j -= lv.size;
  }
  return -1;
}

/** Number of NA samples in [a, b). */
export function nanCount(v: Float64Array, p: Pyramid | null, a: number, b: number): number {
  let i = a, n = 0;
  while (i < b) {
    const L = levelAt(p, i, b, 99);
    if (L < 0) { if (v[i] !== v[i]) n++; i++; continue; }
    const lv = p!.levels[L];
    n += lv.nan[i / lv.size];
    i += lv.size;
  }
  return n;
}

/** True when [a, b) holds at least one NA sample (stops at the first). */
export function hasNaN(v: Float64Array, p: Pyramid | null, a: number, b: number): boolean {
  let i = a;
  while (i < b) {
    const L = levelAt(p, i, b, 99);
    if (L < 0) { if (v[i] !== v[i]) return true; i++; continue; }
    const lv = p!.levels[L];
    if (lv.nan[i / lv.size] > 0) return true;
    i += lv.size;
  }
  return false;
}

/** Indices of the lowest and highest finite sample in [a, b) (the earliest one on ties), or [-1, -1]. */
export function argMinMax(v: Float64Array, p: Pyramid | null, a: number, b: number): [number, number] {
  let mn = -1, mx = -1, i = a;
  while (i < b) {
    const L = levelAt(p, i, b, 99);
    if (L < 0) {
      const x = v[i];
      if (x === x) {
        if (mn < 0 || x < v[mn]) mn = i;
        if (mx < 0 || x > v[mx]) mx = i;
      }
      i++;
      continue;
    }
    const lv = p!.levels[L], blk = i / lv.size, l = lv.lo[blk];
    if (l !== NONE) {
      const h = lv.hi[blk];
      if (mn < 0 || v[l] < v[mn]) mn = l;
      if (mx < 0 || v[h] > v[mx]) mx = h;
    }
    i += lv.size;
  }
  return [mn, mx];
}

// One pass over [a, b) for the lowest and highest index and the NA count, walking up the pyramid from a and back
// down to b (no per-step search). Results in SC_MIN, SC_MAX (-1 when no finite sample) and SC_NAN.
let SC_MIN = -1, SC_MAX = -1, SC_NAN = 0;
function scan(v: Float64Array, p: Pyramid | null, a: number, b: number): void {
  let mn = -1, mx = -1, nn = 0, i = a;
  const levels = p ? p.levels : [];
  let L = -1, size = 1;
  // Climb: single samples, then blocks of each level, until the next level's blocks no longer fit.
  while (L + 1 < levels.length) {
    const next = levels[L + 1].size;
    const aligned = Math.ceil(i / next) * next;
    if (aligned + next > b) break;
    while (i < aligned) {
      if (L < 0) {
        const x = v[i];
        if (x !== x) nn++;
        else { if (mn < 0 || x < v[mn]) mn = i; if (mx < 0 || x > v[mx]) mx = i; }
      } else {
        const lv = levels[L], blk = i / size, l = lv.lo[blk];
        nn += lv.nan[blk];
        if (l !== NONE) { const h = lv.hi[blk]; if (mn < 0 || v[l] < v[mn]) mn = l; if (mx < 0 || v[h] > v[mx]) mx = h; }
      }
      i += size;
    }
    L++; size = next;
  }
  // Descend: as many blocks of this level as fit, then the next level down, down to single samples.
  for (;;) {
    if (L < 0) {
      for (; i < b; i++) {
        const x = v[i];
        if (x !== x) nn++;
        else { if (mn < 0 || x < v[mn]) mn = i; if (mx < 0 || x > v[mx]) mx = i; }
      }
      break;
    }
    const lv = levels[L];
    for (; i + size <= b; i += size) {
      const blk = i / size, l = lv.lo[blk];
      nn += lv.nan[blk];
      if (l !== NONE) { const h = lv.hi[blk]; if (mn < 0 || v[l] < v[mn]) mn = l; if (mx < 0 || v[h] > v[mx]) mx = h; }
    }
    L--; size = L >= 0 ? levels[L].size : 1;
  }
  SC_MIN = mn; SC_MAX = mx; SC_NAN = nn;
}

// NA present in [a, b)? Same walk as scan, NA counts only.
function nanIn(v: Float64Array, p: Pyramid | null, a: number, b: number): boolean {
  let i = a;
  const levels = p ? p.levels : [];
  let L = -1, size = 1;
  while (L + 1 < levels.length) {
    const next = levels[L + 1].size;
    const aligned = Math.ceil(i / next) * next;
    if (aligned + next > b) break;
    if (L < 0) { for (; i < aligned; i++) if (v[i] !== v[i]) return true; }
    else { const nan = levels[L].nan; for (; i < aligned; i += size) if (nan[i / size] > 0) return true; }
    L++; size = next;
  }
  for (;;) {
    if (L < 0) { for (; i < b; i++) if (v[i] !== v[i]) return true; return false; }
    const nan = levels[L].nan;
    for (; i + size <= b; i += size) if (nan[i / size] > 0) return true;
    L--; size = L >= 0 ? levels[L].size : 1;
  }
}

/** Indices of the lowest and highest finite sample in [a, b) and the number of NA samples, in one pass. */
export function scanRange(v: Float64Array, p: Pyramid | null, a: number, b: number): { min: number; max: number; nan: number } {
  scan(v, p, a, b);
  return { min: SC_MIN, max: SC_MAX, nan: SC_NAN };
}

/** Lowest and highest finite value in [a, b), or null when there is none. */
export function valueRange(v: Float64Array, p: Pyramid | null, a: number, b: number): { min: number; max: number } | null {
  scan(v, p, a, b);
  return SC_MIN < 0 ? null : { min: v[SC_MIN], max: v[SC_MAX] };
}

/** Finite samples in [a, b) above hi and below lo (NA never counted). Prunes whole blocks with the pyramid. */
export function countOutside(v: Float64Array, p: Pyramid | null, a: number, b: number, lo: number, hi: number, maxLevel = 99): { above: number; below: number } {
  let above = 0, below = 0, i = a;
  while (i < b) {
    const L = levelAt(p, i, b, maxLevel);
    if (L < 0) {
      const x = v[i];
      if (x > hi) above++;
      else if (x < lo) below++;
      i++;
      continue;
    }
    const lv = p!.levels[L], blk = i / lv.size, l = lv.lo[blk];
    if (l !== NONE) {
      const mnv = v[l], mxv = v[lv.hi[blk]], finite = lv.size - lv.nan[blk];
      if (mnv > hi) above += finite;
      else if (mxv < lo) below += finite;
      else if (mnv < lo || mxv > hi) {
        const r = countOutside(v, p, i, i + lv.size, lo, hi, L - 1);
        above += r.above; below += r.below;
      }
    }
    i += lv.size;
  }
  return { above, below };
}

// ---------------------------------------------------------------- per-column reduction

/** The samples to draw for one view: indices into the series, in time order. */
export interface Decimated {
  /** Number of points used in idx / brk. */
  count: number;
  /** Sample indices to draw, ascending. All are finite samples. */
  idx: Uint32Array;
  /** 1 when at least one NA sample lies between this point and the one before it: the line breaks there. */
  brk: Uint8Array;
  /** Samples (NA included) with t0 <= t <= t1. */
  inView: number;
  /** Index of the first sample with t >= t0 (inView samples start here). */
  first: number;
}

/**
 * Reduces the samples of [t0, t1] to at most 4 per pixel column (columns of equal time width) plus the sample just
 * before t0 and the one just after t1, so lines run on to the plot's edges. With 4 or fewer samples in a column all of
 * them are kept. `p` speeds up long series (use pyramidFor(v)). `out` may be reused between calls.
 */
export function decimate(t: Float64Array, v: Float64Array, p: Pyramid | null, t0: number, t1: number, columns: number, out?: Decimated): Decimated {
  const n = t.length;
  const cols = Math.max(1, Math.floor(columns));
  const cap = 4 * cols + 2;
  let idx = out?.idx, brk = out?.brk;
  if (!idx || idx.length < cap) { idx = new Uint32Array(cap); brk = new Uint8Array(cap); }
  const start = lowerBound(t, t0), end = upperBound(t, t1, start);
  let count = 0, last = -1, colStart = 0, colNan = 0;
  // A break is flagged when an NA lies between this point and the previous one. Only checked where one can be:
  // across columns, or inside a column that holds an NA.
  const push = (i: number) => {
    brk![count] = last >= 0 && i - last > 1 && (colNan > 0 || last < colStart) && nanIn(v, p, last + 1, i) ? 1 : 0;
    idx![count++] = i;
    last = i;
  };
  if (start > 0 && v[start - 1] === v[start - 1]) push(start - 1);
  const dt = (t1 - t0) / cols;
  let a = start;
  for (let c = 0; c < cols && a < end; c++) {
    const b = c === cols - 1 ? end : lowerBound(t, t0 + (c + 1) * dt, a, end);
    if (b <= a) continue;
    colStart = a;
    if (b - a <= 4) {
      colNan = 1;
      for (let i = a; i < b; i++) if (v[i] === v[i]) push(i);
    } else {
      scan(v, p, a, b);
      colNan = SC_NAN;
      const mn = SC_MIN, mx = SC_MAX;
      if (mn >= 0) {
        const f = colNan ? firstFinite(v, p, a, b) : a;
        const l = colNan ? lastFinite(v, p, a, b) : b - 1;
        // f <= min(mn, mx) <= max(mn, mx) <= l: emit in time order without repeats.
        const lo = mn < mx ? mn : mx, hi = mn < mx ? mx : mn;
        push(f);
        if (lo !== f) push(lo);
        if (hi !== lo) push(hi);
        if (l !== hi) push(l);
      }
    }
    a = b;
  }
  colStart = end; colNan = 1;
  if (end < n && v[end] === v[end]) push(end);
  const res = out ?? ({} as Decimated);
  res.count = count; res.idx = idx; res.brk = brk!; res.inView = end - start; res.first = start;
  return res;
}
