import { test } from "node:test";
import assert from "node:assert/strict";
import { placeTip } from "./tip.ts";
import { icon, ICON_NAMES } from "./icons.ts";

const view = { width: 400, height: 300 };

test("placeTip: above the control and centred when there is room", () => {
  const at = placeTip({ left: 100, top: 100, width: 28, height: 28 }, { width: 60, height: 20 }, view);
  assert.deepEqual(at, { left: 84, top: 74, above: true });
});

test("placeTip: below the control when there is no room above", () => {
  const at = placeTip({ left: 100, top: 10, width: 28, height: 28 }, { width: 60, height: 20 }, view);
  assert.deepEqual(at, { left: 84, top: 44, above: false });
});

test("placeTip: kept inside the window at both sides", () => {
  assert.equal(placeTip({ left: 2, top: 100, width: 28, height: 28 }, { width: 80, height: 20 }, view).left, 6);
  assert.equal(placeTip({ left: 380, top: 100, width: 20, height: 28 }, { width: 80, height: 20 }, view).left, 314);
});

test("icons: every icon is hidden from screen readers and drawn in the text colour on a 24 x 24 grid", () => {
  for (const n of ICON_NAMES) {
    const s = icon(n);
    assert.match(s, /^<svg [^>]*aria-hidden="true"/, n);
    assert.match(s, /viewBox="0 0 24 24"/, n);
    assert.match(s, /stroke="currentColor" stroke-width="2"/, n);
    assert.doesNotMatch(s, /#[0-9a-f]{3,6}|rgb\(/i, `${n} must not carry its own colour`);
  }
  assert.throws(() => icon("nothing"));
});
