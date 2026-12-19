// The page: wires the 3D view, the background CAD worker and the controls together. Browser only.
import * as THREE from "three";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { zipSync, unzipSync } from "fflate";
import { View, type Hit } from "./view.ts";
import { readMesh, MESH_EXT } from "./meshfiles.ts";
import { packGlb, unpackGlb, glbCompression } from "./codec-host.ts";
import { smallestBox, hull } from "./minbox.ts";
import { fitToSize, meshTolerance, partShareRemoved } from "./fit.ts";
import { engineFiles, frameTransport, directTransport, singleFile, type Transport } from "./engine-host.ts";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const fmt = (v: number, d = 3) => (Math.abs(v) < 1e-12 ? 0 : v).toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
const vec = (v: number[], d = 3) => `(${v.map((x) => fmt(x, d)).join(", ")})`;
const bytes = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e8 ? 0 : 1)} MB` : `${Math.max(1, Math.round(n / 1e3))} kB`);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Timings and engine messages go to the browser's console (developer tools), not the page.
const log = (s: string) => console.info(`[3D CAD] ${s}`);
const setStatus = (s: string) => { $("status").textContent = s; };
const view = new View($<HTMLCanvasElement>("view"));

// ---------- engine: runs in a locked-down frame (see engine-host.ts), or in the page in the single-file copy
const OCCT_BASE = new URL(`${import.meta.env.BASE_URL}tools/cad-tools/vendor/occt/`, location.href).href;
const ENGINE_PAGE = new URL(`${import.meta.env.BASE_URL}tools/cad-tools/engine/`, location.href).href;
const CODEC_PAGE = new URL(`${import.meta.env.BASE_URL}tools/cad-tools/codec/`, location.href).href;
let engine: Transport, req = 0, ready: Promise<void>;
const waits = new Map<number, { res: (m: any) => void; rej: (e: Error) => void; prog?: (m: any) => void }>();
function onReply(m: any) {
  if (m?.type === "engine-error") { log("Engine failed: " + m.message); for (const w of waits.values()) w.rej(new Error("The engine stopped: " + m.message)); waits.clear(); return; }
  const w = waits.get(m?.req); if (!w) return;
  if (m.type === "progress") { try { w.prog?.(m); } catch (err) { log("Drawing failed: " + err); } return; }
  waits.delete(m.req); m.type === "error" ? w.rej(new Error(m.message)) : w.res(m);
}
function startWorker() {
  engine = singleFile() ? directTransport(onReply) : frameTransport(ENGINE_PAGE, onReply);
  const t0 = performance.now();
  ready = engineFiles(OCCT_BASE).then((files) => call({ type: "init", files })).then(() => { log(`Engine downloaded and started in ${fmt((performance.now() - t0) / 1000, 2)} s`); });
  return ready;
}
function call(msg: any, transfer: Transferable[] = [], prog?: (m: any) => void): Promise<any> {
  return new Promise((res, rej) => { msg.req = ++req; waits.set(req, { res, rej, prog }); engine.send(msg, transfer); });
}
/**
 * Asks the engine for a model (open, sample, shrink-wrap) and draws it as it arrives: the tree, placements and
 * envelope first (the camera is placed then), then the parts in batches, biggest first. Returns the whole model.
 */
async function loadModel(msg: any): Promise<any> {
  let got: any = null, drawn = 0;
  const r = await call(msg, [], (p) => {
    if (p.stage === "tree") {
      got = p; model = p; meshMode = false; meshItems = [];
      const E = p.envelope;
      view.begin(p.instances, new THREE.Box3(new THREE.Vector3(...E.min), new THREE.Vector3(...E.max)));
      afterOpen(p.tree, p.instances.map((x: any, i: number) => ({ node: x.node, i })));
      showEnvelope(p); view.view([1, -1, 0.8], true); gridNote();
      setStatus(`Drawing ${p.parts.length.toLocaleString("en-GB")} parts…`);
    } else if (p.stage === "meshes") {
      view.addParts(p.parts); drawn += p.parts.length;
      setStatus(`Drawing parts: ${drawn.toLocaleString("en-GB")} of ${got.parts.length.toLocaleString("en-GB")}…`);
    }
  });
  model = { ...got, ...r }; return model;
}
// Long jobs can be stopped: the engine is ended and a new one started, and the last file is read again.
function stopWorker() { engine.stop(); for (const w of waits.values()) w.rej(new Error("Stopped.")); waits.clear(); }

// ---------- state
type Source = { name: string; bytes?: Uint8Array; sample?: string; size: number };
let source: Source | null = null, original: Source | null = null;
let model: any = null, meshMode = false;
let meshItems: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4 }[] = [];
const hidden = new Set<number>(), colourOf: Record<number, number[]> = {};
let selected = new Set<number>();
const nodeInstances = new Map<number, number[]>();

function busy(text: string | null, stoppable = false) {
  document.querySelectorAll<HTMLButtonElement>("[data-needs-model], .sample, #openLabel input").forEach((b) => (b.disabled = !!text));
  $("stop").hidden = !(text && stoppable);
  if (text) setStatus(text);
}
function memNote(m: any) { return m.heapMB ? ` Engine memory: ${m.heapMB.toFixed(0)} MB (the most it has used).` : ""; }

// ---------- opening
async function openSource(src: Source, keepAsOriginal = true) {
  if (keepAsOriginal) { added = []; places = []; }
  busy(`Reading ${src.name}…`, true); clearMeasure(); $("exportResult").innerHTML = ""; $("wrapResult").textContent = "";
  const t0 = performance.now();
  try {
    const ext = src.name.split(".").pop()!.toLowerCase();
    if (!src.sample && MESH_EXT.includes(ext)) {
      let b = src.bytes!, packedAs = "";
      if (ext === "glb") { const c = glbCompression(b); packedAs = [c.draco && "Draco", c.meshopt && "meshopt"].filter(Boolean).join(" and "); if (packedAs) { busy(`Unpacking ${packedAs} compression…`, true); b = await unpackGlb(CODEC_PAGE, b); } }
      const r = await readMesh(src.name, b.slice().buffer);
      meshMode = true; model = null; meshItems = r.items;
      view.showMeshes(r.items); afterOpen(r.tree, r.items.map((x, i) => ({ node: x.node, i })));
      const s = view.box.getSize(new THREE.Vector3());
      $("info").innerHTML = `<b>Envelope</b> (from the triangles, along the file's axes, in the file's units): ${fmt(s.x)} × ${fmt(s.y)} × ${fmt(s.z)}<br><span class="muted">Mesh file: no exact surfaces, so holes and arcs can't be measured; points measure to the drawn triangles.${packedAs ? ` Compressed with ${packedAs}, which may have rounded the positions.` : ""}</span>`;
      setMode("points");
      log(`${src.name}: read in ${fmt((performance.now() - t0) / 1000, 2)} s, ${r.items.length} meshes.`);
    } else {
      await ready;
      const m = await loadModel(src.sample ? { type: "sample", which: src.sample } : { type: "open", bytes: src.bytes!.slice() });
      log(`${src.name}: ${m.times.makeMs ? `built ${fmt(m.times.makeMs / 1000, 2)} s (${bytes(m.stepBytes)} of STEP), ` : ""}read ${fmt(m.times.importMs / 1000, 2)} s, envelope ${fmt(m.times.envMs / 1000, 2)} s, triangles ${fmt(m.times.meshMs / 1000, 2)} s; total ${fmt((performance.now() - t0) / 1000, 2)} s. ${m.parts.length} distinct parts, ${m.instances.length} placed, ${m.tris.toLocaleString("en-GB")} triangles.${memNote(m)}`);
      if (mode === "points") setMode("face");
      syncPlace();
    }
    source = src; if (keepAsOriginal) { original = src; $("undoWrap").hidden = true; }
    if (meshMode) { view.view([1, -1, 0.8], true); gridNote(); }
    busy(null);
    if (meshMode && ["t-wrap", "t-place"].some((id) => !$(id).classList.contains("off"))) showTab("t-measure");
    setStatus(`${src.name} open. ${meshMode ? "Click two points to measure between them." : "Click a face to measure it."}`);
    defaultTarget();
  } catch (err: any) { busy(null); setStatus(`Could not read ${src.name}: ${err.message}`); log(`Failed: ${err.message}`); }
}
function showEnvelope(m: any) {
  const E = m.envelope, s = view.box.getSize(new THREE.Vector3());
  $("info").innerHTML = `<b>Envelope</b> (exact, along the model's axes, mm): ${fmt(E.max[0] - E.min[0])} × ${fmt(E.max[1] - E.min[1])} × ${fmt(E.max[2] - E.min[2])}<br><span class="muted small">From the drawn triangles: ${fmt(s.x)} × ${fmt(s.y)} × ${fmt(s.z)}</span>`;
}
function afterOpen(tree: any[], inst: { node: number; i: number }[]) {
  $("boxInfo").textContent = ""; stopAnim(); views = []; drawViews(); $("animResult").textContent = "";
  hidden.clear(); selected = new Set(); for (const k of Object.keys(colourOf)) delete colourOf[+k];
  nodeInstances.clear();
  const byNode = new Map<number, number>(); for (const x of inst) byNode.set(x.node, x.i);
  const collect = (n: any): number[] => { const list = n.children?.length ? n.children.flatMap(collect) : byNode.has(n.id) ? [byNode.get(n.id)!] : []; nodeInstances.set(n.id, list); return list; };
  tree.forEach(collect);
  drawTree(tree);
  document.querySelectorAll<HTMLElement>("[data-cad-only]").forEach((e) => (e.hidden = meshMode));
  document.querySelectorAll<HTMLElement>("[data-mesh-only]").forEach((e) => (e.hidden = !meshMode));
}

// ---------- smallest rotated box: direction from the drawn triangles (minbox.ts), sizes exact from the engine
// (CAD files) or from the triangles (mesh files). Each part's hull corners are worked out once, then placed.
const hullCache = new WeakMap<THREE.BufferGeometry, number[][]>();
function shownCorners() {
  const out: number[] = [], v = new THREE.Vector3();
  for (const i of shownInstances()) {
    const x = view.insts[i], d = view.draws.get(x.part); if (!d) continue;
    let H = hullCache.get(d.geometry);
    if (!H) { const a = d.geometry.getAttribute("position"), pts: number[] = [];
      for (let j = 0; j < a.count; j++) pts.push(a.getX(j), a.getY(j), a.getZ(j));
      H = hull(pts)?.verts ?? Array.from({ length: a.count }, (_, j) => [a.getX(j), a.getY(j), a.getZ(j)]); hullCache.set(d.geometry, H); }
    for (const p of H) { v.set(p[0], p[1], p[2]).applyMatrix4(x.matrix); out.push(v.x, v.y, v.z); }
  }
  return out;
}
$("minBox").onclick = async () => {
  const keep = shownInstances(); if (!keep.length) { $("boxInfo").textContent = "No parts are shown."; return; }
  busy("Finding the smallest box…"); const t0 = performance.now();
  try {
    const pts = shownCorners(), b = smallestBox(pts);
    if (!b) { $("boxInfo").textContent = "Too few points to make a box."; return; }
    const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const along = async (axes: number[][]) => {
      if (!meshMode) { const r = await call({ type: "boxAlong", axes, keep }); return { min: r.min, size: [0, 1, 2].map((i) => r.max[i] - r.min[i]) }; }
      const min = axes.map((a) => { let m = Infinity; for (let j = 0; j < pts.length; j += 3) m = Math.min(m, a[0] * pts[j] + a[1] * pts[j + 1] + a[2] * pts[j + 2]); return m; });
      return { min, size: axes.map((a, i) => { let m = -Infinity; for (let j = 0; j < pts.length; j += 3) m = Math.max(m, a[0] * pts[j] + a[1] * pts[j + 1] + a[2] * pts[j + 2]); return m - min[i]; }) };
    };
    let rot = await along(b.axes), axes = b.axes;
    const flat = await along(I), vol = (s: number[]) => s[0] * s[1] * s[2];
    // The turned box is found from triangles; if the exact axis-aligned box is no bigger, show that one.
    if (vol(flat.size) <= vol(rot.size)) { rot = flat; axes = I; }
    view.showBox({ axes, min: rot.min, size: rot.size });
    const unit = meshMode ? "file units" : "mm", turned = axes !== I;
    $("boxInfo").innerHTML = `<b>Smallest rotated box</b> (${meshMode ? "from the triangles" : "exact sizes"}, ${unit}${keep.length < view.insts.length ? ", shown parts" : ""}): ${rot.size.map((x) => fmt(x)).join(" × ")}<br>Volume ${fmt(vol(rot.size), 0)}; the box along the model's axes: ${fmt(vol(flat.size), 0)}.`
      + (turned ? `<br><span class="muted small">Sides along ${axes.map((a) => vec(a, 4)).join(", ")}. The direction is found from the drawn triangles${meshMode ? "" : ", so it can be a little off the true best; the sizes are exact for that direction"}.</span>` : `<br><span class="muted small">No turned box found smaller than the box along the model's axes.</span>`);
    setStatus(`Smallest box found in ${fmt((performance.now() - t0) / 1000, 1)} s (dashed lines).`);
  } catch (err: any) { $("boxInfo").textContent = `Could not find the box: ${err.message}`; setStatus("Could not find the box."); }
  finally { busy(null); }
};

// ---------- saved views (camera and shown parts), a tour through them, a turntable, and a video of either
type Saved = { name: string; cam: { target: number[]; offset: number[] }; hidden: number[] };
let views: Saved[] = [], anim = 0, recorder: MediaRecorder | null = null;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
function drawViews() {
  const ol = $("views"); ol.textContent = "";
  views.forEach((v, i) => {
    const li = document.createElement("li"), name = document.createElement("input"), go = document.createElement("button"), del = document.createElement("button");
    name.value = v.name; name.size = 14; name.setAttribute("aria-label", "Name of this view"); name.oninput = () => (v.name = name.value);
    go.type = del.type = "button"; go.textContent = "Go"; del.textContent = "Delete";
    go.onclick = () => { stopAnim(); applyView(v, 700); };
    del.onclick = () => { views.splice(i, 1); drawViews(); };
    li.append(name, " ", go, " ", del); ol.append(li);
  });
}
function applyView(v: Saved, ms: number) {
  const h = new Set(v.hidden), all = view.instanceIds();
  hidden.clear(); for (const i of h) hidden.add(i);
  view.setVisible(new Set(all.filter((i) => !h.has(i))), true); view.setVisible(h, false); syncChecks();
  return view.goTo(v.cam, ms);
}
$("saveView").onclick = () => { views.push({ name: `View ${views.length + 1}`, cam: view.getCamera(), hidden: [...hidden] }); drawViews(); };
function stopAnim() {
  anim++; view.spin = 0; $("stopAnim").hidden = true;
  // One more frame first, so the video holds the last view to the end instead of stopping at the last movement.
  if (recorder) { const r = recorder; recorder = null; view.dirty = true; requestAnimationFrame(() => setTimeout(() => r.stop(), 100)); }
}
view.onInterrupt = () => { if (!$("stopAnim").hidden) stopAnim(); };
$("stopAnim").onclick = stopAnim;
function startRecording() {
  if (!$<HTMLInputElement>("record").checked) return;
  const type = typeof MediaRecorder === "undefined" ? undefined : ["video/webm;codecs=vp9", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
  if (!type || !view.canvas.captureStream) { $("animResult").textContent = "This browser can't record a video of the view."; return; }
  const chunks: Blob[] = [], ext = type.startsWith("video/mp4") ? "mp4" : "webm";
  const r = new MediaRecorder(view.canvas.captureStream(30), { mimeType: type, videoBitsPerSecond: 8e6 });
  r.ondataavailable = (e) => chunks.push(e.data);
  r.onstop = () => { const b = new Blob(chunks, { type: type.split(";")[0] }), url = URL.createObjectURL(b);
    $("animResult").innerHTML = `<b>Video</b> (${ext.toUpperCase()}): ${bytes(b.size)}<br><a class="button" download="3d-cad-views.${ext}" href="${url}">Download</a>`; };
  r.start(); recorder = r; $("animResult").textContent = "Recording…";
}
$("tour").onclick = async () => {
  if (!views.length) { $("animResult").textContent = "Save at least one view first."; return; }
  stopAnim(); const me = anim; $("stopAnim").hidden = false; startRecording();
  // Plays the views in order, each move taking 1.5 s with a 1 s pause; again and again, or once when recording.
  do { for (const v of views) { await applyView(v, 1500); if (anim !== me) return; await wait(1000); if (anim !== me) return; } } while (!recorder);
  stopAnim();
};
$("spin").onclick = async () => {
  stopAnim(); const me = anim; $("stopAnim").hidden = false;
  view.spin = (2 * Math.PI) / 12; // one turn in 12 s
  startRecording();
  if (recorder) { await wait(12000); if (anim === me) stopAnim(); }
};

// ---------- part tree: show/hide, select, isolate, colour
const LIMIT = 400;
function drawTree(tree: any[]) {
  const ul = $("tree"); ul.textContent = ""; let shown = 0;
  const add = (n: any, parent: HTMLElement) => {
    if (shown++ > LIMIT) return;
    const li = document.createElement("li"), cb = document.createElement("input"), name = document.createElement("button");
    cb.type = "checkbox"; cb.checked = true; cb.title = "Show or hide"; cb.dataset.node = String(n.id);
    cb.onchange = () => { const ins = nodeInstances.get(n.id) ?? []; ins.forEach((i) => (cb.checked ? hidden.delete(i) : hidden.add(i))); view.setVisible(new Set(ins), cb.checked); li.querySelectorAll<HTMLInputElement>("input[type=checkbox]").forEach((x) => (x.checked = cb.checked)); };
    name.type = "button"; name.className = "link"; name.textContent = n.name; name.onclick = () => select(new Set(nodeInstances.get(n.id) ?? []), n.name);
    li.append(cb, " ", name);
    if (n.part != null && !meshMode) {
      const c = document.createElement("input"); c.type = "color"; c.title = "Colour of this part (every copy)";
      const col = model.instances[nodeInstances.get(n.id)![0]]?.color ?? [0.62, 0.66, 0.72];
      c.value = "#" + col.map((x: number) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
      c.oninput = () => { const rgb = [1, 3, 5].map((i) => parseInt(c.value.slice(i, i + 2), 16) / 255); colourOf[n.part] = rgb; view.setColour(n.part, rgb); };
      li.append(" ", c);
    }
    parent.append(li);
    if (n.children?.length) { const sub = document.createElement("ul"); li.append(sub); n.children.forEach((c: any) => add(c, sub)); }
  };
  tree.forEach((n) => add(n, ul));
  if (shown > LIMIT) { const li = document.createElement("li"); li.textContent = `The list shows the first ${LIMIT} entries; every part is still drawn.`; ul.append(li); }
}
function select(ins: Set<number>, label: string) {
  selected = ins; view.highlight(ins);
  $("selection").textContent = ins.size ? `Selected: ${label} (${ins.size} placed part${ins.size === 1 ? "" : "s"}).` : "";
}
$("isolate").onclick = () => { if (!selected.size) return; const all = new Set(view.instanceIds());
  for (const i of all) (selected.has(i) ? hidden.delete(i) : hidden.add(i)); view.setVisible(selected, true); view.setVisible(new Set([...all].filter((i) => !selected.has(i))), false); syncChecks(); };
$("showAll").onclick = () => { hidden.clear(); view.setVisible(new Set(view.instanceIds()), true); syncChecks(); };
$("hideSel").onclick = () => { for (const i of selected) hidden.add(i); view.setVisible(selected, false); syncChecks(); };
function syncChecks() { document.querySelectorAll<HTMLInputElement>("#tree input[type=checkbox]").forEach((cb) => { const ins = nodeInstances.get(+cb.dataset.node!) ?? []; cb.checked = ins.some((i) => !hidden.has(i)); }); }
const shownInstances = () => view.instanceIds().filter((i) => !hidden.has(i));

// ---------- view controls
$("fit").onclick = () => view.fit();
for (const [id, d] of [["iso", [1, -1, 0.8]], ["front", [0, -1, 0]], ["back", [0, 1, 0]], ["top", [0, 0, 1]], ["bottom", [0, 0, -1]], ["vright", [1, 0, 0]], ["vleft", [-1, 0, 0]]] as const) $(id).onclick = () => view.view([...d]);
const toggle = (id: string, set: (on: boolean) => void) => { const b = $(id); b.onclick = () => { const on = b.getAttribute("aria-pressed") !== "true"; b.setAttribute("aria-pressed", String(on)); set(on); }; };
toggle("edges", (on) => view.setEdges(on));
toggle("grid", (on) => { view.setGrid(on); gridNote(); });
view.attachTriad(document.getElementById("triad") as unknown as SVGSVGElement);
function gridNote() { $("gridNote").textContent = view.grid.visible && view.gridStep ? `Grid squares: ${view.gridStep.toLocaleString("en-GB")}${meshMode ? " (file units)" : " mm"}` : ""; }
// Right-hand panel tabs (Measure, Section, Save, Shrink-wrap)
const tabs = [...document.querySelectorAll<HTMLButtonElement>(".tabs [data-tab]")];
function showTab(id: string) { for (const t of tabs) { const on = t.dataset.tab === id; t.setAttribute("aria-selected", String(on)); $(t.dataset.tab!).classList.toggle("off", !on); } }
tabs.forEach((t) => (t.onclick = () => showTab(t.dataset.tab!)));
const sec = () => view.section(($<HTMLInputElement>("secOn")).checked, +($<HTMLSelectElement>("secAxis")).value, +($<HTMLInputElement>("secAt")).value / 100, ($<HTMLInputElement>("secFlip")).checked);
for (const id of ["secOn", "secAxis", "secAt", "secFlip"]) $(id).addEventListener("input", sec);

// ---------- measuring
type Mode = "face" | "faces" | "points";
let mode: Mode = "face", picks: { instance: number; face: number; point: THREE.Vector3 }[] = [];
function setMode(m: Mode) { mode = m; document.querySelectorAll<HTMLInputElement>("input[name=mode]").forEach((r) => (r.checked = r.value === m)); clearMeasure(); }
document.querySelectorAll<HTMLInputElement>("input[name=mode]").forEach((r) => (r.onchange = () => setMode(r.value as Mode)));
function clearMeasure() { picks = []; view.mark([]); view.showPicked([]); $("measure").textContent = "Click the model."; }
let down: number[] | null = null;
view.canvas.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
view.canvas.addEventListener("pointerup", async (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || (!model && !meshMode)) return;
  const h = view.hit(e.clientX, e.clientY);
  if (!h) return;
  const inst = h.instance;
  select(new Set([inst]), partName(h));
  const face = meshMode ? -1 : view.faceOf(h.part, h.triangle);
  if (mode === "points") {
    picks.push({ instance: inst, face, point: h.point }); if (picks.length > 2) picks = picks.slice(-1);
    view.mark(picks.map((p) => p.point));
    if (picks.length === 2) { const d = picks[0].point.distanceTo(picks[1].point), v = picks[1].point.clone().sub(picks[0].point);
      $("measure").innerHTML = `<b>Between the two points:</b> ${fmt(d)}<br>Along X, Y, Z: ${vec(v.toArray())}<br><span class="muted small">Points lie on the drawn triangles, so this is approximate (within the drawing tolerance).</span>`; }
    else $("measure").textContent = "Click a second point.";
    return;
  }
  if (face < 0) { $("measure").textContent = "No exact face found there."; return; }
  if (mode === "face" && !e.shiftKey) picks = [];
  picks.push({ instance: inst, face, point: h.point }); if (picks.length > 2) picks = picks.slice(-1);
  view.showPicked(picks.map((p) => ({ instance: p.instance, face: p.face })));
  try {
    if (picks.length === 2) {
      const [a, b] = picks, r = await call({ type: "pair", a: { instance: a.instance, face: a.face }, b: { instance: b.instance, face: b.face } });
      $("measure").innerHTML = `<b>Minimum distance between the two faces:</b> ${fmt(r.distance)} mm` + (r.angleDeg != null ? `<br><b>Angle</b> ${r.angleOf}: ${fmt(r.angleDeg, 2)}°` : "") + `<br><span class="muted small">Exact, from the CAD surfaces.</span>`;
      picks = [];
    } else {
      const r = await call({ type: "pick", instance: inst, face });
      if (r.kind === "cylinder") view.showPicked([{ instance: inst, face }], { axis: r.axis, centre: r.centre, radius: r.radius, length: r.length });
      $("measure").innerHTML = describe(r) + (mode === "faces" ? `<br><span class="muted small">Now click a second face.</span>` : "");
    }
  } catch (err: any) { $("measure").textContent = "Could not measure: " + err.message; }
});
function partName(h: Hit) { return meshMode ? `mesh ${h.instance + 1}` : model.parts[h.part]?.name || "part"; }
function describe(m: any) {
  const kind = ({ plane: "Flat face", cylinder: "Cylindrical face", cone: "Conical face", sphere: "Spherical face", torus: "Toroidal face", bspline: "Free-form (B-spline) face", bezier: "Bézier face" } as Record<string, string>)[m.kind] || `Face (${m.kind})`;
  let s = `<b>${kind}</b><br>Area: ${fmt(m.area)} mm²`;
  if (m.kind === "cylinder") {
    const what = m.full ? (m.concave ? "Hole" : "Shaft or boss") : m.concave ? "Concave arc (an inside corner)" : "Convex arc (a rounded edge)";
    s += `<br><b>${what}</b>: diameter ${fmt(2 * m.radius)} mm (radius ${fmt(m.radius)})` + (m.full ? `, length along the axis ${fmt(m.length)} mm` : `, arc ${fmt(m.angleDeg, 2)}°, length ${fmt(m.length)} mm`) + `<br>Axis ${vec(m.axis)} through ${vec(m.centre)}`;
  } else if (m.kind === "plane") s += `<br>Facing ${vec(m.normal)}`;
  else if (m.kind === "sphere") s += `<br>Radius ${fmt(m.radius)} mm`;
  else if (m.kind === "cone") s += `<br>Half-angle ${fmt(m.semiAngleDeg, 2)}°`;
  else if (m.kind === "torus") s += `<br>Radii ${fmt(m.majorRadius)} and ${fmt(m.minorRadius)} mm`;
  const p = m.part, dens = +($<HTMLInputElement>("density")).value;
  s += `<br><br><b>Part: ${esc(p.name || "(no name)")}</b><br>` + (p.solid ? `Volume ${fmt(p.volume)} mm³` + (dens > 0 ? `, mass ${fmt((p.volume * dens) / 1e9, 4)} kg at ${fmt(dens, 0)} kg/m³` : "") + `<br>Centre of mass ${vec(p.com)}<br>` : "Surfaces only (not a closed solid), so no volume.<br>") + `Surface area ${fmt(p.area)} mm²`;
  return s + `<br><span class="muted small">Exact values from the CAD surfaces, not the drawn triangles.</span>`;
}

// ---------- reducing and exporting
const opt = () => ({
  format: ($<HTMLSelectElement>("format")).value, schema: ($<HTMLSelectElement>("schema")).value, unit: ($<HTMLSelectElement>("unit")).value,
  names: ($<HTMLSelectElement>("names")).value, colours: ($<HTMLInputElement>("colours")).checked, zip: ($<HTMLInputElement>("zip")).checked,
  minSize: +($<HTMLInputElement>("minSize")).value || 0, holeMax: +($<HTMLInputElement>("holeMax")).value || 0,
  tolerance: +($<HTMLSelectElement>("detail")).value, squeeze: ($<HTMLSelectElement>("squeeze")).value as "" | "draco" | "meshopt", target: ($<HTMLInputElement>("useTarget")).checked ? +($<HTMLInputElement>("target")).value * 1e6 : 0,
});
function updateExportControls() { const f = ($<HTMLSelectElement>("format")).value; document.querySelectorAll<HTMLElement>("[data-step]").forEach((e) => (e.hidden = f !== "step")); document.querySelectorAll<HTMLElement>("[data-mesh]").forEach((e) => (e.hidden = f === "step")); document.querySelectorAll<HTMLElement>("[data-glb]").forEach((e) => (e.hidden = f !== "glb")); $("squeezeNote").hidden = f !== "glb" || !($<HTMLSelectElement>("squeeze")).value; }
$("squeeze").addEventListener("input", updateExportControls);
/** GLB compression, when chosen: the bytes, and a note saying what it changed. unit: millimetres per file unit (0 if unknown). */
async function squeezeGlb(b: Uint8Array, how: "" | "draco" | "meshopt", unit: number) {
  if (!how) return { bytes: b, note: "" };
  setStatus(`Compressing with ${how === "draco" ? "Draco" : "meshopt"}…`);
  const r = await packGlb(CODEC_PAGE, b, how);
  const note = how === "draco" ? `Draco compression: positions rounded by up to ${unit ? `${fmt(r.maxRound * unit, 4)} mm` : `${fmt(r.maxRound, 6)} file units`} (at most 1/131,070 of a part's size)` : "meshopt compression: positions kept exactly, directions for shading rounded";
  return { bytes: r.bytes, note };
}
$("format").addEventListener("input", updateExportControls);
function defaultTarget() { if (source) ($<HTMLInputElement>("target")).value = String(Number(((source.size || 1e6) / 2e6).toPrecision(2))); }
const baseName = () => (source?.name || "model").replace(/\.[^.]+$/, "").replace(/^Sample: /, "sample-").replace(/\s+/g, "-");
function zipIfAsked(b: Uint8Array, name: string, zip: boolean) { return zip ? zipSync({ [name]: b }, { level: 9 }) : b; }

async function makeFile() {
  if (!source) return;
  const o = opt(), ext = o.format === "step" ? "step" : o.format, inner = `${baseName()}-export.${ext}`;
  const outName = o.zip ? (o.format === "step" ? `${baseName()}-export.stpZ` : `${inner}.zip`) : inner;
  busy("Making the file…", true); $("exportResult").textContent = "";
  try {
    let result: { bytes: Uint8Array; size: number; note: string };
    if (meshMode) {
      const group = new THREE.Group(); meshItems.forEach((x, i) => { if (hidden.has(i)) return; const m = new THREE.Mesh(x.geometry); m.matrixAutoUpdate = false; m.matrix.copy(x.matrix); group.add(m); });
      group.updateMatrixWorld(true);
      let b: Uint8Array;
      if (o.format === "stl") { const dv = new STLExporter().parse(group, { binary: true }) as DataView; b = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength); }
      else if (o.format === "glb") b = new Uint8Array((await new GLTFExporter().parseAsync(group, { binary: true })) as ArrayBuffer);
      else throw new Error("A mesh file can't be saved as STEP: it has no exact surfaces.");
      let note = "";
      if (o.format === "glb") ({ bytes: b, note } = await squeezeGlb(b, o.squeeze, 0));
      b = zipIfAsked(b, inner, o.zip); result = { bytes: b, size: b.length, note };
    } else {
      const shown = shownInstances(); if (!shown.length) throw new Error("Nothing is shown, so there is nothing to save.");
      const run = async (t: number) => {
        const r = await call({ type: "export", options: { ...o, keep: shown, colourOf, removeShare: o.format === "step" ? partShareRemoved(t) : 0, tolerance: o.format === "step" ? o.tolerance : t === 0 && !o.target ? o.tolerance : meshTolerance(t) } });
        // The engine writes GLB in metres: 1000 mm per unit.
        const sq = o.format === "glb" ? await squeezeGlb(r.bytes, o.squeeze, 1000) : { bytes: r.bytes, note: "" };
        const b = zipIfAsked(sq.bytes, inner, o.zip);
        const notes = [`${r.kept} placed part${r.kept === 1 ? "" : "s"}`];
        if (r.removedParts) notes.push(`${r.removedParts} small part${r.removedParts === 1 ? "" : "s"} removed`);
        if (r.holes) notes.push(`${r.holes} hole${r.holes === 1 ? "" : "s"} filled`);
        if (r.holeFailures) notes.push(`${r.holeFailures} part${r.holeFailures === 1 ? "" : "s"} where holes could not be filled`);
        if (o.format !== "step" && (o.target || t > 0)) notes.push(`triangle tolerance ${fmt(meshTolerance(t) * 100, 1)}% of edge length`);
        if (sq.note) notes.push(sq.note);
        return { bytes: b, size: b.length, note: notes.join(", ") };
      };
      if (o.target > 0) {
        const f = await fitToSize(o.target, run);
        result = f.best ?? f.smallest;
        if (!f.best) result.note += `. The size you chose (${bytes(o.target)}) could not be reached; this is the smallest made` + (o.format === "step" ? " (removing up to 90% of the smallest parts)" : "");
      } else result = await run(0);
    }
    const url = URL.createObjectURL(new Blob([result.bytes as BlobPart]));
    $("exportResult").innerHTML = `<b>${esc(outName)}</b>: ${bytes(result.size)}` + (source.size ? ` (opened file: ${bytes(source.size)})` : "") + (result.note ? `<br><span class="small">${esc(result.note)}.</span>` : "") + `<br><a class="button" download="${esc(outName)}" href="${url}">Download</a>`;
    busy(null); setStatus("File made. Nothing has been uploaded: it is saved straight from this page.");
  } catch (err: any) { busy(null); $("exportResult").textContent = "Could not make the file: " + err.message; setStatus("Could not make the file."); }
}
$("make").onclick = makeFile;

// ---------- shrink-wrap
async function shrinkWrap() {
  if (!model) return;
  const how = ($<HTMLSelectElement>("wrapMode")).value, before = model;
  busy(how === "skin" ? "Finding the faces seen from outside…" : "Fusing the parts into one solid (this can take a while; you can stop it)…", true);
  try {
    let r;
    const t0 = performance.now();
    if (how === "skin") {
      const q = +($<HTMLSelectElement>("wrapQuality")).value;
      const v = view.visibleFaces(q, q > 100 ? 1024 : 768);
      setStatus(`Building the outer skin from ${v.visible.length} of ${v.total} faces…`);
      r = await loadModel({ type: "wrap", mode: "skin", visible: v.visible, sewTol: ($<HTMLInputElement>("sew")).checked ? Math.max(1e-3, 1e-5 * envelopeDiag(before)) : 0 });
      r.note = `Outer skin: kept ${v.visible.length} of ${v.total} faces (those seen from ${q + 6} directions)` + (r.wrap.sewn ? ", sewn together where they meet" : "") + ".";
    } else {
      r = await loadModel({ type: "wrap", mode: "solid", keep: shownInstances() });
      r.note = `Filled solid: ${r.wrap.solids} solid${r.wrap.solids === 1 ? "" : "s"}` + (r.wrap.skipped ? `; ${r.wrap.skipped} part(s) without solids left out` : "") + ".";
    }
    source = { name: `${original!.name.replace(/\.[^.]+$/, "")}-wrapped.step`, size: 0 };
    $("wrapResult").textContent = `${r.note} Took ${fmt((performance.now() - t0) / 1000, 1)} s. The view now shows the result; save it under Save.`;
    placesBeforeWrap = places; places = []; syncPlace();
    $("undoWrap").hidden = false; busy(null); setStatus("Shrink-wrapped.");
  } catch (err: any) { busy(null); $("wrapResult").textContent = "Shrink-wrap failed: " + err.message; setStatus("Shrink-wrap failed."); }
}
const envelopeDiag = (m: any) => Math.hypot(...[0, 1, 2].map((i) => m.envelope.max[i] - m.envelope.min[i]));
$("wrap").onclick = shrinkWrap;
$("undoWrap").onclick = async () => {
  busy("Going back to the original…");
  try { await loadModel({ type: "unwrap" }); source = original; places = placesBeforeWrap; $("undoWrap").hidden = true; $("wrapResult").textContent = ""; syncPlace(); setStatus("Back to the original."); }
  catch (err: any) { setStatus("Could not go back: " + err.message); } finally { busy(null); }
};
// After a stop the engine starts afresh: the first file is read again, then any added files and their placements.
async function reopen() {
  if (!original) return busy(null);
  const extra = added, pl = places;
  await openSource(original, false);
  try {
    for (const a of extra) await loadModel({ type: "add", bytes: a.bytes!.slice() });
    for (let f = 0; f < pl.length; f++) if (pl[f].moved) await placeFile(f, pl[f]);
  } catch (err: any) { setStatus("Could not read the added files again: " + err.message); }
  syncPlace(); busy(null);
}
$("stop").onclick = async () => { stopWorker(); setStatus("Stopped. Restarting the engine…"); await startWorker(); reopen(); };

// ---------- several files: add STEP files to the model and place each one (move, turn)
type Place = { x: number; y: number; z: number; rx: number; ry: number; rz: number; moved?: boolean };
let added: Source[] = [], places: Place[] = [], placesBeforeWrap: Place[] = [];
const PLACE_INPUTS = [["pX", "x"], ["pY", "y"], ["pZ", "z"], ["pRX", "rx"], ["pRY", "ry"], ["pRZ", "rz"]] as const;
/** Fills the file list and the inputs from the model's files (an added file starts where the engine put it). */
function syncPlace() {
  if (!model?.files) return;
  model.files.forEach((f: any, i: number) => { if (!places[i]) places[i] = { x: f.place[3], y: f.place[7], z: f.place[11], rx: 0, ry: 0, rz: 0 }; });
  const sel = $<HTMLSelectElement>("placeFile"), was = sel.value;
  const names = new Map<number, string>(); for (const n of model.tree) names.set(n.id, n.name);
  sel.innerHTML = model.files.map((f: any, i: number) => `<option value="${i}">${i + 1}: ${esc(f.roots.map((r: number) => names.get(r)).join(", ") || "(empty)")}</option>`).join("");
  sel.value = was && +was < model.files.length ? was : "0"; showPlace();
}
function showPlace() { const p = places[+$<HTMLSelectElement>("placeFile").value]; if (p) for (const [id, k] of PLACE_INPUTS) $<HTMLInputElement>(id).value = String(+p[k].toFixed(4)); }
$("placeFile").onchange = showPlace;
function placeMatrix(p: Place) {
  // Fixed-axis turns about X, then Y, then Z (three.js order "ZYX" multiplies Rz Ry Rx), then the move.
  const d = Math.PI / 180, e = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p.rx * d, p.ry * d, p.rz * d, "ZYX")).elements;
  return [e[0], e[4], e[8], p.x, e[1], e[5], e[9], p.y, e[2], e[6], e[10], p.z];
}
async function placeFile(f: number, p: Place) {
  const r = await call({ type: "place", file: f, matrix: placeMatrix(p) });
  places[f] = { ...p, moved: true }; model.files[f].place = placeMatrix(p); model.envelope = r.envelope;
  for (const [i, M] of r.matrices) if (model.instances[i]) model.instances[i].matrix = M;
  view.moveInstances(r.matrices, new THREE.Box3(new THREE.Vector3(...r.envelope.min), new THREE.Vector3(...r.envelope.max)));
  showEnvelope(model); gridNote(); clearMeasure(); $("boxInfo").textContent = "";
}
$("placeApply").onclick = async () => {
  if (!model?.files) return;
  const f = +$<HTMLSelectElement>("placeFile").value, p = { ...places[f] };
  for (const [id, k] of PLACE_INPUTS) { const v = +$<HTMLInputElement>(id).value; if (!Number.isFinite(v)) { $("placeResult").textContent = "Enter numbers only."; return; } p[k] = v; }
  busy("Moving the file…");
  try { await placeFile(f, p); $("placeResult").textContent = `File ${f + 1} moved.`; setStatus("Moved."); }
  catch (err: any) { $("placeResult").textContent = "Could not move it: " + err.message; } finally { busy(null); }
};
$("placeReset").onclick = () => { for (const [id] of PLACE_INPUTS) $<HTMLInputElement>(id).value = "0"; $("placeApply").click(); };
async function addFile(f: File) {
  if (!model || meshMode) { setStatus("Open a STEP file first; more STEP files can then be added to it."); return; }
  let b: Uint8Array;
  try { b = unpack(f.name, new Uint8Array(await f.arrayBuffer())).bytes; } catch (err: any) { setStatus(`Could not add ${f.name}: ${err.message}`); return; }
  busy(`Adding ${f.name}…`, true); clearMeasure();
  const keepViews = views;
  try {
    await loadModel({ type: "add", bytes: b.slice() });
    added.push({ name: f.name, bytes: b, size: b.length }); views = keepViews; drawViews(); $("undoWrap").hidden = true; $("wrapResult").textContent = "";
    syncPlace(); $<HTMLSelectElement>("placeFile").value = String(model.files.length - 1); showPlace(); showTab("t-place");
    setStatus(`${f.name} added beside the model. Move or turn it under Place.`);
  } catch (err: any) { setStatus(`Could not add ${f.name}: ${err.message}`); }
  finally { busy(null); }
}
$<HTMLInputElement>("addFile").onchange = (e) => { const f = (e.target as HTMLInputElement).files![0]; if (f) addFile(f); (e.target as HTMLInputElement).value = ""; };

// ---------- inputs
/** A zipped file (.stpZ, as this tool saves by default, or .zip): the first STEP or mesh file inside it. */
function unpack(name: string, b: Uint8Array) {
  if (!(b[0] === 0x50 && b[1] === 0x4b)) return { name, bytes: b };
  const files = unzipSync(b), inner = Object.keys(files).find((n) => /\.(step|stp|stl|obj|ply|glb|3mf)$/i.test(n) && !n.endsWith("/"));
  if (!inner) throw new Error("the zip file holds no STEP or mesh file");
  return { name: inner.split("/").pop()!, bytes: files[inner] };
}
async function fromFile(f: File) {
  try { const u = unpack(f.name, new Uint8Array(await f.arrayBuffer())); openSource({ name: u.name, bytes: u.bytes, size: u.bytes.length }); }
  catch (err: any) { setStatus(`Could not read ${f.name}: ${err.message}`); }
}
$<HTMLInputElement>("open").onchange = (e) => { const f = (e.target as HTMLInputElement).files![0]; if (f) { $("facts").textContent = ""; fromFile(f); } (e.target as HTMLInputElement).value = ""; };
document.querySelectorAll<HTMLButtonElement>(".sample").forEach((b) => (b.onclick = () => { b.closest("details")?.removeAttribute("open"); $("facts").textContent = "True values: " + b.dataset.facts; openSource({ name: b.textContent!.trim(), sample: b.dataset.sample, size: 0 }); }));
document.body.addEventListener("dragover", (e) => e.preventDefault());
document.body.addEventListener("drop", (e) => { e.preventDefault(); const f = e.dataTransfer?.files[0]; if (f) { $("facts").textContent = ""; fromFile(f); } });
updateExportControls();
busy("Downloading and starting the CAD engine (about 21 MB; your browser keeps it for next time)…");
document.querySelectorAll<HTMLInputElement>("#openLabel input").forEach((b) => (b.disabled = false));
startWorker().then(() => { busy(null); setStatus("Ready. Open a STEP or mesh file, drop one on the page, or try a sample."); })
  .catch((err) => { busy(null); setStatus("The CAD engine could not start in this browser: " + err.message + " Mesh files (STL, OBJ, PLY, GLB, 3MF) can still be opened."); log("Engine failed: " + err.message); });
// Close the test-model menu when clicking anywhere else.
document.addEventListener("click", (e) => { document.querySelectorAll<HTMLDetailsElement>(".cad .menu[open]").forEach((d) => { if (!d.contains(e.target as Node)) d.open = false; }); });
