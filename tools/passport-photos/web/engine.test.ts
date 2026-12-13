import { test } from "node:test";
import assert from "node:assert/strict";
import { lowestBelowEyes, resample } from "./engine.ts";

test("chin: the point furthest below the eye line", () => {
  const pts = [{ x: 0, y: 10 }, { x: 5, y: 12 }, { x: 10, y: 11 }];
  assert.deepEqual(lowestBelowEyes(pts, { x: 0, y: 0 }, { x: 10, y: 0 }), { x: 5, y: 12 });
  // Head tilted 90 degrees (eyes one above the other, right eye lower): "below" points to -x.
  assert.deepEqual(lowestBelowEyes([{ x: -8, y: 0 }, { x: 3, y: 0 }], { x: 0, y: 0 }, { x: 0, y: 10 }), { x: -8, y: 0 });
});

test("mask resize", () => {
  assert.deepEqual([...resample(new Float32Array([0, 1]), 2, 1, 2, 1)], [0, 1]);
  const r = resample(new Float32Array([0, 1]), 2, 1, 4, 1);
  assert.deepEqual([...r], [0, 0.25, 0.75, 1]);
});
