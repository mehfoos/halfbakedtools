// Loads ImageMagick (WebAssembly) the first time a format needs it. The engine file is served by this site,
// gzip-compressed (tool.json "vendor" and "vendorGzip": 15.6 MB, 5.5 MB compressed), and unpacked here.
import type * as Magick from "@imagemagick/magick-wasm";

/** The engine file on this site. Reading it is the only network request this tool's own code makes (a download
 *  from this site; nothing is sent). web/privacy.test.ts checks that no other request exists. */
const ENGINE_URL = `${import.meta.env.BASE_URL}tools/image-editor/vendor/magick/magick.wasm.gz`;
/** Shown while it loads. */
export const ENGINE_SIZE = "5.5 MB";

let loading: Promise<typeof Magick> | null = null;

export function engine(): Promise<typeof Magick> {
  loading ??= (async () => {
    const [m, res] = await Promise.all([import("@imagemagick/magick-wasm"), fetch(ENGINE_URL)]);
    if (!res.ok) throw new Error(`the format reader couldn't be loaded (${res.status})`);
    // GitHub Pages sends the .gz file as it is; some servers (such as the local preview) unpack it on the way, so
    // unpack here only if it is still gzip (it starts with the bytes 1F 8B).
    const raw = new Uint8Array(await res.arrayBuffer());
    const bytes = raw[0] === 0x1f && raw[1] === 0x8b
      ? new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())
      : raw;
    await m.initializeImageMagick(bytes);
    return m;
  })().catch((e) => { loading = null; throw e; });
  return loading;
}
