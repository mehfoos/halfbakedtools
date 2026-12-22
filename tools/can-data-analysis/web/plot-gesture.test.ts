import { test } from "node:test";
import assert from "node:assert/strict";
import { wheelAction, pinchView, shiftView } from "./plot-gesture.ts";

const w = (o: Partial<Parameters<typeof wheelAction>[0]>) => ({ deltaX: 0, deltaY: 0, deltaMode: 0, ctrlKey: false, metaKey: false, shiftKey: false, ...o });

test("a plain wheel scrolls the page, never the plot", () => {
  assert.deepEqual(wheelAction(w({ deltaY: 100 })), { kind: "page" });
  assert.deepEqual(wheelAction(w({ deltaY: -3, deltaMode: 1 })), { kind: "page" });
  // Mostly vertical with a little sideways drift: still the page.
  assert.deepEqual(wheelAction(w({ deltaY: 40, deltaX: 10 })), { kind: "page" });
});

test("Ctrl or ⌘ with the wheel (and a trackpad pinch) zooms the time axis", () => {
  const out = wheelAction(w({ deltaY: 100, ctrlKey: true }));
  assert.equal(out.kind, "zoom");
  assert.ok(out.kind === "zoom" && out.factor > 1.2 && out.factor < 1.3); // zoom out
  const inn = wheelAction(w({ deltaY: -100, metaKey: true }));
  assert.ok(inn.kind === "zoom" && Math.abs(inn.factor * (out.kind === "zoom" ? out.factor : 0) - 1) < 1e-12); // in and out cancel
  const pinch = wheelAction(w({ deltaY: -2, ctrlKey: true }));
  assert.ok(pinch.kind === "zoom" && pinch.factor < 1 && pinch.factor > 0.98); // small steps, smooth
  assert.deepEqual(wheelAction(w({ deltaX: 50, ctrlKey: true })), { kind: "page" });
});

test("Shift+wheel and a sideways swipe pan", () => {
  assert.deepEqual(wheelAction(w({ deltaY: 100, shiftKey: true })), { kind: "pan", px: 100 });
  assert.deepEqual(wheelAction(w({ deltaX: -100, shiftKey: true })), { kind: "pan", px: -100 });
  assert.deepEqual(wheelAction(w({ deltaX: 30, deltaY: 5 })), { kind: "pan", px: 30 });
  assert.deepEqual(wheelAction(w({ deltaX: 2, deltaMode: 1 })), { kind: "pan", px: 32 });
});

test("a pinch keeps the time under the fingers and scales the span by the finger distance", () => {
  const v0 = { t0: 0, t1: 100 };
  // Plot from 0 to 100 px: 1 px = 1 time unit. Fingers 20 px apart around 50, spread to 40 px: twice the zoom.
  assert.deepEqual(pinchView(v0, 0, 100, 50, 20, 50, 40), { t0: 25, t1: 75 });
  // Midpoint moves 10 px right with the same distance: a pan, the time at 50 is now under 60.
  assert.deepEqual(pinchView(v0, 0, 100, 50, 20, 60, 20), { t0: -10, t1: 90 });
  // Fingers almost together: the ratio is limited, never infinite.
  const v = pinchView(v0, 0, 100, 50, 20, 50, 0);
  assert.ok(Number.isFinite(v.t0) && Number.isFinite(v.t1) && v.t1 - v.t0 === 200);
});

test("pan buttons move the view by a fraction of its span", () => {
  assert.deepEqual(shiftView({ t0: 10, t1: 30 }, 0.25), { t0: 15, t1: 35 });
  assert.deepEqual(shiftView({ t0: 10, t1: 30 }, -0.25), { t0: 5, t1: 25 });
});
