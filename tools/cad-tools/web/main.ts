import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
// @ts-nocheck: browser glue ported from the Phase 0 test; the CAD maths lives in the worker.
import workerSrc from "./worker.js?raw";
import samplesSrc from "./samples.js?raw";
const $ = id => document.getElementById(id);
const log = (s) => { $("log").textContent += s + "\n"; };
const fmt = (v, d = 3) => (Math.abs(v) < 1e-12 ? 0 : v).toFixed(d);
// ---------- three.js view
const canvas = $("view");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf7f5ea);
const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1e6); camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.zoomToCursor = true; controls.screenSpacePanning = true;
scene.add(new THREE.HemisphereLight(0xffffff, 0x666655, 2.2)); const dl = new THREE.DirectionalLight(0xffffff, 1.4); camera.add(dl); dl.position.set(1, 2, 3); scene.add(camera);
const root = new THREE.Group(); scene.add(root);
let edgesOn = true; const edgeGroup = new THREE.Group(); scene.add(edgeGroup);
function resize() { const r = canvas.parentElement.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); }
new ResizeObserver(resize).observe(canvas.parentElement);
(function loop() { requestAnimationFrame(loop); controls.update(); renderer.render(scene, camera); })();
let box = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
function view(dir) {
  const c = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2 || 1;
  const vf = THREE.MathUtils.degToRad(camera.fov / 2), hf = Math.atan(Math.tan(vf) * camera.aspect); const d = r / Math.sin(Math.min(vf, hf)) * 1.05;
  const v = new THREE.Vector3(...dir).normalize();
  camera.up.set(0, 0, 1); if (Math.abs(v.z) > 0.99) camera.up.set(0, 1, 0);
  camera.position.copy(c).addScaledVector(v, d); camera.near = d / 1000; camera.far = d * 100; camera.updateProjectionMatrix();
  controls.target.copy(c); controls.update();
}
$("fit").onclick = () => view(camera.position.clone().sub(controls.target).toArray());
$("iso").onclick = () => view([1, -1, 0.8]); $("front").onclick = () => view([0, -1, 0]); $("top").onclick = () => view([0, 0, 1]); $("vright").onclick = () => view([1, 0, 0]);
$("edges").onclick = () => { edgesOn = !edgesOn; edgeGroup.visible = edgesOn; };
// ---------- worker (started from a blob, so the page's security policy binds it)
const OCCT_BASE = new URL(`${import.meta.env.BASE_URL}tools/cad-tools/vendor/occt/`, location.href).href;
const workerCode = `const OCCT_BASE = ${JSON.stringify(OCCT_BASE)};\n${samplesSrc}\n${workerSrc}`;
const worker = new Worker(URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" })), { type: "module" });
let req = 0; const waits = new Map();
const call = (msg, transfer) => new Promise((res, rej) => { msg.req = ++req; waits.set(req, { res, rej }); worker.postMessage(msg, transfer || []); });
worker.onmessage = (e) => { const m = e.data; const w = waits.get(m.req); if (!w) { if (m.type === "error") log("Error: " + m.message); return; } waits.delete(m.req); m.type === "error" ? w.rej(new Error(m.message)) : w.res(m); };
worker.onerror = (e) => { log("Worker failed: " + (e.message || e)); setStatus("The engine could not start in this browser."); };
const setStatus = s => $("status").textContent = s;
setStatus("Downloading and starting the CAD engine (about 21 MB; your browser keeps it for next time)…");
const tStart = performance.now();
call({ type: "init" }).then(() => {
  log(`Engine downloaded and started in ${fmt((performance.now() - tStart) / 1000, 2)} s`);
  setStatus("Engine ready. Open a STEP file, drop one on the page, or try a sample."); $("open").disabled = false; document.querySelectorAll(".sample").forEach((b) => (b.disabled = false));
}).catch((err) => { setStatus("The CAD engine could not start in this browser: " + err.message); log("Engine failed: " + err.message); });
// ---------- open
let current = null, mats = new Map();
async function openBytes(name, bytes, sample) {
  setStatus(`Reading ${name}…`); $("info").textContent = ""; clear();
  const t0 = performance.now();
  try {
    const m = sample ? await call({ type: "sample", which: sample }) : await call({ type: "open", bytes }, [bytes.buffer]);
    const tWorker = performance.now() - t0; const t1 = performance.now();
    build(m); const tBuild = performance.now() - t1;
    current = m;
    const s = box.getSize(new THREE.Vector3()), E = m.envelope;
    log(`${name}: ${m.times.makeMs ? `built ${fmt(m.times.makeMs / 1000, 2)} s (${(m.stepBytes / 1e6).toFixed(1)} MB of STEP), ` : ""}STEP read ${fmt(m.times.importMs / 1000, 2)} s, meshed ${fmt(m.times.meshMs / 1000, 2)} s, envelope ${fmt(m.times.envMs / 1000, 2)} s, drawing set up ${fmt(tBuild / 1000, 2)} s; total ${fmt((tWorker + tBuild) / 1000, 2)} s. ${m.parts.length} distinct parts, ${m.instances.length} placed, ${m.tris.toLocaleString()} triangles. Engine memory now ${m.heapMB ? m.heapMB.toFixed(0) + " MB (it only grows, so this is the peak so far)" : "not readable"}.` + memNote());
    $("info").innerHTML = `<b>Envelope</b> (exact, along the model axes, in mm):<br>${fmt(E.max[0] - E.min[0])} × ${fmt(E.max[1] - E.min[1])} × ${fmt(E.max[2] - E.min[2])}<br><small>From the drawn triangles: ${fmt(s.x)} × ${fmt(s.y)} × ${fmt(s.z)}</small>`;
    tree(m.tree); setStatus(`${name} open. Click a face to measure it.`);
    view([1, -1, 0.8]);
  } catch (err) { setStatus("Could not read the file: " + err.message); log("Failed: " + err.message + memNote()); }
}
function memNote() { const pm = performance.memory; return pm ? ` (page memory in use: ${(pm.usedJSHeapSize / 1e6).toFixed(0)} MB JavaScript; the engine's own memory is not included)` : ""; }
function clear() { for (const g of [root, edgeGroup]) while (g.children.length) { const o = g.children.pop(); o.geometry?.dispose(); } selectedMeshes.forEach(x => x.material.emissive?.setHex(0)); selected = []; }
let geos = [];
function build(m) {
  geos = m.parts.map(p => { if (!p.positions) return null; const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p.positions, 3)); g.setAttribute("normal", new THREE.BufferAttribute(p.normals, 3)); g.setIndex(new THREE.BufferAttribute(p.indices, 1)); g.computeBoundingSphere(); g.userData = p; return g; });
  const edgeGeos = new Map(); box = new THREE.Box3();
  m.instances.forEach((ins, i) => { const g = geos[ins.part]; if (!g) return;
    const c = ins.color || [0.62, 0.66, 0.72]; const key = c.join(","); if (!mats.has(key)) mats.set(key, new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace), metalness: 0.1, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    const mesh = new THREE.Mesh(g, mats.get(key).clone()); const M = ins.matrix;
    mesh.matrixAutoUpdate = false; mesh.matrix.set(M[0], M[1], M[2], M[3], M[4], M[5], M[6], M[7], M[8], M[9], M[10], M[11], 0, 0, 0, 1);
    mesh.userData = { instance: i, node: ins.node }; root.add(mesh); mesh.updateMatrixWorld(true);
    box.union(new THREE.Box3().setFromObject(mesh));
    if (!edgeGeos.has(ins.part)) edgeGeos.set(ins.part, new THREE.EdgesGeometry(g, 25));
    const ln = new THREE.LineSegments(edgeGeos.get(ins.part), edgeMat); ln.matrixAutoUpdate = false; ln.matrix.copy(mesh.matrix); ln.userData.node = ins.node; edgeGroup.add(ln);
  });
}
const edgeMat = new THREE.LineBasicMaterial({ color: 0x222233 });
// ---------- tree
function tree(nodes) {
  const ul = $("tree"); ul.innerHTML = "";
  const byNode = new Map(); root.children.forEach(o => { (byNode.get(o.userData.node) || byNode.set(o.userData.node, []).get(o.userData.node)).push(o); }); edgeGroup.children.forEach(o => byNode.get(o.userData.node)?.push(o));
  const objs = n => n.children.length ? n.children.flatMap(objs) : (byNode.get(n.id) || []);
  const add = (n, parent, depth) => { const li = document.createElement("li"); const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = true;
    cb.onchange = () => { objs(n).forEach(o => o.visible = cb.checked); li.querySelectorAll("input").forEach(x => x.checked = cb.checked); };
    li.append(cb, " " + n.name); parent.append(li);
    if (n.children.length && depth < 6) { const sub = document.createElement("ul"); li.append(sub); n.children.slice(0, 300).forEach(c => add(c, sub, depth + 1)); if (n.children.length > 300) { const more = document.createElement("li"); more.textContent = `… and ${n.children.length - 300} more (test page shows the first 300)`; sub.append(more); } } };
  nodes.forEach(n => add(n, ul, 0));
}
// ---------- picking and measuring
const ray = new THREE.Raycaster(); let selected = [], selectedMeshes = [];
let down = null, distMode = false; $("dist").onclick = () => { distMode = !distMode; $("dist").textContent = "Distance: " + (distMode ? "on" : "off"); }; canvas.addEventListener("pointerdown", e => down = [e.clientX, e.clientY]);
canvas.addEventListener("pointerup", async e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || !current) return;
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
  const hit = ray.intersectObjects(root.children.filter(o => o.visible), false)[0];
  if (!hit) return;
  const p = hit.object.geometry.userData; const tri = hit.faceIndex; let face = -1;
  if (p.groups) for (let i = 0; i < p.groupFace.length; i++) { const s = p.groups[i * 2], n = p.groups[i * 2 + 1]; if (tri >= s && tri < s + n) { face = p.groupFace[i]; break; } }
  if (face < 0) { $("measure").textContent = "No exact face found for that spot."; return; }
  const inst = hit.object.userData.instance;
  if (!e.shiftKey && !distMode) { selectedMeshes.forEach(x => x.material.emissive.setHex(0)); selected = []; selectedMeshes = []; }
  selected.push({ instance: inst, face }); selectedMeshes.push(hit.object); hit.object.material.emissive.setHex(0x223388);
  try {
    if (selected.length === 2) { const [a, b] = selected; const d = await call({ type: "distance", a: a.instance, fa: a.face, b: b.instance, fb: b.face }); $("measure").innerHTML = `<b>Minimum distance between the two faces:</b> ${fmt(d.value)} (exact)`; selected = []; return; }
    const m = await call({ type: "pick", instance: inst, face }); $("measure").innerHTML = describe(m);
  } catch (err) { $("measure").textContent = "Could not measure: " + err.message; }
});
function describe(m) {
  const kind = { plane: "Flat face", cylinder: "Cylindrical face", cone: "Conical face", sphere: "Spherical face", torus: "Toroidal face", bspline: "Free-form (B-spline) face", bezier: "Bézier face" }[m.kind] || `Face (${m.kind})`;
  let s = `<b>${kind}</b><br>Area: ${fmt(m.area)}`;
  if (m.kind === "cylinder") {
    const what = m.full ? (m.concave ? "Hole" : "Boss or shaft") : (m.concave ? "Concave arc (e.g. inside corner)" : "Convex arc (e.g. rounded edge)");
    s += `<br><b>${what}</b>: diameter ${fmt(2 * m.radius)}, radius ${fmt(m.radius)}` + (m.full ? `, length along axis ${fmt(m.length)}` : `, arc angle ${fmt(m.angleDeg, 2)}°, length ${fmt(m.length)}`) + `<br>Axis direction (${m.axis.map(v => fmt(v, 3)).join(", ")}) through (${m.centre.map(v => fmt(v)).join(", ")})`;
  } else if (m.kind === "plane") s += `<br>Normal (${m.normal.map(v => fmt(v, 3)).join(", ")})`;
  else if (m.radius) s += `<br>Radius ${fmt(m.radius)}`;
  if (m.kind === "torus") s += `<br>Radii ${fmt(m.majorRadius)} and ${fmt(m.minorRadius)}`;
  return s + "<br><small>Values from the exact CAD surface, not the drawing's triangles.</small>";
}
// ---------- inputs
$("open").onchange = async e => { $("facts").textContent = ""; const f = e.target.files[0]; if (f) openBytes(f.name, new Uint8Array(await f.arrayBuffer())); e.target.value = ""; };
document.querySelectorAll(".sample").forEach((b) => (b.onclick = () => { $("facts").textContent = "True values: " + b.dataset.facts; openBytes(b.textContent.trim(), null, b.dataset.sample); }));
const dz = document.body; dz.addEventListener("dragover", e => e.preventDefault()); dz.addEventListener("drop", async e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) openBytes(f.name, new Uint8Array(await f.arrayBuffer())); });
log(`Browser: ${navigator.userAgent}`); log(`Device memory hint: ${navigator.deviceMemory ?? "not reported"} GB, CPU threads: ${navigator.hardwareConcurrency ?? "?"}`);
