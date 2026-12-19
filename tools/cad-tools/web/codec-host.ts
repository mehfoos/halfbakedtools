// The page's side of glTF compression (Draco, meshopt). The code runs in its own locked-down frame
// (pages/codec.astro), created only the first time a compressed GLB file is opened or saved; in the single-file
// copy, it runs in a worker started from code packed into the page.
type Reply = { req: number; bytes?: Uint8Array; maxRound?: number; error?: string };
type Packed = { code: string; encoder: string; decoder: string };
const packed = (): Packed | undefined => (globalThis as any).CAD_CODEC_PACKED;

let port: { send(m: any): void } | null = null, next = 1;
const waiting = new Map<number, (r: Reply) => void>();
const onReply = (r: Reply) => {
  if (r.req === -1) { for (const f of waiting.values()) f(r); waiting.clear(); port = null; return; }
  waiting.get(r.req)?.(r); waiting.delete(r.req);
};

function start(src: string) {
  const p = packed();
  if (p) {
    // Single-file copy: this page allows WebAssembly itself, and blocks every connection.
    const b64 = (s: string) => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer; };
    const w = new Worker(URL.createObjectURL(new Blob([p.code], { type: "text/javascript" })));
    w.onmessage = (e) => { if (e.data.req) onReply(e.data); };
    w.onerror = (e) => onReply({ req: -1, error: e.message || "codec worker error" });
    w.postMessage({ req: 0, type: "init", wasm: { encoder: b64(p.encoder), decoder: b64(p.decoder) } });
    return { send: (m: any) => w.postMessage(m, m.bytes ? [m.bytes.buffer] : []) };
  }
  const frame = document.createElement("iframe");
  frame.sandbox.add("allow-scripts");
  frame.src = src; frame.title = "glTF compression (hidden)"; frame.hidden = true; frame.setAttribute("aria-hidden", "true");
  let queue: any[] | null = [];
  addEventListener("message", (e) => {
    if (e.source !== frame.contentWindow) return;
    if (e.data?.type === "frame-ready") { const q = queue!; queue = null; for (const m of q) frame.contentWindow!.postMessage(m, "*", m.bytes ? [m.bytes.buffer] : []); return; }
    onReply(e.data);
  });
  document.body.append(frame);
  // The frame's origin is opaque, so "*" with the frame's own window is the only way to address it.
  return { send: (m: any) => (queue ? queue.push(m) : frame.contentWindow!.postMessage(m, "*", m.bytes ? [m.bytes.buffer] : [])) };
}

function call(src: string, msg: any): Promise<Reply> {
  port ??= start(src);
  const req = next++;
  return new Promise((resolve, reject) => {
    waiting.set(req, (r) => (r.error ? reject(new Error(r.error)) : resolve(r)));
    port!.send({ ...msg, req });
  });
}

/** Compresses a GLB file (a copy of the bytes is sent). maxRound: largest position rounding, in the file's units. */
export async function packGlb(src: string, bytes: Uint8Array, method: "draco" | "meshopt") {
  const r = await call(src, { type: "pack", method, bytes: bytes.slice() });
  return { bytes: r.bytes!, maxRound: r.maxRound ?? 0 };
}
/** A compressed GLB file as a plain one. */
export async function unpackGlb(src: string, bytes: Uint8Array) {
  return (await call(src, { type: "unpack", bytes: bytes.slice() })).bytes!;
}

/** Which compression a GLB file uses, from its JSON part only (no WebAssembly needed). */
export function glbCompression(bytes: Uint8Array) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 20 || dv.getUint32(0, true) !== 0x46546c67 || dv.getUint32(16, true) !== 0x4e4f534a) return { draco: false, meshopt: false };
  const used: string[] = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + dv.getUint32(12, true)))).extensionsUsed || [];
  return { draco: used.includes("KHR_draco_mesh_compression"), meshopt: used.includes("EXT_meshopt_compression") || used.includes("KHR_meshopt_compression") };
}
