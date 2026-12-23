// Statistics of a signal between the plot's cursors A and B, from its real samples only. Pure.
//
// Two different means, because the mean of a stepped signal is ambiguous:
//  - The sample mean is the plain average of the real (not NA) samples whose times lie from A to B, both ends
//    included. A signal sent more often in one stretch weighs that stretch more.
//  - The time-weighted mean is the area under the step line from A to B, divided by the time from A to B. It uses
//    the plots' hold rule: a sample's value holds from its time until the next sample (even when that one is NA);
//    the last sample of all holds nowhere. So the value held into A from the last sample before it counts too.
//    It is NA when the step line does not cover the whole range: before the first sample, after the last, where
//    an NA sample is held, or when A and B are at the same time. Nothing is filled in.
// Minimum and maximum are of the real samples from A to B; NA when there are none.

import type { Series } from "./series.ts";
import { lowerBound, upperBound } from "./plot-decimate.ts";

export type TwGap = "same-time" | "before-first" | "after-last" | "na-held";

export interface RangeStats {
  /** Earlier and later of the two cursor times (ns). */
  lo: number;
  hi: number;
  /** Samples with a time from lo to hi, both included: real ones and NA ones. */
  count: number;
  /** Of those, the NA samples (the frame was there, its value is not known). */
  na: number;
  /** Lowest and highest real value from lo to hi; NaN (show NA) when there is none. */
  min: number;
  max: number;
  /** Plain average of the real values from lo to hi; NaN when there is none. */
  mean: number;
  /** Time-weighted mean of the step line over [lo, hi]; NaN when the line does not cover all of it (see twGap). */
  twMean: number;
  /** Why twMean is NA; absent when it has a value. */
  twGap?: TwGap;
}

/** The statistics of s between the two cursor times (in either order). */
export function rangeStats(s: Series, ta: number, tb: number): RangeStats {
  const lo = Math.min(ta, tb), hi = Math.max(ta, tb);
  const { t, v } = s, n = t.length;
  const i0 = lowerBound(t, lo), i1 = upperBound(t, hi);
  let na = 0, real = 0, sum = 0, min = Infinity, max = -Infinity;
  for (let i = i0; i < i1; i++) {
    const x = v[i];
    if (x !== x) { na++; continue; }
    real++; sum += x;
    if (x < min) min = x;
    if (x > max) max = x;
  }
  const out: RangeStats = {
    lo, hi, count: i1 - i0, na,
    min: real ? min : NaN, max: real ? max : NaN, mean: real ? sum / real : NaN, twMean: NaN,
  };
  const tw = timeWeighted(t, v, n, lo, hi);
  if (typeof tw === "string") out.twGap = tw; else out.twMean = tw;
  return out;
}

function timeWeighted(t: Float64Array, v: Float64Array, n: number, lo: number, hi: number): number | TwGap {
  if (!(hi > lo)) return "same-time";
  // The sample whose value the step line shows at lo, and the last one at or before hi.
  const first = upperBound(t, lo) - 1, last = upperBound(t, hi) - 1;
  if (first < 0) return "before-first";
  // The last sample holds nowhere, so hi is covered only by a later sample (or by a sample exactly at hi).
  if (last === n - 1 && t[last] < hi) return "after-last";
  let area = 0;
  for (let k = first; k <= last; k++) {
    const a = Math.max(t[k], lo);
    const b = k < last ? t[k + 1] : hi;
    const len = Math.min(b, hi) - a;
    if (!(len > 0)) continue;
    const x = v[k];
    if (x !== x) return "na-held";
    area += x * len;
  }
  return area / (hi - lo);
}

/** Words for why a time-weighted mean is NA. */
export const TW_GAP_TEXT: Record<TwGap, string> = {
  "same-time": "A and B are at the same time",
  "before-first": "the range starts before the first sample",
  "after-last": "the range goes past the last sample",
  "na-held": "an NA sample is held in the range",
};
