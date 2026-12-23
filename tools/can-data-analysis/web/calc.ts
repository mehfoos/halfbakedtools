// Calculated signals: their definitions (name, unit, formula, trigger), how a reference in a formula finds its signal,
// the order of working them out (other calculated signals first; circles are found and reported), the working out
// itself (calc-eval.ts) and the part file that holds them on their own. Pure; the worker runs it.
//
// References. A signal is written in square brackets. A decoded signal is [Message.Signal], with the message as the
// signal list names it: its name (or long name), and on channels matched by PGN (J1939) the sender too, as in
// [EEC1 SA 0x00.EngineSpeed]; on other channels the identifier may be added, as in [Engine 0x100.Speed]. The short form
// [EEC1.EngineSpeed] works whenever only one signal of the open files has that name. Where several do (two senders,
// two channels, two files), the reference says which: [EEC1 SA 0x00.EngineSpeed@2] (channel 2) or
// [EEC1 SA 0x00.EngineSpeed@log.asc:2] (file and channel). Two open files with the same name are told apart by their
// place among the files of that name, in the order they were opened: [EEC1.EngineSpeed@log.asc#2:1]. Inside the
// brackets "\[", "\]", "\@" and "\\" stand for those characters as part of a name (calc-parse.ts); the first "@" not
// written "\@" starts the qualifier. A calculated signal is written by its name, [Fuel used]: its name may not hold "."
// "[" "]" "@" or "\", so it can never be read as a decoded signal.
import type { CatMessage, SigRef } from "./signals.ts";
import { msgLabel, refKey } from "./signals.ts";
import { parseFormula, refsOf, FormulaError, escRef, unescRef, splitRef } from "./calc-parse.ts";
import type { Node } from "./calc-parse.ts";
import { compile, evaluate, NA_TEXT } from "./calc-eval.ts";
import type { Program, EvalInput } from "./calc-eval.ts";
import type { Series } from "./series.ts";

export interface CalcDef {
  name: string;
  /** Text the user types; no unit algebra. */
  unit: string;
  formula: string;
  /** The signal whose samples give the output's samples, as a reference ("" = the first signal in the formula). */
  trigger: string;
}

/** Calculated signals appear in the signal list as one message of this pseudo file. */
export const CALC_FILE = -1;
export function calcRef(name: string): SigRef { return { file: CALC_FILE, ch: 0, pid: "calc", sa: null, id: null, ext: false, signal: name }; }
export const isCalcRef = (r: SigRef) => r.file === CALC_FILE;

/** The entry that lists the calculated signals in the catalogue. */
export function calcMessage(defs: CalcDef[]): CatMessage {
  // Each name once, trimmed, and only names that can be used (the rest are listed with their error in the tab).
  const seen: string[] = [];
  const ok = defs.filter((d) => { const n = d.name.trim(); const good = !nameProblem(n, seen); seen.push(n); return good; });
  return {
    key: "calc", file: CALC_FILE, fileName: "", ch: 0, pid: "calc", dbName: "calculated", msgName: "Calculated", sa: null, id: null, ext: false,
    frames: 0, sessions: 0, signals: ok.map((d) => ({ name: d.name.trim(), unit: d.unit, bits: 0, states: false, mux: false, comment: d.formula })),
  };
}

const BAD_NAME = /[.[\]@\\]/;
export const NAME_MAX = 80;

/** What is wrong with a calculated signal's name, or null. `others`: the other calculated signals' names. */
export function nameProblem(name: string, others: string[]): string | null {
  const n = name.trim();
  if (!n) return "Give the calculated signal a name.";
  if (n.length > NAME_MAX) return `A name of at most ${NAME_MAX} characters, please.`;
  if (BAD_NAME.test(n)) return "A name may not hold . [ ] @ or \\ (they are used to write references to signals).";
  if (others.includes(n)) return `Another calculated signal is already called "${n}".`;
  return null;
}

/** Text used in a Series key: "/" separates its parts. */
const part = (s: string) => s.replace(/\//g, "∕");

export type Target =
  | { kind: "sig"; ref: SigRef; key: string }
  | { kind: "calc"; name: string };

const targetKey = (t: Target) => (t.kind === "calc" ? `calc|${t.name}` : refKey(t.ref));

interface Hit { m: CatMessage; sig: string; key: string }

/** Finds the signal a reference names, among the catalogue's decoded signals and the calculated signals. */
export class Resolver {
  private index = new Map<string, Hit[]>();
  private calcs: Set<string>;
  /** Each file's place among the open files of the same name (1, 2, ...), and how many files have each name. */
  private rank = new Map<number, number>();
  private named = new Map<string, number>();

  /**
   * `calcNames`: the calculated signals' names (only usable ones count: "A.a" never hides the decoded signal A.a).
   * `files`: the open files in the order they were opened (default: the files of `messages`, by file number).
   */
  constructor(messages: CatMessage[], calcNames: string[], files?: { fileId: number; name: string }[]) {
    this.calcs = new Set(calcNames.map((n) => n.trim()).filter((n) => n && !BAD_NAME.test(n)));
    const list = files ?? [...new Map(messages.filter((m) => m.file !== CALC_FILE).map((m) => [m.file, { fileId: m.file, name: m.fileName }])).values()].sort((a, b) => a.fileId - b.fileId);
    for (const f of list) {
      if (this.rank.has(f.fileId)) continue;
      const k = (this.named.get(f.name) ?? 0) + 1;
      this.named.set(f.name, k);
      this.rank.set(f.fileId, k);
    }
    for (const m of messages) {
      if (m.file === CALC_FILE) continue;
      for (const g of m.signals) {
        const hit: Hit = { m, sig: g.name, key: `${m.key}|${g.name}` };
        for (const body of bodies(m, g)) {
          let l = this.index.get(body);
          if (!l) this.index.set(body, (l = []));
          if (!l.some((h) => h.key === hit.key)) l.push(hit);
        }
      }
    }
  }

  /** The signals a reference's text (as written, escapes included) names. */
  private find(raw: string): Hit[] {
    const whole = this.index.get(unescRef(raw).trim());
    if (whole) return whole;
    const { body, qual: q } = splitRef(raw);
    if (q === null || !body) return [];
    const list = this.index.get(body) ?? [];
    let file: string | null = null, ch: number | null = null;
    const mm = /^(.*):\s*(\d+)$/.exec(q);
    if (/^\d+$/.test(q)) ch = Number(q);
    else if (mm) { file = mm[1].trim(); ch = Number(mm[2]); }
    else file = q;
    // A file: by its name, or (where no open file has exactly that name) as "name#n", the n-th open file of that name.
    let place: number | null = null;
    if (file !== null && !this.named.has(file)) {
      const mp = /^(.*)#(\d+)$/.exec(file);
      if (mp) { file = mp[1]; place = Number(mp[2]); }
    }
    return list.filter((h) => (ch === null || h.m.ch === ch) && (file === null || h.m.fileName === file) && (place === null || this.rank.get(h.m.file) === place));
  }

  /** The target of a reference (the text between the brackets, as written), or why there is none. */
  resolve(text: string): { ok: true; target: Target } | { ok: false; message: string } {
    const t = unescRef(text).trim();
    if (this.calcs.has(t)) return { ok: true, target: { kind: "calc", name: t } };
    const hits = this.find(text.trim());
    if (hits.length === 1) {
      const h = hits[0];
      return { ok: true, target: { kind: "sig", ref: refOf(h), key: keyOf(h.m, h.sig) } };
    }
    if (!hits.length) {
      if (!t.includes(".")) return { ok: false, message: `No calculated signal is called "${t}"; a signal from a database is written [Message.Signal].` };
      return { ok: false, message: `No signal of the open files is called "${t}" (names are matched exactly, in the same case; pick it from the list to be sure).` };
    }
    const forms = [...new Set(hits.map((h) => `[${this.shortest(h.m, h.sig)}]`))];
    if (forms.length < hits.length) {
      return { ok: false, message: `"${t}" names ${hits.length} signals that no reference can tell apart (the same message and signal names on one channel of one file, from different databases): choose one database for that channel (Databases).` };
    }
    return { ok: false, message: `"${t}" names ${hits.length} signals (several senders, channels or files): say which, for example ${forms.slice(0, 4).join(", ")}${hits.length > 4 ? ", …" : ""}.` };
  }

  /**
   * The shortest reference text (as written between the brackets, escaped) that names exactly this signal; where none
   * does (signals that differ only by database), the most precise form.
   */
  shortest(m: CatMessage, sig: string): string {
    const g = m.signals.find((x) => x.name === sig);
    const want = `${m.key}|${sig}`;
    const only = (raw: string) => { const h = this.find(raw); return h.length === 1 && h[0].key === want; };
    const bases = [...new Set(messageForms(m).map((f) => `${f}.${sig}`))];
    if (g?.longName) for (const f of messageForms(m)) bases.push(`${f}.${g.longName}`);
    const raws = bases.map(escRef);
    for (let k = 0; k < bases.length; k++) if (only(raws[k]) && !this.calcs.has(bases[k])) return raws[k];
    const file = escRef(m.fileName);
    const forms = [`@${m.ch}`, `@${file}:${m.ch}`];
    if ((this.named.get(m.fileName) ?? 0) > 1) forms.push(`@${file}#${this.rank.get(m.file) ?? 0}:${m.ch}`);
    for (const q of forms) for (const r of raws) if (only(r + q)) return r + q;
    return raws[0] + forms[forms.length - 1];
  }
}

/** The message names a reference may use: name and long name, alone and with the sender or identifier. */
function messageForms(m: CatMessage): string[] {
  const names = [...new Set([m.msgShort ?? m.msgName, m.msgName])];
  const out: string[] = [...names];
  for (const n of names) out.push(msgLabel({ msgName: n, sa: m.sa, id: m.id, ext: m.ext }));
  return [...new Set(out)];
}
function bodies(m: CatMessage, g: { name: string; longName?: string }): string[] {
  const out: string[] = [];
  for (const f of messageForms(m)) { out.push(`${f}.${g.name}`); if (g.longName) out.push(`${f}.${g.longName}`); }
  return out;
}
function refOf(h: Hit): SigRef { return { file: h.m.file, ch: h.m.ch, pid: h.m.pid, sa: h.m.sa, id: h.m.id, ext: h.m.ext, signal: h.sig }; }
/** The decoded signal's Series key (as signals.ts decodeSeries writes it). */
function keyOf(m: CatMessage, sig: string): string { return `${part(m.fileName)}:${m.ch}/${part(msgLabel(m))}/${part(sig)}`; }

/** Reads the trigger field: a reference with or without its brackets, as written (escapes kept, as in a formula). */
export function triggerText(s: string): string {
  const t = s.trim();
  if (t.startsWith("[") && t.endsWith("]")) return t.slice(1, -1).trim();
  return t;
}

export interface CalcError { message: string; pos?: number; end?: number; where: "name" | "formula" | "trigger" | "uses" }

export interface Compiled {
  def: CalcDef;
  /** The name, trimmed. */
  name: string;
  error: CalcError | null;
  ast: Node | null;
  prog: Program | null;
  /** Input k of the program. */
  inputs: Target[];
  inputTexts: string[];
  trigger: Target | null;
  /** The trigger as written in a reference (the field, or the formula's first signal). */
  triggerRef: string;
  /** Index of the trigger among the inputs, or -1. */
  trigSlot: number;
  /** Calculated signals this one uses (inputs and trigger). */
  deps: string[];
}

/** Parses, resolves and compiles one definition (no circles yet). Never throws: every problem is its error. */
function compileOne(def: CalcDef, name: string, np: string | null, res: Resolver): Compiled {
  const c: Compiled = { def, name, error: null, ast: null, prog: null, inputs: [], inputTexts: [], trigger: null, triggerRef: "", trigSlot: -1, deps: [] };
  if (np) { c.error = { message: np, where: "name" }; return c; }
  const fail = (e: unknown): Compiled => {
    c.error = e instanceof FormulaError ? { message: e.message, pos: e.pos, end: e.end, where: "formula" }
      : { message: `This formula could not be checked: ${(e as Error)?.message ?? String(e)}`, where: "formula" };
    c.prog = null;
    return c;
  };
  try {
    c.ast = parseFormula(def.formula);
    const refs = refsOf(c.ast);
    for (const r of refs) {
      const x = res.resolve(r.text);
      if (!x.ok) { c.error = { message: x.message, pos: r.pos, end: r.end, where: "formula" }; return c; }
      if (x.target.kind === "calc" && x.target.name === name) { c.error = { message: "A calculated signal cannot use itself (for its earlier value, use delay).", pos: r.pos, end: r.end, where: "formula" }; return c; }
      c.inputs.push(x.target);
      c.inputTexts.push(r.text);
    }
    const tt = triggerText(def.trigger);
    if (tt) {
      const x = res.resolve(tt);
      if (!x.ok) { c.error = { message: x.message, where: "trigger" }; return c; }
      if (x.target.kind === "calc" && x.target.name === name) { c.error = { message: "A calculated signal cannot be its own trigger.", where: "trigger" }; return c; }
      c.trigger = x.target;
      c.triggerRef = tt;
    } else if (c.inputs.length) {
      c.trigger = c.inputs[0];
      c.triggerRef = c.inputTexts[0];
    } else { c.error = { message: "The formula uses no signal: name a trigger signal, whose samples give this one its samples.", where: "trigger" }; return c; }
    const tk = targetKey(c.trigger);
    c.trigSlot = c.inputs.findIndex((t) => targetKey(t) === tk);
    const idx = new Map(c.inputTexts.map((t, k) => [t, k]));
    c.prog = compile(c.ast, (text) => idx.get(text)!);
    c.deps = [...new Set([...c.inputs, c.trigger].filter((t) => t.kind === "calc").map((t) => (t as { name: string }).name))];
  } catch (e) { return fail(e); }
  return c;
}

/** Parses, resolves and compiles every definition; finds circles; a signal using one with an error has an error. */
export function compileAll(defs: CalcDef[], res: Resolver): Map<string, Compiled> { return compileList(defs, res).byName; }

/**
 * As compileAll, with `list`: one entry per definition, in the list's order (a second definition with the same name
 * is in `list` with its name error, but not in `byName`, which holds the first).
 */
export function compileList(defs: CalcDef[], res: Resolver): { byName: Map<string, Compiled>; list: Compiled[] } {
  const out = new Map<string, Compiled>();
  const seen: string[] = [];
  const list: Compiled[] = [];
  for (const def of defs) {
    const name = def.name.trim();
    const np = nameProblem(name, seen);
    seen.push(name);
    const c = compileOne(def, name, np, res);
    list.push(c);
    if (!out.has(name)) out.set(name, c);
  }
  // Circles: depth-first, each signal on the path is marked; a circle reaches back to one on the path.
  const state = new Map<string, 1 | 2>();
  const path: string[] = [];
  const visit = (n: string) => {
    const c = out.get(n);
    if (!c || c.error) return;
    state.set(n, 1);
    path.push(n);
    for (const d of c.deps) {
      if (state.get(d) === 1) {
        const loop = path.slice(path.indexOf(d));
        const text = [...loop, d].join(" → ");
        for (const x of loop) { const cx = out.get(x)!; if (!cx.error) cx.error = { message: `These calculated signals use each other in a circle: ${text}.`, where: "uses" }; }
      } else if (!state.has(d)) visit(d);
    }
    path.pop();
    state.set(n, 2);
  };
  for (const n of out.keys()) if (!state.has(n)) visit(n);
  // A signal that uses one with an error cannot be worked out either.
  for (let changed = true; changed;) {
    changed = false;
    for (const [n, c] of out) {
      if (c.error) continue;
      const bad = c.deps.find((d) => out.get(d)?.error);
      if (bad) { c.error = { message: `It uses [${bad}], which has an error.`, where: "uses" }; changed = true; }
      void n;
    }
  }
  return { byName: out, list };
}

/** Every decoded signal a set of calculated signals needs, through the ones they use. */
export function decodedNeeds(names: string[], compiled: Map<string, Compiled>): SigRef[] {
  const out = new Map<string, SigRef>();
  const done = new Set<string>();
  const walk = (n: string) => {
    if (done.has(n)) return;
    done.add(n);
    const c = compiled.get(n);
    if (!c || c.error || !c.trigger) return;
    for (const t of [...c.inputs, c.trigger]) {
      if (t.kind === "sig") out.set(refKey(t.ref), t.ref);
      else walk(t.name);
    }
  };
  for (const n of names) walk(n);
  return [...out.values()];
}

/** Every calculated signal a set of them needs (themselves included), in an order where each comes after those it uses. */
export function calcNeeds(names: string[], compiled: Map<string, Compiled>): string[] {
  const out: string[] = [];
  const done = new Set<string>();
  const walk = (n: string) => {
    if (done.has(n)) return;
    done.add(n);
    for (const d of compiled.get(n)?.deps ?? []) walk(d);
    out.push(n);
  };
  for (const n of names) walk(n);
  return out;
}

export interface CalcOut {
  name: string;
  series: Series | null;
  /** NA reason per sample (calc-eval.ts), 0 = a value. */
  reasons: Uint8Array | null;
  note?: string;
  /** NA counts by reason code. */
  na: [number, number][];
  ms: number;
  /** The message its samples come from (its trigger's, through calculated triggers) and their frame numbers. */
  src?: string;
  frames?: Float64Array;
}

/**
 * A decoded input as the evaluator gets it: its series, or why there is none; `frames`: each sample's frame number
 * (signals.ts SeriesOut.frames), so that inputs from the trigger's own message are read from the same frame.
 */
export interface Decoded { series: Series | null; note?: string; frames?: Float64Array }

/** The message a decoded signal comes from (its refKey without the signal). */
const msgOf = (r: SigRef) => refKey({ ...r, signal: "" });

/** True when the samples are in (time, frame) order: the order in which the evaluator reads an input by frame. */
function framesInOrder(t: Float64Array, f: Float64Array | undefined): f is Float64Array {
  if (!f || f.length !== t.length) return false;
  for (let k = 1; k < t.length; k++) if (!(t[k] > t[k - 1] || (t[k] === t[k - 1] && f[k] > f[k - 1]))) return false;
  return true;
}

/** What values a result can take: 0 or 1 only, whole numbers, or any number. */
export const K_BOOL = 0, K_INT = 1, K_REAL = 2;

const kindOfSeries = (s: Series) => (s.bits === 1 ? K_BOOL : s.integer ? K_INT : K_REAL);

/**
 * The values a formula can give, from its operators and its inputs' kinds: comparisons, logic, isna and bit() give 0
 * or 1; floor, ceil, round and the other bit functions whole numbers; + − * % min max abs if delay keep whole numbers
 * whole. Used so that a fill on a common time base never draws a straight line between 0 and 1 or two whole numbers
 * (resample.ts), as for decoded one-bit and integer signals.
 */
export function kindOf(n: Node, input: (text: string) => number): number {
  const sub = (m: Node) => kindOf(m, input);
  const whole = (k: number) => (k <= K_INT ? K_INT : K_REAL);
  switch (n.k) {
    case "num": return n.v === 0 || n.v === 1 ? K_BOOL : Number.isInteger(n.v) ? K_INT : K_REAL;
    case "ref": return input(n.text);
    case "un": return n.op === "not" ? K_BOOL : n.op === "+" ? sub(n.a) : whole(sub(n.a));
    case "bin":
      switch (n.op) {
        case "+": case "-": case "*": case "%": return whole(Math.max(sub(n.a), sub(n.b)));
        case "/": case "^": return K_REAL;
        default: return K_BOOL; // comparisons, and, or
      }
    case "call":
      switch (n.fn) {
        case "isna": case "bit": return K_BOOL;
        case "floor": case "ceil": case "round": return sub(n.args[0]) === K_BOOL ? K_BOOL : K_INT;
        case "band": case "bor": case "bxor": case "shl": case "shr": case "bits": return K_INT;
        case "abs": case "delay": return sub(n.args[0]);
        case "if": return Math.max(sub(n.args[1]), sub(n.args[2]));
        case "min": case "max": return Math.max(...n.args.map(sub));
        default: return K_REAL;
      }
  }
}

/**
 * Works out the named calculated signals (and those they use). `decoded` gives each decoded signal by its refKey.
 * Results are kept in `memo` (by name) so that one request works each out once.
 */
export function evaluateCalcs(names: string[], compiled: Map<string, Compiled>, decoded: Map<string, Decoded>, memo = new Map<string, CalcOut>()): Map<string, CalcOut> {
  for (const n of calcNeeds(names, compiled)) {
    if (memo.has(n)) continue;
    const c = compiled.get(n);
    if (!c) { memo.set(n, { name: n, series: null, reasons: null, note: `no calculated signal is called "${n}"`, na: [], ms: 0 }); continue; }
    if (c.error || !c.prog || !c.trigger) { memo.set(n, { name: n, series: null, reasons: null, note: c.error?.message ?? "not compiled", na: [], ms: 0 }); continue; }
    const t0 = Date.now();
    interface In { in: EvalInput | null; note?: string; src?: string; kind: number; inNote?: string }
    const input = (t: Target): In => {
      if (t.kind === "calc") {
        const o = memo.get(t.name);
        return o?.series ? { in: { t: o.series.t, v: o.series.v, r: o.reasons ?? undefined, f: o.frames }, src: o.src, kind: kindOfSeries(o.series), inNote: o.note ? `[${t.name}]: ${o.note}` : undefined }
          : { in: null, note: `[${t.name}]: ${o?.note ?? "not worked out"}`, kind: K_REAL };
      }
      const d = decoded.get(refKey(t.ref));
      return d?.series ? { in: { t: d.series.t, v: d.series.v, f: d.frames }, src: msgOf(t.ref), kind: kindOfSeries(d.series), inNote: d.note ? `${t.key}: ${d.note}` : undefined }
        : { in: null, note: `${t.key}: ${d?.note ?? "not decoded"}`, kind: K_REAL };
    };
    const trig = input(c.trigger);
    if (!trig.in) { memo.set(n, { name: n, series: null, reasons: null, note: `the trigger gives no samples (${trig.note})`, na: [], ms: 0 }); continue; }
    const empty: EvalInput = { t: new Float64Array(0), v: new Float64Array(0) };
    const got = c.inputs.map((t, k) => (k === c.trigSlot ? trig : input(t)));
    // An input from the trigger's own message is read from the trigger's frame (calc-eval.ts); others by time.
    const trigF = framesInOrder(trig.in.t, trig.in.f) ? trig.in.f : undefined;
    let byFrame = false;
    const ins = got.map((x, k): EvalInput => {
      if (!x.in) return empty;
      const plain: EvalInput = { t: x.in.t, v: x.in.v, r: x.in.r };
      if (k === c.trigSlot) return plain;
      if (trigF && x.src !== undefined && x.src === trig.src && framesInOrder(x.in.t, x.in.f)) { byFrame = true; return { ...plain, f: x.in.f }; }
      return plain;
    });
    const res = evaluate(c.prog, trig.in.t, ins, c.trigSlot, 4096, byFrame ? trigF : undefined);
    const counts = new Map<number, number>();
    for (let i = 0; i < res.r.length; i++) { const r = res.r[i]; if (r) counts.set(r, (counts.get(r) ?? 0) + 1); }
    const series: Series = { key: `calculated: ${part(c.name)}/${part(c.name)}`, name: c.name, unit: c.def.unit, t: trig.in.t.slice(), v: res.v, formula: c.def.formula };
    const kind = kindOf(c.ast!, (text) => got[c.inputTexts.indexOf(text)]?.kind ?? K_REAL);
    if (kind === K_BOOL) series.bits = 1;
    else if (kind === K_INT) series.integer = true;
    const missing = got.map((x, k) => (k !== c.trigSlot && !x.in ? x.note : null)).filter(Boolean);
    const notes = [...new Set([trig, ...got].map((x) => x.inNote).filter(Boolean))];
    const out: CalcOut = { name: n, series, reasons: res.r, na: [...counts].sort((a, b) => a[0] - b[0]), ms: Date.now() - t0, src: trig.src, frames: trig.in.f };
    const parts = [missing.length ? `no samples from ${missing.join("; ")}` : "", notes.length ? `inputs: ${notes.join("; ")}` : ""].filter(Boolean);
    if (parts.length) out.note = parts.join("; ");
    memo.set(n, out);
  }
  return memo;
}

/** NA counts as words, one per reason. */
export function naText(na: [number, number][]): string[] { return na.map(([r, k]) => `${k.toLocaleString("en-GB")}: ${NA_TEXT[r] ?? `reason ${r}`}`); }

/** The words of a target for records (exports, the page): the Series key of a decoded signal, or [name]. */
export function targetText(t: Target): string { return t.kind === "calc" ? `calculated signal [${t.name}]` : t.key; }

// ---------------------------------------------------------------- part file (and the project's field)

export const CALC_KIND = "halfbakedtools.com/can-data-analysis calculated signals";
export const CALC_VERSION = 1;

export function serialiseCalcFile(defs: CalcDef[], saved: string): string {
  return JSON.stringify({ kind: CALC_KIND, version: CALC_VERSION, saved, signals: defs.map(cleanDef) }, null, 1) + "\n";
}

const cleanDef = (d: CalcDef): CalcDef => ({ name: d.name, unit: d.unit, formula: d.formula, trigger: d.trigger });

/** Reads a list of definitions (the part file's `signals`, or the project's `calculated`); bad entries are listed in `errors`. */
export function readCalcDefs(x: unknown, errors: string[]): CalcDef[] {
  const out: CalcDef[] = [];
  if (!Array.isArray(x)) { if (x !== undefined) errors.push("The list of calculated signals is not a list and was left out."); return out; }
  const names: string[] = [];
  x.forEach((d: unknown, k: number) => {
    const o = d as Record<string, unknown>;
    if (o && typeof o === "object" && typeof o.name === "string" && typeof o.formula === "string") {
      // Names are trimmed; a name that cannot be used is kept (so nothing is lost) and reported: the tab lists it with
      // its error, and it is not worked out until it is renamed.
      const name = o.name.trim();
      const np = nameProblem(name, names);
      names.push(name);
      if (np) errors.push(`Calculated signal ${k + 1} ("${name}"): ${np} It is listed but not worked out until it is renamed.`);
      out.push({ name, unit: typeof o.unit === "string" ? o.unit : "", formula: o.formula, trigger: typeof o.trigger === "string" ? o.trigger : "" });
    } else errors.push(`Calculated signal ${k + 1} has no name or formula and was left out.`);
  });
  return out;
}

export function parseCalcFile(text: string): { defs: CalcDef[] | null; errors: string[] } {
  const errors: string[] = [];
  let j: Record<string, unknown>;
  try { j = JSON.parse(text); } catch (e) { return { defs: null, errors: [`Not a JSON file: ${(e as Error).message}`] }; }
  if (!j || typeof j !== "object" || j.kind !== CALC_KIND) return { defs: null, errors: ["This is not a calculated signals file of this tool."] };
  if (typeof j.version !== "number" || j.version > CALC_VERSION) return { defs: null, errors: [`The file is version ${String(j.version)}; this page reads version ${CALC_VERSION}.`] };
  return { defs: readCalcDefs(j.signals, errors), errors };
}
