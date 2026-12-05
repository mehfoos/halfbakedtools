// File writers and name helpers used by the worker. Plain JavaScript with no imports: this file is pasted into the
// background worker (see main.ts) and tested in Node (formats.test.ts).

/** Binary STL from placed triangle meshes: [{ positions: Float32Array, indices: Uint32Array, matrix: 3x4 row-major }]. */
export function binaryStl(meshes) {
  let n = 0; for (const m of meshes) n += m.indices.length / 3;
  const buf = new ArrayBuffer(84 + 50 * n), dv = new DataView(buf);
  const head = "Binary STL written by Half-Baked Tools 3D CAD"; for (let i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
  dv.setUint32(80, n, true);
  let o = 84;
  for (const { positions: P, indices: I, matrix: M } of meshes) {
    const pt = (i) => { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; return [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]]; };
    for (let t = 0; t < I.length; t += 3) {
      const a = pt(I[t]), b = pt(I[t + 1]), c = pt(I[t + 2]);
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
      const len = Math.hypot(nx, ny, nz) || 1; nx /= len; ny /= len; nz /= len;
      for (const val of [nx, ny, nz, ...a, ...b, ...c]) { dv.setFloat32(o, val, true); o += 4; }
      dv.setUint16(o, 0, true); o += 2;
    }
  }
  return new Uint8Array(buf);
}

/** Replacement names for anonymised exports: "numbered" gives "Part 1", "Assembly 1"...; "random" gives 8 hex digits. */
export function nameMaker(mode, randomBytes) {
  const count = { Part: 0, Assembly: 0 }, used = new Set();
  return (kind) => {
    if (mode === "numbered") return `${kind} ${++count[kind]}`;
    for (;;) { const s = Array.from(randomBytes(4), (b) => b.toString(16).padStart(2, "0")).join(""); if (!used.has(s)) { used.add(s); return s; } }
  };
}

/** Clears the STEP header's file name, author and organisation fields (the engine writes generic values there; the
 *  date is kept). Pure text edit of the FILE_NAME entry only. */
export function scrubStepHeader(text) {
  return text.replace(/FILE_NAME\(\s*'(?:[^']|'')*'\s*,\s*('(?:[^']|'')*')\s*,\s*\([^)]*\)\s*,\s*\([^)]*\)/, "FILE_NAME('',$1,(''),('')");
}
