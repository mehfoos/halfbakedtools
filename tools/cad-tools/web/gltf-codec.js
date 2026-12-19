// Compressed glTF binary (GLB) files: Draco (KHR_draco_mesh_compression) and meshopt (EXT_meshopt_compression,
// and the newer KHR_meshopt_compression when opening). Runs where WebAssembly may run: in the locked-down codec
// frame (pages/codec.astro), in the single-file copy, and in Node tests. The page itself never runs it.
// The decoders and encoders are handed in (`deps`), so this file can be tested with the packages from node_modules.
import { WebIO } from "@gltf-transform/core";
import { KHRDracoMeshCompression, EXTMeshoptCompression, KHRMeshQuantization, KHRMaterialsEmissiveStrength, KHRMaterialsUnlit, KHRTextureTransform } from "@gltf-transform/extensions";

export const DRACO_BITS = { POSITION: 16, NORMAL: 10, TEX_COORD: 12, COLOR: 8, GENERIC: 12 };
const MESHOPT = ["EXT_meshopt_compression", "KHR_meshopt_compression"];

/** The JSON part of a GLB file and the binary chunk (or null). */
export function readGlb(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  if (u8.length < 20 || dv.getUint32(0, true) !== 0x46546c67) throw new Error("not a glTF binary (GLB) file");
  let at = 12, json = null, bin = null;
  while (at + 8 <= u8.length) {
    const len = dv.getUint32(at, true), type = dv.getUint32(at + 4, true), body = u8.subarray(at + 8, at + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(body));
    else if (type === 0x004e4942 && !bin) bin = body;
    at += 8 + len + ((4 - (len % 4)) % 4);
  }
  if (!json) throw new Error("the GLB file has no JSON part");
  return { json, bin };
}
export function writeGlb(json, bin) {
  const pad = (n) => (4 - (n % 4)) % 4;
  let text = new TextEncoder().encode(JSON.stringify(json));
  const jl = text.length + pad(text.length), bl = bin ? bin.length + pad(bin.length) : 0;
  const out = new Uint8Array(12 + 8 + jl + (bin ? 8 + bl : 0)), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4e4f534a, true); out.set(text, 20); out.fill(0x20, 20 + text.length, 20 + jl);
  if (bin) { dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004e4942, true); out.set(bin, 28 + jl); }
  return out;
}

/** Which compression a GLB file uses ("draco", "meshopt", both, or none). Cheap: reads the JSON part only. */
export function glbCompression(bytes) {
  const used = readGlb(bytes).json.extensionsUsed || [];
  return { draco: used.includes("KHR_draco_mesh_compression"), meshopt: used.some((e) => MESHOPT.includes(e)) };
}

/**
 * Meshopt, opening: decodes every compressed buffer view into one new binary chunk and drops the extension, so the
 * file reads like any other. Handles both names (EXT_ and KHR_); the decoder reads each stream's own version.
 */
export function unpackMeshopt({ json, bin }, decoder) {
  const views = json.bufferViews || [], chunks = [];
  let size = 0;
  const src = (b) => { if (b !== 0 || !bin) throw new Error("meshopt data outside the GLB's own binary chunk is not supported"); return bin; };
  // Every view ends up in one new buffer 0: compressed views decoded, the others copied as they are.
  const place = (u8) => { const off = size; chunks.push(u8); size += u8.length; const p = (4 - (size % 4)) % 4; if (p) { chunks.push(new Uint8Array(p)); size += p; } return off; };
  const out = views.map((v) => {
    const ext = v.extensions && MESHOPT.map((n) => v.extensions[n]).find(Boolean), nv = { ...v, buffer: 0 };
    delete nv.extensions;
    if (ext) {
      const off = ext.byteOffset || 0, data = src(ext.buffer).subarray(off, off + ext.byteLength), target = new Uint8Array(ext.count * ext.byteStride);
      decoder.decodeGltfBuffer(target, ext.count, ext.byteStride, data, ext.mode, ext.filter || "NONE");
      nv.byteOffset = place(target); nv.byteLength = target.length;
    } else { const off = v.byteOffset || 0; nv.byteOffset = place(src(v.buffer).subarray(off, off + v.byteLength)); }
    return nv;
  });
  const merged = new Uint8Array(size); let o = 0; for (const c of chunks) { merged.set(c, o); o += c.length; }
  const j = { ...json, bufferViews: out, buffers: [{ byteLength: merged.length }] };
  for (const key of ["extensionsUsed", "extensionsRequired"]) if (j[key]) { j[key] = j[key].filter((e) => !MESHOPT.includes(e)); if (!j[key].length) delete j[key]; }
  return { json: j, bin: merged };
}

const io = (deps) => new WebIO()
  .registerExtensions([KHRDracoMeshCompression, EXTMeshoptCompression, KHRMeshQuantization, KHRMaterialsEmissiveStrength, KHRMaterialsUnlit, KHRTextureTransform])
  .registerDependencies({ "draco3d.decoder": deps.dracoDecoder, "draco3d.encoder": deps.dracoEncoder, "meshopt.decoder": deps.meshoptDecoder, "meshopt.encoder": deps.meshoptEncoder });

/** Opening: a compressed GLB file becomes a plain one (same triangles, after the compression's own rounding). */
export async function unpackGlb(bytes, deps) {
  const c = glbCompression(bytes);
  if (!c.draco && !c.meshopt) return bytes;
  let parsed = readGlb(bytes);
  if (c.meshopt) parsed = unpackMeshopt(parsed, deps.meshoptDecoder);
  let out = writeGlb(parsed.json, parsed.bin);
  if (c.draco) {
    const doc = await io(deps).readBinary(out);
    for (const e of doc.getRoot().listExtensionsUsed()) if (e.extensionName === "KHR_draco_mesh_compression") e.dispose();
    out = await io(deps).writeBinary(doc);
  }
  return out;
}

/**
 * Lossless tidying before compressing: nodes that show the same triangles share one mesh, and within a mesh the
 * pieces with the same material become one (the engine writes one piece per CAD face). Nothing is moved or rounded.
 */
export function tidy(doc) {
  const root = doc.getRoot(), acc = new Map(root.listAccessors().map((a, i) => [a, i])), mat = new Map(root.listMaterials().map((m, i) => [m, i]));
  const key = (m) => m.listPrimitives().map((p) => [p.getMode(), mat.get(p.getMaterial()) ?? -1, acc.get(p.getIndices()) ?? -1, ...p.listSemantics().sort().map((s) => s + acc.get(p.getAttribute(s)))].join(",")).join(";");
  const seen = new Map();
  for (const node of root.listNodes()) {
    const m = node.getMesh(); if (!m || m.listPrimitives().some((p) => p.listTargets().length)) continue;
    const k = key(m), first = seen.get(k);
    if (!first) seen.set(k, m); else if (first !== m) node.setMesh(first);
  }
  for (const m of root.listMeshes()) if (!m.listParents().some((p) => p.propertyType === "Node")) m.dispose();
  for (const m of root.listMeshes()) {
    const groups = new Map();
    for (const p of m.listPrimitives()) {
      if (p.getMode() !== 4 || p.listTargets().length || !p.getAttribute("POSITION")) continue;
      const g = (mat.get(p.getMaterial()) ?? -1) + "|" + p.listSemantics().sort().map((s) => { const a = p.getAttribute(s); return `${s}:${a.getType()}:${a.getComponentType()}:${a.getNormalized()}`; }).join("+");
      if (!groups.has(g)) groups.set(g, []); groups.get(g).push(p);
    }
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      const count = (p) => p.getAttribute("POSITION").getCount();
      const n = list.reduce((s, p) => s + count(p), 0), ni = list.reduce((s, p) => s + (p.getIndices() ? p.getIndices().getCount() : count(p)), 0);
      const buffer = list[0].getAttribute("POSITION").getBuffer(), out = doc.createPrimitive().setMaterial(list[0].getMaterial()).setMode(4);
      for (const s of list[0].listSemantics()) {
        const a0 = list[0].getAttribute(s), arr = new (a0.getArray().constructor)(n * a0.getElementSize()); let o = 0;
        for (const p of list) { const a = p.getAttribute(s).getArray(); arr.set(a, o); o += a.length; }
        out.setAttribute(s, doc.createAccessor().setType(a0.getType()).setArray(arr).setNormalized(a0.getNormalized()).setBuffer(buffer));
      }
      const idx = n > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io2 = 0;
      for (const p of list) {
        const ix = p.getIndices(), c = count(p);
        if (ix) { const a = ix.getArray(); for (let i = 0; i < a.length; i++) idx[io2++] = a[i] + vo; } else for (let i = 0; i < c; i++) idx[io2++] = i + vo;
        vo += c;
      }
      out.setIndices(doc.createAccessor().setType("SCALAR").setArray(idx).setBuffer(buffer));
      for (const p of list) { m.removePrimitive(p); p.dispose(); }
      m.addPrimitive(out);
    }
  }
  for (const a of root.listAccessors()) if (!a.listParents().some((p) => p.propertyType !== "Root")) a.dispose();
}

/**
 * Saving: a plain GLB file becomes a compressed one. method "draco": triangles and positions are rounded to
 * 16 bits within each piece's box (normals 10 bits); "meshopt": positions kept exactly, normals rounded to 8 bits.
 * Returns the bytes and the largest position rounding (in the file's units; 0 for meshopt).
 */
export async function packGlb(bytes, method, deps) {
  const doc = await io(deps).readBinary(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  tidy(doc);
  let maxRound = 0;
  if (method === "draco") {
    for (const node of doc.getRoot().listNodes()) {
      const m = node.getMesh(); if (!m) continue;
      const w = node.getWorldMatrix(), scale = Math.max(Math.hypot(w[0], w[1], w[2]), Math.hypot(w[4], w[5], w[6]), Math.hypot(w[8], w[9], w[10]));
      for (const p of m.listPrimitives()) {
        const a = p.getAttribute("POSITION"); if (!a) continue;
        const mn = a.getMinNormalized([]), mx = a.getMaxNormalized([]), range = Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]);
        maxRound = Math.max(maxRound, (scale * range) / (2 ** DRACO_BITS.POSITION - 1) / 2);
      }
    }
    doc.createExtension(KHRDracoMeshCompression).setRequired(true).setEncoderOptions({ method: KHRDracoMeshCompression.EncoderMethod.EDGEBREAKER, quantizationBits: DRACO_BITS, encodeSpeed: 5, decodeSpeed: 5 });
  } else if (method === "meshopt") {
    // The filter stores normals as 8-bit numbers, which glTF allows only with KHR_mesh_quantization.
    doc.createExtension(KHRMeshQuantization).setRequired(true);
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });
  } else throw new Error(`unknown compression: ${method}`);
  return { bytes: await io(deps).writeBinary(doc), maxRound };
}
