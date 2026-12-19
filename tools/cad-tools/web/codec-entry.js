// The glTF compression code as one classic script (built by web/codec-build.ts), run in a worker inside the
// locked-down codec frame (pages/codec.astro) or, in the single-file copy, started from the page.
// Messages: { req, type: "init", wasm: { encoder, decoder } } once, then { req, type: "pack", bytes, method } or
// { req, type: "unpack", bytes }; replies { req, bytes, maxRound } or { req, error }.
import { packGlb, unpackGlb } from "./gltf-codec.js";
import createEncoderModule from "draco3dgltf/draco_encoder_gltf_nodejs.js";
import createDecoderModule from "draco3dgltf/draco_decoder_gltf_nodejs.js";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { MeshoptDecoder } from "meshoptimizer/decoder";

let wasm = null, deps = null;
async function ready() {
  if (!deps) deps = (async () => {
    await MeshoptEncoder.ready; await MeshoptDecoder.ready;
    const [dracoEncoder, dracoDecoder] = await Promise.all([createEncoderModule({ wasmBinary: wasm.encoder }), createDecoderModule({ wasmBinary: wasm.decoder })]);
    return { dracoEncoder, dracoDecoder, meshoptEncoder: MeshoptEncoder, meshoptDecoder: MeshoptDecoder };
  })();
  return deps;
}
self.onmessage = async (e) => {
  const m = e.data;
  try {
    if (m.type === "init") { wasm = m.wasm; self.postMessage({ req: m.req }); return; }
    const d = await ready();
    const r = m.type === "pack" ? await packGlb(m.bytes, m.method, d) : { bytes: await unpackGlb(m.bytes, d), maxRound: 0 };
    const out = r.bytes.slice();
    self.postMessage({ req: m.req, bytes: out, maxRound: r.maxRound }, [out.buffer]);
  } catch (err) { self.postMessage({ req: m.req, error: String((err && err.message) || err) }); }
};
