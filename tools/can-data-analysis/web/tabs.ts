// The page's tabs: Setup (files, databases, project), Overview, Trace, Plots, Diagnostics, Convert and Calculated. Pure logic for
// main.ts: which tab an arrow key moves to, which panels a choice shows (with "Trace beside plot"), the split's width,
// and the status line of the Setup tab. No DOM here, so it can be tested.

/** Moves from tab k by a key: arrows wrap, Home and End go to the ends; tabs that are not enabled are skipped. -1: not a tab key, or no enabled tab. */
export function stepTab(k: number, key: string, enabled: readonly boolean[]): number {
  const n = enabled.length;
  if (!n || !enabled.some(Boolean)) return -1;
  const first = enabled.indexOf(true), last = enabled.lastIndexOf(true);
  if (key === "Home") return first;
  if (key === "End") return last;
  const d = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
  if (!d) return -1;
  for (let i = 1; i <= n; i++) {
    const j = (((k + d * i) % n) + n) % n;
    if (enabled[j]) return j;
  }
  return -1;
}

/**
 * The panels shown for the chosen tab: that tab's own, and with "Trace beside plot" on (and room for it) both Trace
 * and Plots when either is chosen. `pair` gives the two tabs' indices.
 */
export function shownTabs(active: number, beside: boolean, pair: readonly [number, number]): number[] {
  if (beside && pair.includes(active)) return [...pair];
  return [active];
}

/** The split's left share (Trace) from a pointer at x over a box from `left` with `width`, kept between min and max. */
export function splitShare(x: number, left: number, width: number, min = 0.3, max = 0.7): number {
  if (!(width > 0)) return 0.5;
  return clampShare((x - left) / width, min, max);
}

/** A share kept between min and max (0.5 when it is not a number). */
export function clampShare(v: number, min = 0.3, max = 0.7): number {
  if (!Number.isFinite(v)) return 0.5;
  return Math.min(max, Math.max(min, v));
}

/** What the Setup tab's status line counts. */
export interface SetupFacts {
  files: number;
  frames: number;
  /** Files still being read. */
  filesReading: number;
  /** Files not read to the end, or whose format is not known. */
  filesStopped: number;
  databases: number;
  dbsReading: number;
  /** Databases that could not be read. */
  dbsFailed: number;
  /** DBC files read with lines not used. */
  dbsUnread: number;
  /** Clashes between databases still to choose. */
  clashes: number;
}

const nf = (n: number) => n.toLocaleString("en-GB");
const plural = (n: number, one: string, many = `${one}s`) => `${nf(n)} ${n === 1 ? one : many}`;

/**
 * The status line ("2 files, 377 frames · 1 database · 1 clash to choose") and the words of what needs attention
 * ("" when nothing does), for the tab bar and the Setup tab's warning mark.
 */
export function setupStatus(f: SetupFacts): { text: string; warn: string } {
  const filesPart = f.files
    ? [plural(f.files, "file"), plural(f.frames, "frame"), f.filesReading ? `${nf(f.filesReading)} being read` : ""].filter(Boolean).join(", ")
    : "no log file";
  const dbPart = f.databases
    ? [plural(f.databases, "database"), f.dbsReading ? `${nf(f.dbsReading)} being read` : ""].filter(Boolean).join(", ")
    : "no database";
  const warns = [
    f.filesStopped ? `${plural(f.filesStopped, "file")} not read to the end or needing a format` : "",
    f.dbsFailed ? `${plural(f.dbsFailed, "database")} could not be read` : "",
    f.dbsUnread ? `${plural(f.dbsUnread, "database")} with lines not used` : "",
    f.clashes ? `${plural(f.clashes, "clash", "clashes")} to choose` : "",
  ].filter(Boolean);
  return { text: [filesPart, dbPart, ...warns].join(" · "), warn: warns.join("; ") };
}
