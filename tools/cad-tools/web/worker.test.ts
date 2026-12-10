// Runs the real worker code in Node, as the page does (samples.js + formats.js + worker.js pasted together),
// and checks reading, measuring, exporting and shrink-wrapping on the test models.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const here = (f: string) => readFileSync(new URL(f, import.meta.url), "utf8");
const occt = new URL("../../../node_modules/occt-wasm/dist/", import.meta.url).href;
const replies: any[] = [];
(globalThis as any).self = { postMessage: (m: any) => replies.push(m) };
const code = `const OCCT_BASE = ${JSON.stringify(occt)};\n${here("./samples.js")}\n${here("./formats.js")}\n${here("./worker.js")}`;
await import("data:text/javascript," + encodeURIComponent(code));
let req = 0;
async function call(msg: any) {
  msg.req = ++req; await (globalThis as any).self.onmessage({ data: msg });
  // A model arrives in steps (tree, then batches of meshes, then the timings): put them together as the page does.
  const mine = replies.filter((x) => x.req === msg.req), r = mine.find((x) => x.type !== "progress");
  if (r.type === "error") throw new Error(r.message);
  const tree = mine.find((x) => x.stage === "tree");
  if (tree) {
    Object.assign(r, { tree: tree.tree, instances: tree.instances, parts: tree.parts.map((p: any) => ({ ...p })) });
    for (const b of mine.filter((x) => x.stage === "meshes")) for (const m of b.parts) Object.assign(r.parts[m.id], m);
    assert.deepEqual(r.envelope, tree.envelope);
  }
  return r;
}
const close = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);
await call({ type: "init" });

test("cad-tools worker: reads the assembly with its tree, envelope and parts", async () => {
  const m = await call({ type: "sample", which: "assembly" });
  assert.equal(m.tree[0].name, "Test assembly");
  assert.deepEqual(m.tree[0].children.map((c: any) => c.name), ["Base plate", "Pin 1", "Pin 2", "Pin 3", "Pin 4"]);
  const E = m.envelope; close(E.max[0] - E.min[0], 100); close(E.max[1] - E.min[1], 60); close(E.max[2] - E.min[2], 20);
  assert.equal(m.instances.length, 5);
});

test("cad-tools worker: a picked hole gives its diameter, and the part its volume", async () => {
  const m = await call({ type: "sample", which: "plate" });
  const p = m.parts[0]; let found = null;
  for (const f of new Set(p.groupFace as number[])) { const r = await call({ type: "pick", instance: 0, face: f }); if (r.kind === "cylinder" && r.full && Math.abs(r.radius - 4) < 1e-9) found = r; }
  assert.ok(found, "the Ø8 blind hole was found"); assert.equal(found.concave, true); close(found.length, 5);
  close(found.part.volume, 57617.699, 1e-3);
});

test("cad-tools worker: exact box along turned axes (rounded corners counted exactly)", async () => {
  await call({ type: "sample", which: "plate" });
  const c = Math.cos(Math.PI / 6), s = Math.sin(Math.PI / 6);
  const r = await call({ type: "boxAlong", axes: [[c, s, 0], [-s, c, 0], [0, 0, 1]], keep: [0] });
  // The plate is a 90 x 50 rectangle grown by its R5 corners: width along a direction at 30 degrees, exactly.
  close(r.max[0] - r.min[0], 2 * (45 * c + 25 * s) + 10, 1e-6); close(r.max[1] - r.min[1], 2 * (45 * s + 25 * c) + 10, 1e-6); close(r.max[2] - r.min[2], 10, 1e-6);
});

test("cad-tools worker: a second file is added beside the first, moved, saved together, and kept through shrink-wrap's undo", async () => {
  await call({ type: "sample", which: "plate" });
  const all = (n: number) => Array.from({ length: n }, (_, i) => i);
  const ex = { format: "step", unit: "mm", schema: "AP214", names: "keep", colours: false, colourOf: {}, minSize: 0, removeShare: 0, holeMax: 0, tolerance: 0.01 };
  const plate = (await call({ type: "export", options: { ...ex, keep: [0] } })).bytes;
  let m = await call({ type: "add", bytes: plate.slice() });
  assert.equal(m.instances.length, 2); assert.equal(m.tree.length, 2);
  close(m.envelope.min[0], 0); close(m.envelope.max[0], 205); // 100 + a 5% gap + 100
  // Second file: turned 90 degrees about Z and lifted 50 mm.
  const r = await call({ type: "place", file: 1, matrix: [0, -1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 50] });
  assert.equal(r.matrices.length, 1);
  close(r.envelope.min[0], -60); close(r.envelope.max[0], 100); close(r.envelope.max[1], 100); close(r.envelope.max[2], 60);
  const saved = (await call({ type: "export", options: { ...ex, keep: all(2) } })).bytes;
  const back = await call({ type: "open", bytes: saved });
  assert.equal(back.tree.length, 1); assert.equal(back.tree[0].name, "Combined assembly"); assert.equal(back.instances.length, 2);
  [0, 1, 2].forEach((i) => { close(back.envelope.min[i], r.envelope.min[i]); close(back.envelope.max[i], r.envelope.max[i]); });
  // Shrink-wrap, then back: both files and the placement return.
  await call({ type: "sample", which: "plate" }); await call({ type: "add", bytes: plate.slice() });
  const w = await call({ type: "wrap", mode: "solid", keep: all(2) });
  assert.equal(w.instances.length, 1);
  const u = await call({ type: "unwrap" });
  assert.equal(u.instances.length, 2); close(u.envelope.max[0], 205);
});

test("cad-tools worker: distance and angle between two faces", async () => {
  await call({ type: "sample", which: "plate" });
  const faces = [];
  for (let f = 0; f < 20; f++) { try { const r = await call({ type: "pick", instance: 0, face: f }); if (r.kind === "plane" && Math.abs(Math.abs(r.normal[2]) - 1) < 1e-9) faces.push(f); } catch { break; } }
  assert.equal(faces.length, 3, "top, bottom and the blind hole's floor");
  const r = await call({ type: "pair", a: { instance: 0, face: faces[0] }, b: { instance: 0, face: faces[1] } });
  assert.ok([5, 10].some((d) => Math.abs(r.distance - d) < 1e-6), `distance ${r.distance}`); close(r.angleDeg, 0);
});

test("cad-tools worker: export to STEP removes small holes and parts and renames, keeping the structure", async () => {
  const m = await call({ type: "sample", which: "assembly" });
  const base = { keep: m.instances.map((_: any, i: number) => i), format: "step", unit: "mm", schema: "AP214", names: "numbered", colours: true, colourOf: {}, minSize: 0, removeShare: 0, holeMax: 6, tolerance: 0.01 };
  const r = await call({ type: "export", options: base });
  assert.equal(r.holes, 4); assert.equal(r.removedParts, 0);
  const text = new TextDecoder().decode(r.bytes);
  assert.match(text, /PRODUCT\('Part 1'/); assert.doesNotMatch(text, /Base plate|Pin 1/); assert.match(text, /FILE_NAME\('',/);
  const back = await call({ type: "open", bytes: r.bytes });
  assert.equal(back.tree[0].name, "Assembly 1"); assert.equal(back.tree[0].children.length, 5);
  const small = await call({ type: "export", options: { ...base, holeMax: 0, names: "keep", minSize: 30 } });   // pins: diagonal about 21 mm
  assert.equal(small.removedParts, 4);
});

test("cad-tools worker: STL and GLB exports are written", async () => {
  const m = await call({ type: "sample", which: "assembly" });
  const o = { keep: [0, 1], format: "stl", unit: "mm", schema: "AP214", names: "keep", colours: true, colourOf: {}, minSize: 0, removeShare: 0, holeMax: 0, tolerance: 0.01 };
  const stl = await call({ type: "export", options: o });
  assert.equal(stl.size, 84 + 50 * new DataView(stl.bytes.buffer).getUint32(80, true));
  const glb = await call({ type: "export", options: { ...o, format: "glb" } });
  assert.equal(new TextDecoder().decode(glb.bytes.slice(0, 4)), "glTF");
  assert.ok(m.instances.length === 5);
});

test("cad-tools worker: filled solid fuses the parts; outer skin keeps the faces it is given", async () => {
  const m = await call({ type: "sample", which: "assembly" });
  const solid = await call({ type: "wrap", mode: "solid", keep: m.instances.map((_: any, i: number) => i) });
  assert.equal(solid.wrap.solids, 1); assert.equal(solid.tree[0].name, "Filled solid");
  const E = solid.envelope; close(E.max[2] - E.min[2], 20);
  await call({ type: "sample", which: "plate" });
  const skin = await call({ type: "wrap", mode: "skin", visible: [[0, 0], [0, 1], [0, 2]], sewTol: 0.01 });
  assert.equal(skin.wrap.faces, 3); assert.equal(skin.tree[0].name, "Outer skin");
});

test("cad-tools worker: face groups are in triangles and cover the mesh; coarser STL detail gives a smaller file", async () => {
  const m = await call({ type: "sample", which: "plate" });
  const p = m.parts[0], tris = p.indices.length / 3; let sum = 0;
  for (let i = 1; i < p.groups.length; i += 2) sum += p.groups[i];
  assert.equal(sum, tris);
  const o = { keep: [0], format: "stl", unit: "mm", schema: "AP214", names: "keep", colours: true, colourOf: {}, minSize: 0, removeShare: 0, holeMax: 0 };
  const fine = await call({ type: "export", options: { ...o, tolerance: 0.002 } }), coarse = await call({ type: "export", options: { ...o, tolerance: 0.2 } });
  assert.ok(coarse.size < fine.size, `${coarse.size} < ${fine.size}`);
});

test("cad-tools worker: filling the closed housing gives one 60 mm cube with the hidden part gone", async () => {
  const m = await call({ type: "sample", which: "housing" });
  assert.equal(m.instances.length, 2);
  const r = await call({ type: "wrap", mode: "solid", keep: [0, 1] });
  assert.equal(r.wrap.solids, 1); assert.equal(r.instances.length, 1);
  const back = await call({ type: "export", options: { keep: [0], format: "stl", unit: "mm", schema: "AP214", names: "keep", colours: true, colourOf: {}, minSize: 0, removeShare: 0, holeMax: 0, tolerance: 0.01 } });
  assert.equal(new DataView(back.bytes.buffer).getUint32(80, true), 12, "a cube: 12 triangles");
});

test("cad-tools worker: a model arrives tree first, then meshes biggest first; repeated parts are read once", async () => {
  replies.length = 0;
  const m = await call({ type: "sample", which: "bolts2000" });
  const mine = replies.filter((x) => x.req === req);
  assert.equal(mine[0].stage, "tree", "the tree comes first");
  assert.equal(mine.at(-1).type, "model", "the timings come last");
  assert.equal(m.parts.length, 2); assert.equal(m.instances.length, 2001);
  assert.equal(mine.find((x) => x.stage === "meshes").parts[0].id, m.instances[0].part, "the base plate (biggest) is meshed first");
  const E = m.envelope; close(E.max[0] - E.min[0], 1500, 1e-3); close(E.max[2] - E.min[2], 21, 1e-3);
});

test("cad-tools worker: small parts in a big model get fewer triangles", async () => {
  const m = await call({ type: "sample", which: "stress500" });
  assert.ok(m.tris < 150000, `${m.tris} triangles (relative meshing gave 260,000)`);
});
