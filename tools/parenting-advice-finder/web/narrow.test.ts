import { test } from "node:test";
import assert from "node:assert/strict";
import { parse, toSearch, plan } from "./narrow.ts";
import { POINTS } from "./crying-0-3m.ts";

test("answers round-trip through the page address, and unknown values are ignored", () => {
  assert.deepEqual(parse("?focus=cope&seen=no"), { focus: "cope", seen: "no" });
  assert.deepEqual(parse("?focus=x&seen=maybe"), { focus: "", seen: "" });
  assert.equal(toSearch({ focus: "calm", seen: "" }), "?focus=calm");
  assert.equal(toSearch({ focus: "", seen: "" }), "");
});

test("no answers change nothing", () => {
  assert.deepEqual(plan({ focus: "", seen: "" }, POINTS), { first: [], highlight: [] });
});

test("a baby not yet seen moves 'When to get help' up and highlights H1", () => {
  const p = plan({ focus: "calm", seen: "no" }, POINTS);
  assert.deepEqual(p.first, ["soothing", "feeding", "help"]);
  assert.ok(p.highlight.includes("H1") && p.highlight.includes("S1"));
});

test("every highlighted point exists", () => {
  for (const focus of ["calm", "cope", "help"] as const) {
    const ids = new Set(POINTS.map((x) => x.id));
    for (const h of plan({ focus, seen: "no" }, POINTS).highlight) assert.ok(ids.has(h));
  }
});
