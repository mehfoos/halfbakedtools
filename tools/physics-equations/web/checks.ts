// The six checks shown on every equation's page. The first four are worked out here, from the record, each time the
// site is built (and by records.test.ts, which stops the build if one fails); the last two are made by a reader and
// recorded in the entry's "checks".
import type { Constant, Entry, Family, Quantity } from "./records.ts";
import { arithmeticEquation, calcEquation, fromSIValue, symbolDims, toSIValue } from "./model.ts";
import { evaluate, parseEquation } from "./expr.ts";
import { checkEquation, dimToString } from "./dim.ts";
import { solveFor } from "./solve.ts";
import { formatNumber } from "./print.ts";
import { numText, plainSym, printedWithUnit, withUnit } from "./format.ts";

export type Check = {
  name: string;
  state: "pass" | "fail" | "todo" | "gap" | "na"; // gap: looked for, but not confirmed
  text: string;
};
export type Records = { E: Record<string, Entry>; Q: Record<string, Quantity>; C: Record<string, Constant>; families: Family[] };

/** Both versions of a family worked out at one value (SI) of the compared quantity. */
export function versionValues(f: Family, fullId: string, x: number, E: Record<string, Entry>, C: Record<string, Constant>): { simple: number; full: number } {
  const simple = E[f.versions[0].entry], full = E[fullId], map = f.map[fullId], c = f.compare;
  const envS: Record<string, number> = { [c.x]: x }, envF: Record<string, number> = { [map[c.x]]: x };
  for (const k of simple.constants) envS[k] = C[k].value;
  for (const k of full.constants) envF[k] = C[k].value;
  for (const [s, [v, u]] of Object.entries(c.fixed)) { envS[s] = toSIValue(v, u); envF[map[s]] = toSIValue(v, u); }
  return { simple: evaluate(arithmeticEquation(simple, E).rhs, envS), full: evaluate(arithmeticEquation(full, E).rhs, envF) };
}
/** How far the simple version is from the fuller one, as a fraction of the fuller one. */
export function versionDifference(f: Family, fullId: string, x: number, E: Record<string, Entry>, C: Record<string, Constant>): number {
  const { simple, full } = versionValues(f, fullId, x, E, C);
  return Math.abs(simple - full) / Math.abs(full);
}

export function checksOf(e: Entry, r: Records): Check[] {
  const { E, Q, C } = r, out: Check[] = [];
  const dims = symbolDims(e, Q, C);
  const d = checkEquation(calcEquation(e, E), dims), d0 = checkEquation(parseEquation(e.formula), dims);
  out.push(d.ok && d0.ok
    ? { name: "Dimensions", state: "pass", text: `Both sides have the same dimensions: ${dimToString(d.dim)}. Worked out from the SI units of the symbols.` }
    : { name: "Dimensions", state: "fail", text: !d.ok ? d.message : !d0.ok ? d0.message : "" });

  const ex = e.example;
  if (ex && e.form === "calculable") {
    const eq = arithmeticEquation(e, E), env: Record<string, number> = {};
    for (const c of e.constants) env[c] = ex.constants?.[c] ?? C[c].value;
    for (const [s, [v, u]] of Object.entries(ex.given)) env[s] = toSIValue(v, u);
    const want = formatNumber(toSIValue(ex.answer[0], ex.answer[1]), ex.sig);
    const hit = solveFor(eq, ex.find, env).roots.find((x) => formatNumber(x.value, ex.sig) === want);
    const printed = printedWithUnit(ex.answer[0], ex.answer[1], ex.sig);
    out.push({ name: "Source's worked example", state: hit ? "pass" : "fail", text: hit
      ? `This tool works out ${printedWithUnit(fromSIValue(hit.value, ex.answer[1]), ex.answer[1], ex.sig)}. The source prints ${printed} (${ex.where}).`
      : `This tool does not reproduce the source's ${printed}.` });
    if (hit) {
      env[ex.find] = hit.value;
      let n = 0, good = 0;
      for (const s of Object.keys(ex.given)) {
        const u = e.symbols[s];
        if (u.noSolve) continue;
        n++;
        const rest = { ...env };
        delete rest[s];
        try {
          const back = solveFor(eq, s, rest, { min: u.min, max: u.max, exclusiveMin: u.exclusiveMin, exclusiveMax: u.exclusiveMax });
          if (back.roots.some((x) => Math.abs(x.value - env[s]) <= Math.max(1e-6 * Math.abs(env[s]), 1e-9))) good++;
        } catch { /* counted as not returned */ }
      }
      out.push({ name: "Round trip", state: good === n ? "pass" : "fail", text: n === 0 ? "The formula holds only constants, so there is nothing else to solve for." : `Starting from the example's answer, solving for ${n === 1 ? "the other symbol" : `each of the other ${n} symbols in turn`} gives back ${good === n ? `the starting number${n === 1 ? "" : "s"}` : `${good} of the ${n} starting numbers`}.` });
    } else out.push({ name: "Round trip", state: "fail", text: "Not possible, because the worked example does not match." });
  } else {
    out.push({ name: "Source's worked example", state: "na", text: e.form === "statement" ? "A statement cannot be worked with numbers. Its solved cases carry the examples." : "No single-step worked example has been found in this section of the source." });
    out.push({ name: "Round trip", state: "na", text: "Needs a worked example to start from." });
  }

  const fam = r.families.find((f) => f.versions.some((v) => v.entry === e.id));
  if (fam && fam.versions[0].entry !== e.id) {
    const x = fam.approach.values.at(-1)!, q = Q[E[fam.versions[0].entry].symbols[fam.compare.x].q], diff = versionDifference(fam, e.id, x, E, C);
    out.push({ name: "Limit", state: diff < fam.approach.within ? "pass" : "fail", text: `At ${plainSym(fam.map[e.id][fam.compare.x])} = ${withUnit(x, q.si)} this version and the simple one agree to within ${numText(diff * 100, 2)} %.` });
  } else out.push({ name: "Limit", state: "na", text: fam ? "This is the simple version. The limit is tested on the fuller version." : "No simpler or fuller version is in this set yet." });

  const s = e.checks?.second, gap = e.checks?.unconfirmed, rr = e.checks?.reread;
  out.push(s ? { name: "Second source", state: "pass", text: `Agrees with a second source, ${s.where}. Compared on ${s.date}.` }
    : gap ? { name: "Second source", state: "gap", text: `${gap.text} Compared on ${gap.date}.` }
    : { name: "Second source", state: "todo", text: "Not yet compared with a second, independent source." });
  out.push(rr ? { name: "Second reading", state: "pass", text: `Read against the source again by ${rr.by} on ${rr.date}.` } : { name: "Second reading", state: "todo", text: "Not yet read against the source a second time." });
  return out;
}
