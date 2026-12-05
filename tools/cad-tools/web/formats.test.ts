import { test } from "node:test";
import assert from "node:assert/strict";
import { binaryStl, nameMaker, scrubStepHeader } from "./formats.js";

test("cad-tools: binary STL has the right size, count and placed corners", () => {
  const m = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]), indices: new Uint32Array([0, 1, 2]), matrix: [1, 0, 0, 10, 0, 1, 0, 0, 0, 0, 1, 5] };
  const b = binaryStl([m, m]), dv = new DataView(b.buffer);
  assert.equal(b.length, 84 + 2 * 50);
  assert.equal(dv.getUint32(80, true), 2);
  assert.deepEqual([dv.getFloat32(84, true), dv.getFloat32(88, true), dv.getFloat32(92, true)], [0, 0, 1]);   // normal
  assert.deepEqual([dv.getFloat32(96, true), dv.getFloat32(100, true), dv.getFloat32(104, true)], [10, 0, 5]); // first corner, moved
});

test("cad-tools: anonymised names are numbered or random and never repeat", () => {
  const num = nameMaker("numbered");
  assert.deepEqual([num("Part"), num("Part"), num("Assembly")], ["Part 1", "Part 2", "Assembly 1"]);
  let i = 0; const seq = [1, 2, 3, 4, 1, 2, 3, 4, 5, 6, 7, 8];
  const rnd = nameMaker("random", (n: number) => Uint8Array.from({ length: n }, () => seq[i++]));
  assert.deepEqual([rnd("Part"), rnd("Part")], ["01020304", "05060708"]);
});

test("cad-tools: the STEP header's name, author and organisation are cleared", () => {
  const h = "FILE_NAME('Open CASCADE Shape Model','2026-12-05T02:38:32',('Author'),(\n    'Open CASCADE'),'Open CASCADE STEP processor 8.0','Open CASCADE 8.0'\n  ,'Unknown');";
  assert.equal(scrubStepHeader(h), "FILE_NAME('','2026-12-05T02:38:32',(''),(''),'Open CASCADE STEP processor 8.0','Open CASCADE 8.0'\n  ,'Unknown');");
});
