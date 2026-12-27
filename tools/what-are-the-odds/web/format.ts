// Numbers as text. Chances are fractions 0 to 1; nothing here works out a chance, it only writes one down.

const group = (x: number, dp = 0) => x.toLocaleString("en-GB", { maximumFractionDigits: dp });
/** A number to so many significant figures, without trailing zeros and never in 1e-7 form. */
const figures = (x: number, sf: number) => x.toLocaleString("en-GB", { maximumSignificantDigits: sf });

const TINY = 1e-12;   // below this a percentage is only bounded, not written out
const NEAR = 1e-6 * (1 - 1e-9);   // closer than this to 100% is only bounded too; 0.999999 itself is 99.9999%
const TINY_TEXT = "0.0000000001%", NEARLY_TEXT = "99.9999%";

/** The gap from 100% is written with `sf` figures, so 0.9973 is 99.73% and never rounds up to 100%. `near`: how close to 100% is only bounded. */
function percent(p: number, sf: number, middleDp: number, exact: boolean, near = NEAR): string {
  if (!Number.isFinite(p)) return "NA";
  if (p <= 0) return exact ? "0%" : `less than ${TINY_TEXT}`;
  if (p >= 1) return exact ? "100%" : `more than ${NEARLY_TEXT}`;
  if (p < TINY) return `less than ${TINY_TEXT}`;
  if (1 - p < near) return `more than ${NEARLY_TEXT}`;
  const x = 100 * p;
  if (x < 10) return `${figures(x, sf)}%`;
  if (x > 90) {
    const gap = 100 - x, dp = Math.max(0, sf - 1 - Math.floor(Math.log10(gap)));
    return `${(100 - Number(gap.toPrecision(sf))).toLocaleString("en-GB", { maximumFractionDigits: Math.min(dp, 14) })}%`;
  }
  return `${group(x, middleDp)}%`;
}

/**
 * A chance as a percentage: 2.7%, 51%, 99.73%. Pass `exact = false` when the chance is known not to be exactly 0 or 1,
 * so that a value the computer had to round to 0 or 1 is written "less than ..." or "more than ...".
 */
export const pct = (p: number, exact = true): string => percent(p, 2, 0, exact);

/** The same with one more figure, for the working. A value close to 100% is written out here, down to the same gap that a percentage near 0 is written out to, so that a line of working such as "100% − 0.00001%" ends in its real answer. */
export const pct1 = (p: number, exact = true): string => percent(p, 3, 1, exact, TINY);

/** `p` with as many figures as it takes to look different from `other` (for "just below" and "just above" a target). */
export function pctApart(p: number, other: number): string {
  for (let sf = 3; sf <= 12; sf++) {
    const a = percent(p, sf, sf - 2, true, 0);
    if (p === other || a !== percent(other, sf, sf - 2, true, 0)) return a;
  }
  return pct1(p);
}

/** The same for a chance that may be 0 or 1 (`exact`), or too close to it for the computer to tell apart. */
export const pctNear = (p: number, target: number, exact = false): string => (p <= 0 || p >= 1 ? pct1(p, exact) : pctApart(p, target));

/**
 * One end of a range of chances: as `write` has it, but with enough figures to tell it from the other end when the two
 * would read the same or are under 2 points apart. `exact`: whether a chance of 0 or 1 is really that.
 */
export function pctBeside(p: number, other: number, exact = true, write = pct): string {
  const close = pct(p) === pct(other) || Math.abs(p - other) < 0.02;
  return close && (exact || (p > 0 && p < 1)) ? pctApart(p, other) : write(p, exact);
}
/** Both ends of a range of chances, lowest first. */
export const pctEnds = (lo: number, hi: number): [string, string] => [pctBeside(lo, hi), pctBeside(hi, lo)];

/** "1 in 45,057,474" when it is a whole number, "about 1 in 37" when not. */
export function oneIn(p: number): string {
  if (!(p > 0)) return "";
  const n = 1 / p, w = Math.round(n);
  if (!Number.isFinite(n)) return "";
  if (w <= 1e9 && Math.abs(n - w) <= Math.min(0.01, 1e-9 * Math.max(1, n))) return `1 in ${group(w)}`;
  return `about 1 in ${figures(n, 2)}`;
}

/** A percentage, with "1 in so many" beside it when it is under 1% (but not when it is too small to write out). */
export const chance = (p: number, exact = true): string =>
  p >= TINY && p < 0.01 ? `${pct(p, exact)} (${oneIn(p)})` : pct(p, exact);

/** A whole number with thousands separators. */
export const whole = (n: number): string => (Number.isFinite(n) ? group(Math.round(n)) : "NA");

/** An average or other worked-out number: three figures, or a whole number from 1,000 up. */
export const num = (x: number, sf = 3): string =>
  !Number.isFinite(x) ? "NA" : Math.abs(x) >= 10 ** sf ? group(Math.round(x)) : figures(x, sf);

/** `x` rounded up at the last figure `num` shows: for a "needs at least" answer, so that the printed figure still reaches the target. */
export function roundedUp(x: number, sf = 3): number {
  if (!(x > 0) || !Number.isFinite(x)) return x;
  const step = x >= 10 ** sf ? 1 : 10 ** (Math.floor(Math.log10(x)) - sf + 1);
  return Number((Math.ceil(x / step - 1e-9) * step).toPrecision(15));
}

/** A chance that has to be at least `p`: stepped up one in its last shown place when rounding took it below `p`. */
export function atLeast(p: number, show: (p: number) => string): string {
  const text = show(p), m = /^(\d+(?:\.(\d+))?)%/.exec(text);
  if (!m) return text;
  const shown = Number(m[1]) / 100;
  return shown >= p ? text : show(shown + 10 ** -((m[2]?.length ?? 0) + 2));
}

/** The two ends of a range of worked-out numbers, with more figures when they would read the same. */
export function numEnds(lo: number, hi: number): [string, string] {
  for (let sf = 3; ; sf++) if (sf === 12 || num(lo, sf) !== num(hi, sf)) return [num(lo, sf), num(hi, sf)];
}

/** A number the visitor typed, with nothing rounded away. */
export const given = (x: number): string => (Number.isFinite(x) ? figures(x, 15) : "NA");

/** A count in a picture: "fewer than 1" for a positive count under 1. */
export const count = (x: number): string => (x > 0 && x < 1 ? "fewer than 1" : whole(x));

/** "1 time", "3 times": the word agrees with the number as shown. */
export const plural = (text: string, one: string, many: string): string => `${text} ${text === "1" ? one : many}`;

/** "a" or "an" before a number as it is read aloud: a 15% chance, an 80% chance, an 11-year stretch. */
export const article = (text: string): string => (/^(8|(11|18)(\D|$))/.test(text) ? "an" : "a");

/** A length of time before its unit, which is typed in the singular and never made plural: "a 5-year stretch". */
export const stretch = (length: number, unit: string): string => `${article(given(length))} ${given(length)}-${unit.trim() || "unit"} stretch`;

/** A worked-out length of time, already as text, with its unit: "1.15 years", "2.66 centuries". A unit typed with an "s" already is taken as plural; one that isn't a plain word is left as typed: "1.15 × night shift". */
export function lengthOf(text: string, unit: string): string {
  const u = unit.trim() || "unit";
  if (text === "1") return `1 ${u}`;
  if (!/^[a-z]{2,}$/i.test(u)) return `${text} × ${u}`;
  return `${text} ${/s$/i.test(u) ? u : /[^aeiou]y$/i.test(u) ? `${u.slice(0, -1)}ies` : /([xz]|[cs]h)$/i.test(u) ? `${u}es` : `${u}s`}`;
}

/** "1st", "2nd", "20th". */
export function ordinal(n: number): string {
  const end = n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th";
  return whole(n) + end;
}

const CURRENCY = /^[£$€¥₹]$/;
/**
 * Money or any other value: thousands separators, at most two decimals, a real minus sign. A currency sign goes before
 * the number, and then pence are always written with two figures (£2.50); any other unit goes after it (2.5 hours).
 */
export function money(x: number, unit = ""): string {
  if (!Number.isFinite(x)) return "NA";
  const u = unit.trim(), before = CURRENCY.test(u), pence = before && !Number.isInteger(Number(Math.abs(x).toFixed(2)));
  const n = Math.abs(x).toLocaleString("en-GB", { maximumFractionDigits: 2, minimumFractionDigits: pence ? 2 : 0 }), sign = x < 0 && n !== "0" ? "−" : "";
  return !u ? sign + n : before ? `${sign}${u}${n}` : `${sign}${n} ${u}`;
}

/** What a visitor typed as a number: commas only between thousands, a % sign ignored. Empty is null, nonsense is NaN. */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(/\s*%$/, "").replace(/^[−–]/, "-");
  if (t === "") return null;
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(t)) return Number(t.replaceAll(",", ""));
  return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(t) ? Number(t) : NaN;
}

/** Puts values into a sentence from content.ts: fill("Tempting to answer {hit}", { hit: "90%" }). */
export function fill(text: string, values: Record<string, string>): string {
  return text.replace(/\{([^{}]+)\}/g, (all, key: string) => {
    if (!(key in values)) throw new Error(`No value for ${all} in "${text}"`);
    return values[key];
  });
}
