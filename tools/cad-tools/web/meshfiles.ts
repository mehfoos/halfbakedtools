// Mesh files (STL, OBJ, PLY, glTF binary, 3MF), read with three.js loaders. They hold triangles only, with no exact
// surfaces, so measurements on them are approximate. Browser only.
import * as THREE from "three";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ThreeMFLoader } from "three/examples/jsm/loaders/3MFLoader.js";

export const MESH_EXT = ["stl", "obj", "ply", "glb", "3mf"];
export type MeshNode = { id: number; name: string; children: MeshNode[]; instance?: number };
export type MeshItem = { geometry: THREE.BufferGeometry; matrix: THREE.Matrix4; color: number[] | null; node: number };

/** Reads a mesh file into drawable items and a tree of names. */
export async function readMesh(name: string, buf: ArrayBuffer): Promise<{ items: MeshItem[]; tree: MeshNode[] }> {
  const ext = name.split(".").pop()!.toLowerCase();
  let obj: THREE.Object3D;
  if (ext === "stl" || ext === "ply") {
    const g = ext === "stl" ? new STLLoader().parse(buf) : new PLYLoader().parse(buf);
    if (!g.getAttribute("normal")) g.computeVertexNormals();
    const m = new THREE.Mesh(g); m.name = name; obj = m;
  } else if (ext === "obj") obj = new OBJLoader().parse(new TextDecoder().decode(buf));
  else if (ext === "glb") obj = (await new GLTFLoader().parseAsync(buf, "")).scene;
  else if (ext === "3mf") obj = new ThreeMFLoader().parse(buf);
  else throw new Error(`Not a supported file type: .${ext}`);
  obj.updateMatrixWorld(true);
  const items: MeshItem[] = []; let id = 0;
  const walk = (o: THREE.Object3D): MeshNode | null => {
    const node: MeshNode = { id: id++, name: o.name || ((o as THREE.Mesh).isMesh ? "Mesh" : "Group"), children: [] };
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      const g = mesh.geometry as THREE.BufferGeometry; if (!g.getAttribute("normal")) g.computeVertexNormals();
      const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial | undefined;
      const c = mat?.color && !(ext === "stl") ? new THREE.Color().copy(mat.color).convertLinearToSRGB().toArray() : null;
      node.instance = items.length; items.push({ geometry: g, matrix: mesh.matrixWorld.clone(), color: c, node: node.id });
    }
    for (const ch of o.children) { const n = walk(ch); if (n) node.children.push(n); }
    return node.instance != null || node.children.length ? node : null;
  };
  const root = walk(obj);
  if (!items.length) throw new Error("The file holds no triangles.");
  return { items, tree: root ? [root] : [] };
}
