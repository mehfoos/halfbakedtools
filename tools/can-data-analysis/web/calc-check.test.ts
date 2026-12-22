// Tests for the findings of the independent check of calculated signals (C1 to C14, 22 December 2026). Each test
// failed on the code that was checked (snapshot e5927cc) and passes now. Expected values are worked out by hand in
// the comments. Modules are imported whole, so that a function added by a fix is simply missing on older code.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as CP from "./calc-parse.ts";
import * as CE from "./calc-eval.ts";
import * as C from "./calc.ts";
import type { CalcDef, Decoded } from "./calc.ts";
import type { CatMessage, CatSignal, SigRef } from "./signals.ts";
import { refKey } from "./signals.ts";
import { resolveFill } from "./resample.ts";
import type { Series } from "./series.ts";

const s = (n: number) => n * 1e9;
const def = (name: string, formula: string, trigger = ""): CalcDef => ({ name, unit: "", formula, trigger });
const sig = (name: string, longName?: string): CatSignal => ({ name, unit: "", bits: 8, states: false, mux: false, ...(longName ? { longName } : {}) });
function msg(o: Partial<CatMessage> & { msgName: string; signals: CatSignal[] }): CatMessage {
  const m: CatMessage = { key: "", file: 1, fileName: "log.asc", ch: 1, pid: "db|1", dbName: "x.dbc", sa: null, id: 0x100, ext: false, frames: 1, sessions: 0, ...o };
  m.key = `${m.file}|${m.ch}|${m.pid}|${m.sa ?? ""}|${m.id ?? ""}|${m.ext ? 1 : 0}`;
  return m;
}
const refOf = (m: CatMessage, signal: string): SigRef => ({ file: m.file, ch: m.ch, pid: m.pid, sa: m.sa, id: m.id, ext: m.ext, signal });
const series = (name: string, t: number[], v: number[], extra: Partial<Series> = {}): Series => ({ key: name, name, unit: "", t: Float64Array.from(t.map(s)), v: Float64Array.from(v), ...extra });
/** Compiles the definitions against `msgs` and works out `want`. */
function run(defs: CalcDef[], msgs: CatMessage[], decoded: Map<string, Decoded>, want: string[]) {
  const c = C.compileAll(defs, new C.Resolver(msgs, defs.map((d) => d.name)));
  for (const n of want) assert.equal(c.get(n)?.error, null, n);
  return C.evaluateCalcs(want, c, decoded);
}
const vals = (o: { series: Series | null } | undefined) => [...o!.series!.v];

// ---------------------------------------------------------------- C1

test("check C1: an input from the trigger's own message is read from the trigger's frame; other messages by time", () => {
  const M = msg({ msgName: "M", signals: [sig("a"), sig("b"), sig("m")] });
  const N = msg({ msgName: "N", id: 0x200, signals: [sig("c")] });
  // Frames of the file in order: 0 (M, 0 s), 1 (N, 0.5 s), 2 (M, 1 s), 3 (N, 1 s), 4 (M, 1 s), 5 (N, 1 s), 6 (M, 2 s).
  // a and b are in every frame of M; m (multiplexed) only in frames 0 and 4.
  const decoded = new Map<string, Decoded>([
    [refKey(refOf(M, "a")), { series: series("a", [0, 1, 1, 2], [0, 1, 2, 3]), frames: Float64Array.from([0, 2, 4, 6]) }],
    [refKey(refOf(M, "b")), { series: series("b", [0, 1, 1, 2], [0, 10, 20, 30]), frames: Float64Array.from([0, 2, 4, 6]) }],
    [refKey(refOf(M, "m")), { series: series("m", [0, 1], [7, 9]), frames: Float64Array.from([0, 4]) }],
    [refKey(refOf(N, "c")), { series: series("c", [0.5, 1, 1], [100, 200, 300]), frames: Float64Array.from([1, 3, 5]) }],
  ]);
  const defs = [
    def("X", "[M.b] - 10*[M.a]"), // same frame: 0 everywhere (by time it was 0, -10, 0, 0)
    def("W", "[M.a] - [M 0x100.a]"), // one signal written two ways: 0 everywhere
    def("Z", "[M.m]", "[M.a]"), // frame 2 does not carry m: the latest earlier frame that does (0) -> 7, 7, 9, 9
    def("V", "[N.c]", "[M.a]"), // another message: by time, the last at 1 s -> NA, 300, 300, 300
    def("B1", "[M.b] * 1"),
    def("Q", "[B1] - [M.b]"), // trigger B1 (calculated, on M's frames): read b from the same frame -> 0 everywhere
  ];
  const out = run(defs, [M, N], decoded, ["X", "W", "Z", "V", "Q"]);
  assert.deepEqual(vals(out.get("X")), [0, 0, 0, 0]);
  assert.deepEqual(vals(out.get("W")), [0, 0, 0, 0]);
  assert.deepEqual(vals(out.get("Z")), [7, 7, 9, 9]);
  assert.deepEqual(vals(out.get("V")), [NaN, 300, 300, 300]);
  assert.deepEqual(vals(out.get("Q")), [0, 0, 0, 0]);
  // without frame numbers (as before), inputs are read by time: the last of several at one time
  const plain = new Map([...decoded].map(([k, d]) => [k, { series: d.series }]));
  assert.deepEqual(vals(run(defs, [M, N], plain, ["X"]).get("X")), [0, -10, 0, 0]);
});

// ---------------------------------------------------------------- C2

test("check C2: very deep or long formulas are an error with a position, never a stack overflow, and do not stop the others", () => {
  const deep: [string, string][] = [
    ["brackets", "(".repeat(5000) + "[x]" + ")".repeat(5000)],
    ["minus", "-".repeat(20000) + "[x]"],
    ["not", "not ".repeat(5000) + "[x]"],
    ["calls", "abs(".repeat(1000) + "[x]" + ")".repeat(1000)],
    ["power", Array(10000).fill("1").join("^") + "*[x]"],
    ["sum", Array(6000).fill("[x]").join("+")],
  ];
  for (const [what, src] of deep) {
    let e: unknown = null;
    try { CP.parseFormula(src); } catch (x) { e = x; }
    assert.ok(e instanceof CP.FormulaError, `${what}: ${String(e)}`);
    assert.match((e as Error).message, /nested too deeply|too long/, what);
  }
  // just inside the limits, every walk over the tree works
  for (const src of ["(".repeat(99) + "[x]" + ")".repeat(99), Array(900).fill("[x]").join("+"), "-".repeat(99) + "[x]"]) {
    const ast = CP.parseFormula(src);
    assert.equal(CP.refsOf(ast).length, 1);
    CE.compile(ast, () => 0);
  }
  // compiling never throws: the deep one has its error, the other is worked out
  const r = C.compileList([def("deep", deep[5][1]), def("other", "1 + [x]")], new C.Resolver([], ["x"]));
  assert.match(r.list[0].error!.message, /too long/);
  assert.equal(r.list[0].error!.where, "formula");
  assert.equal(r.list[1].error, null);
  assert.ok(r.list[1].prog);
});

// ---------------------------------------------------------------- C3

test("check C3: only the listed functions are functions (constructor, toString and the like are not)", () => {
  for (const name of ["constructor", "toString", "valueOf", "hasOwnProperty", "__proto__", "isPrototypeOf"]) {
    assert.throws(() => CP.parseFormula(`${name}(1)`), (e: unknown) => e instanceof CP.FormulaError && /Unknown function/.test((e as Error).message), name);
  }
  assert.equal(CP.funcOf("toString"), undefined);
  assert.equal(CP.funcOf("sqrt")?.min, 1);
});

// ---------------------------------------------------------------- C4

test("check C4: the windows of movavg and delay are checked before saving, with the column of the problem", () => {
  const cases: [string, number, RegExp][] = [
    ["movavg([a], 0)", 12, /above 0/],
    ["movavg([a], -1)", 12, /above 0/],
    ["movavg([a], 1e-10)", 12, /at least 1 ns/],
    ["delay([a], -0.5)", 11, /0 seconds or more/],
    ["delay([a], 1/0)", 11, /gives NA/],
  ];
  for (const [src, pos, re] of cases) {
    let e: unknown = null;
    try { CE.checkFormula(src); } catch (x) { e = x; }
    assert.ok(e instanceof CP.FormulaError, src);
    assert.equal((e as CP.FormulaError).pos, pos, src);
    assert.match((e as Error).message, re, src);
  }
  CE.checkFormula("delay([a], 0) + movavg([a], 1e-9)");
  const M = msg({ msgName: "E", signals: [sig("x")] });
  const k = C.compileAll([def("K", "movavg([E.x], 0)")], new C.Resolver([M], ["K"])).get("K")!.error!;
  assert.deepEqual([k.where, k.pos], ["formula", 14]);
});

// ---------------------------------------------------------------- C5

test("check C5: names with [ ] @, files with @ or the same name: the picker's text parses and names that signal", () => {
  const msgs = [
    msg({ file: 1, fileName: "drive.asc", msgName: "Electronic Engine Controller 1", msgShort: "EEC1", pid: "j|1", sa: 0, id: null, ext: true, signals: [sig("EngineSpeed", "Engine Speed [rpm] (SPN 190)")] }),
    msg({ file: 2, fileName: "drive.asc", msgName: "Electronic Engine Controller 1", msgShort: "EEC1", pid: "j|1", sa: 0, id: null, ext: true, signals: [sig("EngineSpeed", "Engine Speed [rpm] (SPN 190)")] }),
    msg({ file: 3, fileName: "trace[1]@x.asc", ch: 2, msgName: "Engine", signals: [sig("Speed")] }),
    msg({ file: 4, fileName: "other.asc", ch: 2, msgName: "Engine", signals: [sig("Speed")] }),
    msg({ file: 4, fileName: "other.asc", ch: 2, msgName: "Odd[1]", id: 0x300, signals: [sig("a@b"), sig("c\\d]")] }),
  ];
  const res = new C.Resolver(msgs, ["Fuel used"]);
  for (const m of msgs) for (const g of m.signals) {
    const text = `[${res.shortest(m, g.name)}]`;
    const refs = CP.refsOf(CP.parseFormula(text));
    assert.equal(refs.length, 1, text);
    const x = res.resolve(refs[0].text);
    if (!x.ok || x.target.kind !== "sig") throw new Error(`${text}: ${x.ok ? "a calculated signal" : x.message}`);
    assert.equal(x.target.key, `${m.fileName}:${m.ch}/${m.sa !== null ? `${m.msgName} SA 0x00` : `${m.msgName} 0x${m.id!.toString(16).toUpperCase().padStart(3, "0")}`}/${g.name}`, text);
    assert.equal(x.target.ref.file, m.file, text);
  }
  assert.equal(res.shortest(msgs[2], "Speed"), "Engine.Speed@trace\\[1\\]\\@x.asc:2");
  assert.equal(res.shortest(msgs[1], "EngineSpeed"), "EEC1.EngineSpeed@drive.asc#2:1");
  // written by hand: the long name with escaped brackets, the second file called drive.asc, and an unescaped "@" in
  // the qualifier (the first "@" not written "\@" starts it)
  const key = (t: string) => { const x = res.resolve(t); return x.ok && x.target.kind === "sig" ? x.target.ref.file : x.ok ? "calc" : x.message; };
  assert.equal(key(CP.refsOf(CP.parseFormula("[EEC1.Engine Speed \\[rpm\\] (SPN 190)@drive.asc#2:1]"))[0].text), 2);
  assert.equal(key("Engine.Speed@trace[1]@x.asc"), 3);
  assert.equal(key("Odd\\[1\\].a\\@b"), 4);
  // the "say which" suggestions are references that parse and name one signal each
  const amb = res.resolve("EEC1.EngineSpeed");
  if (amb.ok) throw new Error("not ambiguous");
  const forms = [...amb.message.matchAll(/(\[(?:\\.|[^\]\\])*\])(?=, |\.$)/g)].map((m) => m[1]);
  assert.equal(forms.length, 2, amb.message);
  assert.deepEqual(forms.map((f) => key(CP.refsOf(CP.parseFormula(f))[0].text)), [1, 2]);
  // the picker's partial reference: an escaped "[" does not start one, an escaped "]" does not close it
  assert.equal(CP.openRefAt("[a\\]b", 5), 0);
  assert.equal(CP.openRefAt("[a] + [b\\[", 10), 6);
  assert.equal(CP.openRefAt("[a] + 1", 7), null);
});

// ---------------------------------------------------------------- C6

test("check C6: names from a file are trimmed and checked; one status per definition; a bad name never hides a decoded signal", () => {
  const errors: string[] = [];
  const defs = C.readCalcDefs([
    { name: " X ", formula: "5", trigger: "[E.x]" }, { name: "E.x", formula: "[E.x] * 100" }, { name: "X", formula: "6", trigger: "[E.x]" }, { name: "Y", formula: "[E.x] + 0" },
  ], errors);
  assert.deepEqual(defs.map((d) => d.name), ["X", "E.x", "X", "Y"]); // kept, so nothing is lost
  assert.equal(errors.length, 2);
  assert.match(errors[0], /Calculated signal 2 \("E\.x"\).*may not hold/);
  assert.match(errors[1], /Calculated signal 3 \("X"\).*already/);
  const M = msg({ msgName: "E", signals: [sig("x")] });
  const r = C.compileList(defs, new C.Resolver([M], defs.map((d) => d.name)));
  assert.deepEqual(r.list.map((c) => c.error?.where ?? "ok"), ["ok", "name", "name", "ok"]);
  assert.equal(r.byName.get("X")!.def.formula, "5");
  // [E.x] in Y is the decoded signal, not the definition called "E.x"
  assert.deepEqual(r.byName.get("Y")!.inputs.map((t) => t.kind), ["sig"]);
  assert.deepEqual(C.calcMessage([def(" X ", "5"), def("X", "6"), def("E.x", "1")]).signals.map((g) => g.name), ["X"]);
  const out = C.evaluateCalcs(["X"], r.byName, new Map([[refKey(refOf(M, "x")), { series: series("x", [0, 1], [1, 2]) }]]));
  assert.equal(out.get("X")!.series!.name, "X");
  assert.deepEqual(vals(out.get("X")), [5, 5]);
});

// ---------------------------------------------------------------- C7

test("check C7: the moving average comes back after values near the largest double, and gives their mean", () => {
  const mv = (v: number[], w: number) => {
    const t = Float64Array.from(v.map((_, i) => s(i)));
    return [...CE.evaluate(CE.compile(CP.parseFormula(`movavg([x], ${w})`), () => 0), t, [{ t, v: Float64Array.from(v) }], 0).v];
  };
  // window 2 s at t = 0..4 s: 2 s: (0, 2] = 1.7e308, 1.7e308 -> 1.7e308; 3 s: (1, 3] = 1.7e308, 1 -> 8.5e307; 4 s: 1, 1 -> 1
  assert.deepEqual(mv([1, 1.7e308, 1.7e308, 1, 1], 2), [NaN, NaN, 1.7e308, 1.7e308 / 2 + 0.5, 1]);
  // the checker's case: 1.7e308, 1.7e308, then 1s: from 2 s on the window holds a 1, then only 1s
  assert.deepEqual(mv([1.7e308, 1.7e308, 1, 1, 1, 1], 2), [NaN, NaN, 1.7e308 / 2 + 0.5, 1, 1, 1]);
});

// ---------------------------------------------------------------- C8

test("check C8: atan2 gives the same angle for 0 and −0", () => {
  const one = (src: string) => CE.evaluate(CE.compile(CP.parseFormula(src), () => 0), new Float64Array(1), [], -1).v[0];
  assert.equal(one("atan2(-0, -1)"), Math.PI);
  assert.equal(one("atan2(0 * -1, -1)"), Math.PI);
  assert.equal(one("atan2(0, -1)"), Math.PI);
  const t = Float64Array.from([0]);
  const p = CE.compile(CP.parseFormula("atan2(-[y], [x])"), (r) => (r === "y" ? 0 : 1));
  assert.equal(CE.evaluate(p, t, [{ t, v: Float64Array.from([0]) }, { t, v: Float64Array.from([-1]) }], 0).v[0], Math.PI);
});

// ---------------------------------------------------------------- C9

test("check C9: ! binds as tightly as a leading minus; the word not stays looser than comparisons", () => {
  const one = (src: string) => CE.evaluate(CE.compile(CP.parseFormula(src), () => 0), new Float64Array(1), [], -1).v[0];
  assert.equal(one("!0+1"), 2); // (!0) + 1
  assert.equal(one("1 + !0"), 2);
  assert.equal(one("!2 == 0"), 1); // (!2) == 0
  assert.equal(one("not 0 + 1"), 0); // not (0 + 1)
  assert.equal(one("not 2 == 0"), 1); // not (2 == 0)
  assert.equal(one("!!3"), 1);
  assert.equal(one("-!0"), -1);
  assert.equal(one("!2^2"), 0); // !(2^2), as -2^2 is -(2^2)
});

// ---------------------------------------------------------------- C10

test("check C10: the integral is known at the first NA sample (it uses the value before it) and NA after it", () => {
  const t = Float64Array.from([0, 1, 2, 3].map(s));
  const r = CE.evaluate(CE.compile(CP.parseFormula("integral([x])"), () => 0), t, [{ t, v: Float64Array.from([1, 2, NaN, 5]) }], 0);
  // 0 s: 0; 1 s: 1 * 1 = 1; 2 s: 1 + 2 * 1 = 3 (x NA at 2 s is not used); 3 s: would need x at 2 s -> NA
  assert.deepEqual([...r.v], [0, 1, 3, NaN]);
  assert.deepEqual([...r.r], [0, 0, 0, CE.NA_INTEGRAL]);
});

// ---------------------------------------------------------------- C11

test("check C11: results that can only be 0 or 1, or whole numbers, refuse a linear fill", () => {
  const M = msg({ msgName: "E", signals: [sig("x"), sig("n"), sig("f")] });
  const decoded = new Map<string, Decoded>([
    [refKey(refOf(M, "x")), { series: series("x", [0, 1, 2], [0.5, 1.5, 2.5]) }],
    [refKey(refOf(M, "n")), { series: series("n", [0, 1, 2], [1, 2, 3], { integer: true, bits: 8 }) }],
    [refKey(refOf(M, "f")), { series: series("f", [0, 1, 2], [0, 1, 1], { bits: 1 }) }],
  ]);
  const bool = ["[E.x] > 1", "[E.x] > 1 and [E.x] < 2", "!([E.x] > 1)", "isna([E.x])", "bit(round([E.x]), 0)", "if([E.x] > 1, 1, 0)", "[E.f]", "max([E.f], 0)", "delay([E.f], 1)"];
  const int = ["floor([E.x])", "round([E.x]) + 2", "band([E.n], 3)", "bits([E.n], 0, 2)", "[E.n] * 2 - 1", "[E.f] + [E.f]", "if([E.x] > 1, [E.n], 0)", "-[E.f]"];
  const real = ["[E.x] / 3", "[E.n] / 2", "[E.x] * 2", "movavg([E.n], 1)", "if([E.x] > 1, [E.x], 0)", "sqrt([E.n])", "[E.n] ^ 2"];
  const defs = [...bool, ...int, ...real].map((f, k) => def(`S${k}`, f, "[E.x]"));
  const out = run(defs, [M], decoded, defs.map((d) => d.name));
  const fill = (k: number) => resolveFill(out.get(`S${k}`)!.series!, [], { method: "linear", maxAgeNs: null }).method;
  bool.forEach((f, k) => { assert.equal(out.get(`S${k}`)!.series!.bits, 1, f); assert.equal(fill(k), "previous", f); });
  int.forEach((f, j) => { const k = bool.length + j; assert.equal(out.get(`S${k}`)!.series!.integer, true, f); assert.equal(fill(k), "previous", f); });
  real.forEach((f, j) => { const k = bool.length + int.length + j; const x = out.get(`S${k}`)!.series!; assert.ok(!x.integer && x.bits !== 1, f); assert.equal(fill(k), "linear", f); });
});

// ---------------------------------------------------------------- C12

test("check C12: a note on an input (samples put in time order) is passed on to the calculated signal", () => {
  const M = msg({ msgName: "E", signals: [sig("x"), sig("y")] });
  const decoded = new Map<string, Decoded>([
    [refKey(refOf(M, "x")), { series: series("x", [0, 1], [1, 2]), note: "3 samples were put in time order (the file's times go backwards)" }],
    [refKey(refOf(M, "y")), { series: series("y", [0, 1], [1, 2]) }],
  ]);
  const out = run([def("A", "[E.y] + [E.x]"), def("B", "[A] * 2")], [M], decoded, ["A", "B"]);
  assert.match(out.get("A")!.note ?? "", /3 samples were put in time order/);
  assert.match(out.get("B")!.note ?? "", /\[A\]: .*3 samples were put in time order/);
});

// ---------------------------------------------------------------- C13

test("check C13: the minus sign and Unicode spaces are accepted; other characters are named whole, columns count characters", () => {
  const one = (src: string) => CE.evaluate(CE.compile(CP.parseFormula(src), () => 0), new Float64Array(1), [], -1).v[0];
  assert.equal(one("1 \u2212 3"), -2);
  assert.equal(one("\u22127 % 3"), -1);
  assert.equal(one("1\u00a0+\u2003\u30001"), 2);
  const errOf = (src: string): CP.FormulaError => { try { CP.parseFormula(src); } catch (x) { return x as CP.FormulaError; } throw new Error(`no error for ${src}`); };
  let e = errOf("[\u{1F600}] + #");
  assert.match(e.message, /"#" \(U\+0023\)/);
  assert.equal(CP.errorText("[\u{1F600}] + #", e).split("\n").slice(1).join("\n"), "      ^\nColumn 7: " + e.message);
  e = errOf("1 + \u{1F600}");
  assert.match(e.message, /"\u{1F600}" \(U\+1F600\)/u);
  assert.equal(CP.columnOf("[\u{1F600}] + #", 7), 7);
});

// ---------------------------------------------------------------- C14

test("check C14: movavg and delay longer than the data keep no samples", () => {
  const N = 100000;
  const t = Float64Array.from({ length: N }, (_, i) => i * 1e6); // 100 s at 1 kHz
  const v = new Float64Array(N).fill(1);
  for (const [src, kept] of [["movavg([x], 1000)", 0], ["delay([x], 1000)", 0], ["delay([x], 99.9)", 101]] as const) {
    const p = CE.compile(CP.parseFormula(src), () => 0);
    const r = CE.evaluate(p, t, [{ t, v }], 0);
    const st = p.steps.find((x) => x.op === "movavg" || x.op === "delay")!;
    const q = (st.s as { q?: { size(): number } }).q;
    assert.ok((q?.size() ?? 0) <= kept, `${src}: ${q?.size()} kept`);
    if (kept === 0) assert.ok(r.r.every((x) => x === CE.NA_HISTORY), src);
    else assert.deepEqual([r.v[N - 2], r.v[N - 1], r.r[N - 101]], [1, 1, CE.NA_HISTORY]);
  }
});
