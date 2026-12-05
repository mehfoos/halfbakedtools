// The 3D view (three.js): drawing parts, camera and controls, picking, highlighting, section plane, and the
// visibility renders used by shrink-wrap. Browser only.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type Placed = THREE.Mesh & { userData: { instance: number; node: number; part: number } };

export class View {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(40, 1, 0.1, 1e6);
  controls: OrbitControls; root = new THREE.Group(); edges = new THREE.Group(); marks = new THREE.Group();
  box = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
  clip = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); clipping = false;
  edgeMat = new THREE.LineBasicMaterial({ color: 0x222233 });
  private ray = new THREE.Raycaster();
  grid = new THREE.Group(); gridStep = 0; picked = new THREE.Group();
  pickMat = new THREE.MeshBasicMaterial({ color: 0x1fa34a, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthTest: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  private anim: { t0: number; q: THREE.Quaternion; from: THREE.Vector3; d0: number; d1: number; c0: THREE.Vector3; c1: THREE.Vector3 } | null = null;
  triad: SVGSVGElement | null = null;

  constructor(public canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.localClippingEnabled = true;
    this.scene.background = new THREE.Color(0xf7f5ea);
    this.camera.up.set(0, 0, 1);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, zoomToCursor: true, screenSpacePanning: true });
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x666655, 2.2));
    const light = new THREE.DirectionalLight(0xffffff, 1.4); light.position.set(1, 2, 3); this.camera.add(light);
    this.scene.add(this.camera, this.root, this.edges, this.marks, this.grid, this.picked);
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!);
    const loop = () => { requestAnimationFrame(loop); this.step(); this.controls.update(); this.renderer.render(this.scene, this.camera); this.drawTriad(); };
    loop();
  }
  resize() { const r = this.canvas.parentElement!.getBoundingClientRect(); this.renderer.setSize(r.width, r.height, false); this.camera.aspect = r.width / r.height; this.camera.updateProjectionMatrix(); }

  clear() {
    this.showPicked([]);
    for (const g of [this.root, this.edges, this.marks]) while (g.children.length) { const o = g.children.pop() as THREE.Mesh; (o.material as THREE.Material)?.dispose?.(); }
    this.geometries.forEach((g) => g?.dispose()); this.geometries = []; this.edgeGeos.forEach((g) => g.dispose()); this.edgeGeos.clear();
  }
  geometries: (THREE.BufferGeometry | null)[] = []; edgeGeos = new Map<number, THREE.BufferGeometry>();

  /** Draws each placed copy of a part; parts: mesh arrays from the worker; instances: { part, node, matrix (3x4), color }. */
  show(parts: any[], instances: any[]) {
    this.clear();
    this.geometries = parts.map((p) => { if (!p.positions) return null; const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(p.positions, 3)); g.setAttribute("normal", new THREE.BufferAttribute(p.normals, 3));
      g.setIndex(new THREE.BufferAttribute(p.indices, 1)); g.computeBoundingSphere(); g.userData = p; return g; });
    this.box = new THREE.Box3();
    instances.forEach((ins, i) => { const g = this.geometries[ins.part]; if (!g) return; const M = ins.matrix;
      const m = new THREE.Matrix4().set(M[0], M[1], M[2], M[3], M[4], M[5], M[6], M[7], M[8], M[9], M[10], M[11], 0, 0, 0, 1);
      this.add(g, m, ins.color, { instance: i, node: ins.node, part: ins.part }, ins.part); });
    this.applyClip(); this.makeGrid();
  }
  /** Draws mesh-only models (STL, OBJ...): each mesh with its world matrix. */
  showMeshes(list: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; color: number[] | null; node: number }[]) {
    this.clear(); this.box = new THREE.Box3();
    list.forEach((x, i) => { this.geometries.push(x.geometry); this.add(x.geometry, x.matrix, x.color, { instance: i, node: x.node, part: i }, i); });
    this.applyClip(); this.makeGrid();
  }
  private add(g: THREE.BufferGeometry, m: THREE.Matrix4, color: number[] | null, data: Placed["userData"], edgeKey: number) {
    const c = color || [0.62, 0.66, 0.72];
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace), metalness: 0.1, roughness: 0.6,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(g, mat) as unknown as Placed;
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(m); mesh.userData = data; this.root.add(mesh); mesh.updateMatrixWorld(true);
    this.box.union(new THREE.Box3().setFromObject(mesh));
    if (!this.edgeGeos.has(edgeKey)) this.edgeGeos.set(edgeKey, new THREE.EdgesGeometry(g, 25));
    const ln = new THREE.LineSegments(this.edgeGeos.get(edgeKey), this.edgeMat); ln.matrixAutoUpdate = false; ln.matrix.copy(m); ln.userData = { ...data };
    this.edges.add(ln); ln.updateMatrixWorld(true);
  }
  meshes() { return this.root.children as Placed[]; }
  setColour(part: number, c: number[]) { for (const m of this.meshes()) if (m.userData.part === part) (m.material as THREE.MeshStandardMaterial).color.setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace); }
  setVisible(instances: Set<number>, on: boolean) {
    for (const g of [this.root, this.edges]) for (const o of g.children) if (instances.has(o.userData.instance)) o.visible = on;
  }
  highlight(instances: Set<number>) { for (const m of this.meshes()) (m.material as THREE.MeshStandardMaterial).emissive.setHex(instances.has(m.userData.instance) ? 0x223388 : 0); }

  /** Turns the camera to look at the model from direction `dir`, fitting it in the view; animated unless `now`. */
  view(dir: number[], now = false) {
    const c = this.box.getCenter(new THREE.Vector3()), r = this.box.getSize(new THREE.Vector3()).length() / 2 || 1;
    const vf = THREE.MathUtils.degToRad(this.camera.fov / 2), hf = Math.atan(Math.tan(vf) * this.camera.aspect);
    const d = (r / Math.sin(Math.min(vf, hf))) * 1.05, v = new THREE.Vector3(...dir).normalize();
    // Z stays up on screen; straight down or up is tilted a hair so that Y points up the screen (top view) as in CAD.
    if (Math.abs(v.z) > 0.9999) v.set(0, -1e-4, Math.sign(v.z)).normalize();
    this.camera.up.set(0, 0, 1); this.camera.near = d / 1000; this.camera.far = d * 100; this.camera.updateProjectionMatrix();
    const from = this.camera.position.clone().sub(this.controls.target), d0 = from.length() || d;
    if (now || !(d0 > 0)) { this.anim = null; this.camera.position.copy(c).addScaledVector(v, d); this.controls.target.copy(c); this.controls.update(); return; }
    from.normalize();
    this.anim = { t0: performance.now(), q: new THREE.Quaternion().setFromUnitVectors(from, v), from, d0, d1: d, c0: this.controls.target.clone(), c1: c };
  }
  private step() {
    const a = this.anim; if (!a) return;
    const k = Math.min(1, (performance.now() - a.t0) / 350), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    const q = new THREE.Quaternion().slerp(a.q, e), dir = a.from.clone().applyQuaternion(q);
    this.controls.target.lerpVectors(a.c0, a.c1, e);
    this.camera.position.copy(this.controls.target).addScaledVector(dir, a.d0 + (a.d1 - a.d0) * e);
    this.camera.lookAt(this.controls.target);
    if (k >= 1) this.anim = null;
  }
  fit() { this.view(this.camera.position.clone().sub(this.controls.target).toArray()); }
  /** Looks along an axis; if already looking from that side, from the opposite side. */
  lookAlong(axis: THREE.Vector3) {
    const cur = this.camera.position.clone().sub(this.controls.target).normalize();
    this.view((cur.dot(axis) > 0.999 ? axis.clone().negate() : axis).toArray());
  }
  /** Turns the view by a drag of dx, dy pixels (used by the axis triad): around the up axis, then tilting. */
  orbitBy(dx: number, dy: number) {
    this.anim = null;
    const t = this.controls.target, off = this.camera.position.clone().sub(t), Z = new THREE.Vector3(0, 0, 1);
    off.applyAxisAngle(Z, -dx * 0.01);
    const right = new THREE.Vector3().crossVectors(Z, off).normalize(), tilted = off.clone().applyAxisAngle(right, dy * 0.01);
    const ang = tilted.angleTo(Z); if (ang > 0.01 && ang < Math.PI - 0.01) off.copy(tilted);
    this.camera.up.copy(Z); this.camera.position.copy(t).add(off); this.camera.lookAt(t); this.controls.update();
  }

  // ---------- grid: squares of a round size (1, 2 or 5 × a power of ten) under the model, on its XY plane
  setGrid(on: boolean) { this.grid.visible = on; }
  private makeGrid() {
    while (this.grid.children.length) { const g = this.grid.children.pop() as THREE.LineSegments; g.geometry.dispose(); (g.material as THREE.Material).dispose(); }
    const s = this.box.getSize(new THREE.Vector3()), raw = Math.max(s.x, s.y, s.length() / 3) / 8 || 1;
    const p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((m) => m * p).find((x) => x >= raw)!;
    const c = this.box.getCenter(new THREE.Vector3()), n = Math.ceil((Math.max(s.x, s.y) * 1.6) / step / 2) * 2 + 4, size = n * step;
    const g = new THREE.GridHelper(size, n, 0xb9b39a, 0xdcd8c4); g.rotation.x = Math.PI / 2;
    g.position.set(Math.round(c.x / step) * step, Math.round(c.y / step) * step, this.box.min.z - s.length() * 1e-3);
    (g.material as THREE.Material).depthWrite = false; g.renderOrder = -1; this.grid.add(g); this.gridStep = step;
  }

  // ---------- axis triad (SVG over the bottom-left corner): shows the model's X, Y, Z as seen now; click an axis
  // to look along it, drag to turn the view.
  attachTriad(svg: SVGSVGElement) {
    this.triad = svg;
    const NS = "http://www.w3.org/2000/svg";
    const axes: [string, number[], string][] = [["X", [1, 0, 0], "#c0392b"], ["Y", [0, 1, 0], "#2e8b57"], ["Z", [0, 0, 1], "#2c5aa0"]];
    for (const [name, d, col] of axes) for (const sign of [1, -1]) {
      const g = document.createElementNS(NS, "g"); g.dataset.dir = d.map((x) => x * sign).join(","); g.setAttribute("class", "ax");
      const title = document.createElementNS(NS, "title"); title.textContent = `Look from ${sign > 0 ? "+" : "−"}${name}`; g.append(title);
      if (sign > 0) { const l = document.createElementNS(NS, "line"); l.setAttribute("stroke", col); l.setAttribute("stroke-width", "2.5"); l.setAttribute("x1", "0"); l.setAttribute("y1", "0"); g.append(l); }
      const ci = document.createElementNS(NS, "circle"); ci.setAttribute("r", sign > 0 ? "9" : "6"); ci.setAttribute("fill", sign > 0 ? col : "#fff"); ci.setAttribute("stroke", col); ci.setAttribute("stroke-width", "1.5"); g.append(ci);
      if (sign > 0) { const t = document.createElementNS(NS, "text"); t.textContent = name; t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "central"); t.setAttribute("fill", "#fff"); t.setAttribute("font-size", "11"); t.setAttribute("font-weight", "700"); g.append(t); }
      svg.append(g);
    }
    let down: { x: number; y: number; moved: boolean } | null = null;
    svg.addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY, moved: false }; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener("pointermove", (e) => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!down.moved && Math.hypot(dx, dy) < 4) return; down.moved = true; this.orbitBy(dx, dy); down.x = e.clientX; down.y = e.clientY; });
    svg.addEventListener("pointerup", (e) => { const was = down; down = null; if (!was || was.moved) return;
      const g = (document.elementFromPoint(e.clientX, e.clientY) as Element | null)?.closest?.("g.ax") as SVGGElement | null;
      if (g?.dataset.dir) this.lookAlong(new THREE.Vector3(...g.dataset.dir.split(",").map(Number))); });
    svg.addEventListener("keydown", (e) => { const k: Record<string, number[]> = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }; const d = k[e.key.toLowerCase()]; if (d) this.lookAlong(new THREE.Vector3(...d)); });
  }
  private drawTriad() {
    const svg = this.triad; if (!svg) return;
    const inv = this.camera.quaternion.clone().invert(), R = 30, list: { g: SVGGElement; z: number }[] = [];
    svg.querySelectorAll<SVGGElement>("g.ax").forEach((g) => {
      const v = new THREE.Vector3(...g.dataset.dir!.split(",").map(Number)).applyQuaternion(inv), x = v.x * R, y = -v.y * R;
      const l = g.querySelector("line"); if (l) { l.setAttribute("x2", String(x)); l.setAttribute("y2", String(y)); }
      g.querySelector("circle")!.setAttribute("cx", String(x)); g.querySelector("circle")!.setAttribute("cy", String(y));
      const t = g.querySelector("text"); if (t) { t.setAttribute("x", String(x)); t.setAttribute("y", String(y)); }
      list.push({ g, z: v.z });
    });
    list.sort((a, b) => a.z - b.z); for (const { g } of list) svg.append(g);
  }

  /** The visible placed mesh under a screen point, the triangle hit and the point. */
  hit(clientX: number, clientY: number) {
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1), this.camera);
    const hits = this.ray.intersectObjects(this.meshes().filter((o) => o.visible), false);
    const h = hits.find((x) => !this.clipping || this.clip.distanceToPoint(x.point) >= 0);
    return h ? { mesh: h.object as Placed, triangle: h.faceIndex!, point: h.point.clone() } : null;
  }
  /** Exact CAD face index for a triangle of a part drawn from the worker's mesh (−1 if unknown). */
  faceOf(mesh: Placed, triangle: number) {
    const p = (mesh.geometry as THREE.BufferGeometry).userData;
    if (!p?.groups) return -1;
    for (let i = 0; i < p.groupFace.length; i++) { const s = p.groups[i * 2], n = p.groups[i * 2 + 1]; if (triangle >= s && triangle < s + n) return p.groupFace[i]; }
    return -1;
  }
  /** Tints the given CAD faces (instance, face) and, for a hole or arc, draws its axis and end circles. */
  showPicked(faces: { instance: number; face: number }[], guide?: { axis: number[]; centre: number[]; radius: number; length: number } | null) {
    while (this.picked.children.length) { const o = this.picked.children.pop() as THREE.Mesh; o.geometry.dispose(); if (o.material !== this.pickMat) (o.material as THREE.Material).dispose(); }
    for (const { instance, face } of faces) {
      const m = this.meshes().find((x) => x.userData.instance === instance); if (!m) continue;
      const g = m.geometry as THREE.BufferGeometry, p = g.userData, idx = g.getIndex()!; if (!p?.groups) continue;
      for (let i = 0; i < p.groupFace.length; i++) if (p.groupFace[i] === face) {
        const s0 = p.groups[i * 2] * 3, n = p.groups[i * 2 + 1] * 3, sub = new THREE.BufferGeometry();
        sub.setAttribute("position", g.getAttribute("position")); sub.setIndex(Array.from((idx.array as Uint32Array).subarray(s0, s0 + n)));
        const hm = new THREE.Mesh(sub, this.pickMat); hm.matrixAutoUpdate = false; hm.matrix.copy(m.matrix); hm.renderOrder = 1; hm.material.clippingPlanes = this.clipping ? [this.clip] : [];
        this.picked.add(hm); hm.updateMatrixWorld(true);
      }
    }
    if (guide) {
      const A = new THREE.Vector3(...guide.axis).normalize(), C = new THREE.Vector3(...guide.centre), half = guide.length / 2;
      const ext = Math.max(half * 0.25, guide.radius * 0.6), mat = () => new THREE.LineBasicMaterial({ color: 0xc0392b, depthTest: false });
      const axis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([C.clone().addScaledVector(A, -half - ext), C.clone().addScaledVector(A, half + ext)]), mat());
      axis.renderOrder = 3; this.picked.add(axis);
      const u = new THREE.Vector3().crossVectors(A, Math.abs(A.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize(), v = new THREE.Vector3().crossVectors(A, u);
      for (const end of [-half, half]) {
        const pts = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2; pts.push(C.clone().addScaledVector(A, end).addScaledVector(u, Math.cos(a) * guide.radius).addScaledVector(v, Math.sin(a) * guide.radius)); }
        const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat()); ring.renderOrder = 3; this.picked.add(ring);
      }
    }
  }
  mark(points: THREE.Vector3[]) {
    while (this.marks.children.length) this.marks.children.pop();
    if (!points.length) return;
    const r = this.box.getSize(new THREE.Vector3()).length() / 250;
    for (const p of points) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: 0xc0392b, depthTest: false })); s.position.copy(p); s.renderOrder = 2; this.marks.add(s); }
    if (points.length === 2) { const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0xc0392b, depthTest: false })); l.renderOrder = 2; this.marks.add(l); }
  }

  // Section plane: keeps what lies on the near side of a plane across one axis.
  section(on: boolean, axis = 2, frac = 0.5, flip = false) {
    this.clipping = on;
    const n = new THREE.Vector3(); n.setComponent(axis, flip ? 1 : -1);
    const at = this.box.min.getComponent(axis) + frac * (this.box.max.getComponent(axis) - this.box.min.getComponent(axis));
    this.clip.set(n, flip ? -at : at); this.applyClip();
  }
  private applyClip() {
    const planes = this.clipping ? [this.clip] : [];
    for (const m of this.meshes()) (m.material as THREE.Material).clippingPlanes = planes;
    this.edgeMat.clippingPlanes = planes;
  }

  /**
   * Which CAD faces can be seen from outside: draws every shown face in its own flat colour, with orthographic
   * cameras from `count` directions spread evenly over a sphere (plus the six axis directions), at res × res pixels,
   * and lists the colours found. Returns [instance, face] pairs.
   */
  visibleFaces(count: number, res: number): { visible: [number, number][]; total: number } {
    const scene = new THREE.Scene(), ids: [number, number][] = [];
    for (const m of this.meshes().filter((o) => o.visible)) {
      const g = m.geometry as THREE.BufferGeometry, p = g.userData; if (!p?.groups) continue;
      const flat = g.toNonIndexed(), n = flat.getAttribute("position").count, col = new Float32Array(n * 3);
      for (let i = 0; i < p.groupFace.length; i++) {
        const id = ids.push([m.userData.instance, p.groupFace[i]]);
        const r = (id & 255) / 255, gg = ((id >> 8) & 255) / 255, b = ((id >> 16) & 255) / 255;
        for (let t = p.groups[i * 2]; t < p.groups[i * 2] + p.groups[i * 2 + 1]; t++) for (let v = 0; v < 3; v++) col.set([r, gg, b], (t * 3 + v) * 3);
      }
      flat.setAttribute("color", new THREE.BufferAttribute(col, 3));
      const mesh = new THREE.Mesh(flat, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
      mesh.matrixAutoUpdate = false; mesh.matrix.copy(m.matrix); scene.add(mesh);
    }
    const target = new THREE.WebGLRenderTarget(res, res, { type: THREE.UnsignedByteType, depthBuffer: true });
    const c = this.box.getCenter(new THREE.Vector3()), R = this.box.getSize(new THREE.Vector3()).length() / 2 || 1;
    const cam = new THREE.OrthographicCamera(-R, R, R, -R, 0, 4 * R), pixels = new Uint8Array(res * res * 4), seen = new Set<number>();
    const dirs: THREE.Vector3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map((d) => new THREE.Vector3(...d));
    for (let i = 0; i < count; i++) { const y = 1 - (2 * (i + 0.5)) / count, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5)); dirs.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    const oldTarget = this.renderer.getRenderTarget(), bg = new THREE.Color(0, 0, 0); scene.background = bg;
    for (const d of dirs) {
      cam.position.copy(c).addScaledVector(d, 2 * R); cam.up.set(0, 0, 1); if (Math.abs(d.z) > 0.99) cam.up.set(0, 1, 0); cam.lookAt(c); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      this.renderer.setRenderTarget(target); this.renderer.render(scene, cam);
      this.renderer.readRenderTargetPixels(target, 0, 0, res, res, pixels);
      for (let i = 0; i < pixels.length; i += 4) { const id = pixels[i] | (pixels[i + 1] << 8) | (pixels[i + 2] << 16); if (id) seen.add(id); }
    }
    this.renderer.setRenderTarget(oldTarget); target.dispose();
    scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    return { visible: [...seen].filter((id) => id <= ids.length).map((id) => ids[id - 1]), total: ids.length };
  }
}
