// Loads ImageMagick (WebAssembly) the first time a format needs it, in a background worker so the page keeps
// responding. The engine file is served by this site, gzip-compressed (tool.json "vendor" and "vendorGzip": 15.6 MB,
// 5.5 MB compressed), and unpacked here.
import type * as Magick from "@imagemagick/magick-wasm";
import { background } from "./offpage.ts";
import * as pics from "./magick.ts";
import type { FormatId } from "./formats.ts";

/** The engine file on this site. Reading it is the only network request this tool's own code makes (a download
 *  from this site; nothing is sent). web/privacy.test.ts checks that no other request exists. */
const ENGINE_URL = `${import.meta.env.BASE_URL}tools/image-editor/vendor/magick/magick.wasm.gz`;
/** Shown while it loads. */
export const ENGINE_SIZE = "5.5 MB";

async function engineFile(): Promise<Uint8Array> {
  const res = await fetch(ENGINE_URL);
  if (!res.ok) throw new Error(`the format reader couldn't be loaded (${res.status})`);
  // GitHub Pages sends the .gz file as it is; some servers (such as the local preview) unpack it on the way, so
  // unpack here only if it is still gzip (it starts with the bytes 1F 8B).
  const raw = new Uint8Array(await res.arrayBuffer());
  return raw[0] === 0x1f && raw[1] === 0x8b
    ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
    : raw;
}

const ask = background(async () => {
  const [{ default: MagickWorker }, file] = await Promise.all([import("./magick.worker.ts?worker&inline"), engineFile()]);
  const w = new MagickWorker();
  w.postMessage(file, [file.buffer as ArrayBuffer]);
  return w;
});

// Only where the worker can't start: the engine on the page itself.
let loading: Promise<typeof Magick> | null = null;
function onPage(): Promise<typeof Magick> {
  loading ??= (async () => {
    const [m, file] = await Promise.all([import("@imagemagick/magick-wasm"), engineFile()]);
    await m.initializeImageMagick(file);
    return m;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}

// The functions of web/magick.ts, in the background. The files and pixels passed in are handed over: don't use them
// afterwards.
export const decode = (bytes: Uint8Array, name: string | undefined, maxPixels: number): Promise<pics.Decoded> =>
  ask("decode", [bytes, name, maxPixels], [bytes.buffer], async () => pics.decode(await onPage(), bytes, name, maxPixels));
export const encode = (img: pics.Rgba, id: FormatId, quality: number): Promise<Uint8Array> =>
  ask("encode", [img, id, quality], [img.data.buffer], async () => pics.encode(await onPage(), img, id, quality));
export const decodeFrames = (bytes: Uint8Array, maxPixels: number): Promise<pics.Frames> =>
  ask("decodeFrames", [bytes, maxPixels], [bytes.buffer], async () => pics.decodeFrames(await onPage(), bytes, undefined, maxPixels));
export const encodeFrames = (a: pics.Frames, id: "gif" | "webp", quality: number): Promise<Uint8Array> =>
  ask("encodeFrames", [a, id, quality], a.frames.map((f) => f.data.buffer), async () => pics.encodeFrames(await onPage(), a, id, quality));
