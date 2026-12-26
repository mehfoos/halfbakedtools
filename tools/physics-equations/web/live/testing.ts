// The tests that every set of adjustable drawings has to pass: their values fit the equations' records, all that can be set can be drawn,
// and what they draw agrees with the calculator. Each set's own test file adds the answers to its questions.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, ENTRIES, QUANTITIES, byId } from "../records.ts";
import { compute, defaultState, variablesOf, type CalcData } from "../calculator.ts";
import { fromSIValue, toSIValue, unitDim } from "../model.ts";
import { plainNum } from "../format.ts";
import { clear, fit, holds, startOf, type Live, type Values } from "./core.ts";

const E = byId(ENTRIES), Q = byId(QUANTITIES), C = byId(CONSTANTS);
export const near = (a: number, b: number, rel = 1e-9): void => assert.ok(Math.abs(a - b) <= rel * Math.max(Math.abs(b), 1e-12) + 1e-12, `${a} is not ${b}`);
/** What the calculator finds for the symbol that the drawing leaves open, in a unit. */
function found(id: string, l: Live, v: Values): number[] {
  const d = { ids: [id], entries: E, quantities: Q, constants: C, families: {}, cites: {} } as unknown as CalcData, st = defaultState(d, E[id]);
  st.unknown = variablesOf(d, E[id]).find((s) => !(s in v))!;
  for (const c of l.controls) { st.values[c.s] = plainNum(toSIValue(v[c.s], c.unit)); st.units[c.s] = Q[E[id].symbols[c.s].q].si; }
  const comp = compute(d, E[id], st);
  assert.deepEqual([comp.missing, comp.bad, comp.error], [[], [], undefined]);
  return comp.res!.roots.map((r) => (l.unit ? fromSIValue(r.value, l.unit) : r.value));
}
/** The corners and the middle of what the sliders allow; fewer steps for a drawing with many sliders. */
function spread(l: Live): Values[] {
  const many = l.controls.filter((c) => c.min < c.max).length > 4;
  let out: Values[] = [{}];
  for (const c of l.controls) out = out.flatMap((v) => [...new Set([c.min, fit(c, c.min + 0.37 * (c.max - c.min)), ...(many ? [] : [c.start]), c.max])].map((x) => ({ ...v, [c.s]: x })));
  return out;
}

/** The values before and after a question of a drawing. */
export const asked = (lives: Live[], id: string, i: number): [Values, Values] => { const g = lives.find((l) => l.id === id)!.guesses[i]; return [g.from, g.to]; };
/** How many times as large something is after a question as before it. */
export const ratio = (f: (v: Values) => number, [a, b]: [Values, Values]): number => f(b) / f(a);

export function checkSet(lives: Live[]): void {
  test("each adjustable drawing has every symbol of its equations but one, in a unit of the right kind", () => {
    for (const l of lives) for (const id of l.entries) {
      const e = E[id], d = { entries: E } as unknown as CalcData;
      assert.ok(e, id);
      const left = variablesOf(d, e).filter((s) => !l.controls.some((c) => c.s === s));
      assert.equal(left.length, 1, `${id} leaves open ${left}`);
      for (const c of l.controls) {
        const u = e.symbols[c.s];
        assert.deepEqual(unitDim(c.unit), unitDim(Q[u.q].si), `${id} ${c.s}`);
        for (const x of [c.min, c.max]) { const si = toSIValue(x, c.unit); assert.ok((u.min === undefined || si >= u.min) && (u.max === undefined || si <= u.max + 1e-12), `${id} ${c.s} ${x}`); }
        assert.ok(holds(c, c.start) && fit(c, c.start) === c.start, `${id} ${c.s} starts off its slider`);
        for (const [name, x] of c.marks ?? []) assert.ok(holds(c, x) && Q[u.q].refValues.some((r) => r.value === x && r.unit === c.unit), `${name} is not a common value in the records`);
      }
    }
  });

  test("everything that can be set can be drawn, inside its frame", () => {
    for (const l of lives) {
      const all = spread(l);
      for (const v of all) for (const t of [0, 0.7, 3.1]) {
        const s = l.draw(v, t, l.keeps ? startOf(l) : undefined);
        const bad = s.search(/NaN|Infinity|undefined| (?:width|height|r|rx|ry)="-/); // a browser refuses a negative size
        if (bad >= 0) assert.fail(`${l.id} ${JSON.stringify(v)} ${s.slice(Math.max(0, bad - 60), bad + 20)}`);
        assert.ok(!/NaN|Infinity|undefined/.test(l.says(v)) && l.says(v).length > 20, l.says(v));
        for (const m of s.matchAll(/<text x="([-\d.]+)" y="([-\d.]+)"/g)) if (!(Number(m[1]) >= -1 && Number(m[1]) <= l.w + 1 && Number(m[2]) >= 8 && Number(m[2]) <= l.h)) assert.fail(`${l.id} text off the frame: ${m[0]} ${JSON.stringify(v)}`);
        if (l.handle) { const [x, y] = l.handle.at(v); assert.ok(x >= 0 && x <= l.w && y >= 0 && y <= l.h, `${l.id} handle ${x} ${y} ${JSON.stringify(v)}`); }
      }
      if (l.handle) { const v = startOf(l), back = l.handle.drag(...l.handle.at(v), v); for (const c of l.controls) near(back[c.s], v[c.s], 1e-9); }
      for (const g of l.guesses) for (const u of [0.13, 0.5, 0.91]) { // on the way from one answer to the next
        const v = Object.fromEntries(l.controls.map((c) => [c.s, c.whole ? g.from[c.s] : clear(c, g.from[c.s] + (g.to[c.s] - g.from[c.s]) * u)]));
        assert.ok(!/NaN|Infinity|undefined/.test(l.draw(v, 1.3, l.keeps ? g.from : undefined) + l.says(v)), `${l.id} ${JSON.stringify(v)}`);
      }
      for (const g of l.guesses) for (const v of [g.from, g.to]) for (const c of l.controls) assert.ok(holds(c, v[c.s]), `${l.id} ${c.s} = ${v[c.s]}`);
    }
  });

  test("the drawings agree with the calculator over the whole of their sliders", () => {
    for (const l of lives) {
      assert.deepEqual(Object.keys(l.finds), l.entries, l.id);
      for (const id of l.entries) {
        const all = spread(l).map((v): [Values, number] => [v, l.finds[id](v)]), size = Math.max(...all.map(([, x]) => (Number.isFinite(x) ? Math.abs(x) : 0)));
        for (const [v, x] of all) {
          const roots = found(id, l, v), at = `${l.id} ${id} ${JSON.stringify(v)}`;
          if (Number.isFinite(x)) assert.ok(roots.some((r) => Math.abs(r - x) <= 1e-6 * Math.abs(x) + 1e-9 * size), `${at}: ${x}, not ${roots}`);
          else assert.equal(roots.length, 0, at);
        }
      }
    }
  });

  test("a drawing can show the worked example of its equation's source, unless it says that it cannot", () => {
    for (const l of lives) for (const id of l.entries) {
      const ex = E[id].example;
      if (!ex) continue;
      const out = l.controls.filter((c) => { const given = c.s === ex.find ? ex.answer : ex.given[c.s]; return given && !holds(c, fromSIValue(toSIValue(...given), c.unit)); });
      assert.ok(l.beyond?.includes(id) ? out.length : !out.length, `${id}: ${out.map((c) => c.s)}`);
    }
  });
}
