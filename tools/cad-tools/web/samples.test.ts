// The engine, run in Node, must give the test models' known values (golden values: an engine upgrade must keep them).
import { test } from "node:test";
import assert from "node:assert/strict";
import { OcctKernel } from "occt-wasm";
import { makeSample } from "./samples.js";

const close = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
const k = await OcctKernel.init();
const read = (text: string) => { const d = k.importXCAFFromSTEP(text); const s = d.getLabelInfo(d.getRoots()[0]).shapeHandle; return s; };

test("cad-tools: the test plate reads back with its known size, volume and holes", () => {
  const s = read(makeSample(k, "plate"));
  const b = k.getBoundingBox(s);
  close(b.xmax - b.xmin, 100); close(b.ymax - b.ymin, 60); close(b.zmax - b.zmin, 10);
  // 100 × 60 × 10, less four R5 corners, four Ø6 and one Ø10 through holes, one Ø8 hole 5 deep
  close(k.getVolume(s), 60000 - 4 * (25 - 25 * Math.PI / 4) * 10 - 4 * 9 * Math.PI * 10 - 25 * Math.PI * 10 - 16 * Math.PI * 5, 1e-3);
  const cyl = k.getSubShapes(s, "face").map((f) => k.surfaceData(f)).filter((d) => d.kind === "cylinder").map((d) => (d as { radius: number }).radius).sort();
  assert.deepEqual(cyl.map((r) => Math.round(r * 1e6) / 1e6), [3, 3, 3, 3, 4, 5, 5, 5, 5, 5]);
});

test("cad-tools: a file saved in inches is read back in millimetres", () => {
  const text = makeSample(k, "inch");
  assert.match(text, /CONVERSION_BASED_UNIT\('INCH'/);
  const b = k.getBoundingBox(read(text));
  close(b.xmax - b.xmin, 100); close(b.zmax - b.zmin, 10);
});

test("cad-tools: the test assembly keeps its parts and names", () => {
  const d = k.importXCAFFromSTEP(makeSample(k, "assembly"));
  const root = d.getRoots()[0], kids = d.getChildren(root);
  assert.equal(d.getLabelInfo(root).name, "Test assembly");
  assert.equal(kids.length, 5);
  assert.deepEqual(kids.map((c) => d.getLabelInfo(d.getReferredLabel(c) ?? c).name), ["Base plate", "Pin 1", "Pin 2", "Pin 3", "Pin 4"]);
});
