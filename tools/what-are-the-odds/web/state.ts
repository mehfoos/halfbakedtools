// A calculator's state, and how it is written in the page address. A calculator declares its fields once (fields.ts);
// this file turns that into defaults, checks single values, and writes or reads the query string. No page code here.
import { given, parseNumber, pct1 } from "./format.ts";

/** A chance as typed: 2 with unit "%" is 2%, 200 with unit "in" is 1 in 200. Unit "" is a plain amount, not a chance. */
export interface Chance { v: number | null; unit: "%" | "in" | ""; unsure: boolean; lo: number | null; hi: number | null }

interface Common { label?: string; help?: string }
export interface TextField extends Common { type: "text"; default: string }
export interface NumberField extends Common { type: "number"; default: number | null; whole?: boolean; min?: number; max?: number; above?: number; optional?: boolean }
export interface ChoiceField extends Common { type: "choice"; default: string; options: [value: string, label: string][] }
export interface FlagField extends Common { type: "flag"; default: boolean }
/** Default and example values are text: "2%", "1 in 200", "2% (1 to 5)" when unsure, "" for empty. open: not 0 or 100%. */
export interface ChanceField extends Common { type: "chance"; default: string; unsure?: boolean; optional?: boolean; open?: boolean }
/** A plain amount that can have an "I'm not sure" range. Default "2" or "2 (1 to 3)". */
export interface AmountField extends Common { type: "amount"; default: string; unsure?: boolean; min?: number; max?: number; above?: number }
export interface GroupField extends Common { type: "group"; fields: Fields }
/** `item` is one field, or a group of them. `default` lists the starting items, each giving only what differs from the item's defaults. */
export interface ListField extends Common { type: "list"; item: Field; min: number; max: number; default: Patch[] }
export type Field = TextField | NumberField | ChoiceField | FlagField | ChanceField | AmountField | GroupField | ListField;
export type Fields = Record<string, Field>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type State = Record<string, any>;
export type Patch = string | number | boolean | null | Patch[] | { [key: string]: Patch };
export type Problems = Record<string, string>;

const plain = (v: number | null, unit: Chance["unit"]): Chance => ({ v, unit, unsure: false, lo: null, hi: null });

/** Reads "2%", "1 in 200", "2% (1 to 5)", "1 in 100 (50 to 200)", or for amounts "2 (1 to 3)". */
export function parseChance(text: string, amount = false): Chance {
  if (text === "") return plain(null, amount ? "" : "%");
  const m = /^(1 in )?([^\s%()]+)(%)?(?: \((\S+) to (\S+)\))?$/.exec(text);
  if (!m || (amount ? m[1] || m[3] : !m[1] === !m[3])) throw new Error(`Not a chance: "${text}"`);
  const [v, lo, hi] = [m[2], m[4], m[5]].map((x) => (x === undefined ? null : parseNumber(x)));
  return { v, unit: amount ? "" : m[1] ? "in" : "%", unsure: lo !== null, lo, hi };
}

/** One typed number as a fraction 0 to 1 (or as itself, for an amount). */
const fraction = (x: number, unit: Chance["unit"]) => (unit === "%" ? x / 100 : unit === "in" ? 1 / x : x);
/** The best guess as a fraction 0 to 1. NaN when empty. */
export const frac = (c: Chance): number => (c.v === null ? NaN : fraction(c.v, c.unit));
/** The "from ... to ..." range as fractions, lowest first; the best guess twice when the visitor is sure. */
export function rangeOf(c: Chance): [number, number] {
  if (!c.unsure || c.lo === null || c.hi === null) return [frac(c), frac(c)];
  const a = fraction(c.lo, c.unit), b = fraction(c.hi, c.unit);
  return a <= b ? [a, b] : [b, a];
}
/** The best guess as the visitor typed it: "2%", "1 in 200". */
export const typed = (c: Chance): string => (c.v === null ? "" : c.unit === "in" ? `1 in ${given(c.v)}` : given(c.v) + c.unit);

/** The best guess as a percentage, for sentences where "1 in 20" can't stand: "100% − 5%", "5% of the time". */
export const asPercent = (c: Chance): string => (c.unit === "in" ? pct1(frac(c), false) : typed(c));

/* ---------- Defaults and patches ---------- */

function initial(f: Field): unknown {
  switch (f.type) {
    case "chance": return parseChance(f.default);
    case "amount": return parseChance(f.default, true);
    case "group": return defaults(f.fields);
    case "list": return f.default.map((p) => patched(f.item, initial(f.item), p));
    default: return f.default;
  }
}
/** The state a calculator starts with. */
export const defaults = (fields: Fields): State => Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, initial(f)]));
/** A new item for a list ("Add another"). */
export const blankItem = (f: ListField): unknown => initial(f.item);

/** What a list's item is compared with: the starting item in that place, or a blank one past the end. */
const listItem = (f: ListField, base: unknown, i: number): unknown => (i < (base as unknown[]).length ? (base as unknown[])[i] : initial(f.item));

function patched(f: Field, base: unknown, p: Patch): unknown {
  switch (f.type) {
    case "chance": return parseChance(p as string);
    case "amount": return parseChance(String(p), true);
    case "group": {
      const out = { ...(base as State) };
      for (const [k, v] of Object.entries(p as Record<string, Patch>)) {
        if (!f.fields[k]) throw new Error(`Unknown field "${k}"`);
        out[k] = patched(f.fields[k], out[k], v);
      }
      return out;
    }
    case "list": return (p as Patch[]).map((x) => patched(f.item, initial(f.item), x));
    default: return p;
  }
}
/** The defaults with an example's values put in. A list in an example replaces the whole list. */
export const withPatch = (fields: Fields, patch: { [key: string]: Patch } = {}): State =>
  patched({ type: "group", fields }, defaults(fields), patch) as State;

/* ---------- Checking one value ---------- */

const isNumber = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

function numberProblem(f: NumberField | AmountField, x: number | null): string {
  const { min, max, above } = f, isWhole = f.type === "number" && f.whole;
  if (x === null && f.type === "number" && f.optional) return "";
  const ok = isNumber(x) && (!isWhole || Number.isSafeInteger(x)) && (min === undefined || x >= min) && (max === undefined || x <= max) && (above === undefined || x > above);
  if (ok) return "";
  const limits = above !== undefined ? ` above ${given(above)}${max !== undefined ? `, up to ${given(max)}` : ""}`
    : min !== undefined && max !== undefined ? ` from ${given(min)} to ${given(max)}` : min !== undefined ? ` of ${given(min)} or more` : max !== undefined ? ` of ${given(max)} or less` : "";
  return `Enter a ${isWhole ? "whole " : ""}number${limits}.`;
}

/** What is wrong with one value, as a message for the visitor; "" when nothing is. Groups and lists are walked by `problems`. */
export function problem(f: Field, value: unknown): string {
  switch (f.type) {
    case "number": return numberProblem(f, value as number | null);
    case "choice": return f.options.some(([v]) => v === value) ? "" : "Choose one.";
    case "chance": case "amount": {
      const c = value as Chance;
      if (c.v === null && f.type === "chance" && f.optional) return "";
      const one = (x: number | null): string => {
        if (f.type === "amount") return numberProblem(f, x);
        if (c.unit === "in") return isNumber(x) && (f.open ? x > 1 : x >= 1) ? "" : f.open ? "Enter a number above 1." : "Enter a number of 1 or more.";
        return isNumber(x) && (f.open ? x > 0 && x < 100 : x >= 0 && x <= 100) ? "" : f.open ? "Enter a number above 0 and below 100." : "Enter a number from 0 to 100.";
      };
      if (one(c.v)) return one(c.v);
      if (!c.unsure) return "";
      if (one(c.lo) || one(c.hi)) return `Both ends of the range: ${(one(c.lo) || one(c.hi)).replace("Enter", "enter")}`;
      const [lo, hi] = rangeOf(c), v = frac(c);
      return lo <= v && v <= hi ? "" : "Your best guess should sit inside the range.";
    }
    default: return "";
  }
}

/** Every problem in a state, keyed by path ("n", "clues.0.hit"). */
export function problems(fields: Fields, state: State): Problems {
  const out: Problems = {};
  const walk = (f: Field, v: unknown, path: string) => {
    if (f.type === "group") for (const [k, g] of Object.entries(f.fields)) walk(g, (v as State)[k], path ? `${path}.${k}` : k);
    else if (f.type === "list") (v as unknown[]).forEach((x, i) => walk(f.item, x, `${path}.${i}`));
    else { const e = problem(f, v); if (e) out[path] = e; }
  };
  walk({ type: "group", fields }, state, "");
  return out;
}

/** The field at a path such as "clues.0.hit". */
export function fieldAt(fields: Fields, path: string): Field {
  let f: Field = { type: "group", fields };
  for (const k of path.split(".")) {
    const next: Field | undefined = f.type === "group" ? f.fields[k] : f.type === "list" ? f.item : undefined;
    if (!next) throw new Error(`No field at "${path}"`);
    f = next;
  }
  return f;
}
export const valueAt = (state: State, path: string): unknown => path.split(".").reduce<unknown>((v, k) => (v as State)[k], state);
export function setAt(state: State, path: string, value: unknown) {
  const keys = path.split("."), last = keys.pop()!;
  (keys.length ? (valueAt(state, keys.join(".")) as State) : state)[last] = value;
}

/* ---------- Query string ---------- */
// Only what differs from the defaults is written. Items of a list are numbered from 1: clues=2, clues.2.hit=95.
// A chance is 2 (percent) or 1in200; with a range, 2~1~5. An empty optional value is written with nothing after "=".

const chanceText = (c: Chance) => {
  if (c.v === null) return "";
  return (c.unit === "in" ? "1in" : "") + (c.unsure ? [c.v, c.lo, c.hi].join("~") : String(c.v));
};
const bad = (c: Chance) => Number.isNaN(c.v) || (c.unsure && !(isNumber(c.lo) && isNumber(c.hi)));

function write(f: Field, v: unknown, base: unknown, key: string, out: [string, string][]) {
  if (f.type === "group") { for (const [k, g] of Object.entries(f.fields)) write(g, (v as State)[k], (base as State)[k], key ? `${key}.${k}` : k, out); return; }
  if (f.type === "list") {
    const items = v as unknown[];
    if (items.length !== (base as unknown[]).length) out.push([key, String(items.length)]);
    items.forEach((x, i) => write(f.item, x, listItem(f, base, i), `${key}.${i + 1}`, out));
    return;
  }
  let a: string, b: string;
  if (f.type === "chance" || f.type === "amount") {
    if (bad(v as Chance)) return;
    a = chanceText(v as Chance); b = chanceText(base as Chance);
  } else if (f.type === "flag") { a = v ? "1" : "0"; b = base ? "1" : "0"; }
  else { if (Number.isNaN(v)) return; a = v === null ? "" : String(v); b = base === null ? "" : String(base); }
  if (a !== b) out.push([key, a]);
}

/** The state as [key, value] pairs for the page address. */
export function encode(fields: Fields, state: State): [string, string][] {
  const out: [string, string][] = [];
  write({ type: "group", fields }, state, defaults(fields), "", out);
  return out;
}
const esc = (s: string) => encodeURIComponent(s).replaceAll("%20", "+").replaceAll("%2C", ",");
/** Pairs as a query string, "?" included; "" when there are none. */
export const queryText = (pairs: [string, string][]): string => (pairs.length ? `?${pairs.map(([k, v]) => `${esc(k)}=${esc(v)}`).join("&")}` : "");

const MAX_TEXT = 200;

function read(f: Field, base: unknown, key: string, get: (key: string) => string | null): unknown {
  if (f.type === "group") return Object.fromEntries(Object.entries(f.fields).map(([k, g]) => [k, read(g, (base as State)[k], key ? `${key}.${k}` : k, get)]));
  if (f.type === "list") {
    const n = parseNumber(get(key) ?? ""), len = isNumber(n) && Number.isInteger(n) && n >= f.min && n <= f.max ? n : (base as unknown[]).length;
    return Array.from({ length: len }, (_, i) => read(f.item, listItem(f, base, i), `${key}.${i + 1}`, get));
  }
  const t = get(key);
  if (t === null) return base;
  let v: unknown;
  if (f.type === "text") return t.slice(0, MAX_TEXT);
  if (f.type === "flag") return t === "1" ? true : t === "0" ? false : base;
  if (f.type === "choice") v = t;
  else if (f.type === "number") v = parseNumber(t);
  else {
    const amount = f.type === "amount", isIn = !amount && t.startsWith("1in"), parts = (isIn ? t.slice(3) : t).split("~").map(parseNumber);
    const c = plain(parts[0], amount ? "" : isIn ? "in" : "%");
    if (parts.length === 3 && f.unsure) Object.assign(c, { unsure: true, lo: parts[1], hi: parts[2] });
    else if (parts.length !== 1) return base;
    v = c;
  }
  return problem(f, v) ? base : v;
}

/**
 * The state in a page address. A value that isn't valid falls back to its default. `check` is the calculator's own
 * check between fields (such as "no more than the total"): any field it complains about falls back too, and if that
 * doesn't settle it the whole state does.
 */
export function decode(fields: Fields, query: string, check?: (s: State) => Problems): State {
  const q = new URLSearchParams(query), start = defaults(fields);
  let s = read({ type: "group", fields }, start, "", (k) => q.get(k)) as State;
  for (const path of Object.keys(check?.(s) ?? {})) {
    const keys = path.split(".").map((k) => (/^\d+$/.test(k) ? String(Number(k) + 1) : k)).join(".");
    q.delete(keys);
  }
  if (check && Object.keys(check(s)).length) s = read({ type: "group", fields }, start, "", (k) => q.get(k)) as State;
  return check && Object.keys(check(s)).length ? start : s;
}

export const same = (fields: Fields, a: State, b: State): boolean => queryText(encode(fields, a)) === queryText(encode(fields, b));
