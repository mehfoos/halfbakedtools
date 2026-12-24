// The background worker: reads and cleans files away from the page, so the page keeps responding.
import { zipSync, type Zippable } from "fflate";
import { cleanFile } from "./clean.ts";
import { Refused } from "./types.ts";

/** Puts finished copies in one zip, uncompressed (most are compressed already), dated 1 January 1980. */
async function zip(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const z: Zippable = {}, mtime = new Date(1980, 0, 1);
  for (const { name, blob } of files) {
    let n = name;
    for (let k = 2; z[n]; k++) n = name.replace(/(\.[^.]+)?$/, `-${k}$1`);
    z[n] = [new Uint8Array(await blob.arrayBuffer()), { level: 0, mtime }];
  }
  return new Blob([zipSync(z) as BlobPart], { type: "application/zip" });
}

self.addEventListener("message", async (e: MessageEvent) => {
  const { id, op, args } = e.data;
  try { self.postMessage({ id, ok: op === "zip" ? await zip(args[0]) : await (cleanFile as (...a: unknown[]) => unknown)(...args) }); }
  catch (err) { self.postMessage({ id, error: (err as Error)?.message || String(err), refused: err instanceof Refused }); }
});
