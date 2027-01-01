// Lining up several log files: the offset that puts a moment of one file at the same time as a moment of another, and
// offsets that place files one after another. Pure, so it is tested; ui-align.ts is the page's part.
//
// Rules (also on the methods page):
//  - A frame's place on the shared time line is its own time, plus its file's place by stated start time (only when
//    every file states one; trace.ts mergeShifts), plus its file's offset. With "Start every file at zero" (`ownZero`)
//    the stated start times are left out, as if no file gave one.
//  - Lining up on an event moves only the second file: its offset becomes the one that gives both rows the same time.
//    It is worked out in ns and kept to the ns. Clocks that run at different speeds are not corrected.
//  - One after another: files in natural order of their names ("log 2" before "log 10"); the first keeps offset 0 and
//    each next file's first time is put at the last time of the file before it. The real pause between the recordings
//    is not known, so this is only for files that give no start times.

/** A file as this module needs it. Times in ns on the file's own clock. */
export interface AlignFile {
  id: number;
  name: string;
  /** The start time the file states (ms, wall clock held as UTC), or null. */
  startMs: number | null;
  tMin: number | null;
  tMax: number | null;
  /** The offset in force, seconds. */
  offset: number;
}

export const allStart = (files: AlignFile[]) => files.length > 0 && files.every((f) => f.startMs !== null);

/** A pause this many times longer than everything recorded leaves the recordings as slivers on the shared line. */
export const FAR_RATIO = 10;
/** Shorter pauses than this (ns) never bring the offer up. */
export const FAR_MIN_NS = 60e9;

/** Seconds rounded to the ns, as far as a double holds it. */
const toSeconds = (ns: number) => Number((ns / 1e9).toFixed(9));

/** The offset (s) for `b` that puts its time `tb` at the same place as `a`'s time `ta`. `files`: every file merged. */
export function offsetToMatch(files: AlignFile[], a: AlignFile, ta: number, b: AlignFile, tb: number, ownZero = false): number {
  // Whole ms and ns are subtracted first, so that large clock values do not cost precision.
  const start = allStart(files) && !ownZero ? ((a.startMs as number) - (b.startMs as number)) * 1e6 : 0;
  return toSeconds(start + (ta - tb) + Math.round(a.offset * 1e9));
}

/** Where each file starts and ends on the shared time line, in ns; null when it has no times. */
export function places(files: AlignFile[], ownZero = false): { from: number; to: number }[] | null {
  const base = allStart(files) && !ownZero ? Math.min(...files.map((f) => f.startMs as number)) : null;
  const out = files.map((f) => {
    const s = (base === null ? 0 : ((f.startMs as number) - base) * 1e6) + Math.round(f.offset * 1e9);
    return f.tMin === null || f.tMax === null ? null : { from: f.tMin + s, to: f.tMax + s };
  });
  return out.every((x) => x !== null) ? out as { from: number; to: number }[] : null;
}

/**
 * The longest stretch of the shared time line in which no file holds anything, when the files are placed by their stated
 * start times and that stretch is over a minute and over FAR_RATIO times all the recorded stretches together; else
 * null. `endNs`: where the line ends, the largest time a visitor has to read.
 */
export function farApart(files: AlignFile[]): { gapNs: number; endNs: number } | null {
  if (files.length < 2 || !allStart(files)) return null;
  const at = places(files)?.sort((x, y) => x.from - y.from);
  if (!at) return null;
  let end = at[0].to, recorded = at[0].to - at[0].from, gap = 0;
  for (const p of at.slice(1)) {
    gap = Math.max(gap, p.from - end);
    recorded += Math.max(0, p.to - Math.max(p.from, end));
    end = Math.max(end, p.to);
  }
  return gap > FAR_MIN_NS && gap > FAR_RATIO * recorded ? { gapNs: gap, endNs: end } : null;
}

/** A length of time in the largest unit that fits, to a whole number (ns in). */
export function roughly(ns: number): string {
  const s = ns / 1e9;
  const [n, unit] = s < 120 ? [s, "second"] : s < 7200 ? [s / 60, "minute"] : s < 172_800 ? [s / 3600, "hour"] : [s / 86_400, "day"];
  const k = Math.round(n);
  return `${k.toLocaleString("en-GB")} ${unit}${k === 1 ? "" : "s"}`;
}

const natural = new Intl.Collator("en-GB", { numeric: true, sensitivity: "base" });

/** Files in natural order of their names; files with the same name keep the order they were opened in. */
export function byName(files: AlignFile[]): AlignFile[] {
  return files.map((f, i) => ({ f, i })).sort((x, y) => natural.compare(x.f.name, y.f.name) || x.i - y.i).map((x) => x.f);
}

/** Offsets (s) by file id that place the files one after another, in the order given. */
export function oneAfterAnother(files: AlignFile[]): Map<number, number> {
  const out = new Map<number, number>();
  let end: number | null = null;
  for (const f of files) {
    if (f.tMin === null || f.tMax === null) { out.set(f.id, 0); continue; }
    const off: number = end === null ? 0 : end - f.tMin;
    out.set(f.id, toSeconds(off));
    end = f.tMax + off;
  }
  return out;
}
