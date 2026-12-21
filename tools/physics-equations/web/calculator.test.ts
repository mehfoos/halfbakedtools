// The pure parts of the calculator: the address, the source's examples, graph limits and comparison curves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { CONSTANTS, ENTRIES, FAMILIES, QUANTITIES, byId } from "./records.ts";
import { buildGraph, compute, defaultState, exampleCheck, fitGraph, loadExample, readState, writeParams, type CalcData, type CalcState } from "./calculator.ts";

const data: CalcData = {
  ids: [], entries: byId(ENTRIES), quantities: byId(QUANTITIES), constants: byId(CONSTANTS), families: byId(FAMILIES), cites: {},
};
const E = data.entries;
const calculable = ENTRIES.filter((e) => e.form === "calculable");
const address = (id: string, st: CalcState, prefix = ""): string => {
  const p = new URLSearchParams();
  writeParams(data, E[id], st, p, prefix);
  return p.toString();
};
const graphOf = (id: string, st: CalcState) => {
  fitGraph(data, E[id], st);
  return buildGraph(data, E[id], st, compute(data, E[id], st));
};
const example = (id: string): CalcState => {
  const st = defaultState(data, E[id]);
  loadExample(E[id], st);
  return st;
};

test("an untouched calculator leaves the address empty", () => {
  for (const e of calculable) {
    const st = defaultState(data, e);
    fitGraph(data, e, st);
    assert.equal(address(e.id, st), "", e.id);
  }
});

test("every source example matches, and comes back from the address", () => {
  for (const e of calculable.filter((x) => x.example)) {
    const st = example(e.id);
    fitGraph(data, e, st);
    assert.equal(exampleCheck(e, st, compute(data, e, st))?.match, true, e.id);
    const back = readState(data, e, new URLSearchParams(address(e.id, st)));
    assert.equal(exampleCheck(e, back, compute(data, e, back))?.match, true, e.id);
  }
});

test("unknown, units, figures and graph settings survive the address, with a prefix", () => {
  const e = E["kinetic-energy"], st = defaultState(data, e);
  st.unknown = "m";
  st.values = { K: "4", v: "36" };
  st.units.K = "kJ";
  st.units.v = "km/h";
  st.sig = 6;
  Object.assign(st.graph, { x: "v", min: "1", max: "100", ymin: "0.1", ymax: "1e4", logX: true, logY: true, second: "K", secondVals: "1, 2", compare: true });
  const q = address(e.id, st, "kinetic-energy.");
  assert.match(q, /kinetic-energy\.find=m/);
  assert.deepEqual(readState(data, e, new URLSearchParams(q), "kinetic-energy."), st);
});

test("writing keeps other keys and drops what equals the default", () => {
  const e = E["escape-speed"], st = defaultState(data, e);
  st.consts.G = "6.6743e-11";
  const p = new URLSearchParams("order=subject&G=1&M=2");
  writeParams(data, e, st, p);
  assert.equal(p.toString(), "order=subject");
});

test("an address cannot ask for what the calculator does not offer", () => {
  const e = E["energy-conservation-gravity"];
  const st = readState(data, e, new URLSearchParams("find=m&M.unit=furlong&sig=99&graph.x=nope&graph.vary=nope&graph.compare=1"));
  const def = defaultState(data, e);
  assert.equal(st.unknown, def.unknown);
  assert.equal(st.units.M, def.units.M);
  assert.equal(st.sig, 4);
  assert.equal(st.graph.second, "");
  assert.equal(st.graph.compare, false);
});

test("graph limits come from the entered value, the allowed range or the visitor", () => {
  const st = example("kinetic-energy");
  assert.deepEqual([graphOf("kinetic-energy", st).from, graphOf("kinetic-energy", st).to], ["0", "20"]);
  // Force over mass shoots off near zero, so the graph starts a little way in.
  const f = example("newton-second-law-constant-mass");
  assert.equal(graphOf("newton-second-law-constant-mass", f).from, "4.8");
  st.graph.min = "5"; st.graph.max = "1";
  const bad = graphOf("kinetic-energy", st).graph;
  assert.ok(bad.kind === "text" && bad.warn);
  st.graph.min = "0"; st.graph.max = "10"; st.graph.logX = true;
  assert.equal(graphOf("kinetic-energy", st).graph.kind, "text");
});

test("a graph asks for the values it is missing", () => {
  const g = graphOf("kinetic-energy", defaultState(data, E["kinetic-energy"])).graph;
  assert.ok(g.kind === "text" || g.kind === "need");
});

test("the comparison draws both versions, one curve for each second value", () => {
  for (const id of ["kinetic-energy", "kinetic-energy-relativistic"]) {
    const st = example(id);
    st.graph.compare = true;
    st.graph.second = "m";
    st.graph.secondVals = "1, 2";
    st.graph.x = id === "kinetic-energy" ? "v" : "u";
    const g = graphOf(id, st).graph;
    assert.ok(g.kind === "plot", id);
    assert.equal(g.spec.series.length, 4, id);
  }
  const st = example("kinetic-energy");
  Object.assign(st.graph, { compare: true, x: "v", min: "0", max: "0.9" });
  st.units.v = "c";
  const g = graphOf("kinetic-energy", st).graph;
  assert.ok(g.kind === "plot");
  const [simple, full] = g.spec.series.map((s) => s.f(0.9));
  assert.ok(full > simple * 2, "the fuller version is far above the simple one at 0.9 c");
});
