// Calculated signals: their definitions (name, unit, formula, trigger), how a reference in a formula finds its signal,
// the order of working them out (other calculated signals first; circles are found and reported), the working out
// itself (calc-eval.ts) and the part file that holds them on their own. Pure; the worker runs it.
//
// References. A signal is written in square brackets. A decoded signal is [Message.Signal], with the message as the
// signal list names it: its name (or long name), and on channels matched by PGN (J1939) the sender too, as in
// [EEC1 SA 0x00.EngineSpeed]; on other channels the identifier may be added, as in [Engine 0x100.Speed]. The short form
// [EEC1.EngineSpeed] works whenever only one signal of the open files has that name. Where several do (two senders,
// two channels, two files), the reference says which: [EEC1 SA 0x00.EngineSpeed@2] (channel 2) or
// [EEC1 SA 0x00.EngineSpeed@log.asc:2] (file and channel). A calculated signal is written by its name, [Fuel used]:
// its name may not hold "." "[" "]" "@" or "\", so it can never be read as a decoded signal.
import type { CatMessage, SigRef } from "./signals.ts";
import { msgLabel, refKey } from "./signals.ts";
import { parseFormula, refsOf, FormulaError, refText } from "./calc-parse.ts";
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
  return {
    key: "calc", file: CALC_FILE, fileName: "", ch: 0, pid: "calc", dbName: "calculated", msgName: "Calculated", sa: null, id: null, ext: false,
    frames: 0, sessions: 0, signals: defs.map((d) => ({ name: d.name, unit: d.unit, bits: 0, states: false, mux: false, comment: d.formula })),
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

  constructor(messages: CatMessage[], calcNames: string[]) {
    this.calcs = new Set(calcNames);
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

  private find(text: string): Hit[] {
    const whole = this.index.get(text);
    if (whole) return whole;
    const at = text.lastIndexOf("@");
    if (at <= 0) return [];
    const body = text.slice(0, at).trim(), q = text.slice(at + 1).trim();
    const list = this.index.get(body) ?? [];
    let file: string | null = null, ch: number | null = null;
    const mm = /^(.*):\s*(\d+)$/.exec(q);
    if (/^\d+$/.test(q)) ch = Number(q);
    else if (mm) { file = mm[1].trim(); ch = Number(mm[2]); }
    else file = q;
    return list.filter((h) => (ch === null || h.m.ch === ch) && (file === null || h.m.fileName === file));
  }

  /** The target of a reference (the text between the brackets), or why there is none. */
  resolve(text: string): { ok: true; target: Target } | { ok: false; message: string } {
    const t = text.trim();
    if (this.calcs.has(t)) return { ok: true, target: { kind: "calc", name: t } };
    const hits = this.find(t);
    if (hits.length === 1) {
      const h = hits[0];
      return { ok: true, target: { kind: "sig", ref: refOf(h), key: keyOf(h.m, h.sig) } };
    }
    if (!hits.length) {
      if (!t.includes(".")) return { ok: false, message: `No calculated signal is called "${t}"; a signal from a database is written [Message.Signal].` };
      return { ok: false, message: `No signal of the open files is called "${t}" (names are matched exactly, in the same case; pick it from the list to be sure).` };
    }
    const forms = hits.slice(0, 4).map((h) => refText(this.shortest(h.m, h.sig))).join(", ");
    return { ok: false, message: `"${t}" names ${hits.length} signals (several senders, channels or files): say which, for example ${forms}${hits.length > 4 ? ", …" : ""}.` };
  }

  /** The shortest reference text (without brackets) that names exactly this signal. */
  shortest(m: CatMessage, sig: string): string {
    const g = m.signals.find((x) => x.name === sig);
    const want = `${m.key}|${sig}`;
    const only = (text: string) => { const h = this.find(text); return h.length === 1 && h[0].key === want; };
    const bases = [...new Set(messageForms(m).map((f) => `${f}.${sig}`))];
    if (g?.longName) for (const f of messageForms(m)) bases.push(`${f}.${g.longName}`);
    for (const b of bases) if (only(b) && !this.calcs.has(b)) return b;
    for (const b of bases) if (only(`${b}@${m.ch}`)) return `${b}@${m.ch}`;
    for (const b of bases) if (only(`${b}@${m.fileName}:${m.ch}`)) return `${b}@${m.fileName}:${m.ch}`;
    return `${bases[bases.length - 1]}@${m.fileName}:${m.ch}`;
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

/** Reads the trigger field: a reference with or without its brackets. */
export function triggerText(s: string): string {
  const t = s.trim();
  if (t.startsWith("[") && t.endsWith("]")) return t.slice(1, -1).replace(/\\([\\\]])/g, "$1").trim();
  return t;
}

export interface CalcError { message: string; pos?: number; end?: number; where: "name" | "formula" | "trigger" | "uses" }

export interface Compiled {
  def: CalcDef;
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

/** Parses, resolves and compiles every definition; finds circles; a signal using one with an error has an error. */
export function compileAll(defs: CalcDef[], res: Resolver): Map<string, Compiled> {
  const out = new Map<string, Compiled>();
  const seen: string[] = [];
  for (const def of defs) {
    const c: Compiled = { def, error: null, ast: null, prog: null, inputs: [], inputTexts: [], trigger: null, triggerRef: "", trigSlot: -1, deps: [] };
    const name = def.name.trim();
    const np = nameProblem(name, seen);
    seen.push(name);
    if (np) { c.error = { message: np, where: "name" }; if (!out.has(name)) out.set(name, c); continue; }
    out.set(name, c);
    try { c.ast = parseFormula(def.formula); } catch (e) {
      if (e instanceof FormulaError) c.error = { message: e.message, pos: e.pos, end: e.end, where: "formula" };
      else c.error = { message: (e as Error).message, where: "formula" };
      continue;
    }
    const refs = refsOf(c.ast);
    for (const r of refs) {
      const x = res.resolve(r.text);
      if (!x.ok) { c.error = { message: x.message, pos: r.pos, end: r.end, where: "formula" }; break; }
      if (x.target.kind === "calc" && x.target.name === name) { c.error = { message: "A calculated signal cannot use itself (for its earlier value, use delay).", pos: r.pos, end: r.end, where: "formula" }; break; }
      c.inputs.push(x.target);
      c.inputTexts.push(r.text);
    }
    if (c.error) continue;
    const tt = triggerText(def.trigger);
    if (tt) {
      const x = res.resolve(tt);
      if (!x.ok) { c.error = { message: x.message, where: "trigger" }; continue; }
      if (x.target.kind === "calc" && x.target.name === name) { c.error = { message: "A calculated signal cannot be its own trigger.", where: "trigger" }; continue; }
      c.trigger = x.target;
      c.triggerRef = tt;
    } else if (c.inputs.length) {
      c.trigger = c.inputs[0];
      c.triggerRef = c.inputTexts[0];
    } else { c.error = { message: "The formula uses no signal: name a trigger signal, whose samples give this one its samples.", where: "trigger" }; continue; }
    const tk = targetKey(c.trigger);
    c.trigSlot = c.inputs.findIndex((t) => targetKey(t) === tk);
    const idx = new Map(c.inputTexts.map((t, k) => [t, k]));
    try { c.prog = compile(c.ast, (text) => idx.get(text)!); } catch (e) { c.error = { message: (e as Error).message, where: "formula" }; continue; }
    c.deps = [...new Set([...c.inputs, c.trigger].filter((t) => t.kind === "calc").map((t) => (t as { name: string }).name))];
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
  return out;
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
}

/** A decoded input as the evaluator gets it: its series, or why there is none. */
export interface Decoded { series: Series | null; note?: string }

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
    const input = (t: Target): { in: EvalInput | null; note?: string } => {
      if (t.kind === "calc") {
        const o = memo.get(t.name);
        return o?.series ? { in: { t: o.series.t, v: o.series.v, r: o.reasons ?? undefined } } : { in: null, note: `[${t.name}]: ${o?.note ?? "not worked out"}` };
      }
      const d = decoded.get(refKey(t.ref));
      return d?.series ? { in: { t: d.series.t, v: d.series.v } } : { in: null, note: `${t.key}: ${d?.note ?? "not decoded"}` };
    };
    const trig = input(c.trigger);
    if (!trig.in) { memo.set(n, { name: n, series: null, reasons: null, note: `the trigger gives no samples (${trig.note})`, na: [], ms: 0 }); continue; }
    const empty: EvalInput = { t: new Float64Array(0), v: new Float64Array(0) };
    const ins = c.inputs.map((t, k) => (k === c.trigSlot ? trig.in! : input(t).in ?? empty));
    const res = evaluate(c.prog, trig.in.t, ins, c.trigSlot);
    const counts = new Map<number, number>();
    for (let i = 0; i < res.r.length; i++) { const r = res.r[i]; if (r) counts.set(r, (counts.get(r) ?? 0) + 1); }
    const series: Series = { key: `calculated: ${part(c.def.name)}/${part(c.def.name)}`, name: c.def.name, unit: c.def.unit, t: trig.in.t.slice(), v: res.v, formula: c.def.formula };
    const missing = c.inputs.map((t, k) => (k !== c.trigSlot && !input(t).in ? input(t).note : null)).filter(Boolean);
    const out: CalcOut = { name: n, series, reasons: res.r, na: [...counts].sort((a, b) => a[0] - b[0]), ms: Date.now() - t0 };
    if (missing.length) out.note = `no samples from ${missing.join("; ")}`;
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
  x.forEach((d: unknown, k: number) => {
    const o = d as Record<string, unknown>;
    if (o && typeof o === "object" && typeof o.name === "string" && typeof o.formula === "string") {
      out.push({ name: o.name, unit: typeof o.unit === "string" ? o.unit : "", formula: o.formula, trigger: typeof o.trigger === "string" ? o.trigger : "" });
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
