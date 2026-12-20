// The trace's "Go to": a row number, a time from the start in seconds, or a date and time as recorded, turned into a
// row of the view. Pure, so it is tested; the worker does the lookup in the view (lastAtOrBefore), the page parses.
//
// Rules (also on the methods page):
//  - A row number counts from 1, as the trace shows it; spaces and the thousands commas the trace shows are allowed.
//  - A time goes to the last row at or before it. A time before the first row is out of range (nothing moves).
//  - A date and time is read as the log's clock, as the trace shows it in "Date and time": "YYYY-MM-DD HH:MM:SS.ffffff"
//    (a T between date and time, a comma for the point, and " UTC" at the end are accepted), or "HH:MM:SS(.f…)" on
//    the date the log starts. When the log runs past midnight and the time alone is earlier in the day than the start,
//    it is taken on the next day. Up to 9 digits after the point (nanoseconds).

export type GotoKind = "row" | "time" | "clock";

/** A row number typed by the user (1-based) as a view row (0-based), or the reason it is not one. */
export function parseRowNumber(text: string, n: number): { row: number } | { error: string } {
  const t = text.replace(/[\s,]/g, "");
  if (!t) return { error: "Type a row number." };
  if (!/^\d+$/.test(t)) return { error: `"${text.trim()}" is not a row number: use whole numbers, such as 1234.` };
  const v = Number(t);
  if (!n) return { error: "There are no rows to go to." };
  if (v < 1 || v > n) return { error: `Row ${text.trim()} is out of range: this view has rows 1 to ${n.toLocaleString("en-GB")}.` };
  return { row: v - 1 };
}

/** Seconds typed by the user as ns, or the reason they are not a number. */
export function parseSeconds(text: string): { ns: number } | { error: string } {
  const t = text.trim();
  if (!t) return { error: "Type a time in seconds from the start, such as 12.5." };
  if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t)) return { error: `"${t}" is not a number of seconds: use a point for decimals, such as 12.5.` };
  const v = Number(t);
  if (!Number.isFinite(v)) return { error: `"${t}" is not a number of seconds.` };
  return { ns: Math.round(v * 1e9) };
}

const DATE_TIME = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T]+(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d+))?)?(?:\s*(?:UTC|Z))?$/i;
const TIME_ONLY = /^(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d+))?)?(?:\s*(?:UTC|Z))?$/i;
const DAY_MS = 86_400_000;

/**
 * A date and time typed by the user as ns on the view's time line, whose 0 ns is `zeroMs` (the log's start, a
 * wall-clock time held as if UTC, as FileInfo.start.ms). `endNs`: the time of the view's last row, so a time alone
 * can fall on the next day when the log runs past midnight.
 */
export function parseClock(text: string, zeroMs: number, endNs: number): { ns: number } | { error: string } {
  const t = text.trim();
  const example = "such as 2024-05-01 13:45:10.25, or 13:45:10.25 on the log's date";
  if (!t) return { error: `Type a date and time, ${example}.` };
  let y: number, mo: number, d: number, h: number, mi: number, s: number, frac: string;
  let timeOnly = false;
  const zeroDay = Math.floor(zeroMs / DAY_MS) * DAY_MS;
  let m = DATE_TIME.exec(t);
  if (m) {
    [y, mo, d, h, mi, s] = [m[1], m[2], m[3], m[4], m[5], m[6] ?? "0"].map(Number);
    frac = m[7] ?? "";
  } else if ((m = TIME_ONLY.exec(t))) {
    timeOnly = true;
    const z = new Date(zeroDay);
    [y, mo, d] = [z.getUTCFullYear(), z.getUTCMonth() + 1, z.getUTCDate()];
    [h, mi, s] = [m[1], m[2], m[3] ?? "0"].map(Number);
    frac = m[4] ?? "";
  } else return { error: `"${t}" is not a date and time: write it ${example}.` };
  if (frac.length > 9) return { error: "At most 9 digits after the point (nanoseconds)." };
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59 || s > 59) return { error: `"${t}" is not a valid date and time.` };
  let wholeMs = Date.UTC(y, mo - 1, d, h, mi, s);
  const check = new Date(wholeMs);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo - 1 || check.getUTCDate() !== d) return { error: `${y}-${mo}-${d} is not a date.` };
  const fracNs = frac ? Number(frac.padEnd(9, "0")) : 0;
  const zeroWhole = Math.floor(zeroMs);
  const zeroSubNs = Math.round((zeroMs - zeroWhole) * 1e6);
  const toNs = (ms: number) => (ms - zeroWhole) * 1e6 + fracNs - zeroSubNs;
  // A time alone before the start, in a log that runs past midnight, is on the next day.
  if (timeOnly && toNs(wholeMs) < 0 && zeroMs + endNs / 1e6 >= zeroDay + DAY_MS) wholeMs += DAY_MS;
  return { ns: toNs(wholeMs) };
}

/**
 * The last of n rows whose time is at or before t, or -1 when every row is later. `sorted`: rows are in time order
 * (binary search); otherwise (a file with frames out of time order) the rows are read in order and the answer is the
 * row before the first row later than t, so the position stops where the recording first passed t.
 */
export function lastAtOrBefore(n: number, timeAt: (r: number) => number, t: number, sorted = true): number {
  if (!sorted) {
    for (let r = 0; r < n; r++) if (timeAt(r) > t) return r - 1;
    return n - 1;
  }
  let lo = 0, hi = n;
  while (lo < hi) { const mid = (lo + hi) >>> 1; if (timeAt(mid) <= t) lo = mid + 1; else hi = mid; }
  return lo - 1;
}
