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
    this.scene.add(this.camera, this.root, this.edges, this.marks);
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement!);
    const loop = () => { requestAnimationFrame(loop); this.controls.update(); this.renderer.render(this.scene, this.camera); };
    loop();
  }
  resize() { const r = this.canvas.parentElement!.getBoundingClientRect(); this.renderer.setSize(r.width, r.height, false); this.camera.aspect = r.width / r.height; this.camera.updateProjectionMatrix(); }

  clear() {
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
    this.applyClip();
  }
  /** Draws mesh-only models (STL, OBJ...): each mesh with its world matrix. */
  showMeshes(list: { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; color: number[] | null; node: number }[]) {
    this.clear(); this.box = new THREE.Box3();
    list.forEach((x, i) => { this.geometries.push(x.geometry); this.add(x.geometry, x.matrix, x.color, { instance: i, node: x.node, part: i }, i); });
    this.applyClip();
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

  view(dir: number[]) {
    const c = this.box.getCenter(new THREE.Vector3()), r = this.box.getSize(new THREE.Vector3()).length() / 2 || 1;
    const vf = THREE.MathUtils.degToRad(this.camera.fov / 2), hf = Math.atan(Math.tan(vf) * this.camera.aspect);
    const d = (r / Math.sin(Math.min(vf, hf))) * 1.05, v = new THREE.Vector3(...dir).normalize();
    this.camera.up.set(0, 0, 1); if (Math.abs(v.z) > 0.99) this.camera.up.set(0, 1, 0);
    this.camera.position.copy(c).addScaledVector(v, d); this.camera.near = d / 1000; this.camera.far = d * 100; this.camera.updateProjectionMatrix();
    this.controls.target.copy(c); this.controls.update();
  }
  fit() { this.view(this.camera.position.clone().sub(this.controls.target).toArray()); }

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
