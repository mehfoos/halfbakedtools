// Starts the worker from code held in the page (Vite's "?worker&inline", a blob address), never from a web address, so
// the page's security policy binds it too (web/privacy.test.ts).
import CleanWorker from "./worker.ts?worker&inline";
import { Refused, type Options } from "./types.ts";
import type { Result } from "./clean.ts";

let worker: Worker | null = null, n = 0;
const waiting = new Map<number, { ok: (v: any) => void; no: (e: Error) => void }>();
function ask<T>(op: string, ...args: unknown[]): Promise<T> {
  if (!worker) {
    worker = new CleanWorker();
    worker.onmessage = ({ data }) => { const p = waiting.get(data.id); waiting.delete(data.id); if ("error" in data) p?.no(data.refused ? new Refused(data.error) : new Error(data.error)); else p?.ok(data.ok); };
    // If the worker dies (out of memory, say), what it was doing fails and the next file starts a new one.
    worker.onerror = () => { worker?.terminate(); worker = null; for (const p of waiting.values()) p.no(new Error("the browser ran out of room for this file")); waiting.clear(); };
  }
  return new Promise((ok, no) => { const id = ++n; waiting.set(id, { ok, no }); worker!.postMessage({ id, op, args }); });
}
export const clean = (file: File, opts: Options) => ask<Result>("clean", file, file.name, opts);
export const zip = (files: { name: string; blob: Blob }[]) => ask<Blob>("zip", files);
