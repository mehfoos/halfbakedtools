// Calculator and graph on equation pages. Pure parts first (state, the address, answers, curves), then the page code.
// Records come from the page's own JSON (never records.ts), so a page carries only what it shows.
import type { Constant, Entry, Family, Quantity } from "./records.ts";
import type { Equation, Node } from "./types.ts";
import { arithmeticEquation, calcEquation, fromSIValue, labelOfUnit, matchesPrinted, toSIValue, unitKey } from "./model.ts";
import { evaluate, parseEquation, sym, symbolsOf } from "./expr.ts";
import { formatNumber, toTeX } from "./print.ts";
import { esc, numText, parseNum, plainNum, plainSym, printedWithUnit, withUnit } from "./format.ts";
import { isolate, solveFor } from "./solve.ts";
import type { SolveResult } from "./solve.ts";
import { plot } from "./plot.ts";
import type { PlotSpec, Series } from "./plot.ts";

/** What a page carries for its calculators: `ids` are the calculators shown; `entries` also holds what they need. */
export type CalcData = {
  ids: string[];
  entries: Record<string, Entry>;
  quantities: Record<string, Quantity>;
  constants: Record<string, Constant>;
  families: Record<string, Family>;
  cites: Record<string, string>; // reference id -> its citation as HTML
  uses?: Record<string, Record<string, string>[]>; // entry id -> which of its symbols the tables can fill in (tables/uses.ts)
};
export type GraphState = { x: string; min: string; max: string; ymin: string; ymax: string; logX: boolean; logY: boolean; second: string; secondVals: string; compare: boolean };
export type CalcState = { unknown: string; values: Record<string, string>; units: Record<string, string>; consts: Record<string, string>; sig: number; graph: GraphState };

// ---------- records ----------

export const SIGS = [3, 4, 5, 6, 8, 10];
export const variablesOf = (d: CalcData, e: Entry): string[] => symbolsOf(calcEquation(e, d.entries)).filter((s) => !e.constants.includes(s));
export const solvableOf = (d: CalcData, e: Entry): string[] => variablesOf(d, e).filter((v) => !e.symbols[v].noSolve);
export const unitsFor = (d: CalcData, e: Entry, name: string): string[] => d.quantities[e.symbols[name].q].units.map(unitKey);
export const defaultUnit = (d: CalcData, e: Entry, name: string): string => e.symbols[name].unit ?? d.quantities[e.symbols[name].q].si;

// ---------- state and the address ----------

export function defaultState(d: CalcData, e: Entry): CalcState {
  const vars = variablesOf(d, e), eq = calcEquation(e, d.entries);
  const lhs = eq.lhs.t === "sym" && vars.includes(eq.lhs.name) ? eq.lhs.name : solvableOf(d, e)[0];
  return {
    unknown: e.example?.find ?? lhs,
    values: {}, consts: {}, sig: 4,
    units: Object.fromEntries(vars.map((v) => [v, defaultUnit(d, e, v)])),
    graph: { x: "", min: "", max: "", ymin: "", ymax: "", logX: false, logY: false, second: "", secondVals: "", compare: false },
  };
}

const inputsOf = (d: CalcData, e: Entry, st: CalcState): string[] => variablesOf(d, e).filter((v) => v !== st.unknown);
/** The quantity along the bottom when none has been chosen. */
const defaultX = (d: CalcData, e: Entry, st: CalcState): string => inputsOf(d, e, st).at(-1) ?? "";

/** Makes the graph's two chosen quantities ones that are inputs of the present unknown. */
export function fitGraph(d: CalcData, e: Entry, st: CalcState): void {
  const g = st.graph, inputs = inputsOf(d, e, st);
  if (!inputs.includes(g.x)) { g.x = defaultX(d, e, st); g.min = ""; g.max = ""; }
  if (g.second && (!inputs.includes(g.second) || g.second === g.x)) { g.second = ""; g.secondVals = ""; }
}

const TEXT_KEYS = { min: "graph.from", max: "graph.to", ymin: "graph.up-from", ymax: "graph.up-to", secondVals: "graph.values" } as const;
const FLAG_KEYS = { logX: "graph.log-across", logY: "graph.log-up", compare: "graph.compare" } as const;

/** Every address key that belongs to one calculator, each with its prefix. */
export function paramKeys(d: CalcData, e: Entry, prefix = ""): string[] {
  const vars = variablesOf(d, e);
  return ["find", "sig", ...vars, ...vars.map((v) => `${v}.unit`), ...e.constants, "graph.x", "graph.vary", ...Object.values(TEXT_KEYS), ...Object.values(FLAG_KEYS)].map((k) => prefix + k);
}

/** Replaces this calculator's keys in `params`, leaving out everything that equals the default. */
export function writeParams(d: CalcData, e: Entry, st: CalcState, params: URLSearchParams, prefix = ""): void {
  for (const k of paramKeys(d, e, prefix)) params.delete(k);
  const def = defaultState(d, e), g = st.graph;
  const set = (k: string, v: string): void => params.set(prefix + k, v);
  if (st.unknown !== def.unknown) set("find", st.unknown);
  for (const v of variablesOf(d, e)) {
    if (v !== st.unknown && (st.values[v] ?? "") !== "") set(v, st.values[v]);
    if (st.units[v] !== def.units[v]) set(`${v}.unit`, st.units[v]);
  }
  for (const c of e.constants) if (st.consts[c] !== undefined && st.consts[c] !== plainNum(d.constants[c].value)) set(c, st.consts[c]);
  if (st.sig !== def.sig) set("sig", String(st.sig));
  if (g.x && g.x !== defaultX(d, e, st)) set("graph.x", g.x);
  if (g.second) set("graph.vary", g.second);
  for (const [f, k] of Object.entries(TEXT_KEYS)) if (g[f as keyof typeof TEXT_KEYS] !== "") set(k, g[f as keyof typeof TEXT_KEYS]);
  for (const [f, k] of Object.entries(FLAG_KEYS)) if (g[f as keyof typeof FLAG_KEYS]) set(k, "1");
}

/** The state an address describes. Anything it says that this calculator cannot take is ignored. */
export function readState(d: CalcData, e: Entry, params: URLSearchParams, prefix = ""): CalcState {
  const st = defaultState(d, e), g = st.graph;
  const get = (k: string): string | null => params.get(prefix + k)?.slice(0, 80) ?? null;
  const find = get("find");
  if (find && solvableOf(d, e).includes(find)) st.unknown = find;
  for (const v of variablesOf(d, e)) {
    const value = get(v), unit = get(`${v}.unit`);
    if (value !== null) st.values[v] = value;
    if (unit !== null && unitsFor(d, e, v).includes(unit)) st.units[v] = unit;
  }
  for (const c of e.constants) { const value = get(c); if (value !== null) st.consts[c] = value; }
  const sig = Number(get("sig"));
  if (SIGS.includes(sig)) st.sig = sig;
  g.x = get("graph.x") ?? "";
  g.second = get("graph.vary") ?? "";
  for (const [f, k] of Object.entries(TEXT_KEYS)) g[f as keyof typeof TEXT_KEYS] = get(k) ?? "";
  for (const [f, k] of Object.entries(FLAG_KEYS)) g[f as keyof typeof FLAG_KEYS] = get(k) === "1";
  const inputs = inputsOf(d, e, st);
  if (!inputs.includes(g.x)) g.x = defaultX(d, e, st);
  if (!inputs.includes(g.second) || g.second === g.x) g.second = "";
  if (!otherVersion(d, e)) g.compare = false;
  return st;
}

export function loadExample(e: Entry, st: CalcState): void {
  const ex = e.example;
  if (!ex) return;
  st.unknown = ex.find;
  st.values = {};
  st.consts = {};
  for (const [s, [v, u]] of Object.entries(ex.given)) { st.values[s] = plainNum(v); st.units[s] = u; }
  for (const [c, v] of Object.entries(ex.constants ?? {})) st.consts[c] = plainNum(v);
  st.units[ex.find] = ex.answer[1];
  st.sig = Math.max(st.sig, ex.sig);
}

// ---------- answers ----------

export type Computed = { env: Record<string, number>; missing: string[]; bad: string[]; res?: SolveResult; error?: string };
const limitsOf = (e: Entry, name: string) => {
  const u = e.symbols[name];
  return { min: u.min, max: u.max, exclusiveMin: u.exclusiveMin, exclusiveMax: u.exclusiveMax };
};

export function compute(d: CalcData, e: Entry, st: CalcState): Computed {
  const env: Record<string, number> = {};
  const missing: string[] = [], bad: string[] = [];
  for (const c of e.constants) {
    const v = st.consts[c] !== undefined ? parseNum(st.consts[c]) : d.constants[c].value;
    if (Number.isNaN(v)) bad.push(c); else env[c] = v;
  }
  for (const v of inputsOf(d, e, st)) {
    const raw = st.values[v] ?? "";
    if (raw.trim() === "") { missing.push(v); continue; }
    const x = parseNum(raw);
    if (Number.isNaN(x)) bad.push(v); else env[v] = toSIValue(x, st.units[v]);
  }
  if (missing.length || bad.length) return { env, missing, bad };
  try {
    return { env, missing, bad, res: solveFor(arithmeticEquation(e, d.entries), st.unknown, env, limitsOf(e, st.unknown)) };
  } catch (err) {
    return { env, missing, bad, error: (err as Error).message };
  }
}

/** What to say about a value of a symbol that counts something, or "" when it is fine. */
export function wholeWarning(e: Entry, name: string, v: number): string {
  const w = e.symbols[name]?.whole, near = Math.round(v), whole = Math.abs(v - near) < 1e-6;
  return !w || (whole && (w === "any" || Math.abs(near) % 2 === 1)) ? "" : `${plainSym(name)} should be ${w === "odd" ? "an odd whole number (1, 3, 5, …)" : "a whole number"} here.`;
}

export function rangeWarnings(e: Entry, st: CalcState, env: Record<string, number>): string[] {
  const out: string[] = [];
  for (const [name, v] of Object.entries(env)) {
    const u = e.symbols[name];
    if (!u) continue;
    const unit = st.units[name] ?? "";
    if (u.min !== undefined && (u.exclusiveMin ? v <= u.min : v < u.min)) out.push(`${plainSym(name)} should be ${u.exclusiveMin ? "more than" : "at least"} ${withUnit(fromSIValue(u.min, unit), unit)} here.`);
    if (u.max !== undefined && (u.exclusiveMax ? v >= u.max : v > u.max)) out.push(`${plainSym(name)} should be ${u.exclusiveMax ? "less than" : "at most"} ${withUnit(fromSIValue(u.max, unit), unit)} here.`);
    if (u.warnBelow && v < u.warnBelow.value && !(u.min !== undefined && v < u.min)) out.push(`${plainSym(name)}: ${u.warnBelow.text}`);
    const w = wholeWarning(e, name, v);
    if (w) out.push(w);
  }
  return out;
}

/** When the fields hold exactly the source's worked example: whether the answer matches the printed one. */
export function exampleCheck(e: Entry, st: CalcState, comp: Computed): { match: boolean } | null {
  const ex = e.example;
  if (!ex || !comp.res || st.unknown !== ex.find) return null;
  const same = Object.entries(ex.given).every(([s, [v, u]]) => parseNum(st.values[s] ?? "") === v && st.units[s] === u)
    && Object.entries(ex.constants ?? {}).every(([c, v]) => comp.env[c] === v)
    && e.constants.every((c) => ex.constants?.[c] !== undefined || st.consts[c] === undefined);
  if (!same) return null;
  return { match: comp.res.roots.some((r) => matchesPrinted(r.value, ex.answer, ex.sig)) };
}

// ---------- curves and the graph ----------

/** Functions of the horizontal variable (SI in, SI out) giving the unknown: one per answer of the rearranged formula. */
export function curves(d: CalcData, e: Entry, unknown: string, env: Record<string, number>, xName: string): { note: string; f: (x: number) => number }[] {
  const eq = arithmeticEquation(e, d.entries);
  const within = (name: string, v: number): boolean => {
    const u = e.symbols[name];
    return !(u.min !== undefined && (u.exclusiveMin ? v <= u.min : v < u.min)) && !(u.max !== undefined && (u.exclusiveMax ? v >= u.max : v > u.max));
  };
  const iso = isolate(eq, unknown);
  if (iso.kind === "closed") {
    return iso.branches.map((b) => ({
      note: b.note ?? "",
      f: (x: number): number => {
        if (!within(xName, x)) return NaN;
        const scope = { ...env, [xName]: x };
        const v = evaluate(b.expr, scope);
        if (!Number.isFinite(v) || !within(unknown, v)) return NaN;
        scope[unknown] = v;
        const l = evaluate(eq.lhs, scope), r = evaluate(eq.rhs, scope);
        return Math.abs(l - r) <= 1e-6 * Math.max(Math.abs(l), Math.abs(r), 1e-300) ? v : NaN;
      },
    }));
  }
  return [{
    note: "",
    f: (x: number): number => {
      if (!within(xName, x)) return NaN;
      try {
        const res = solveFor(eq, unknown, { ...env, [xName]: x }, limitsOf(e, unknown));
        return res.roots.length ? res.roots[res.roots.length - 1].value : NaN;
      } catch {
        return NaN;
      }
    },
  }];
}

/** The other version of a family, with this entry's symbols mapped onto it; undefined when there is none. */
export function otherVersion(d: CalcData, e: Entry): { entry: Entry; label: string; map: Record<string, string> } | undefined {
  if (!e.family) return undefined;
  const fam = d.families[e.family];
  const simple = fam.versions[0];
  if (e.id === simple.entry) {
    const v = fam.versions[1];
    return { entry: d.entries[v.entry], label: v.label, map: fam.map[v.entry] };
  }
  const inverse = Object.fromEntries(Object.entries(fam.map[e.id]).map(([a, b]) => [b, a]));
  return { entry: d.entries[simple.entry], label: simple.label, map: inverse };
}

export type Graph =
  | { kind: "none" }
  | { kind: "need"; names: string[] }
  | { kind: "text"; warn: boolean; text: string }
  | { kind: "plot"; spec: Omit<PlotSpec, "width" | "height" | "ariaLabel"> };

/** What to draw, and the limits across to show in the "from" and "to" fields. Call fitGraph first. */
export function buildGraph(d: CalcData, e: Entry, st: CalcState, comp: Computed): { from: string; to: string; graph: Graph } {
  const g = st.graph;
  if (!g.x) return { from: "", to: "", graph: { kind: "none" } };
  const xUnit = st.units[g.x] ?? "", yUnit = st.units[st.unknown] ?? "";
  // Default limits: from the allowed range, or from the entered value, or 0 to 10.
  const xu = e.symbols[g.x];
  let lo = parseNum(g.min), hi = parseNum(g.max);
  const cur = parseNum(st.values[g.x] ?? "");
  let a = 0, b = 10;
  if (xu.min !== undefined && xu.max !== undefined) { a = fromSIValue(xu.min, xUnit); b = fromSIValue(xu.max, xUnit); }
  else if (Number.isFinite(cur) && cur !== 0) { a = cur > 0 ? 0 : 2 * cur; b = cur > 0 ? 2 * cur : 0; }
  if (xu.min !== undefined && toSIValue(a, xUnit) < xu.min) a = fromSIValue(xu.min, xUnit);
  if (Number.isNaN(lo)) lo = a;
  if (Number.isNaN(hi)) hi = b;
  let from = g.min === "" ? plainNum(Number(lo.toPrecision(6))) : g.min;
  const to = g.max === "" ? plainNum(Number(hi.toPrecision(6))) : g.max;
  const done = (graph: Graph) => ({ from, to, graph });
  const need = [...inputsOf(d, e, st).filter((v) => v !== g.x && v !== g.second && !(v in comp.env)), ...e.constants.filter((c) => !(c in comp.env))];
  if (need.length) return done({ kind: "need", names: need });
  if (g.min === "" && lo === 0 && hi > 0 && !g.logX) {
    // A curve that shoots off near zero (such as 1/m) would flatten everything else: start a little way in.
    const f0 = curves(d, e, st.unknown, comp.env, g.x)[0]?.f;
    if (f0) {
      const near = Math.abs(f0(toSIValue(hi / 200, xUnit))), far = Math.max(Math.abs(f0(toSIValue(hi / 2, xUnit))), Math.abs(f0(toSIValue(hi, xUnit))));
      if (Number.isFinite(far) && far > 0 && (!Number.isFinite(near) || near > 5 * far)) {
        lo = Number((hi / 10).toPrecision(2));
        from = plainNum(lo);
      }
    }
  }
  const text = (t: string, warn = true) => done({ kind: "text", warn, text: t });
  if (!(hi > lo)) return text(`The graph needs a "to" value larger than its "from" value.`);
  if (g.logX && lo <= 0) return text(`A log scale across needs a "from" value above zero.`);
  const secondVals = g.second ? g.secondVals.split(/[,;]\s*|\s+/).map(parseNum).filter((v) => !Number.isNaN(v)) : [];
  if (g.second && !secondVals.length && !(g.second in comp.env)) return text(`Enter values for ${plainSym(g.second)}, separated by commas, to draw one curve for each.`, false);
  const sets: { label: string; env: Record<string, number> }[] = secondVals.length
    ? secondVals.slice(0, 6).map((v) => ({ label: `${plainSym(g.second)} = ${withUnit(v, st.units[g.second])}`, env: { ...comp.env, [g.second]: toSIValue(v, st.units[g.second]) } }))
    : [{ label: "", env: comp.env }];
  const series: Series[] = [];
  const add = (label: string, f: (xSI: number) => number): void => {
    // At an end the quantity may not take (such as a distance of exactly zero), look just inside the range.
    const inside = (x: number): number => (x === lo ? lo + (hi - lo) * 1e-9 : x === hi ? hi - (hi - lo) * 1e-9 : x);
    const fn = (x: number): number => { const y = fromSIValue(f(toSIValue(x, xUnit)), yUnit); return Number.isFinite(y) ? y : fromSIValue(f(toSIValue(inside(x), xUnit)), yUnit); };
    let any = false;
    for (let i = 0; i <= 60 && !any; i++) any = Number.isFinite(fn(g.logX ? lo * Math.pow(hi / lo, i / 60) : lo + ((hi - lo) * i) / 60));
    if (any) series.push({ label, f: fn });
  };
  const other = g.compare ? otherVersion(d, e) : undefined;
  const here = e.family ? d.families[e.family].versions.find((v) => v.entry === e.id)!.label : "";
  for (const s of sets) {
    const cs = curves(d, e, st.unknown, s.env, g.x);
    cs.forEach((c) => add([s.label, other ? here : "", cs.length > 1 ? c.note : ""].filter(Boolean).join(", ") || plainSym(st.unknown), c.f));
    if (other && other.map[st.unknown] && other.map[g.x]) {
      const env2: Record<string, number> = {};
      for (const c of other.entry.constants) env2[c] = d.constants[c].value;
      let mapped = true;
      for (const [k, v] of Object.entries(s.env)) { if (e.constants.includes(k)) continue; if (other.map[k]) env2[other.map[k]] = v; else mapped = false; }
      if (mapped) curves(d, other.entry, other.map[st.unknown], env2, other.map[g.x]).forEach((c) => add([s.label, other.label].filter(Boolean).join(", "), c.f));
    }
  }
  if (!series.length) return text("The equation has no real answer anywhere in this range, so there is nothing to draw.");
  const ymin = parseNum(g.ymin), ymax = parseNum(g.ymax);
  const numeric = isolate(arithmeticEquation(e, d.entries), st.unknown).kind !== "closed";
  const axis = (name: string, unit: string): string => `${plainSym(name)}${labelOfUnit(unit) ? ` (${labelOfUnit(unit)})` : ""}`;
  return done({
    kind: "plot",
    spec: {
      x: { label: axis(g.x, xUnit) + (g.logX ? ", log scale" : ""), min: lo, max: hi, log: g.logX, symbol: plainSym(g.x) },
      y: { label: axis(st.unknown, yUnit) + (g.logY ? ", log scale" : ""), log: g.logY, ...(Number.isNaN(ymin) ? {} : { min: ymin }), ...(Number.isNaN(ymax) ? {} : { max: ymax }) },
      series, samples: numeric ? 160 : undefined,
      marker: Number.isFinite(cur) && cur >= lo && cur <= hi ? { x: cur, label: `${plainSym(g.x)} = ${numText(cur)}` } : undefined,
    },
  });
}

// ---------- the page ----------

type Katex = typeof import("katex").default;
let katexLoading: Promise<Katex> | undefined;
/** KaTeX is fetched (from this site) only when a formula first has to be drawn here. */
const loadKatex = (): Promise<Katex> => (katexLoading ??= import("katex").then((m) => m.default));

function working(d: CalcData, e: Entry, st: CalcState, comp: Computed, katex: Katex): string {
  const res = comp.res!;
  const maths = (x: Node | Equation, block: boolean, values?: Record<string, number>): string =>
    katex.renderToString(toTeX(x, values ? { values, sig: 6 } : {}), { displayMode: block, throwOnError: false, output: "htmlAndMathml" });
  const symbol = (name: string): string => maths(sym(name), false);
  const shown = isolate(calcEquation(e, d.entries), st.unknown);
  let h = "";
  if (shown.kind === "closed") {
    h += `<p>Rearranged for ${symbol(st.unknown)}:</p>`;
    h += shown.branches.map((b) => `<div class="pe-mathblock">${maths({ lhs: sym(st.unknown), rhs: b.expr }, true)}${b.note && shown.branches.length > 1 ? `<p class="muted">${esc(b.note)}</p>` : ""}</div>`).join("");
    h += `<ol>${shown.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>`;
    h += `<p>With the numbers, in SI units:</p>`;
    h += shown.branches.map((b) => `<div class="pe-mathblock">${maths({ lhs: sym(st.unknown), rhs: b.expr }, true, comp.env)}</div>`).join("");
  } else h += `<p>${esc(shown.reason)}</p>`;
  if (res.method === "numeric") h += `<p>The answer was found by a numeric search: values of ${esc(plainSym(st.unknown))} were tried until both sides of the equation agreed.</p>`;
  if (e.stable) h += `<p>For the arithmetic the calculator uses an equal form of the formula that keeps its accuracy where the usual form loses digits:</p><div class="pe-mathblock">${maths(parseEquation(e.stable), true)}</div>`;
  if (res.rejected.length) h += `<p>Set aside:</p><ul>${res.rejected.map((r) => `<li>${r.value !== undefined ? esc(numText(r.value, st.sig)) + ": " : ""}${esc(r.reason)}</li>`).join("")}</ul>`;
  return h + `<p class="muted">Every value is converted to SI units before the calculation, and the answer is converted to the unit you chose.</p>`;
}

/** A calculator as an adjustable drawing sees it (live-page.ts): what it holds, a way to fill it in, and word of every change. */
export type Shared = { d: CalcData; e: Entry; st: CalcState; last: () => Computed | undefined; fill: (find: string, si: Record<string, number>) => void; heard: ((filledByDrawing: boolean) => void)[] };
export const CALCULATORS = new Map<string, Shared>();

/** Wires up one calculator already in the page. `changed` is called after anything the visitor does. */
function calculator(d: CalcData, root: HTMLElement, st: CalcState, changed: () => void): () => void {
  const e = d.entries[root.dataset.calc!];
  const vars = variablesOf(d, e);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string): T => root.querySelector<T>(sel)!;
  const symHtml = (name: string): string => $(`[data-sym="${name}"]`).innerHTML;
  const details = $<HTMLDetailsElement>("[data-working]");
  let last: Computed | undefined;
  // Values filled in from a table: the line that says where they come from stays only while the fields still hold them.
  type Filled = { symbol: string; value: string; unit: string };
  let filled: { list: Filled[]; before: Pick<CalcState, "values" | "units"> } | undefined;

  async function lookUpFor(symbol: string): Promise<void> {
    const { lookUp } = await import("./tables/lookup.ts");
    const body = d.uses![e.id].find((b) => symbol in b)!;
    await lookUp({
      entry: e, body, symbol, symHtml, cites: d.cites, inputs: inputsOf(d, e, st),
      quantities: Object.fromEntries(Object.keys(body).map((s) => [s, d.quantities[e.symbols[s].q]])),
      apply(list, note) {
        filled = { list, before: { values: { ...st.values }, units: { ...st.units } } };
        for (const x of list) { st.values[x.symbol] = x.value; st.units[x.symbol] = x.unit; }
        $("[data-filled]").innerHTML = `${note} <button type="button" class="link" data-undo>Undo</button>`;
        refresh();
        changed();
      },
    });
  }

  const setIfIdle = (sel: string, v: string): void => { const i = $<HTMLInputElement>(sel); if (document.activeElement !== i && i.value !== v) i.value = v; };
  const setOptions = (sel: string, html: string, value: string): void => {
    const s = $<HTMLSelectElement>(sel);
    if (s.dataset.made !== html) { s.innerHTML = html; s.dataset.made = html; }
    s.value = value;
  };

  function showWorking(): void {
    const comp = last;
    if (!details.open || !comp?.res?.roots.length) return;
    const body = details.querySelector<HTMLElement>(".details-body")!;
    loadKatex().then((k) => { if (comp === last) body.innerHTML = working(d, e, st, comp, k); })
      .catch(() => { body.textContent = "The formulas for the working could not be loaded. Reload the page to try again."; });
  }

  function graph(comp: Computed): void {
    const g = st.graph, inputs = inputsOf(d, e, st);
    setOptions("[data-gx]", inputs.map((v) => `<option value="${v}">${esc(plainSym(v))}: ${esc(e.symbols[v].meaning)}</option>`).join(""), g.x);
    setOptions("[data-g2]", `<option value="">nothing</option>` + inputs.filter((v) => v !== g.x).map((v) => `<option value="${v}">${esc(plainSym(v))}</option>`).join(""), g.second);
    $("[data-gxunit]").textContent = g.x ? labelOfUnit(st.units[g.x]) : "";
    $("[data-g2unit]").textContent = g.second ? labelOfUnit(st.units[g.second]) : "";
    const { from, to, graph: what } = buildGraph(d, e, st, comp);
    setIfIdle("[data-gmin]", from);
    setIfIdle("[data-gmax]", to);
    setIfIdle("[data-g2v]", g.secondVals);
    setIfIdle("[data-gymin]", g.ymin);
    setIfIdle("[data-gymax]", g.ymax);
    $<HTMLInputElement>("[data-glogx]").checked = g.logX;
    $<HTMLInputElement>("[data-glogy]").checked = g.logY;
    const cmp = root.querySelector<HTMLInputElement>("[data-gcompare]");
    if (cmp) cmp.checked = g.compare;
    const host = $("[data-graph]");
    if (what.kind === "none") host.innerHTML = "";
    else if (what.kind === "need") host.innerHTML = `<p class="muted">Enter ${what.names.map(symHtml).join(", ")} above to draw the graph.</p>`;
    else if (what.kind === "text") host.innerHTML = `<p class="${what.warn ? "pe-warn" : "muted"}">${esc(what.text)}</p>`;
    else {
      const width = Math.max(260, Math.min(900, host.clientWidth || 600));
      try {
        const p = plot({ ...what.spec, width, height: Math.round(Math.max(260, Math.min(440, width * 0.62))), ariaLabel: `Graph of ${plainSym(st.unknown)} against ${plainSym(g.x)} for ${e.name}` });
        host.innerHTML = p.svg + (p.notes.length ? `<ul class="pe-graph-notes">${p.notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>` : "");
      } catch (err) {
        host.innerHTML = `<p class="pe-warn">${esc((err as Error).message)}</p>`;
      }
    }
  }

  function refresh(): void {
    fitGraph(d, e, st);
    if (filled && !filled.list.every((x) => x.symbol !== st.unknown && st.values[x.symbol] === x.value && st.units[x.symbol] === x.unit)) filled = undefined;
    $("[data-filled]").hidden = !filled;
    for (const v of vars) {
      const isU = v === st.unknown;
      $(`[data-field="${v}"]`).classList.toggle("pe-unknown", isU);
      $(`[data-value="${v}"]`).hidden = isU;
      const pick = root.querySelector<HTMLElement>(`[data-pick="${v}"]`);
      if (pick) pick.hidden = isU;
      setIfIdle(`[data-value="${v}"]`, st.values[v] ?? "");
      const us = root.querySelector<HTMLSelectElement>(`[data-unit="${v}"]`);
      if (us) us.value = st.units[v];
      $(`[data-out="${v}"]`).textContent = "";
    }
    for (const c of e.constants) {
      setIfIdle(`[data-const="${c}"]`, st.consts[c] ?? plainNum(d.constants[c].value));
      $(`[data-reset="${c}"]`).hidden = st.consts[c] === undefined;
    }
    $<HTMLSelectElement>("[data-unknown]").value = st.unknown;
    $<HTMLSelectElement>("[data-sig]").value = String(st.sig);
    const comp = compute(d, e, st);
    last = comp;
    const unit = st.units[st.unknown];
    let html = "";
    if (comp.bad.length) html += `<p class="pe-warn">${comp.bad.map(plainSym).join(", ")}: this is not a number the calculator can read. Write it like 1200, 0.05 or 6.37e6.</p>`;
    if (comp.missing.length) html += `<p class="muted">Enter ${comp.missing.map(symHtml).join(", ")} to find ${symHtml(st.unknown)}.</p>`;
    if (comp.error) html += `<p class="pe-warn">${esc(comp.error)}</p>`;
    const res = comp.res;
    if (res) {
      const limit = e.symbols[st.unknown].warnBelow, low = limit && res.roots.some((r) => r.value < limit.value);
      const warns = [...rangeWarnings(e, st, comp.env), ...(low ? [`${plainSym(st.unknown)}: ${limit.text}`] : [])];
      const odd = res.roots.length ? res.roots.map((r) => wholeWarning(e, st.unknown, r.value)) : [];
      if (odd.length && odd.every(Boolean)) warns.push(`${odd[0]} With these numbers no such value fits exactly.`);
      if (warns.length) html += `<p class="pe-warn">${warns.map(esc).join(" ")}</p>`;
      if (res.roots.length) {
        const iso = res.isolation;
        html += `<ul class="pe-answers">${res.roots.map((r) => {
          const note = iso.kind === "closed" && r.branch !== undefined ? iso.branches[r.branch].note : undefined;
          return `<li><span class="pe-answer">${symHtml(st.unknown)} = ${esc(withUnit(fromSIValue(r.value, unit), unit, st.sig))}</span>${note && res.roots.length > 1 ? ` <span class="muted">(${esc(note)})</span>` : ""}</li>`;
        }).join("")}</ul>`;
        if (res.roots.length > 1) html += `<p class="muted">The equation has ${res.roots.length} answers. Which one applies depends on the situation.</p>`;
        $(`[data-out="${st.unknown}"]`).textContent = res.roots.map((r) => numText(fromSIValue(r.value, unit), st.sig)).join(" or ");
      } else html += `<p class="pe-warn">${esc(res.message ?? "No answer was found.")}</p>`;
      const check = exampleCheck(e, st, comp), ex = e.example;
      if (check && ex) html += `<p class="pe-example"><span class="pe-pill ${check.match ? "pe-pill-good" : "pe-pill-bad"}">${check.match ? "✓ Matches the source" : "✗ Does not match the source"}</span> ${esc(ex.title)}. The source prints ${esc(printedWithUnit(ex.answer[0], ex.answer[1], ex.sig))} ${d.cites[e.source.ref]} <span class="muted">(${esc(ex.where)})</span>.${ex.note ? " " + esc(ex.note) : ""}</p>`;
    }
    $("[data-result]").innerHTML = html;
    details.hidden = !res?.roots.length;
    showWorking();
    graph(comp);
    for (const f of shared.heard) f(filling);
  }
  let filling = false;
  const shared: Shared = {
    d, e, st, last: () => last, heard: [],
    fill(find, si) {
      st.unknown = find;
      st.consts = {};
      for (const [s, x] of Object.entries(si)) st.values[s] = plainNum(Number(fromSIValue(x, st.units[s]).toPrecision(6)));
      filling = true;
      refresh();
      filling = false;
      changed();
    },
  };
  CALCULATORS.set(e.id, shared);

  root.addEventListener("input", (ev) => {
    const t = ev.target as HTMLInputElement;
    const k = t.dataset, g = st.graph;
    if (k.value !== undefined) st.values[k.value] = t.value;
    else if (k.const !== undefined) st.consts[k.const] = t.value;
    else if (k.unit !== undefined) st.units[k.unit] = t.value;
    else if (k.unknown !== undefined) {
      // Keep the answer just found as the value of that symbol, so the equation can be turned round at once.
      const found = compute(d, e, st).res?.roots.at(-1);
      if (found && t.value !== st.unknown) st.values[st.unknown] = plainNum(Number(fromSIValue(found.value, st.units[st.unknown]).toPrecision(10)));
      st.unknown = t.value;
    } else if (k.sig !== undefined) st.sig = Number(t.value);
    else if (k.pick !== undefined) {
      if (t.value === "") return;
      if (t.value === "table") { t.value = ""; void lookUpFor(k.pick); return; }
      const v = d.quantities[e.symbols[k.pick].q].refValues[Number(t.value)];
      st.values[k.pick] = plainNum(v.value);
      st.units[k.pick] = v.unit;
      t.value = "";
    } else if (k.gx !== undefined) { g.x = t.value; g.min = ""; g.max = ""; }
    else if (k.gmin !== undefined) g.min = t.value;
    else if (k.gmax !== undefined) g.max = t.value;
    else if (k.gymin !== undefined) g.ymin = t.value;
    else if (k.gymax !== undefined) g.ymax = t.value;
    else if (k.glogx !== undefined) g.logX = t.checked;
    else if (k.glogy !== undefined) g.logY = t.checked;
    else if (k.g2 !== undefined) { g.second = t.value; g.secondVals = ""; }
    else if (k.g2v !== undefined) g.secondVals = t.value;
    else if (k.gcompare !== undefined) g.compare = t.checked;
    else return;
    refresh();
    changed();
  });

  root.addEventListener("click", (ev) => {
    const t = (ev.target as Element).closest("button");
    if (!t) return;
    const k = t.dataset;
    if (k.example !== undefined) loadExample(e, st);
    else if (k.clear !== undefined) { st.values = {}; st.consts = {}; st.graph.min = ""; st.graph.max = ""; st.graph.secondVals = ""; }
    else if (k.reset !== undefined) delete st.consts[k.reset];
    else if (k.undo !== undefined) { if (filled) Object.assign(st, filled.before); }
    else if (k.simp !== undefined) {
      const s = e.simplifications![Number(k.simp)];
      for (const [name, [v, u]] of Object.entries(s.set)) {
        if (name === st.unknown) st.unknown = solvableOf(d, e).find((x) => !(x in s.set)) ?? st.unknown;
        st.values[name] = plainNum(v);
        st.units[name] = u;
      }
    } else return;
    refresh();
    changed();
  });

  details.addEventListener("toggle", showWorking);
  const g0 = st.graph;
  if (g0.second || g0.ymin || g0.ymax || g0.logX || g0.logY) $<HTMLDetailsElement>("[data-gmore]").open = true;
  refresh();
  // A value chosen while the page was still loading had nothing listening to it. Act on it now.
  for (const pick of root.querySelectorAll<HTMLSelectElement>("select[data-pick]")) if (pick.value !== "" && !pick.hidden) pick.dispatchEvent(new Event("input", { bubbles: true }));
  return refresh;
}

function start(d: CalcData): void {
  const roots = [...document.querySelectorAll<HTMLElement>("[data-calc]")];
  const params = new URLSearchParams(location.search);
  const prefixOf = (id: string): string => (d.ids.length > 1 ? `${id}.` : "");
  const states = roots.map((r) => readState(d, d.entries[r.dataset.calc!], params, prefixOf(r.dataset.calc!)));
  let writing = 0;
  const changed = (): void => {
    clearTimeout(writing);
    writing = window.setTimeout(() => {
      const next = new URLSearchParams(location.search);
      roots.forEach((r, i) => writeParams(d, d.entries[r.dataset.calc!], states[i], next, prefixOf(r.dataset.calc!)));
      const q = next.toString();
      history.replaceState(history.state, "", location.pathname + (q ? `?${q}` : "") + location.hash);
    }, 250);
  };
  const refreshers = roots.map((r, i) => calculator(d, r, states[i], changed));
  // A folded solved case opens if the address has values for it, and its graph is drawn once it has a width.
  roots.forEach((r, i) => {
    const fold = r.closest<HTMLDetailsElement>("details");
    if (!fold) return;
    fold.addEventListener("toggle", (ev) => { if (ev.target === fold && fold.open) refreshers[i](); });
    if (paramKeys(d, d.entries[r.dataset.calc!], prefixOf(r.dataset.calc!)).some((k) => params.has(k))) fold.open = true;
  });
  // Graphs are drawn to the width they have, so draw them again when it changes.
  let resizing = 0, width = window.innerWidth;
  window.addEventListener("resize", () => {
    clearTimeout(resizing);
    resizing = window.setTimeout(() => {
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      for (const f of refreshers) f();
    }, 150);
  });
}

if (typeof document !== "undefined") {
  const data = document.getElementById("calc-data");
  if (data) start(JSON.parse(data.textContent!) as CalcData);
}
