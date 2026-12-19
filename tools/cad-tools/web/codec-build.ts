// Build time only (Node): bundles web/codec-entry.js (glTF-Transform, Draco, meshoptimizer) into one classic
// script, and reads the two Draco WebAssembly files, for pages/codec.astro and pages/offline.astro.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd(), TOOL = join(ROOT, "tools/cad-tools"), DRACO = join(ROOT, "node_modules/draco3dgltf");
let built: Promise<{ code: string; encoder: string; decoder: string }> | null = null;
/** The codec's worker code and the Draco encoder and decoder (.wasm, as base64). */
export function codecBundle() {
  return (built ??= (async () => {
    const { build } = await import("vite");
    const out: any = await build({
      configFile: false, logLevel: "silent", root: TOOL,
      build: { write: false, minify: true, emptyOutDir: false, lib: { entry: join(TOOL, "web/codec-entry.js"), formats: ["iife"], name: "GLB_CODEC", fileName: () => "codec.js" } },
    });
    const code = (Array.isArray(out) ? out[0] : out).output.find((o: any) => o.type === "chunk").code as string;
    const b64 = (f: string) => readFileSync(join(DRACO, f)).toString("base64");
    return { code, encoder: b64("draco_encoder.wasm"), decoder: b64("draco_decoder_gltf.wasm") };
  })());
}
/** Licences of the codec's software, for the methods page, the codec frame and the offline copy. */
export const CODEC_LICENCES: [string, string][] = [
  ["glTF-Transform (core, extensions): MIT", "@gltf-transform/core/LICENSE.md"],
  ["property-graph (used by glTF-Transform): MIT", "property-graph/LICENSE"],
  ["ktx-parse (used by glTF-Transform): MIT", "ktx-parse/LICENSE"],
  ["meshoptimizer: MIT", "meshoptimizer/LICENSE.md"],
];
