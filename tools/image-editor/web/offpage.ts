// Runs heavy work in background workers so the page keeps responding. A worker is started from code held in the page
// (Vite's "?worker&inline", a blob address), never from a web address, so the page's security policy binds it too
// (web/privacy.test.ts). If a browser can't start one, the work runs on the page as before.
import PixelWorker from "./pixels.worker.ts?worker&inline";
import { runJob, type Runner } from "./pixels.ts";

/** Asks a worker to do something. `handOver`: buffers passed without copying (unusable here afterwards).
 *  `onPage`: does the same on the page, used only if the worker can't start. */
export type Ask = <T>(op: string, args: unknown[], handOver: ArrayBufferLike[], onPage: () => T | Promise<T>) => Promise<T>;

export function background(start: () => Worker | Promise<Worker>): Ask {
  let ready: Promise<Worker | null> | null = null, n = 0;
  const waiting = new Map<number, { ok: (v: any) => void; no: (e: Error) => void }>();
  const begin = () => (ready ??= (async () => {
    let w: Worker | undefined;
    try {
      w = await start();
      const it = w;
      await new Promise<void>((ok, no) => {   // the worker says "ready" once its code (and engine) has loaded
        it.onmessage = (e) => (e.data === "ready" ? ok() : no(new Error(e.data?.failed)));
        it.onerror = () => no(new Error("the worker couldn't start"));
      });
      it.onmessage = (e) => {
        const { id, ok, error } = e.data, p = waiting.get(id);
        waiting.delete(id);
        if (error !== undefined) p?.no(new Error(error)); else p?.ok(ok);
      };
      // A worker that dies (out of memory, for example) fails what it was doing; the next job starts a new one.
      it.onerror = (e) => {
        ready = null; it.terminate();
        for (const p of waiting.values()) p.no(new Error(e.message || "the background work stopped"));
        waiting.clear();
      };
      return it;
    } catch { w?.terminate(); ready = null; return null; }
  })());
  return async (op, args, handOver, onPage) => {
    const w = await begin();
    if (!w) return onPage();
    return new Promise((ok, no) => {
      const id = ++n;
      waiting.set(id, { ok, no });
      try { w.postMessage({ id, op, args }, handOver as ArrayBuffer[]); } catch (e) { waiting.delete(id); no(e as Error); }
    });
  };
}

const pixelRunner = (): Runner => {
  const ask = background(() => new PixelWorker());
  return (job, px, w, h) => ask("run", [job, px, w, h], [px.buffer], () => runJob(job, px, w, h));
};
/** For the on-screen picture. */
export const forScreen = pixelRunner();
/** For saving, in a worker of its own, so edits still show while a large picture is being saved. */
export const forSaving = pixelRunner();
