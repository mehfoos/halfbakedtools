import { test } from "node:test";
import assert from "node:assert/strict";
import { EXERCISES, MUSCLES } from "./catalogue.ts";
import { DRAWN, levelsFor, muscleMapSvg } from "./musclemap.ts";

test("muscle maps draw every muscle group in at least one view", () => {
  const drawn = new Set([...DRAWN.front, ...DRAWN.back]);
  for (const m of MUSCLES) assert.ok(drawn.has(m.id), `${m.id} is not drawn`);
});

test("forearms (wrist and finger flexors) are drawn only in the front view", () => {
  assert.ok(DRAWN.front.includes("forearms"));
  assert.ok(!DRAWN.back.includes("forearms"));
});

test("muscle maps shade each group as the exercise counts it", () => {
  for (const e of EXERCISES) {
    const lv = levelsFor(e);
    for (const m of e.direct) assert.equal(lv[m], "direct", `${e.id} ${m}`);
    for (const m of e.indirect) assert.equal(lv[m], "indirect", `${e.id} ${m}`);
    for (const view of ["front", "back"] as const) {
      const svg = muscleMapSvg(lv, view, `${e.name} <test>`);
      assert.ok(!svg.includes("<test>"), "label is escaped");
      for (const m of DRAWN[view]) assert.ok(svg.includes(`data-muscle="${m}" data-level="${lv[m] ?? "none"}"`), `${e.id} ${view} ${m}`);
    }
  }
});
