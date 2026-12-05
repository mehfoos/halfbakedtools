// The background worker: runs the CAD engine (OpenCascade through occt-wasm) away from the page.
// Plain JavaScript, pasted by main.ts into a worker started from a blob (so the page's security policy binds it),
// after samples.js and a line defining OCCT_BASE, the address of the engine files served by this site.
/* global OCCT_BASE, makeSample */
let k = null, model = null, heap = null;
const faceCache = new Map();
const post = (m, t) => self.postMessage(m, t || []);
const v3 = (o) => [o.x, o.y, o.z];
const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
// 3x4 row-major rigid placements, as the engine gives them.
function mul(a, b) {
  const r = new Array(12);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) r[i * 4 + j] = a[i * 4] * b[j] + a[i * 4 + 1] * b[4 + j] + a[i * 4 + 2] * b[8 + j];
    r[i * 4 + 3] = a[i * 4] * b[3] + a[i * 4 + 1] * b[7] + a[i * 4 + 2] * b[11] + a[i * 4 + 3];
  }
  return r;
}
const xf = (M, p) => [0, 1, 2].map((i) => M[i * 4] * p[0] + M[i * 4 + 1] * p[1] + M[i * 4 + 2] * p[2] + M[i * 4 + 3]);
const xd = (M, d) => [0, 1, 2].map((i) => M[i * 4] * d[0] + M[i * 4 + 1] * d[1] + M[i * 4 + 2] * d[2]);
const facesOf = (p) => { if (!faceCache.has(p.id)) faceCache.set(p.id, k.getSubShapes(p.shape, "face")); return faceCache.get(p.id); };

// Reads STEP text: a tree of names, one mesh per distinct part, and each placed copy of a part with its placement.
function readStep(text) {
  const t0 = performance.now();
  const doc = k.importXCAFFromSTEP(text);
  const t1 = performance.now();
  const parts = new Map(), instances = []; let nodeId = 0, tris = 0;
  function part(proto, info) {
    if (parts.has(proto)) return parts.get(proto);
    const shape = info.shapeHandle;
    const mesh = shape != null ? k.meshShape(shape, { linearDeflection: 0.01, angularDeflection: 0.5, relative: true }) : null;
    const p = { id: parts.size, name: info.name, color: info.hasColor ? info.color : null, shape, mesh };
    if (mesh) tris += mesh.triangleCount;
    parts.set(proto, p); return p;
  }
  function walk(label, m, inherited) {
    const info = doc.getLabelInfo(label), ref = doc.getReferredLabel(label), proto = ref ?? label;
    const pinfo = ref != null ? doc.getLabelInfo(ref) : info;
    const world = mul(m, doc.getLocation(label));
    const color = pinfo.hasColor ? pinfo.color : info.hasColor ? info.color : inherited;
    const name = info.name && !info.name.startsWith("=>") ? info.name : pinfo.name || info.name;
    const node = { id: nodeId++, name: name || "(no name)", children: [] };
    const kids = doc.getChildren(proto);
    if (kids.length) for (const c of kids) node.children.push(walk(c, world, color));
    else { const p = part(proto, pinfo); instances.push({ node: node.id, part: p.id, matrix: world, color: color ?? p.color }); }
    return node;
  }
  const tree = doc.getRoots().map((r) => walk(r, ID, null));
  return { doc, tree, parts: [...parts.values()], instances, tris, times: { importMs: t1 - t0, meshMs: performance.now() - t1 } };
}

function open(text, tDecode) {
  if (model) { try { model.doc.close(); } catch { /* already closed */ } model = null; faceCache.clear(); }
  model = readStep(text);
  // Exact envelope: each placed part's exact bounding box (surface extrema, not the triangles).
  const t1 = performance.now();
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const ins of model.instances) {
    const p = model.parts[ins.part]; if (p.shape == null) continue;
    const placed = k.transform(p.shape, ins.matrix), b = k.getBoundingBox(placed);
    mn = [Math.min(mn[0], b.xmin), Math.min(mn[1], b.ymin), Math.min(mn[2], b.zmin)];
    mx = [Math.max(mx[0], b.xmax), Math.max(mx[1], b.ymax), Math.max(mx[2], b.zmax)];
  }
  const parts = model.parts.map((p) => p.mesh ? { id: p.id, positions: p.mesh.positions, normals: p.mesh.normals, indices: p.mesh.indices,
    groups: p.mesh.faceGroups ? Array.from(p.mesh.faceGroups).filter((_, i) => i % 3 !== 2) : null,
    groupFace: p.mesh.faceGroupsIndexed ? Array.from(p.mesh.faceGroupsIndexed) : null } : { id: p.id });
  const transfer = []; for (const p of parts) if (p.positions) transfer.push(p.positions.buffer, p.normals.buffer, p.indices.buffer);
  return { msg: { type: "model", tree: model.tree, parts, instances: model.instances.map((i) => ({ part: i.part, node: i.node, matrix: i.matrix, color: i.color })),
    tris: model.tris, heapMB: heap ? heap.buffer.byteLength / 1048576 : null, times: { decodeMs: tDecode, ...model.times, envMs: performance.now() - t1 }, envelope: { min: mn, max: mx } }, transfer };
}

function pick(instance, face) {
  const ins = model.instances[instance], p = model.parts[ins.part], f = facesOf(p)[face], M = ins.matrix;
  const out = { type: "picked", kind: k.surfaceType(f), area: k.getSurfaceArea(f) };
  const d = k.surfaceData(f);
  if (d.kind === "cylinder") {
    // Full turn = hole or shaft; part turn = arc. Concave (a hole, an inside corner) when the point just inside the
    // surface, towards the axis, is outside the material.
    const uv = k.uvBounds(f), full = uv.uMax - uv.uMin > 2 * Math.PI - 1e-6;
    const P = v3(k.pointOnSurface(f, (uv.uMin + uv.uMax) / 2, (uv.vMin + uv.vMax) / 2)), L = v3(d.location), A = v3(d.axis);
    const t = (P[0] - L[0]) * A[0] + (P[1] - L[1]) * A[1] + (P[2] - L[2]) * A[2], C = L.map((x, i) => x + t * A[i]);
    const Q = P.map((x, i) => x + (C[i] - x) * 0.02);
    const material = k.containsPoint(p.shape, { x: Q[0], y: Q[1], z: Q[2] }, 1e-7);
    Object.assign(out, { radius: d.radius, full, angleDeg: (uv.uMax - uv.uMin) * 180 / Math.PI, length: uv.vMax - uv.vMin, concave: !material, axis: xd(M, A), centre: xf(M, C) });
  } else if (d.kind === "plane") out.normal = xd(M, v3(d.normal));
  else if (d.kind === "sphere") out.radius = d.radius;
  else if (d.kind === "cone") { out.semiAngleDeg = d.semiAngle * 180 / Math.PI; out.refRadius = d.refRadius; }
  else if (d.kind === "torus") { out.majorRadius = d.majorRadius; out.minorRadius = d.minorRadius; }
  return out;
}

self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      const t0 = performance.now();
      const { OcctKernel } = await import(OCCT_BASE + "index.js");
      const { default: factory } = await import(OCCT_BASE + "occt-wasm.js");
      k = await OcctKernel.init({ createModule: (o = {}) => Promise.resolve(factory(o)).then((mod) => { heap = { get buffer() { return mod.HEAP32.buffer; } }; return mod; }) });
      post({ type: "ready", req: m.req, ms: performance.now() - t0 });
    } else if (m.type === "open") {
      const t0 = performance.now(); let text = new TextDecoder().decode(m.bytes); const tDecode = performance.now() - t0;
      const r = open(text, tDecode); text = null; post({ ...r.msg, req: m.req }, r.transfer);
    } else if (m.type === "sample") {
      const t0 = performance.now(); const text = makeSample(k, m.which); const tMake = performance.now() - t0;
      const r = open(text, 0); r.msg.times.makeMs = tMake; r.msg.stepBytes = text.length; post({ ...r.msg, req: m.req }, r.transfer);
    } else if (m.type === "pick") post({ ...pick(m.instance, m.face), req: m.req });
    else if (m.type === "distance") {
      const a = model.instances[m.a], b = model.instances[m.b];
      const fa = k.transform(facesOf(model.parts[a.part])[m.fa], a.matrix), fb = k.transform(facesOf(model.parts[b.part])[m.fb], b.matrix);
      post({ type: "distance", req: m.req, value: k.distanceBetween(fa, fb) });
    }
  } catch (err) { post({ type: "error", req: m.req, message: String((err && err.message) || err) }); }
};
