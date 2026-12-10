// The background worker: runs the CAD engine (OpenCascade through occt-wasm) away from the page.
// Plain JavaScript, pasted by main.ts into a worker started from a blob (so the page's security policy binds it),
// after a line defining OCCT_BASE (in Node tests, where the engine's files are; empty on the page, which hands over
// the engine as blob addresses and bytes in the init message), samples.js and formats.js.
/* global OCCT_BASE, makeSample, binaryStl, nameMaker, scrubStepHeader */
let k = null, model = null, heap = null;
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
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const boxVol = (b) => (b.xmax - b.xmin) * (b.ymax - b.ymin) * (b.zmax - b.zmin);

// ---------- reading
// A STEP file becomes: a tree of nodes (each with its own placement relative to its parent), one entry per distinct
// part (its exact shape and one triangle mesh), and one instance per placed copy of a part (with its full placement).
// Several files can be read into one model: each file's roots join the tree, and each file has its own placement
// (files[f].place, applied on top of the file's own positions: instance matrix = place x base).
function readStep(text, into) {
  const t0 = performance.now();
  const doc = k.importXCAFFromSTEP(text);
  const t1 = performance.now();
  const m = into ?? { docs: [], tree: [], parts: [], instances: [], files: [], nextNode: 0 };
  m.docs.push(doc);
  const file = m.files.length, parts = new Map(), instances = m.instances;
  function part(proto, info) {
    if (parts.has(proto)) return parts.get(proto);
    const p = { id: m.parts.length, name: info.name, color: info.hasColor ? info.color : null, shape: info.shapeHandle, faces: null, props: null, defeatured: new Map() };
    parts.set(proto, p); m.parts.push(p); return p;
  }
  function walk(label, mat, inherited) {
    const info = doc.getLabelInfo(label), ref = doc.getReferredLabel(label), proto = ref ?? label;
    const pinfo = ref != null ? doc.getLabelInfo(ref) : info;
    const local = doc.getLocation(label), world = mul(mat, local);
    const color = pinfo.hasColor ? pinfo.color : info.hasColor ? info.color : inherited;
    const name = info.name && !info.name.startsWith("=>") ? info.name : pinfo.name || info.name;
    const node = { id: m.nextNode++, name: name || "(no name)", local, children: [] };
    const kids = doc.getChildren(proto);
    if (kids.length) for (const c of kids) node.children.push(walk(c, world, color));
    else { const p = part(proto, pinfo); node.part = p.id; node.instance = instances.length; instances.push({ node: node.id, part: p.id, base: world, matrix: world, file, color: color ?? p.color, diag: 0 }); }
    return node;
  }
  const roots = doc.getRoots().map((r) => walk(r, ID, null));
  for (const r of roots) r.file = file;
  m.tree.push(...roots); m.files.push({ place: ID, roots });
  m.times = { importMs: t1 - t0, treeMs: performance.now() - t1 };
  return m;
}
function closeModel() {
  if (!model) return;
  for (const d of [...model.docs, ...(model.prev?.docs ?? [])]) { try { d.close(); } catch { /* already closed */ } }
  model = null;
}
/** Exact box of the given instances (each placed part's exact bounding box), or of all; also sets each one's size. */
function envelopeOf(list = model.instances) {
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const ins of list) {
    const p = model.parts[ins.part]; if (p.shape == null) continue;
    const placed = k.transform(p.shape, ins.matrix), b = k.getBoundingBox(placed); k.release(placed);
    ins.box = b; ins.diag = Math.hypot(b.xmax - b.xmin, b.ymax - b.ymin, b.zmax - b.zmin);
    p.size = Math.max(p.size || 0, ins.diag);
    mn = [Math.min(mn[0], b.xmin), Math.min(mn[1], b.ymin), Math.min(mn[2], b.zmin)];
    mx = [Math.max(mx[0], b.xmax), Math.max(mx[1], b.ymax), Math.max(mx[2], b.zmax)];
  }
  return { min: mn, max: mx };
}
/** Sets file f's placement (3x4) and moves its parts. */
function setPlace(f, place) {
  model.files[f].place = place;
  for (const ins of model.instances) if (ins.file === f) ins.matrix = mul(place, ins.base);
}

/**
 * Reads a STEP file (into = add it to the open model) and sends the model in steps, so the page can show it while
 * it is still being drawn: first the tree, placements and exact envelope ("progress", stage "tree"), then the
 * parts' triangles in batches, biggest parts first ("progress", stage "meshes"), and last the timings (returned,
 * sent by the caller). An added file is placed beside the rest (along X, with a gap of 5% of the model's length).
 * Triangles: deflection 1% of the part's own size, but never finer than 0.05% of the whole model's size, so small
 * parts in a big assembly get fewer triangles (measuring always uses the exact surfaces, not the triangles).
 */
function open(text, tDecode, req, add = false) {
  if (add && model) {
    const before = envelopeOf(), n = model.instances.length;
    readStep(text, model);
    const f = model.files.length - 1, mine = model.instances.slice(n), E = envelopeOf(mine);
    if (mine.length && isFinite(before.max[0])) setPlace(f, [1, 0, 0, before.max[0] + 0.05 * (before.max[0] - before.min[0]) - E.min[0], 0, 1, 0, 0, 0, 0, 1, 0]);
  } else { closeModel(); model = readStep(text); }
  return emit(tDecode, req);
}
function emit(tDecode, req) {
  const t1 = performance.now();
  const envelope = envelopeOf(), mn = envelope.min, mx = envelope.max, envMs = performance.now() - t1;
  const instances = model.instances.map((x) => ({ part: x.part, node: x.node, matrix: x.matrix, color: x.color, diag: x.diag }));
  post({ type: "progress", stage: "tree", req, tree: model.tree, parts: model.parts.map((p) => ({ id: p.id, name: p.name })), instances, envelope,
    files: model.files.map((f) => ({ place: f.place, roots: f.roots.map((r) => r.id) })) });
  const t2 = performance.now(), D = Math.hypot(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]) || 1;
  const order = model.parts.filter((p) => p.shape != null).sort((a, b) => (b.size || 0) - (a.size || 0));
  let batch = [], transfer = [], tBatch = performance.now(), tris = 0;
  const flush = () => { if (batch.length) post({ type: "progress", stage: "meshes", req, parts: batch }, transfer); batch = []; transfer = []; tBatch = performance.now(); };
  for (const p of order) {
    // Each part keeps the deflection it was first meshed with (the engine keeps a shape's finest triangles anyway).
    p.deflection ??= Math.max(0.01 * (p.size || D), 0.0005 * D);
    const m = k.meshShape(p.shape, { linearDeflection: p.deflection, angularDeflection: 0.5, relative: false });
    tris += m.triangleCount;
    const positions = new Float32Array(m.positions), normals = new Float32Array(m.normals), indices = new Uint32Array(m.indices);
    batch.push({ id: p.id, positions, normals, indices,
      // faceGroups holds [first index, index count, hash] per face; the page wants triangles, so divide by 3.
      groups: m.faceGroups ? Array.from(m.faceGroups).filter((_, i) => i % 3 !== 2).map((x) => x / 3) : null,
      groupFace: m.faceGroupsIndexed ? Array.from(m.faceGroupsIndexed) : null });
    transfer.push(positions.buffer, normals.buffer, indices.buffer);
    if (performance.now() - tBatch > 150) flush();
  }
  flush();
  return { type: "model", tris, heapMB: heap ? heap.buffer.byteLength / 1048576 : null,
    times: { decodeMs: tDecode, ...model.times, envMs, meshMs: performance.now() - t2 }, envelope, partCount: model.parts.length, instanceCount: instances.length };
}
/** Moves file f to a new placement; answers with the moved instances' matrices and the new exact envelope. */
function place(f, matrix) {
  setPlace(f, matrix);
  const envelope = envelopeOf();
  return { type: "placed", envelope, matrices: model.instances.map((x, i) => [i, x]).filter(([, x]) => x.file === f).map(([i, x]) => [i, x.matrix]) };
}

// ---------- measuring
const facesOf = (p) => (p.faces ??= k.getSubShapes(p.shape, "face"));
function cylinderInfo(p, f) {
  // Full turn = hole or shaft; part turn = arc. Concave (a hole, an inside corner) when a point just inside the
  // surface, 2% of the way towards the axis, is outside the material.
  const d = k.surfaceData(f), uv = k.uvBounds(f), full = uv.uMax - uv.uMin > 2 * Math.PI - 1e-6;
  const P = v3(k.pointOnSurface(f, (uv.uMin + uv.uMax) / 2, (uv.vMin + uv.vMax) / 2)), L = v3(d.location), A = v3(d.axis);
  const t = dot([P[0] - L[0], P[1] - L[1], P[2] - L[2]], A), C = L.map((x, i) => x + t * A[i]);
  const Q = P.map((x, i) => x + (C[i] - x) * 0.02);
  const concave = !k.containsPoint(p.shape, { x: Q[0], y: Q[1], z: Q[2] }, 1e-7);
  return { radius: d.radius, full, concave, angleDeg: (uv.uMax - uv.uMin) * 180 / Math.PI, length: uv.vMax - uv.vMin, axis: A, centre: C };
}
function partProps(p) {
  if (!p.props) {
    const solid = k.getSubShapes(p.shape, "solid").length > 0;
    p.props = { solid, volume: solid ? k.getVolume(p.shape) : null, area: k.getSurfaceArea(p.shape), com: solid ? v3(k.getCenterOfMass(p.shape)) : null };
  }
  return p.props;
}
function pick(instance, face) {
  const ins = model.instances[instance], p = model.parts[ins.part], f = facesOf(p)[face], M = ins.matrix;
  const out = { type: "picked", kind: k.surfaceType(f), area: k.getSurfaceArea(f) };
  const d = k.surfaceData(f);
  if (d.kind === "cylinder") { const c = cylinderInfo(p, f); Object.assign(out, c, { axis: xd(M, c.axis), centre: xf(M, c.centre) }); }
  else if (d.kind === "plane") out.normal = xd(M, v3(d.normal));
  else if (d.kind === "sphere") out.radius = d.radius;
  else if (d.kind === "cone") { out.semiAngleDeg = d.semiAngle * 180 / Math.PI; out.refRadius = d.refRadius; }
  else if (d.kind === "torus") { out.majorRadius = d.majorRadius; out.minorRadius = d.minorRadius; }
  const pp = partProps(p);
  out.part = { name: p.name, solid: pp.solid, volume: pp.volume, area: pp.area, com: pp.com ? xf(M, pp.com) : null };
  return out;
}
function direction(sel) {
  const ins = model.instances[sel.instance], p = model.parts[ins.part], f = facesOf(p)[sel.face], d = k.surfaceData(f);
  if (d.kind === "plane") return { kind: "normal", v: xd(ins.matrix, v3(d.normal)) };
  if (d.kind === "cylinder" || d.kind === "cone") return { kind: "axis", v: xd(ins.matrix, v3(d.axis)) };
  return null;
}
function pair(a, b) {
  const fa = model.instances[a.instance], fb = model.instances[b.instance];
  const A = k.transform(facesOf(model.parts[fa.part])[a.face], fa.matrix), B = k.transform(facesOf(model.parts[fb.part])[b.face], fb.matrix);
  const out = { type: "pair", distance: k.distanceBetween(A, B) };
  k.release(A); k.release(B);
  const da = direction(a), db = direction(b);
  if (da && db) {
    const c = Math.min(1, Math.abs(dot(da.v, db.v)));
    // Between two lines (normal or axis) the angle is taken as 0 to 90 degrees. A plane and an axis: the axis' angle to the plane.
    let deg = Math.acos(c) * 180 / Math.PI;
    if (da.kind !== db.kind) deg = 90 - deg;
    out.angleDeg = deg; out.angleOf = da.kind === db.kind ? (da.kind === "normal" ? "between the two flat faces" : "between the two axes") : "between the axis and the flat face";
  }
  return out;
}

/**
 * Exact box of the kept placed parts along three unit axes (rows of a rotation, from minbox.ts on the page): each
 * part is turned so the axes become X, Y and Z, and its exact bounding box taken, as for the envelope.
 */
function boxAlong(axes, keep) {
  const R = [...axes[0], 0, ...axes[1], 0, ...axes[2], 0];
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const i of keep) {
    const ins = model.instances[i], p = model.parts[ins.part]; if (p.shape == null) continue;
    const placed = k.transform(p.shape, mul(R, ins.matrix)), b = k.getBoundingBox(placed); k.release(placed);
    mn = [Math.min(mn[0], b.xmin), Math.min(mn[1], b.ymin), Math.min(mn[2], b.zmin)];
    mx = [Math.max(mx[0], b.xmax), Math.max(mx[1], b.ymax), Math.max(mx[2], b.zmax)];
  }
  return { type: "boxAlong", min: mn, max: mx };
}

// ---------- exporting
function holeFaces(p, maxDia) {
  return facesOf(p).filter((f) => { if (k.surfaceType(f) !== "cylinder") return false; const c = cylinderInfo(p, f); return c.full && c.concave && 2 * c.radius <= maxDia + 1e-9; });
}
function shapeFor(p, holeMax, stats) {
  if (!(holeMax > 0)) return p.shape;
  if (!p.defeatured.has(holeMax)) {
    const faces = holeFaces(p, holeMax); let s = p.shape;
    if (faces.length) { try { s = k.defeature(p.shape, faces, 1e-4); p.defeatured.set(holeMax, { s, n: faces.length }); } catch { p.defeatured.set(holeMax, { s, n: 0, failed: true }); } }
    else p.defeatured.set(holeMax, { s, n: 0 });
  }
  const r = p.defeatured.get(holeMax);
  if (stats && !stats.seen.has(p.id)) { stats.seen.add(p.id); stats.holes += r.n; if (r.failed) stats.failed++; }
  return r.s;
}
function exportFile(o) {
  const keep = new Set(o.keep), stats = { seen: new Set(), holes: 0, failed: 0 };
  // Remove the smallest parts (by the diagonal of their exact box): those under o.minSize, then a share of the rest.
  let kept = o.keep.map((i) => model.instances[i]).filter((x) => !(x.diag < o.minSize));
  if (o.removeShare > 0) { kept.sort((a, b) => a.diag - b.diag); kept = kept.slice(Math.floor(o.removeShare * kept.length)); }
  keep.clear(); for (const x of kept) keep.add(model.instances.indexOf(x));
  const removedParts = o.keep.length - keep.size;
  const name = o.names === "keep" ? (n) => n : nameMaker(o.names, (n) => crypto.getRandomValues(new Uint8Array(n)));
  const colour = (p) => (o.colours ? (o.colourOf[p.id] ?? p.color ?? undefined) : undefined);
  if (o.format === "stl") {
    const meshes = [];
    for (const i of keep) { const ins = model.instances[i], p = model.parts[ins.part]; if (p.shape == null) continue;
      // A copy, because the engine keeps a shape's finest triangles and would ignore a coarser setting.
      const c = k.copy(shapeFor(p, o.holeMax, stats)), m = k.meshShape(c, { linearDeflection: o.tolerance, angularDeflection: 0.5, relative: true }); k.release(c);
      meshes.push({ positions: m.positions, indices: m.indices, matrix: ins.matrix }); }
    return { bytes: binaryStl(meshes), removedParts, holes: stats.holes, holeFailures: stats.failed, kept: keep.size };
  }
  const doc = k.createXCAFDocument();
  try {
    doc.setLengthUnit("mm");
    const protos = new Map();
    const partLabel = (p) => { if (!protos.has(p.id)) protos.set(p.id, doc.addShape(o.format === "glb" ? k.copy(shapeFor(p, o.holeMax, stats)) : shapeFor(p, o.holeMax, stats), { name: name(o.names === "keep" ? p.name || "Part" : "Part"), color: colour(p) })); return protos.get(p.id); };
    const build = (node) => {
      if (node.part != null) { const p = model.parts[node.part]; return keep.has(node.instance) && p.shape != null ? partLabel(p) : null; }
      const kids = node.children.map((c) => [c, build(c)]).filter(([, l]) => l != null);
      if (!kids.length) return null;
      const asm = doc.addShape(k.makeCompound([]), { assembly: true, name: name(o.names === "keep" ? node.name : "Assembly") });
      for (const [c, l] of kids) doc.addReference(asm, l, { matrix: c.local });
      return asm;
    };
    // Several files, or a moved file: one top assembly holding each file's roots at their placements.
    const isId = (M) => M.every((x, i) => Math.abs(x - ID[i]) < 1e-12);
    if (model.files.length > 1 || model.files.some((f) => !isId(f.place))) {
      const top = doc.addShape(k.makeCompound([]), { assembly: true, name: name(o.names === "keep" ? "Combined assembly" : "Assembly") });
      for (const f of model.files) for (const r of f.roots) { const l = build(r); if (l != null) doc.addReference(top, l, { matrix: mul(f.place, r.local) }); }
    } else for (const r of model.tree) build(r);
    let bytes;
    if (o.format === "glb") {
      const typical = kept.map((x) => x.diag).sort((a, b) => a - b)[Math.floor(kept.length / 2)] || 1;
      bytes = doc.exportGLTF({ linearDeflection: o.tolerance * typical, angularDeflection: 0.5 });
    } else {
      let text = doc.exportSTEP({ unit: o.unit, schema: o.schema });
      if (o.names !== "keep") text = scrubStepHeader(text);
      bytes = new TextEncoder().encode(text);
    }
    return { bytes, removedParts, holes: stats.holes, holeFailures: stats.failed, kept: keep.size };
  } finally { doc.close(); }
}

// ---------- shrink-wrap
function stepOf(shape, label) {
  const doc = k.createXCAFDocument();
  try { doc.setLengthUnit("mm"); doc.addShape(shape, { name: label, color: [0.62, 0.66, 0.72] }); return doc.exportSTEP(); } finally { doc.close(); }
}
function wrapSkin(visible, sewTol) {
  // Outer skin: only the faces seen from outside (found by the page), placed, then sewn together where they meet.
  const faces = visible.map(([i, f]) => { const ins = model.instances[i]; return k.transform(facesOf(model.parts[ins.part])[f], ins.matrix); });
  let shape = k.makeCompound(faces), sewn = false;
  if (sewTol > 0) { try { shape = k.sew(faces, sewTol); sewn = true; } catch { /* keep the loose faces */ } }
  return { text: stepOf(shape, "Outer skin"), faces: faces.length, sewn };
}
function wrapSolid(keepIds) {
  // Filled solid: every kept solid placed and fused into one, then each result solid keeps only its outer shell
  // (so internal voids and enclosed parts disappear); solids lying inside another are dropped.
  const solids = []; let skipped = 0;
  for (const i of keepIds) { const ins = model.instances[i], p = model.parts[ins.part]; if (p.shape == null) continue;
    const placed = k.transform(p.shape, ins.matrix), ss = k.getSubShapes(placed, "solid"); if (!ss.length) skipped++; solids.push(...ss); }
  if (!solids.length) throw new Error("No solids to fill: the shown parts are surfaces only.");
  const fused = solids.length > 1 ? k.fuseAll(solids) : solids[0];
  let result = k.getSubShapes(fused, "solid").map((s) => {
    const shells = k.getSubShapes(s, "shell");
    if (shells.length < 2) return s;
    const outer = shells.reduce((a, sh) => { const v = boxVol(k.getBoundingBox(sh)); return !a || v > a.v ? { sh, v } : a; }, null).sh;
    return k.makeSolid(outer);
  });
  result = result.filter((s, i) => { const v = v3(k.vertexPosition(k.getSubShapes(s, "vertex")[0])); return !result.some((o, j) => j !== i && boxVol(k.getBoundingBox(o)) > boxVol(k.getBoundingBox(s)) && k.containsPoint(o, { x: v[0], y: v[1], z: v[2] }, 1e-7)); });
  const shape = result.length === 1 ? result[0] : k.makeCompound(result);
  return { text: stepOf(shape, "Filled solid"), solids: result.length, skipped };
}

// ---------- messages
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") {
      const t0 = performance.now();
      // The engine's modules: blob addresses made by engine-boot.js (page), or files under OCCT_BASE (Node tests).
      const engineUrl = (name) => (m.urls ? m.urls[name] : OCCT_BASE + name);
      // The single-file copy pastes the engine into the worker as self.OCCT_ENGINE (pages/offline.astro).
      const { OcctKernel, factory } = self.OCCT_ENGINE ?? { OcctKernel: (await import(engineUrl("index.js"))).OcctKernel, factory: (await import(engineUrl("occt-wasm.js"))).default };
      // With the WebAssembly bytes handed over (wasmBinary), the engine fetches nothing.
      k = await OcctKernel.init({ createModule: (o = {}) => Promise.resolve(factory(m.wasm ? { ...o, wasmBinary: m.wasm, locateFile: (f) => f } : o)).then((mod) => { heap = { get buffer() { return mod.HEAP32.buffer; } }; return mod; }) });
      post({ type: "ready", req: m.req, ms: performance.now() - t0 });
    } else if (m.type === "open") {
      const t0 = performance.now(); const text = new TextDecoder().decode(m.bytes); const tDecode = performance.now() - t0;
      post({ ...open(text, tDecode, m.req), req: m.req });
    } else if (m.type === "sample") {
      const t0 = performance.now(); const text = makeSample(k, m.which); const tMake = performance.now() - t0;
      const r = open(text, 0, m.req); r.times.makeMs = tMake; r.stepBytes = text.length; post({ ...r, req: m.req });
    } else if (m.type === "pick") post({ ...pick(m.instance, m.face), req: m.req });
    else if (m.type === "pair") post({ ...pair(m.a, m.b), req: m.req });
    else if (m.type === "boxAlong") post({ ...boxAlong(m.axes, m.keep), req: m.req });
    else if (m.type === "export") { const r = exportFile(m.options); post({ type: "exported", req: m.req, ...r, size: r.bytes.length }, [r.bytes.buffer]); }
    else if (m.type === "wrap") {
      const t0 = performance.now();
      const w = m.mode === "skin" ? wrapSkin(m.visible, m.sewTol) : wrapSolid(m.keep);
      // The model before wrapping is kept (with its files and placements) for "Back to the original".
      const prev = model.prev ?? model;
      if (model.prev) for (const d of model.docs) { try { d.close(); } catch { /* closed */ } }
      model = readStep(w.text); model.prev = prev;
      const r = emit(0, m.req); post({ ...r, req: m.req, wrap: { ...w, text: undefined, ms: performance.now() - t0 } });
    } else if (m.type === "unwrap") {
      if (!model?.prev) throw new Error("Nothing to go back to.");
      const prev = model.prev; model.prev = null; for (const d of model.docs) { try { d.close(); } catch { /* closed */ } }
      model = prev; post({ ...emit(0, m.req), req: m.req });
    } else if (m.type === "add") {
      const t0 = performance.now(); const text = new TextDecoder().decode(m.bytes);
      if (model?.prev) { const p = model.prev; model.prev = null; for (const d of p.docs) { try { d.close(); } catch { /* closed */ } } }
      post({ ...open(text, performance.now() - t0, m.req, true), req: m.req });
    } else if (m.type === "place") post({ ...place(m.file, m.matrix), req: m.req });
  } catch (err) { post({ type: "error", req: m.req, message: String((err && err.message) || err) }); }
};
