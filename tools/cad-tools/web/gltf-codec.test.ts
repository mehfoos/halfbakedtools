// Compressed GLB files: Draco and meshopt, saving and opening, with the real encoders and decoders from node_modules.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { Document, WebIO } from "@gltf-transform/core";
import { KHRMeshQuantization } from "@gltf-transform/extensions";
import { MeshoptEncoder, MeshoptDecoder } from "meshoptimizer";
import { packGlb, unpackGlb, glbCompression, readGlb, writeGlb, DRACO_BITS } from "./gltf-codec.js";

const draco = createRequire(import.meta.url)("draco3dgltf");
await MeshoptEncoder.ready; await MeshoptDecoder.ready;
const deps = { dracoEncoder: await draco.createEncoderModule(), dracoDecoder: await draco.createDecoderModule(), meshoptEncoder: MeshoptEncoder, meshoptDecoder: MeshoptDecoder };

// A 0.1 x 0.06 x 0.01 m plate as the engine writes it: one piece per face, placed twice (two nodes, two meshes with the same data).
async function plateGlb() {
  const doc = new Document(), buf = doc.createBuffer(), mat = doc.createMaterial("grey").setBaseColorFactor([0.6, 0.65, 0.75, 1]);
  const [X, Y, Z] = [0.1, 0.06, 0.01];
  const faces: [number[][], number[]][] = [
    [[[0, 0, Z], [X, 0, Z], [X, Y, Z], [0, Y, Z]], [0, 0, 1]], [[[0, 0, 0], [0, Y, 0], [X, Y, 0], [X, 0, 0]], [0, 0, -1]],
    [[[0, 0, 0], [X, 0, 0], [X, 0, Z], [0, 0, Z]], [0, -1, 0]], [[[0, Y, 0], [0, Y, Z], [X, Y, Z], [X, Y, 0]], [0, 1, 0]],
    [[[0, 0, 0], [0, 0, Z], [0, Y, Z], [0, Y, 0]], [-1, 0, 0]], [[[X, 0, 0], [X, Y, 0], [X, Y, Z], [X, 0, Z]], [1, 0, 0]],
  ];
  const prims = faces.map(([q, n]) => doc.createPrimitive().setMaterial(mat)
    .setAttribute("POSITION", doc.createAccessor().setType("VEC3").setArray(new Float32Array(q.flat())).setBuffer(buf))
    .setAttribute("NORMAL", doc.createAccessor().setType("VEC3").setArray(new Float32Array([n, n, n, n].flat())).setBuffer(buf))
    .setIndices(doc.createAccessor().setType("SCALAR").setArray(new Uint16Array([0, 1, 2, 0, 2, 3])).setBuffer(buf)));
  const scene = doc.createScene();
  for (const [i, t] of [[0, 0], [1, 0.2]] as const) {
    const mesh = doc.createMesh(`Plate ${i + 1}`); prims.forEach((p) => mesh.addPrimitive(i === 0 ? p : p.clone().setAttribute("POSITION", p.getAttribute("POSITION")).setAttribute("NORMAL", p.getAttribute("NORMAL")).setIndices(p.getIndices())));
    scene.addChild(doc.createNode(`Plate ${i + 1}`).setMesh(mesh).setTranslation([t, 0, 0]));
  }
  return new WebIO().writeBinary(doc);
}
/** World-space triangles of a plain GLB, as [corner, corner, corner] lists. */
async function triangles(bytes: Uint8Array) {
  const doc = await new WebIO().registerExtensions([KHRMeshQuantization]).readBinary(bytes), out: number[][][] = [];
  for (const node of doc.getRoot().listNodes()) {
    const m = node.getMesh(); if (!m) continue; const w = node.getWorldMatrix();
    for (const p of m.listPrimitives()) {
      const pos = p.getAttribute("POSITION")!, ix = p.getIndices()!.getArray()!;
      const at = (i: number) => { const v = pos.getElement(i, []); return [0, 1, 2].map((r) => w[r] * v[0] + w[4 + r] * v[1] + w[8 + r] * v[2] + w[12 + r]); };
      for (let t = 0; t < ix.length; t += 3) out.push([at(ix[t]), at(ix[t + 1]), at(ix[t + 2])]);
    }
  }
  return out;
}
const key = (t: number[][], q = 1e-9) => t.map((v) => v.map((x) => Math.round(x / q)).join(",")).sort().join("|");

test("cad-tools glTF codec: meshopt keeps positions exactly and opens again", async () => {
  const plain = await plateGlb(), before = await triangles(plain);
  const { bytes, maxRound } = await packGlb(plain, "meshopt", deps);
  assert.equal(maxRound, 0);
  assert.deepEqual(glbCompression(bytes), { draco: false, meshopt: true });
  assert.deepEqual(readGlb(bytes).json.extensionsRequired.sort(), ["EXT_meshopt_compression", "KHR_mesh_quantization"], "8-bit normals need KHR_mesh_quantization");
  const back = await unpackGlb(bytes, deps);
  assert.deepEqual(glbCompression(back), { draco: false, meshopt: false });
  const after = await triangles(back);
  assert.equal(after.length, before.length);
  assert.deepEqual(after.map((t) => key(t)).sort(), before.map((t) => key(t)).sort(), "same triangles, exactly");
});

test("cad-tools glTF codec: Draco rounds positions within the stated bound and opens again", async () => {
  const plain = await plateGlb(), before = await triangles(plain);
  const { bytes, maxRound } = await packGlb(plain, "draco", deps);
  close(maxRound, 0.1 / (2 ** DRACO_BITS.POSITION - 1) / 2);
  assert.deepEqual(glbCompression(bytes), { draco: true, meshopt: false });
  const after = await triangles(await unpackGlb(bytes, deps));
  assert.equal(after.length, before.length);
  // Every corner lies within the bound of a corner of the original, and the boxes match within it.
  const corners = before.flat();
  let worst = 0;
  for (const v of after.flat()) worst = Math.max(worst, Math.min(...corners.map((c) => Math.max(...c.map((x, i) => Math.abs(x - v[i]))))));
  assert.ok(worst <= maxRound * 1.0001 + 1e-9, `worst rounding ${worst} > ${maxRound}`);
});

test("cad-tools glTF codec: tidying shares repeated meshes and joins the pieces of each", async () => {
  const { bytes } = await packGlb(await plateGlb(), "meshopt", deps);
  const j = readGlb(bytes).json;
  assert.equal(j.meshes.length, 1, "the two plates share one mesh");
  assert.equal(j.meshes[0].primitives.length, 1, "six faces joined into one piece");
  assert.deepEqual(j.nodes.map((n: any) => n.name).sort(), ["Plate 1", "Plate 2"]);
});

test("cad-tools glTF codec: opens files that use the newer KHR_meshopt_compression name", async () => {
  const { bytes } = await packGlb(await plateGlb(), "meshopt", deps);
  const { json, bin } = readGlb(bytes);
  const rename = (o: any) => { if (o?.extensions?.EXT_meshopt_compression) { o.extensions.KHR_meshopt_compression = o.extensions.EXT_meshopt_compression; delete o.extensions.EXT_meshopt_compression; } };
  json.bufferViews.forEach(rename); json.buffers.forEach(rename);
  json.extensionsUsed = json.extensionsUsed.map((e: string) => e.replace("EXT_", "KHR_")); json.extensionsRequired = json.extensionsRequired.map((e: string) => e.replace("EXT_", "KHR_"));
  const khr = writeGlb(json, bin);
  assert.deepEqual(glbCompression(khr), { draco: false, meshopt: true });
  assert.equal((await triangles(await unpackGlb(khr, deps))).length, 24);
});

test("cad-tools glTF codec: a plain file is opened as it is", async () => {
  const plain = await plateGlb();
  assert.equal(await unpackGlb(plain, deps), plain);
});
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) <= 1e-12 + 1e-9 * Math.abs(b), `${a} is not ${b}`);
