// The evaluator of calculated signals' formulas (trees from calc-parse.ts). Pure; no eval, no new Function: the tree
// becomes a list of steps run by the loops below, over the trigger's samples in blocks of a few thousand, so memory
// stays small whatever the log's length and each step runs a tight loop over typed arrays.
//
// The rules (the methods page states the same):
//  - The formula is worked out at each sample of its trigger signal, at that sample's time t, and only there.
//  - Every other input is taken at its previous value: its latest sample at or before t (several at the same time:
//    the last of them). Never a later sample; before an input's first sample there is no value (NA).
//  - The trigger signal itself, where the formula uses it, is its value at that very sample.
//  - An input from the trigger's own message (the caller gives both their frame numbers, EvalInput.f) is read from the
//    same frame as the trigger's sample, or where that frame does not carry it (multiplexing), from the latest earlier
//    frame that does: so two frames of one message with the same time stamp are never mixed.
//  - NA ("no data, not zero") is carried as a reason code next to each value; a value is NA exactly when its reason
//    is not 0. An operation on an NA gives NA with the reason of the first NA operand (left to right), except where
//    the result does not depend on it: `0 and NA` is 0, `1 or NA` is 1, `if(c, a, b)` uses only the branch taken,
//    `isna(x)` is never NA. A result that is not a finite number is NA, never infinity and never 0.
//  - deriv, integral, movavg and delay see their argument only at the formula's own samples (the trigger's times).

import type { Node } from "./calc-parse.ts";
import { funcOf, isConst, parseFormula, FormulaError } from "./calc-parse.ts";

/** Why a value is NA. 0 = not NA. */
export const NA_NOSAMPLE = 1, NA_INPUT = 2, NA_DIV0 = 3, NA_DOMAIN = 4, NA_OVERFLOW = 5, NA_BITS = 6, NA_DERIV = 7,
  NA_HISTORY = 8, NA_INTEGRAL = 9, NA_WINDOW = 10;

export const NA_TEXT: Record<number, string> = {
  [NA_NOSAMPLE]: "an input had no sample yet at that time (before its first sample)",
  [NA_INPUT]: "an input's value was NA (the log gave no value for it) or not a finite number",
  [NA_DIV0]: "division or remainder by zero (or 0 to a negative power)",
  [NA_DOMAIN]: "outside the function's range: square root of a negative number, logarithm of 0 or less, asin or acos outside −1 to 1, a power with no real value, atan2(0, 0)",
  [NA_OVERFLOW]: "the result is too large to hold (not a finite number)",
  [NA_BITS]: "a bit operation was given a value that is not a whole number from 0 to 2^53 − 1, or a shift, bit position or length out of range",
  [NA_DERIV]: "deriv: the first sample, or two samples at the same time",
  [NA_HISTORY]: "movavg or delay: the window or delay reaches back before the first sample",
  [NA_INTEGRAL]: "integral: its input was NA at an earlier sample, so the running total is not known",
  [NA_WINDOW]: "movavg: a value in the window was NA",
};

/**
 * One input series: times in ns ascending, values (NaN = NA) and, for calculated inputs, the NA reasons. `f`: only for
 * an input from the trigger's own message, each sample's frame number, ascending where times are equal (as is the
 * trigger's `trigF`); such an input is read by frame, not by time.
 */
export interface EvalInput { t: Float64Array; v: Float64Array; r?: Uint8Array; f?: Float64Array }

export interface EvalResult { v: Float64Array; r: Uint8Array }

const MAXINT = 9007199254740991; // 2^53 − 1
const P32 = 4294967296;
const isWhole = (x: number) => x >= 0 && x <= MAXINT && Math.floor(x) === x;

interface Step {
  op: string;
  args: number[];
  out: number;
  /** "const": the value and NA reason; "in": the input's index; movavg/delay: the window or delay in ns. */
  c?: number;
  cr?: number;
  input?: number;
  /** State of deriv, integral, movavg and delay, kept from block to block. */
  s?: Record<string, unknown>;
}

export interface Program {
  steps: Step[];
  slots: number;
  /** Slot of the result. */
  root: number;
  /** Number of inputs the program reads (references, in the order slotOf gave them). */
  inputs: number;
}

/**
 * Turns a tree into steps. `slotOf` gives each reference text its input index (0, 1, ...). Constant arguments of
 * movavg and delay are worked out here (they must be numbers of seconds: movavg above 0, delay 0 or above).
 */
export function compile(root: Node, slotOf: (text: string) => number): Program {
  const steps: Step[] = [];
  let slots = 0;
  let inputs = 0;
  const inSlot = new Map<number, number>();
  const emit = (n: Node): number => {
    switch (n.k) {
      case "num": {
        const out = slots++;
        steps.push({ op: "const", args: [], out, c: n.v, cr: 0 });
        return out;
      }
      case "ref": {
        const k = slotOf(n.text);
        inputs = Math.max(inputs, k + 1);
        const have = inSlot.get(k);
        if (have !== undefined) return have;
        const out = slots++;
        inSlot.set(k, out);
        steps.push({ op: "in", args: [], out, input: k });
        return out;
      }
      case "un": {
        const a = emit(n.a);
        if (n.op === "+") return a;
        const out = slots++;
        steps.push({ op: n.op === "-" ? "neg" : "not", args: [a], out });
        return out;
      }
      case "bin": {
        const a = emit(n.a), b = emit(n.b);
        const out = slots++;
        steps.push({ op: n.op, args: [a, b], out });
        return out;
      }
      case "call": {
        const f = funcOf(n.fn);
        if (!f) throw new FormulaError(`Unknown function "${n.fn}".`, n.pos, n.end);
        if (f.constArgs) {
          const a = emit(n.args[0]);
          const w = n.args[1];
          const bad = (m: string) => new FormulaError(m, w.pos, w.end);
          const { v, r } = constValue(w);
          if (r) throw bad(`The second argument of ${n.fn} gives NA (${NA_TEXT[r]}).`);
          if (n.fn === "movavg" && !(v > 0)) throw bad(`The window of movavg must be above 0 seconds, not ${v}.`);
          if (n.fn === "delay" && !(v >= 0)) throw bad(`The delay must be 0 seconds or more, not ${v}.`);
          const ns = Math.round(v * 1e9);
          if (n.fn === "movavg" && ns < 1) throw bad("The window of movavg must be at least 1 ns.");
          const out = slots++;
          steps.push({ op: n.fn, args: [a], out, c: ns, s: {} });
          return out;
        }
        const args = n.args.map(emit);
        const out = slots++;
        steps.push({ op: n.fn, args, out, s: f.stateful ? {} : undefined });
        return out;
      }
    }
  };
  const r = emit(root);
  return { steps, slots, root: r, inputs };
}

/**
 * Parses a formula and checks what can be checked without signals (the fixed arguments of movavg and delay): every
 * problem is a FormulaError with its position. A formula that passes can be saved.
 */
export function checkFormula(src: string): Node {
  const ast = parseFormula(src);
  compile(ast, () => 0);
  return ast;
}

/** The value of a constant tree (no signals, no state). */
export function constValue(n: Node): { v: number; r: number } {
  if (!isConst(n)) throw new Error("not a constant");
  const p = compile(n, () => { throw new Error("not a constant"); });
  const res = evaluate(p, new Float64Array(1), [], -1);
  return { v: res.v[0], r: res.r[0] };
}

const fin = (x: number) => x - x === 0;

/**
 * Runs the program at each time of `trigT` (ns, ascending). `inputs[k]` is the series of reference k; the input at
 * `trigSlot` (or none: -1) is the trigger itself and is read at the same index, not by time.
 */
export function evaluate(p: Program, trigT: Float64Array, inputs: EvalInput[], trigSlot: number, block = 4096, trigF?: Float64Array): EvalResult {
  const N = trigT.length;
  const outV = new Float64Array(N);
  const outR = new Uint8Array(N);
  const B = Math.max(1, Math.min(block, N || 1));
  const V: Float64Array[] = [], R: Uint8Array[] = [];
  for (let s = 0; s < p.slots; s++) { V.push(new Float64Array(B)); R.push(new Uint8Array(B)); }
  // Constants are filled once.
  for (const st of p.steps) if (st.op === "const") { V[st.out].fill(st.c!); R[st.out].fill(st.cr!); }
  const ptr = new Array<number>(inputs.length).fill(0);
  // Each step's state, fresh for this run.
  for (const st of p.steps) if (st.s) st.s = {};
  const span: Span = { first: N ? trigT[0] : 0, last: N ? trigT[N - 1] : 0, f: trigF };
  for (let base = 0; base < N; base += B) {
    const L = Math.min(B, N - base);
    const T = trigT.subarray(base, base + L);
    for (const st of p.steps) run(st, V, R, L, T, base, inputs, ptr, trigSlot, span);
    const v = V[p.root], r = R[p.root];
    for (let i = 0; i < L; i++) {
      const ri = r[i];
      outR[base + i] = ri;
      outV[base + i] = ri ? NaN : v[i] + 0; // + 0 turns −0 into 0
    }
  }
  return { v: outV, r: outR };
}

/** The trigger's first and last times, and its frame numbers (when an input is read by frame). */
interface Span { first: number; last: number; f?: Float64Array }

function run(st: Step, V: Float64Array[], R: Uint8Array[], L: number, T: Float64Array, base: number, inputs: EvalInput[], ptr: number[], trigSlot: number, span: Span): void {
  const o = V[st.out], ro = R[st.out];
  const a = st.args.length > 0 ? V[st.args[0]] : o, ra = st.args.length > 0 ? R[st.args[0]] : ro;
  const b = st.args.length > 1 ? V[st.args[1]] : o, rb = st.args.length > 1 ? R[st.args[1]] : ro;
  switch (st.op) {
    case "const": return;
    case "in": {
      const k = st.input!;
      const s = inputs[k];
      const sv = s.v, sr = s.r;
      if (k === trigSlot) {
        for (let i = 0; i < L; i++) {
          const x = sv[base + i];
          if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = (sr && sr[base + i]) || NA_INPUT; }
        }
        return;
      }
      const t = s.t, n = t.length;
      let j = ptr[k];
      const sf = s.f, tf = span.f;
      for (let i = 0; i < L; i++) {
        const ti = T[i];
        if (sf && tf) {
          // By frame: samples before this time, and those at this time from this frame or an earlier one.
          const fi = tf[base + i];
          while (j < n && (t[j] < ti || (t[j] === ti && sf[j] <= fi))) j++;
        } else while (j < n && t[j] <= ti) j++;
        if (j === 0) { o[i] = NaN; ro[i] = NA_NOSAMPLE; continue; }
        const x = sv[j - 1];
        if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = (sr && sr[j - 1]) || NA_INPUT; }
      }
      ptr[k] = j;
      return;
    }
    case "neg":
      for (let i = 0; i < L; i++) { if (ra[i]) { ro[i] = ra[i]; o[i] = NaN; } else { o[i] = -a[i]; ro[i] = 0; } }
      return;
    case "not":
      for (let i = 0; i < L; i++) { if (ra[i]) { ro[i] = ra[i]; o[i] = NaN; } else { o[i] = a[i] === 0 ? 1 : 0; ro[i] = 0; } }
      return;
    case "+":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i] + b[i];
        if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
      }
      return;
    case "-":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i] - b[i];
        if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
      }
      return;
    case "*":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i] * b[i];
        if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
      }
      return;
    case "/":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        if (b[i] === 0) { o[i] = NaN; ro[i] = NA_DIV0; continue; }
        const x = a[i] / b[i];
        if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
      }
      return;
    case "%":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        if (b[i] === 0) { o[i] = NaN; ro[i] = NA_DIV0; continue; }
        o[i] = a[i] % b[i]; ro[i] = 0;
      }
      return;
    case "^":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i] ** b[i];
        if (fin(x)) { o[i] = x; ro[i] = 0; continue; }
        o[i] = NaN;
        ro[i] = a[i] === 0 && b[i] < 0 ? NA_DIV0 : x !== x ? NA_DOMAIN : NA_OVERFLOW;
      }
      return;
    case "<": case "<=": case ">": case ">=": case "==": case "!=": {
      const op = st.op;
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i], y = b[i];
        const t = op === "<" ? x < y : op === "<=" ? x <= y : op === ">" ? x > y : op === ">=" ? x >= y : op === "==" ? x === y : x !== y;
        o[i] = t ? 1 : 0; ro[i] = 0;
      }
      return;
    }
    case "and":
      for (let i = 0; i < L; i++) {
        if ((!ra[i] && a[i] === 0) || (!rb[i] && b[i] === 0)) { o[i] = 0; ro[i] = 0; continue; }
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        o[i] = 1; ro[i] = 0;
      }
      return;
    case "or":
      for (let i = 0; i < L; i++) {
        if ((!ra[i] && a[i] !== 0) || (!rb[i] && b[i] !== 0)) { o[i] = 1; ro[i] = 0; continue; }
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        o[i] = 0; ro[i] = 0;
      }
      return;
    case "if": {
      const c = V[st.args[2]], rc = R[st.args[2]];
      for (let i = 0; i < L; i++) {
        if (ra[i]) { ro[i] = ra[i]; o[i] = NaN; continue; }
        if (a[i] !== 0) { o[i] = b[i]; ro[i] = rb[i]; } else { o[i] = c[i]; ro[i] = rc[i]; }
      }
      return;
    }
    case "min": case "max": {
      const isMin = st.op === "min";
      const args = st.args;
      for (let i = 0; i < L; i++) {
        let m = isMin ? Infinity : -Infinity, r = 0;
        for (let k = 0; k < args.length; k++) {
          const rk = R[args[k]][i];
          if (rk) { r = rk; break; }
          const x = V[args[k]][i];
          if (isMin ? x < m : x > m) m = x;
        }
        if (r) { o[i] = NaN; ro[i] = r; } else { o[i] = m; ro[i] = 0; }
      }
      return;
    }
    case "isna":
      for (let i = 0; i < L; i++) { o[i] = ra[i] ? 1 : 0; ro[i] = 0; }
      return;
    case "abs": case "floor": case "ceil": case "sin": case "cos": case "tan": case "atan": case "exp": case "round": {
      const f = st.op === "abs" ? Math.abs : st.op === "floor" ? Math.floor : st.op === "ceil" ? Math.ceil : st.op === "sin" ? Math.sin
        : st.op === "cos" ? Math.cos : st.op === "tan" ? Math.tan : st.op === "atan" ? Math.atan : st.op === "exp" ? Math.exp
        : (x: number) => (x < 0 ? -Math.round(-x) : Math.round(x));
      for (let i = 0; i < L; i++) {
        if (ra[i]) { ro[i] = ra[i]; o[i] = NaN; continue; }
        const x = f(a[i]);
        if (fin(x)) { o[i] = x; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
      }
      return;
    }
    case "sqrt": case "ln": case "log10": case "asin": case "acos": {
      const op = st.op;
      const f = op === "sqrt" ? Math.sqrt : op === "ln" ? Math.log : op === "log10" ? Math.log10 : op === "asin" ? Math.asin : Math.acos;
      for (let i = 0; i < L; i++) {
        if (ra[i]) { ro[i] = ra[i]; o[i] = NaN; continue; }
        const x = a[i];
        const bad = op === "sqrt" ? x < 0 : op === "ln" || op === "log10" ? x <= 0 : x < -1 || x > 1;
        if (bad) { o[i] = NaN; ro[i] = NA_DOMAIN; continue; }
        o[i] = f(x); ro[i] = 0;
      }
      return;
    }
    case "atan2":
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        if (a[i] === 0 && b[i] === 0) { o[i] = NaN; ro[i] = NA_DOMAIN; continue; }
        o[i] = Math.atan2(a[i] + 0, b[i]); ro[i] = 0; // + 0: −0 and 0 give the same angle (−0 is never a value here)
      }
      return;
    case "band": case "bor": case "bxor": {
      const op = st.op;
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i], y = b[i];
        if (!isWhole(x) || !isWhole(y)) { o[i] = NaN; ro[i] = NA_BITS; continue; }
        const xh = Math.floor(x / P32), xl = x >>> 0, yh = Math.floor(y / P32), yl = y >>> 0;
        const h = op === "band" ? xh & yh : op === "bor" ? xh | yh : xh ^ yh;
        const l = op === "band" ? xl & yl : op === "bor" ? xl | yl : xl ^ yl;
        o[i] = h * P32 + (l >>> 0); ro[i] = 0;
      }
      return;
    }
    case "shl": case "shr": case "bit": {
      const op = st.op;
      const top = op === "bit" ? 52 : 53;
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i]) { ro[i] = ra[i] || rb[i]; o[i] = NaN; continue; }
        const x = a[i], n = b[i];
        if (!isWhole(x) || !isWhole(n) || n > top) { o[i] = NaN; ro[i] = NA_BITS; continue; }
        const p2 = 2 ** n;
        if (op === "shl") {
          const y = x * p2;
          if (y > MAXINT) { o[i] = NaN; ro[i] = NA_BITS; continue; }
          o[i] = y;
        } else if (op === "shr") o[i] = Math.floor(x / p2);
        else o[i] = Math.floor(x / p2) % 2;
        ro[i] = 0;
      }
      return;
    }
    case "bits": {
      const c = V[st.args[2]], rc = R[st.args[2]];
      for (let i = 0; i < L; i++) {
        if (ra[i] || rb[i] || rc[i]) { ro[i] = ra[i] || rb[i] || rc[i]; o[i] = NaN; continue; }
        const x = a[i], s = b[i], n = c[i];
        if (!isWhole(x) || !isWhole(s) || !isWhole(n) || s > 52 || n < 1 || n > 53) { o[i] = NaN; ro[i] = NA_BITS; continue; }
        o[i] = Math.floor(x / 2 ** s) % 2 ** n; ro[i] = 0;
      }
      return;
    }
    case "deriv": {
      const s = st.s as { has?: boolean; t?: number; v?: number; r?: number };
      for (let i = 0; i < L; i++) {
        const t = T[i], x = a[i], r = ra[i];
        if (!s.has) { o[i] = NaN; ro[i] = NA_DERIV; }
        else if (r) { o[i] = NaN; ro[i] = r; }
        else if (s.r) { o[i] = NaN; ro[i] = s.r; }
        else if (t === s.t) { o[i] = NaN; ro[i] = NA_DERIV; }
        else {
          const y = (x - s.v!) / ((t - s.t!) / 1e9);
          if (fin(y)) { o[i] = y; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
        }
        s.has = true; s.t = t; s.v = x; s.r = r;
      }
      return;
    }
    case "integral": {
      const s = st.s as { started?: boolean; broken?: boolean; total?: number; t?: number; v?: number };
      for (let i = 0; i < L; i++) {
        const t = T[i], x = a[i], r = ra[i];
        if (!s.started) {
          if (r) { o[i] = NaN; ro[i] = r; continue; }
          s.started = true; s.total = 0; s.t = t; s.v = x;
          o[i] = 0; ro[i] = 0;
          continue;
        }
        if (s.broken) { o[i] = NaN; ro[i] = NA_INTEGRAL; continue; }
        // The total up to t uses the value before the step only, so it is known even where x is NA at t; from the
        // next sample on it would need that NA value.
        const y = s.total! + s.v! * ((t - s.t!) / 1e9);
        if (!fin(y)) { s.broken = true; o[i] = NaN; ro[i] = NA_OVERFLOW; continue; }
        if (r) s.broken = true;
        s.total = y; s.t = t; s.v = x;
        o[i] = y; ro[i] = 0;
      }
      return;
    }
    case "movavg": {
      const W = st.c!;
      // A window longer than all the trigger's samples: NA at every sample, and nothing need be kept.
      if (span.last - W < span.first) { for (let i = 0; i < L; i++) { o[i] = NaN; ro[i] = NA_HISTORY; } return; }
      const s = st.s as { q?: Hist; t0?: number; sum?: number; comp?: number; nas?: number };
      if (!s.q) { s.q = new Hist(); s.sum = 0; s.comp = 0; s.nas = 0; }
      const q = s.q;
      for (let i = 0; i < L; i++) {
        const t = T[i], x = a[i], r = ra[i];
        if (s.t0 === undefined) s.t0 = t;
        q.push(t, r ? 0 : x, r);
        if (r) s.nas!++; else add(s, x);
        while (q.t[q.head] <= t - W) {
          if (q.r[q.head]) s.nas!--; else add(s, -q.v[q.head]);
          q.shift();
        }
        // A running sum that has overflowed never comes back by itself: work out the window's sum again.
        if (!fin(s.sum! + s.comp!)) { s.sum = 0; s.comp = 0; for (let k = q.head; k < q.tail; k++) if (!q.r[k]) add(s, q.v[k]); }
        if (t - W < s.t0) { o[i] = NaN; ro[i] = NA_HISTORY; continue; }
        if (s.nas) { o[i] = NaN; ro[i] = NA_WINDOW; continue; }
        let y = (s.sum! + s.comp!) / q.size();
        if (!fin(y)) {
          // The sum is too large to hold, but the mean may not be: add each value divided by the count.
          const m = { sum: 0, comp: 0 }, c = q.size();
          for (let k = q.head; k < q.tail; k++) add(m, q.v[k] / c);
          y = m.sum + m.comp;
        }
        if (fin(y)) { o[i] = y; ro[i] = 0; } else { o[i] = NaN; ro[i] = NA_OVERFLOW; }
      }
      return;
    }
    case "delay": {
      const D = st.c!;
      const s = st.s as { q?: Hist };
      if (!s.q) s.q = new Hist();
      const q = s.q;
      // A sample after (last time − D) is never looked back to: it is not kept (a delay longer than the data keeps none).
      const keep = span.last - D;
      for (let i = 0; i < L; i++) {
        const t = T[i];
        if (t <= keep) q.push(t, a[i], ra[i]);
        const at = t - D;
        while (q.size() > 1 && q.t[q.head + 1] <= at) q.shift();
        if (!q.size() || q.t[q.head] > at) { o[i] = NaN; ro[i] = NA_HISTORY; continue; }
        const r = q.r[q.head];
        if (r) { o[i] = NaN; ro[i] = r; } else { o[i] = q.v[q.head]; ro[i] = 0; }
      }
      return;
    }
  }
  throw new Error(`internal: no step "${st.op}"`);
}

/** Neumaier's compensated sum, so a moving average over millions of samples does not drift. */
function add(s: { sum?: number; comp?: number }, x: number): void {
  const t = s.sum! + x;
  if (Math.abs(s.sum!) >= Math.abs(x)) s.comp! += (s.sum! - t) + x; else s.comp! += (x - t) + s.sum!;
  s.sum = t;
}

/** A queue of (time, value, reason) that grows as needed and drops from the front (moving window, delay). */
class Hist {
  t = new Float64Array(256);
  v = new Float64Array(256);
  r = new Uint8Array(256);
  head = 0;
  tail = 0;
  size(): number { return this.tail - this.head; }
  shift(): void { this.head++; }
  push(t: number, v: number, r: number): void {
    if (this.tail === this.t.length) {
      const n = this.size();
      if (n * 2 <= this.t.length) {
        this.t.copyWithin(0, this.head, this.tail); this.v.copyWithin(0, this.head, this.tail); this.r.copyWithin(0, this.head, this.tail);
      } else {
        const T = new Float64Array(this.t.length * 2), V = new Float64Array(this.t.length * 2), R = new Uint8Array(this.t.length * 2);
        T.set(this.t.subarray(this.head, this.tail)); V.set(this.v.subarray(this.head, this.tail)); R.set(this.r.subarray(this.head, this.tail));
        this.t = T; this.v = V; this.r = R;
      }
      this.head = 0; this.tail = n;
    }
    this.t[this.tail] = t; this.v[this.tail] = v; this.r[this.tail] = r; this.tail++;
  }
}
