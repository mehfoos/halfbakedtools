// The page's side of the engine: fetches the engine's files from this site (once) and runs the engine in a
// locked-down frame (pages/engine.astro), or, in the single-file copy, from files packed into the page.
import samplesSrc from "./samples.js?raw";
import formatsSrc from "./formats.js?raw";
import workerSrc from "./worker.js?raw";
import { engineWorker, engineSend } from "./engine-boot.js";

/** The worker's code: the test models, file formats and the worker itself, pasted together (as a classic script, so without "export"). */
export const WORKER_CODE = `${samplesSrc}\n${formatsSrc}\n${workerSrc}`.replace(/^export /gm, "");
/** The engine's JavaScript modules (served from this site's vendor folder), plus occt-wasm.wasm. */
export const ENGINE_FILES = ["index.js", "types.js", "raw-types.js", "xcaf-document.js", "svg.js", "png.js", "views.js", "font5x7.js", "occt-wasm.js"];
export type EngineFiles = { texts: Record<string, string>; wasm: ArrayBuffer };
export type Transport = { send(msg: any, transfer?: Transferable[]): void; stop(): void };

type Packed = { engineBundle: string; wasmBase64: string };
const packed = (): Packed | undefined => (globalThis as any).CAD_ENGINE_PACKED;
export const singleFile = () => !!packed();

let files: Promise<EngineFiles> | null = null;
/** The engine's files: from this site (same address as the page; the page's policy allows nothing else), or packed into the page. */
export function engineFiles(base: string): Promise<EngineFiles> {
  return (files ??= (async () => {
    const p = packed();
    if (p) { const bin = atob(p.wasmBase64), wasm = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) wasm[i] = bin.charCodeAt(i); return { texts: {}, wasm: wasm.buffer }; }
    const texts: Record<string, string> = {};
    const get = async (name: string) => { const r = await fetch(base + name); if (!r.ok) throw new Error(`could not load the engine file ${name} (${r.status})`); return r; };
    await Promise.all(ENGINE_FILES.map(async (n) => { texts[n] = await (await get(n)).text(); }));
    return { texts, wasm: await (await get("occt-wasm.wasm")).arrayBuffer() };
  })().catch((e) => { files = null; throw e; }));
}

/**
 * Runs the engine in a sandboxed frame: the frame has its own address-less origin, so it can't read or change
 * this page, and its own policy (see pages/engine.astro) blocks every connection. Only that frame allows the
 * run-time code generation the engine's bindings need.
 */
export function frameTransport(src: string, onReply: (m: any) => void): Transport {
  const frame = document.createElement("iframe");
  frame.sandbox.add("allow-scripts");
  frame.src = src; frame.title = "CAD engine (hidden)"; frame.hidden = true; frame.setAttribute("aria-hidden", "true");
  let queue: [any, Transferable[]][] | null = [];
  const onMessage = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow) return;
    if (e.data?.type === "frame-ready") { const q = queue!; queue = null; for (const [m, t] of q) frame.contentWindow!.postMessage(m, "*", t); return; }
    onReply(e.data);
  };
  addEventListener("message", onMessage);
  document.body.append(frame);
  return {
    // The frame's origin is opaque, so it has no name to address messages to; "*" with the frame's own window is the only way.
    send: (m, t = []) => (queue ? queue.push([m, t]) : frame.contentWindow!.postMessage(m, "*", t)),
    stop: () => { removeEventListener("message", onMessage); frame.remove(); },
  };
}

/** Single-file copy only: a worker started from this page (whose policy then allows run-time code). */
export function directTransport(onReply: (m: any) => void): Transport {
  // The engine is pasted in front of the worker's code (a page opened from disk can't import modules).
  const w = engineWorker(`${packed()?.engineBundle ?? ""}\n${WORKER_CODE}`, (m: any) => onReply(m));
  w.onerror = (e) => onReply({ type: "error", req: -1, message: "Engine failed: " + (e.message || "") });
  return { send: (m) => engineSend(w, m), stop: () => w.terminate() };
}
